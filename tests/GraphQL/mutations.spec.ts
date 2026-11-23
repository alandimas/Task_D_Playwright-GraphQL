import { test, expect } from '@playwright/test';
import { gqlRequest, expectGraphQLSuccess } from '../../utils/graphql';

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
    const input = { title: 'Post dari Playwright', body: 'Isi post untuk automation test' };

    const response = await gqlRequest(request, mutation, { input });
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
    const input = { title: 'Judul sudah diupdate', body: 'Isi sudah diupdate' };

    const response = await gqlRequest(request, mutation, { id: '1', input });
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
    const data = await expectGraphQLSuccess(response);

    expect(data.deletePost).toBe(true);
  });
});
