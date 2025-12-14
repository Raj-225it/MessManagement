import {
  AlertCircle,
  CheckCircle,
  Clock,
  Loader2,
  MessageSquare,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface Feedback {
  _id: string;
  message: string;
  category: "food" | "service" | "hygiene" | "other";
  status: "open" | "in-progress" | "resolved";
  student: { name: string };
  createdAt: string;
}

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    message: "",
    category: "food" as "food" | "service" | "hygiene" | "other",
  });
  const { user } = useAuth();

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    try {
      const res = await api.get("/feedback");
      setFeedbacks(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load feedback");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/feedback", formData);
      toast.success("Feedback submitted successfully!");
      setShowCreateForm(false);
      setFormData({ message: "", category: "food" });
      loadFeedbacks();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit feedback");
    }
  };

  const handleUpdateStatus = async (
    id: string,
    status: "open" | "in-progress" | "resolved"
  ) => {
    try {
      await api.patch(`/feedback/${id}`, { status });
      toast.success(`Status updated to ${status}`);
      loadFeedbacks();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const filteredFeedbacks = feedbacks.filter((fb) =>
    filter === "all" ? true : fb.status === filter
  );

  const canCreate = user?.role === "student" || user?.role === "student_rep";
  const canManage = user?.role === "student_rep" || user?.role === "manager";

  const statusCounts = {
    all: feedbacks.length,
    open: feedbacks.filter((f) => f.status === "open").length,
    "in-progress": feedbacks.filter((f) => f.status === "in-progress").length,
    resolved: feedbacks.filter((f) => f.status === "resolved").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading feedback...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Feedback & Issues</h2>
          <p className="text-sm text-slate-400">Submit and track feedback</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/50 active:scale-[0.98]"
          >
            <Plus className="h-5 w-5" />
            Submit Feedback
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "open", "in-progress", "resolved"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              filter === status
                ? "bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg"
                : "border border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <span className="capitalize">{status.replace("-", " ")}</span>
            <span className="ml-2 rounded-full bg-slate-900/50 px-2 py-0.5 text-xs">
              {statusCounts[status]}
            </span>
          </button>
        ))}
      </div>

      {showCreateForm && (
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <MessageSquare className="h-5 w-5 text-emerald-400" />
            Submit New Feedback
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as any })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
              >
                <option value="food">Food Quality</option>
                <option value="service">Service</option>
                <option value="hygiene">Hygiene</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Message
              </label>
              <textarea
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                rows={4}
                className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                placeholder="Describe your feedback or issue..."
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-medium shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                Submit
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
        {filteredFeedbacks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/40 py-12">
            <div className="rounded-full bg-slate-800/50 p-3">
              <MessageSquare className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No feedback found</p>
          </div>
        ) : (
          filteredFeedbacks.map((feedback) => (
            <div
              key={feedback._id}
              className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl transition-all hover:shadow-emerald-500/10"
            >
              <div className="mb-3 flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        feedback.category === "food"
                          ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                          : feedback.category === "service"
                          ? "border-blue-500/30 bg-blue-500/20 text-blue-300"
                          : feedback.category === "hygiene"
                          ? "border-red-500/30 bg-red-500/20 text-red-300"
                          : "border-slate-500/30 bg-slate-500/20 text-slate-300"
                      }`}
                    >
                      {feedback.category}
                    </span>
                    <span
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        feedback.status === "resolved"
                          ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                          : feedback.status === "in-progress"
                          ? "border-blue-500/30 bg-blue-500/20 text-blue-300"
                          : "border-amber-500/30 bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {feedback.status === "resolved" && (
                        <CheckCircle className="h-3 w-3" />
                      )}
                      {feedback.status === "in-progress" && (
                        <Clock className="h-3 w-3" />
                      )}
                      {feedback.status === "open" && (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {feedback.status.replace("-", " ")}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    By {feedback.student?.name || "Unknown"} •{" "}
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <p className="text-slate-100">{feedback.message}</p>

              {canManage && feedback.status !== "resolved" && (
                <div className="mt-4 flex gap-2">
                  {feedback.status === "open" && (
                    <button
                      onClick={() =>
                        handleUpdateStatus(feedback._id, "in-progress")
                      }
                      className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-2 text-sm font-medium transition-all hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
                    >
                      <Clock className="h-4 w-4" /> Start Working
                    </button>
                  )}
                  <button
                    onClick={() => handleUpdateStatus(feedback._id, "resolved")}
                    className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 px-3 py-2 text-sm font-medium transition-all hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.98]"
                  >
                    <CheckCircle className="h-4 w-4" /> Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
