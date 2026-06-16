"use client";

import { useState } from "react";
import { Camera, Upload, X } from "lucide-react";

interface NutritionData {
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

interface ChatInputProps {
  onAnalyzeText: (text: string) => void;
  onAnalyzeImage: (base64: string) => void;
  onAnalyzeImageWithText: (base64: string, text: string) => void;
  onConfirm: (data: NutritionData) => void;
  onReject: () => void;
  pendingData: NutritionData | null;
  isAnalyzing: boolean;
}

export default function ChatInput({
  onAnalyzeText,
  onAnalyzeImage,
  onAnalyzeImageWithText,
  onConfirm,
  onReject,
  pendingData,
  isAnalyzing,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzing) return;

    if (selectedImage && input.trim()) {
      onAnalyzeImageWithText(selectedImage, input.trim());
    } else if (selectedImage) {
      onAnalyzeImage(selectedImage);
    } else if (input.trim()) {
      onAnalyzeText(input.trim());
    } else {
      return;
    }

    setInput("");
    setSelectedImage(null);
  };

  const handleFileSelect = async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setSelectedImage(base64);
    };
    reader.readAsDataURL(file);
    setShowImageOptions(false);
  };

  const handleCameraCapture = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) handleFileSelect(file);
    };
    input.click();
    setShowImageOptions(false);
  };

  const handleAlbumSelect = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) handleFileSelect(file);
    };
    input.click();
    setShowImageOptions(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
      {/* Pending confirmation card */}
      {pendingData && (
        <div className="max-w-lg mx-auto px-4 pt-3">
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{pendingData.name}</h3>
              <button
                onClick={onReject}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-4">
              <div className="text-center">
                <p className="text-xs text-gray-500">Calories</p>
                <p className="text-sm font-semibold text-gray-900">
                  {pendingData.calories}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Carbs</p>
                <p className="text-sm font-semibold text-amber-600">
                  {pendingData.carbs}g
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Protein</p>
                <p className="text-sm font-semibold text-blue-600">
                  {pendingData.protein}g
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Fat</p>
                <p className="text-sm font-semibold text-rose-500">
                  {pendingData.fat}g
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onReject}
                className="flex-1 py-2 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => onConfirm(pendingData)}
                className="flex-1 py-2 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors duration-200 cursor-pointer"
              >
                Add to today
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="max-w-lg mx-auto px-4 py-3">
        {/* Image preview */}
        {selectedImage && (
          <div className="mb-2 flex items-start gap-2">
            <div className="relative inline-block">
              <img
                src={selectedImage}
                alt="Selected"
                className="w-20 h-20 object-cover rounded-xl border border-gray-200"
              />
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-gray-700 cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowImageOptions(!showImageOptions)}
              className="p-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors duration-200 cursor-pointer"
            >
              <Camera size={20} />
            </button>
            {showImageOptions && (
              <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-lg border border-gray-100 py-1 min-w-[160px]">
                <button
                  type="button"
                  onClick={handleCameraCapture}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                >
                  <Camera size={16} />
                  Take Photo
                </button>
                <button
                  type="button"
                  onClick={handleAlbumSelect}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                >
                  <Upload size={16} />
                  Upload from Album
                </button>
              </div>
            )}
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isAnalyzing
                ? "Analyzing..."
                : selectedImage
                ? "Add details (optional)..."
                : "Describe what you ate..."
            }
            disabled={isAnalyzing}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gray-100 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={(!input.trim() && !selectedImage) || isAnalyzing}
            className="p-2.5 rounded-xl bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-30 disabled:hover:bg-gray-900 transition-colors duration-200 cursor-pointer"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 2L11 13" />
              <path d="M22 2L15 22L11 13L2 9L22 2Z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
