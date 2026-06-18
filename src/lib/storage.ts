import { GenerationItem } from "@/types/generation";
import dbConnect from "@/lib/db";
import GenerationModel from "@/lib/generationModel";

export async function saveGeneration(item: GenerationItem) {
  await dbConnect();

  await GenerationModel.findOneAndUpdate(
    { id: item.id },
    { $set: item },
    { upsert: true, new: true }
  );
}

export async function updateGeneration(id: string, updates: Partial<GenerationItem>) {
  await dbConnect();
  await GenerationModel.findOneAndUpdate({ id }, { $set: updates });
}

export async function getGenerationById(id: string): Promise<GenerationItem | null> {
  await dbConnect();
  const doc = await GenerationModel.findOne({ id }).lean();
  if (!doc) return null;
  return {
    id: doc.id,
    prompt: doc.prompt,
    modelUrl: doc.modelUrl ?? null,
    format: doc.format ?? null,
    status: doc.status as any,
    inferenceTimeMs: doc.inferenceTimeMs ?? null,
    createdAt: doc.createdAt,
    sourceType: doc.sourceType as any,
    sourceImageUrl: (doc as any).sourceImageUrl ?? null,
  };
}

export async function getGenerations(): Promise<GenerationItem[]> {
  await dbConnect();

  const docs = await GenerationModel.find({ status: { $ne: "pending" } })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return docs.map((doc) => ({
    id: doc.id,
    prompt: doc.prompt,
    modelUrl: doc.modelUrl ?? null,
    format: doc.format ?? null,
    status: doc.status as any,
    inferenceTimeMs: doc.inferenceTimeMs ?? null,
    createdAt: doc.createdAt,
    sourceType: doc.sourceType as any,
    sourceImageUrl: (doc as any).sourceImageUrl ?? null,
  }));
}
