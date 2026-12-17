import { supabaseClient } from "@/core/config/supabase";
import { handleSupabaseQuery } from "@/core/lib/supabase-handler";
import type { DocumentModel } from "../types";

type NewDocument = Pick<DocumentModel, "account_id" | "content"> &
  Partial<DocumentModel>;

export function createDocummentService(
  document_data: NewDocument,
): Promise<DocumentModel | null> {
  return handleSupabaseQuery<DocumentModel>(
    async () =>
      await supabaseClient
        .from("documents_generated")
        .insert(document_data)
        .select("*")
        .single(),
  );
}

export function getDocummentByAccountIdService(
  account_id: string,
): Promise<DocumentModel[] | null> {
  return handleSupabaseQuery<DocumentModel[]>(
    async () =>
      await supabaseClient
        .from("documents_generated")
        .select("*")
        .eq("account_id", account_id)
        .eq("deleted", false)
        .order("created_at", { ascending: false }),
  );
}

export function getDocumentByIdService(
  document_id: string,
): Promise<DocumentModel | null> {
  return handleSupabaseQuery<DocumentModel>(
    async () =>
      await supabaseClient
        .from("documents_generated")
        .select("*")
        .eq("id", document_id)
        .eq("deleted", false)
        .maybeSingle(),
  );
}

export function updateDocumentByIdService(
  document_data: Partial<DocumentModel>,
  document_id: string,
): Promise<DocumentModel | null> {
  return handleSupabaseQuery<DocumentModel>(
    async () =>
      await supabaseClient
        .from("documents_generated")
        .update(document_data)
        .eq("id", document_id)
        .select("*")
        .single(),
  );
}

export function markDeletedDocumentByIdService(
  document_id: string,
): Promise<DocumentModel[] | null> {
  return handleSupabaseQuery(
    async () =>
      await supabaseClient
        .from("documents_generated")
        .update({ deleted: true })
        .eq("id", document_id),
  );
}
