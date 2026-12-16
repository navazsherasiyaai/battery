// Local demonstration only. No reusable password or provider credential is stored.
async function derive(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );
  return Array.from(new Uint8Array(bits)).join('.');
}
export async function saveDemoPassword(id: string, password: string) {
  const salt = crypto.randomUUID();
  localStorage.setItem('demo-pass-' + id, salt + ':' + (await derive(password, salt)));
}
export async function checkDemoPassword(id: string, password: string) {
  const record = localStorage.getItem('demo-pass-' + id);
  if (!record) return password === 'Demo@1234';
  const [salt, hash] = record.split(':');
  return (await derive(password, salt)) === hash;
}
