<script setup lang="ts">
import { PATENTS, RECOGNITION } from '../data/profile';
</script>

<template>
  <section id="recognition" class="section">
    <h2 class="section-label">Speaking &amp; Recognition</h2>
    <ul class="rec-list" role="list">
      <li v-for="row in RECOGNITION" :key="`${row.category}-${row.title}`" class="rec-row">
        <div class="rec-inner">
          <span class="rec-cat">{{ row.category }}</span>
          <div class="rec-main">
            <span class="rec-title">{{ row.title }}</span>
            <span class="rec-detail">{{ row.detail }}</span>
          </div>
          <span class="rec-year">{{ row.year }}</span>
        </div>
      </li>
    </ul>
  </section>

  <section id="patents" class="section patents-section">
    <h2 class="section-label">Patents</h2>
    <ul class="patent-list" role="list">
      <li v-for="patent in PATENTS" :key="patent.number" class="patent-row">
        <span class="patent-id">{{ patent.number }}</span>
        <span class="patent-year">{{ patent.year }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.rec-list {
  list-style: none;
  border-top: 1px solid var(--border);
}

.rec-row {
  border-bottom: 1px solid var(--border);
}

.rec-inner {
  display: grid;
  grid-template-columns: 92px 1fr auto;
  gap: 14px;
  align-items: baseline;
  padding: 13px 6px;
}

.rec-cat {
  font-family: var(--font-sans);
  font-size: 12.5px;
  color: var(--text-muted);
}

.rec-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rec-title {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text);
}

.rec-detail {
  font-size: 12.5px;
  color: var(--text-muted);
}

.rec-year {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  white-space: nowrap;
}

.patents-section {
  margin-bottom: 56px;
}

.patent-list {
  list-style: none;
  border-top: 1px solid var(--border);
}

.patent-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 11px 6px;
  border-bottom: 1px solid var(--border);
}

.patent-id {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

.patent-year {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  white-space: nowrap;
}

@media (max-width: 640px) {
  .rec-inner {
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
  }

  .rec-cat {
    grid-column: 1 / -1;
  }

  .patent-row {
    flex-direction: column;
    gap: 3px;
  }
}
</style>
