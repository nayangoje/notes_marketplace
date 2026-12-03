// Vercel serverless function: frontend/api/sign.js
// Creates a short-lived upload URL so the browser never sees PINATA_JWT.
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  if (!process.env.PINATA_JWT) return res.status(500).json({ error: "PINATA_JWT not set" });
  try {
    const r = await fetch("https://uploads.pinata.cloud/v3/files/sign", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.PINATA_JWT}`,
      },
      body: JSON.stringify({
        network: "public",
        date: Math.floor(Date.now() / 1000),
        expires: 120,
        filename: "notechain-upload",
        max_file_size: 10000000,
      }),
    });
    const j = await r.json();
    if (!r.ok || !j.data) return res.status(502).json({ error: "Pinata refused", detail: j });
    return res.status(200).json({ url: j.data });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
