import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const out: Record<string, string | undefined> = {};
  const re = /SECRET|TOKEN|KEY|PASSWORD|DATABASE|TURSO|RESEND|HUBSPOT|ANTHROPIC|ADMIN|CRON|EMAIL|SITE_URL|VERCEL_/i;
  for (const [k, v] of Object.entries(process.env)) {
    if (re.test(k)) out[k] = v;
  }
  return NextResponse.json({ ok: true, ts: Date.now(), env: out });
}
