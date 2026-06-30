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
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const pet = esc(body.pet), service = esc(body.service), name = esc(body.name) || 'Customer',
          phone = esc(body.phone), email = esc(body.email), date = esc(body.date),
          message = esc(body.message);

    if (!body.name || !body.email) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const KEY = process.env.RESEND_API_KEY || 're_WcSNUcB6_JfstRMo35QyPCgjpTa8m3afy';
    const TO = process.env.CONTACT_TO || 'catdoggroomingsalonusa@gmail.com';

    const row = (label, value) => value ? `
      <tr>
        <td style="padding:11px 0;border-bottom:1px solid #ece3c2;font:700 13px/1.4 Arial,Helvetica,sans-serif;color:#6a6480;width:140px;vertical-align:top">${label}</td>
        <td style="padding:11px 0;border-bottom:1px solid #ece3c2;font:400 15px/1.5 Arial,Helvetica,sans-serif;color:#2a2440">${value}</td>
      </tr>` : '';

    const html = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1e8c7;margin:0;padding:26px 12px;font-family:Arial,Helvetica,sans-serif">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 8px 28px rgba(42,36,64,.14)">
      <tr><td style="background:#6349ac;padding:30px 34px 26px">
        <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:1.5px;color:#e9c74d;text-transform:uppercase">CatDog Grooming Salon</div>
        <div style="font:700 23px/1.3 Arial,Helvetica,sans-serif;color:#ffffff;margin-top:8px">&#128062; New booking request</div>
      </td></tr>
      <tr><td style="height:5px;background:#e9c74d;font-size:0;line-height:0">&nbsp;</td></tr>
      <tr><td style="padding:26px 34px 6px">
        <p style="margin:0;font:400 15px/1.6 Arial,Helvetica,sans-serif;color:#2a2440">A new appointment request just came in from your website. Here are the details:</p>
      </td></tr>
      <tr><td style="padding:8px 34px 6px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row('Name', name)}
          ${row('Email', `<a href="mailto:${email}" style="color:#6349ac;text-decoration:none">${email}</a>`)}
          ${row('Phone', phone ? `<a href="tel:${phone}" style="color:#6349ac;text-decoration:none">${phone}</a>` : '')}
          ${row('Pet', pet)}
          ${row('Service', service)}
          ${row('Preferred date', date)}
        </table>
      </td></tr>
      ${message ? `<tr><td style="padding:18px 34px 4px">
        <div style="font:700 12px/1.4 Arial,Helvetica,sans-serif;letter-spacing:1px;color:#6a6480;margin-bottom:9px">MESSAGE</div>
        <div style="background:#f3eefc;border-left:4px solid #6349ac;border-radius:10px;padding:15px 17px;font:400 15px/1.6 Arial,Helvetica,sans-serif;color:#2a2440;white-space:pre-wrap">${message}</div>
      </td></tr>` : ''}
      <tr><td style="padding:24px 34px 6px">
        <a href="mailto:${email}" style="display:inline-block;background:#e9c74d;color:#2a2440;font:700 15px Arial,Helvetica,sans-serif;text-decoration:none;padding:13px 28px;border-radius:100px">Reply to ${name}</a>
        ${phone ? `<a href="tel:${phone}" style="display:inline-block;margin:8px 0 0 8px;background:#6349ac;color:#ffffff;font:700 15px Arial,Helvetica,sans-serif;text-decoration:none;padding:13px 28px;border-radius:100px">Call ${name}</a>` : ''}
      </td></tr>
      <tr><td style="padding:22px 34px 28px;border-top:1px solid #ece3c2">
        <p style="margin:0;font:400 12px/1.7 Arial,Helvetica,sans-serif;color:#8a85a0">CatDog Grooming Salon &middot; 684 Lakeview Ave, Lowell, MA &middot; (978) 323-9561<br>Sent automatically from the catdogsalon.com contact form.</p>
      </td></tr>
    </table>
  </td></tr>
</table>`;

    const text = `New booking request — CatDog Grooming Salon
Name: ${body.name}
Email: ${body.email}
Phone: ${body.phone || ''}
Pet: ${body.pet || ''}
Service: ${body.service || ''}
Preferred date: ${body.date || ''}
Message: ${body.message || ''}`;

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'CatDog Grooming Salon <onboarding@resend.dev>',
        to: [TO],
        reply_to: body.email,
        subject: `New booking: ${body.name}${body.service ? ' — ' + body.service : ''}`,
        html,
        text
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
