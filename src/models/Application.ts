import mongoose, { Schema, Document } from "mongoose";

export interface IApplication extends Document {
  userId: string;
  company: string;
  role: string;
  email: string;
  resumeUsed: string; // resume ID or type ('frontend', etc.)
  status: "applied" | "pending" | "replied" | "interview" | "rejected";
  generatedSubject?: string;
  generatedBody?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema: Schema = new Schema(
  {
    userId: { type: String, required: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    email: { type: String, required: true },
    resumeUsed: { type: String, required: true },
    status: {
      type: String,
      enum: ["applied", "pending", "replied", "interview", "rejected"],
      default: "pending",
    },
    generatedSubject: { type: String },
    generatedBody: { type: String },
  },
  { timestamps: true },
);

export default mongoose.models.Application ||
  mongoose.model<IApplication>("Application", ApplicationSchema);
