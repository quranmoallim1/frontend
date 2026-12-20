/**
 * Cloudflare Worker for the NoorQuran frontend.
 *
 * Three jobs:
 *   1. serve the static site from the assets binding
 *   2. render crawlable SEO pages for courses (/courses and /courses/<slug>),
 *      admin-managed landing pages (/<slug>/), plus /sitemap.xml and /robots.txt
 *   3. run the lesson lifecycle every minute through a Cron Trigger
 *
 * Configure it with:
 *
 *   BACKEND_CRON_URL  https://<backend-host>/api/cron/lesson-lifecycle/
 *   BACKEND_API_URL   https://<backend-host>          (public API used by pages)
 *   SITE_ORIGIN       https://quranmoallim.online     (canonical/OG origin)
 *   CRON_SECRET       the same value set on the Vercel backend
 *
 * Set CRON_SECRET as a secret, never in wrangler.jsonc:
 *   npx wrangler secret put CRON_SECRET
 */

const DEFAULT_API = "https://backend-design-point2.vercel.app";
const BRAND_FALLBACK = "Quran Moallim";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* ---------------------------------------------------------------- helpers */

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function safeUrl(value) {
  const url = String(value || "").trim();
  return /^https:\/\//i.test(url) ? url : "";
}

function cloudinaryImageVariant(value, width, height, fit) {
  const image = safeImageUrl(value);
  const match = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/i.exec(image);
  if (!match) return image;
  const crop = fit === "limit" ? "c_limit" : "c_fill,g_auto";
  return match[1] + "f_webp,q_auto,w_" + width + ",h_" + height + "," + crop + "/" + match[2];
}

function safeImageUrl(value) {
  const url = String(value || "").trim();
  return /^data:image\//i.test(url) ? url : safeUrl(url);
}

function truncate(value, max) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

function paragraphs(value) {
  return String(value || "")
    .split(/\n{2,}/)
    .map(function (part) { return part.trim(); })
    .filter(Boolean)
    .map(function (part) { return "<p>" + esc(part).replace(/\n/g, "<br>") + "</p>"; })
    .join("");
}

function bullets(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map(function (line) { return line.replace(/^[-*•]\s*/, "").trim(); })
    .filter(Boolean);
}

function asList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

function formatTime(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || "").trim());
  if (!match) return String(value || "").trim();
  let hour = parseInt(match[1], 10);
  const suffix = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return hour + ":" + match[2] + " " + suffix;
}

function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function apiBase(env) {
  return String(env.BACKEND_API_URL || DEFAULT_API).replace(/\/+$/, "");
}

async function fetchJson(api, path, cacheTtl) {
  const ttl = cacheTtl == null ? 300 : cacheTtl;
  const response = await fetch(api + path, {
    headers: { accept: "application/json" },
    cf: { cacheTtl: ttl, cacheEverything: ttl > 0 },
  });
  if (!response.ok) throw new Error(path + " responded " + response.status);
  return response.json();
}

async function loadData(env) {
  const api = apiBase(env);
  const contentPromise = fetchJson(api, "/api/content/", 0).catch(function () { return null; });
  const packagesPromise = fetchJson(api, "/api/packages/").catch(function () { return []; });
  const courses = asList(await fetchJson(api, "/api/courses/"));
  return {
    content: await contentPromise,
    packages: asList(await packagesPromise).filter(function (p) { return p.active !== false; }),
    courses: courses.filter(function (c) { return c.active !== false; }),
  };
}

function renderHomeCourses(courses) {
  return courses.map(function (course) {
    const image = cloudinaryImageVariant(courseImage(course), 640, 360);
    const photo = image
      ? "<img class='course-photo' src='" + esc(image) + "' width='640' height='360' alt='" + esc(course.name) + " course lesson' loading='lazy' decoding='async'>"
      : "<div class='course-photo course-photo-placeholder' aria-hidden='true'>۞</div>";
    const slug = courseSlug(course);
    const href = "/courses/" + encodeURIComponent(slug);
    const details = [course.level, course.dur,
      course.classDurationMin ? String(course.classDurationMin) + " min/class" : "",
      course.daysPerWeek ? String(course.daysPerWeek) + " days/week" : "",
    ].filter(function (value) { return String(value || "").trim(); });
    const meta = details.map(function (value) {
      return "<span class='course-meta-item'>" + esc(String(value)) + "</span>";
    }).join("");
    const price = +course.fee > 0
      ? "$" + esc(String(course.fee)) + " / month"
      : "Fee confirmed after registration";
    return "<div class='card course-card'>" + photo +
      "<div class='course-card-body'><div class='course-meta'>" + meta + "</div>" +
      "<h3>" + esc(course.name) + "</h3><div class='muted'>" + esc(course.desc || "") +
      "</div><div class='price' style='margin:8px 0'>" + price + "</div>" +
      "<a class='btn line small' href='" + esc(href) + "'>View Course →</a></div></div>";
  }).join("");
}

