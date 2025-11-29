import type { VercelRequest, VercelResponse } from '@vercel/node';
import { BlobNotFoundError, head } from '@vercel/blob';
import { SHARE_BLOB_PREFIX, getBlobCommandOptions } from '../_shareUtils';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;
  if (typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid share id' });
  }

  const blobPath = `${SHARE_BLOB_PREFIX}/${id}.json`;

  try {
    const metadata = await head(blobPath, getBlobCommandOptions());
    const response = await fetch(metadata.downloadUrl, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error('Failed to fetch blob contents');
    }

    const record = await response.json();
    return res.status(200).json(record);
  } catch (error) {
    if (error instanceof BlobNotFoundError) {
      return res.status(404).json({ error: 'Universe not found' });
    }

    console.error(`Failed to load share ${id}`, error);
    return res.status(500).json({ error: 'Failed to load universe' });
  }
}
