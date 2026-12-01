<script lang="ts">
  import { dismissReminderModal, reminderModal } from './reminder.svelte';
  import { t } from '../../i18n/index.svelte';

  // Informational modal channel (SPEC Section 8.3): dismissable, unlike the
  // non-dismissable Salah Mode alertdialog.
</script>

{#if reminderModal.dhikr}
  <div class="fixed inset-0 z-40 grid place-items-center bg-[rgba(6,8,12,0.55)]">
    <div class="mx-4 w-full max-w-lg rounded-2xl bg-surface-0 p-6" role="dialog" aria-modal="true" aria-label={t('adhkar.reminderTitle')}>
      <p class="text-xs font-semibold text-accent">{t('adhkar.reminderTitle')}</p>
      <p class="mt-3 font-arabic leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.125rem, 2.2vw, 1.5rem)">
        {reminderModal.dhikr.text}
      </p>
      <p class="mt-3 text-xs text-ink-3" dir="rtl">{reminderModal.dhikr.chapter}</p>
      <button
        type="button"
        onclick={dismissReminderModal}
        class="mt-5 w-full rounded-lg border border-line-1 px-4 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
      >
        {t('adhkar.close')}
      </button>
    </div>
  </div>
{/if}
