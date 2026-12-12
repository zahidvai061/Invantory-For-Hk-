import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { AppTab } from '../types/inventory';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onGenerateReport: () => void;
  historyCount: number;
}

export const HOTEL_LOGO_PATH =
  '/assets/aistudio/Screenshot_20261212_022306_com_android_chrome_ChromeTabbedActivity_1864ccf2.jpg';

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onGenerateReport,
  historyCount,
}) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-[68px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('entry')}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] rounded-xl py-1"
        >
          {!logoError ? (
            <img
              src={HOTEL_LOGO_PATH}
              alt="The Venue Alharithia Hotel Logo"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="w-9 h-9 md:w-10 md:h-10 rounded-xl object-cover border border-slate-200/90 bg-[#EAECEB] shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
            />
          ) : (
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[#0E423C] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              TV
            </div>
          )}
          <span className="font-display font-bold text-base md:text-[17px] tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Inventory for Hk
          </span>
        </button>

        {/* Zone 2: Segmented Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/70"
        >
          <button
            type="button"
            onClick={() => onTabChange('entry')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
              activeTab === 'entry'
                ? 'bg-white text-[#0E423C] font-semibold shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Weekly Entry
          </button>

          <button
            type="button"
            onClick={() => onTabChange('manage')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
              activeTab === 'manage'
                ? 'bg-white text-[#0E423C] font-semibold shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Manage Items
          </button>

          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] ${
              activeTab === 'history'
                ? 'bg-white text-[#0E423C] font-semibold shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            History{historyCount > 0 ? ` (${historyCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onGenerateReport}
            className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4.5 h-10 md:h-10.5 rounded-xl bg-[#0E423C] hover:bg-[#092E2A] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all shadow-[0_2px_6px_rgba(14,66,60,0.22)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E423C] focus-visible:ring-offset-2"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Report</span>
            <span className="hidden sm:inline">Generate Weekly Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
