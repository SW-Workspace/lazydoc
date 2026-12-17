"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { requestReadmeService } from "../services/readme-request-service";
import { saveReadmeService } from "../services/save-readme-service";
import { generateReadmeSchema, type GenerateReadmeInput } from "../validation";

interface GeneratedReadme {
  content: string;
  documentId: string | null;
  saveFailed: boolean;
}

export function useGenerateReadmeForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedReadme | null>(null);

  const form = useForm<GenerateReadmeInput>({
    resolver: zodResolver(generateReadmeSchema),
    defaultValues: { mode: "prompt", prompt: "", github: "", url: "" },
  });
  const mode = useWatch({ control: form.control, name: "mode" });

  async function onSubmit(data: GenerateReadmeInput) {
    setServerError(null);

    let content: string;
    try {
      content = await requestReadmeService(data);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong",
      );
      return;
    }

    // A failed save must never discard a README that was already generated
    try {
      const documentId = await saveReadmeService(content);
      setResult({ content, documentId, saveFailed: false });
    } catch {
      setResult({ content, documentId: null, saveFailed: true });
    }
  }

  function onModeChange(next: GenerateReadmeInput["mode"]) {
    setServerError(null);
    form.clearErrors();
    form.setValue("mode", next);
  }

  function onReset() {
    setResult(null);
  }

  return { form, mode, onSubmit, onModeChange, onReset, result, serverError };
}
