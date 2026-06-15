"use client";

import { Trash2 } from "lucide-react";

interface FoodEntryItem {
  _id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  createdAt: string;
}

interface FoodEntryListProps {
  entries: FoodEntryItem[];
  onDelete: (id: string) => void;
}

export default function FoodEntryList({
  entries,
  onDelete,
}: FoodEntryListProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400 text-sm">No entries for this day</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <div
          key={entry._id}
          className="flex items-center justify-between bg-gray-50 rounded-xl p-4 group"
        >
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {entry.name}
            </p>
            <div className="flex gap-3 mt-1">
              <span className="text-xs text-gray-500">
                {entry.calories} kcal
              </span>
              <span className="text-xs text-amber-600">
                C: {entry.carbs}g
              </span>
              <span className="text-xs text-blue-600">
                P: {entry.protein}g
              </span>
              <span className="text-xs text-rose-500">F: {entry.fat}g</span>
            </div>
          </div>
          <button
            onClick={() => onDelete(entry._id)}
            className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
            title="Delete entry"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
