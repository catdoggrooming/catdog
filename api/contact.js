// Vercel Serverless Function — sends the contact form via Resend
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    if (!body || typeof body !== 'object') body = {};

    const esc = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const pet = esc(body.pet), service = esc(body.service), name = esc(body.name),
          phone = esc(body.phone), email = esc(body.email), date = esc(body.date),
          message = esc(body.message);

    if (!name || !email) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const KEY = process.env.RESEND_API_KEY || 're_WcSNUcB6_JfstRMo35QyPCgjpTa8m3afy';
    const TO = process.env.CONTACT_TO || 'catdoggroomingsalonusa@gmail.com';

    const html = `
      <div style="font-family:Arial,sans-serif;color:#2a2440">
        <h2 style="color:#6349ac;margin:0 0 12px">New booking request — CatDog Grooming Salon</h2>
        <table style="border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0"><b>Name</b></td><td>${name}</td></tr>
          <tr><td style="padding:4px 12px 4px 0"><b>Email</b></td><td>${email}</td></tr>
          <tr><td style="padding:4px 12px 4px 0"><b>Phone</b></td><td>${phone}</td></tr>
          <tr><td style="padding:4px 12px 4px 0"><b>Pet</b></td><td>${pet}</td></tr>
          <tr><td style="padding:4px 12px 4px 0"><b>Service</b></td><td>${service}</td></tr>
          <tr><td style="padding:4px 12px 4px 0"><b>Preferred date</b></td><td>${date}</td></tr>
        </table>
        <p style="margin:14px 0 4px"><b>Message</b></p>
        <p style="white-space:pre-wrap;margin:0">${message}</p>
      </div>`;

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'CatDog Grooming Salon <onboarding@resend.dev>',
        to: [TO],
        reply_to: email,
        subject: `New booking request from ${body.name || 'website'}`,
        html
      })
    });

    if (!r.ok) {
      const detail = await r.text();
      res.status(502).json({ error: 'Email provider error', detail });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
};
