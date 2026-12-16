import { test, expect } from "@playwright/test";

test("search a post", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/1",
  );
  expect(response.status()).toBe(200);
  const post = await response.json();
  expect(post.id).toBe(1);
});

test("create a post", async ({ request }) => {
  const response = await request.post(
    "https://jsonplaceholder.typicode.com/posts",
    {
      data: {
        title: "My first post",
        body: "Created through Playwright",
        userId: 1,
      },
    },
  );
  expect(response.status()).toBe(201);
  const post = await response.json();
  expect(post.title).toBe("My first post");
});

test("delete a post", async ({ request }) => {
  const response = await request.delete(
    "https://jsonplaceholder.typicode.com/posts/1",
  );
  expect(response.status()).toBe(200);
});
