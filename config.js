// ── CONFIG ──
const SUPABASE_URL = 'https://zzwhqlzgijxswxxqhzus.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6d2hxbHpnaWp4c3d4eHFoenVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1ODY2NTMsImV4cCI6MjA5MTE2MjY1M30.Rz73Co_IouudvrLsIly1NyT-1R3GTJHcI8JK1kNq5kQ';

// ── SUPABASE HELPERS ──
async function sbFetch(path, opts = {}) {
  const session = getSession();
  const headers = {
    'apikey': SUPABASE_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...(session ? { 'Authorization': `Bearer ${session.access_token}` } : {}),
    ...(opts.headers || {})
  };
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...opts, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function sbAuth(endpoint, body) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/${endpoint}`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || data.msg || 'Auth error');
  return data;
}

// ── SESSION ──
function getSession() {
  const s = localStorage.getItem('ns_session');
  return s ? JSON.parse(s) : null;
}
function setSession(data) {
  localStorage.setItem('ns_session', JSON.stringify({ access_token: data.access_token, user: data.user }));
}
function clearSession() { localStorage.removeItem('ns_session'); }

function requireAuth() {
  const s = getSession();
  if (!s) { window.location.href = '/index.html'; return null; }
  return s;
}

// ── DATE HELPERS ──
function today() { return new Date().toISOString().split('T')[0]; }
function formatDate(d) {
  return new Date(d).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
}
function timeNow() {
  return new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
}

// ── TOAST ──
function showToast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = type === 'success' ? '✓ ' + msg : '⚠ ' + msg;
  t.style.background = type === 'success' ? 'var(--accent)' : 'var(--danger)';
  t.className = 'toast show';
  setTimeout(() => t.className = 'toast', 2800);
}

// ── REGISTER SW ──
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
