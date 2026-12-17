import { getSessionService } from "@/features/auth/services/auth-services";
import {
  createDocummentService,
  updateDocumentByIdService,
} from "./documents-service";

/** Creates the document, or updates it when it already exists. Returns its id. */
export async function saveReadmeService(
  content: string,
  documentId?: string | null,
): Promise<string> {
  if (documentId) {
    await updateDocumentByIdService({ content }, documentId);
    return documentId;
  }

  const session = await getSessionService();
  if (!session) throw new Error("Your session has expired. Log in again.");

  const document = await createDocummentService({
    account_id: session.user.id,
    content,
    deleted: false,
  });
  if (!document) throw new Error("The document could not be saved.");

  return document.id;
}
