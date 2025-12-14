import {
  AlertTriangle,
  Loader2,
  Package,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AIMealSuggestions from "../components/AIMealSuggestions";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface InventoryItem {
  _id: string;
  itemName: string;
  qty: number;
  unit: string;
  lastUpdated: string;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    itemName: "",
    qty: 0,
    unit: "kg",
  });
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const res = await api.get("/inventory");
      setInventory(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/inventory", formData);
      toast.success("Item added successfully!");
      setShowCreateForm(false);
      setFormData({ itemName: "", qty: 0, unit: "kg" });
      loadInventory();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create item");
    }
  };

  const handleUpdate = async (id: string, qty: number) => {
    try {
      await api.patch(`/inventory/${id}`, { qty });
      toast.success("Stock updated!");
      loadInventory();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update inventory");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    try {
      await api.delete(`/inventory/${id}`);
      toast.success("Item deleted!");
      loadInventory();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete item");
    }
  };

  const filteredInventory = inventory.filter((item) =>
    item.itemName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canManage = user?.role === "manager" || user?.role === "student_rep";
  const lowStockItems = inventory.filter((item) => item.qty < 10);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Ingredients</h2>
          <p className="text-sm text-slate-400">
            {canManage
              ? "Manage available ingredients for meal planning"
              : "View available ingredients in the mess"}
          </p>
        </div>
        {canManage && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowAISuggestions(true)}
              className="flex items-center gap-2 rounded-lg border border-purple-600/50 bg-gradient-to-r from-purple-600/20 to-pink-600/20 px-4 py-2 font-medium text-purple-300 shadow-lg hover:shadow-purple-500/30 transition-all active:scale-[0.98]"
            >
              <Sparkles className="h-5 w-5" />
              AI Meal Ideas
            </button>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/50 active:scale-[0.98]"
            >
              <Plus className="h-5 w-5" />
              Add Ingredient
            </button>
          </div>
        )}
      </div>

      {lowStockItems.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-amber-400">
            <AlertTriangle className="h-5 w-5" />
            <p className="font-medium">Low Stock Alert</p>
          </div>
          <p className="mt-1 text-sm text-amber-300/80">
            {lowStockItems.length} item{lowStockItems.length > 1 ? "s" : ""}{" "}
            running low on stock
          </p>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search ingredients..."
          className="w-full rounded-lg border border-slate-700/50 bg-slate-800/50 py-3 pl-11 pr-4 text-slate-100 transition-all focus:border-emerald-500 focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      {showCreateForm && canManage && (
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Package className="h-5 w-5 text-emerald-400" />
            Add Ingredient
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Item Name
                </label>
                <input
                  type="text"
                  value={formData.itemName}
                  onChange={(e) =>
                    setFormData({ ...formData, itemName: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Quantity
                </label>
                <input
                  type="number"
                  value={formData.qty || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, qty: Number(e.target.value) })
                  }
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Unit
                </label>
                <select
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                >
                  <option value="kg">kg</option>
                  <option value="ltr">ltr</option>
                  <option value="pcs">pcs</option>
                  <option value="box">box</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-medium shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                Add Item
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredInventory.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/40 py-12">
            <div className="rounded-full bg-slate-800/50 p-3">
              <Package className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No ingredients found</p>
          </div>
        ) : (
          filteredInventory.map((item) => (
            <div
              key={item._id}
              className={`rounded-xl border bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-5 shadow-xl transition-all hover:shadow-emerald-500/10 ${
                item.qty < 10 ? "border-amber-500/30" : "border-slate-700/50"
              }`}
            >
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-100">
                    {item.itemName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Updated {new Date(item.lastUpdated).toLocaleDateString()}
                  </p>
                </div>
                {item.qty < 10 && (
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                )}
              </div>

              <div className="mb-4 rounded-lg bg-slate-800/40 p-3 text-center">
                <p className="text-sm text-slate-400">Current Stock</p>
                <p className="text-2xl font-bold text-emerald-400">
                  {item.qty}{" "}
                  <span className="text-base text-slate-400">{item.unit}</span>
                </p>
              </div>

              {canManage && (
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="New qty"
                    min="0"
                    step="0.01"
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const input = e.target as HTMLInputElement;
                        handleUpdate(item._id, Number(input.value));
                        input.value = "";
                      }
                    }}
                  />
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* AI Meal Suggestions Modal */}
      <AIMealSuggestions
        isOpen={showAISuggestions}
        onClose={() => setShowAISuggestions(false)}
      />
    </div>
  );
}
