import { chromium, type Page } from "playwright";
import { DocumentError } from "../errors";
import { isPublicAddress, isPublicHost } from "../utils/network";
import { parseHttpUrl } from "../utils/url";

const NAVIGATION_TIMEOUT = 30_000;
const MAX_REDIRECTS = 5;
const SKIPPED_RESOURCES = new Set(["image", "media", "font"]);

async function assertPublicUrl(value: string): Promise<URL> {
  const url = parseHttpUrl(value);
  if (!url || !(await isPublicHost(url.hostname))) {
    throw new DocumentError("This URL is not reachable or is not public.");
  }
  return url;
}

/**
 * Playwright does not intercept server redirects, so they are resolved here to
 * check every hop before the browser opens the page.
 */
async function resolveRedirects(value: string): Promise<string> {
  let url = await assertPublicUrl(value);

  for (let hop = 0; hop < MAX_REDIRECTS; hop++) {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
    await response.body?.cancel();

    const location = response.headers.get("location");
    if (response.status < 300 || response.status >= 400 || !location)
      return url.href;

    url = await assertPublicUrl(new URL(location, url).href);
  }

  throw new DocumentError("This URL redirects too many times.");
}

async function blockPrivateRequests(page: Page) {
  const hosts = new Map<string, Promise<boolean>>();

  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = parseHttpUrl(request.url());

    if (!url || SKIPPED_RESOURCES.has(request.resourceType())) {
      await route.abort();
      return;
    }

    const isPublic = hosts.get(url.hostname) ?? isPublicHost(url.hostname);
    hosts.set(url.hostname, isPublic);

    await ((await isPublic) ? route.continue() : route.abort());
  });
}

export async function scrapeWebFromUrlService(value: string): Promise<string> {
  let targetUrl: string;
  try {
    targetUrl = await resolveRedirects(value);
  } catch (error) {
    if (error instanceof DocumentError) throw error;
    throw new DocumentError(
      "The page could not be loaded. Check the URL and try again.",
      502,
    );
  }

  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ serviceWorkers: "block" });
    await blockPrivateRequests(page);

    const response = await page
      .goto(targetUrl, {
        waitUntil: "domcontentloaded",
        timeout: NAVIGATION_TIMEOUT,
      })
      .catch(() => null);

    if (!response) {
      throw new DocumentError(
        "The page could not be loaded. Check the URL and try again.",
        502,
      );
    }

    // Guards against DNS answers that changed after the first check
    const server = await response.serverAddr();
    if (server && !isPublicAddress(server.ipAddress)) {
      throw new DocumentError("This URL is not reachable or is not public.");
    }
    if (!response.ok()) {
      throw new DocumentError(
        `The page responded with status ${String(response.status())}.`,
        502,
      );
    }

    // Gives client-rendered pages a chance to paint; busy pages never go idle
    await page
      .waitForLoadState("networkidle", { timeout: 5_000 })
      .catch(() => undefined);

    const title = await page.title();
    const description = await page
      .locator('meta[name="description"]')
      .first()
      .getAttribute("content", { timeout: 1_000 })
      .catch(() => null);
    const text = (
      await page.locator("body").innerText({ timeout: 10_000 })
    ).trim();

    if (!text)
      throw new DocumentError(
        "No readable content was found on this page.",
        422,
      );

    return [
      `URL: ${targetUrl}`,
      `Title: ${title}`,
      `Description: ${description ?? ""}`,
      "",
      text,
    ].join("\n");
  } finally {
    await browser.close();
  }
}
