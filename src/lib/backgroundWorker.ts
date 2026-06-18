import { waitAndMapResult } from "@/lib/aiClient";
import { downloadAndCacheGlb } from "@/lib/glbCache";
import { updateGeneration } from "@/lib/storage";

export function runBackgroundGeneration(taskId: string, startedAt: number): void {
  (async () => {
    try {
      const result = await waitAndMapResult(taskId, startedAt);
      let modelUrl: string;
      try {
        modelUrl = await downloadAndCacheGlb(result.id, result.modelUrl);
      } catch (dlErr) {
        console.error(`[bg] GLB download failed for ${taskId}, using remote URL:`, dlErr);
        modelUrl = result.modelUrl;
      }
      await updateGeneration(taskId, {
        status: "succeeded",
        modelUrl,
        format: result.format,
        inferenceTimeMs: result.inferenceTimeMs,
      });
      console.log(`[bg] task ${taskId} succeeded -> ${modelUrl}`);
    } catch (err) {
      console.error(`[bg] task ${taskId} failed:`, err);
      try {
        await updateGeneration(taskId, { status: "failed" });
      } catch { /* ignore DB errors during failure handling */ }
    }
  })();
}
