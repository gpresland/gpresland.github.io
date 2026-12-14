<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

interface Point {
  x: number;
  y: number;
}

interface TraceRecord {
  pts: Point[];
  lengths: number[];
  totalLen: number;
  phase: number;
  speed: number;
  isBusSibling: boolean;
  endStyle: 'pad' | 'via';
  tag: string | null;
}

const NODE_TAGS = ['PLC·0', 'HMI', 'US·729', 'WO·695', 'K8S', 'MCP', 'SEV·1', 'SYNC', 'AI·0', 'EDGE'];

const canvasRef = ref<HTMLCanvasElement | null>(null);

let rafId = 0;
let resizeTimer: number | undefined;
let touchFadeTimer: number | undefined;
let boostDecayTimer: number | undefined;
let width = 0;
let height = 0;
let dpr = 1;
let mx = -9999;
let my = -9999;
let smx = -9999;
let smy = -9999;
let glow = 0;
let targetGlow = 0;
let boost = 0;
let targetBoost = 0;
let lastImpulseTime = 0;
let touchPointerId: number | null = null;
let touchStartX = 0;
let touchStartY = 0;
let touchMoved = false;
let traces: TraceRecord[] = [];
let fiducials: Point[] = [];
let reducedMotion = false;
let motionQuery: MediaQueryList | null = null;
let ctxRef: CanvasRenderingContext2D | null = null;

function chamferPolyline(rawPts: Point[], chamfer: number): Point[] {
  if (rawPts.length <= 2) return rawPts;
  const out: Point[] = [rawPts[0]];
  for (let i = 1; i < rawPts.length - 1; i++) {
    const prev = rawPts[i - 1];
    const curr = rawPts[i];
    const next = rawPts[i + 1];
    const d1 = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    const d2 = Math.hypot(next.x - curr.x, next.y - curr.y);
    const c = Math.min(chamfer, d1 * 0.35, d2 * 0.35);
    if (c >= 2) {
      out.push({
        x: curr.x - ((curr.x - prev.x) / d1) * c,
        y: curr.y - ((curr.y - prev.y) / d1) * c
      });
      out.push({
        x: curr.x + ((next.x - curr.x) / d2) * c,
        y: curr.y + ((next.y - curr.y) / d2) * c
      });
    } else {
      out.push(curr);
    }
  }
  out.push(rawPts[rawPts.length - 1]);
  return out;
}

function createTraceRecord(
  rawPts: Point[],
  rand: () => number,
  idx: number,
  isBusSibling: boolean
): TraceRecord | null {
  const pts = chamferPolyline(rawPts, 7);
  let totalLen = 0;
  const lengths: number[] = [];
  for (let j = 1; j < pts.length; j++) {
    const d = Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
    lengths.push(d);
    totalLen += d;
  }
  if (totalLen < 42) return null;
  return {
    pts,
    lengths,
    totalLen,
    phase: rand(),
    speed: 0.085 + rand() * 0.14,
    isBusSibling,
    endStyle: rand() > 0.72 ? 'pad' : 'via',
    tag: !isBusSibling && idx % 6 === 0 ? NODE_TAGS[idx % NODE_TAGS.length] : null
  };
}

function buildTraces() {
  traces = [];
  fiducials = [];
  const step = 32;
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / step);

  for (let r = 2; r < rows; r += 4) {
    for (let c = 2; c < cols; c += 4) {
      fiducials.push({ x: c * step + 0.5, y: r * step + 0.5 });
    }
  }

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const count = Math.min(92, Math.max(46, Math.floor((cols * rows) / 8.5)));
  for (let i = 0; i < count; i++) {
    let cx = Math.floor(rand() * cols) * step + 0.5;
    let cy = Math.floor(rand() * rows) * step + 0.5;
    const rawPts: Point[] = [{ x: cx, y: cy }];
    const segs = 3 + Math.floor(rand() * 4);
    let horiz = rand() > 0.5;
    for (let s = 0; s < segs; s++) {
      const len = (1 + Math.floor(rand() * 3)) * step * (rand() > 0.5 ? 1 : -1);
      if (horiz) cx = Math.max(step + 0.5, Math.min(width - step + 0.5, cx + len));
      else cy = Math.max(step + 0.5, Math.min(height - step + 0.5, cy + len));
      if (cx !== rawPts[rawPts.length - 1].x || cy !== rawPts[rawPts.length - 1].y) {
        rawPts.push({ x: cx, y: cy });
      }
      horiz = !horiz;
    }

    const rec = createTraceRecord(rawPts, rand, i, false);
    if (rec) {
      traces.push(rec);
      if (rand() < 0.3) {
        const offsetPts = rawPts.map((p) => ({ x: p.x + 5, y: p.y + 5 }));
        const sibling = createTraceRecord(offsetPts, rand, i, true);
        if (sibling) {
          sibling.speed = rec.speed;
          sibling.phase = (rec.phase + 0.08) % 1;
          traces.push(sibling);
        }
      }
    }
  }
}

