/**
 * Cloudflare Worker for the NoorQuran frontend.
 *
 * Two jobs:
 *   1. serve the static site from the assets binding
 *   2. run the lesson lifecycle every minute through a Cron Trigger
 *
 * The Vercel Hobby plan rejects per-minute crons, so this Worker is the
 * per-minute scheduler. Configure it with:
 *
 *   BACKEND_CRON_URL  https://<backend-host>/api/cron/lesson-lifecycle/
 *   CRON_SECRET       the same value set on the Vercel backend
 *
 * Set CRON_SECRET as a secret, never in wrangler.jsonc:
 *   npx wrangler secret put CRON_SECRET
 */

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
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runLessonLifecycle(env));
  },
};
