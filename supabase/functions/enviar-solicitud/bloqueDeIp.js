/**
 * Lo que se usa para contar intentos. Una IPv4 cuenta por sí sola; una IPv6 cuenta
 * por su bloque /64, porque una sola conexión suele tener todo ese bloque.
 * @param {string} ip
 * @returns {string}
 */
export function bloqueDeIp(ip) {
  const direccion = ip.trim().split('%')[0];
  if (!direccion.includes(':')) return direccion;
  if (!URL.canParse(`http://[${direccion}]`)) return 'desconocida';

  // URL deja la dirección en una sola forma: hexadecimal, en minúsculas y con `::`.
  const normal = new URL(`http://[${direccion}]`).hostname.slice(1, -1);
  const [inicio, fin] = normal.split('::').map((parte) => (parte ? parte.split(':') : []));
  const grupos = fin ? [...inicio, ...Array(8 - inicio.length - fin.length).fill('0'), ...fin] : inicio;

  const esIpv4 = grupos.slice(0, 5).every((g) => g === '0') && grupos[5] === 'ffff';
  if (esIpv4) {
    return grupos.slice(6)
      .flatMap((g) => [parseInt(g, 16) >> 8, parseInt(g, 16) & 255])
      .join('.');
  }
  return `${grupos.slice(0, 4).join(':')}::/64`;
}
