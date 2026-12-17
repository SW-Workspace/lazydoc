import { randomUUID } from "node:crypto";
import { readFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { runCli } from "repomix";

/** Packs the file tree and compressed source of a public repo into one text. */
export async function processRemoteRepoPublicService(
  repoUrl: string,
): Promise<string> {
  const outputFile = path.join(tmpdir(), `lazydoc-${randomUUID()}.xml`);

  try {
    await runCli(["."], process.cwd(), {
      remote: repoUrl,
      output: outputFile,
      compress: true,
      quiet: true,
    });

    return await readFile(outputFile, "utf-8");
  } finally {
    await unlink(outputFile).catch(() => undefined);
  }
}
