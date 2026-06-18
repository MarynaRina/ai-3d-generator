"use client";

import { useState } from "react";
import { GenerationItem } from "@/types/generation";

interface Props {
  onStartGeneration: (item: GenerationItem) => void;
  onGenerationComplete: (item: GenerationItem | null) => void;
  onSetError: (message: string | null) => void;
}

export default function PromptForm({
  onStartGeneration,
  onGenerationComplete,
  onSetError,
}: Props) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSetError(null);
    setLoading(true);

    const pendingItem: GenerationItem = {
      id: `temp-${Date.now()}`,
      prompt,
      modelUrl: null,
      format: null,
      status: "pending",
      inferenceTimeMs: null,
      createdAt: new Date().toISOString(),
      sourceType: "text",
    };

    onStartGeneration(pendingItem);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        onSetError(data.error ?? "Generacja nie powiodła się");
        onGenerationComplete(null);
        return;
      }

      const item = (await res.json()) as GenerationItem;
      onGenerationComplete(item);
      setPrompt("");
    } catch (err) {
      onSetError(err instanceof Error ? err.message : "Błąd sieci");
      onGenerationComplete(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-3xl">
      <input
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Wpisz opis obiektu 3D, np. 'niskopoligonowe drzewo na latającej wyspie'"
        className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <button
        type="submit"
        disabled={loading || !prompt.trim()}
        className="self-start px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-md text-sm font-medium disabled:opacity-50"
      >
        {loading ? "Generowanie..." : "Generuj"}
      </button>
    </form>
  );
}
