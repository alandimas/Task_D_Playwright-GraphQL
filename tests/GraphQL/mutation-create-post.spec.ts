import { test, expect, APIRequestContext } from '@playwright/test';

async function gqlRequest(
  request: APIRequestContext,
  query: string,
  variables: Record<string, unknown>,
) {
  const endpoint = process.env.GRAPHQL_ENDPOINT ?? 'https://graphqlzero.almansi.me/api';

  return request.post(endpoint, {
    data: { query, variables },
  });
}

test('Mutation: createPost dengan variables', async ({ request }) => {
  const mutation = `
    mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        id
        title
        body
      }
    }
  `;

  const response = await gqlRequest(request, mutation, {
    input: {
      title: 'Playwright GraphQL Test',
      body: 'Testing mutation with variables',
    },
  });

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.errors).toBeUndefined();
  expect(body.data.createPost).toMatchObject({
    id: expect.any(String),
    title: 'Playwright GraphQL Test',
    body: 'Testing mutation with variables',
  });
});