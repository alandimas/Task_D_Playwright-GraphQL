import { test, expect } from '@playwright/test';
import { gqlRequest, expectGraphQLSuccess } from '../../utils/graphql';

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
 * Positive tests untuk GraphQL mutation.
 * GraphQLZero adalah API "palsu": mutation mengembalikan hasil yang masuk akal,
 * tetapi data di server tidak benar-benar berubah. Jadi yang divalidasi adalah
 * isi response mutation-nya, bukan efek lanjutan ke query berikutnya.
 */
test.describe('GraphQL mutations', () => {
  test('Mutation 1: createPost dengan variables', async ({ request }) => {
    const mutation = `
      mutation CreatePost($input: CreatePostInput!) {
        createPost(input: $input) {
          id
          title
          body
        }
      }
    `;

    const input = {
      title: 'Post dari Playwright',
      body: 'Isi post untuk automation test',
    };

    const response = await gqlRequest(request, mutation, { input });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.createPost.id).toBeTruthy();
    expect(data.createPost.title).toBe(input.title);
    expect(data.createPost.body).toBe(input.body);
  });

  test('Mutation 2: updatePost dengan variables', async ({ request }) => {
    const mutation = `
      mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
        updatePost(id: $id, input: $input) {
          id
          title
          body
        }
      }
    `;

    const input = {
      title: 'Judul sudah diupdate',
      body: 'Isi sudah diupdate',
    };

    const response = await gqlRequest(request, mutation, {
      id: '1',
      input,
    });

    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.updatePost.id).toBe('1');
    expect(data.updatePost.title).toBe(input.title);
    expect(data.updatePost.body).toBe(input.body);
  });

  test('Mutation 3: deletePost dengan variables', async ({ request }) => {
    const mutation = `
      mutation DeletePost($id: ID!) {
        deletePost(id: $id)
      }
    `;

    const response = await gqlRequest(request, mutation, { id: '1' });
    const body = await response.json();

    await logGraphQLResponse(response, body);

    const data = await expectGraphQLSuccess(response);

    expect(data.deletePost).toBe(true);
  });
});