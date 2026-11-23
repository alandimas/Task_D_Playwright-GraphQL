import { test, expect, APIRequestContext } from '@playwright/test';

async function gqlRequest(
  request: APIRequestContext,
  query: string,
  variables: Record<string, unknown>,
) {
  return request.post('/graphql', {
    data: { query, variables },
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
    input: { title: 'Updated Title via GraphQL' },
  });

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.errors).toBeUndefined();
  expect(body.data.updatePost.title).toBe('Updated Title via GraphQL');
});