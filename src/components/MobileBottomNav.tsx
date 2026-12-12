import React from 'react';
import { ClipboardList, History, SlidersHorizontal } from 'lucide-react';
import { AppTab } from '../types/inventory';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  historyCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  historyCount,
}) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-14 px-2">
        <button
          type="button"
          onClick={() => onTabChange('entry')}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl transition-colors cursor-pointer ${
            activeTab === 'entry'
              ? 'text-[#0E423C]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {activeTab === 'entry' && (
            <span className="absolute top-0 w-8 h-0.5 bg-[#0E423C] rounded-full" />
          )}
          <ClipboardList className="w-5 h-5" strokeWidth={activeTab === 'entry' ? 2.3 : 1.75} />
          <span
            className={`text-[11px] leading-tight whitespace-nowrap ${
              activeTab === 'entry' ? 'font-semibold' : 'font-medium'
            }`}
          >
            Weekly Entry
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('manage')}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl transition-colors cursor-pointer ${
            activeTab === 'manage'
              ? 'text-[#0E423C]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {activeTab === 'manage' && (
            <span className="absolute top-0 w-8 h-0.5 bg-[#0E423C] rounded-full" />
          )}
          <SlidersHorizontal
            className="w-5 h-5"
            strokeWidth={activeTab === 'manage' ? 2.3 : 1.75}
          />
          <span
            className={`text-[11px] leading-tight whitespace-nowrap ${
              activeTab === 'manage' ? 'font-semibold' : 'font-medium'
            }`}
          >
            Manage Items
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('history')}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl transition-colors cursor-pointer ${
            activeTab === 'history'
              ? 'text-[#0E423C]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {activeTab === 'history' && (
            <span className="absolute top-0 w-8 h-0.5 bg-[#0E423C] rounded-full" />
          )}
          <History className="w-5 h-5" strokeWidth={activeTab === 'history' ? 2.3 : 1.75} />
          <span
            className={`text-[11px] leading-tight whitespace-nowrap ${
              activeTab === 'history' ? 'font-semibold' : 'font-medium'
            }`}
          >
            History{historyCount > 0 ? ` (${historyCount})` : ''}
          </span>
        </button>
      </div>
    </nav>
  );
};
