import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Copy,
  MessageCircle,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { WeeklyReportEntry } from '../types/inventory';
import { copyTextToClipboard } from '../utils/clipboard';
import { buildWhatsAppShareUrl } from '../utils/reportFormatter';

interface HistoryViewProps {
  history: WeeklyReportEntry[];
  onDeleteEntry: (id: string) => void;
  onRestoreCounts: (entry: WeeklyReportEntry) => void;
  onGoToEntry: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onDeleteEntry,
  onRestoreCounts,
  onGoToEntry,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    history[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WeeklyReportEntry | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<WeeklyReportEntry | null>(null);

  const handleCopy = async (entry: WeeklyReportEntry) => {
    const ok = await copyTextToClipboard(entry.reportText);
    if (ok) {
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === entry.id ? null : current));
      }, 2500);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#0E423C] tracking-wide">
            The Venue Alharithia Hotel · Submitted Archive
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Weekly Inventory History
          </h1>
        </div>

        <p className="text-xs sm:text-sm font-medium text-slate-500 tabular-nums">
          {history.length} {history.length === 1 ? 'saved report' : 'saved reports'}
        </p>
      </section>

      {history.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="w-12 h-12 rounded-2xl bg-[#ECF4F2] text-[#0E423C] flex items-center justify-center mx-auto">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
            No saved weekly reports yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            After entering your store quantities, tap Generate Weekly Report and save it to keep a permanent weekly log you can view or re-copy anytime.
          </p>
          <button
            type="button"
            onClick={onGoToEntry}
            className="mt-5 inline-flex items-center justify-center px-5 h-11 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] text-white text-sm font-semibold cursor-pointer"
          >
            Go to Weekly Entry
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {history.map((entry) => {
            const isExpanded = expandedId === entry.id;
            const isCopied = copiedId === entry.id;
            const timeLabel = new Intl.DateTimeFormat('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            }).format(new Date(entry.createdAt));

            return (
              <article
                key={entry.id}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-slate-300 transition-colors"
              >
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                        {entry.dateLabel}
                      </h2>
                      <span className="text-xs text-slate-400 tabular-nums">
                        · Saved at {timeLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm tabular-nums pt-0.5">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        {entry.inStockCount} In Stock
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-red-700 font-medium">
                        <AlertCircle className="w-4 h-4" />
                        {entry.outOfStockCount} Out of Stock (0)
                      </span>
                      <span className="text-slate-500">
                        {entry.totalItemsCount} Total Items
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(entry)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 h-11 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#0E423C] hover:bg-[#092E2A] text-white'
                      }`}
                    >
                      {isCopied ? (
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
                      href={buildWhatsAppShareUrl(entry.reportText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 h-11 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={() => setRestoreTarget(entry)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-slate-500" />
                      Load Counts
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : entry.id)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center justify-center gap-1 px-3 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          Hide
                          <ChevronUp className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          View
                          <ChevronDown className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      aria-label={`Delete report from ${entry.dateLabel}`}
                      className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/60">
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-xl p-4">
                      {entry.reportText}
                    </pre>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Restore Counts Confirmation */}
      {restoreTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Load counts from {restoreTarget.dateLabel}?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              This will update your current Weekly Entry quantities to match this saved report for items still in your master list.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="px-4 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRestoreCounts(restoreTarget);
                  setRestoreTarget(null);
                }}
                className="px-4 h-11 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] text-white text-sm font-semibold cursor-pointer"
              >
                Load Counts
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete History Entry Confirmation */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Delete saved report?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Remove the saved report for {deleteTarget.dateLabel} from your history log?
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
                  onDeleteEntry(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Delete Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
