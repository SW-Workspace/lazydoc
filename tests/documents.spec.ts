import { test, expect } from "@playwright/test";
import {
  isPublicAddress,
  isPublicHost,
} from "../features/documents/utils/network";
import {
  parseGitHubRepoUrl,
  parseHttpUrl,
} from "../features/documents/utils/url";
import { stripMarkdownFence } from "../features/documents/utils/utils";
import { generateReadmeSchema } from "../features/documents/validation";

test("parses GitHub repository URLs", () => {
  const expected = { owner: "vercel", repo: "next.js" };
  expect(parseGitHubRepoUrl("https://github.com/vercel/next.js")).toEqual(
    expected,
  );
  expect(parseGitHubRepoUrl("https://github.com/vercel/next.js.git")).toEqual(
    expected,
  );
  expect(
    parseGitHubRepoUrl("https://github.com/vercel/next.js/tree/canary/docs"),
  ).toEqual(expected);
});

test("rejects anything that is not a GitHub repository", () => {
  for (const url of [
    "https://github.com/vercel",
    "https://github.com.evil.com/a/b",
    "https://user:pass@github.com/a/b",
    "https://github.com/--upload-pack=x/b",
    "https://github.com/a/..",
    "git@github.com:a/b.git",
  ]) {
    expect(parseGitHubRepoUrl(url), url).toBeNull();
  }
});

test("only accepts http(s) URLs", () => {
  expect(parseHttpUrl("https://example.com")?.hostname).toBe("example.com");
  expect(parseHttpUrl("file:///etc/passwd")).toBeNull();
  expect(parseHttpUrl("httpfoo")).toBeNull();
});

test("blocks private and reserved addresses", async () => {
  for (const ip of [
    "127.0.0.1",
    "10.1.2.3",
    "172.20.0.1",
    "192.168.1.1",
    "169.254.169.254",
    "::1",
    "[::1]",
    "fd00::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
  ]) {
    expect(isPublicAddress(ip), ip).toBe(false);
  }
  expect(isPublicAddress("8.8.8.8")).toBe(true);
  expect(isPublicAddress("2606:4700:4700::1111")).toBe(true);
  expect(await isPublicHost("localhost")).toBe(false);
});

test("validates only the active mode", () => {
  const base = { prompt: "", github: "", url: "" };
  expect(
    generateReadmeSchema.safeParse({
      ...base,
      mode: "url",
      url: "https://example.com",
      github: "draft",
    }).success,
  ).toBe(true);
  expect(
    generateReadmeSchema.safeParse({
      ...base,
      mode: "github",
      url: "https://example.com",
    }).success,
  ).toBe(false);
  expect(
    generateReadmeSchema.safeParse({ ...base, mode: "prompt", prompt: "short" })
      .success,
  ).toBe(false);
});

test("unwraps a fenced README but keeps inner code blocks", () => {
  const readme = "# App\n\n```bash\nnpm i\n```";
  expect(stripMarkdownFence(`\`\`\`markdown\n${readme}\n\`\`\``)).toBe(readme);
  expect(stripMarkdownFence(readme)).toBe(readme);
});
