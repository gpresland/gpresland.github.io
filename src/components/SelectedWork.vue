<script setup lang="ts">
import { SELECTED_WORK } from '../data/profile';
</script>

<template>
  <section id="work" class="section">
    <h2 class="section-label">Selected Work</h2>
    <div class="work-grid">
      <article v-for="item in SELECTED_WORK" :key="item.title" class="work-item">
        <h3 class="work-title">{{ item.title }}</h3>
        <p class="work-desc">{{ item.description }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.work-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px 36px;
  padding-top: 22px;
  border-top: 1px solid var(--border);
}

.work-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.work-title {
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.014em;
  color: var(--text);
}

.work-desc {
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

@media (max-width: 620px) {
  .work-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
</style>
