import { NextRequest, NextResponse } from "next/server"
import { saveGeneration } from "@/lib/storage"
import { GenerationItem } from "@/types/generation"
import { startImageTask, waitAndMapResult } from "@/lib/aiClient"
import { downloadAndCacheGlb } from "@/lib/glbCache"

export const maxDuration = 300

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")
    const promptRaw = formData.get("prompt")

    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 })
    }

    const prompt =
      typeof promptRaw === "string" && promptRaw.trim().length > 0
        ? promptRaw.trim()
        : "stylized low poly object, full body, single object, game asset, no background"

    const startedAt = Date.now()
    const taskId = await startImageTask(file, prompt)

    const result = await waitAndMapResult(taskId, startedAt)

    let modelUrl: string
    try {
      modelUrl = await downloadAndCacheGlb(result.id, result.modelUrl)
    } catch {
      modelUrl = result.modelUrl
    }

    const item: GenerationItem = {
      id: taskId,
      prompt,
      modelUrl,
      format: result.format,
      status: "succeeded",
      inferenceTimeMs: result.inferenceTimeMs,
      createdAt: new Date().toISOString(),
      sourceType: "image"
    }

    await saveGeneration(item)
    return NextResponse.json(item)
  } catch (err: unknown) {
    console.error("Generate-from-image API error:", err)
    const message = err instanceof Error ? err.message : "Internal error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}