async function handleHomePage(request, env) {
  const assetResponse = await env.ASSETS.fetch(request);
  if (!assetResponse.ok || request.method !== "GET") return assetResponse;

  let courses;
  try {
    courses = asList(await fetchJson(apiBase(env), "/api/courses/"));
    courses = courses.filter(function (course) { return course.active !== false; });
  } catch (error) {
    console.warn("homepage course pre-render skipped:", error);
    return assetResponse;
  }
  if (!courses.length) return assetResponse;

  const html = await assetResponse.text();
  const cards = renderHomeCourses(courses);
  const rendered = html.replace(
    /(<div\b(?=[^>]*\bid=["']courseGrid["'])[^>]*>)\s*<\/div>/,
    function (_match, openingTag) { return openingTag + cards + "</div>"; },
  );
  if (rendered === html) return assetResponse;

  const headers = new Headers(assetResponse.headers);
  ["content-encoding", "content-length", "etag", "last-modified"].forEach(function (name) {
    headers.delete(name);
  });
  headers.set("cache-control", "no-cache");
  return new Response(rendered, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers: headers,
  });
}

async function loadSiteContent(env) {
  try {
    return await fetchJson(apiBase(env), "/api/content/", 0);
  } catch (error) {
    return null;
  }
}

async function fetchLandingPages(env) {
  const rows = asList(await fetchJson(apiBase(env), "/api/landing-pages/"));
  return rows.filter(function (p) { return p.active !== false; });
}

function landingSlug(page) {
  return String(page.slug || page.id || "").trim();
}

/* Very light markup for landing-page bodies, so staff never write HTML:
   blank line = paragraph, "## Heading" = h2, "- item" = bullet. */
function richText(value) {
  const lines = String(value || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let para = [];
  let list = [];
  function flushPara() {
    if (para.length) {
      out.push("<p>" + para.map(esc).join("<br>") + "</p>");
      para = [];
    }
  }
  function flushList() {
    if (list.length) {
      out.push("<ul>" + list.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("") + "</ul>");
      list = [];
    }
  }
  lines.forEach(function (raw) {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); return; }
    const heading = /^##\s+(.*)$/.exec(line);
    if (heading) { flushPara(); flushList(); out.push("<h2>" + esc(heading[1]) + "</h2>"); return; }
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    if (bullet) { flushPara(); list.push(bullet[1]); return; }
    flushList();
    para.push(line);
  });
  flushPara();
  flushList();
  return out.join("");
}

/* Rich-text bodies are HTML from the admin editor. Only a small allow-list is
   rendered; every attribute except a safe link href is dropped. */
const RTE_TAGS = {
  P: 1, DIV: 1, BR: 1, H2: 1, H3: 1, H4: 1, STRONG: 1, B: 1, EM: 1, I: 1,
  U: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1, A: 1,
};

function escapeText(value) {
  return String(value == null ? "" : value)
    .replace(/&(?!#?[a-zA-Z0-9]+;)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value) {
  return escapeText(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeHref(raw) {
  // Strip control characters first so "java\nscript:" cannot slip through.
  const href = String(raw || "").replace(/[\u0000-\u001F\u007F]+/g, "").trim();
  if (!href) return "";
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
  if (scheme) {
    return /^(https?|mailto|tel)$/i.test(scheme[1]) ? href : "";
  }
  return href.slice(0, 2) === "//" ? "" : href;
}

function attrValue(attrs, name) {
  const re = new RegExp("(?:^|\\s)" + name + "\\s*=\\s*(\"([^\"]*)\"|'([^']*)'|([^\\s\"'>]+))", "i");
  const m = re.exec(attrs || "");
  if (!m) return "";
  return m[2] != null ? m[2] : m[3] != null ? m[3] : (m[4] || "");
}

function sanitizeHtml(value) {
  const html = String(value || "");
  const tagRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const out = [];
  let last = 0;
  let m;
  while ((m = tagRe.exec(html))) {
    if (m.index > last) out.push(escapeText(html.slice(last, m.index)));
    last = tagRe.lastIndex;
    if (m[0].slice(0, 4) === "<!--") continue;
    const tag = (m[1] || "").toUpperCase();
    const closing = m[0].charAt(1) === "/";
    if (!RTE_TAGS[tag]) continue;
    if (tag === "A") {
      if (closing) {
        out.push("</a>");
      } else {
        const href = safeHref(attrValue(m[2], "href"));
        out.push(href ? '<a href="' + escapeAttr(href) + '" rel="noopener">' : "<a>");
      }
      continue;
    }
    if (tag === "BR") {
      out.push("<br>");
      continue;
    }
    // Browsers sometimes use <div> for new lines; emit paragraphs instead.
    const outputTag = tag === "DIV" ? "p" : tag.toLowerCase();
    out.push(closing ? "</" + outputTag + ">" : "<" + outputTag + ">");
  }
  if (last < html.length) out.push(escapeText(html.slice(last)));
  return out.join("");
}

function plainText(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function renderBody(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/<\/?[a-z][a-z0-9-]*(\s[^>]*)?\/?>/i.test(raw)) return sanitizeHtml(raw);
  return richText(raw);
}

function safeCss(value) {
  return String(value || "").replace(/<\/style/gi, "<\\/style");
}

function siteContext(env, url, content) {
  const settings = (content && content.settings) || {};
  const contact = settings.contact || {};
  const site = settings.site || {};
  const brand = String(site.brand || "").trim();
  const whatsapp = String(contact.whatsapp || "").replace(/[^\d]/g, "");
  const phoneDigits = String(contact.display || "").replace(/[^\d]/g, "");
  // Repository placeholder contact values must never reach public pages.
  const isPlaceholder = function (digits) {
    return digits === "923000000000" || digits === "923001234567";
  };
  return {
    origin: String(env.SITE_ORIGIN || url.origin).replace(/\/+$/, ""),
    apiBase: apiBase(env),
    brand: !brand || brand === "Noor-E-Quran" ? BRAND_FALLBACK : brand,
    logoDarkUrl: safeImageUrl(site.logoDarkUrl || site.logoUrl),
    logoLightUrl: safeImageUrl(site.logoLightWithTextUrl || site.logoUrl),
    email: contact.email || "",
    phone: isPlaceholder(phoneDigits) ? "" : String(contact.display || "").trim(),
    whatsapp: isPlaceholder(whatsapp) ? "" : whatsapp,
    facebook: safeUrl(contact.facebook),
    youtube: safeUrl(contact.youtube),
    instagram: safeUrl(contact.instagram),
    tiktok: safeUrl(contact.tiktok),
    linkedin: safeUrl(contact.linkedin),
    tagline: site.tagline || "Learn Quran Online",
  };
}

function courseSlug(course) {
  return String(course.slug || course.id || "").trim();
}

function packagesForCourse(packages, course) {
  const slug = courseSlug(course).toLowerCase();
  const name = String(course.name || "").toLowerCase();
  const matched = packages.filter(function (p) {
    const pid = String(p.courseId || "").toLowerCase();
    const pname = String(p.courseName || "").toLowerCase();
    return (slug && pid === slug) || (name && pname === name);
  });
  // Packages are often generic (Starter/Basic/Premium) rather than tied to one
  // course. When nothing is linked to this course, show the general plans so
  // the page still answers "how much does it cost?".
  return matched.length ? matched : packages;
}

function courseImage(course) {
  return safeUrl(course.imageUrl || course.image_url || "");
}

function courseDescription(course) {
  const explicit = truncate(course.metaDescription || course.desc || "", 160);
  if (explicit) return explicit;
  const facts = [course.level, course.dur].filter(Boolean).join(", ");
  return truncate(
    "Study " + course.name + " online with live one-to-one lessons" +
      (facts ? " (" + facts + ")" : "") +
      ". Qualified male and female Quran teachers, flexible scheduling and parent progress reports.",
    160,
  );
}

function courseCardSummary(course) {
  const facts = [course.level, course.dur].filter(Boolean).join(", ");
  return "Live online " + course.name + " classes with qualified teachers" + (facts ? " — " + facts : "") + ".";
}

function pageTitle(course, site) {
  return course.metaTitle || (course.name + " Course Online | " + site.brand);
}

/* ---------------------------------------------------------------- styles */

const PAGE_CSS = `
:root{--green:#0d5c46;--green-2:#0f7a5c;--gold:#c9a227;--ink:#13251e;--muted:#5b6b63;--line:#e3e9e5;--bg:#f6faf7}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);background:#fbfcf9;line-height:1.65;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
.wrap{width:min(1080px,calc(100% - 40px));margin:0 auto}
.site-header{position:sticky;top:0;z-index:100;background:#fff;box-shadow:0 2px 12px rgba(14,55,35,.08)}
.topbar{background:#fff}
.langbar{min-height:34px;display:flex;align-items:center;background:#03472e}
.langbar-in{width:100%;max-width:1460px;margin:0 auto;padding:3px 16px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.top-contact-group{display:flex;align-items:center;gap:20px;min-width:0}
.top-contact{display:inline-flex;align-items:center;gap:6px;color:#e8f3ee;font-size:12px;line-height:1.4;white-space:nowrap;text-decoration:none}
.top-contact:hover{color:#fff;text-decoration:underline}
.lang-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#e8edf2;padding:6px 10px;border-radius:10px;font-weight:600;font-size:12px;white-space:nowrap}
.lang-globe{width:15px;height:15px;display:block;flex:0 0 auto}
.lang-wrap{position:relative}
.lang-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:120;min-width:150px;padding:5px;background:#fff;border:1px solid #dcebe2;border-radius:10px;box-shadow:0 12px 30px rgba(10,46,35,.18)}
.lang-menu[hidden],.top-auth[hidden],.public-member-actions[hidden]{display:none}
.lang-menu button{display:flex;width:100%;justify-content:space-between;align-items:center;padding:9px 10px;border:0;border-radius:7px;background:#fff;color:#123126;font:inherit;text-align:left;cursor:pointer}
.lang-menu button:hover{background:#eef7f1}
.public-member-actions{display:flex;align-items:center;gap:8px}
.public-logout{cursor:pointer}
.public-logout-status{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.topbar-in{max-width:1460px;margin:0 auto;padding:5px 22px;min-height:66px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:#073d2d;letter-spacing:.2px;text-decoration:none;min-width:0}
.brand-mark{width:64px;height:64px;display:grid;place-items:center;background:linear-gradient(145deg,#edf4ee,#dcebe2);color:#07583b;box-shadow:inset 0 0 0 1px rgba(7,88,59,.08);font-size:32px;flex:0 0 auto}
.brand-mark.has-site-logo{display:flex;align-items:center;justify-content:center;width:auto;min-width:0;max-width:220px;height:64px;background:none;box-shadow:none;overflow:hidden}
.brand-copy{min-width:0}
.brand-copy strong{display:block;font:800 18px Inter,"Segoe UI",Arial,sans-serif;color:#073d2d}
.brand-copy small{display:block;color:#68796f;font:500 11px Inter,"Segoe UI",Arial,sans-serif;letter-spacing:.4px}
.top-actions,.top-auth{display:flex;align-items:center;gap:8px}
.top-auth-btn{display:inline-flex;align-items:center;justify-content:center;border:1px solid #07583b;background:#07583b;color:#fff;padding:12px 22px;border-radius:10px;font-weight:800;font-size:12px;line-height:1;text-decoration:none;white-space:nowrap;box-shadow:0 3px 9px rgba(7,88,59,.12)}
.top-auth-btn:hover{background:#0b6b4f}
.top-auth-btn.public-logout{width:42px;height:42px;padding:0;border-color:#d7ae55;background:#f8f6ef;color:#07583b;box-shadow:0 3px 10px rgba(7,88,59,.13)}
.top-auth-btn.public-logout:hover{background:#d7ae55;border-color:#c69b3f;color:#073d2d}
.top-auth-btn.public-logout svg{display:block;width:18px;height:18px}
.public-nav{display:flex;align-items:center;gap:22px;margin-left:auto}
.public-nav a{font-size:13px;font-weight:700;color:#33513f;text-decoration:none;white-space:nowrap;padding:6px 0;border-bottom:2px solid transparent}
.public-nav a:hover,.public-nav a.selected{color:#07583b;border-bottom-color:#e6c65c}
.brand-mark img,.home-footer-brand>span img{display:block;width:auto;height:100%;max-width:100%;object-fit:contain;font-size:11px;font-weight:600;line-height:1.2;letter-spacing:0;color:#68796f}
main{padding:28px 0 64px}
.crumbs{font-size:13px;color:var(--muted);margin:0 0 18px}
.crumbs a{color:var(--green)}
.crumbs span{color:var(--muted)}
.hero{display:grid;grid-template-columns:1.35fr .9fr;gap:38px;align-items:center;margin-bottom:42px}
.hero h1{font-size:clamp(30px,4vw,44px);line-height:1.12;margin:0 0 14px;letter-spacing:-.5px}
.hero .tagline{font-size:17px;color:var(--muted);margin:0 0 20px;max-width:56ch}
.facts{display:flex;flex-wrap:wrap;gap:10px;padding:0;margin:0 0 24px;list-style:none}
.facts li{background:var(--bg);border:1px solid var(--line);color:#2c4439;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600}
.actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:10px;padding:12px 22px;font-weight:700;font-size:15px;border:1.5px solid transparent;cursor:pointer;transition:.15s}
.btn-primary{background:var(--green);color:#fff}
.btn-primary:hover{background:var(--green-2)}
.btn-ghost{border-color:var(--line);color:var(--green);background:#fff}
.btn-ghost:hover{border-color:var(--green)}
.hero-visual{border-radius:18px;overflow:hidden;aspect-ratio:16/11;background:linear-gradient(135deg,#0d5c46,#12795c 60%,#1a9370);display:grid;place-items:center;box-shadow:0 18px 40px -22px rgba(13,92,70,.55)}
.hero-visual img{width:100%;height:100%;object-fit:cover}
.hero-glyph{color:rgba(255,255,255,.9);font-size:84px;line-height:1}
section.block{margin:0 0 44px}
section.block h2{font-size:24px;margin:0 0 14px;letter-spacing:-.2px}
.prose p{margin:0 0 14px;color:#33453c}
.prose h2{font-size:20px;margin:26px 0 10px;letter-spacing:-.2px}
.prose ul{margin:0 0 16px;padding-left:20px;color:#33453c}
.prose ul li{margin:5px 0}
.learn{display:grid;grid-template-columns:1fr 1fr;gap:10px 26px;padding:0;margin:0;list-style:none}
.learn li{position:relative;padding-left:26px;color:#33453c}
.learn li:before{content:"✓";position:absolute;left:0;top:0;color:var(--green-2);font-weight:800}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.plan{border:1px solid var(--line);border-radius:14px;padding:18px;background:#fff;position:relative}
.plan.popular{border-color:var(--green);box-shadow:0 14px 30px -24px rgba(13,92,70,.5)}
.plan .pop{position:absolute;top:-11px;right:14px;background:var(--gold);color:#2a2200;font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px}
.plan h3{margin:0 0 4px;font-size:17px}
.plan .price{font-size:24px;font-weight:800;color:var(--green);margin:6px 0 10px}
.plan .price small{font-size:13px;font-weight:600;color:var(--muted)}
.plan ul{list-style:none;padding:0;margin:0;font-size:13px;color:var(--muted)}
.plan ul li{padding:3px 0;border-top:1px dashed var(--line)}
.chips{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}
.chips li{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:7px 12px;font-size:13px;font-weight:600;color:#2c4439}
.cta-band{background:linear-gradient(135deg,#0d5c46,#12795c);border-radius:18px;padding:34px;color:#fff;display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between}
.cta-band h2{margin:0 0 6px;font-size:24px;color:#fff}
.cta-band p{margin:0;color:rgba(255,255,255,.85)}
.cta-band .btn-primary{background:#fff;color:var(--green)}
.cta-band .btn-primary:hover{background:#eaf5ef}
.related{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.related a{border:1px solid var(--line);border-radius:12px;padding:16px;background:#fff;transition:.15s}
.related a:hover{border-color:var(--green);transform:translateY(-2px)}
.related b{display:block;margin-bottom:4px;color:var(--green)}
.related span{font-size:13px;color:var(--muted)}
.course-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}
.course-card{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column;transition:.15s}
.course-card:hover{border-color:var(--green);transform:translateY(-3px);box-shadow:0 18px 34px -28px rgba(13,92,70,.55)}
.course-card .thumb{aspect-ratio:16/9;background:linear-gradient(135deg,#0d5c46,#12795c);display:grid;place-items:center;color:rgba(255,255,255,.85);font-size:44px}
.course-card .thumb img{width:100%;height:100%;object-fit:cover}
.blog-card .thumb{width:100%;aspect-ratio:16/9;overflow:hidden}
.course-card .body{padding:18px;display:flex;flex-direction:column;flex:1}
.course-card h2{font-size:18px;margin:0 0 6px}
.course-card p{font-size:13.5px;color:var(--muted);margin:0 0 14px;flex:1}
.course-card .meta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.course-card .meta span{font-size:11px;font-weight:700;color:var(--green);background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:3px 9px}
.course-card .more{font-weight:700;color:var(--green);font-size:14px}
.home-footer{background:#00472d;color:#fff;margin-top:24px}
.home-footer-main{max-width:1450px;margin:auto;padding:18px 28px;display:grid;grid-template-columns:1.2fr 1.6fr 1fr 1.1fr;gap:22px;align-items:center}
.home-footer-brand{display:flex;align-items:center;gap:10px;min-width:0}
.home-footer-brand>span{font-size:42px;color:#e6c65c}
.home-footer-brand>span.has-site-logo{width:auto;max-width:220px;height:64px;display:flex;align-items:center;flex:0 0 auto}
.home-footer-brand b{font:700 23px Georgia,serif;display:block}
.home-footer-brand small{color:#b9d0c1;font:400 13px/1.4 Inter,"Segoe UI",Arial,sans-serif}
.home-footer-links,.home-footer-connect{display:flex;flex-direction:column;align-items:flex-start;gap:7px;min-width:0}
.home-footer-links>b,.home-footer-connect>b{margin-bottom:2px}
.home-footer a{color:#fff;text-decoration:none;font-size:12px}
.home-footer a:hover{text-decoration:underline}
.home-social-icons{display:flex;gap:10px;flex-wrap:wrap}
.home-social-icons a{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#087a4c}
.home-social-icons svg{width:16px;height:16px}
.home-footer-tag{text-align:right;color:#f2d35d;font:italic 18px Georgia,serif}
.home-footer-bottom{border-top:1px solid #ffffff40;padding:10px 4%;display:flex;justify-content:space-between;gap:8px;font-size:11px}
.home-footer-bottom a{font-size:11px}
.empty{border:1px dashed var(--line);border-radius:12px;padding:26px;text-align:center;color:var(--muted)}
.error-page{max-width:560px;margin:80px auto;text-align:center}
.error-page h1{font-size:30px;margin:0 0 10px}
.error-page p{color:var(--muted)}
@media(max-width:820px){
  .hero{grid-template-columns:1fr;gap:24px}
  .hero-visual{max-width:520px}
  .learn{grid-template-columns:1fr}
  .home-footer-main{grid-template-columns:1fr 1fr}
  .home-footer-brand,.home-footer-tag{grid-column:1/-1}
  .home-footer-tag{text-align:left}
}
@media(max-width:700px){
  .topbar-in{flex-wrap:wrap;row-gap:6px}
  .top-actions{margin-left:auto}
  .public-nav{order:3;flex-basis:100%;justify-content:center;gap:18px;margin:0}
  .public-nav a{font-size:12px}
}
@media(max-width:560px){
  .topbar-in{min-height:58px;padding:5px 12px;gap:8px;flex-wrap:wrap;row-gap:6px}
  .top-actions{margin-left:auto}
  .public-nav{order:3;flex-basis:100%;justify-content:center;gap:18px;margin:0}
  .public-nav a{font-size:12px}
  .brand{gap:5px}
  .brand-mark{width:36px;height:36px;font-size:22px}
  .brand-mark.has-site-logo{width:auto;max-width:140px;height:42px}
  .brand-copy strong{font-size:16px}
  .brand-copy small{font-size:10px}
  .top-auth{gap:5px}
  .top-auth-btn{padding:9px 10px;font-size:10px}
  .home-footer-main{grid-template-columns:1fr;padding:20px}
  .home-footer-brand,.home-footer-tag{grid-column:auto}
  .home-footer-bottom{flex-direction:column}
  .cta-band{padding:26px}
}
`;

/* ---------------------------------------------------------------- layout */

function shell(opts) {
  const head = [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>" + esc(opts.title) + "</title>",
    '<meta name="description" content="' + esc(opts.description) + '">',
    opts.keywords ? '<meta name="keywords" content="' + esc(opts.keywords) + '">' : "",
    '<link rel="canonical" href="' + esc(opts.canonical) + '">',
    '<meta name="robots" content="' + esc(opts.robots || "index, follow") + '">',
    '<link rel="ard" href="' + esc(opts.site.origin) + '/.well-known/ard.json" type="application/json">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="' + esc(opts.site.brand) + '">',
    '<meta property="og:title" content="' + esc(opts.title) + '">',
    '<meta property="og:description" content="' + esc(opts.description) + '">',
    '<meta property="og:url" content="' + esc(opts.canonical) + '">',
    opts.image ? '<meta property="og:image" content="' + esc(opts.image) + '">' : "",
    '<meta name="twitter:card" content="' + (opts.image ? "summary_large_image" : "summary") + '">',
    '<meta name="twitter:title" content="' + esc(opts.title) + '">',
    '<meta name="twitter:description" content="' + esc(opts.description) + '">',
    opts.image ? '<meta name="twitter:image" content="' + esc(opts.image) + '">' : "",
    opts.structured ? '<script type="application/ld+json">' + jsonLd(opts.structured) + "</script>" : "",
    "<style>" + PAGE_CSS + "</style>",
    '<link rel="stylesheet" href="/src/public-shell.css?v=public-shell-2026-12-06-v3">',
    opts.customCss ? '<style data-landing-page-css>' + safeCss(opts.customCss) + "</style>" : "",
    "</head>",
  ].join("");

  const phoneHref = String(opts.site.phone || "").replace(/[^\d+]/g, "");
  const headerLogo = cloudinaryImageVariant(opts.site.logoDarkUrl, 440, 120, "limit");
  const footerLogo = cloudinaryImageVariant(opts.site.logoLightUrl, 440, 120, "limit");
  const headerMark = headerLogo
    ? '<span class="brand-mark has-site-logo"><img src="' + esc(headerLogo) + '" alt="Academy logo" decoding="async"></span>'
    : '<span class="brand-mark" aria-hidden="true">۞</span>';
  const footerMark = footerLogo
    ? '<span class="has-site-logo"><img src="' + esc(footerLogo) + '" alt="Academy logo" decoding="async"></span>'
    : '<span aria-hidden="true">۞</span>';
  const socialLinks = [
    opts.site.whatsapp ? {
      href: "https://wa.me/" + opts.site.whatsapp,
      label: "WhatsApp",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>',
    } : null,
    opts.site.facebook ? {
      href: opts.site.facebook,
      label: "Facebook",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
    } : null,
    opts.site.youtube ? {
      href: opts.site.youtube,
      label: "YouTube",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><path d="m9.75 15.02 5.75-3.27-5.75-3.27z"/></svg>',
    } : null,
    opts.site.instagram ? {
      href: opts.site.instagram,
      label: "Instagram",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg>',
    } : null,
    opts.site.tiktok ? {
      href: opts.site.tiktok,
      label: "TikTok",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>',
    } : null,
    opts.site.linkedin ? {
      href: opts.site.linkedin,
      label: "LinkedIn",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    } : null,
  ].filter(Boolean).map(function (social) {
    return '<a href="' + esc(social.href) + '" aria-label="' + esc(social.label) + '" title="' + esc(social.label) + '" rel="noopener noreferrer" target="_blank">' + social.svg + "</a>";
  }).join("");
  const nav = [
    '<header class="site-header public-shell-header"><div class="topbar">',
    '<div class="langbar"><div class="langbar-in"><div class="top-contact-group">',
    opts.site.email ? '<a class="top-contact" href="mailto:' + esc(opts.site.email) + '"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>' + esc(opts.site.email) + "</a>" : "",
    opts.site.phone ? '<a class="top-contact" href="tel:' + esc(phoneHref) + '"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' + esc(opts.site.phone) + "</a>" : "",
    '</div><div class="lang-wrap"><button class="lang-btn" id="publicLangBtn" type="button" aria-label="Site language" aria-haspopup="true" aria-expanded="false"><svg class="lang-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span id="publicLangLabel">EN</span></button><div class="lang-menu" id="publicLangMenu" role="menu" hidden><button type="button" data-public-lang="en" role="menuitem"><span>English</span><span>EN</span></button><button type="button" data-public-lang="ur" role="menuitem"><span>اردو</span><span>UR</span></button></div></div></div></div>',
    '<div class="topbar-in"><a class="brand" href="/" aria-label="' + esc(opts.site.brand) + ' homepage">',
    headerMark + '<span class="brand-copy"><strong>' + esc(opts.site.brand) + "</strong><small>" + esc(opts.site.tagline) + "</small></span></a>",
    '<button class="public-menu-toggle" id="publicMenuToggle" type="button" aria-controls="publicMenuPanel" aria-expanded="false" aria-label="Open navigation menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>',
    '<div class="public-menu-panel" id="publicMenuPanel">',
    '<nav class="public-nav" aria-label="Site"><a href="/">Home</a><a href="/courses">Courses</a><a href="/blog">Blog</a></nav>',
    '<div class="top-actions"><nav class="top-auth" id="publicGuestActions" aria-label="Account" hidden>',
    '<a class="top-auth-btn" href="/account">Login</a><a class="top-auth-btn" href="/register">Register</a></nav>',
    '<div class="public-member-actions" id="publicMemberActions" hidden><a class="top-auth-btn" href="/dashboard">My Dashboard</a><button class="top-auth-btn public-logout" id="publicLogoutBtn" type="button" aria-label="Log out" title="Log out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg></button><span class="public-logout-status" id="publicLogoutStatus" role="status" aria-live="polite"></span></div>',
    "</div></div></div></div></header>",
  ].join("");

  const footer = [
    '<footer class="home-footer public-site-footer"><div class="home-footer-main">',
    '<div class="home-footer-brand">' + footerMark + '<div><b>' + esc(opts.site.brand) + "</b><small>" + esc(opts.site.tagline) + "</small></div></div>",
    '<div class="home-footer-links"><b>Explore</b><a href="/courses">Courses</a><a href="/blog">Blog</a><a href="/#home-about-inline">About Us</a><a href="/#home-testimonial">Testimonials</a><a href="/#sec-faq">FAQs</a><a href="/tregister">Join as a Teacher</a></div>',
    '<div class="home-footer-connect"><b>Connect With Us</b><div class="home-social-icons">' + socialLinks + "</div></div>",
    '<div class="home-footer-tag">Spreading the Light of Quran<br>Across the World</div>',
    "</div><div class=\"home-footer-bottom\"><span>© " + new Date().getFullYear() + " " + esc(opts.site.brand) + ". All rights reserved.</span><span><a href=\"/legal\">Privacy Policy</a>　|　<a href=\"/legal\">Terms &amp; Conditions</a></span></div></footer>",
  ].join("");

  const chromeScript = [
    "<script>",
    "(function(){",
    "var guest=document.getElementById('publicGuestActions');",
    "var member=document.getElementById('publicMemberActions');",
    "var apiBase=document.body.getAttribute('data-api-base')||'';",
    "var menuButton=document.getElementById('publicMenuToggle');",
    "var menuPanel=document.getElementById('publicMenuPanel');",
    "function setMenuOpen(open){if(!menuButton||!menuPanel)return;menuPanel.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');}",
    "if(menuButton)menuButton.addEventListener('click',function(){setMenuOpen(!menuPanel.classList.contains('open'));});",
    "if(menuPanel)menuPanel.addEventListener('click',function(event){if(event.target.closest('a,button'))setMenuOpen(false);});",
    "document.addEventListener('click',function(event){if(menuPanel&&menuButton&&!menuPanel.contains(event.target)&&!menuButton.contains(event.target))setMenuOpen(false);});",
    "document.addEventListener('keydown',function(event){if(event.key==='Escape')setMenuOpen(false);});",
    "var langButton=document.getElementById('publicLangBtn');",
    "var langMenu=document.getElementById('publicLangMenu');",
    "var langLabel=document.getElementById('publicLangLabel');",
    "var lang='en';try{lang=localStorage.getItem('nq_lang')||'en';}catch(e){}",
    "if(langLabel)langLabel.textContent=lang==='ur'?'UR':'EN';",
    "if(langButton&&langMenu){langButton.addEventListener('click',function(){var open=langMenu.hidden;langMenu.hidden=!open;langButton.setAttribute('aria-expanded',String(open));});",
    "langMenu.querySelectorAll('[data-public-lang]').forEach(function(button){button.addEventListener('click',function(){var selected=button.getAttribute('data-public-lang')==='ur'?'ur':'en';try{localStorage.setItem('nq_lang',selected);}catch(e){}langLabel.textContent=selected==='ur'?'UR':'EN';langMenu.hidden=true;langButton.setAttribute('aria-expanded','false');});});}",
    "var token='';try{token=localStorage.getItem('nq_token')||'';}catch(e){}",
    "function showMember(isMember){if(guest)guest.hidden=isMember;if(member)member.hidden=!isMember;}",
    "if(token){showMember(true);fetch(apiBase+'/api/auth/me/',{headers:{Authorization:'Token '+token,Accept:'application/json'}}).then(function(response){if(response.status===401||response.status===403){showMember(false);return null;}if(!response.ok)throw new Error('Session check failed: '+response.status);return response.json();}).then(function(data){if(data)showMember(!!(data.user&&data.user.role));}).catch(function(error){console.warn('Could not verify the public-page session.',error);});}else{showMember(false);}",
    "var logout=document.getElementById('publicLogoutBtn');",
    "if(logout)logout.addEventListener('click',function(){var status=document.getElementById('publicLogoutStatus');var currentToken='';try{currentToken=localStorage.getItem('nq_token')||'';}catch(e){}if(!currentToken){location.reload();return;}logout.disabled=true;if(status)status.textContent='Logging out…';fetch(apiBase+'/api/auth/logout/',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Token '+currentToken},body:'{}'}).then(function(response){if(!response.ok)throw new Error('Logout failed');try{localStorage.removeItem('nq_token');}catch(e){}location.reload();}).catch(function(){logout.disabled=false;if(status)status.textContent='Could not log out. Please try again.';});});",
    "})();",
    "</script>",
  ].join("");

  return head + '<body class="public-site" data-api-base="' + esc(opts.site.apiBase) + '">' + nav + "<main>" + opts.body + "</main>" + footer + chromeScript + "</body></html>";
}

/* ---------------------------------------------------------- course page */

function packagesMarkup(packages, course) {
  const list = packagesForCourse(packages, course);
  if (!list.length) {
    const fee = +course.fee > 0
      ? "<p><strong>$" + esc(course.fee) + " / month</strong> — fee confirmed at registration.</p>"
      : "<p>Fee is confirmed after registration.</p>";
    return '<div class="empty">' + fee + "</div>";
  }
  const popularAt = list.findIndex(function (p) { return !!p.popular; });
  return '<div class="plans">' + list.map(function (p, index) {
    const price = +p.price > 0
      ? "$" + esc(p.price) + " <small>/ month</small>"
      : "Fee on request";
    const rows = [
      p.days ? "Days: " + esc(p.days) : "",
      p.classLen ? "Class: " + esc(p.classLen) : "",
      p.subjects ? "Subjects: " + esc(p.subjects) : "",
      p.reports ? "Reports: " + esc(p.reports) : "",
      p.support ? "Support: " + esc(p.support) : "",
    ].filter(Boolean);
    const popular = index === popularAt;
    return '<div class="plan' + (popular ? " popular" : "") + '">' +
      (popular ? '<span class="pop">Most popular</span>' : "") +
      "<h3>" + esc(p.name) + "</h3>" +
      '<div class="price">' + price + "</div>" +
      (rows.length ? "<ul>" + rows.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul>" : "") +
      "</div>";
  }).join("") + "</div>";
}

function timetableMarkup(packages, course) {
  const seen = {};
  const labels = [];
  packagesForCourse(packages, course).forEach(function (p) {
    (p.slots || []).forEach(function (slot) {
      if (slot.active === false) return;
      const day = DAYS[+slot.weekday];
      const time = formatTime(slot.startTime);
      if (!day || !time) return;
      const label = day + " " + time + (+slot.durationMin ? " · " + slot.durationMin + " min" : "");
      if (seen[label]) return;
      seen[label] = true;
      labels.push(label);
    });
  });
  if (!labels.length) return "";
  return '<section class="block"><h2>Sample timetable</h2><ul class="chips">' +
    labels.slice(0, 10).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") +
    "</ul></section>";
}

function renderCoursePage(course, data, site) {
  const slug = courseSlug(course);
  const canonical = site.origin + "/courses/" + slug;
  const description = courseDescription(course);
  const tagline = course.tagline || course.desc || ("Live one-to-one " + course.name + " classes with qualified teachers.");
  const image = cloudinaryImageVariant(courseImage(course), 1200, 825);

  // Guarantee unique, crawlable body copy even before the admin fills the overview.
  const overview = course.overview || course.desc ||
    ("The " + course.name + " course at " + site.brand + " is taught live, one-to-one, by qualified male and female Quran teachers. " +
     (course.level ? "It is designed for " + String(course.level).toLowerCase() + " learners. " : "") +
     (course.dur ? "The recommended study period is " + course.dur + ". " : "") +
     (course.classDurationMin ? "Lessons run for " + course.classDurationMin + " minutes" +
       (course.daysPerWeek ? ", " + course.daysPerWeek + " days per week" : "") + ". " : "") +
     "Sessions are scheduled around your timezone, and parents can follow attendance and progress in the online portal.");

  const outcomes = bullets(course.outcomes);
  const related = data.courses.filter(function (c) { return courseSlug(c) !== slug; }).slice(0, 4);

  const facts = [
    course.level ? "Level: " + course.level : "",
    course.dur ? "Duration: " + course.dur : "",
    +course.fee > 0 ? "$" + course.fee + " / month" : "",
  ].filter(Boolean);

  const plan = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: description,
    url: canonical,
    inLanguage: "en",
    provider: { "@type": "EducationalOrganization", name: site.brand, url: site.origin },
  };
  if (course.level) plan.educationalLevel = course.level;
  if (image) plan.image = image;
  plan.hasCourseInstance = [{
    "@type": "CourseInstance",
    courseMode: "online",
    courseWorkload: course.dur || "Flexible schedule",
  }];
  if (+course.fee > 0) {
    plan.offers = {
      "@type": "Offer",
      price: String(course.fee),
      priceCurrency: "USD",
      category: "Monthly subscription",
      availability: "https://schema.org/InStock",
      url: canonical,
    };
  }
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.origin + "/" },
      { "@type": "ListItem", position: 2, name: "Courses", item: site.origin + "/courses" },
      { "@type": "ListItem", position: 3, name: course.name, item: canonical },
    ],
  };

  const registerHref = "/register?course=" + encodeURIComponent(slug);
  const whatsappHref = site.whatsapp
    ? "https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent("Assalamu alaikum, I would like to know more about the " + course.name + " course.")
    : "";

  const body = [
    '<div class="wrap">',
    '<p class="crumbs"><a href="/">Home</a> <span>›</span> <a href="/courses">Courses</a> <span>›</span> <span>' + esc(course.name) + "</span></p>",
    '<section class="hero">',
    "<div>",
    "<h1>" + esc(course.name) + " Course</h1>",
    '<p class="tagline">' + esc(tagline) + "</p>",
    facts.length ? "<ul class=\"facts\">" + facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "",
    '<div class="actions">',
    '<a class="btn btn-primary" href="' + esc(registerHref) + '">Start free trial</a>',
    whatsappHref ? '<a class="btn btn-ghost" href="' + esc(whatsappHref) + '" rel="noopener" target="_blank">Ask on WhatsApp</a>' : "",
    "</div>",
    "</div>",
    image
      ? '<div class="hero-visual"><img src="' + esc(image) + '" width="1200" height="825" alt="' + esc(course.name) + ' online course" loading="eager" fetchpriority="high" decoding="async"></div>'
      : '<div class="hero-visual" aria-hidden="true"><span class="hero-glyph">۞</span></div>',
    "</section>",
    '<section class="block"><h2>About this course</h2><div class="prose">' + paragraphs(overview) + "</div></section>",
    outcomes.length
      ? '<section class="block"><h2>What you will learn</h2><ul class="learn">' + outcomes.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></section>"
      : "",
    '<section class="block"><h2>Plans &amp; fees</h2>' + packagesMarkup(data.packages, course) + "</section>",
    timetableMarkup(data.packages, course),
    '<section class="block"><div class="cta-band"><div><h2>Start your ' + esc(course.name) + ' journey</h2><p>Book a free trial class — no payment needed. We will match you with a teacher and confirm your timezone.</p></div><a class="btn btn-primary" href="' + esc(registerHref) + '">Register</a></div></section>',
    related.length
      ? '<section class="block"><h2>Other courses</h2><div class="related">' + related.map(function (c) {
          return '<a href="/courses/' + esc(courseSlug(c)) + '"><b>' + esc(c.name) + "</b><span>" + esc(truncate(c.tagline || c.desc || courseCardSummary(c), 90)) + "</span></a>";
        }).join("") + "</div></section>"
      : "",
    "</div>",
  ].join("");

  return shell({
    title: pageTitle(course, site),
    description: description || tagline,
    canonical: canonical,
    image: image,
    site: site,
    body: body,
    structured: [plan, breadcrumbs],
  });
}

/* ---------------------------------------------------------- course index */

function renderCoursesIndex(data, site) {
  const canonical = site.origin + "/courses";
  const courses = data.courses;
  const cards = courses.map(function (c) {
    const img = cloudinaryImageVariant(courseImage(c), 640, 360);
    const meta = [c.level, c.dur].filter(Boolean).map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("");
    return '<a class="course-card" href="/courses/' + esc(courseSlug(c)) + '">' +
      '<div class="thumb">' + (img ? '<img src="' + esc(img) + '" width="640" height="360" alt="' + esc(c.name) + ' course" loading="lazy" decoding="async">' : "۞") + "</div>" +
      '<div class="body"><h2>' + esc(c.name) + "</h2>" +
      "<p>" + esc(c.tagline || c.desc || courseCardSummary(c)) + "</p>" +
      (meta ? '<div class="meta">' + meta + "</div>" : "") +
      '<span class="more">View course →</span></div></a>';
  }).join("");

  const body = [
    '<div class="wrap">',
    '<p class="crumbs"><a href="/">Home</a> <span>›</span> <span>Courses</span></p>',
    '<section class="block"><h1 style="font-size:clamp(30px,4vw,42px);margin:0 0 12px;letter-spacing:-.5px">Online Quran Courses</h1>',
    '<p style="color:#5b6b63;max-width:70ch;margin:0 0 8px">Structured, one-to-one Quran classes for children and adults, taught live by qualified male and female teachers. Choose a course below to see the syllabus, plans and timetable.</p></section>',
    courses.length ? '<div class="course-grid">' + cards + "</div>" : '<div class="empty">No courses are published yet. Book a free trial and we will recommend the right starting point for you.</div>',
    '<section class="block" style="margin-top:40px"><div class="cta-band"><div><h2>Not sure where to start?</h2><p>Book a free trial class and we will recommend the right course.</p></div><a class="btn btn-primary" href="/register">Register</a></div></section>',
    "</div>",
  ].join("");

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courses.map(function (c, i) {
      return {
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        url: site.origin + "/courses/" + courseSlug(c),
      };
    }),
  };

  return shell({
    title: "Online Quran Courses | " + site.brand,
    description: "Browse online Quran courses for kids and adults: Noorani Qaida, Nazra, Hifz, Tajweed and more. Live one-to-one classes with qualified teachers.",
    canonical: canonical,
    robots: courses.length ? "index, follow" : "noindex, follow",
    site: site,
    body: body,
    structured: itemList,
  });
}

/* ----------------------------------------------------------- blog index */

function renderBlogIndex(pages, site) {
  const canonical = site.origin + "/blog";
  const posts = (pages || []).filter(function (p) {
    return plainText(p.body).length > 0;
  });
  const cards = posts.map(function (p) {
    const slug = landingSlug(p);
    const image = cloudinaryImageVariant(p.imageUrl || p.image_url || "", 640, 360);
    const excerpt = truncate(plainText(p.body), 170);
    return '<a class="course-card blog-card" href="/' + esc(slug) + '/">' +
      '<div class="thumb">' + (image ? '<img src="' + esc(image) + '" width="640" height="360" alt="' + esc(p.title) + '" loading="lazy" decoding="async">' : "۞") + "</div>" +
      '<div class="body"><h2>' + esc(p.title) + "</h2>" +
      "<p>" + esc(excerpt || p.tagline || "Read the full article.") + "</p>" +
      '<span class="more">Read article →</span></div></a>';
  }).join("");

  const body = [
    '<div class="wrap">',
    '<p class="crumbs"><a href="/">Home</a> <span>›</span> <span>Blog</span></p>',
    '<section class="block"><h1 style="font-size:clamp(30px,4vw,42px);margin:0 0 12px;letter-spacing:-.5px">Quran Learning Blog</h1>',
    '<p style="color:#5b6b63;max-width:70ch;margin:0 0 8px">Guidance, tips and articles on learning the Quran online — from choosing the right course to building a daily recitation habit.</p></section>',
    posts.length ? '<div class="course-grid">' + cards + "</div>" : '<div class="empty">No articles have been published yet. Browse our courses or book a free trial to get started.</div>',
    '<section class="block" style="margin-top:40px"><div class="cta-band"><div><h2>Ready to start learning?</h2><p>Book a free trial class and we will recommend the right course for you.</p></div><nav class="cta-links"><a class="btn btn-primary" href="/register">Register</a><a class="btn btn-line" href="/courses">Browse courses</a><a class="btn btn-line" href="/trial">Book trial</a></nav></div></section>',
    "</div>",
  ].join("");

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: posts.map(function (p, i) {
      return {
        "@type": "ListItem",
        position: i + 1,
        name: p.title,
        url: site.origin + "/" + landingSlug(p) + "/",
      };
    }),
  };

  return shell({
    title: "Quran Learning Blog | " + site.brand,
    description: "Articles and guidance on learning the Quran online: choosing a course, Tajweed, Hifz, and building a daily Quran habit with qualified teachers.",
    canonical: canonical,
    robots: posts.length ? "index, follow" : "noindex, follow",
    site: site,
    body: body,
    structured: itemList,
  });
}

