"use client";

import { useEffect, useState } from "react";
import { getDocumentByIdService } from "../services/documents-service";
import type { DocumentModel } from "../types";
import ReadmeEditor from "./ReadmeEditor";

export default function DocumentLoader({ documentId }: { documentId: string }) {
  const [document, setDocument] = useState<DocumentModel | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDocumentByIdService(documentId).then(
      (data) => {
        if (data) setDocument(data);
        else setError("Document not found.");
      },
      () => {
        setError("The document could not be loaded.");
      },
    );
  }, [documentId]);

  if (error) {
    return (
      <p role="alert" className="text-sm text-[#f87171]">
        {error}
      </p>
    );
  }
  if (!document) {
    return (
      <p role="status" className="text-sm text-[#6b6b6b]">
        Loading document…
      </p>
    );
  }

  return (
    <ReadmeEditor
      initialContent={document.content}
      initialDocumentId={document.id}
    />
  );
}
