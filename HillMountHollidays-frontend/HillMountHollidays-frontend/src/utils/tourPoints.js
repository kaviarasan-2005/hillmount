const entities = { amp: '&', nbsp: ' ', quot: '"', apos: "'", lt: '<', gt: '>', bull: '•', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘' };

export function splitTourPoints(value) {
  if (Array.isArray(value)) return value.flatMap(splitTourPoints);
  if (typeof value !== 'string') return [];
  return value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?\s*>|<\/(?:p|li|div|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (entity[0] !== '#') return entities[entity.toLowerCase()] ?? match;
      const number = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : '';
    })
    .split(/[|\r\n]+/)
    .map((point) => point.replace(/^\s*[•●✓✔✕✖]\s*/, '').trim())
    .filter(Boolean);
}