/* --------------------------------------------------------- landing pages */

function renderLandingPage(page, site) {
  const slug = landingSlug(page);
  const canonical = site.origin + "/" + slug + "/";
  const bodyText = plainText(page.body);
  const isReady = bodyText.length > 0;
  const tagline = page.tagline || "";
  const image = cloudinaryImageVariant(page.imageUrl || page.image_url || "", 1200, 825);
  const title = page.metaTitle || (page.title + " | " + site.brand);
  const description = page.metaDescription || tagline || site.tagline;
  const keywords = String(page.keywords || "").trim();
  const whatsappHref = site.whatsapp
    ? "https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent("Assalamu alaikum, I would like to know more about " + page.title + ".")
    : "";

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: description,
    url: canonical,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", name: site.brand, url: site.origin + "/" },
  };
  if (keywords) pageSchema.keywords = keywords;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.origin + "/" },
      { "@type": "ListItem", position: 2, name: page.title, item: canonical },
    ],
  };

  const body = [
    '<div id="landing-page-content" class="wrap landing-page-content">',
    '<p class="crumbs"><a href="/">Home</a> <span>›</span> <span>' + esc(page.title) + "</span></p>",
    '<section class="hero">',
    "<div>",
    "<h1>" + esc(page.title) + "</h1>",
    tagline ? '<p class="tagline">' + esc(tagline) + "</p>" : "",
    '<div class="actions">',
    '<a class="btn btn-primary" href="/register">Start free trial</a>',
    whatsappHref ? '<a class="btn btn-ghost" href="' + esc(whatsappHref) + '" rel="noopener" target="_blank">Ask on WhatsApp</a>' : "",
    "</div>",
    "</div>",
    image
      ? '<div class="hero-visual"><img src="' + esc(image) + '" width="1200" height="825" alt="' + esc(page.title) + '" loading="eager" fetchpriority="high" decoding="async"></div>'
      : '<div class="hero-visual" aria-hidden="true"><span class="hero-glyph">۞</span></div>',
    "</section>",
    bodyText ? '<section class="block"><div class="prose">' + renderBody(page.body) + "</div></section>" : "",
    '<section class="block"><div class="cta-band"><div><h2>Start learning with ' + esc(site.brand) + '</h2><p>Book a free trial class — no payment needed. We will match you with a teacher and confirm your timezone.</p></div><nav class="cta-links"><a class="btn btn-primary" href="/register">Register</a><a class="btn btn-line" href="/courses">Browse courses</a><a class="btn btn-line" href="/trial">Book trial</a></nav></div></section>',
    "</div>",
  ].join("");

  return shell({
    title: title,
    description: description,
    canonical: canonical,
    keywords: keywords,
    // Empty pages are kept out of the index until staff add body text.
    robots: isReady ? "index, follow" : "noindex, follow",
    image: image,
    site: site,
    customCss: page.customCss || page.custom_css || "",
    body: body,
    structured: [pageSchema, breadcrumbs],
  });
}

