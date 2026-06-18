export type GenerationStatus = "pending" | "succeeded" | "failed";
export type GenerationSourceType = "text" | "image";

export interface GenerationItem {
  id: string;
  prompt: string;
  modelUrl: string | null;
  format: string | null;
  status: GenerationStatus;
  inferenceTimeMs: number | null;
  createdAt: string;
  sourceType: GenerationSourceType;
  sourceImageUrl?: string | null;
}