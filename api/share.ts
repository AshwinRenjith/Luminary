import type { VercelRequest, VercelResponse } from '@vercel/node';
import { nanoid } from 'nanoid';
import { put } from '@vercel/blob';
import {
  SHARE_BLOB_PREFIX,
  createShareRecord,
  getBlobCommandOptions,
  parseUniversePayload,
  validateUniverse,
} from './_shareUtils';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const payload = parseUniversePayload(req.body);
  const validationError = validateUniverse(payload);

  if (validationError || !payload) {
    return res.status(400).json({ error: validationError ?? 'Invalid universe payload' });
  }

  try {
    const id = nanoid(10);
    const record = createShareRecord(id, payload);

    await put(`${SHARE_BLOB_PREFIX}/${id}.json`, JSON.stringify(record), {
      access: 'public',
      addRandomSuffix: false,
      contentType: 'application/json',
      ...getBlobCommandOptions(),
    });

    return res.status(200).json({ id });
  } catch (error) {
    console.error('Failed to store share payload', error);
    return res.status(500).json({ error: 'Failed to store share payload' });
  }
}
