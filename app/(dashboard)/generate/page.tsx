import ReadmeGenerator from "@/features/documents/components/ReadmeGenerator";

export default function GeneratePage() {
  return (
    <div className="min-h-screen px-8 py-10 max-w-[860px] mx-auto">
      <div className="mb-8">
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-[#f0f0f0]">
          Generate README
        </h1>
        <p className="text-sm text-[#6b6b6b]">
          Start from a description, a GitHub repository or any public page.
        </p>
      </div>

      <ReadmeGenerator />
    </div>
  );
}
