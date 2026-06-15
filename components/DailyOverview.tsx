"use client";

interface NutritionSummary {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

interface DailyOverviewProps {
  summary: NutritionSummary;
}

export default function DailyOverview({ summary }: DailyOverviewProps) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
        Today&apos;s Intake
      </h3>
      <div className="grid grid-cols-4 gap-3">
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {summary.calories}
          </p>
          <p className="text-xs text-gray-500">kcal</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-amber-600">{summary.carbs}g</p>
          <p className="text-xs text-gray-500">Carbs</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-blue-600">
            {summary.protein}g
          </p>
          <p className="text-xs text-gray-500">Protein</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-rose-500">{summary.fat}g</p>
          <p className="text-xs text-gray-500">Fat</p>
        </div>
      </div>
    </div>
  );
}
