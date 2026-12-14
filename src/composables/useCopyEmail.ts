import { onBeforeUnmount, ref } from 'vue';
import { PROFILE } from '../data/profile';

export const liveAnnouncement = ref('');

let announceTimer: number | undefined;

export function announcePolite(message: string) {
  window.clearTimeout(announceTimer);
  liveAnnouncement.value = '';
  announceTimer = window.setTimeout(() => {
    liveAnnouncement.value = message;
  }, 50);
}

export function useCopyEmail() {
  const copied = ref(false);
  let resetTimer: number | undefined;

  async function copyEmail() {
    const [user, domain, tld] = PROFILE.emailParts;
    const addr = `${user}@${domain}.${tld}`;
    try {
      await navigator.clipboard.writeText(addr);
      copied.value = true;
      announcePolite('Email address copied to clipboard.');
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copied.value = false;
      }, 2000);
    } catch {
      window.location.href = `mailto:${addr}`;
    }
  }

  onBeforeUnmount(() => {
    window.clearTimeout(resetTimer);
  });

  return { copied, copyEmail };
}
