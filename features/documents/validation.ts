import { z } from "zod";
import { parseGitHubRepoUrl, parseHttpUrl } from "./utils/url";

export const PROMPT_MAX_LENGTH = 20_000;

export const generateReadmeSchema = z
  .object({
    mode: z.enum(["prompt", "github", "url"]),
    prompt: z.string().trim().max(PROMPT_MAX_LENGTH, "Description is too long"),
    github: z.string().trim().max(2048, "URL is too long"),
    url: z.string().trim().max(2048, "URL is too long"),
  })
  // Only the active mode is required; the others may hold unfinished drafts
  .superRefine((data, ctx) => {
    if (data.mode === "prompt" && data.prompt.length < 20) {
      ctx.addIssue({
        code: "custom",
        path: ["prompt"],
        message: "Describe your project in at least 20 characters",
      });
    }
    if (data.mode === "github" && !parseGitHubRepoUrl(data.github)) {
      ctx.addIssue({
        code: "custom",
        path: ["github"],
        message: "Enter a valid URL like https://github.com/owner/repo",
      });
    }
    if (data.mode === "url" && !parseHttpUrl(data.url)) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Enter a valid http(s) URL",
      });
    }
  });

/** Output of the first AI call and input of the second one. */
export const readmeIntentSchema = z.object({
  name: z.string().describe("Project name"),
  tagline: z.string().describe("One-sentence summary of the project"),
  description: z.string().describe("What the project does, for whom, and why"),
  features: z
    .array(z.string())
    .describe("Concrete features supported by the context"),
  architecture: z
    .string()
    .describe("How the project is organised. Empty string if unknown"),
  techStack: z
    .array(z.string())
    .describe("Languages, frameworks and main dependencies"),
  installation: z
    .array(z.string())
    .describe("Ordered installation steps or commands. Empty if unknown"),
  usage: z
    .array(z.string())
    .describe("Usage steps, commands or examples. Empty if unknown"),
  configuration: z
    .array(z.string())
    .describe("Environment variables or settings. Empty if unknown"),
  license: z.string().describe("License name. Empty string if unknown"),
  sections: z
    .array(z.string())
    .describe("Ordered README section titles worth including"),
});

export type GenerateReadmeInput = z.infer<typeof generateReadmeSchema>;
export type ReadmeIntent = z.infer<typeof readmeIntentSchema>;
