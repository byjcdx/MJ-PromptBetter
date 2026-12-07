import type { Session, StudioDraft, Variant } from './generator';
import { defaults } from './parameters';

export type AppTheme = 'dark' | 'light';
export type Favorite = { id: string; item: Variant; scene: string; model: string; ratio: string };
export const emptyDraft: StudioDraft = { brief: '', presetIds: [], settings: defaults };

export function readStorage<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(window.localStorage.getItem(`prompt-studio:${key}`) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: AppTheme | StudioDraft | Session[] | Favorite[]) {
  try {
    window.localStorage.setItem(`prompt-studio:${key}`, JSON.stringify(value));
  } catch {
    // The workspace still works if storage is disabled or full.
  }
}

export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const field = document.createElement('textarea');
    field.value = value;
    field.readOnly = true;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    const active = document.activeElement;
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand('copy')) throw new Error('浏览器无法读取剪贴板。可以选中文本后手动复制。');
    } finally {
      field.remove();
      if (active instanceof HTMLElement) active.focus({ preventScroll: true });
    }
  }
}
