export type Ai3dStatus = "succeeded" | "failed";
export interface Ai3dResult {
  id: string;
  status: Ai3dStatus;
  modelUrl: string;
  format: string;
  inferenceTimeMs: number;
}
interface Generate3dInput {
  prompt: string;
  seed?: number;
}
interface MeshyTask {
  id: string;
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELLED";
  model_urls?: { glb?: string };
  started_at?: number;
  finished_at?: number;
}
const API_URL = process.env.AI3D_API_URL ?? "";
const IMAGE_API_URL = process.env.AI3D_IMAGE_API_URL ?? "";
const API_KEY = process.env.AI3D_API_KEY ?? "";

function ensureConfigured() {
  if (!API_URL || !API_KEY) throw new Error("AI3D provider is not configured");
}

async function requestTask(url: string, body: object): Promise<string> {
  ensureConfigured();
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Meshy preview error ${response.status}: ${text}`);
  }
  const data = (await response.json()) as { result?: string };
  if (!data.result) throw new Error("Meshy preview response missing task id");
  return data.result;
}

async function fetchTask(taskId: string): Promise<MeshyTask> {
  let response = await fetch(`${API_URL}/${taskId}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  if (!response.ok && IMAGE_API_URL && IMAGE_API_URL !== API_URL) {
    response = await fetch(`${IMAGE_API_URL}/${taskId}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Meshy task fetch error ${response.status}: ${text}`);
  }
  return response.json();
}

export async function waitAndMapResult(taskId: string, startedAt: number): Promise<Ai3dResult> {
  for (let i = 0; i < 200; i++) {
    const task = await fetchTask(taskId);
    console.log(`[meshy] poll ${i + 1}/120 task=${taskId} status=${task.status}`);
    if (task.status === "SUCCEEDED") {
      const glbUrl = task.model_urls?.glb;
      if (!glbUrl) throw new Error("Meshy task has no GLB model URL");
      return {
        id: task.id,
        status: "succeeded",
        modelUrl: glbUrl,
        format: "glb",
        inferenceTimeMs:
          typeof task.started_at === "number" && typeof task.finished_at === "number"
            ? task.finished_at - task.started_at
            : Date.now() - startedAt,
      };
    }
    if (["FAILED", "CANCELLED"].includes(task.status)) {
      throw new Error(`Meshy task failed with status ${task.status}`);
    }
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  throw new Error("Meshy task polling timeout");
}

export async function startTextTask({
  prompt,
  seed,
}: Generate3dInput): Promise<string> {
  return requestTask(API_URL, {
    mode: "preview",
    prompt,
    art_style: "realistic",
    should_remesh: true,
    seed: seed ?? Math.floor(Math.random() * 1_000_000),
  });
}

export async function startImageTask(file: Blob, prompt: string): Promise<string> {
  const imageUrl = IMAGE_API_URL || API_URL;
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  return requestTask(imageUrl, {
    image_url: `data:image/png;base64,${base64}`,
  });
}
