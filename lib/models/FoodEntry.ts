import mongoose, { Schema, Document } from "mongoose";

export interface IFoodEntry extends Document {
  userId: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  date: string;
  createdAt: Date;
}

const FoodEntrySchema = new Schema<IFoodEntry>({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  calories: { type: Number, required: true },
  carbs: { type: Number, required: true },
  protein: { type: Number, required: true },
  fat: { type: Number, required: true },
  date: { type: String, required: true, index: true },
  createdAt: { type: Date, default: Date.now },
});

FoodEntrySchema.index({ userId: 1, date: -1 });

export default mongoose.models.FoodEntry ||
  mongoose.model<IFoodEntry>("FoodEntry", FoodEntrySchema);
