export function productLink(code: string, origin: string) {
  return new URL(`/p/${encodeURIComponent(code)}`, origin).href;
}
export function scanCode(value: string) {
  const code = value.trim();
  if (!/^https?:\/\//i.test(code)) return code;
  try {
    const url = new URL(code);
    const match = /^\/p\/([^/]+)\/?$/.exec(url.pathname);
    return match?.[1] ? decodeURIComponent(match[1]) : '';
  } catch { return ''; }
}
export function availableStock(stock: number) { return stock > 0; }
