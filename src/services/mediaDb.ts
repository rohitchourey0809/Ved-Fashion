import type { MediaRef, MediaType, SerializedMediaRecord } from '../types';

const DB_NAME = 'ved_fashion_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4'];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export interface StoredMediaRecord {
  id: string;
  type: MediaType;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: string;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB.'));
  });
}

export function validateMediaFile(file: File, expectedType: MediaType): string | null {
  if (expectedType === 'image') {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `"${file.name}" is not a supported image format. Allowed: JPG, PNG, WEBP.`;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return `"${file.name}" exceeds the 10 MB image size limit.`;
    }
  } else {
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      return `"${file.name}" is not a supported video format. Allowed: MP4.`;
    }
    if (file.size > MAX_VIDEO_SIZE_BYTES) {
      return `"${file.name}" exceeds the 50 MB video size limit.`;
    }
  }
  return null;
}

export async function saveMediaFile(file: File, type: MediaType): Promise<MediaRef> {
  const validationError = validateMediaFile(file, type);
  if (validationError) {
    throw new Error(validationError);
  }

  const id = `media_${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record: StoredMediaRecord = {
    id,
    type,
    name: file.name,
    mimeType: file.type,
    size: file.size,
    blob: file,
    createdAt: new Date().toISOString(),
  };

  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => {
        const err = req.error;
        if (err && err.name === 'QuotaExceededError') {
          reject(new Error('Browser storage quota exceeded. Please delete unused media or export a backup.'));
        } else {
          reject(err || new Error('Failed to save media to IndexedDB.'));
        }
      };
    });
  } finally {
    db.close();
  }

  return {
    id,
    type,
    name: file.name,
    mimeType: file.type,
    size: file.size,
  };
}

export async function getMediaRecord(id: string): Promise<StoredMediaRecord | null> {
  const db = await openMediaDb();
  try {
    return await new Promise<StoredMediaRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve((req.result as StoredMediaRecord) || null);
      req.onerror = () => reject(req.error || new Error('Failed to read media from IndexedDB.'));
    });
  } finally {
    db.close();
  }
}

export async function getAllMediaRecords(): Promise<StoredMediaRecord[]> {
  const db = await openMediaDb();
  try {
    return await new Promise<StoredMediaRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredMediaRecord[]) || []);
      req.onerror = () => reject(req.error || new Error('Failed to list media from IndexedDB.'));
    });
  } finally {
    db.close();
  }
}

export async function deleteMediaById(id: string): Promise<void> {
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error || new Error('Failed to delete media.'));
    });
  } finally {
    db.close();
  }
}

export async function clearAllMedia(): Promise<void> {
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error || new Error('Failed to clear IndexedDB media.'));
    });
  } finally {
    db.close();
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to convert media to base64.'));
    reader.readAsDataURL(blob);
  });
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

export async function exportAllMediaAsBase64(): Promise<SerializedMediaRecord[]> {
  const records = await getAllMediaRecords();
  const serialized: SerializedMediaRecord[] = [];
  for (const rec of records) {
    const dataUrl = await blobToDataUrl(rec.blob);
    serialized.push({
      id: rec.id,
      type: rec.type,
      name: rec.name,
      mimeType: rec.mimeType,
      size: rec.size,
      dataUrl,
      createdAt: rec.createdAt,
    });
  }
  return serialized;
}

export async function importMediaFromBase64(items: SerializedMediaRecord[]): Promise<void> {
  if (!items.length) return;
  const db = await openMediaDb();
  try {
    for (const item of items) {
      const blob = await dataUrlToBlob(item.dataUrl);
      const record: StoredMediaRecord = {
        id: item.id,
        type: item.type,
        name: item.name,
        mimeType: item.mimeType,
        size: item.size,
        blob,
        createdAt: item.createdAt,
      };
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const req = tx.objectStore(STORE_NAME).put(record);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error || new Error('Failed to import media record.'));
      });
    }
  } finally {
    db.close();
  }
}

export async function estimateStorageUsage(): Promise<{ usedMB: number; quotaMB: number | null }> {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      const usedMB = Number((((est.usage || 0) / (1024 * 1024))).toFixed(2));
      const quotaMB = est.quota ? Number((est.quota / (1024 * 1024)).toFixed(0)) : null;
      return { usedMB, quotaMB };
    }
  } catch {
    // ignore
  }
  return { usedMB: 0, quotaMB: null };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
