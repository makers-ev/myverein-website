// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn();
vi.mock('nodemailer', () => ({ default: { createTransport: () => ({ sendMail }) } }));
vi.mock('../../../lib/auth-client', () => ({ backendUrl: 'https://api.example' }));

import { buildAdminNotificationEmail } from '../../../lib/contactAdminEmailTemplate';
import { buildConfirmationEmail } from '../../../lib/contactEmailTemplate';
import { POST } from './route';

const fetchMock = vi.fn();

function request(body: Record<string, unknown>, headers: Record<string, string> = {}) {
  return new Request('https://site.example/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

const beta = { name: 'Alex', email: 'alex@example.com', category: 'beta', referral: 'Friend', honeypot: '' };

beforeEach(() => {
  sendMail.mockReset().mockResolvedValue({});
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('CONTACT_SMTP_HOST', 'smtp.example');
  vi.stubEnv('CONTACT_SMTP_USER', 'u');
  vi.stubEnv('CONTACT_SMTP_PASSWORD', 'p');
  vi.stubEnv('CONTACT_TO_EMAIL', 'admin@example.com');
  vi.stubEnv('PUBLIC_API_TRUSTED_TOKEN', 'shared-token-1234');
  vi.stubEnv('PUBLIC_CLIENT_IP_HEADER', 'x-real-ip');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('POST /api/contact beta', () => {
  it('stores the request, then sends both mails on 202', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ data: { status: 'received' } }), { status: 202 }));
    const res = await POST(request(beta, { 'x-real-ip': '203.0.113.7' }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.example/public/beta-requests');
    expect(init.credentials).toBe('omit');
    expect(init.cache).toBe('no-store');
    expect(init.headers['X-Public-Api-Token']).toBe('shared-token-1234');
    expect(init.headers['X-Public-Client-Ip']).toBe('203.0.113.7');
    expect(JSON.parse(init.body)).toEqual({ name: 'Alex', email: 'alex@example.com', referral: 'Friend', honeypot: '' });
    expect(sendMail).toHaveBeenCalledTimes(2);
  });

  it('answers 502 and sends no mail when the backend fails', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 500 }));
    const res = await POST(request(beta));
    expect(res.status).toBe(502);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('answers 502 when the backend is unreachable', async () => {
    fetchMock.mockRejectedValue(new Error('network'));
    const res = await POST(request(beta));
    expect(res.status).toBe(502);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('passes 429 through and 422 as 400', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 429 }));
    expect((await POST(request(beta))).status).toBe(429);
    fetchMock.mockResolvedValue(new Response('', { status: 422 }));
    expect((await POST(request(beta))).status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('does not call the backend for other categories', async () => {
    const res = await POST(request({ name: 'Alex', email: 'alex@example.com', category: 'bug', message: 'Broken' }));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sendMail).toHaveBeenCalledTimes(2);
  });
});

describe('beta mail texts', () => {
  it('confirmation mentions release and spam folder in html and text', () => {
    const mail = buildConfirmationEmail({ name: 'Alex', category: 'beta', logoCid: 'x' });
    for (const out of [mail.html, mail.text]) {
      expect(out).toContain('melden uns, sobald dein Zugang freigeschaltet ist');
      expect(out).toContain('Spam-Ordner');
    }
  });

  it('admin mail points to Beta-Nutzer only for beta', () => {
    const base = { name: 'A', email: 'a@b.de', message: '' };
    const b = buildAdminNotificationEmail({ ...base, category: 'beta' });
    expect(b.html).toContain('Beta-Nutzer');
    expect(b.text).toContain('Beta-Nutzer');
    expect(buildAdminNotificationEmail({ ...base, category: 'bug' }).text).not.toContain('Beta-Nutzer');
  });
});
