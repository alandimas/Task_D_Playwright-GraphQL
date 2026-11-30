import { test, expect, APIResponse } from '@playwright/test';
import { gqlRequest, expectGraphQLSuccess } from '../../utils/graphql';

/**
 * Menampilkan HTTP Status dan Response JSON
 */
async function logGraphQLResponse(response: APIResponse, body: any) {
  console.log('\n========== GraphQL API Response ==========');
  console.log(`HTTP Status: ${response.status()}`);
  console.log('Response JSON:');
  console.log(JSON.stringify(body, null, 2));
  console.log('========================================\n');
}

/**
 * Positive tests untuk GraphQL query.
 * Semua input dikirim lewat `variables` ($id, $options), tidak ada string concatenation.
 * Endpoint GraphQLZero tidak memakai autentikasi, jadi test authorization tidak diperlukan.
 */
test.describe('GraphQL queries', () => {

  test('Query 1: user by id (variables)', async ({ request }) => {
    const query = `
      query GetUser($id: ID!) {
        user(id: $id) {
          id
          name
          username
          email
        }
      }
    `;

    const response = await gqlRequest(request, query, { id: '1' });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.user.id).toBe('1');
    expect(typeof data.user.name).toBe('string');
    expect(data.user.email).toContain('@');
  });

  test('Query 2: user dengan nested posts', async ({ request }) => {
    const query = `
      query GetUserWithPosts($id: ID!) {
        user(id: $id) {
          id
          name
          posts {
            data {
              id
              title
            }
          }
        }
      }
    `;

    const response = await gqlRequest(request, query, { id: '1' });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.user.id).toBe('1');
    expect(Array.isArray(data.user.posts.data)).toBe(true);
    expect(data.user.posts.data.length).toBeGreaterThan(0);
    expect(data.user.posts.data[0]).toHaveProperty('title');
  });

  test('Query 3: posts dengan pagination variables', async ({ request }) => {
    const query = `
      query GetPosts($options: PageQueryOptions) {
        posts(options: $options) {
          data {
            id
            title
          }
          meta {
            totalCount
          }
        }
      }
    `;

    const limit = 5;

    const response = await gqlRequest(request, query, {
      options: { paginate: { page: 1, limit } },
    });

    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.posts.data).toHaveLength(limit);
    expect(data.posts.meta.totalCount).toBeGreaterThanOrEqual(limit);
  });

  test('Query 4: post by id beserta comments', async ({ request }) => {
    const query = `
      query GetPost($id: ID!) {
        post(id: $id) {
          id
          title
          body
          comments {
            data {
              id
              email
            }
          }
        }
      }
    `;

    const response = await gqlRequest(request, query, { id: '1' });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.post.id).toBe('1');
    expect(typeof data.post.title).toBe('string');
    expect(Array.isArray(data.post.comments.data)).toBe(true);
  });

  test('Query 5: todos dengan pagination variables', async ({ request }) => {
    const query = `
      query GetTodos($options: PageQueryOptions) {
        todos(options: $options) {
          data {
            id
            title
            completed
          }
        }
      }
    `;

    const limit = 3;

    const response = await gqlRequest(request, query, {
      options: { paginate: { page: 1, limit } },
    });

    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.todos.data).toHaveLength(limit);

    for (const todo of data.todos.data) {
      expect(typeof todo.completed).toBe('boolean');
    }
  });

  test('Query 6: users list dengan pagination variables', async ({ request }) => {
    const query = `
      query GetUsers($options: PageQueryOptions) {
        users(options: $options) {
          data {
            id
            username
          }
        }
      }
    `;

    const limit = 2;

    const response = await gqlRequest(request, query, {
      options: { paginate: { page: 1, limit } },
    });

    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.users.data).toHaveLength(limit);
    expect(data.users.data[0]).toHaveProperty('username');
  });

});