import mongoose, { Schema, Document } from "mongoose";

export interface IResume extends Document {
  userId: string;
  name: string;
  type: string; // 'frontend', 'backend', 'fullstack', 'mobile', 'general'
  skills: string[];
  parsedText: string;
  fileUrl?: string;
  fileData?: string; // base64 representation of PDF
  createdAt: Date;
}

const ResumeSchema: Schema = new Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, required: true, default: "general" },
  skills: { type: [String], default: [] },
  parsedText: { type: String, required: true },
  fileUrl: { type: String },
  fileData: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Resume || mongoose.model<IResume>("Resume", ResumeSchema);
