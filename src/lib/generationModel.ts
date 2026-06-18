import mongoose, { Schema, Model } from "mongoose";
import { GenerationItem } from "@/types/generation";

type GenerationDocument = GenerationItem & {
  _id: mongoose.Types.ObjectId;
};

type GenerationModelType = Model<GenerationDocument>;

const GenerationSchema = new Schema<GenerationDocument>(
  {
    id: { type: String, required: true, unique: true },
    prompt: { type: String, required: true },
    modelUrl: { type: String, default: null },
    format: { type: String, default: null },
    status: { type: String, required: true },
    inferenceTimeMs: { type: Number, default: null },
    createdAt: { type: String, required: true },
    sourceType: { type: String, required: true },
    sourceImageUrl: { type: String, default: null },
  },
  {
    collection: "generations",
  }
);

const GenerationModel =
  (mongoose.models.Generation as GenerationModelType) ||
  mongoose.model<GenerationDocument, GenerationModelType>(
    "Generation",
    GenerationSchema
  );

export default GenerationModel;
