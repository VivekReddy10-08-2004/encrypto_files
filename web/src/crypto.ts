// Minimal helper using Web Crypto for AES-GCM
export async function generateKey() {
  const key = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt','decrypt']);
  const raw = await crypto.subtle.exportKey('raw', key);
  return {key, raw: arrayBufferToBase64(raw)};
}

export async function importKey(base64: string) {
  const raw = base64ToArrayBuffer(base64);
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt','decrypt']);
}

export async function encryptArrayBuffer(keyObj: CryptoKey, data: ArrayBuffer) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, keyObj, data);
  return {iv: arrayBufferToBase64(iv.buffer), ciphertext: arrayBufferToBase64(ct)};
}

export async function decryptToArrayBuffer(keyObj: CryptoKey, ivBase64: string, ctBase64: string) {
  const iv = base64ToArrayBuffer(ivBase64);
  const ct = base64ToArrayBuffer(ctBase64);
  const plain = await crypto.subtle.decrypt({name: 'AES-GCM', iv: new Uint8Array(iv)}, keyObj, ct);
  return plain;
}

function arrayBufferToBase64(buff: ArrayBuffer) {
  const bytes = new Uint8Array(buff);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
