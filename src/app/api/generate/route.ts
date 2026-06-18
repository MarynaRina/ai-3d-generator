import { NextRequest, NextResponse } from "next/server";
import { startTextTask, waitAndMapResult } from "@/lib/aiClient";
import { saveGeneration } from "@/lib/storage";
import { downloadAndCacheGlb } from "@/lib/glbCache";
import { GenerationItem } from "@/types/generation";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const startedAt = Date.now();
    const taskId = await startTextTask({ prompt });

    const result = await waitAndMapResult(taskId, startedAt);

    let modelUrl: string;
    try {
      modelUrl = await downloadAndCacheGlb(result.id, result.modelUrl);
    } catch {
      modelUrl = result.modelUrl;
    }

    const item: GenerationItem = {
      id: taskId,
      prompt,
      modelUrl,
      format: result.format,
      status: "succeeded",
      inferenceTimeMs: result.inferenceTimeMs,
      createdAt: new Date().toISOString(),
      sourceType: "text",
    };

    await saveGeneration(item);
    return NextResponse.json(item);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}