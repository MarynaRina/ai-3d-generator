"use client";

import { useState } from "react";
import Viewer3D from "@/components/Viewer3D";
import { GenerationItem } from "@/types/generation";

interface Props {
  item: GenerationItem | null;
}

export default function CurrentGeneration({ item }: Props) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);

  if (!item) {
    return (
      <div className="h-40 flex items-center justify-center text-sm text-slate-500">
        Nie wybrano jeszcze żadnej generacji. Utwórz nową lub wybierz z historii.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">
          Aktualny model
        </p>
        <p className="text-sm text-slate-200">
          Prompt: <span className="font-medium">{item.prompt}</span>
        </p>
        {item.status === "pending" ? (
          <div className="mt-3 flex items-center gap-3 text-sm text-indigo-400">
            <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Trwa generowanie modelu 3D…
          </div>
        ) : item.status === "failed" ? (
          <p className="mt-3 text-sm text-red-400">Generacja nie powiodła się.</p>
        ) : (
          <>
            <p className="text-sm text-slate-400">
              Format modelu: <span className="font-mono">{item.format}</span>
            </p>
            <p className="text-sm text-slate-400">
              Czas wnioskowania:{" "}
              <span className="font-mono">{item.inferenceTimeMs} ms</span>
            </p>
          </>
        )}
        <p className="text-xs text-slate-500 mt-1">
          Źródło: <span className="font-mono uppercase">{item.sourceType}</span>
        </p>
      </div>

      {item.modelUrl && item.status === "succeeded" && (
        <>
          <div className="mt-2 h-80 rounded-lg overflow-hidden bg-black/40 border border-slate-800">
            <Viewer3D
              url={item.modelUrl}
              autoRotate={autoRotate}
              wireframe={wireframe}
            />
          </div>

          <div className="flex flex-wrap gap-3 text-xs items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                className={`px-3 py-1.5 rounded-full border text-xs ${
                  autoRotate
                    ? "bg-indigo-500 border-indigo-500 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-200"
                }`}
              >
                {autoRotate ? "Auto-rotacja: wł." : "Auto-rotacja: wył."}
              </button>

              <button
                type="button"
                onClick={() => setWireframe((prev) => !prev)}
                className={`px-3 py-1.5 rounded-full border text-xs ${
                  wireframe
                    ? "bg-indigo-500 border-indigo-500 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-200"
                }`}
              >
                {wireframe ? "Siatka: wł." : "Siatka: wył."}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={item.modelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center px-3 py-1.5 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100"
              >
                Otwórz GLB w nowej karcie
              </a>
              <a
                href={item.modelUrl}
                download
                className="inline-flex items-center px-3 py-1.5 rounded-md bg-indigo-500 hover:bg-indigo-600 text-white"
              >
                Pobierz .glb
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
