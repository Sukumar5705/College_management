import { describe, expect, it } from 'vitest';
import { createApiClient } from '../apiClient';

const reply = (status: number, body?: unknown) => (async () => new Response(body === undefined ? null : JSON.stringify(body), { status })) as unknown as typeof fetch;
describe('api client', () => {
  it('reports a clear error when no base URL is configured (no silent mock fallback)', async () => {
    await expect(createApiClient({ baseUrl: '' }).get('/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
  it('maps statuses and field errors', async () => {
    await expect(createApiClient({ baseUrl: 'http://api.test', fetchImpl: reply(404, { error: { message: 'Nope' } }) }).get('/x')).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404, message: 'Nope' });
    await expect(createApiClient({ baseUrl: 'http://api.test', fetchImpl: reply(422, { error: { code: 'VALIDATION_ERROR', message: 'Bad', fieldErrors: { email: 'Invalid' } } }) }).post('/x', {})).rejects.toMatchObject({ fieldErrors: { email: 'Invalid' } });
    await expect(createApiClient({ baseUrl: 'http://api.test', fetchImpl: reply(500) }).get('/x')).rejects.toMatchObject({ code: 'SERVER_ERROR' });
  });
  it('sends query, JSON body and auth header; handles 204', async () => {
    let seen: { url: string; init?: RequestInit } | undefined;
    const fetchImpl = (async (url: string, init?: RequestInit) => { seen = { url, init }; return new Response(null, { status: 204 }); }) as unknown as typeof fetch;
    const c = createApiClient({ baseUrl: 'http://api.test', fetchImpl, getAuthHeader: () => ({ Authorization: 'Bearer t' }) });
    await c.post('/a', { n: 1 }); expect(seen?.init?.body).toBe('{"n":1}'); expect((seen?.init?.headers as Record<string, string>).Authorization).toBe('Bearer t');
    await c.get('/b', { q: 'x', page: 2, skip: undefined }); expect(seen?.url).toBe('http://api.test/b?q=x&page=2');
  });
  it('turns a network failure into NETWORK_ERROR', async () => {
    await expect(createApiClient({ baseUrl: 'http://api.test', fetchImpl: (async () => { throw new TypeError('x'); }) as unknown as typeof fetch }).get('/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
