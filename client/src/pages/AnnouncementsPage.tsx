import {
  AlertCircle,
  Calendar,
  Loader2,
  Megaphone,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface Announcement {
  _id: string;
  title: string;
  body: string;
  audience: "all" | "students" | "staff";
  createdBy: { name: string };
  createdAt: string;
  expiresAt?: string;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    audience: "all" as "all" | "students" | "staff",
    expiresAt: "",
  });
  const { user } = useAuth();

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      const res = await api.get("/announcements");
      setAnnouncements(res.data);
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to load announcements"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/announcements", formData);
      toast.success("Announcement created successfully!");
      setShowCreateForm(false);
      setFormData({ title: "", body: "", audience: "all", expiresAt: "" });
      loadAnnouncements();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to create announcement"
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await api.delete(`/announcements/${id}`);
      toast.success("Announcement deleted successfully!");
      loadAnnouncements();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to delete announcement"
      );
    }
  };

  const canManage = user?.role === "manager";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading announcements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Announcements</h2>
          <p className="text-sm text-slate-400">
            Stay updated with important notices and updates
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/50 active:scale-[0.98]"
          >
            <Plus className="h-5 w-5" />
            New Announcement
          </button>
        )}
      </div>

      {showCreateForm && canManage && (
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Megaphone className="h-5 w-5 text-emerald-400" />
            Create New Announcement
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Enter announcement title"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Message
              </label>
              <textarea
                value={formData.body}
                onChange={(e) =>
                  setFormData({ ...formData, body: e.target.value })
                }
                rows={4}
                className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Enter announcement details..."
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Audience
                </label>
                <select
                  value={formData.audience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      audience: e.target.value as "all" | "students" | "staff",
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                >
                  <option value="all">Everyone</option>
                  <option value="students">Students Only</option>
                  <option value="staff">Staff Only</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Expires On (Optional)
                </label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) =>
                    setFormData({ ...formData, expiresAt: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-medium shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                Create Announcement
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

      {announcements.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-900/40 py-16">
          <div className="rounded-full bg-slate-800/50 p-4">
            <Megaphone className="h-12 w-12 text-slate-600" />
          </div>
          <p className="mt-4 text-slate-400">No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <div
              key={announcement._id}
              className="group relative overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl transition-all hover:shadow-emerald-500/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 p-2">
                      <Megaphone className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-100">
                        {announcement.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {announcement.createdBy?.name || "Admin"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(
                            announcement.createdAt
                          ).toLocaleDateString()}
                        </span>
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-400">
                          {announcement.audience}
                        </span>
                        {announcement.expiresAt && (
                          <span className="flex items-center gap-1 text-amber-400">
                            <AlertCircle className="h-3 w-3" />
                            Expires{" "}
                            {new Date(
                              announcement.expiresAt
                            ).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 leading-relaxed text-slate-300">
                    {announcement.body}
                  </p>
                </div>
                {canManage && (
                  <button
                    onClick={() => handleDelete(announcement._id)}
                    className="rounded-lg border border-red-700/50 bg-red-900/20 p-2 text-red-400 transition-all hover:bg-red-900/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
