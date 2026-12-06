/** ₺ biçimi: binlik ayracı nokta, kuruş varsa virgül (tr). */
export function money(n: number): string {
  const [int, dec] = n.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `₺${grouped}${dec === '00' ? '' : ',' + dec}`;
}

const p2 = (n: number) => String(n).padStart(2, '0');
/** "05.12.2026 14:00" */
export const dateTimeLabel = (d: Date) => `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
