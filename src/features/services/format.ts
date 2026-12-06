/** ₺ biçimi: binlik ayracı nokta, kuruş varsa virgül (tr). */
export function money(n: number): string {
  const [int, dec] = n.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `₺${grouped}${dec === '00' ? '' : ',' + dec}`;
}
