/** Keep source months stable across time zones and languages. */
export function jobDate(value: string | undefined, lang: string) {
  if (!value || !/^\d{4}-\d\d$/.test(value)) return value;
  return new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(value + '-01T00:00Z'));
}
