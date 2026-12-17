import { DocumentError } from "../errors";
import type { TabId } from "../types";
import { parseGitHubRepoUrl } from "../utils/url";
import type { GenerateReadmeInput } from "../validation";
import { extractIntentService, writeReadmeService } from "./ai-service";
import { getGitHubRepoService } from "./github-service";
import { processRemoteRepoPublicService } from "./repomix-service";
import { scrapeWebFromUrlService } from "./scraper-service";

const MAX_CONTEXT_LENGTH = 400_000;

async function getGitHubContext(url: string): Promise<string> {
  const ref = parseGitHubRepoUrl(url);
  if (!ref) throw new DocumentError("Enter a valid GitHub repository URL.");

  const metadata = await getGitHubRepoService(ref);

  try {
    const source = await processRemoteRepoPublicService(metadata.html_url);
    return `REPOSITORY METADATA\n${JSON.stringify(metadata, null, 2)}\n\nREPOSITORY CONTENT\n${source}`;
  } catch (error) {
    console.error("Repomix error:", error);
    throw new DocumentError(
      "The repository could not be read. Try again later.",
      502,
    );
  }
}

/** Each mode only has to turn its input into text; the AI pipeline is shared. */
const CONTEXT_SOURCES: Record<TabId, (input: string) => Promise<string>> = {
  prompt: (input) => Promise.resolve(input),
  github: getGitHubContext,
  url: scrapeWebFromUrlService,
};

export async function generateReadmeService(
  input: GenerateReadmeInput,
): Promise<string> {
  const context = await CONTEXT_SOURCES[input.mode](input[input.mode]);
  const { intent, model } = await extractIntentService(
    context.slice(0, MAX_CONTEXT_LENGTH),
  );

  return writeReadmeService(intent, model);
}
