/** Signed years keep chronology sortable across BCE and CE, without Date's year limits. */
export function parseYear(value: number | string | undefined | null): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (!value?.trim()) return null;
  const match = value.trim().match(/^(?:c\.?\s*)?(-?\d[\d,]*)\s*(BCE|BC|CE|AD)?$/i);
  if (!match) return null;
  const year = Number(match[1].replaceAll(',', ''));
  return /BC/i.test(match[2] ?? '') ? -Math.abs(year) : year;
}

export function formatYear(value: number | string | undefined | null): string {
  const year = parseYear(value);
  if (year === null) return value ? String(value) : 'Date not recorded';
  return `${Math.abs(year).toLocaleString('en-US')} ${year < 0 ? 'BCE' : 'CE'}`;
}

export function plainText(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
}

export function refId(ref: string | { _id: string } | null | undefined): string {
  return typeof ref === 'string' ? ref : ref?._id ?? '';
}
