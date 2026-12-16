import { toast } from 'sonner';
import type { StorageSettings } from '@/src/types/ecosystem';
/**
 * Client-side IndexedDB binary vault for demonstration file uploads.
 * File bytes use the browser's IndexedDB quota separately from localStorage metadata.
 */

const DB_NAME = 'voltora-demo-files-db';
const DB_VERSION = 1;
const STORE_NAME = 'file_blobs';

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable in this browser'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFileBlob(blobKey: string, file: File, settings: StorageSettings): Promise<boolean> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (
    !settings.allowedExtensions.includes(ext) ||
    file.size === 0 ||
    file.size > settings.maxFileSizeMb * 1024 * 1024
  ) {
    toast.error(
      'Check file type and size. Allowed up to ' +
        settings.maxFileSizeMb +
        ' MB: ' +
        settings.allowedExtensions.join(', ')
    );
    return false;
  }
  let db: IDBDatabase | undefined;
  try {
    const connection = await openVaultDb();
    db = connection;
    await new Promise<void>((resolve, reject) => {
      const tx = connection.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(file, blobKey);
      tx.oncomplete = () => resolve();
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    toast.error('File could not be saved. Check available browser storage and retry.');
    return false;
  } finally {
    db?.close();
  }
}

export async function getFileBlob(blobKey: string): Promise<Blob | null> {
  try {
    const db = await openVaultDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(blobKey);
      db.close();
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteFileBlob(blobKey: string): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(blobKey);
      db.close();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup errors
  }
}

/**
 * Generates an inline synthetic demonstration preview blob for seeded files
 * so every file in the demo vault can be previewed and downloaded cleanly.
 */
export function buildDemoPreviewBlob(fileName: string, mimeType: string, summaryText: string): Blob {
  if (mimeType.startsWith('image/')) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560">
      <rect width="900" height="560" fill="#061C13"/>
      <rect x="36" y="36" width="828" height="488" rx="16" fill="#0B3922" stroke="#12843D" stroke-width="2"/>
      <text x="72" y="108" fill="#92D414" font-family="system-ui, sans-serif" font-size="22" font-weight="700">BOMBAY BATTERIES · DEMO SPECIFICATION SHEET</text>
      <text x="72" y="160" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="700">${escapeXml(fileName)}</text>
      <text x="72" y="210" fill="#CBD5E1" font-family="system-ui, sans-serif" font-size="18">${escapeXml(summaryText.slice(0, 88))}</text>
      <rect x="72" y="260" width="756" height="170" rx="12" fill="#061C13" stroke="#28533D"/>
      <text x="96" y="310" fill="#80998A" font-family="monospace" font-size="16">TERMINAL LAYOUT: STANDARD AUTOMOTIVE / SOLAR RACK</text>
      <text x="96" y="346" fill="#80998A" font-family="monospace" font-size="16">VOLTAGE CHECK: 12.8V NOMINAL · QA PASS (DEMO)</text>
      <text x="96" y="382" fill="#80998A" font-family="monospace" font-size="16">PACKAGING &amp; SERIAL STAMP VERIFIED</text>
      <text x="72" y="486" fill="#52645A" font-family="system-ui, sans-serif" font-size="14">Simulated Demonstration Asset · Stored Client-Side</text>
    </svg>`;
    return new Blob([svg], { type: 'image/svg+xml' });
  }

  const content = [
    'BOMBAY BATTERIES — DEMONSTRATION FILE ASSET',
    '==========================================',
    `File Name : ${fileName}`,
    `MIME Type : ${mimeType}`,
    `Details   : ${summaryText}`,
    `Timestamp : ${new Date().toISOString()}`,
    '',
    'Note: This is a safe frontend demonstration document generated locally in the browser.',
  ].join('\n');
  return new Blob([content], { type: 'text/plain;charset=utf-8' });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function resolveFileObjectUrl(
  blobKey: string,
  fileName: string,
  mimeType: string,
  summaryText: string
): Promise<string> {
  const existing = await getFileBlob(blobKey);
  if (existing) {
    return URL.createObjectURL(existing);
  }
  if (!blobKey.startsWith('blob-seed-')) {
    toast.error('Original file unavailable on this device. Please upload it again.');
    return '';
  }
  const demoBlob = buildDemoPreviewBlob(fileName, mimeType, summaryText);
  return URL.createObjectURL(demoBlob);
}

export async function downloadVaultFile(
  blobKey: string,
  fileName: string,
  mimeType: string,
  summaryText: string
): Promise<void> {
  const url = await resolveFileObjectUrl(blobKey, fileName, mimeType, summaryText);
  if (!url) return;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
