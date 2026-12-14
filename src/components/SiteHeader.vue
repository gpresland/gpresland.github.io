<script setup lang="ts">
import { PROFILE } from '../data/profile';
import writingManifest from '../data/writing-manifest.json';

const hasWriting = Array.isArray(writingManifest) && writingManifest.length > 0;
</script>

<template>
  <header class="topbar">
    <a class="brand" href="#top">
      <img
        class="avatar"
        src="/images/headshot.jpg"
        alt=""
        width="36"
        height="36"
        decoding="async"
      />
      <div class="brand-text">
        <span class="brand-name">{{ PROFILE.name }}</span>
        <span class="brand-sub">{{ PROFILE.subtitle }}</span>
      </div>
    </a>

    <nav class="nav" aria-label="Primary">
      <ul class="nav-list">
        <li><a href="#work">Work</a></li>
        <li><a href="#timeline">Timeline</a></li>
        <li><a href="#patents">Patents</a></li>
        <li v-if="hasWriting"><a href="/writing/">Writing</a></li>
        <li><a href="#connect">Contact</a></li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 64px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--border-strong);
  background: #141417;
  flex-shrink: 0;
  filter: grayscale(65%) contrast(1.04);
  transition: filter 0.25s ease, border-color 0.25s ease;
}

.brand:hover .avatar {
  filter: grayscale(0%) contrast(1);
  border-color: rgba(var(--accent-rgb), 0.4);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  min-width: 0;
}

.brand-name {
  font-size: 14.5px;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: var(--text);
}

.brand-sub {
  font-size: 12.5px;
  line-height: 1.35;
  color: var(--text-muted);
  text-wrap: balance;
}

.nav-list {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav a {
  display: inline-flex;
  align-items: center;
  min-block-size: 28px;
  font-size: 13.5px;
  color: var(--text-secondary);
  padding: 5px 9px;
  border-radius: var(--radius-sm);
  transition: color 0.16s ease, background 0.16s ease;
}

@media (pointer: coarse) {
  .nav a {
    min-block-size: 44px;
    padding: 8px 11px;
  }
}

.nav a:hover {
  color: var(--text);
  background: rgba(255, 255, 255, 0.05);
}

@media (max-width: 600px) {
  .topbar {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 44px;
  }

  .nav-list {
    margin-left: -9px;
    flex-wrap: wrap;
  }
}
</style>
