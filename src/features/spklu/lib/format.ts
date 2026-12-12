// Indonesian number formatting: 41.820 · 6,09 · Rp 15,0 M
const nf = (digits: number) =>
  new Intl.NumberFormat('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function formatNumber(value: number, digits = 0) {
  return nf(digits).format(value);
}

export function formatPercent(value: number, digits = 0) {
  return `${formatNumber(value, digits)}%`;
}

/** Billions of rupiah as "Rp 2,5 M". */
export function formatRupiahBillion(value: number, digits = 1) {
  return `Rp ${formatNumber(value, digits)} M`;
}

export function formatYears(value: number) {
  return `${formatNumber(value, 1)} tahun`;
}
