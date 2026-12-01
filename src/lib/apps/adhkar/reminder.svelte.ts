/**
 * Periodic Adhkar reminder scheduler (SPEC Section 8.3): surfaces an authentic
 * dhikr from the verified corpus through the configured channels (toast,
 * native notification, modal), honoring quiet hours and the interval.
 * The dashboard dhikr widget is always available as a passive channel.
 */
import { loadAdhkar } from '../../data/loader';
import { isQuietHour } from './adhkar-store-schema';
import { adhkarSettings } from './adhkar-store.svelte';
import { pushToast } from '../../ui/toasts.svelte';

interface DhikrPick {
  text: string;
  chapter: string;
}

let recent: string[] = [];
let lastFiredAt = 0;
let timer: ReturnType<typeof setInterval> | null = null;

export const reminderModal = $state<{ dhikr: DhikrPick | null }>({ dhikr: null });

export function dismissReminderModal(): void {
  reminderModal.dhikr = null;
}

async function deliver(): Promise<void> {
  try {
    const data = await loadAdhkar();
    const items = data.chapters.flatMap((ch) => ch.items.map((item) => ({ text: item.text, chapter: ch.category })));
    const pool = items.filter((item) => !recent.includes(item.text));
    const source = pool.length > 0 ? pool : items;
    const pick = source[Math.floor(Math.random() * source.length)];
    if (!pick) return;
    recent = [...recent, pick.text].slice(-30);

    for (const channel of adhkarSettings.channels) {
      if (channel === 'toast') {
        pushToast('Adhkar', pick.text, 10000);
      } else if (channel === 'notification') {
        try {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Adhkar', { body: pick.text });
          }
        } catch {
          // notification channel unavailable on this platform; other channels still deliver
        }
      } else if (channel === 'modal') {
        reminderModal.dhikr = pick;
      }
    }
  } catch {
    // dataset integrity failure: reminders skip silently rather than fake content
  }
}

function check(): void {
  const now = new Date();
  if (!adhkarSettings.remindersEnabled) return;
  if (isQuietHour(adhkarSettings, now.getHours() + now.getMinutes() / 60)) return;
  if (Date.now() - lastFiredAt < adhkarSettings.intervalMinutes * 60000) return;
  lastFiredAt = Date.now();
  void deliver();
}

/** Idempotent start; returns a disposer. */
export function startReminders(): () => void {
  if (timer === null) {
    timer = setInterval(check, 30000);
  }
  return () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** Test seam: reset scheduler memory. */
export function resetReminderMemory(): void {
  recent = [];
  lastFiredAt = 0;
}
