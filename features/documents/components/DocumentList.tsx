"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDate } from "@/core/utils/utils";
import { getSessionService } from "@/features/auth/services/auth-services";
import { getDocummentByAccountIdService } from "../services/documents-service";
import type { DocumentModel } from "../types";
import { getContentPreview, getDocumentTitle } from "../utils/utils";

async function loadDocuments(): Promise<DocumentModel[]> {
  const session = await getSessionService();
  if (!session) return [];
  return (await getDocummentByAccountIdService(session.user.id)) ?? [];
}

export default function DocumentList() {
  const [documents, setDocuments] = useState<DocumentModel[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadDocuments().then(setDocuments, () => {
      setFailed(true);
    });
  }, []);

  if (failed) {
    return (
      <p role="alert" className="text-sm text-[#f87171]">
        Your documents could not be loaded.
      </p>
    );
  }
  if (!documents) {
    return (
      <p role="status" className="text-sm text-[#6b6b6b]">
        Loading documents…
      </p>
    );
  }
  if (documents.length === 0) {
    return (
      <p className="text-sm text-[#6b6b6b]">
        You have no documents yet.{" "}
        <Link href="/generate" className="text-[#9f5fff] hover:text-[#b87fff]">
          Generate your first README
        </Link>
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {documents.map((doc) => (
        <li key={doc.id}>
          <Link
            href={`/document?id=${encodeURIComponent(doc.id)}`}
            className="flex h-full flex-col rounded-xl border border-[rgba(255,255,255,0.06)] bg-[rgba(14,14,26,0.9)] p-4 transition-colors duration-200 hover:border-[rgba(124,58,237,0.35)]"
          >
            <span className="truncate text-[13px] font-semibold text-[#e0e0e0]">
              {getDocumentTitle(doc, [])}
            </span>
            <span className="mt-0.5 text-[11px] text-[#6b6b6b]">
              {formatDate(doc.created_at ?? "")}
            </span>
            <span className="mt-3 line-clamp-3 text-[12px] leading-relaxed text-[#6b6b6b]">
              {getContentPreview(doc.content)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
