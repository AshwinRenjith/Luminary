import type { UniverseSnapshot } from '../store/useUniverseStore';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

interface ShareResponse {
  id: string;
}

interface ShareRecord {
  id: string;
  createdAt: string;
  data: UniverseSnapshot;
}

function getApiUrl(path: string) {
  const base = API_BASE.endsWith('/') ? API_BASE.slice(0, -1) : API_BASE;
  return `${base}${path}`;
}

export async function uploadUniverseSnapshot(snapshot: UniverseSnapshot): Promise<string> {
  const response = await fetch(getApiUrl('/share'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(snapshot),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? 'Failed to share universe');
  }

  const data = (await response.json()) as ShareResponse;
  return data.id;
}

export async function fetchSharedUniverse(id: string): Promise<ShareRecord> {
  const response = await fetch(getApiUrl(`/share/${id}`));
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? 'Universe not found');
  }
  return (await response.json()) as ShareRecord;
}
