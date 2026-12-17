"use client";

import { useState } from "react";
import { Copy, Download, Save } from "lucide-react";
import { Button } from "@/components/ui";
import { saveReadmeService } from "../services/save-readme-service";
import EditorWrapper from "./EditorWrapper";

interface Props {
  initialContent?: string;
  initialDocumentId?: string | null;
  initialError?: string | null;
}

export default function ReadmeEditor({
  initialContent = "",
  initialDocumentId = null,
  initialError = null,
}: Props) {
  const [content, setContent] = useState(initialContent);
  const [documentId, setDocumentId] = useState(initialDocumentId);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(initialError);

  const isEmpty = !content.trim();

  function notify(text: string) {
    setError(null);
    setMessage(text);
  }

  async function handleSave() {
    setSaving(true);
    try {
      setDocumentId(await saveReadmeService(content, documentId));
      notify("Saved");
    } catch (err) {
      setMessage(null);
      setError(
        err instanceof Error ? err.message : "The document could not be saved.",
      );
    }
    setSaving(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      notify("Copied to clipboard");
    } catch {
      setMessage(null);
      setError("Your browser blocked access to the clipboard.");
    }
  }

  function handleDownload() {
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/markdown" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "README.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
        <p role="status" className="mr-auto text-xs text-[#34d399]">
          {message}
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isEmpty}
          onClick={() => void handleCopy()}
        >
          <Copy size={13} />
          Copy
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isEmpty}
          onClick={handleDownload}
        >
          <Download size={13} />
          Download
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={isEmpty}
          loading={saving}
          onClick={() => void handleSave()}
        >
          <Save size={13} />
          Save
        </Button>
      </div>

      {error ? (
        <p role="alert" className="mb-3 text-xs text-[#f87171]">
          {error}
        </p>
      ) : null}

      <EditorWrapper
        initialContent={initialContent}
        namespace="readme"
        placeholder="# My project"
        onChange={(next) => {
          setContent(next);
          setMessage(null);
        }}
      />
    </div>
  );
}
