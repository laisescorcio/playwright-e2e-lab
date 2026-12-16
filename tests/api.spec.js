import { test, expect } from "@playwright/test";

test("search a post", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/1",
  );
  expect(response.status()).toBe(200);
  const post = await response.json();
  expect(post.id).toBe(1);
});
