/**
 * Local development server — mirrors the Vercel /api functions.
 * Run with: npm run server
 * Vite dev server proxies /api/* → http://localhost:3001
 */
import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const KHALTI_URL = {
  test: { initiate: 'https://a.khalti.com/api/v2/epayment/initiate/', lookup: 'https://a.khalti.com/api/v2/epayment/lookup/' },
  live: { initiate: 'https://khalti.com/api/v2/epayment/initiate/', lookup: 'https://khalti.com/api/v2/epayment/lookup/' },
};

function getKhaltiUrls() {
  const key = process.env.KHALTI_SECRET_KEY ?? '';
  return key.startsWith('live_secret_key_') ? KHALTI_URL.live : KHALTI_URL.test;
}


app.post('/api/initiate-payment', async (req, res) => {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  const baseUrl = process.env.VITE_BASE_URL;

  if (!secretKey) return res.status(500).json({ error: 'KHALTI_SECRET_KEY is not set' });
  if (!baseUrl) return res.status(500).json({ error: 'VITE_BASE_URL is not set' });

  const { amount, purchase_order_id, purchase_order_name, customer_info } = req.body;
  if (!amount || !purchase_order_id || !purchase_order_name || !customer_info) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const khaltiRes = await fetch(getKhaltiUrls().initiate, {
      method: 'POST',
      headers: { Authorization: `Key ${secretKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ return_url: `${baseUrl}/payment/verify`, website_url: baseUrl, amount, purchase_order_id, purchase_order_name, customer_info }),
    });

    const data = await khaltiRes.json() as Record<string, unknown>;
    if (!khaltiRes.ok) {
      console.error('[Khalti initiate error]', JSON.stringify(data, null, 2));
      return res.status(khaltiRes.status).json(data);
    }
    return res.json({ payment_url: data.payment_url, pidx: data.pidx });
  } catch (err) {
    console.error('[Khalti network error]', err);
    return res.status(500).json({ error: 'Failed to connect to Khalti' });
  }
});

app.post('/api/verify-payment', async (req, res) => {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  if (!secretKey) return res.status(500).json({ error: 'KHALTI_SECRET_KEY is not set' });

  const { pidx } = req.body as { pidx?: string };
  if (!pidx) return res.status(400).json({ error: 'pidx is required' });

  try {
    const khaltiRes = await fetch(getKhaltiUrls().lookup, {
      method: 'POST',
      headers: { Authorization: `Key ${secretKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pidx }),
    });

    const data = await khaltiRes.json() as Record<string, unknown>;
    if (!khaltiRes.ok) {
      console.error('[Khalti lookup error]', JSON.stringify(data, null, 2));
      return res.status(khaltiRes.status).json(data);
    }
    return res.json(data);
  } catch (err) {
    console.error('[Khalti lookup network error]', err);
    return res.status(500).json({ error: 'Failed to connect to Khalti' });
  }
});

const PORT = 3001;
app.listen(PORT, () => console.log(`[server] running on http://localhost:${PORT}`));
