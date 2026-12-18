// Anonymous GET returned 404 on 2026-12-18. Keep original URLs in content
// and remove entries here when public access has been confirmed.
const unavailable = new Set([
  'https://github.com/yoesitooo/HorumLife',
  'https://github.com/yoesitooo/SDD-Ecosystem-core',
  'https://github.com/yoesitooo/LexCO',
  'https://github.com/DrkGodEater9/repoTeam',
]);

export function visibleRepository(url?: string) {
  return url && unavailable.has(url) ? undefined : url;
}

export function socialDestination(url: string) {
  return url === 'https://horumlabs.com/autor/Jhoe' ? 'https://horumlabs.com' : url;
}
