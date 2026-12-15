/**
 * Ionity Global (Pty) Ltd — Contact Mailer Cloudflare Worker + Firebase Mailer
 * Notifies: johanvanantwerp@gmail.com, ai@ionity.today, robin.d@ionity.today
 */

const DEFAULT_RECIPIENTS = [
  'johanvanantwerp@gmail.com',
  'ai@ionity.today',
  'robin.d@ionity.today'
];

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '*';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const allowOrigin = allowed.length === 0 || allowed.includes(origin) ? origin : allowed[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

function jsonResponse(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request, env) }
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function base64UrlEncode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function getGoogleAccessToken(env) {
  const clientEmail = env.FIREBASE_CLIENT_EMAIL;
  const rawKey = (env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  if (!clientEmail || !rawKey || !env.FIREBASE_PROJECT_ID) return null;

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claim = base64UrlEncode(
    new TextEncoder().encode(
      JSON.stringify({
        iss: clientEmail,
        scope: 'https://www.googleapis.com/auth/datastore',
        aud: 'https://oauth2.googleapis.com/token',
        iat: now,
        exp: now + 3600
      })
    )
  );
  const signingInput = `${header}.${claim}`;

  const pemBody = rawKey
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\s+/g, '');
  const keyBuf = Uint8Array.from(atob(pemBody), (c) => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyBuf.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = new Uint8Array(
    await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, new TextEncoder().encode(signingInput))
  );

  const jwt = `${signingInput}.${base64UrlEncode(signature)}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });

  if (!tokenRes.ok) throw new Error(`Firebase OAuth failed: ${await tokenRes.text()}`);
  return (await tokenRes.json()).access_token;
}

async function writeFirebaseMailDoc(env, recipients, payload, subject, textBody, htmlBody) {
  const token = await getGoogleAccessToken(env);
  if (!token) return { skipped: true, reason: 'Firebase secrets not configured' };

  const collection = env.FIREBASE_MAIL_COLLECTION || 'mail';
  const url = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/${collection}`;

  const doc = {
    fields: {
      to: { arrayValue: { values: recipients.map((email) => ({ stringValue: email })) } },
      replyTo: { stringValue: payload.email },
      message: {
        mapValue: {
          fields: {
            subject: { stringValue: subject },
            text: { stringValue: textBody },
            html: { stringValue: htmlBody }
          }
        }
      },
      metadata: {
        mapValue: {
          fields: {
            name: { stringValue: payload.name },
            email: { stringValue: payload.email },
            topic: { stringValue: payload.topic || 'General Inquiry' },
            source: { stringValue: payload.source || 'ionity.co.za' },
            createdAt: { timestampValue: new Date().toISOString() }
          }
        }
      }
    }
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(doc)
  });

  if (!res.ok) throw new Error(`Firestore mail write failed (${res.status}): ${await res.text()}`);
  return { ok: true, document: (await res.json()).name };
}

async function sendViaResend(env, recipients, payload, subject, textBody, htmlBody) {
  if (!env.RESEND_API_KEY) return { skipped: true };

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL || 'Ionity Global <onboarding@resend.dev>',
      to: recipients,
      reply_to: payload.email,
      subject,
      text: textBody,
      html: htmlBody
    })
  });

  if (!res.ok) throw new Error(`Resend failed (${res.status}): ${await res.text()}`);
  return { ok: true, id: (await res.json()).id };
}

async function sendToGoogleChat(env, payload) {
  if (!env.GOOGLE_CHAT_WEBHOOK_URL) return { skipped: true };

  const text =
    `*New Inquiry — ionity.co.za*\n` +
    `*Name:* ${payload.name}\n` +
    `*Email:* ${payload.email}\n` +
    `*Topic:* ${payload.topic || 'General Inquiry'}\n` +
    `*Source:* ${payload.source || 'ionity.co.za'}\n\n` +
    `${payload.message}`;

  const res = await fetch(env.GOOGLE_CHAT_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ text })
  });

  if (!res.ok) throw new Error(`Google Chat webhook failed (${res.status}): ${await res.text()}`);
  return { ok: true };
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return jsonResponse({ ok: true, service: 'ionity-contact-mailer' }, 200, request, env);
    }

    if (url.pathname === '/api/contact' && request.method === 'POST') {
      let payload;
      try { payload = await request.json(); } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400, request, env);
      }

      if (payload.website) return jsonResponse({ ok: true }, 200, request, env);

      const name = String(payload.name || '').trim();
      const email = String(payload.email || '').trim();
      const topic = String(payload.topic || 'General Inquiry').trim();
      const message = String(payload.message || '').trim();

      if (!name || !email || !message) {
        return jsonResponse({ ok: false, error: 'Name, email, and message are required.' }, 400, request, env);
      }

      const recipients = (env.NOTIFY_RECIPIENTS || '').split(',').map((s) => s.trim()).filter(Boolean);
      const toList = recipients.length ? recipients : DEFAULT_RECIPIENTS;
      const subject = `[ionity.co.za] ${topic} — Inquiry from ${name}`;
      const textBody = `New inquiry from ionity.co.za\n\nName: ${name}\nEmail: ${email}\nTopic: ${topic}\nSource: ${payload.source || 'ionity.co.za'}\n\nMessage:\n${message}`;
      const htmlBody = `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;color:#111;"><h2 style="color:#0077aa;">New Inquiry — ionity.co.za</h2><p><strong>Name:</strong> ${escapeHtml(name)}<br/><strong>Email:</strong> ${escapeHtml(email)}<br/><strong>Topic:</strong> ${escapeHtml(topic)}</p><hr/><p style="white-space:pre-wrap;">${escapeHtml(message)}</p></div>`;

      const results = {};
      const errors = [];
      try { results.firebase = await writeFirebaseMailDoc(env, toList, payload, subject, textBody, htmlBody); } catch (e) { errors.push(e.message); }
      try { results.resend = await sendViaResend(env, toList, payload, subject, textBody, htmlBody); } catch (e) { errors.push(e.message); }
      try { results.googleChat = await sendToGoogleChat(env, payload); } catch (e) { errors.push(e.message); }

      if (!results.firebase?.ok && !results.resend?.ok && !results.googleChat?.ok) {
        return jsonResponse({ ok: false, error: errors.join(' | ') || 'Mailer backend not configured', results }, 502, request, env);
      }
      return jsonResponse({ ok: true, notified: toList, results }, 200, request, env);
    }

    return jsonResponse({ ok: false, error: 'Not found' }, 404, request, env);
  }
};
