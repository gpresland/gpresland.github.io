<script setup lang="ts">
import { TIMELINE } from '../data/profile';
</script>

<template>
  <section id="timeline" class="section">
    <h2 class="section-label">Timeline</h2>
    <ol class="timeline" role="list">
      <li
        v-for="group in TIMELINE"
        :key="`${group.period}-${group.company}`"
        class="timeline-item"
        :class="{ 'is-current': group.current }"
      >
        <span class="via" aria-hidden="true"></span>

        <!-- Multi-stage grouped company tenure (e.g. Rocket Companies) -->
        <template v-if="group.stages.length > 1">
          <div class="timeline-head">
            <h3 class="company-heading">{{ group.company }}</h3>
            <span class="period">{{ group.period }}</span>
          </div>

          <ol class="stages" role="list">
            <li v-for="stage in group.stages" :key="`${stage.period}-${stage.role}`" class="stage-item">
              <div class="stage-head">
                <span class="stage-role">{{ stage.role }}</span>
                <span class="period stage-period">{{ stage.period }}</span>
              </div>
              <ul class="bullets" role="list">
                <li v-for="(bullet, idx) in stage.bullets" :key="idx">{{ bullet }}</li>
              </ul>
            </li>
          </ol>
        </template>

        <!-- Single-role tenure -->
        <template v-else>
          <div class="timeline-head">
            <div class="role-line">
              <h3 class="role">{{ group.stages[0].role }}</h3>
              <span class="sep" aria-hidden="true">·</span>
              <span class="company">{{ group.company }}</span>
            </div>
            <span class="period">{{ group.period }}</span>
          </div>

          <ul class="bullets" role="list">
            <li v-for="(bullet, idx) in group.stages[0].bullets" :key="idx">{{ bullet }}</li>
          </ul>
        </template>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.timeline {
  list-style: none;
  position: relative;
  padding-left: 26px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 8px;
  bottom: 12px;
  width: 1px;
  background: linear-gradient(
    to bottom,
    rgba(var(--accent-rgb), 0.3),
    var(--border) 18%,
    var(--border) 88%,
    transparent
  );
}

.timeline-item {
  position: relative;
  padding-bottom: 34px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.via {
  position: absolute;
  left: -26px;
  top: 6px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--bg);
  border: 1.5px solid rgba(255, 255, 255, 0.24);
  transition: border-color 0.2s ease;
}

.timeline-item:hover .via {
  border-color: rgba(var(--accent-rgb), 0.65);
}

.timeline-item.is-current .via {
  border-color: rgba(var(--accent-rgb), 0.72);
  box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.08);
}

.timeline-item.is-current .via::after {
  content: '';
  position: absolute;
  inset: 2.5px;
  border-radius: 50%;
  background: rgba(var(--accent-rgb), 0.9);
}

.timeline-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.company-heading,
.role {
  font-size: 14.5px;
  font-weight: 500;
  color: var(--text);
  letter-spacing: -0.01em;
}

.role-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
}

.sep {
  color: var(--text-muted);
}

.company {
  font-size: 14px;
  color: var(--text-secondary);
}

.period {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  white-space: nowrap;
}

.stages {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-left: 14px;
  border-left: 1px solid var(--border);
  margin-top: 12px;
}

.stage-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.stage-role {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text);
}

.stage-period {
  font-size: 11px;
}

.bullets {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bullets li {
  position: relative;
  padding-left: 15px;
  font-size: 13.5px;
  line-height: 1.58;
  color: var(--text-secondary);
}

.bullets li::before {
  content: '';
  position: absolute;
  left: 1px;
  top: 7.5px;
  width: 0;
  height: 0;
  border-top: 3.2px solid transparent;
  border-bottom: 3.2px solid transparent;
  border-left: 5px solid rgba(var(--accent-rgb), 0.45);
}

@media (max-width: 600px) {
  .timeline-head,
  .stage-head {
    flex-direction: column;
    gap: 2px;
  }
}

@media (forced-colors: active) {
  .timeline::before {
    background: CanvasText;
  }

  .timeline-item.is-current .via::after {
    background: CanvasText;
  }

  .bullets li::before {
    border-left-color: CanvasText;
  }
}
</style>
