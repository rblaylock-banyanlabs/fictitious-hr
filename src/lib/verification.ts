import crypto from 'crypto';

export function signPayload(payload: object): string {
  const secret = process.env.FAKEHR_HMAC_SECRET || 'halo-verification-secret';
  const body = JSON.stringify(payload);
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}
