<script setup lang="ts">
import SystemsTrace from './components/SystemsTrace.vue';
import SiteHeader from './components/SiteHeader.vue';
import HeroSection from './components/HeroSection.vue';
import SelectedWork from './components/SelectedWork.vue';
import CareerTimeline from './components/CareerTimeline.vue';
import FocusAndRecognition from './components/FocusAndRecognition.vue';
import SiteFooter from './components/SiteFooter.vue';
import { liveAnnouncement } from './composables/useCopyEmail';
</script>

<template>
  <SystemsTrace />
  <div id="top" class="page-shell">
    <a href="#main-content" class="skip-link visually-hidden">Skip to main content</a>
    <SiteHeader />
    <main id="main-content" tabindex="-1">
      <HeroSection />
      <SelectedWork />
      <CareerTimeline />
      <FocusAndRecognition />
    </main>
    <SiteFooter />
    <div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {{ liveAnnouncement }}
    </div>
  </div>
</template>
