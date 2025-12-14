import {
  CheckCircle,
  Loader2,
  Mail,
  Search,
  Users as UsersIcon,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface User {
  _id: string;
  name: string;
  email: string;
  role: "manager" | "tender" | "student_rep" | "student";
  status: "active" | "inactive";
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<string>("all");
  const { user: currentUser } = useAuth();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await api.patch(`/users/${userId}/role`, { role: newRole });
      toast.success("User role updated successfully!");
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update role");
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      await api.patch(`/users/${userId}`, { status: newStatus });
      toast.success(
        `User ${
          newStatus === "active" ? "activated" : "deactivated"
        } successfully!`
      );
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const roleColors = {
    manager:
      "from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30",
    tender: "from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30",
    student_rep:
      "from-emerald-500/20 to-green-500/20 text-emerald-400 border-emerald-500/30",
    student:
      "from-slate-500/20 to-slate-600/20 text-slate-400 border-slate-500/30",
  };

  const roleCounts = {
    all: users.length,
    manager: users.filter((u) => u.role === "manager").length,
    tender: users.filter((u) => u.role === "tender").length,
    student_rep: users.filter((u) => u.role === "student_rep").length,
    student: users.filter((u) => u.role === "student").length,
  };

  const canManage = currentUser?.role === "manager";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">User Management</h2>
          <p className="text-sm text-slate-400">
            Manage user accounts and permissions
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Object.entries(roleCounts).map(([role, count]) => (
          <button
            key={role}
            onClick={() => setFilterRole(role)}
            className={`rounded-xl border p-4 text-left transition-all ${
              filterRole === role
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-slate-700/50 bg-slate-900/40 hover:bg-slate-800/60"
            }`}
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {role === "all" ? "Total" : role.replace("_", " ")}
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">{count}</p>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-4 shadow-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-slate-700 bg-slate-800/50 py-2.5 pl-11 pr-4 text-slate-100 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-900/40 py-16">
          <div className="rounded-full bg-slate-800/50 p-4">
            <UsersIcon className="h-12 w-12 text-slate-600" />
          </div>
          <p className="mt-4 text-slate-400">No users found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((user) => (
            <div
              key={user._id}
              className="group relative overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-5 shadow-xl transition-all hover:shadow-emerald-500/10"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20">
                    <UsersIcon className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100">
                      {user.name}
                    </h3>
                    <p className="flex items-center gap-1 text-sm text-slate-400">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      roleColors[user.role]
                    }`}
                  >
                    {user.role.replace("_", " ")}
                  </span>

                  {user.status === "active" ? (
                    <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                      <CheckCircle className="h-3 w-3" />
                      Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                      <XCircle className="h-3 w-3" />
                      Inactive
                    </span>
                  )}

                  {canManage && user._id !== currentUser?._id && (
                    <div className="flex gap-2">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          handleUpdateRole(user._id, e.target.value)
                        }
                        className="rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-1 text-xs text-slate-100"
                      >
                        <option value="student">Student</option>
                        <option value="student_rep">Student Rep</option>
                        <option value="tender">Tender</option>
                        <option value="manager">Manager</option>
                      </select>

                      <button
                        onClick={() =>
                          handleToggleStatus(user._id, user.status)
                        }
                        className={`rounded-lg px-3 py-1 text-xs font-medium ${
                          user.status === "active"
                            ? "border border-red-700/50 bg-red-900/20 text-red-400 hover:bg-red-900/40"
                            : "border border-emerald-700/50 bg-emerald-900/20 text-emerald-400 hover:bg-emerald-900/40"
                        }`}
                      >
                        {user.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
