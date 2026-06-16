"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { format } from "date-fns";
import Header from "@/components/Header";
import ChatInput from "@/components/ChatInput";
import DailyOverview from "@/components/DailyOverview";
import ManualEntry from "@/components/ManualEntry";

interface NutritionData {
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

interface FoodEntryItem {
  _id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  role: "ai" | "user";
  content: string;
  nutritionData?: NutritionData;
}

const WELCOME_MESSAGES: ChatMessage[] = [
  {
    id: "welcome-1",
    role: "ai",
    content:
      "Welcome to FoodTracker! I can help you log your meals and track your nutrition.",
  },
  {
    id: "welcome-2",
    role: "ai",
    content:
      "Just tell me what you ate, snap a photo, or upload an image. I'll analyze the nutrition facts for you.",
  },
];

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(WELCOME_MESSAGES);
  const [pendingData, setPendingData] = useState<NutritionData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [todaySummary, setTodaySummary] = useState({
    calories: 0,
    carbs: 0,
    protein: 0,
    fat: 0,
  });
  const [showManualEntry, setShowManualEntry] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const today = format(new Date(), "yyyy-MM-dd");

  const fetchTodayData = useCallback(async () => {
    try {
      const res = await fetch(`/api/food?date=${today}`);
      if (res.ok) {
        const entries: FoodEntryItem[] = await res.json();
        const summary = entries.reduce(
          (acc, entry) => ({
            calories: acc.calories + entry.calories,
            carbs: acc.carbs + entry.carbs,
            protein: acc.protein + entry.protein,
            fat: acc.fat + entry.fat,
          }),
          { calories: 0, carbs: 0, protein: 0, fat: 0 }
        );
        setTodaySummary(summary);
      }
    } catch (error) {
      console.error("Error fetching today's data:", error);
    }
  }, [today]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching external data
      void fetchTodayData();
    }
  }, [session, fetchTodayData]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingData]);

  const addMessage = (role: "ai" | "user", content: string, nutritionData?: NutritionData) => {
    const msg: ChatMessage = {
      id: Date.now().toString(),
      role,
      content,
      nutritionData,
    };
    setMessages((prev) => [...prev, msg]);
  };

  const handleAnalyzeText = async (text: string) => {
    addMessage("user", text);
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/food/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "text", content: text }),
      });

      const data = await res.json();

      if (!res.ok) {
        addMessage("ai", data.error || "Could not analyze. Please try again.");
        return;
      }

      setPendingData(data);
      addMessage(
        "ai",
        `I found: **${data.name}** — ${data.calories} kcal, ${data.carbs}g carbs, ${data.protein}g protein, ${data.fat}g fat. Add this to today's intake?`,
        data
      );
    } catch {
      addMessage("ai", "Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeImage = async (base64: string) => {
    addMessage("user", "Analyzed a food photo");
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/food/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "image", content: base64 }),
      });

      const data = await res.json();

      if (!res.ok) {
        addMessage("ai", data.error || "Could not analyze the image. Please try again.");
        return;
      }

      setPendingData(data);
      addMessage(
        "ai",
        `I found: **${data.name}** — ${data.calories} kcal, ${data.carbs}g carbs, ${data.protein}g protein, ${data.fat}g fat. Add this to today's intake?`,
        data
      );
    } catch {
      addMessage("ai", "Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeImageWithText = async (base64: string, text: string) => {
    addMessage("user", `${text} (with photo)`);
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/food/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "image_with_text", content: base64, text }),
      });

      const data = await res.json();

      if (!res.ok) {
        addMessage("ai", data.error || "Could not analyze. Please try again.");
        return;
      }

      setPendingData(data);
      addMessage(
        "ai",
        `I found: **${data.name}** — ${data.calories} kcal, ${data.carbs}g carbs, ${data.protein}g protein, ${data.fat}g fat. Add this to today's intake?`,
        data
      );
    } catch {
      addMessage("ai", "Something went wrong. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirm = async (data: NutritionData) => {
    try {
      const res = await fetch("/api/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, date: today }),
      });

      if (res.ok) {
        setPendingData(null);
        addMessage("ai", `Added **${data.name}** to today's intake.`);
        fetchTodayData();
      } else {
        addMessage("ai", "Failed to save. Please try again.");
      }
    } catch {
      addMessage("ai", "Failed to save. Please try again.");
    }
  };

  const handleReject = () => {
    setPendingData(null);
    addMessage("ai", "No problem! What else did you have?");
  };

  const handleManualAdd = async (data: {
    name: string;
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
  }) => {
    try {
      const res = await fetch("/api/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, date: today }),
      });

      if (res.ok) {
        setShowManualEntry(false);
        addMessage("ai", `Added **${data.name}** to today's intake.`);
        fetchTodayData();
      }
    } catch {
      addMessage("ai", "Failed to save. Please try again.");
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-gray-300 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-gray-300 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-gray-300 typing-dot" />
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <div className="max-w-lg mx-auto px-4 pt-16 pb-52">
        {/* Chat messages */}
        <div className="space-y-4 mt-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-message flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-50 text-gray-900"
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            </div>
          ))}

          {isAnalyzing && (
            <div className="chat-message flex justify-start">
              <div className="bg-gray-50 rounded-2xl px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-gray-400 typing-dot" />
                  <div className="w-2 h-2 rounded-full bg-gray-400 typing-dot" />
                  <div className="w-2 h-2 rounded-full bg-gray-400 typing-dot" />
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Today's overview - inline in chat */}
        {session && todaySummary.calories > 0 && (
          <div className="mt-6">
            <DailyOverview summary={todaySummary} />
          </div>
        )}

        {/* Quick actions */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setShowManualEntry(true)}
            className="py-2 px-4 rounded-xl border border-gray-200 text-gray-600 text-xs font-medium hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
          >
            + Add manually
          </button>
        </div>
      </div>

      {/* Chat input - sticky bottom */}
      <ChatInput
        onAnalyzeText={handleAnalyzeText}
        onAnalyzeImage={handleAnalyzeImage}
        onAnalyzeImageWithText={handleAnalyzeImageWithText}
        onConfirm={handleConfirm}
        onReject={handleReject}
        pendingData={pendingData}
        isAnalyzing={isAnalyzing}
      />

      {/* Manual entry modal */}
      {showManualEntry && (
        <ManualEntry
          onAdd={handleManualAdd}
          onClose={() => setShowManualEntry(false)}
        />
      )}
    </div>
  );
}
