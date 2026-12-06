import assert from "node:assert/strict";
import test from "node:test";
import worker from "../../worker.js";

test("Worker routing keeps app routes, serves real 404s, and handles landing-page failures", async (t) => {
  const originalFetch = globalThis.fetch;
  const assetRequests = [];
  const env = {
    ASSETS: {
      fetch: async (request) => {
        assetRequests.push(new URL(request.url));
        return new Response("app shell", { status: 200 });
      },
    },
    BACKEND_API_URL: "https://backend.test",
  };

  try {
    await t.test("passes registered SPA paths through without changing their URLs", async () => {
      globalThis.fetch = async () => {
        throw new Error("SPA routes must not request landing-page data");
      };

      const request = new Request("https://site.test/register?course=daily-duas");
      const response = await worker.fetch(request, env, {});

      assert.equal(response.status, 200);
      assert.equal(assetRequests.at(-1).pathname, "/register");
      assert.equal(assetRequests.at(-1).search, "?course=daily-duas");
    });

    await t.test("passes the canonical classroom path through unchanged", async () => {
      globalThis.fetch = async () => {
        throw new Error("SPA routes must not request landing-page data");
      };

      const request = new Request("https://site.test/classroom");
      const response = await worker.fetch(request, env, {});

      assert.equal(response.status, 200);
      assert.equal(assetRequests.at(-1).pathname, "/classroom");
    });

    await t.test("rewrites valid classroom URLs to the app shell", async () => {
      const request = new Request("https://site.test/liveclass/teacher?lesson=42");
      const response = await worker.fetch(request, env, {});

      assert.equal(response.status, 200);
      assert.equal(assetRequests.at(-1).pathname, "/");
      assert.equal(assetRequests.at(-1).search, "?lesson=42");
    });

    await t.test("returns 404 for an unknown extensionless path", async () => {
      const assetRequestCount = assetRequests.length;
      const response = await worker.fetch(
        new Request("https://site.test/unrecognized/route"),
        env,
        {},
      );

      assert.equal(response.status, 404);
      assert.equal(assetRequests.length, assetRequestCount);
    });

    await t.test("returns 404 when a landing-page slug is missing", async () => {
      globalThis.fetch = async (input) => {
        const url = String(input);
        if (url.endsWith("/api/content/")) return Response.json({});
        if (url.endsWith("/api/landing-pages/")) return Response.json([]);
        throw new Error("Unexpected backend request: " + url);
      };

      const response = await worker.fetch(
        new Request("https://site.test/unknown-landing-page/"),
        env,
        {},
      );

      assert.equal(response.status, 404);
      assert.match(await response.text(), /We could not find that page/);
    });

    await t.test("returns 503 when landing-page data cannot be loaded", async () => {
      globalThis.fetch = async () => {
        throw new Error("Backend unavailable");
      };

      const response = await worker.fetch(
        new Request("https://site.test/some-landing-page/"),
        env,
        {},
      );

      assert.equal(response.status, 503);
      assert.match(await response.text(), /temporarily unavailable/);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
