import { NextResponse } from "next/server";
import { getUserByTokenService } from "@/features/auth/services/auth-services";
import { DocumentError } from "@/features/documents/errors";
import { generateReadmeService } from "@/features/documents/services/generate-readme-service";
import { generateReadmeSchema } from "@/features/documents/validation";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const token = /^Bearer (.+)$/.exec(
      request.headers.get("authorization") ?? "",
    )?.[1];
    const user = token ? await getUserByTokenService(token) : null;

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      );
    }

    const input = generateReadmeSchema.safeParse(
      await request.json().catch(() => null),
    );

    if (!input.success) {
      return NextResponse.json(
        { error: input.error.issues[0].message },
        { status: 400 },
      );
    }

    const readme = await generateReadmeService(input.data);
    return NextResponse.json({ readme });
  } catch (error: unknown) {
    if (error instanceof DocumentError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Error generating README:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
