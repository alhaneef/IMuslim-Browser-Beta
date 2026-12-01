/**
 * Toast notifications (SPEC Section 8.3 channels) - plain text only, stacked,
 * auto-dismissing. No emojis (UI standard Section 2).
 */
export interface Toast {
  id: number;
  title: string;
  text: string;
}

let nextId = 1;

export const toasts = $state<{ items: Toast[] }>({ items: [] });

export function pushToast(title: string, text: string, timeoutMs = 5000): void {
  const id = nextId++;
  toasts.items = [...toasts.items, { id, title, text }].slice(-3);
  setTimeout(() => {
    toasts.items = toasts.items.filter((t) => t.id !== id);
  }, timeoutMs);
}

export function dismissToast(id: number): void {
  toasts.items = toasts.items.filter((t) => t.id !== id);
}
