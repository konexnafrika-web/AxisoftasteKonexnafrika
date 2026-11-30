export const MAX_DOCUMENT_BYTES = 2 * 1024 * 1024;
export const MAX_MULTIPART_BYTES = MAX_DOCUMENT_BYTES + 128 * 1024;
export function documentType(bytes) {
  const hex = (start, end) => Array.from(bytes.subarray(start, end), b => b.toString(16).padStart(2, '0')).join('');
  if (hex(0,5) === '255044462d') return 'application/pdf';
  if (hex(0,3) === 'ffd8ff') return 'image/jpeg';
  if (hex(0,8) === '89504e470d0a1a0a') return 'image/png';
  if (hex(0,4) === '52494646' && hex(8,12) === '57454250') return 'image/webp';
  return null;
}
export const documentExtension = type => ({'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[type];
