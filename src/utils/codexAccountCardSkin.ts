/** Visual treatment follows the actual endpoint, independent of the editable provider name. */
export function resolveCodexAccountCardSkin(baseUrl?: string | null): string {
  if (!baseUrl?.trim()) return '';
  try {
    const url = new URL(baseUrl.trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
    if (hostname === 'aifast.link' || hostname.endsWith('.aifast.link')) {
      return 'codex-card-skin-apikey-fun';
    }
    return '';
  } catch {
    return '';
  }
}