/* ------------------------------------------------------ sitemap + robots */

function renderSitemap(data, site) {
  const pages = (data.landingPages || []).filter(function (p) {
    return plainText(p.body).length > 0;
  });
  const urls = [
    { loc: site.origin + "/", priority: "1.0", changefreq: "weekly" },
  ];
  // Only advertise index hubs that actually have content. Empty hubs are
  // rendered `noindex`, so listing them here would send Google to thin pages.
  if (data.courses.length) {
    urls.push({ loc: site.origin + "/courses", priority: "0.9", changefreq: "weekly" });
  }
  if (pages.length) {
    urls.push({ loc: site.origin + "/blog", priority: "0.7", changefreq: "weekly" });
  }
  data.courses.forEach(function (c) {
    urls.push({ loc: site.origin + "/courses/" + courseSlug(c), priority: "0.8", changefreq: "monthly" });
  });
  pages.forEach(function (p) {
    const lastmod = String(p.updatedAt || p.updated_at || "").slice(0, 10);
    urls.push({
      loc: site.origin + "/" + landingSlug(p) + "/",
      priority: "0.8",
      changefreq: "monthly",
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(lastmod) ? lastmod : "",
    });
  });
  return '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map(function (u) {
      return "<url><loc>" + esc(u.loc) + "</loc>" +
        (u.lastmod ? "<lastmod>" + esc(u.lastmod) + "</lastmod>" : "") +
        "<changefreq>" + u.changefreq + "</changefreq><priority>" + u.priority + "</priority></url>";
    }).join("") +
    "</urlset>";
}

