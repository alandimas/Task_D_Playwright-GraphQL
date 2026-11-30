import { test, expect, APIRequestContext } from '@playwright/test';

async function gqlRequest(
  request: APIRequestContext,
  query: string,
  variables: Record<string, unknown>,
) {
  const endpoint = 'https://graphqlzero.almansi.me/api';

  return request.post(endpoint, {
    data: { query, variables },
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

test('Mutation: updatePost dengan variables', async ({ request }) => {
  const mutation = `
    mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
      updatePost(id: $id, input: $input) {
        id
        title
      }
    }
  `;

  const response = await gqlRequest(request, mutation, {
    id: '1',
    input: {
      title: 'Updated Title via GraphQL',
    },
  });

  // HTTP Status validation
  expect(response.status()).toBe(200);

  const body = await response.json();

  // Menampilkan HTTP Status
  console.log('\n========== GraphQL API Response ==========');
  console.log('HTTP Status:', response.status());

  // Menampilkan Response JSON
  console.log('GraphQL Response:');
  console.log(JSON.stringify(body, null, 2));
  console.log('========================================\n');

  // GraphQL Error validation
  expect(body.errors).toBeUndefined();

  // Response validation
  expect(body.data.updatePost.id).toBe('1');
  expect(body.data.updatePost.title).toBe('Updated Title via GraphQL');
});