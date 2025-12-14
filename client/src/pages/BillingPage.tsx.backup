import {
  CheckCircle,
  Clock,
  CreditCard,
  Loader2,
  Plus,
  Receipt,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface Bill {
  _id: string;
  student: { _id: string; name: string; email: string };
  month: string;
  total: number;
  status: "pending" | "paid";
  payments: { amount: number; date: string; method: string }[];
  createdAt: string;
}

export default function BillingPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    studentId: "",
    month: "",
    total: 0,
  });
  const [paymentData, setPaymentData] = useState({ amount: 0, method: "cash" });
  const [students, setStudents] = useState<any[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    loadBills();
    if (user?.role === "manager") {
      loadStudents();
    }
  }, [user]);

  const loadBills = async () => {
    try {
      const res = await api.get("/bills");
      setBills(res.data);
    } catch (err) {
      console.error("Failed to load bills", err);
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async () => {
    try {
      const res = await api.get("/users");
      setStudents(res.data.filter((u: any) => u.role === "student"));
    } catch (err) {
      console.error("Failed to load students", err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/bills", formData);
      setShowCreateForm(false);
      setFormData({ studentId: "", month: "", total: 0 });
      loadBills();
    } catch (err) {
      console.error("Failed to create bill", err);
    }
  };

  const handleAddPayment = async (e: React.FormEvent, billId: string) => {
    e.preventDefault();
    try {
      await api.post(`/bills/${billId}/payment`, paymentData);
      setShowPaymentForm(null);
      setPaymentData({ amount: 0, method: "cash" });
      loadBills();
    } catch (err) {
      console.error("Failed to add payment", err);
    }
  };

  const filteredBills = bills.filter((bill) =>
    filter === "all" ? true : bill.status === filter
  );

  const canCreate = user?.role === "manager";
  const canPay = user?.role === "student" || user?.role === "manager";

  const statusCounts = {
    all: bills.length,
    pending: bills.filter((b) => b.status === "pending").length,
    paid: bills.filter((b) => b.status === "paid").length,
  };

  const totalDue = bills
    .filter((b) => b.status === "pending")
    .reduce((sum, b) => {
      const paid = b.payments?.reduce((s, p) => s + p.amount, 0) || 0;
      return sum + (b.total - paid);
    }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading bills...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Billing & Payments</h2>
          <p className="text-sm text-slate-400">
            Manage mess bills and payments
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/50 active:scale-[0.98]"
          >
            <Plus className="h-5 w-5" />
            Create Bill
          </button>
        )}
      </div>

      {totalDue > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-300/80">Total Outstanding</p>
              <p className="mt-1 text-3xl font-bold text-amber-400">
                ₹{totalDue.toFixed(2)}
              </p>
            </div>
            <CreditCard className="h-12 w-12 text-amber-400/50" />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "paid"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              filter === status
                ? "bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg"
                : "border border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <span className="capitalize">{status}</span>
            <span className="ml-2 rounded-full bg-slate-900/50 px-2 py-0.5 text-xs">
              {statusCounts[status]}
            </span>
          </button>
        ))}
      </div>

      {showCreateForm && (
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Receipt className="h-5 w-5 text-emerald-400" />
            Create New Bill
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Student
                </label>
                <select
                  value={formData.studentId}
                  onChange={(e) =>
                    setFormData({ ...formData, studentId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Month
                </label>
                <input
                  type="text"
                  value={formData.month}
                  onChange={(e) =>
                    setFormData({ ...formData, month: e.target.value })
                  }
                  placeholder="e.g., January 2024"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Total Amount
                </label>
                <input
                  type="number"
                  value={formData.total || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, total: Number(e.target.value) })
                  }
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-medium shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                Create Bill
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
        {filteredBills.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/40 py-12">
            <div className="rounded-full bg-slate-800/50 p-3">
              <Receipt className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No bills found</p>
          </div>
        ) : (
          filteredBills.map((bill) => {
            const paid = bill.payments?.reduce((s, p) => s + p.amount, 0) || 0;
            const due = bill.total - paid;

            return (
              <div
                key={bill._id}
                className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl transition-all hover:shadow-emerald-500/10"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-100">
                      {bill.month}
                    </h3>
                    <p className="text-sm text-slate-400">
                      {bill.student?.name || "Unknown"} • {bill.student?.email}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      bill.status === "paid"
                        ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                        : "border-amber-500/30 bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {bill.status === "paid" && (
                      <CheckCircle className="mr-1 inline h-3 w-3" />
                    )}
                    {bill.status === "pending" && (
                      <Clock className="mr-1 inline h-3 w-3" />
                    )}
                    {bill.status}
                  </span>
                </div>

                <div className="space-y-2 rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Total Bill</span>
                    <span className="font-semibold text-slate-100">
                      ₹{bill.total.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Paid</span>
                    <span className="font-semibold text-emerald-400">
                      ₹{paid.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-700/50 pt-2">
                    <span className="font-semibold text-slate-200">Due</span>
                    <span
                      className={`text-lg font-bold ${
                        due > 0 ? "text-amber-400" : "text-emerald-400"
                      }`}
                    >
                      ₹{due.toFixed(2)}
                    </span>
                  </div>
                </div>

                {bill.payments && bill.payments.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-medium text-slate-300">
                      Payment History
                    </p>
                    <div className="space-y-1">
                      {bill.payments.map((payment, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2 text-sm"
                        >
                          <span className="text-slate-400">
                            {new Date(payment.date).toLocaleDateString()} •{" "}
                            {payment.method}
                          </span>
                          <span className="font-semibold text-emerald-400">
                            ₹{payment.amount.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {canPay && due > 0 && (
                  <>
                    {showPaymentForm === bill._id ? (
                      <form
                        onSubmit={(e) => handleAddPayment(e, bill._id)}
                        className="mt-4 space-y-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4"
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="number"
                            value={paymentData.amount || ""}
                            onChange={(e) =>
                              setPaymentData({
                                ...paymentData,
                                amount: Number(e.target.value),
                              })
                            }
                            placeholder="Amount"
                            min="0"
                            step="0.01"
                            max={due}
                            className="rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-slate-100"
                            required
                          />
                          <select
                            value={paymentData.method}
                            onChange={(e) =>
                              setPaymentData({
                                ...paymentData,
                                method: e.target.value,
                              })
                            }
                            className="rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-slate-100"
                          >
                            <option value="cash">Cash</option>
                            <option value="card">Card</option>
                            <option value="upi">UPI</option>
                            <option value="bank_transfer">Bank Transfer</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 font-medium"
                          >
                            Add Payment
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPaymentForm(null)}
                            className="rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => setShowPaymentForm(bill._id)}
                        className="mt-4 w-full rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg hover:shadow-xl active:scale-[0.98]"
                      >
                        <CreditCard className="mr-2 inline h-4 w-4" />
                        Add Payment
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
