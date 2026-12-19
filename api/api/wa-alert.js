export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { phone = "6281222001316", message } = req.body || {};
  const target = String(phone).replace(/\D/g, "").replace(/^0/, "62");

  if (!message) {
    return res.status(400).json({ ok: false, error: "Message is required" });
  }

  const gatewayUrl = process.env.WA_GATEWAY_URL;
  const gatewayToken = process.env.WA_GATEWAY_TOKEN;

  if (!gatewayUrl || !gatewayToken) {
    return res.status(500).json({ ok: false, error: "Missing WA gateway env vars" });
  }

  try {
    const response = await fetch(gatewayUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: gatewayToken,
      },
      body: JSON.stringify({ target, message }),
    });

    const raw = await response.text();
    if (!response.ok) {
      return res.status(502).json({ ok: false, status: response.status, detail: raw });
    }

    return res.status(200).json({ ok: true, target, detail: raw });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