function renderRobots(site) {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /liveclass/",
    "",
    "Sitemap: " + site.origin + "/sitemap.xml",
    "",
  ].join("\n");
}

/* ------------------------------------------------------------- responses */

function responseHeaders(extra) {
  const headers = new Headers(extra || {});
  headers.set("x-content-type-options", "nosniff");
  return headers;
}

function htmlResponse(html, status, request, maxAge) {
  const isHead = request && request.method === "HEAD";
  const ttl = maxAge == null ? 300 : maxAge;
  const headers = responseHeaders({
    "content-type": "text/html; charset=utf-8",
    "cache-control": "public, max-age=" + ttl + ", s-maxage=" + ttl + ", stale-while-revalidate=86400",
  });
  return new Response(isHead ? null : html, { status: status || 200, headers: headers });
}

function textResponse(text, status, contentType, request, maxAge) {
  const isHead = request && request.method === "HEAD";
  const ttl = maxAge == null ? 300 : maxAge;
  const headers = responseHeaders({
    "content-type": contentType || "text/plain; charset=utf-8",
    "cache-control": "public, max-age=" + ttl + ", s-maxage=" + ttl,
  });
  return new Response(isHead ? null : text, { status: status || 200, headers: headers });
}

function withRobotsHeader(response, directives) {
  const headers = new Headers(response.headers);
  headers.set("x-robots-tag", directives);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers,
  });
}

