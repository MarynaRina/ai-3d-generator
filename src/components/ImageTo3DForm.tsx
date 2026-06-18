"use client";

import { useEffect, useState } from "react";
import { GenerationItem } from "@/types/generation";

interface Props {
  onStartGeneration: (item: GenerationItem) => void;
  onGenerationComplete: (item: GenerationItem | null) => void;
  onSetError: (message: string | null) => void;
}

export default function ImageTo3DForm({
  onStartGeneration,
  onGenerationComplete,
  onSetError,
}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) return setPreviewUrl(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFile(e.target.files?.[0] ?? null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSetError(null);
    if (!file) return onSetError("Plik obrazu jest wymagany");

    setLoading(true);

    const pendingItem: GenerationItem = {
      id: `temp-${Date.now()}`,
      prompt: prompt || file.name,
      modelUrl: null,
      format: null,
      status: "pending",
      inferenceTimeMs: null,
      createdAt: new Date().toISOString(),
      sourceType: "image",
    };

    onStartGeneration(pendingItem);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (prompt.trim()) formData.append("prompt", prompt.trim());

      const res = await fetch("/api/generate-from-image", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        onGenerationComplete(null);
        return onSetError(data.error ?? "Generacja z obrazu nie powiodła się");
      }

      const item = data as GenerationItem;
      onGenerationComplete(item);
      setPrompt("");
    } catch {
      onSetError("Błąd sieci");
      onGenerationComplete(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 md:flex-row">
        <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 px-4 py-6 transition-colors hover:border-indigo-500">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {previewUrl ? (
            <div className="flex w-full flex-col items-center">
              <img
                src={previewUrl}
                alt="Selected"
                className="mb-2 max-h-40 rounded-lg object-contain"
              />
              <span className="text-xs text-slate-400">
                Kliknij, aby wybrać inny obraz
              </span>
            </div>
          ) : (
            <div className="text-center text-sm text-slate-400">
              <p className="mb-1 font-medium">
                Kliknij, aby załadować obraz referencyjny
              </p>
              <p>PNG, JPG lub JPEG</p>
            </div>
          )}
        </label>

        <div className="flex flex-1 flex-col gap-3">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Opcjonalny opis tekstowy, np. 'stylizowana wersja low-poly tego obiektu'"
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={loading || !file}
            className="self-start rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-50"
          >
            {loading ? "Generowanie z obrazu..." : "Generuj z obrazu"}
          </button>
        </div>
      </div>
    </form>
  );
}