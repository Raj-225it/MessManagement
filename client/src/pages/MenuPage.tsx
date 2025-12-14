import {
  Calendar,
  Loader2,
  Plus,
  Search,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AIMealSuggestions from "../components/AIMealSuggestions";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

interface Menu {
  _id: string;
  week: string;
  itemsByDay: Record<string, string[]>;
  createdAt: string;
}

export default function MenuPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newMenu, setNewMenu] = useState({
    week: "",
    itemsByDay: {
      monday: [] as string[],
      tuesday: [] as string[],
      wednesday: [] as string[],
      thursday: [] as string[],
      friday: [] as string[],
      saturday: [] as string[],
      sunday: [] as string[],
    },
  });
  const [currentDay, setCurrentDay] = useState("");
  const [currentItem, setCurrentItem] = useState("");
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      const res = await api.get("/menus");
      setMenus(res.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load menus");
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (currentDay && currentItem.trim()) {
      setNewMenu({
        ...newMenu,
        itemsByDay: {
          ...newMenu.itemsByDay,
          [currentDay]: [
            ...newMenu.itemsByDay[
              currentDay as keyof typeof newMenu.itemsByDay
            ],
            currentItem.trim(),
          ],
        },
      });
      setCurrentItem("");
    }
  };

  const handleRemoveItem = (day: string, index: number) => {
    setNewMenu({
      ...newMenu,
      itemsByDay: {
        ...newMenu.itemsByDay,
        [day]: newMenu.itemsByDay[
          day as keyof typeof newMenu.itemsByDay
        ].filter((_, i) => i !== index),
      },
    });
  };

  const handleCreateMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/menus", newMenu);
      toast.success("Menu created successfully!");
      setShowCreateForm(false);
      setNewMenu({
        week: "",
        itemsByDay: {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: [],
          saturday: [],
          sunday: [],
        },
      });
      loadMenus();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create menu");
    }
  };

  const filteredMenus = menus.filter((menu) =>
    menu.week.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canCreateMenu =
    user?.role === "manager" || user?.role === "student_rep";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm text-slate-400">Loading menus...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Weekly Menus</h2>
          <p className="text-sm text-slate-400">View meal plans for the week</p>
        </div>
        {canCreateMenu && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowAISuggestions(true)}
              className="flex items-center gap-2 rounded-lg border border-purple-600/50 bg-gradient-to-r from-purple-600/20 to-pink-600/20 px-4 py-2 font-medium text-purple-300 shadow-lg hover:shadow-purple-500/30 transition-all active:scale-[0.98]"
            >
              <Sparkles className="h-5 w-5" />
              AI Suggestions
            </button>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 font-medium shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/50 active:scale-[0.98]"
            >
              <Plus className="h-5 w-5" />
              Create Menu
            </button>
          </div>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search menus by week..."
          className="w-full rounded-lg border border-slate-700/50 bg-slate-800/50 py-3 pl-11 pr-4 text-slate-100 transition-all focus:border-emerald-500 focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      {showCreateForm && (
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Calendar className="h-5 w-5 text-emerald-400" />
            Create New Menu
          </h3>
          <form onSubmit={handleCreateMenu} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Week (e.g., "Week of Jan 1-7, 2024")
              </label>
              <input
                type="text"
                value={newMenu.week}
                onChange={(e) =>
                  setNewMenu({ ...newMenu, week: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100 transition-all focus:border-emerald-500 focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Week description"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Add Items by Day
              </label>
              <div className="flex gap-2">
                <select
                  value={currentDay}
                  onChange={(e) => setCurrentDay(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-slate-100"
                >
                  <option value="">Select Day</option>
                  <option value="monday">Monday</option>
                  <option value="tuesday">Tuesday</option>
                  <option value="wednesday">Wednesday</option>
                  <option value="thursday">Thursday</option>
                  <option value="friday">Friday</option>
                  <option value="saturday">Saturday</option>
                  <option value="sunday">Sunday</option>
                </select>
                <input
                  type="text"
                  value={currentItem}
                  onChange={(e) => setCurrentItem(e.target.value)}
                  placeholder="Item name"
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

            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(newMenu.itemsByDay).map(([day, items]) => (
                <div
                  key={day}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3"
                >
                  <p className="mb-2 text-sm font-semibold uppercase text-emerald-400">
                    {day}
                  </p>
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-500">No items yet</p>
                  ) : (
                    <ul className="space-y-1">
                      {items.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-slate-200">{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(day, i)}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-medium shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                Create Menu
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
        {filteredMenus.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/40 py-12">
            <div className="rounded-full bg-slate-800/50 p-3">
              <UtensilsCrossed className="h-8 w-8 text-slate-600" />
            </div>
            <p className="mt-3 text-slate-500">No menus found</p>
          </div>
        ) : (
          filteredMenus.map((menu) => (
            <div
              key={menu._id}
              className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-xl transition-all hover:shadow-emerald-500/10"
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-100">
                    {menu.week}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Created {new Date(menu.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Calendar className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {Object.entries(menu.itemsByDay || {}).map(([day, items]) => (
                  <div
                    key={day}
                    className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3"
                  >
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-emerald-400">
                      {day}
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-200">
                      {Array.isArray(items) && items.length > 0 ? (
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
                ))}
              </div>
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
