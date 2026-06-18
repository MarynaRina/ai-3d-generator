"use client";

import { GenerationItem } from "@/types/generation";

interface Props {
  items: GenerationItem[];
  onSelect: (item: GenerationItem) => void;
}

export default function HistoryList({ items, onSelect }: Props) {
  if (!items.length) return null;

  return (
    <div className="border-t border-slate-800 pt-6">
      <h2 className="text-lg font-semibold mb-4">Historia</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className="text-left bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2 text-xs hover:border-indigo-500 transition-colors"
          >
            <p className="text-slate-200 line-clamp-2">{item.prompt}</p>
            <p className="text-slate-500 font-mono text-[10px]">
              {new Date(item.createdAt).toLocaleString()}
            </p>
            <p className="text-slate-400">
              Status: <span className="font-mono">{item.status}</span>
            </p>
            <p className="text-slate-500">
              Źródło:{" "}
              <span className="font-mono uppercase">{item.sourceType}</span>
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
