export interface GitHubRepoRef {
  owner: string;
  repo: string;
}

export function parseHttpUrl(value: string): URL | null {
  if (!URL.canParse(value)) return null;

  const url = new URL(value);
  const isHttp = url.protocol === "http:" || url.protocol === "https:";

  return isHttp && !url.username && !url.password ? url : null;
}

export function parseGitHubRepoUrl(value: string): GitHubRepoRef | null {
  const url = parseHttpUrl(value);
  if (!url || !["github.com", "www.github.com"].includes(url.hostname))
    return null;

  const [owner = "", rawRepo = ""] = url.pathname.split("/").filter(Boolean);
  const repo = rawRepo.replace(/\.git$/, "");

  if (!/^[a-z\d][a-z\d-]*$/i.test(owner)) return null;
  if (!/^[\w.-]+$/.test(repo) || /^\.+$/.test(repo)) return null;

  return { owner, repo };
}
