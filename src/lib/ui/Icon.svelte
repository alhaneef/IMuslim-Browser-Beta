<script module lang="ts">
  /**
   * App icon set - inline SVG per docs/UI_UX_DESIGN_STANDARD.md Sections 2 and 11.
   * 24px grid, 1.5px stroke, currentColor, round caps/joins. No emojis anywhere.
   * Markup strings are static internal constants, never user input.
   */
  export const ICONS = {
    dashboard:
      '<path d="M4 4.75h6.25V11H4Z"/><path d="M13.75 4.75H20V11h-6.25Z"/><path d="M4 13h6.25v6.25H4Z"/><path d="M13.75 13H20v6.25h-6.25Z"/>',
    quran:
      '<path d="M12 6.2C10.1 4.9 7.7 4.2 5 4.2v13.6c2.7 0 5.1.7 7 2 1.9-1.3 4.3-2 7-2V4.2c-2.7 0-5.1.7-7 2Z"/><path d="M12 6.2v13.6"/>',
    hadith:
      '<path d="M7 4.75h10a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2Z"/><path d="M9 9.25h6"/><path d="M9 12.5h6"/><path d="M9 15.75h4"/>',
    adhkar:
      '<circle cx="12" cy="9.5" r="6"/><circle cx="12" cy="9.5" r="1.4" fill="currentColor" stroke="none"/><path d="M12 15.5v1.6"/><circle cx="12" cy="18.9" r="1.5"/>',
    salah:
      '<path d="M5.5 12C5.5 8.4 8.3 5.5 12 5.5c3.7 0 6.5 2.9 6.5 6.5"/><path d="M4.5 19.5v-7.5h15v7.5"/><path d="M10 19.5v-3a2 2 0 0 1 4 0v3"/><path d="M3 19.5h18"/>',
    khatm: '<path d="M7 4.75h10V20l-5-3.6L7 20Z"/>',
    projects:
      '<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"/>',
    notes:
      '<path d="M6.5 4.5h11A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18V6a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M8.5 8h7"/><path d="M8.5 12h7"/><path d="M8.5 16h4"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.6 15.6 20 20"/>',
    settings:
      '<path d="M4 7h16"/><circle cx="9" cy="7" r="2"/><path d="M4 12h16"/><circle cx="15" cy="12" r="2"/><path d="M4 17h16"/><circle cx="7" cy="17" r="2"/>',
    sun:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2"/><path d="M12 19.5v2"/><path d="M2.5 12h2"/><path d="M19.5 12h2"/><path d="M5.3 5.3l1.4 1.4"/><path d="M17.3 17.3l1.4 1.4"/><path d="M18.7 5.3l-1.4 1.4"/><path d="M6.7 17.3l-1.4 1.4"/>',
    moon: '<path d="M20 13.2A8 8 0 1 1 10.8 4a6.4 6.4 0 0 0 9.2 9.2Z"/>',
    monitor:
      '<path d="M3.5 5.5h17v9h-17Z"/><path d="M12 14.5V19"/><path d="M8 19h8"/>',
    globe:
      '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c3 3 3 14 0 17"/><path d="M12 3.5c-3 3-3 14 0 17"/>'
  } as const;

  export type IconName = keyof typeof ICONS;
</script>

<script lang="ts">
  let { name, size = 24 }: { name: IconName; size?: number } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {@html ICONS[name]}
</svg>
