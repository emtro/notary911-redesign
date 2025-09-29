// functions/api/drive/upload.ts
// Cloudflare Pages Function: Secure resumable upload to Google Drive using a Service Account.

type Env = {
  GCP_CLIENT_EMAIL: string;
  GCP_PRIVATE_KEY: string;
  DRIVE_FOLDER_ID: string;
};

export const onRequestPost = async (ctx: { env: Env; request: Request }) => {
  try {
    const { env, request } = ctx;

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return json({ error: 'No file provided' }, 400);
    }

    const accessToken = await getGoogleAccessToken(env);

    // Start resumable upload session
    const meta = {
      name: sanitizeName(file.name),
      parents: [env.DRIVE_FOLDER_ID],
    };

    const start = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Upload-Content-Type': file.type || 'application/octet-stream',
        'X-Upload-Content-Length': String(file.size),
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(meta),
    });

    if (!start.ok) {
      return json({ error: `Failed to start upload session: ${start.status}` }, 502);
    }

    const sessionUri = start.headers.get('location');
    if (!sessionUri) return json({ error: 'No session URL returned' }, 502);

    // Upload file bytes
    const put = await fetch(sessionUri, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'Content-Length': String(file.size),
      },
      body: file.stream(),
    });

    if (!put.ok) {
      return json({ error: `Upload failed: ${put.status}` }, 502);
    }

    const out = await put.json();
    return json({ ok: true, fileId: out.id });
  } catch (err: any) {
    return json({ error: String(err.message || err) }, 500);
  }
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function sanitizeName(name: string) {
  return name.replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_').slice(0, 200) || 'upload';
}

// ---- JWT to get Google OAuth token ----
async function getGoogleAccessToken(env: Env): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64url(
    JSON.stringify({
      iss: env.GCP_CLIENT_EMAIL,
      scope: 'https://www.googleapis.com/auth/drive.file',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  );
  const unsigned = `${header}.${claim}`;
  const sig = await signRS256(unsigned, env.GCP_PRIVATE_KEY);
  const jwt = `${unsigned}.${sig}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!res.ok) throw new Error(`Token exchange failed: ${res.status}`);
  const json = await res.json();
  return json.access_token;
}

function base64url(input: string) {
  return btoa(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function signRS256(unsigned: string, pkcs8Raw: string): Promise<string> {
  // Normalize private key: handle Cloudflare env with literal \n and any CRLF
  const normalized = pkcs8Raw.replace(/\\n/g, '\n').replace(/\r/g, '').trim();
  if (!/BEGIN PRIVATE KEY/.test(normalized)) {
    throw new Error('Invalid private key format. Expected PKCS8 with BEGIN PRIVATE KEY header.');
  }
  const pem = normalized
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const raw = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    'pkcs8',
    raw.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const data = new TextEncoder().encode(unsigned);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, data);
  return base64url(String.fromCharCode(...new Uint8Array(sig)));
}
