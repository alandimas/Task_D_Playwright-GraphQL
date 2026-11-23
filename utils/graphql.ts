import { APIRequestContext, APIResponse, expect } from '@playwright/test';

/**
 * URL lengkap endpoint GraphQLZero.
 *
 * Dipakai sebagai URL absolut (bukan baseURL + path). Kalau baseURL = ".../api"
 * lalu request.post('/graphql'), Playwright me-resolve ke "https://host/graphql"
 * (path "/api" hilang) dan server membalas 404. URL absolut menghindari jebakan itu.
 * Bisa di-override lewat env: GRAPHQL_URL=https://... npx playwright test
 */
export const GRAPHQL_URL =
  process.env.GRAPHQL_URL ?? 'https://graphqlzero.almansi.me/api';

export type GraphQLError = { message: string; [key: string]: unknown };

export type GraphQLBody<T = any> = {
  data?: T | null;
  errors?: GraphQLError[];
};

/** Kirim operasi GraphQL. Input user SELALU lewat `variables`, bukan string concatenation. */
export async function gqlRequest(
  request: APIRequestContext,
  query: string,
  variables?: Record<string, unknown>,
): Promise<APIResponse> {
  return request.post(GRAPHQL_URL, {
    headers: { 'Content-Type': 'application/json' },
    data: { query, variables },
  });
}

/**
 * Assert response sukses: HTTP 200, tidak ada `errors`, `data` terisi.
 * Mengembalikan `data` agar test bisa langsung memvalidasi isinya.
 */
export async function expectGraphQLSuccess<T = any>(
  response: APIResponse,
): Promise<T> {
  expect(response.status(), 'HTTP status harus 200').toBe(200);

  const body: GraphQLBody<T> = await response.json();
  expect(body.errors, 'field "errors" tidak boleh ada').toBeUndefined();
  expect(body.data, 'field "data" harus terisi').toBeTruthy();

  return body.data as T;
}

/**
 * Assert response gagal: GraphQL mengembalikan `errors` berisi pesan, dan tidak ada `data`.
 * Server GraphQL berbeda-beda: ada yang membalas 200 (spec lama) dan ada yang 400
 * (spec "GraphQL over HTTP") untuk syntax/validation error. Keduanya valid, jadi
 * yang tidak boleh adalah 404 / 5xx.
 */
export async function expectGraphQLError(
  response: APIResponse,
): Promise<GraphQLError[]> {
  expect(
    [200, 400],
    `HTTP status harus 200 atau 400, tapi dapat ${response.status()}`,
  ).toContain(response.status());

  const body: GraphQLBody = await response.json();
  expect(Array.isArray(body.errors), 'field "errors" harus berupa array').toBe(true);
  expect(body.errors!.length, 'errors tidak boleh kosong').toBeGreaterThan(0);
  expect(typeof body.errors![0].message).toBe('string');
  expect(body.data ?? null, 'data harus kosong/null saat error').toBeNull();

  return body.errors!;
}
