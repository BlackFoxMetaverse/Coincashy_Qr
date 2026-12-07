import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const out: any = { ts: Date.now(), region: process.env.VERCEL_REGION || null, env: process.env.VERCEL_ENV || null, headers: {} };
  req.headers.forEach((v, k) => { out.headers[k] = v; });
  const probes: Record<string, string> = {
    ipinfo: 'https://ipinfo.io/json',
    ipify: 'https://api.ipify.org?format=json',
    awscheck: 'https://checkip.amazonaws.com',
  };
  for (const [name, url] of Object.entries(probes)) {
    try {
      const r = await fetch(url, { cache: 'no-store', headers: { 'user-agent': 'curl/8.5.0' } });
      out[name] = { status: r.status, body: (await r.text()).slice(0, 2000) };
    } catch (e: any) {
      out[name] = { error: String((e && e.message) || e) };
    }
  }
  return NextResponse.json(out);
}
