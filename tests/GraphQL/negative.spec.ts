import { test, expect } from '@playwright/test';
import { gqlRequest, expectGraphQLError } from '../../utils/graphql';

/**
 * Menampilkan HTTP Status dan Response JSON
 */
async function logGraphQLResponse(response: any, body: any) {
  console.log('\n========== GraphQL API Response ==========');
  console.log(`HTTP Status: ${response.status()}`);
  console.log('Response JSON:');
  console.log(JSON.stringify(body, null, 2));
  console.log('========================================\n');
}

/**
 * Negative tests: request yang salah harus menghasilkan `errors` yang jelas,
 * bukan 404/500 dan bukan `data` palsu.
 * Pesan error mengikuti graphql-js, jadi dicek dengan regex longgar.
 */
test.describe('GraphQL negative tests', () => {
  test('Syntax tidak valid -> errors', async ({ request }) => {
    // Kurung tidak ditutup pada user(id: 1
    const query = `query { user(id: 1 { name } }`;

    const response = await gqlRequest(request, query);
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const errors = await expectGraphQLError(response);

    expect(errors[0].message).toMatch(/syntax/i);
  });

  test('Field tidak ada di schema -> errors', async ({ request }) => {
    const query = `
      query GetUser($id: ID!) {
        user(id: $id) {
          fieldYangTidakAda
        }
      }
    `;

    const response = await gqlRequest(request, query, { id: '1' });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const errors = await expectGraphQLError(response);

    expect(errors[0].message).toMatch(/fieldYangTidakAda/);
  });

  test('Required variable $id tidak dikirim -> errors', async ({ request }) => {
    const query = `
      query GetUser($id: ID!) {
        user(id: $id) {
          id
        }
      }
    `;

    // variables sengaja tidak dikirim
    const response = await gqlRequest(request, query);
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const errors = await expectGraphQLError(response);

    expect(errors[0].message).toMatch(/\$id/);
  });

  test('Tipe variable salah (object untuk ID) -> errors', async ({ request }) => {
    const query = `
      query GetUser($id: ID!) {
        user(id: $id) {
          id
        }
      }
    `;

    const response = await gqlRequest(request, query, {
      id: { bukan: 'id' },
    });

    const body = await response.json();

    await logGraphQLResponse(response, body);

    const errors = await expectGraphQLError(response);

    expect(errors[0].message).toMatch(/\$id/);
  });

  test('Mutation tanpa required input variable -> errors', async ({ request }) => {
    const mutation = `
      mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
        updatePost(id: $id, input: $input) {
          id
        }
      }
    `;

    // $input sengaja tidak dikirim
    const response = await gqlRequest(request, mutation, { id: '1' });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const errors = await expectGraphQLError(response);

    expect(errors[0].message).toMatch(/\$input/);
  });

  test('Mutation dengan field input tidak dikenal -> errors', async ({ request }) => {
    const mutation = `
      mutation CreatePost($input: CreatePostInput!) {
        createPost(input: $input) {
          id
        }
      }
    `;

    const response = await gqlRequest(request, mutation, {
      input: {
        title: 'x',
        fieldAsing: 'tidak ada di schema',
      },
    });

    const body = await response.json();

    await logGraphQLResponse(response, body);

    const errors = await expectGraphQLError(response);

    expect(errors[0].message).toMatch(/fieldAsing/);
  });
});