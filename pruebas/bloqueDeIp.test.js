import { describe, expect, it } from 'vitest';
import { bloqueDeIp } from '../supabase/functions/enviar-solicitud/bloqueDeIp.js';

describe('bloqueDeIp', () => {
  it.each([
    ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2::/64'],
    ['2001:0DB8:0001:0002:0000:0000:0000:0001', '2001:db8:1:2::/64'],
    ['2001:db8::1', '2001:db8:0:0::/64'],
    ['::1', '0:0:0:0::/64'],
    ['fe80::1%eth0', 'fe80:0:0:0::/64'],
  ])('reduce la IPv6 %s a su bloque /64', (ip, bloque) => {
    expect(bloqueDeIp(ip)).toBe(bloque);
  });

  it.each(['::ffff:203.0.113.7', '::FFFF:cb00:7107', '0:0:0:0:0:ffff:203.0.113.7', '203.0.113.7'])(
    'trata %s como la IPv4',
    (ip) => expect(bloqueDeIp(ip)).toBe('203.0.113.7'),
  );

  it('no inventa un bloque para algo que no es una dirección', () => {
    expect(bloqueDeIp('desconocida')).toBe('desconocida');
    expect(bloqueDeIp('a:b:c')).toBe('desconocida');
  });
});
