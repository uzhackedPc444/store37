// Device-level look preferences: applied before first paint by the inline script in __root.
export type ThemeMode = 'dark' | 'light';
export const FONT_SCALES = [0.85, 0.92, 1, 1.1, 1.2, 1.3] as const;
export const DEFAULT_FONT_SCALE = 1;
export const MIN_FONT_SCALE = 0.5;
export const MAX_FONT_SCALE = 2;
export function clampFontScale(n: number) { if (!Number.isFinite(n)) return DEFAULT_FONT_SCALE; return Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, Math.round(n * 100) / 100)); }
const THEME_KEY = 'sc-theme';
const FONT_KEY = 'sc-font-scale';

export function readAppearance(): { theme: ThemeMode; fontScale: number } {
  if (typeof window === 'undefined') return { theme: 'dark', fontScale: DEFAULT_FONT_SCALE };
  const theme = localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  const n = Number(localStorage.getItem(FONT_KEY));
  return { theme, fontScale: n > 0 ? clampFontScale(n) : DEFAULT_FONT_SCALE };
}

export function applyAppearance(theme: ThemeMode, fontScale: number) {
  localStorage.setItem(THEME_KEY, theme);
  localStorage.setItem(FONT_KEY, String(fontScale));
  const root = document.documentElement;
  root.classList.toggle('light', theme === 'light');
  root.classList.toggle('dark', theme !== 'light');
  previewFontScale(fontScale);
}

/** Applies a size without saving it, for the confirm-before-keep flow. */
export function previewFontScale(fontScale: number) {
  document.documentElement.style.setProperty('--app-zoom', String(clampFontScale(fontScale)));
}

export const appearanceBootScript = `try{var t=localStorage.getItem('${THEME_KEY}');var f=Number(localStorage.getItem('${FONT_KEY}'))||1;f=Math.min(2,Math.max(0.5,f));var l=localStorage.getItem('sc-lang');if(l)document.documentElement.lang=l;var r=document.documentElement;if(t==='light'){r.classList.add('light')}else{r.classList.add('dark')}r.style.setProperty('--app-zoom',String(f))}catch(e){}`;
