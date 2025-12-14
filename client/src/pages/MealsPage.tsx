import { Loader2, Plus, UtensilsCrossed } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface Meal {
  _id: string;
  date: string;
  mealType: "breakfast" | "lunch" | "dinner";
  items: string[];
  servedCount: number;
  createdAt: string;
}

export default function MealsPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    mealType: "breakfast" as "breakfast" | "lunch" | "dinner",
    items: [] as string[],
    servedCount: 0,
  });
  const [currentItem, setCurrentItem] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    loadMeals();
  }, []);

  const loadMeals = async () => {
    try {
      const res = await api.get("/meals");
      setMeals(res.data);
    } catch (err) {
      console.error("Failed to load meals", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (currentItem.trim()) {
      setFormData({
        ...formData,
        items: [...formData.items, currentItem.trim()],
      });
      setCurrentItem("");
    }
  };

  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/meals", formData);
      setShowCreateForm(false);
      setFormData({
        date: new Date().toISOString().split("T")[0],
        mealType: "breakfast",
        items: [],
        servedCount: 0,
      });
      loadMeals();
    } catch (err) {
      console.error("Failed to create meal", err);
    }
  };

  const filteredMeals = meals.filter((meal) =>
    filterType === "all" ? true : meal.mealType === filterType
  );

  const canCreate = user?.role === "tender" || user?.role === "student_rep";

  const mealCounts = {
    all: meals.length,
    breakfast: meals.filter((m) => m.mealType === "breakfast").length,
    lunch: meals.filter((m) => m.mealType === "lunch").length,
    dinner: meals.filter((m) => m.mealType === "dinner").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading meals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Meal Logs</h2>
          <p className="text-sm text-slate-400">Track daily meals served</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/50 active:scale-[0.98]"
          >
            <Plus className="h-5 w-5" />
            Log Meal
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "breakfast", "lunch", "dinner"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              filterType === type
                ? "bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg"
                : "border border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <span className="capitalize">{type}</span>
            <span className="ml-2 rounded-full bg-slate-900/50 px-2 py-0.5 text-xs">
              {mealCounts[type]}
            </span>
          </button>
        ))}
      </div>

      {showCreateForm && (
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <UtensilsCrossed className="h-5 w-5 text-emerald-400" />
            Log New Meal
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Meal Type
                </label>
                <select
                  value={formData.mealType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      mealType: e.target.value as any,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Served Count
                </label>
                <input
                  type="number"
                  value={formData.servedCount || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      servedCount: Number(e.target.value),
                    })
                  }
                  min="0"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Add Items
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentItem}
                  onChange={(e) => setCurrentItem(e.target.value)}
                  placeholder="Item name (e.g., Rice, Dal, Chapati)"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  onKeyDown={(e) =>
                    e.key === "Enter" && (e.preventDefault(), handleAddItem())
                  }
                />
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="rounded-lg bg-emerald-600 px-4 py-2 hover:bg-emerald-500"
                >
                  Add
                </button>
              </div>
            </div>

            {formData.items.length > 0 && (
              <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3">
                <p className="mb-2 text-sm font-medium text-slate-300">
                  Items ({formData.items.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {formData.items.map((item, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(i)}
                        className="ml-1 text-emerald-400 hover:text-emerald-300"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={formData.items.length === 0}
                className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-medium shadow-lg hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Log Meal
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4">
        {filteredMeals.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/40 py-12">
            <div className="rounded-full bg-slate-800/50 p-3">
              <UtensilsCrossed className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No meals logged</p>
          </div>
        ) : (
          filteredMeals.map((meal) => (
            <div
              key={meal._id}
              className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-5 shadow-xl transition-all hover:shadow-emerald-500/10"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        meal.mealType === "breakfast"
                          ? "border-amber-500/30 bg-amber-500/20 text-amber-300"
                          : meal.mealType === "lunch"
                          ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                          : "border-blue-500/30 bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      {meal.mealType}
                    </span>
                    <span className="text-sm text-slate-400">
                      {new Date(meal.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {meal.items?.map((item, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-slate-700/50 px-3 py-1 text-sm text-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <p className="text-sm text-slate-400">Served</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {meal.servedCount}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
