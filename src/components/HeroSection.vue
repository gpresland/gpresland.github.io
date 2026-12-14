<script setup lang="ts">
import { PROFILE } from '../data/profile';
import { useCopyEmail } from '../composables/useCopyEmail';

const { copied, copyEmail } = useCopyEmail();
</script>

<template>
  <section class="section hero">
    <h1 class="headline">
      <span class="headline-lead">{{ PROFILE.headlineLead }}</span>
      <span class="headline-sub">{{ PROFILE.headlineSub }}</span>
    </h1>
    <p class="bio">
      {{ PROFILE.bioLead }}<a href="#patents" class="inline-anchor">{{ PROFILE.bioPatentLinkText }}</a>{{ PROFILE.bioTail }}
    </p>

    <div class="actions">
      <a
        v-for="social in PROFILE.socials"
        :key="social.label"
        :href="social.href"
        target="_blank"
        rel="noopener noreferrer"
        class="action-link"
      >
        {{ social.label }} <span class="arrow" aria-hidden="true">↗</span>
      </a>
      <button
        type="button"
        class="action-link email-btn"
        :aria-label="`Copy email address: ${PROFILE.emailDisplay}`"
        @click="copyEmail"
      >
        <span class="btn-label-stack">
          <span :class="{ 'is-hidden': copied }" :aria-hidden="copied || undefined">{{ PROFILE.emailDisplay }}</span>
          <span :class="{ 'is-hidden': !copied }" :aria-hidden="!copied || undefined">Email copied</span>
        </span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.hero {
  margin-bottom: 76px;
}

.headline {
  display: flex;
  flex-direction: column;
  font-size: clamp(27px, 4vw, 37px);
  font-weight: 500;
  line-height: 1.22;
  letter-spacing: -0.03em;
  color: var(--text);
  margin-bottom: 22px;
  max-width: 24em;
  text-wrap: balance;
}

.headline-sub {
  color: var(--text-secondary);
  font-weight: 400;
}

.bio {
  font-size: 15.5px;
  line-height: 1.7;
  color: var(--text-secondary);
  max-width: 44em;
}

.inline-anchor {
  color: var(--text);
  text-decoration: underline;
  text-decoration-color: rgba(var(--accent-rgb), 0.35);
  text-underline-offset: 3px;
  transition: text-decoration-color 0.16s ease, color 0.16s ease;
}

.inline-anchor:hover {
  color: #ffffff;
  text-decoration-color: rgba(var(--accent-rgb), 0.75);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 28px;
}

.action-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.action-link:hover {
  border-color: var(--border-strong);
  background: var(--surface-hover);
}

.email-btn {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--text-secondary);
}

.email-btn:hover {
  color: var(--text);
}

.btn-label-stack {
  display: inline-grid;
  place-items: center;
}

.btn-label-stack > span {
  grid-area: 1 / 1;
}

.btn-label-stack > .is-hidden {
  visibility: hidden;
}

.arrow {
  color: var(--text-muted);
  font-size: 12px;
}

@media (pointer: coarse) {
  .action-link {
    min-height: 44px;
    padding: 10px 15px;
  }
}
</style>
