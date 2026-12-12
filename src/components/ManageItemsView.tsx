import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { COMMON_UNITS, DEFAULT_CATEGORIES } from '../data/masterItems';
import { CategoryName, InventoryItem, WeeklyReportEntry } from '../types/inventory';
import { getOrderedCategories } from '../utils/reportFormatter';
import { buildBackupPayload, parseBackupPayload } from '../utils/storage';

interface ManageItemsViewProps {
  items: InventoryItem[];
  history: WeeklyReportEntry[];
  onAddItem: (data: { name: string; category: CategoryName; unit: string; quantity: number }) => void;
  onEditItem: (
    id: string,
    data: { name: string; category: CategoryName; unit: string }
  ) => void;
  onDeleteItem: (id: string) => void;
  onImportBackup: (data: {
    items: InventoryItem[];
    history?: WeeklyReportEntry[];
  }) => void;
  onRestoreDefaults: () => void;
}

const CUSTOM_CATEGORY_VALUE = '__CUSTOM_CATEGORY__';

export const ManageItemsView: React.FC<ManageItemsViewProps> = ({
  items,
  history,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onImportBackup,
  onRestoreDefaults,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [categorySelect, setCategorySelect] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [unit, setUnit] = useState('');
  const [initialQty, setInitialQty] = useState('0');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allCategories = useMemo(() => {
    const combined = new Set<string>([...DEFAULT_CATEGORIES, ...getOrderedCategories(items)]);
    return Array.from(combined);
  }, [items]);

  const orderedCategories = useMemo(() => getOrderedCategories(items), [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.unit && item.unit.toLowerCase().includes(query))
      );
    });
  }, [items, searchQuery, selectedCategory]);

  const groupedItems = useMemo(() => {
    const groups: Array<{ category: CategoryName; items: InventoryItem[] }> = [];
    for (const category of orderedCategories) {
      const catItems = filteredItems.filter((i) => i.category === category);
      if (catItems.length > 0) {
        groups.push({ category, items: catItems });
      }
    }
    return groups;
  }, [orderedCategories, filteredItems]);

  const openAddForm = () => {
    setEditingItem(null);
    setItemName('');
    setCategorySelect(
      selectedCategory !== 'ALL' ? selectedCategory : DEFAULT_CATEGORIES[0]
    );
    setCustomCategory('');
    setUnit('');
    setInitialQty('0');
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (item: InventoryItem) => {
    setEditingItem(item);
    setItemName(item.name);
    if (allCategories.includes(item.category)) {
      setCategorySelect(item.category);
      setCustomCategory('');
    } else {
      setCategorySelect(CUSTOM_CATEGORY_VALUE);
      setCustomCategory(item.category);
    }
    setUnit(item.unit ?? '');
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = itemName.trim();
    if (!trimmedName) {
      setFormError('Please enter an item name.');
      return;
    }

    const resolvedCategory =
      categorySelect === CUSTOM_CATEGORY_VALUE
        ? customCategory.trim()
        : categorySelect;

    if (!resolvedCategory) {
      setFormError('Please select or enter a category name.');
      return;
    }

    const trimmedUnit = unit.trim();

    if (editingItem) {
      onEditItem(editingItem.id, {
        name: trimmedName,
        category: resolvedCategory,
        unit: trimmedUnit,
      });
      setFeedbackBanner({
        type: 'success',
        message: `Updated "${trimmedName}".`,
      });
    } else {
      const parsedQty = Math.max(0, Math.floor(Number(initialQty) || 0));
      onAddItem({
        name: trimmedName,
        category: resolvedCategory,
        unit: trimmedUnit,
        quantity: parsedQty,
      });
      setFeedbackBanner({
        type: 'success',
        message: `Added "${trimmedName}" to ${resolvedCategory}.`,
      });
    }

    setFormOpen(false);
  };

  const handleExportJson = () => {
    const payload = buildBackupPayload(items, history);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hk-inventory-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedbackBanner({
      type: 'success',
      message: 'Exported JSON backup file.',
    });
  };

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupPayload(text);
      onImportBackup(parsed);
      setFeedbackBanner({
        type: 'success',
        message: `Imported ${parsed.items.length} items${
          parsed.history ? ` and ${parsed.history.length} saved reports` : ''
        } from backup.`,
      });
    } catch (err) {
      setFeedbackBanner({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Could not read that JSON backup file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Executive Header Strip */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0E423C] tracking-wide">
            The Venue Alharithia Hotel · Master Store Catalog
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Manage Store Items
          </h1>
          <p className="mt-1 text-sm text-slate-500 tabular-nums">
            {items.length} active items across {orderedCategories.length} categories · Auto-saved locally
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 px-4.5 h-11 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] active:scale-[0.98] text-white text-sm font-semibold transition-all shadow-[0_2px_6px_rgba(14,66,60,0.22)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            Add New Item
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-2 px-3.5 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-3.5 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            Import JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setRestoreConfirmOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-3.5 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            Restore Defaults
          </button>
        </div>
      </section>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm shadow-xs ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Dismiss message"
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Category Filter Console */}
      <section className="space-y-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/85 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter master items by name, category, or unit..."
            aria-label="Filter master items"
            className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E423C] focus:border-transparent transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5 pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-[#0E423C] text-white shadow-xs'
                : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            All ({items.length})
          </button>
          {orderedCategories.map((cat) => {
            const count = items.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0E423C] text-white shadow-xs'
                    : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Master Item List */}
      {groupedItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <p className="text-base font-semibold text-slate-900">No items found</p>
          <p className="mt-1 text-sm text-slate-500">
            Add a new item or clear your search filter.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="mt-4 inline-flex items-center gap-2 px-4 h-11 rounded-xl bg-[#0E423C] text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Item
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedItems.map((group) => (
            <section key={group.category} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-200/90 pb-2 px-1">
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                  {group.category}
                </h2>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {group.items.length} items
                </span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-100 overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                {group.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm sm:text-[15px] font-semibold text-slate-900 break-words">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {item.category}
                        {item.unit ? ` · Unit: ${item.unit}` : ''}
                        {` · Current Qty: ${item.quantity}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        aria-label={`Edit ${item.name}`}
                        className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.name}`}
                        className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Add / Edit Item Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-form-title"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <h3
                id="item-form-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                {editingItem ? 'Edit Master Item' : 'Add New Master Item'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close form"
                className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="mt-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="item-name-input"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Item Name
                </label>
                <input
                  id="item-name-input"
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g., R5 (Room Freshener)"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E423C]"
                />
              </div>

              <div>
                <label
                  htmlFor="item-category-select"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="item-category-select"
                  value={categorySelect}
                  onChange={(e) => setCategorySelect(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E423C]"
                >
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CUSTOM_CATEGORY_VALUE}>+ Custom Category...</option>
                </select>
              </div>

              {categorySelect === CUSTOM_CATEGORY_VALUE && (
                <div>
                  <label
                    htmlFor="custom-category-input"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Custom Category Name
                  </label>
                  <input
                    id="custom-category-input"
                    type="text"
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g., Linen & Towels"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E423C]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="item-unit-input"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Unit <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  id="item-unit-input"
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g., pcs, bottles, packs, boxes, rolls"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E423C]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {COMMON_UNITS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setUnit(preset)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        unit === preset
                          ? 'bg-[#0E423C] text-white border-[#0E423C]'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                  {unit && (
                    <button
                      type="button"
                      onClick={() => setUnit('')}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {!editingItem && (
                <div>
                  <label
                    htmlFor="item-initial-qty"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Starting Quantity
                  </label>
                  <input
                    id="item-initial-qty"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={initialQty}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setInitialQty(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E423C]"
                  />
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 h-11 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingItem ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Item Confirmation */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Delete "{deleteTarget.name}"?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              This removes the item from your active master inventory list. Past reports in History remain unchanged.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(deleteTarget.id);
                  setFeedbackBanner({
                    type: 'success',
                    message: `Deleted "${deleteTarget.name}".`,
                  });
                  setDeleteTarget(null);
                }}
                className="px-4 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Delete Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Default Master List Confirmation */}
      {restoreConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Restore default master item list?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              This resets the catalog back to the original 49 pre-loaded hotel housekeeping items with quantity 0. Your saved History reports will stay intact.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRestoreConfirmOpen(false)}
                className="px-4 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRestoreDefaults();
                  setFeedbackBanner({
                    type: 'success',
                    message: 'Restored default 49-item master list.',
                  });
                  setRestoreConfirmOpen(false);
                }}
                className="px-4 h-11 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] text-white text-sm font-semibold cursor-pointer"
              >
                Restore Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
