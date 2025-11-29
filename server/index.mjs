import express from 'express';
import cors from 'cors';
import { readFile, writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

const PORT = Number(process.env.PORT ?? 8788);
const MAX_BODY_SIZE = process.env.MAX_SHARE_SIZE ?? '25mb';
const TTL_MS = Number(process.env.SHARE_TTL_MS ?? 1000 * 60 * 60 * 24 * 30); // 30 days

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'shares.json');

async function ensureStorage() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(DATA_FILE, 'utf8');
  } catch {
    await writeFile(DATA_FILE, JSON.stringify({}), 'utf8');
  }
}

async function readShares() {
  await ensureStorage();
  const raw = await readFile(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

async function writeShares(shares) {
  await writeFile(DATA_FILE, JSON.stringify(shares, null, 2), 'utf8');
}

function validateUniverse(payload) {
  if (!payload) return 'Missing universe payload';
  if (!payload.recipientName) return 'recipientName is required';
  if (!payload.templateId) return 'templateId is required';
  if (!Array.isArray(payload.memories)) return 'memories must be an array';
  return null;
}

function purgeExpired(shares) {
  if (!TTL_MS) return shares;
  const now = Date.now();
  let mutated = false;
  for (const key of Object.keys(shares)) {
    const record = shares[key];
    if (!record?.createdAt) continue;
    const age = now - new Date(record.createdAt).getTime();
    if (age > TTL_MS) {
      delete shares[key];
      mutated = true;
    }
  }
  return mutated;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: MAX_BODY_SIZE }));

app.post('/api/share', async (req, res) => {
  try {
    const error = validateUniverse(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const shares = await readShares();
    purgeExpired(shares);

    const id = nanoid(10);
    shares[id] = {
      id,
      createdAt: new Date().toISOString(),
      data: req.body,
    };

    await writeShares(shares);
    return res.json({ id });
  } catch (error) {
    console.error('Failed to store share payload', error);
    return res.status(500).json({ error: 'Failed to store share payload' });
  }
});

app.get('/api/share/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const shares = await readShares();
    const record = shares[id];
    if (!record) {
      return res.status(404).json({ error: 'Universe not found' });
    }
    return res.json(record);
  } catch (error) {
    console.error('Failed to load share payload', error);
    return res.status(500).json({ error: 'Failed to load universe' });
  }
});

app.listen(PORT, () => {
  console.log(`Luminary share service listening on http://localhost:${PORT}`);
});