function pointAlongTrace(tr: TraceRecord, dist: number): Point {
  let d = Math.max(0, Math.min(tr.totalLen, dist));
  for (let j = 0; j < tr.lengths.length; j++) {
    if (d <= tr.lengths[j]) {
      const f = tr.lengths[j] ? d / tr.lengths[j] : 0;
      return {
        x: tr.pts[j].x + (tr.pts[j + 1].x - tr.pts[j].x) * f,
        y: tr.pts[j].y + (tr.pts[j + 1].y - tr.pts[j].y) * f
      };
    }
    d -= tr.lengths[j];
  }
  return tr.pts[tr.pts.length - 1];
}

function distToSeg(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function drawFrame(ctx: CanvasRenderingContext2D, time: number, staticOnly = false) {
  ctx.clearRect(0, 0, width, height);
  const b = staticOnly ? 0 : boost;
  const amp = 1 + b * 1.35;
  const radius = 210 + b * 75;
  const t = time * 0.001;
  const g = staticOnly ? 0 : glow;

  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';

  // 1. Whisper-quiet schematic fiducial marks
  for (let i = 0; i < fiducials.length; i++) {
    const f = fiducials[i];
    const h = g > 0 ? Math.max(0, 1 - Math.hypot(f.x - smx, f.y - smy) / (radius * 1.15)) * g : 0;
    const a = 0.016 + Math.min(0.24, h * h * 0.05 * amp);
    ctx.strokeStyle = `rgba(210, 224, 255, ${a.toFixed(3)})`;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(f.x - 2.5, f.y);
    ctx.lineTo(f.x + 2.5, f.y);
    ctx.moveTo(f.x, f.y - 2.5);
    ctx.lineTo(f.x, f.y + 2.5);
    ctx.stroke();
  }

  // 2. Chamfered precision traces, vias, pads & micro-packets
  for (let i = 0; i < traces.length; i++) {
    const tr = traces[i];
    let eased = 0;
    if (g > 0) {
      let minD = Infinity;
      for (let j = 1; j < tr.pts.length; j++) {
        const d = distToSeg(smx, smy, tr.pts[j - 1].x, tr.pts[j - 1].y, tr.pts[j].x, tr.pts[j].y);
        if (d < minD) minD = d;
      }
      const heat = Math.max(0, 1 - minD / radius);
      eased = heat * heat * (3 - 2 * heat) * g;
    }

    const baseAlpha = (tr.isBusSibling ? 0.013 : 0.018) + Math.min(0.38, eased * 0.078 * amp);
    ctx.strokeStyle =
      eased > 0.02
        ? `rgba(196, 218, 255, ${baseAlpha.toFixed(3)})`
        : `rgba(255, 255, 255, ${baseAlpha.toFixed(3)})`;
    ctx.lineWidth = (tr.isBusSibling ? 0.75 : 0.9) + b * 0.16;
    ctx.beginPath();
    ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
    for (let j = 1; j < tr.pts.length; j++) ctx.lineTo(tr.pts[j].x, tr.pts[j].y);
    ctx.stroke();

    if (eased > 0.12 && tr.pts.length > 3) {
      ctx.fillStyle = `rgba(210, 226, 255, ${Math.min(0.42, eased * 0.095 * amp).toFixed(3)})`;
      for (let j = 1; j < tr.pts.length - 1; j += 2) {
        ctx.fillRect(tr.pts[j].x - 0.75, tr.pts[j].y - 0.75, 1.5, 1.5);
      }
    }

    const first = tr.pts[0];
    const last = tr.pts[tr.pts.length - 1];
    const nodeAlpha = 0.032 + Math.min(0.56, eased * 0.125 * amp);
    for (const endPt of [first, last]) {
      if (tr.endStyle === 'pad') {
        ctx.fillStyle = '#0a0a0b';
        ctx.fillRect(endPt.x - 2.5, endPt.y - 1.5, 5, 3);
        ctx.strokeStyle = `rgba(205, 224, 255, ${nodeAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.75;
        ctx.strokeRect(endPt.x - 2.5, endPt.y - 1.5, 5, 3);
      } else {
        ctx.beginPath();
        ctx.arc(endPt.x, endPt.y, 1.9, 0, Math.PI * 2);
        ctx.fillStyle = '#0a0a0b';
        ctx.fill();
        ctx.lineWidth = 0.85;
        ctx.strokeStyle = `rgba(205, 224, 255, ${nodeAlpha.toFixed(3)})`;
        ctx.stroke();
      }
    }

    if (tr.tag && eased > 0.28) {
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(195, 215, 245, ${Math.min(0.52, (eased - 0.25) * 0.22 * amp).toFixed(3)})`;
      ctx.fillText(tr.tag, first.x + 5, first.y - 5);
    }

    if (eased > 0.08) {
      const headDist = ((t * tr.speed + tr.phase) % 1) * tr.totalLen;
      const tailLen = Math.min(18 + b * 14, tr.totalLen * 0.32);
      const steps = 6;
      const headPt = pointAlongTrace(tr, headDist);

      for (let s = 0; s < steps; s++) {
        const d0 = headDist - (s / steps) * tailLen;
        const d1 = headDist - ((s + 1) / steps) * tailLen;
        if (d1 < 0) break;
        const p0 = pointAlongTrace(tr, d0);
        const p1 = pointAlongTrace(tr, d1);
        const segFade = 1 - s / steps;
        const a = Math.min(0.78, eased * segFade * segFade * 0.22 * amp);
        ctx.strokeStyle = `rgba(225, 238, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = 1 + b * 0.25;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      const haloRadius = 3.0 + b * 2.2;
      const halo = ctx.createRadialGradient(headPt.x, headPt.y, 0, headPt.x, headPt.y, haloRadius);
      halo.addColorStop(0, `rgba(236, 246, 255, ${Math.min(0.95, eased * 0.32 * amp).toFixed(3)})`);
      halo.addColorStop(0.5, `rgba(198, 222, 255, ${Math.min(0.42, eased * 0.1 * amp).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(198, 222, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(headPt.x, headPt.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function tick(time: number) {
  rafId = 0;
  if (!ctxRef || reducedMotion || document.hidden) return;

  smx += (mx - smx) * 0.12;
  smy += (my - smy) * 0.12;
  const glowRate = targetGlow > glow ? 0.14 : 0.045;
  glow += (targetGlow - glow) * glowRate;
  const boostRate = targetBoost > boost ? 0.22 : 0.045;
  boost += (targetBoost - boost) * boostRate;

  if (targetGlow === 0 && glow < 0.005 && targetBoost === 0 && boost < 0.005) {
    glow = 0;
    boost = 0;
    drawFrame(ctxRef, 0, true);
    return;
  }

  drawFrame(ctxRef, time, false);
  rafId = requestAnimationFrame(tick);
}

function triggerImpulse(x: number, y: number) {
  const now = performance.now();
  const isRapid = now - lastImpulseTime < 750;
  lastImpulseTime = now;

  mx = x;
  my = y;
  if (glow < 0.05) {
    smx = x;
    smy = y;
  }
  targetGlow = 1;
  targetBoost = Math.min(1.8, isRapid ? targetBoost + 0.42 : Math.max(targetBoost, 0.22));
  ensureLoop();

  window.clearTimeout(boostDecayTimer);
  boostDecayTimer = window.setTimeout(() => {
    targetBoost = 0;
    ensureLoop();
  }, 850);
}

function ensureLoop() {
  if (rafId || !ctxRef || reducedMotion || document.hidden) return;
  rafId = requestAnimationFrame(tick);
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  const el = target instanceof Element ? target : null;
  return Boolean(el?.closest('a, button, input, textarea, select, summary, [role="button"]'));
}

function handlePointerDown(e: PointerEvent) {
  if (reducedMotion || isInteractiveTarget(e.target)) return;

  if (e.pointerType !== 'touch') {
    if (e.button !== 0) return;
    triggerImpulse(e.clientX, e.clientY);
    return;
  }

  touchPointerId = e.pointerId;
  touchStartX = e.clientX;
  touchStartY = e.clientY;
  touchMoved = false;
}

function handlePointerMove(e: PointerEvent) {
  if (reducedMotion) return;

  if (e.pointerType === 'touch') {
    if (touchPointerId === e.pointerId && !touchMoved) {
      if (Math.hypot(e.clientX - touchStartX, e.clientY - touchStartY) > 10) {
        touchMoved = true;
      }
    }
    return;
  }

  window.clearTimeout(touchFadeTimer);
  mx = e.clientX;
  my = e.clientY;
  if (glow < 0.05 && smx < -5000) {
    smx = mx;
    smy = my;
  }
  targetGlow = 1;
  ensureLoop();
}

function handlePointerUp(e: PointerEvent) {
  if (e.pointerType !== 'touch' || e.pointerId !== touchPointerId) return;
  const wasTap = !touchMoved;
  touchPointerId = null;
  touchMoved = false;

  if (!wasTap || reducedMotion) return;

  window.clearTimeout(touchFadeTimer);
  triggerImpulse(e.clientX, e.clientY);
  touchFadeTimer = window.setTimeout(() => {
    targetGlow = 0;
    ensureLoop();
  }, 950 + Math.round(targetBoost * 350));
}

function handlePointerCancel(e: PointerEvent) {
  if (e.pointerType !== 'touch' || e.pointerId !== touchPointerId) return;
  touchPointerId = null;
  touchMoved = false;
}

function handlePointerLeave(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  targetGlow = 0;
}

function handleVisibilityChange() {
  if (document.hidden) {
    stopLoop();
  } else if (targetGlow > 0 || glow > 0.005) {
    ensureLoop();
  }
}

function handleMediaChange() {
  reducedMotion = motionQuery?.matches ?? false;
  if (reducedMotion) {
    stopLoop();
    window.clearTimeout(touchFadeTimer);
    window.clearTimeout(boostDecayTimer);
    touchPointerId = null;
    touchMoved = false;
    glow = 0;
    targetGlow = 0;
    boost = 0;
    targetBoost = 0;
    mx = -9999;
    my = -9999;
    smx = -9999;
    smy = -9999;
    if (ctxRef) drawFrame(ctxRef, 0, true);
  }
}

function resizeCanvas(force = false) {
  const canvas = canvasRef.value;
  if (!canvas || !ctxRef) return;

  const nextWidth = Math.round(document.documentElement.clientWidth || window.innerWidth);
  const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
  const widthChanged = nextWidth !== width;
  const dprChanged = nextDpr !== dpr;

  let nextHeight = height;
  if (force || widthChanged || dprChanged) {
    canvas.style.height = '';
    nextHeight = Math.max(Math.round(canvas.clientHeight), window.innerHeight);
  } else {
    // Ignore mobile browser URL-bar height fluctuations when width is unchanged.
    // Only grow the backing buffer if the viewport exceeds the current buffer height.
    if (window.innerHeight <= height) return;
    nextHeight = window.innerHeight;
  }

  width = nextWidth;
  height = nextHeight;
  dpr = nextDpr;

  canvas.style.height = `${height}px`;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctxRef.setTransform(dpr, 0, 0, dpr, 0, 0);

  buildTraces();

  if (reducedMotion || !rafId) {
    drawFrame(ctxRef, 0, true);
  }
}

function handleResize() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => resizeCanvas(false), 120);
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctxRef = ctx;

  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion = motionQuery.matches;

  resizeCanvas(true);

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });
  window.addEventListener('pointercancel', handlePointerCancel, { passive: true });
  window.addEventListener('pointerleave', handlePointerLeave);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  motionQuery.addEventListener('change', handleMediaChange);
});

onBeforeUnmount(() => {
  stopLoop();
  window.clearTimeout(resizeTimer);
  window.clearTimeout(touchFadeTimer);
  window.clearTimeout(boostDecayTimer);
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('pointerdown', handlePointerDown);
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerup', handlePointerUp);
  window.removeEventListener('pointercancel', handlePointerCancel);
  window.removeEventListener('pointerleave', handlePointerLeave);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  motionQuery?.removeEventListener('change', handleMediaChange);
  ctxRef = null;
});
</script>

<template>
  <canvas ref="canvasRef" class="systems-trace" aria-hidden="true"></canvas>
</template>

<style scoped>
.systems-trace {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  height: 100lvh;
  pointer-events: none;
  z-index: 0;
}
</style>
