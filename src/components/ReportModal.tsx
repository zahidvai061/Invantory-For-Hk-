import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { InventoryItem } from '../types/inventory';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  buildWhatsAppShareUrl,
  formatReportDate,
  generateWeeklyReportText,
} from '../utils/reportFormatter';

interface ReportModalProps {
  isOpen: boolean;
  items: InventoryItem[];
  onClose: () => void;
  onSaveToHistory: (payload: {
    dateLabel: string;
    inStockCount: number;
    outOfStockCount: number;
    totalItemsCount: number;
    reportText: string;
    itemsSnapshot: InventoryItem[];
  }) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  items,
  onClose,
  onSaveToHistory,
}) => {
  const [groupByCategory, setGroupByCategory] = useState(true);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const now = useMemo(() => new Date(), [isOpen]);
  const dateLabel = useMemo(() => formatReportDate(now), [now]);

  const inStockCount = useMemo(
    () => items.filter((item) => item.quantity > 0).length,
    [items]
  );
  const outOfStockCount = useMemo(
    () => items.filter((item) => item.quantity === 0).length,
    [items]
  );

  const reportText = useMemo(
    () => generateWeeklyReportText(items, now, groupByCategory),
    [items, now, groupByCategory]
  );

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
      setSaved(false);
    }
  }, [isOpen, groupByCategory]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(reportText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSave = () => {
    if (saved) return;
    onSaveToHistory({
      dateLabel,
      inStockCount,
      outOfStockCount,
      totalItemsCount: items.length,
      reportText,
      itemsSnapshot: items,
    });
    setSaved(true);
  };

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: 'Housekeeping Store Weekly Inventory',
        text: reportText,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl flex flex-col max-h-[92vh]"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200">
              <div>
                <h2
                  id="report-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-slate-900"
                >
                  Weekly Store Inventory Report
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-500 tabular-nums">
                  {dateLabel} · {inStockCount} In Stock · {outOfStockCount} Out of Stock (0 Qty)
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close report preview"
                className="w-10 h-10 rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formatting Option Bar */}
            <div className="px-5 sm:px-6 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={groupByCategory}
                  onChange={(e) => setGroupByCategory(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0E423C] cursor-pointer"
                />
                Group available stock by category
              </label>

              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  saved
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                    : 'bg-white border border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                {saved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4" />
                    Saved to History
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-4 h-4" />
                    Save to History
                  </>
                )}
              </button>
            </div>

            {/* Report Message Preview */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50/50">
              <pre className="w-full whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-800 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] select-all">
                {reportText}
              </pre>
            </div>

            {/* Action Buttons Footer */}
            <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-white rounded-b-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center justify-center gap-2 px-5 h-12 rounded-xl text-sm font-semibold transition-all flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0E423C] hover:bg-[#092E2A] active:scale-[0.99] text-white shadow-[0_2px_6px_rgba(14,66,60,0.2)]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Message
                  </>
                )}
              </button>

              <a
                href={buildWhatsAppShareUrl(reportText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 h-12 rounded-xl bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] text-white text-sm font-semibold transition-all flex-1 text-center shadow-[0_2px_6px_rgba(21,128,61,0.2)]"
              >
                <MessageCircle className="w-4 h-4" />
                Send via WhatsApp
              </a>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center justify-center gap-2 px-4 h-12 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold transition-all shrink-0 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
