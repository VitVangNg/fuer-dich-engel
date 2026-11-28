/* Shared by both the launcher and the service worker. */
const encoder = new TextEncoder();

async function decryptFile(base, revision, path, key) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(path));
  const name = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const response = await fetch(new URL(`payload/${revision}/${name}.bin`, base), { cache: 'no-store' });
  if (!response.ok) throw new Error('Encrypted file unavailable');
  const bytes = new Uint8Array(await response.arrayBuffer());
  return crypto.subtle.decrypt({
    name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: encoder.encode(`${revision}/${path}`),
  }, key, bytes.subarray(12));
}