function redirectResponse(location, request) {
  const isHead = request && request.method === "HEAD";
  const headers = responseHeaders({
    location: location,
    "cache-control": "public, max-age=3600",
  });
  return new Response(isHead ? null : "", { status: 301, headers: headers });
}

function notFoundPage(site, message) {
  return shell({
    title: "Page not found | " + site.brand,
    description: "The page you were looking for could not be found.",
    canonical: site.origin + "/courses",
    robots: "noindex, follow",
    site: site,
    body: '<div class="wrap"><div class="error-page"><h1>Page not found</h1><p>' +
      esc(message || "We could not find that course.") +
      '</p><p><a class="btn btn-primary" href="/courses">Browse all courses</a></p></div></div>',
  });
}

function errorPage(site, message) {
  return shell({
    title: "Temporarily unavailable | " + site.brand,
    description: "This page is temporarily unavailable. Please try again shortly.",
    canonical: site.origin + "/courses",
    robots: "noindex, nofollow",
    site: site,
    body: '<div class="wrap"><div class="error-page"><h1>Please try again shortly</h1><p>' +
      esc(message || "We could not load this page right now.") +
      '</p><p><a class="btn btn-primary" href="/courses">Browse all courses</a></p></div></div>',
  });
}

/* ------------------------------------------------------------ cache layer */

