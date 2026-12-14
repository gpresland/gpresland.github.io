<script setup lang="ts">
import { PROFILE } from '../data/profile';
import { useCopyEmail } from '../composables/useCopyEmail';

const year = new Date().getFullYear();
const { copied, copyEmail } = useCopyEmail();
</script>

<template>
  <footer id="connect" class="footer">
    <div class="footer-left">
      <span>{{ PROFILE.name }}</span>
      <span class="dot" aria-hidden="true">·</span>
      <span class="year">{{ year }}</span>
    </div>
    <div class="footer-links">
      <button
        type="button"
        class="footer-btn"
        :aria-label="`Copy email address: ${PROFILE.emailDisplay}`"
        @click="copyEmail"
      >
        <span class="copy-label-stack">
          <span :class="{ 'is-hidden': copied }" :aria-hidden="copied || undefined">{{ PROFILE.emailDisplay }}</span>
          <span :class="{ 'is-hidden': !copied }" :aria-hidden="!copied || undefined">Copied</span>
        </span>
      </button>
      <a
        v-for="social in PROFILE.socials"
        :key="social.label"
        :href="social.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ social.label }}
      </a>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 20px;
  padding-top: 24px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  color: var(--text-muted);
}

.footer-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.year {
  font-family: var(--font-mono);
  font-size: 12px;
}

.footer-links {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.footer-links a,
.footer-btn {
  display: inline-flex;
  align-items: center;
  min-block-size: 24px;
  color: var(--text-secondary);
  background: none;
  border: 0;
  padding: 4px 0;
  font-family: inherit;
  font-size: inherit;
  cursor: pointer;
  transition: color 0.15s ease;
}

@media (pointer: coarse) {
  .footer-links a,
  .footer-btn {
    min-block-size: 44px;
  }
}

.footer-btn {
  font-family: var(--font-mono);
  font-size: 12px;
}

.footer-links a:hover,
.footer-btn:hover {
  color: var(--text);
}

.copy-label-stack {
  display: inline-grid;
  justify-items: start;
  align-items: center;
}

.copy-label-stack > * {
  grid-area: 1 / 1;
}

.copy-label-stack > .is-hidden {
  visibility: hidden;
}
</style>
