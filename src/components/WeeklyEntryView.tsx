import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { CategoryName, InventoryItem } from '../types/inventory';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  formatReportDate,
  generateWeeklyReportText,
  getOrderedCategories,
} from '../utils/reportFormatter';
import { HOTEL_LOGO_PATH } from './Header';

interface WeeklyEntryViewProps {
  items: InventoryItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onResetAllQuantities: () => void;
  onGenerateReport: () => void;
  onGoToManage: () => void;
}

type StockFilter = 'all' | 'in_stock' | 'out_of_stock';

export const WeeklyEntryView: React.FC<WeeklyEntryViewProps> = ({
  items,
  onUpdateQuantity,
  onResetAllQuantities,
  onGenerateReport,
  onGoToManage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [quickCopied, setQuickCopied] = useState(false);

  const categories = useMemo(() => getOrderedCategories(items), [items]);

  const inStockCount = useMemo(
    () => items.filter((item) => item.quantity > 0).length,
    [items]
  );
  const outOfStockCount = useMemo(
    () => items.filter((item) => item.quantity === 0).length,
    [items]
  );
  const stockCoveragePct = useMemo(
    () => (items.length > 0 ? Math.round((inStockCount / items.length) * 100) : 0),
    [inStockCount, items.length]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }
      if (stockFilter === 'in_stock' && item.quantity === 0) {
        return false;
      }
      if (stockFilter === 'out_of_stock' && item.quantity > 0) {
        return false;
      }
      if (query) {
        const matchName = item.name.toLowerCase().includes(query);
        const matchCategory = item.category.toLowerCase().includes(query);
        const matchUnit = item.unit?.toLowerCase().includes(query);
        return matchName || matchCategory || matchUnit;
      }
      return true;
    });
  }, [items, searchQuery, selectedCategory, stockFilter]);

  const groupedItems = useMemo(() => {
    const groups: Array<{ category: CategoryName; items: InventoryItem[] }> = [];
    for (const category of categories) {
      const catItems = filteredItems.filter((item) => item.category === category);
      if (catItems.length > 0) {
        groups.push({ category, items: catItems });
      }
    }
    return groups;
  }, [categories, filteredItems]);

  const todayLabel = useMemo(() => formatReportDate(new Date()), []);

  const handleNumberChange = (id: string, rawValue: string) => {
    if (rawValue === '') {
      onUpdateQuantity(id, 0);
      return;
    }
    const parsed = parseInt(rawValue, 10);
    if (!Number.isNaN(parsed)) {
      onUpdateQuantity(id, Math.max(0, parsed));
    }
  };

  const handleQuickCopy = async () => {
    const text = generateWeeklyReportText(items, new Date(), true);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setQuickCopied(true);
      window.setTimeout(() => setQuickCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Executive Hospitality Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0E423C] via-[#124E47] to-[#082B27] text-white p-5 sm:p-7 shadow-[0_10px_30px_rgba(14,66,60,0.16)]">
        {/* Subtle architectural geometric diagonal accent echoing the hotel logo */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 200"
          className="pointer-events-none absolute right-0 top-0 h-full w-64 opacity-[0.07]"
          fill="none"
        >
          <path d="M120 0L210 200L320 0H265L208 128L152 0H120Z" fill="white" />
        </svg>

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            {!logoError ? (
              <img
                src={HOTEL_LOGO_PATH}
                alt="The Venue Alharithia Hotel"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover bg-[#EAECEB] border border-white/25 shadow-md shrink-0"
              />
            ) : (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center font-display font-bold text-lg shrink-0">
                TV
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs sm:text-[13px] font-medium text-[#D7C49E] tracking-wide">
                The Venue Alharithia Hotel · {todayLabel}
              </p>
              <h1 className="mt-1 text-xl sm:text-2xl lg:text-[28px] font-bold tracking-tight text-white leading-tight text-balance">
                Housekeeping Store Weekly Inventory
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl bg-white/10 hover:bg-white/18 active:scale-[0.98] border border-white/20 text-white text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <RotateCcw className="w-4 h-4 text-white/80" />
              Reset All to 0
            </button>

            <button
              type="button"
              onClick={onGenerateReport}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-white hover:bg-[#ECF4F2] active:scale-[0.98] text-[#0E423C] text-xs sm:text-sm font-bold transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <FileText className="w-4 h-4" />
              Generate Weekly Report
            </button>
          </div>
        </div>
      </section>

      {/* Live Counter KPI Strip */}
      <section aria-label="Stock summary" className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() =>
            setStockFilter((prev) => (prev === 'in_stock' ? 'all' : 'in_stock'))
          }
          className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
            stockFilter === 'in_stock'
              ? 'bg-emerald-50/80 border-emerald-400 shadow-[0_4px_12px_rgba(16,185,129,0.08)]'
              : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-[0_1px_3px_rgba(15,23,42,0.03)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-600">
              In Stock Items
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {inStockCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {stockFilter === 'in_stock' ? 'Active filter' : `${stockCoveragePct}% stocked`}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStockFilter((prev) => (prev === 'out_of_stock' ? 'all' : 'out_of_stock'))
          }
          className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
            stockFilter === 'out_of_stock'
              ? 'bg-red-50/85 border-red-400 shadow-[0_4px_12px_rgba(239,68,68,0.08)]'
              : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-[0_1px_3px_rgba(15,23,42,0.03)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-600">
              Out of Stock (0) Items
            </span>
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-red-700 tabular-nums">
              {outOfStockCount}
            </span>
            <span className="text-xs text-red-600/80 tabular-nums">
              {stockFilter === 'out_of_stock' ? 'Active filter' : 'Needs restock'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter('all')}
          className={`col-span-2 sm:col-span-1 text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
            stockFilter === 'all'
              ? 'bg-white border-[#0E423C]/45 shadow-[0_4px_12px_rgba(14,66,60,0.06)]'
              : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-[0_1px_3px_rgba(15,23,42,0.03)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-slate-600">
              Total Store Catalog
            </span>
            <Layers className="w-4 h-4 text-[#0E423C] shrink-0" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {items.length}
              </span>
              <span className="text-xs text-slate-500">
                {categories.length} categories
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0E423C] tabular-nums">
              {stockCoveragePct}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0E423C] transition-all duration-300"
              style={{ width: `${stockCoveragePct}%` }}
            />
          </div>
        </button>
      </section>

      {/* Search & Category Filter Console */}
      <section className="space-y-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/85 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quick search items (e.g., R1, Slippers, Tissue)..."
              aria-label="Search inventory items"
              className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E423C] focus:border-transparent transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {stockFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setStockFilter('all')}
              className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Show All Quantities
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Category filter"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5 pb-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'ALL'}
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
              selectedCategory === 'ALL'
                ? 'bg-[#0E423C] text-white shadow-xs'
                : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            All ({items.length})
          </button>

          {categories.map((category) => {
            const count = items.filter((i) => i.category === category).length;
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
                  isActive
                    ? 'bg-[#0E423C] text-white shadow-xs'
                    : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Grouped Item Grid */}
      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <p className="text-base font-semibold text-slate-900">
            No items in your master list yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Add items in the Manage Items tab to start counting your weekly store inventory.
          </p>
          <button
            type="button"
            onClick={onGoToManage}
            className="mt-4 inline-flex items-center justify-center px-5 h-11 rounded-xl bg-[#0E423C] text-white text-sm font-medium hover:bg-[#092E2A] cursor-pointer"
          >
            Go to Manage Items
          </button>
        </div>
      ) : groupedItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <p className="text-base font-semibold text-slate-900">
            No matching items found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
              setStockFilter('all');
            }}
            className="mt-4 inline-flex items-center justify-center px-4 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-7">
          {groupedItems.map((group) => {
            const groupInStock = group.items.filter((i) => i.quantity > 0).length;
            const groupPct = Math.round((groupInStock / group.items.length) * 100);
            return (
              <section key={group.category} className="space-y-3.5">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200/90 pb-2.5 px-1">
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    {group.category}
                  </h2>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block w-20 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0E423C] transition-all duration-300"
                        style={{ width: `${groupPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                      {groupInStock} / {group.items.length} in stock
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {group.items.map((item) => {
                    const isOut = item.quantity === 0;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)] ${
                          isOut
                            ? 'bg-white border-red-200/90 hover:border-red-300'
                            : 'bg-white border-slate-200/90 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-[15px] leading-snug text-slate-900 break-words">
                              {item.name}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              {item.category}
                              {item.unit ? ` · ${item.unit}` : ''}
                            </p>
                          </div>

                          {isOut ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 border border-red-200/80 text-red-700 text-xs font-medium whitespace-nowrap shrink-0">
                              <AlertCircle className="w-3.5 h-3.5" />
                              0 · Out of stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-medium whitespace-nowrap shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              In stock
                            </span>
                          )}
                        </div>

                        {/* Unified Tactile Stepper Dock */}
                        <div
                          className={`flex items-center gap-1.5 p-1 rounded-xl border transition-colors ${
                            isOut
                              ? 'bg-red-50/40 border-red-200/75'
                              : 'bg-slate-50/90 border-slate-200/90'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))
                            }
                            disabled={item.quantity === 0}
                            aria-label={`Decrease quantity for ${item.name}`}
                            className="w-12 h-11 rounded-lg border border-slate-200/90 bg-white hover:bg-slate-100 active:scale-95 disabled:opacity-40 disabled:active:scale-100 flex items-center justify-center text-slate-700 transition-all shrink-0 shadow-[0_1px_1px_rgba(15,23,42,0.03)] cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C]"
                          >
                            <Minus className="w-4.5 h-4.5" />
                          </button>

                          <div className="relative flex-1 flex items-center justify-center">
                            <input
                              type="number"
                              min={0}
                              inputMode="numeric"
                              value={item.quantity}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => handleNumberChange(item.id, e.target.value)}
                              aria-label={`Quantity for ${item.name}`}
                              className={`w-full h-11 px-2 rounded-lg bg-transparent text-center font-mono text-lg font-bold tabular-nums focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0E423C] transition-colors ${
                                isOut ? 'text-red-700' : 'text-slate-900'
                              }`}
                            />
                            {item.unit && (
                              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400 hidden sm:inline">
                                {item.unit}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            aria-label={`Increase quantity for ${item.name}`}
                            className="w-12 h-11 rounded-lg bg-[#0E423C] hover:bg-[#092E2A] active:scale-95 flex items-center justify-center text-white transition-all shrink-0 shadow-[0_1px_3px_rgba(14,66,60,0.25)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] focus-visible:ring-offset-1"
                          >
                            <Plus className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* End-of-List Report Action Card */}
      {items.length > 0 && (
        <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Finished updating this week's stock?
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500 tabular-nums">
              {inStockCount} items in stock · {outOfStockCount} items out of stock (0 qty) ready to copy or share.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleQuickCopy}
              className={`inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                quickCopied
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
              }`}
            >
              {quickCopied ? (
                <>
                  <Check className="w-4 h-4" />
                  Message Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Quick Copy Message
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onGenerateReport}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] active:scale-[0.98] text-white text-sm font-semibold transition-all shadow-[0_2px_6px_rgba(14,66,60,0.2)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Preview &amp; Share Report
            </button>
          </div>
        </section>
      )}

      {/* Confirmation Modal for Resetting All Quantities */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl">
            <h3
              id="reset-dialog-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              Reset all stock counts to 0?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              This will set the quantity of all {items.length} items back to 0 so you can start a fresh weekly count. Your master item list and saved history reports will not be affected.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAllQuantities();
                  setConfirmResetOpen(false);
                }}
                className="px-4 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Reset Counts to 0
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
