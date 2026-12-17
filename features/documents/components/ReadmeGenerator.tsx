"use client";

import { FolderGit2, Globe, PenLine, Sparkles } from "lucide-react";
import {
  Button,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@/components/ui";
import { useGenerateReadmeForm } from "../hooks/useGenerateReadmeForm";
import ReadmeEditor from "./ReadmeEditor";

export default function ReadmeGenerator() {
  const { form, mode, onSubmit, onModeChange, onReset, result, serverError } =
    useGenerateReadmeForm();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  if (result) {
    return (
      <div className="w-full">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mb-4"
          onClick={onReset}
        >
          ← Generate another
        </Button>
        <ReadmeEditor
          initialContent={result.content}
          initialDocumentId={result.documentId}
          initialError={
            result.saveFailed
              ? "Your README was generated but could not be saved. Copy or download it, or try saving again."
              : null
          }
        />
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="w-full overflow-hidden rounded-2xl border border-[rgba(255,255,255,0.07)] bg-[rgba(14,14,26,0.9)]"
    >
      <fieldset disabled={isSubmitting}>
        <Tabs value={mode} onValueChange={onModeChange}>
          <TabsList aria-label="README source">
            <TabsTrigger value="prompt" color="#a78bfa">
              <PenLine size={14} />
              Prompt
            </TabsTrigger>
            <TabsTrigger value="github" color="#f0f0f0">
              <FolderGit2 size={14} />
              GitHub
            </TabsTrigger>
            <TabsTrigger value="url" color="#22d3ee">
              <Globe size={14} />
              Web URL
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prompt" className="p-5">
            <Textarea
              id="prompt"
              label="Describe your project"
              placeholder="A CLI written in Go that renames photos using their EXIF date…"
              rows={8}
              error={errors.prompt?.message}
              {...register("prompt")}
            />
          </TabsContent>
          <TabsContent value="github" className="p-5">
            <Input
              id="github"
              type="url"
              label="Public repository"
              placeholder="https://github.com/owner/repo"
              error={errors.github?.message}
              {...register("github")}
            />
          </TabsContent>
          <TabsContent value="url" className="p-5">
            <Input
              id="url"
              type="url"
              label="Public page"
              placeholder="https://example.com"
              error={errors.url?.message}
              {...register("url")}
            />
          </TabsContent>
        </Tabs>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-3 px-5 pb-5">
        {serverError ? (
          <p role="alert" className="mr-auto text-xs text-[#f87171]">
            {serverError}
          </p>
        ) : null}
        {isSubmitting ? (
          <p role="status" className="mr-auto text-xs text-[#9198a1]">
            This can take up to a couple of minutes…
          </p>
        ) : null}
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? null : <Sparkles size={14} />}
          {isSubmitting ? "Generating…" : "Generate README"}
        </Button>
      </div>
    </form>
  );
}
