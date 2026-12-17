import DocumentList from "@/features/documents/components/DocumentList";

export default function DocumentsPage() {
  return (
    <div className="min-h-screen px-8 py-10 max-w-[1100px] mx-auto">
      <div className="mb-10">
        <h1
          className="font-bold text-[#f0f0f0] mb-1"
          style={{ fontSize: "1.5rem", letterSpacing: "-0.03em" }}
        >
          Documents
        </h1>
        <p className="text-sm text-[#4a4a4a]">
          All your generated README files.
        </p>
      </div>

      <DocumentList />
    </div>
  );
}
