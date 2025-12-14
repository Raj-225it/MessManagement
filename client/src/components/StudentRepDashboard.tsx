import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  MessageSquare,
  Package,
  Play,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const Card = ({
  title,
  children,
  icon: Icon,
}: {
  title: string;
  children: React.ReactNode;
  icon?: any;
}) => (
  <div className="group relative overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-5 shadow-xl shadow-emerald-500/5 transition-all hover:shadow-emerald-500/10">
    <div className="absolute -inset-[100%] bg-gradient-to-r from-emerald-600/0 via-emerald-600/5 to-emerald-600/0 opacity-0 transition-opacity group-hover:animate-[shimmer_2s_infinite] group-hover:opacity-100"></div>
    <div className="relative flex items-center gap-3">
      {Icon && (
        <div className="rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 p-2">
          <Icon className="h-5 w-5 text-emerald-400" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
    </div>
    <div className="relative mt-4 text-sm text-slate-200/90">{children}</div>
  </div>
);

const Stat = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: any;
}) => (
  <div className="group relative overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900 to-slate-800 p-4 shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/10">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-2 text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          {value}
        </p>
      </div>
      <div className="rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 p-2.5 shadow-lg shadow-emerald-500/20">
        <Icon className="h-5 w-5 text-emerald-400" />
      </div>
    </div>
  </div>
);

export default function StudentRepDashboard() {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [meals, setMeals] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [feedbackRes, mealsRes, inventoryRes] = await Promise.all([
          api.get("/feedback"),
          api.get("/meals"),
          api.get("/inventory"),
        ]);
        setFeedback(feedbackRes.data.slice(0, 10));
        setMeals(mealsRes.data.slice(0, 5));
        setInventory(inventoryRes.data);
      } catch (err) {
        console.error("Failed to load student rep dashboard", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/feedback/${id}`, { status });
      setFeedback(feedback.map((f) => (f._id === id ? { ...f, status } : f)));
    } catch (err) {
      console.error("Failed to update feedback", err);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );

  const open = feedback.filter((f) => f.status === "open").length;
  const inProgress = feedback.filter((f) => f.status === "in-progress").length;
  const resolved = feedback.filter((f) => f.status === "resolved").length;
  const lowStockItems = inventory.filter(
    (i: any) => i.qty <= (i.reorderLevel || 10)
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 p-6">
        <h2 className="text-2xl font-bold text-white">Student Rep Dashboard</h2>
        <p className="mt-1 text-slate-400">
          Manage feedback and help plan meals for the mess.
        </p>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-amber-400">
            <AlertTriangle className="h-5 w-5" />
            Low Stock Alert
          </h3>
          <p className="mt-1 text-sm text-slate-300">
            {lowStockItems.length} ingredients are running low.{" "}
            <Link to="/inventory" className="text-emerald-400 hover:underline">
              Manage inventory →
            </Link>
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open Issues" value={String(open)} icon={AlertCircle} />
        <Stat label="In Progress" value={String(inProgress)} icon={Clock} />
        <Stat label="Resolved" value={String(resolved)} icon={CheckCircle} />
        <Stat
          label="Ingredients"
          value={String(inventory.length)}
          icon={Package}
        />
      </div>

      <Card title="Feedback & Issues" icon={MessageSquare}>
        {feedback.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="rounded-full bg-slate-800/50 p-3">
              <MessageSquare className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No feedback yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {feedback.map((item) => (
              <div
                key={item._id}
                className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4 transition-all hover:border-slate-600 hover:bg-slate-800/60"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-slate-100">{item.message}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Category:{" "}
                      <span className="text-slate-300">{item.category}</span>
                    </p>
                  </div>
                  <span
                    className={`ml-3 inline-block rounded-full border px-3 py-1 text-xs font-medium ${
                      item.status === "resolved"
                        ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                        : item.status === "in-progress"
                        ? "border-blue-500/30 bg-blue-500/20 text-blue-300"
                        : "border-amber-500/30 bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                {item.status !== "resolved" && (
                  <div className="mt-3 flex gap-2">
                    {item.status === "open" && (
                      <button
                        onClick={() =>
                          handleUpdateStatus(item._id, "in-progress")
                        }
                        className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-2 text-xs font-medium transition-all hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
                      >
                        <Play className="h-3.5 w-3.5" /> Start Working
                      </button>
                    )}
                    <button
                      onClick={() => handleUpdateStatus(item._id, "resolved")}
                      className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 px-3 py-2 text-xs font-medium transition-all hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.98]"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Mark Resolved
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Recent Meals" icon={UtensilsCrossed}>
        {meals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="rounded-full bg-slate-800/50 p-3">
              <UtensilsCrossed className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No meal data</p>
          </div>
        ) : (
          <div className="space-y-3">
            {meals.map((meal) => (
              <div
                key={meal._id}
                className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/40 px-4 py-3 transition-all hover:border-slate-600 hover:bg-slate-800/60"
              >
                <span className="font-medium text-slate-100">
                  {meal.mealType}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(meal.date).toLocaleDateString()}
                </span>
                <span className="font-semibold text-emerald-400">
                  {meal.servedCount} served
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
