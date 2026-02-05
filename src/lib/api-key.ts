import { NextRequest, NextResponse } from 'next/server';

export function validateApiKey(request: NextRequest): NextResponse | null {
  const apiKey = request.headers.get('x-api-key');
  const expectedKey = process.env.FAKEHR_API_KEY || 'demo-api-key-2026';

  if (!apiKey || apiKey !== expectedKey) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Invalid or missing API key' } },
      { status: 401 }
    );
  }

  return null; // Key is valid, proceed
}
