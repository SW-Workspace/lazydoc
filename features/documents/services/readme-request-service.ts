import { z } from "zod";
import { getSessionService } from "@/features/auth/services/auth-services";
import type { GenerateReadmeInput } from "../validation";

const responseSchema = z.object({
  readme: z.string().optional(),
  error: z.string().optional(),
});

/** Browser-side call to the generation endpoint. */
export async function requestReadmeService(
  input: GenerateReadmeInput,
): Promise<string> {
  const session = await getSessionService();
  if (!session) throw new Error("Your session has expired. Log in again.");

  const response = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(input),
  });

  // A proxy or timeout may answer with something that is not our JSON
  const body = responseSchema.safeParse(
    await response.json().catch(() => null),
  ).data;

  if (!response.ok || !body?.readme) {
    throw new Error(
      body?.error ?? "The README could not be generated. Try again.",
    );
  }

  return body.readme;
}
