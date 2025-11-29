import type { UniverseSnapshot } from '../src/store/useUniverseStore';

export const SHARE_BLOB_PREFIX = 'shares';

export interface ShareRecord {
  id: string;
  createdAt: string;
  data: UniverseSnapshot;
}

export function parseUniversePayload(body: unknown): UniverseSnapshot | undefined {
  if (!body) return undefined;
  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (!trimmed) return undefined;
    try {
      return JSON.parse(trimmed) as UniverseSnapshot;
    } catch {
      return undefined;
    }
  }
  return body as UniverseSnapshot;
}

export function validateUniverse(payload?: UniverseSnapshot): string | null {
  if (!payload) return 'Missing universe payload';
  if (!payload.recipientName?.trim()) return 'recipientName is required';
  if (!payload.templateId) return 'templateId is required';
  if (!Array.isArray(payload.memories)) return 'memories must be an array';
  return null;
}

export function createShareRecord(id: string, data: UniverseSnapshot): ShareRecord {
  return {
    id,
    createdAt: new Date().toISOString(),
    data,
  };
}

export function getBlobCommandOptions() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  return token ? { token } : undefined;
}
