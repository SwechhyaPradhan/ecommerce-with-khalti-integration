import type { VercelRequest, VercelResponse } from '@vercel/node';

const LOOKUP_URL = {
  test: 'https://a.khalti.com/api/v2/epayment/lookup/',
  live: 'https://khalti.com/api/v2/epayment/lookup/',
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secretKey = process.env.KHALTI_SECRET_KEY;
  if (!secretKey) return res.status(500).json({ error: 'KHALTI_SECRET_KEY is not set' });

  const { pidx } = req.body as { pidx?: string };
  if (!pidx) return res.status(400).json({ error: 'pidx is required' });

  const isLive = secretKey.startsWith('live_secret_key_');
  const lookupUrl = isLive ? LOOKUP_URL.live : LOOKUP_URL.test;

  try {
    const khaltiRes = await fetch(lookupUrl, {
      method: 'POST',
      headers: {
        Authorization: `Key ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx }),
    });

    const data = await khaltiRes.json() as Record<string, unknown>;

    if (!khaltiRes.ok) {
      console.error('[Khalti lookup error]', JSON.stringify(data, null, 2));
      return res.status(khaltiRes.status).json(data);
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('[Khalti lookup network error]', err);
    return res.status(500).json({ error: 'Failed to connect to Khalti payment gateway' });
  }
}