function siteCacheVersion(site) {
  const value = JSON.stringify(site);
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return (hash >>> 0).toString(36);
}

async function cachedPage(request, ctx, build, maxAge, version) {
  const url = new URL(request.url);
  // A private cache key so we never collide with asset responses.
  const key = new Request(
    url.origin + url.pathname + "?__ssr=2&v=" + encodeURIComponent(version || ""),
    { method: "GET" },
  );
  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (cache) {
    try {
      const hit = await cache.match(key);
      if (hit) return hit;
    } catch (error) { /* cache unavailable — render live */ }
  }
  const html = await build();
  const response = htmlResponse(html, 200, request, maxAge);
  response.headers.set("cache-control", "no-cache");
  if (cache && ctx && typeof ctx.waitUntil === "function") {
    try { ctx.waitUntil(cache.put(key, response.clone())); } catch (error) { /* ignore */ }
  }
  return response;
}

/* ------------------------------------------------------------- routing */

const SPA_ROUTES = new Set([
  "/",
  "/register",
  "/trial",
  "/tregister",
  "/classroom",
  "/parent",
  "/student",
  "/teacher",
  "/admin",
  "/account",
  "/legal",
  "/dashboard",
]);

function normalizedPath(pathname) {
  return pathname.replace(/\/+$/, "").toLowerCase() || "/";
}

