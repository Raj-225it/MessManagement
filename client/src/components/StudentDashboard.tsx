import {
  AlertTriangle,
  CheckCircle,
  Clock,
  CreditCard,
  Loader2,
  Megaphone,
  Receipt,
  Upload,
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

export default function StudentDashboard() {
  const [bills, setBills] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [billsRes, menusRes, announcementsRes] = await Promise.all([
          api.get("/bills"),
          api.get("/menus"),
          api.get("/announcements"),
        ]);
        setBills(billsRes.data.slice(0, 3));
        setMenus(menusRes.data.slice(0, 1));
        setAnnouncements(announcementsRes.data.slice(0, 3));
      } catch (err) {
        console.error("Failed to load student dashboard", err);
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

  const totalDue = bills.reduce((sum, bill) => {
    const paid =
      bill.payments
        ?.filter((p: any) => p.status === "verified")
        ?.reduce((s: number, p: any) => s + p.amount, 0) || 0;
    return sum + (bill.total - paid);
  }, 0);

  const pendingPayments = bills.filter((b: any) =>
    b.payments?.some((p: any) => p.status === "pending")
  ).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 p-6">
        <h2 className="text-2xl font-bold text-white">Student Dashboard</h2>
        <p className="mt-1 text-slate-400">
          View your bills, menus, and announcements.
        </p>
      </div>

      {/* Alert for outstanding dues */}
      {totalDue > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-amber-400" />
              <div>
                <p className="font-semibold text-amber-300">Outstanding Dues</p>
                <p className="text-sm text-slate-400">
                  You have unpaid bills totaling ₹{totalDue.toLocaleString()}
                </p>
              </div>
            </div>
            <Link
              to="/billing"
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 text-sm font-medium hover:shadow-lg"
            >
              <Upload className="h-4 w-4" />
              Pay Now
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Total Due"
          value={`₹${totalDue.toLocaleString()}`}
          icon={CreditCard}
        />
        <Stat label="Total Bills" value={String(bills.length)} icon={Receipt} />
        <Stat
          label="Pending Verification"
          value={String(pendingPayments)}
          icon={Clock}
        />
        <Stat
          label="Menus Available"
          value={String(menus.length)}
          icon={UtensilsCrossed}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="My Bills" icon={Receipt}>
          {bills.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="rounded-full bg-slate-800/50 p-3">
                <Receipt className="h-8 w-8 text-slate-600" />
              </div>
              <p className="mt-3 text-slate-500">No bills yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bills.map((bill) => {
                const paid =
                  bill.payments?.reduce(
                    (s: number, p: any) => s + p.amount,
                    0
                  ) || 0;
                const due = bill.total - paid;
                return (
                  <div
                    key={bill._id}
                    className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4 transition-all hover:border-slate-600 hover:bg-slate-800/60"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-100">
                        {bill.month}
                      </span>
                      <span className="text-lg font-bold text-emerald-400">
                        ₹{bill.total}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3 text-emerald-400" />
                        <span>
                          Paid:{" "}
                          <span className="font-semibold text-emerald-400">
                            ₹{paid}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span
                          className={
                            due > 0
                              ? "text-amber-300 font-semibold"
                              : "text-emerald-300"
                          }
                        >
                          Due: ₹{due}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`mt-3 inline-block rounded-full border px-3 py-1 text-xs font-medium ${
                        bill.status === "paid"
                          ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                          : "border-amber-500/30 bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {bill.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card title="Announcements" icon={Megaphone}>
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

      {menus.length > 0 && (
        <Card title="This Week's Menu" icon={UtensilsCrossed}>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(menus[0].itemsByDay || {}).map(
              ([day, items]: [string, any]) => (
                <div
                  key={day}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4 transition-all hover:border-slate-600 hover:bg-slate-800/60"
                >
                  <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-emerald-400">
                    {day}
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-200">
                    {Array.isArray(items) ? (
                      items.map((item, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/60"></span>
                          {item}
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-500">No items</li>
                    )}
                  </ul>
                </div>
              )
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
