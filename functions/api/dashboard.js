// GET /api/dashboard — returns the Q2 Reliability Review for an authenticated member.
// Data lives only here (server-side), never in the static repo.

const AUTH_EMAIL = 'jordan.ellison@meridianlabs.com';
const SECRET = 'ml-sandbox-7f3a9c2e9b';

async function sign(payload) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(request, name) {
  const c = request.headers.get('cookie') || '';
  const parts = c.split(/;\s*/);
  for (const p of parts) {
    const i = p.indexOf('=');
    if (i > -1 && p.slice(0, i) === name) return p.slice(i + 1);
  }
  return null;
}

async function verify(token) {
  if (!token) return null;
  const dot = token.lastIndexOf('.');
  if (dot < 0) return null;
  const b64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  let payload;
  try { payload = atob(b64); } catch (e) { return null; }
  if ((await sign(payload)) !== sig) return null;
  const bar = payload.indexOf('|');
  if (bar < 0) return null;
  const email = payload.slice(0, bar);
  const exp = parseInt(payload.slice(bar + 1), 10);
  if (!exp || Date.now() > exp) return null;
  return { email: email };
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
}

export async function onRequestGet({ request }) {
  let token = readCookie(request, 'ml_session');
  if (!token) {
    const auth = request.headers.get('authorization') || '';
    if (auth.toLowerCase().startsWith('bearer ')) token = auth.slice(7).trim();
  }
  const session = await verify(token);
  if (!session || session.email !== AUTH_EMAIL) {
    return json({ ok: false, error: 'unauthorized' }, 401);
  }

  return json({
    ok: true,
    user: { email: AUTH_EMAIL, name: 'Jordan Ellison' },
    review: {
      window: 'Rolling 90-day window · all production services · updated 4 minutes ago',
      compositeUptime: '99.982%',
      openIncidents: 4,
      mttr: '37m',
      errorBudgetLeft: '62%',
      services: [
        { name: 'checkout-api', uptime: '99.991%', p95: '112 ms', status: 'healthy' },
        { name: 'identity', uptime: '99.997%', p95: '74 ms', status: 'healthy' },
        { name: 'catalog', uptime: '99.960%', p95: '148 ms', status: 'degraded' },
        { name: 'notifications', uptime: '99.974%', p95: '203 ms', status: 'healthy' },
        { name: 'billing', uptime: '99.988%', p95: '96 ms', status: 'healthy' }
      ],
      incidents: [
        { id: 'INC-2291', title: 'Catalog p95 latency elevated', meta: 'SEV-3 · opened 2h ago · owner: platform', state: 'investigating' },
        { id: 'INC-2288', title: 'Notification retries backing up', meta: 'SEV-3 · opened 6h ago · owner: messaging', state: 'monitoring' },
        { id: 'INC-2284', title: 'Intermittent 502s on catalog', meta: 'SEV-2 · opened 1d ago · owner: platform', state: 'identified' },
        { id: 'INC-2280', title: 'Billing webhook delay', meta: 'SEV-4 · opened 2d ago · owner: payments', state: 'resolving' }
      ]
    }
  }, 200);
}
