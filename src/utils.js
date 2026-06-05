export const periodRank = {
  '2023 상반기': 1,
  '2023 하반기': 2,
  '2024 상반기': 3,
  '2024 하반기': 4,
  '2025 상반기': 5,
  '2025 하반기': 6,
};

export function formatPercent(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  return `${(Number(value) * 100).toFixed(digits)}%`;
}

export function formatPp(value, digits = 1, signed = true) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
  const pp = Number(value) * 100;
  if (pp === 0) return '0.0%p';
  const sign = signed ? (pp > 0 ? '▲ ' : '▼ ') : '';
  return `${sign}${Math.abs(pp).toFixed(digits)}%p`;
}

export function sortData(data, key, direction = 'desc') {
  if (!key) return data;
  return [...data].sort((a, b) => {
    let aVal = a[key];
    let bVal = b[key];
    
    if (aVal === null || aVal === undefined) aVal = '';
    if (bVal === null || bVal === undefined) bVal = '';

    if (typeof aVal === 'string' || typeof bVal === 'string') {
      const aStr = String(aVal);
      const bStr = String(bVal);
      return direction === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    }
    return direction === 'asc' ? aVal - bVal : bVal - aVal;
  });
}

export function sortByPeriod(a, b) {
  return (periodRank[a.period] || 99) - (periodRank[b.period] || 99);
}

export function compactLabel(text, max = 24) {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function rateTone(value) {
  if (value === null || value === undefined) return 'neutral';
  if (value >= 0.975) return 'strong';
  if (value >= 0.95) return 'good';
  if (value >= 0.9) return 'warning';
  return 'risk';
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
