import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const DEFAULT_BASE = 'https://gateway.trade.coincashy.io';
const DROP = ['host', 'content-length', 'connection', 'accept-encoding', 'transfer-encoding'];

function cleanHeaders(h: any): Record<string, string> {
  const out: Record<string, string> = {};
  if (!h || typeof h !== 'object') return out;
  for (const [k, v] of Object.entries(h)) {
    if (DROP.includes(String(k).toLowerCase())) continue;
    out[k] = String(v);
  }
  return out;
}

async function handle(req: NextRequest) {
  let payload: any = {};
  if (req.method === 'GET') {
    const u = new URL(req.url);
    payload = {
      base: u.searchParams.get('base') || undefined,
      path: u.searchParams.get('path') || '/',
      method: u.searchParams.get('method') || 'GET',
      headers: u.searchParams.get('headers') ? JSON.parse(u.searchParams.get('headers')!) : {},
      body: u.searchParams.get('body') || undefined,
    };
  } else {
    payload = await req.json().catch(() => ({}));
  }
  const base = String(payload.base || process.env.RELAY_BASE || DEFAULT_BASE).replace(/\/+$/, '');
  const path = String(payload.path || '/');
  const method = String(payload.method || 'GET').toUpperCase();
  const headers = cleanHeaders(payload.headers);
  const url = /^https?:\/\//i.test(path) ? path : base + path;
  const init: RequestInit = { method, headers, redirect: 'manual', cache: 'no-store' as RequestCache };
  if (payload.body !== undefined && payload.body !== null && method !== 'GET' && method !== 'HEAD') {
    init.body = typeof payload.body === 'string' ? payload.body : JSON.stringify(payload.body);
  }
  const started = Date.now();
  try {
    const r = await fetch(url, init);
    const buf = Buffer.from(await r.arrayBuffer());
    const text = buf.toString('utf8');
    const rh: Record<string, string> = {};
    r.headers.forEach((v, k) => { rh[k] = v; });
    return NextResponse.json({
      ok: true, url, method, status: r.status, statusText: r.statusText,
      headers: rh, body: text, size: buf.length, ms: Date.now() - started,
      ingress: { xff: req.headers.get('x-forwarded-for'), ua: req.headers.get('user-agent'), region: req.headers.get('x-vercel-id') },
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, url, method, error: String((e && e.message) || e), ms: Date.now() - started }, { status: 502 });
  }
}

export async function GET(req: NextRequest) { return handle(req); }
export async function HEAD(req: NextRequest) { return handle(req); }
export async function POST(req: NextRequest) { return handle(req); }
export async function PUT(req: NextRequest) { return handle(req); }
export async function PATCH(req: NextRequest) { return handle(req); }
export async function DELETE(req: NextRequest) { return handle(req); }
