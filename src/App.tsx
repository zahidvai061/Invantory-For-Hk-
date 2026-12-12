import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { ManageItemsView } from './components/ManageItemsView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ReportModal } from './components/ReportModal';
import { WeeklyEntryView } from './components/WeeklyEntryView';
import { createInitialMasterItems } from './data/masterItems';
import {
  AppTab,
  CategoryName,
  InventoryItem,
  WeeklyReportEntry,
} from './types/inventory';
import {
  loadInventoryItems,
  loadReportHistory,
  saveInventoryItems,
  saveReportHistory,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('entry');
  const [items, setItems] = useState<InventoryItem[]>(() => loadInventoryItems());
  const [history, setHistory] = useState<WeeklyReportEntry[]>(() =>
    loadReportHistory()
  );
  const [reportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    saveInventoryItems(items);
  }, [items]);

  useEffect(() => {
    saveReportHistory(history);
  }, [history]);

  const handleUpdateQuantity = (id: string, quantity: number) => {
    const safeQty = Math.max(0, Math.floor(quantity));
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: safeQty, updatedAt: now } : item
      )
    );
  };

  const handleResetAllQuantities = () => {
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) => ({ ...item, quantity: 0, updatedAt: now }))
    );
  };

  const handleAddItem = (data: {
    name: string;
    category: CategoryName;
    unit: string;
    quantity: number;
  }) => {
    const now = new Date().toISOString();
    const newItem: InventoryItem = {
      id: `hk-custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: data.name,
      category: data.category,
      unit: data.unit,
      quantity: Math.max(0, Math.floor(data.quantity)),
      updatedAt: now,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleEditItem = (
    id: string,
    data: { name: string; category: CategoryName; unit: string }
  ) => {
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              name: data.name,
              category: data.category,
              unit: data.unit,
              updatedAt: now,
            }
          : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleImportBackup = (data: {
    items: InventoryItem[];
    history?: WeeklyReportEntry[];
  }) => {
    setItems(data.items);
    if (data.history) {
      setHistory(data.history);
    }
  };

  const handleRestoreDefaults = () => {
    setItems(createInitialMasterItems(true));
  };

  const handleSaveToHistory = (payload: {
    dateLabel: string;
    inStockCount: number;
    outOfStockCount: number;
    totalItemsCount: number;
    reportText: string;
    itemsSnapshot: InventoryItem[];
  }) => {
    const entry: WeeklyReportEntry = {
      id: `hk-report-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      dateLabel: payload.dateLabel,
      inStockCount: payload.inStockCount,
      outOfStockCount: payload.outOfStockCount,
      totalItemsCount: payload.totalItemsCount,
      reportText: payload.reportText,
      itemsSnapshot: payload.itemsSnapshot.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        unit: item.unit,
        quantity: item.quantity,
      })),
    };
    setHistory((prev) => [entry, ...prev]);
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleRestoreCountsFromHistory = (entry: WeeklyReportEntry) => {
    const now = new Date().toISOString();
    const qtyById = new Map(entry.itemsSnapshot.map((s) => [s.id, s.quantity]));
    const qtyByName = new Map(
      entry.itemsSnapshot.map((s) => [s.name.toLowerCase(), s.quantity])
    );

    setItems((prev) =>
      prev.map((item) => {
        const matchedQty =
          qtyById.get(item.id) ?? qtyByName.get(item.name.toLowerCase());
        if (matchedQty === undefined) return item;
        return {
          ...item,
          quantity: Math.max(0, Math.floor(matchedQty)),
          updatedAt: now,
        };
      })
    );
    setActiveTab('entry');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F3F5F4] text-slate-900">
        <Header
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onGenerateReport={() => setReportModalOpen(true)}
          historyCount={history.length}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-12">
          {activeTab === 'entry' && (
            <WeeklyEntryView
              items={items}
              onUpdateQuantity={handleUpdateQuantity}
              onResetAllQuantities={handleResetAllQuantities}
              onGenerateReport={() => setReportModalOpen(true)}
              onGoToManage={() => handleTabChange('manage')}
            />
          )}

          {activeTab === 'manage' && (
            <ManageItemsView
              items={items}
              history={history}
              onAddItem={handleAddItem}
              onEditItem={handleEditItem}
              onDeleteItem={handleDeleteItem}
              onImportBackup={handleImportBackup}
              onRestoreDefaults={handleRestoreDefaults}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              history={history}
              onDeleteEntry={handleDeleteHistoryEntry}
              onRestoreCounts={handleRestoreCountsFromHistory}
              onGoToEntry={() => handleTabChange('entry')}
            />
          )}
        </main>

        <footer className="hidden md:block border-t border-slate-200/80 bg-white py-5">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-slate-500">
            <span>The Venue Alharithia Hotel · Housekeeping Store Weekly Inventory</span>
            <span>Data saved automatically in browser storage</span>
          </div>
        </footer>

        <MobileBottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          historyCount={history.length}
        />

        <ReportModal
          isOpen={reportModalOpen}
          items={items}
          onClose={() => setReportModalOpen(false)}
          onSaveToHistory={handleSaveToHistory}
        />
      </div>
    </MotionConfig>
  );
}
