import type { VercelRequest, VercelResponse } from '@vercel/node';

// CRITICAL: test and live keys use DIFFERENT base URLs.
// Mixing them causes Khalti to return 401 "Invalid token".
const KHALTI_URL = {
  test: 'https://a.khalti.com/api/v2/epayment/initiate/',
  live: 'https://khalti.com/api/v2/epayment/initiate/',
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secretKey = process.env.KHALTI_SECRET_KEY;
  const baseUrl = process.env.VITE_BASE_URL;

  if (!secretKey) return res.status(500).json({ error: 'KHALTI_SECRET_KEY is not set' });
  if (!baseUrl) return res.status(500).json({ error: 'VITE_BASE_URL is not set' });

  const { amount, purchase_order_id, purchase_order_name, customer_info } = req.body as {
    amount: number;
    purchase_order_id: string;
    purchase_order_name: string;
    customer_info: { name: string; email: string; phone: string };
  };

  if (!amount || !purchase_order_id || !purchase_order_name || !customer_info) {
    return res.status(400).json({ error: 'Missing required fields: amount, purchase_order_id, purchase_order_name, customer_info' });
  }

  const isLive = secretKey.startsWith('live_secret_key_');
  const khaltiUrl = isLive ? KHALTI_URL.live : KHALTI_URL.test;

  const payload = {
    return_url: `${baseUrl}/payment/verify`,
    website_url: baseUrl,
    amount,                    // must be in paisa (NPR × 100)
    purchase_order_id,
    purchase_order_name,
    customer_info,
  };

  try {
    const khaltiRes = await fetch(khaltiUrl, {
      method: 'POST',
      headers: {
        // The Authorization header must use the literal word "Key" (not "Bearer")
        Authorization: `Key ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await khaltiRes.json() as { payment_url?: string; pidx?: string; [key: string]: unknown };

    if (!khaltiRes.ok) {
      // Return the full Khalti error body so it's debuggable
      console.error('[Khalti initiate error]', JSON.stringify(data, null, 2));
      return res.status(khaltiRes.status).json(data);
    }

    return res.status(200).json({
      payment_url: data.payment_url,
      pidx: data.pidx,
    });
  } catch (err) {
    console.error('[Khalti network error]', err);
    return res.status(500).json({ error: 'Failed to connect to Khalti payment gateway' });
  }
}
