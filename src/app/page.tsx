"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GenerationItem } from "@/types/generation";
import PromptForm from "@/components/PromptForm";
import CurrentGeneration from "@/components/CurrentGeneration";
import HistoryList from "@/components/HistoryList";
import ImageTo3DForm from "@/components/ImageTo3DForm";

type Mode = "text" | "image";

export default function HomePage() {
  const [current, setCurrent] = useState<GenerationItem | null>(null);
  const [history, setHistory] = useState<GenerationItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("text");
  const [generatingItem, setGeneratingItem] = useState<GenerationItem | null>(null);
  const generatingIdRef = useRef<string | null>(null);

  const loadHistory = useCallback(async () => {
    const res = await fetch("/api/generations", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as GenerationItem[];
    setHistory(data);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleStartGeneration = useCallback((item: GenerationItem) => {
    generatingIdRef.current = item.id;
    setGeneratingItem(item);
    setCurrent(item);
    setError(null);
  }, []);

  const handleGenerationComplete = useCallback((item: GenerationItem | null) => {
    setCurrent(prev => {
      if (prev && (prev.id === generatingIdRef.current || prev.id.startsWith("temp-"))) {
        return item;
      }
      return prev;
    });
    generatingIdRef.current = null;
    setGeneratingItem(null);
    loadHistory();
  }, [loadHistory]);

  const stats = useMemo(() => {
    if (!history.length) {
      return {
        total: 0,
        lastPrompt: "-",
        lastTime: "-",
      };
    }

    const last = history[0];
    return {
      total: history.length,
      lastPrompt: last.prompt,
      lastTime: new Date(last.createdAt).toLocaleString(),
    };
  }, [history]);

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="w-full max-w-6xl px-6 py-8 space-y-8">
        <header className="space-y-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
              Twórz modele 3D z AI
            </h1>
            <p className="mt-2 text-sm md:text-base text-slate-400 max-w-2xl">
              Generuj i podglądaj modele 3D bezpośrednio w przeglądarce.
              Podpowiedzi tekstowe i obrazy referencyjne są przetwarzane przez
              zewnętrzny serwis AI 3D i przechowywane wraz z wynikami w bazie danych.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
              <span className="block text-xs text-slate-500 mb-1">Łącznie generacji</span>
              <span className="text-xl font-semibold">{stats.total}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
              <span className="block text-xs text-slate-500 mb-1">Ostatni prompt</span>
              <span className="block text-sm text-slate-200 line-clamp-1">
                {stats.lastPrompt}
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
              <span className="block text-xs text-slate-500 mb-1">Ostatnia generacja</span>
              <span className="block text-sm text-slate-200">{stats.lastTime}</span>
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-4 space-y-4">
              <div className="inline-flex rounded-full bg-slate-800 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode("text");
                    setError(null);
                  }}
                  className={`px-3 py-1 rounded-full transition-colors ${
                    mode === "text"
                      ? "bg-indigo-500 text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Tekst do 3D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("image");
                    setError(null);
                  }}
                  className={`px-3 py-1 rounded-full transition-colors ${
                    mode === "image"
                      ? "bg-indigo-500 text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Obraz do 3D
                </button>
              </div>

              {mode === "text" ? (
                <PromptForm
                  onStartGeneration={handleStartGeneration}
                  onGenerationComplete={handleGenerationComplete}
                  onSetError={setError}
                />
              ) : (
                <ImageTo3DForm
                  onStartGeneration={handleStartGeneration}
                  onGenerationComplete={handleGenerationComplete}
                  onSetError={setError}
                />
              )}

              {error && (
                <div className="mt-2 text-sm text-red-400">{error}</div>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-4">
              {generatingItem && current?.id !== generatingItem.id && (
                <button
                  type="button"
                  onClick={() => setCurrent(generatingItem)}
                  className="w-full mb-3 flex items-center gap-2 px-3 py-2 bg-indigo-500/20 border border-indigo-500/40 rounded-xl text-sm text-indigo-300 hover:bg-indigo-500/30 transition-colors"
                >
                  <svg className="h-4 w-4 animate-spin shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Trwa generowanie — kliknij, aby wrócić do podglądu
                </button>
              )}
              <CurrentGeneration item={current ?? history.find(h => h.status === "succeeded") ?? null} />
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-4">
              <h2 className="text-base font-semibold mb-2">Jak to działa</h2>
              <ol className="list-decimal list-inside space-y-1 text-sm text-slate-300">
                <li>Wybierz generację opartą na tekście lub obrazie.</li>
                <li>W trybie tekstowym wpisz krótki opis obiektu.</li>
                <li>
                  W trybie obrazu prześlij zdjęcie referencyjne obiektu.
                </li>
                <li>
                  Backend wysyła zapytanie do zewnętrznego serwisu AI 3D.
                </li>
                <li>Wygenerowany model i metadane są przechowywane w MongoDB.</li>
                <li>Możesz przeglądać model w zintegrowanej przeglądarce 3D.</li>
              </ol>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-4">
              <h2 className="text-base font-semibold mb-2">Wskazówki dotyczące promptów</h2>
              <ul className="space-y-1 text-sm text-slate-300">
                <li>Określ styl: low-poly, realistyczny, stylizowany.</li>
                <li>Wspomnij materiały i kolory: drewno, metal, szkło.</li>
                <li>Opisz kształt i proporcje: mały, wysoki, szeroka podstawa.</li>
                <li>
                  Dodaj kontekst: latająca wyspa, laboratorium sci-fi, średniowieczne miasto.
                </li>
              </ul>
            </div>
          </aside>
        </section>

        <section>
          <HistoryList items={history} onSelect={(item) => setCurrent(item)} />
        </section>
      </div>
    </main>
  );
}
