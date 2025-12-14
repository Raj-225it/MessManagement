import {
  CheckCircle,
  Clock,
  CreditCard,
  Eye,
  Loader2,
  Plus,
  Receipt,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface Payment {
  _id: string;
  amount: number;
  date: string;
  method: string;
  transactionId?: string;
  screenshot?: string;
  submittedBy?: { name: string; email: string };
  verifiedBy?: { name: string; email: string };
  verifiedAt?: string;
  status: "pending" | "verified" | "rejected";
  rejectionReason?: string;
}

interface Bill {
  _id: string;
  student: { _id: string; name: string; email: string } | null;
  month: string;
  total: number;
  status: "pending" | "paid" | "partial" | "submitted" | "rejected";
  payments: Payment[];
  createdAt: string;
}

export default function BillingPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState<string | null>(null);
  const [showScreenshotModal, setShowScreenshotModal] = useState<string | null>(
    null
  );
  const [formData, setFormData] = useState({
    studentId: "",
    month: "",
    total: 0,
  });
  const [paymentData, setPaymentData] = useState({
    amount: 0,
    method: "upi",
    transactionId: "",
    screenshot: null as File | null,
  });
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
      toast.error("Failed to load bills");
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
      toast.success("Bill created successfully");
      loadBills();
    } catch (err) {
      console.error("Failed to create bill", err);
      toast.error("Failed to create bill");
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent, billId: string) => {
    e.preventDefault();

    if (!paymentData.screenshot) {
      toast.error("Please upload a payment screenshot");
      return;
    }

    if (paymentData.screenshot.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("amount", paymentData.amount.toString());
    formDataToSend.append("method", paymentData.method);
    formDataToSend.append("transactionId", paymentData.transactionId);
    formDataToSend.append("screenshot", paymentData.screenshot);

    try {
      await api.post(`/bills/${billId}/submit-payment`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setShowPaymentForm(null);
      setPaymentData({
        amount: 0,
        method: "upi",
        transactionId: "",
        screenshot: null,
      });
      toast.success("Payment submitted for verification");
      loadBills();
    } catch (err: any) {
      console.error("Failed to submit payment", err);
      toast.error(err.response?.data?.message || "Failed to submit payment");
    }
  };

  const handleVerifyPayment = async (billId: string, paymentId: string) => {
    try {
      await api.patch(`/bills/${billId}/payment/${paymentId}/verify`);
      toast.success("Payment verified successfully");
      loadBills();
    } catch (err: any) {
      console.error("Failed to verify payment", err);
      toast.error(err.response?.data?.message || "Failed to verify payment");
    }
  };

  const handleRejectPayment = async (billId: string, paymentId: string) => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;

    try {
      await api.patch(`/bills/${billId}/payment/${paymentId}/reject`, {
        reason,
      });
      toast.success("Payment rejected");
      loadBills();
    } catch (err: any) {
      console.error("Failed to reject payment", err);
      toast.error(err.response?.data?.message || "Failed to reject payment");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPaymentData({ ...paymentData, screenshot: e.target.files[0] });
    }
  };

  const filteredBills = bills.filter((bill) =>
    filter === "all" ? true : bill.status === filter
  );

  const canCreate = user?.role === "manager";
  const canVerify = user?.role === "manager" || user?.role === "student_rep";

  const statusCounts = {
    all: bills.length,
    pending: bills.filter((b) => b.status === "pending").length,
    submitted: bills.filter((b) => b.status === "submitted").length,
    paid: bills.filter((b) => b.status === "paid").length,
  };

  const totalDue = bills
    .filter((b) => b.status === "pending" || b.status === "submitted")
    .reduce((sum, b) => {
      const paid =
        b.payments
          ?.filter((p) => p.status === "verified")
          .reduce((s, p) => s + p.amount, 0) || 0;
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
            Manage mess bills and payment verification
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
        {(["all", "pending", "submitted", "paid"] as const).map((status) => (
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
              {statusCounts[status] || 0}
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
            if (!bill.student) return null;

            const totalPaid =
              bill.payments
                ?.filter((p) => p.status === "verified")
                .reduce((s, p) => s + p.amount, 0) || 0;
            const due = bill.total - totalPaid;
            // Students and Student Reps can submit payment for their own bills
            const isOwner = bill.student._id === user?._id;
            const canSubmitPayment =
              (user?.role === "student" || user?.role === "student_rep") &&
              isOwner;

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
                      {bill.student?.name || "Unknown Student"} •{" "}
                      {bill.student?.email || "N/A"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      bill.status === "paid"
                        ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                        : bill.status === "submitted"
                        ? "border-blue-500/30 bg-blue-500/20 text-blue-300"
                        : "border-amber-500/30 bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {bill.status === "paid" && (
                      <CheckCircle className="mr-1 inline h-3 w-3" />
                    )}
                    {bill.status !== "paid" && (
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
                    <span className="text-slate-400">Verified Payments</span>
                    <span className="font-semibold text-emerald-400">
                      ₹{totalPaid.toFixed(2)}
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
                    <div className="space-y-2">
                      {bill.payments.map((payment) => (
                        <div
                          key={payment._id}
                          className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-200">
                                  ₹{payment.amount.toFixed(2)}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                    payment.status === "verified"
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : payment.status === "rejected"
                                      ? "bg-red-500/20 text-red-300"
                                      : "bg-amber-500/20 text-amber-300"
                                  }`}
                                >
                                  {payment.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-400">
                                {new Date(payment.date).toLocaleDateString()} •{" "}
                                {payment.method}
                                {payment.transactionId &&
                                  ` • ID: ${payment.transactionId}`}
                              </p>
                              {payment.submittedBy && (
                                <p className="mt-1 text-xs text-slate-500">
                                  By: {payment.submittedBy.name}
                                </p>
                              )}
                              {payment.rejectionReason && (
                                <p className="mt-1 text-xs text-red-400">
                                  Reason: {payment.rejectionReason}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              {payment.screenshot && (
                                <button
                                  onClick={() =>
                                    setShowScreenshotModal(payment.screenshot!)
                                  }
                                  className="rounded-lg bg-slate-700/50 p-2 text-slate-300 hover:bg-slate-700"
                                  title="View Screenshot"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              )}
                              {canVerify && payment.status === "pending" && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleVerifyPayment(bill._id, payment._id)
                                    }
                                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                                  >
                                    Verify
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleRejectPayment(bill._id, payment._id)
                                    }
                                    className="rounded-lg bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Submission Form - Show for students/reps who own the bill and have amount due */}
                {canSubmitPayment && due > 0 && (
                  <>
                    {showPaymentForm === bill._id ? (
                      <div className="mt-4 w-full rounded-lg border border-emerald-700/50 bg-gradient-to-br from-slate-800/90 to-emerald-900/20 p-4">
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-400">
                          <Upload className="h-5 w-5 text-emerald-400" />
                          Submit Payment Proof
                        </h4>
                        <p className="mb-4 text-xs leading-relaxed text-slate-400">
                          📋 After making your payment via UPI/Bank Transfer,
                          upload the transaction screenshot and details below
                          for verification.
                        </p>
                        <form
                          onSubmit={(e) => handleSubmitPayment(e, bill._id)}
                          className="space-y-3"
                        >
                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-300">
                              Amount Paid (₹) *
                            </label>
                            <input
                              type="number"
                              value={paymentData.amount || ""}
                              onChange={(e) =>
                                setPaymentData({
                                  ...paymentData,
                                  amount: Number(e.target.value),
                                })
                              }
                              min="0"
                              step="0.01"
                              max={due}
                              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                              placeholder="Enter amount"
                              required
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-300">
                              Payment Method *
                            </label>
                            <select
                              value={paymentData.method}
                              onChange={(e) =>
                                setPaymentData({
                                  ...paymentData,
                                  method: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                            >
                              <option value="upi">UPI</option>
                              <option value="bank_transfer">
                                Bank Transfer
                              </option>
                              <option value="cash">Cash</option>
                              <option value="card">Card</option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-300">
                              Transaction ID / Reference Number *
                            </label>
                            <input
                              type="text"
                              value={paymentData.transactionId}
                              onChange={(e) =>
                                setPaymentData({
                                  ...paymentData,
                                  transactionId: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                              placeholder="e.g., UPI123456789 or NEFT0001234"
                              required
                            />
                            <p className="mt-1 text-xs text-slate-500">
                              Enter the transaction ID from your payment app
                            </p>
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-300">
                              Payment Screenshot / Receipt *
                            </label>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleFileChange}
                              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100 file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-emerald-600 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-emerald-700"
                              required
                            />
                            {paymentData.screenshot && (
                              <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
                                <CheckCircle className="h-3 w-3" />
                                {paymentData.screenshot.name}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-slate-500">
                              Upload screenshot from payment app (max 5MB)
                            </p>
                          </div>

                          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
                            <p className="text-xs leading-relaxed text-amber-300">
                              ⚠️ <strong>Important:</strong> Make sure your
                              payment is successful before submitting. Upload a
                              clear screenshot showing the transaction details.
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-3 py-2.5 text-sm font-semibold shadow-lg hover:shadow-xl active:scale-[0.98]"
                            >
                              Submit for Verification
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowPaymentForm(null)}
                              className="rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setShowPaymentForm(bill._id);
                          setPaymentData({
                            amount: due,
                            method: "upi",
                            transactionId: "",
                            screenshot: null,
                          });
                        }}
                        className="mt-4 flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 text-sm font-semibold shadow-lg hover:shadow-xl active:scale-[0.98]"
                      >
                        <CreditCard className="h-4 w-4" />
                        Submit Payment Proof
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {showScreenshotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setShowScreenshotModal(null)}
        >
          <div className="relative max-h-[90vh] max-w-4xl overflow-auto">
            <button
              onClick={() => setShowScreenshotModal(null)}
              className="absolute right-2 top-2 rounded-full bg-slate-900/90 p-2 text-white hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={showScreenshotModal}
              alt="Payment Screenshot"
              className="max-w-full rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
