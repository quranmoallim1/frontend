import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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

    await t.test("pre-renders available courses into the homepage HTML", async () => {
      globalThis.fetch = async (input) => {
        assert.equal(new URL(String(input)).pathname, "/api/courses/");
        return Response.json([{
          slug: "noorani-qaida",
          name: "Noorani Qaida",
          desc: "Learn Quran reading from the foundations.",
          level: "Beginner",
          fee: 40,
        }]);
      };
      const homeEnv = {
        ...env,
        ASSETS: {
          fetch: async () => new Response(
            await readFile(new URL("../../index.html", import.meta.url), "utf8"),
            { headers: { "content-type": "text/html; charset=utf-8", etag: '"original"' } },
          ),
        },
      };

      const response = await worker.fetch(new Request("https://site.test/"), homeEnv, {});
      const html = await response.text();

      assert.equal(response.status, 200);
      assert.match(html, /<h3>Noorani Qaida<\/h3>/);
      assert.match(html, /Learn Quran reading from the foundations\./);
      assert.match(html, /href=['"]\/courses\/noorani-qaida['"]/);
      assert.doesNotMatch(html, /Course information is being updated/);
      assert.equal(response.headers.get("etag"), null);
      assert.equal(response.headers.get("cache-control"), "no-cache");
    });

    await t.test("passes the trial booking URL through to the app shell", async () => {
      globalThis.fetch = async () => {
        throw new Error("Trial booking route must not request landing-page data");
      };

      const request = new Request("https://site.test/trial?source=whatsapp");
      const response = await worker.fetch(request, env, {});

      assert.equal(response.status, 200);
      assert.equal(assetRequests.at(-1).pathname, "/trial");
      assert.equal(assetRequests.at(-1).search, "?source=whatsapp");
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

    await t.test("keeps the admin dashboard on the app shell", async () => {
      globalThis.fetch = async () => {
        throw new Error("Dashboard routes must not request landing-page data");
      };

      const response = await worker.fetch(new Request("https://site.test/admin"), env, {});

      assert.equal(response.status, 200);
      assert.equal(assetRequests.at(-1).pathname, "/admin");
      assert.equal(response.headers.get("x-robots-tag"), "noindex, follow");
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

    await t.test("passes the ARD manifest path through to static assets", async () => {
      globalThis.fetch = async () => {
        throw new Error("The ARD manifest must be served as a static asset");
      };

      const response = await worker.fetch(
        new Request("https://site.test/.well-known/ard.json"),
        env,
        {},
      );

      assert.equal(response.status, 200);
      assert.equal(assetRequests.at(-1).pathname, "/.well-known/ard.json");
    });

    await t.test("publishes a valid ARD manifest with representative queries", async () => {
      const manifestText = await readFile(
        new URL("../../.well-known/ard.json", import.meta.url),
        "utf8",
      );
      const manifest = JSON.parse(manifestText);
      const entry = manifest.entries[0];

      assert.equal(manifest.entries.length, 1);
      assert.equal(entry.displayName, "Quran Moallim");
      assert.equal(entry.type, "text/html");
      assert.equal(entry.url, "https://quranmoallim.online/");
      assert.match(entry.identifier, /^urn:air:quranmoallim\.online:/);
      assert.ok(entry.representativeQueries.length >= 2 && entry.representativeQueries.length <= 5);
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

    await t.test("does not return an incomplete sitemap when the content API is unavailable", async () => {
      globalThis.fetch = async () => {
        throw new Error("Backend unavailable");
      };

      const response = await worker.fetch(
        new Request("https://site.test/sitemap.xml"),
        env,
        {},
      );

      assert.equal(response.status, 503);
      assert.equal(await response.text(), "Sitemap temporarily unavailable.");
    });

    await t.test("renders page CSS only with landing-page markup and keeps style tags safe", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") return Response.json({});
        if (pathname === "/api/landing-pages/") {
          return Response.json([{
            slug: "css-test-page",
            title: "CSS Test Page",
            body: "<h2>Page heading</h2>",
            customCss: ".landing-page-content h2 { color: #123456; }",
          }]);
        }
        throw new Error("Unexpected backend request: " + pathname);
      };

      const response = await worker.fetch(
        new Request("https://site.test/css-test-page/"),
        env,
        {},
      );

      assert.equal(response.status, 200);
      const html = await response.text();
      assert.match(html, /<style data-landing-page-css>\.landing-page-content h2 \{ color: #123456; \}<\/style>/);
      assert.match(html, /id="landing-page-content" class="wrap landing-page-content"/);
      assert.match(html, /<h2>Page heading<\/h2>/);
    });

    await t.test("escapes a closing style sequence in page CSS", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") return Response.json({});
        if (pathname === "/api/landing-pages/") {
          return Response.json([{
            slug: "unsafe-css-test",
            title: "Unsafe CSS Test",
            customCss: "x { content: '</style><script>alert(1)</script>'; }",
          }]);
        }
        throw new Error("Unexpected backend request: " + pathname);
      };

      const response = await worker.fetch(
        new Request("https://site.test/unsafe-css-test/"),
        env,
        {},
      );

      const html = await response.text();
      assert.match(html, /<\\\/style><script>alert\(1\)<\/script>/);
      assert.doesNotMatch(html, /<\/style><script>alert\(1\)<\/script>/);
    });

    await t.test("renders blog featured images as uniform, optimized WebP variants", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") return Response.json({});
        if (pathname === "/api/landing-pages/") {
          return Response.json([{
            slug: "featured-image-test",
            title: "Featured Image Test",
            body: "<p>Test post content.</p>",
            imageUrl: "https://res.cloudinary.com/demo/image/upload/v123/quranmoallim/blog.jpg",
          }]);
        }
        throw new Error("Unexpected backend request: " + pathname);
      };

      const blogResponse = await worker.fetch(new Request("https://site.test/blog"), env, {});
      assert.equal(blogResponse.status, 200);
      const blogHtml = await blogResponse.text();
      assert.match(blogHtml, /class="course-card blog-card"/);
      assert.match(blogHtml, /src="https:\/\/res\.cloudinary\.com\/demo\/image\/upload\/f_webp,q_auto,w_640,h_360,c_fill,g_auto\/v123\/quranmoallim\/blog\.jpg" width="640" height="360"/);
      assert.match(blogHtml, /<div class="thumb"><img/);

      const postResponse = await worker.fetch(
        new Request("https://site.test/featured-image-test/"),
        env,
        {},
      );
      assert.equal(postResponse.status, 200);
      const postHtml = await postResponse.text();
      assert.match(postHtml, /f_webp,q_auto,w_1200,h_825,c_fill,g_auto\/v123\/quranmoallim\/blog\.jpg/);
    });

    await t.test("renders course details with the shared public shell", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") {
          return Response.json({
            settings: {
              site: {
                brand: "Quran Moallim",
                tagline: "Learn Quran Online",
                logoDarkUrl: "https://cdn.example.test/logo-dark.png",
                logoLightWithTextUrl: "https://cdn.example.test/logo-light.png",
              },
              contact: {
                email: "hello@example.test",
                display: "+1 555 0100",
                whatsapp: "+1 555 0100",
                facebook: "https://facebook.example.test/quranmoallim",
                tiktok: "javascript:alert(1)",
              },
            },
          });
        }
        if (pathname === "/api/packages/") return Response.json([]);
        if (pathname === "/api/courses/") {
          return Response.json([{
            slug: "daily-duas-memorization",
            name: "Daily Duas Memorization",
            desc: "Memorize essential daily duas with a qualified teacher.",
            imageUrl: "https://res.cloudinary.com/demo/image/upload/v123/course.png",
          }]);
        }
        throw new Error("Unexpected backend request: " + pathname);
      };

      const response = await worker.fetch(
        new Request("https://site.test/courses/daily-duas-memorization"),
        env,
        {},
      );

      assert.equal(response.status, 200);
      const html = await response.text();
      assert.match(html, /Daily Duas Memorization Course/);
      assert.match(html, /f_webp,q_auto,w_1200,h_825,c_fill,g_auto\/v123\/course\.png/);
      assert.match(html, /width="1200" height="825"/);
      assert.match(html, /class="site-header public-shell-header"/);
      assert.match(html, /class="home-footer public-site-footer"/);
      assert.match(html, /<body class="public-site" data-api-base=/);
      assert.match(html, /body\{[^}]*background:#fbfcf9/);
      assert.match(html, /\.top-auth-btn\{[^}]*border-radius:10px/);
      assert.match(html, /\.top-auth\[hidden\][^}]*display:none/);
      assert.match(html, /id="publicLangBtn"/);
      assert.match(html, /id="publicMenuToggle"[^>]+aria-controls="publicMenuPanel"/);
      assert.match(html, /id="publicMenuPanel"/);
      assert.match(html, /href="\/src\/public-shell\.css\?v=public-shell-2026-12-06-v3"/);
      assert.match(html, /id="publicMemberActions"/);
      assert.match(html, /id="publicLogoutBtn"/);
      assert.match(html, /id="publicGuestActions" aria-label="Account" hidden/);
      assert.match(html, /id="publicLogoutBtn"[^>]+aria-label="Log out"[^>]*><svg/);
      assert.match(html, /showMember\(true\);fetch\(apiBase\+'\/api\/auth\/me\//);
      const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
      assert.ok(inlineScripts.length > 0);
      assert.doesNotThrow(() => new Function(inlineScripts.at(-1)[1]));
      assert.match(html, /mailto:hello@example\.test/);
      assert.match(html, /src="https:\/\/cdn\.example\.test\/logo-dark\.png"/);
      assert.match(html, /href="https:\/\/facebook\.example\.test\/quranmoallim"/);
      assert.doesNotMatch(html, /javascript:alert\(1\)/);
      assert.match(html, /href="\/register">Register<\/a>/);
      assert.match(html, /rel="ard" href="https:\/\/site\.test\/\.well-known\/ard\.json"/);

      const coursesResponse = await worker.fetch(new Request("https://site.test/courses"), env, {});
      const coursesHtml = await coursesResponse.text();
      assert.match(coursesHtml, /f_webp,q_auto,w_640,h_360,c_fill,g_auto\/v123\/course\.png/);
      assert.match(coursesHtml, /width="640" height="360"/);
    });

    await t.test("uses homepage branding defaults and accepts image data URLs", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") {
          return Response.json({
            settings: {
              site: {
                brand: "",
                tagline: "",
                logoDarkUrl: "data:image/png;base64,AAAA",
                logoLightWithTextUrl: "data:image/png;base64,BBBB",
              },
            },
          });
        }
        if (pathname === "/api/packages/") return Response.json([]);
        if (pathname === "/api/courses/") {
          return Response.json([{ slug: "noorani-qaida", name: "Noorani Qaida" }]);
        }
        throw new Error("Unexpected backend request: " + pathname);
      };

      const response = await worker.fetch(
        new Request("https://site.test/courses/noorani-qaida"),
        env,
        {},
      );

      assert.equal(response.status, 200);
      const html = await response.text();
      assert.match(html, /<strong>Quran Moallim<\/strong><small>Learn Quran Online<\/small>/);
      assert.match(html, /src="data:image\/png;base64,AAAA"/);
      assert.match(html, /src="data:image\/png;base64,BBBB"/);
    });

    await t.test("marks empty course and blog indexes as noindex", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") return Response.json({});
        if (pathname === "/api/packages/") return Response.json([]);
        if (pathname === "/api/courses/") return Response.json([]);
        if (pathname === "/api/landing-pages/") return Response.json([]);
        throw new Error("Unexpected backend request: " + pathname);
      };

      const coursesResponse = await worker.fetch(new Request("https://site.test/courses"), env, {});
      assert.equal(coursesResponse.status, 200);
      assert.match(await coursesResponse.text(), /<meta name="robots" content="noindex, follow">/);

      const blogResponse = await worker.fetch(new Request("https://site.test/blog"), env, {});
      assert.equal(blogResponse.status, 200);
      assert.match(await blogResponse.text(), /<meta name="robots" content="noindex, follow">/);
    });

    await t.test("shows at most one Most popular badge when every plan is flagged", async () => {
      globalThis.fetch = async (input) => {
        const pathname = new URL(String(input)).pathname;
        if (pathname === "/api/content/") return Response.json({});
        if (pathname === "/api/packages/") {
          return Response.json([
            { name: "Starter", price: 30, popular: true, active: true },
            { name: "Basic", price: 50, popular: true, active: true },
            { name: "Premium", price: 80, popular: true, active: true },
          ]);
        }
        if (pathname === "/api/courses/") {
          return Response.json([{ slug: "noorani-qaida", name: "Noorani Qaida", desc: "Foundations." }]);
        }
        throw new Error("Unexpected backend request: " + pathname);
      };

      const response = await worker.fetch(
        new Request("https://site.test/courses/noorani-qaida"),
        env,
        {},
      );
      assert.equal(response.status, 200);
      const html = await response.text();
      const badges = html.match(/<span class="pop">Most popular<\/span>/g) || [];
      assert.equal(badges.length, 1);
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
      const html = await response.text();
      assert.match(html, /temporarily unavailable/);
      assert.match(html, /class="site-header public-shell-header"/);
      assert.match(html, /class="home-footer public-site-footer"/);
      assert.match(html, /href="\/account">Login<\/a>/);
      assert.match(html, /href="\/register">Register<\/a>/);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
