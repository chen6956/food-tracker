"use client";

import { format, addDays, subDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DayPickerProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
}

export default function DayPicker({
  selectedDate,
  onDateChange,
}: DayPickerProps) {
  const date = new Date(selectedDate + "T00:00:00");
  const today = format(new Date(), "yyyy-MM-dd");

  const goBack = () => {
    const newDate = subDays(date, 1);
    onDateChange(format(newDate, "yyyy-MM-dd"));
  };

  const goForward = () => {
    const newDate = addDays(date, 1);
    const newDateStr = format(newDate, "yyyy-MM-dd");
    if (newDateStr <= today) {
      onDateChange(newDateStr);
    }
  };

  const isToday = selectedDate === today;

  return (
    <div className="flex items-center justify-between">
      <button
        onClick={goBack}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer text-gray-600"
      >
        <ChevronLeft size={20} />
      </button>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-900">
          {format(date, "MMMM d, yyyy")}
        </p>
        {isToday && (
          <p className="text-xs text-gray-500">Today</p>
        )}
      </div>
      <button
        onClick={goForward}
        disabled={isToday}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
