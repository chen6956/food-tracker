"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import Header from "@/components/Header";
import DayPicker from "@/components/DayPicker";
import DailyOverview from "@/components/DailyOverview";
import FoodEntryList from "@/components/FoodEntryList";
import ManualEntry from "@/components/ManualEntry";

interface FoodEntryItem {
  _id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  createdAt: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
  const [entries, setEntries] = useState<FoodEntryItem[]>([]);
  const [summary, setSummary] = useState({
    calories: 0,
    carbs: 0,
    protein: 0,
    fat: 0,
  });
  const [showManualEntry, setShowManualEntry] = useState(false);

  const fetchEntries = useCallback(async () => {
    try {
      const res = await fetch(`/api/food?date=${selectedDate}`);
      if (res.ok) {
        const data: FoodEntryItem[] = await res.json();
        setEntries(data);
        const s = data.reduce(
          (acc, entry) => ({
            calories: acc.calories + entry.calories,
            carbs: acc.carbs + entry.carbs,
            protein: acc.protein + entry.protein,
            fat: acc.fat + entry.fat,
          }),
          { calories: 0, carbs: 0, protein: 0, fat: 0 }
        );
        setSummary(s);
      }
    } catch (error) {
      console.error("Error fetching entries:", error);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching external data
      void fetchEntries();
    }
  }, [session, fetchEntries]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/food?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchEntries();
      }
    } catch (error) {
      console.error("Error deleting entry:", error);
    }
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
        body: JSON.stringify({ ...data, date: selectedDate }),
      });
      if (res.ok) {
        setShowManualEntry(false);
        fetchEntries();
      }
    } catch (error) {
      console.error("Error adding entry:", error);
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

      <div className="max-w-lg mx-auto px-4 pt-20 pb-8">
        <h1 className="text-xl font-bold text-gray-900 mb-4">Dashboard</h1>

        {/* Day picker */}
        <div className="mb-6">
          <DayPicker
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        </div>

        {/* Daily summary */}
        <div className="mb-6">
          <DailyOverview summary={summary} />
        </div>

        {/* Add manually button */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-900">Entries</h2>
          <button
            onClick={() => setShowManualEntry(true)}
            className="flex items-center gap-1 py-1.5 px-3 rounded-lg bg-gray-900 text-white text-xs font-medium hover:bg-gray-800 transition-colors duration-200 cursor-pointer"
          >
            <Plus size={14} />
            Add
          </button>
        </div>

        {/* Food entries list */}
        <FoodEntryList entries={entries} onDelete={handleDelete} />
      </div>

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