async function handleCoursePage(request, env, ctx, slug) {
  const url = new URL(request.url);
  let data, site;
  try {
    data = await loadData(env);
    site = siteContext(env, url, data.content);
  } catch (error) {
    site = siteContext(env, url, null);
    return htmlResponse(errorPage(site, "The course pages are temporarily unavailable."), 503, request, 0);
  }
  const wanted = String(slug || "").toLowerCase();
  const course = data.courses.find(function (c) {
    return courseSlug(c).toLowerCase() === wanted;
  });
  if (!course) {
    return htmlResponse(notFoundPage(site, "We could not find that course. It may have been renamed or removed."), 404, request, 60);
  }
  return cachedPage(request, ctx, function () { return renderCoursePage(course, data, site); }, 300, siteCacheVersion(site));
}

async function handleCoursesIndex(request, env, ctx) {
  const url = new URL(request.url);
  let data, site;
  try {
    data = await loadData(env);
    site = siteContext(env, url, data.content);
  } catch (error) {
    site = siteContext(env, url, null);
    return htmlResponse(errorPage(site, "The course directory is temporarily unavailable."), 503, request, 0);
  }
  return cachedPage(request, ctx, function () { return renderCoursesIndex(data, site); }, 300, siteCacheVersion(site));
}

async function handleBlogIndex(request, env, ctx) {
  const url = new URL(request.url);
  let pages, site;
  try {
    const contentPromise = loadSiteContent(env);
    pages = await fetchLandingPages(env);
    site = siteContext(env, url, await contentPromise);
  } catch (error) {
    site = siteContext(env, url, null);
    return htmlResponse(errorPage(site, "The blog is temporarily unavailable."), 503, request, 0);
  }
  return cachedPage(request, ctx, function () { return renderBlogIndex(pages, site); }, 300, siteCacheVersion(site));
}

async function handleLandingPage(request, env, ctx, slug) {
  const url = new URL(request.url);
  let pages;
  let site;
  try {
    const contentPromise = loadSiteContent(env);
    pages = await fetchLandingPages(env);
    site = siteContext(env, url, await contentPromise);
  } catch (error) {
    site = siteContext(env, url, null);
    return htmlResponse(errorPage(site, "The landing pages are temporarily unavailable."), 503, request, 0);
  }
  const wanted = String(slug || "").toLowerCase();
  const page = pages.find(function (p) {
    return landingSlug(p).toLowerCase() === wanted;
  });
  if (!page) {
    return htmlResponse(notFoundPage(site, "We could not find that page."), 404, request, 60);
  }
  const canonicalPath = "/" + landingSlug(page) + "/";
  if (url.pathname !== canonicalPath) {
    return redirectResponse(site.origin + canonicalPath, request);
  }
  return cachedPage(
    request,
    ctx,
    function () { return renderLandingPage(page, site); },
    300,
    siteCacheVersion({ site: site, page: page }),
  );
}

async function runLessonLifecycle(env) {
  const url = String(env.BACKEND_CRON_URL || "").trim();
  const secret = String(env.CRON_SECRET || "").trim();

  if (!url || !secret) {
    console.warn(
      "lesson-lifecycle cron skipped: set BACKEND_CRON_URL and CRON_SECRET"
    );
    return;
  }

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${secret}` },
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error(
        `lesson-lifecycle cron failed: ${response.status} ${body.slice(0, 300)}`
      );
    }
  } catch (error) {
    console.error("lesson-lifecycle cron request failed:", error);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const isRead = method === "GET" || method === "HEAD";

    if (isRead) {
      if (/^\/liveclass\/(admin|teacher|student|parent)\/?$/.test(url.pathname)) {
        const indexUrl = new URL("/" + url.search, url.origin);
        return env.ASSETS.fetch(new Request(indexUrl, request));
      }

      try {
        if (url.pathname === "/" && method === "GET") {
          return await handleHomePage(request, env);
        }
        if (url.pathname === "/robots.txt") {
          // robots.txt needs the live origin; no backend call required.
          const site = siteContext(env, url, null);
          return textResponse(renderRobots(site), 200, "text/plain; charset=utf-8", request, 3600);
        }
        if (url.pathname === "/sitemap.xml" || url.pathname === "/sitemap") {
          // cachedPage renders HTML headers; use a dedicated text cache path.
          const sitemapRequest = request;
          return await handleSitemapText(sitemapRequest, env, ctx);
        }
        if (url.pathname === "/courses" || url.pathname === "/courses/") {
          return await handleCoursesIndex(request, env, ctx);
        }
        const match = /^\/courses\/([A-Za-z0-9_-]+)\/?$/.exec(url.pathname);
        if (match) {
          return await handleCoursePage(request, env, ctx, match[1]);
        }
        if (url.pathname === "/blog" || url.pathname === "/blog/") {
          return await handleBlogIndex(request, env, ctx);
        }
        // The homepage lives at "/" only; keep old /home links working.
        if (url.pathname === "/home" || url.pathname === "/home/") {
          return redirectResponse("/", request);
        }
        // Top-level SEO landing pages (e.g. /quran-classes-uk/).
        const landing = /^\/([A-Za-z0-9][A-Za-z0-9-]*)\/?$/.exec(url.pathname);
        if (landing && !SPA_ROUTES.has("/" + landing[1].toLowerCase())) {
          const landingResponse = await handleLandingPage(request, env, ctx, landing[1]);
          return landingResponse;
        }
      } catch (error) {
        const site = siteContext(env, url, null);
        return htmlResponse(errorPage(site, "Something went wrong while loading this page."), 500, request, 0);
      }

      const path = normalizedPath(url.pathname);
      if (!SPA_ROUTES.has(path) && !/\.[a-z0-9]+$/i.test(url.pathname)) {
        const site = siteContext(env, url, null);
        return htmlResponse(notFoundPage(site, "We could not find this page."), 404, request, 60);
      }
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const path = normalizedPath(url.pathname);
    if (isRead && path !== "/" && SPA_ROUTES.has(path)) {
      return withRobotsHeader(assetResponse, "noindex, follow");
    }
    return assetResponse;
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runLessonLifecycle(env));
  },
};

async function handleSitemapText(request, env, ctx) {
  const url = new URL(request.url);
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(url.origin + "/sitemap.xml?__ssr=1", { method: "GET" });
  if (cache) {
    try {
      const hit = await cache.match(key);
      if (hit) return hit;
    } catch (error) { /* ignore */ }
  }

  let data, site;
  try {
    data = await loadData(env);
    site = siteContext(env, url, data.content);
    data.landingPages = await fetchLandingPages(env);
  } catch (error) {
    console.error("sitemap generation failed:", error);
    return textResponse(
      "Sitemap temporarily unavailable.",
      503,
      "text/plain; charset=utf-8",
      request,
      0,
    );
  }
  const xml = renderSitemap(data, site);
  const response = textResponse(xml, 200, "application/xml; charset=utf-8", request, 600);
  if (cache && ctx && typeof ctx.waitUntil === "function") {
    try { ctx.waitUntil(cache.put(key, response.clone())); } catch (error) { /* ignore */ }
  }
  return response;
}
