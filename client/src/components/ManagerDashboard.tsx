import {
  AlertTriangle,
  CreditCard,
  Loader2,
  Megaphone,
  MessageSquare,
  Package,
  Receipt,
  Users,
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

export default function ManagerDashboard() {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          feedbackRes,
          announcementsRes,
          billsRes,
          usersRes,
          inventoryRes,
        ] = await Promise.all([
          api.get("/feedback"),
          api.get("/announcements"),
          api.get("/bills"),
          api.get("/users"),
          api.get("/inventory"),
        ]);
        setFeedback(
          feedbackRes.data.filter((f: any) => f.status === "open").slice(0, 5)
        );
        setAnnouncements(announcementsRes.data.slice(0, 3));
        setBills(billsRes.data);
        setStudents(usersRes.data.filter((u: any) => u.role === "student"));
        setInventory(inventoryRes.data);
      } catch (err) {
        console.error("Failed to load manager dashboard", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );

  const openFeedback = feedback.length;
  const totalOutstanding = bills.reduce((sum: number, b: any) => {
    const paid =
      b.payments
        ?.filter((p: any) => p.status === "verified")
        ?.reduce((s: number, p: any) => s + p.amount, 0) || 0;
    return sum + (b.total - paid);
  }, 0);
  const lowStockItems = inventory.filter(
    (i: any) => i.qty <= (i.reorderLevel || 10)
  );
  const pendingPayments = bills.filter((b: any) => b.status === "submitted");

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 p-6">
        <h2 className="text-2xl font-bold text-white">Manager Dashboard</h2>
        <p className="mt-1 text-slate-400">
          Welcome back! Here's your mess management overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Total Students"
          value={String(students.length)}
          icon={Users}
        />
        <Stat
          label="Outstanding Amount"
          value={`₹${totalOutstanding.toLocaleString()}`}
          icon={CreditCard}
        />
        <Stat
          label="Pending Payments"
          value={String(pendingPayments.length)}
          icon={Receipt}
        />
        <Stat
          label="Open Feedback"
          value={String(openFeedback)}
          icon={MessageSquare}
        />
      </div>

      {/* Alerts Section */}
      {(lowStockItems.length > 0 || pendingPayments.length > 0) && (
        <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-amber-400">
            <AlertTriangle className="h-5 w-5" />
            Action Required
          </h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {lowStockItems.length > 0 && (
              <Link
                to="/inventory"
                className="flex items-center gap-2 rounded-lg bg-slate-800/50 p-3 text-sm text-slate-300 hover:bg-slate-800"
              >
                <Package className="h-4 w-4 text-red-400" />
                {lowStockItems.length} ingredients low in stock
              </Link>
            )}
            {pendingPayments.length > 0 && (
              <Link
                to="/billing"
                className="flex items-center gap-2 rounded-lg bg-slate-800/50 p-3 text-sm text-slate-300 hover:bg-slate-800"
              >
                <Receipt className="h-4 w-4 text-blue-400" />
                {pendingPayments.length} payments need verification
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Inventory Status" icon={Package}>
          {inventory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="rounded-full bg-slate-800/50 p-3">
                <Package className="h-8 w-8 text-slate-600" />
              </div>
              <p className="mt-3 text-slate-500">No inventory items</p>
              <Link
                to="/inventory"
                className="mt-2 text-sm text-emerald-400 hover:underline"
              >
                Add ingredients →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Total Items: {inventory.length}</span>
                <span
                  className={
                    lowStockItems.length > 0
                      ? "text-red-400"
                      : "text-emerald-400"
                  }
                >
                  Low Stock: {lowStockItems.length}
                </span>
              </div>
              {lowStockItems.slice(0, 4).map((item) => (
                <div
                  key={item._id}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-100">
                      {item.itemName}
                    </span>
                    <span className="text-amber-400">
                      {item.qty} {item.unit}
                    </span>
                  </div>
                </div>
              ))}
              <Link
                to="/inventory"
                className="block text-center text-sm text-emerald-400 hover:underline"
              >
                Manage inventory →
              </Link>
            </div>
          )}
        </Card>

        <Card title="Recent Feedback" icon={MessageSquare}>
          {feedback.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="rounded-full bg-slate-800/50 p-3">
                <MessageSquare className="h-8 w-8 text-slate-600" />
              </div>
              <p className="mt-3 text-slate-500">No open feedback</p>
            </div>
          ) : (
            <div className="space-y-3">
              {feedback.map((item) => (
                <div
                  key={item._id}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4 transition-all hover:border-slate-600 hover:bg-slate-800/60"
                >
                  <p className="font-medium text-slate-100">{item.message}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-slate-400">
                      Category:{" "}
                      <span className="text-slate-300">{item.category}</span>
                    </p>
                    <span className="rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Recent Announcements" icon={Megaphone}>
        {announcements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="rounded-full bg-slate-800/50 p-3">
              <Megaphone className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No announcements</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {announcements.map((ann) => (
              <li
                key={ann._id}
                className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4 transition-all hover:border-slate-600 hover:bg-slate-800/60"
              >
                <p className="font-semibold text-slate-100">{ann.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {ann.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
