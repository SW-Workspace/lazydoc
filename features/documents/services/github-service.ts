import { z } from "zod";
import { DocumentError } from "../errors";
import type { GitHubRepoRef } from "../utils/url";

const MAX_REPO_SIZE_KB = 300_000;

const repoSchema = z.object({
  full_name: z.string(),
  html_url: z.string(),
  description: z.string().nullable(),
  homepage: z.string().nullable(),
  topics: z.array(z.string()).default([]),
  language: z.string().nullable(),
  default_branch: z.string(),
  size: z.number(),
  private: z.boolean(),
  license: z.object({ name: z.string() }).nullable(),
});

export type GitHubRepoMetadata = z.infer<typeof repoSchema>;

export async function getGitHubRepoService({
  owner,
  repo,
}: GitHubRepoRef): Promise<GitHubRepoMetadata> {
  const token = process.env.GITHUB_TOKEN;

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(15_000),
    },
  );

  if (response.status === 404) {
    throw new DocumentError(
      "Repository not found. Make sure it exists and is public.",
      404,
    );
  }
  if (
    response.status === 429 ||
    (response.status === 403 &&
      response.headers.get("x-ratelimit-remaining") === "0")
  ) {
    throw new DocumentError(
      "GitHub rate limit reached. Try again in a few minutes.",
      429,
    );
  }
  if (!response.ok) {
    console.error("GitHub API error:", response.status);
    throw new DocumentError(
      "GitHub could not return this repository. Try again later.",
      502,
    );
  }

  const metadata = repoSchema.parse(await response.json());

  // A configured GITHUB_TOKEN could see private repos its owner never meant to expose
  if (metadata.private) {
    throw new DocumentError(
      "Repository not found. Make sure it exists and is public.",
      404,
    );
  }
  if (metadata.size > MAX_REPO_SIZE_KB) {
    throw new DocumentError("This repository is too large to process.", 413);
  }

  return metadata;
}
