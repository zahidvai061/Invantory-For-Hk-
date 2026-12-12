import { createInitialMasterItems, DEFAULT_CATEGORIES } from '../data/masterItems';
import { InventoryBackupPayload, InventoryItem, WeeklyReportEntry } from '../types/inventory';

const ITEMS_STORAGE_KEY = 'hk_venue_alharithia_items_v2';
const HISTORY_STORAGE_KEY = 'hk_venue_alharithia_history_v1';

export function loadInventoryItems(): InventoryItem[] {
  try {
    const raw = window.localStorage.getItem(ITEMS_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialMasterItems();
      saveInventoryItems(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = createInitialMasterItems();
      saveInventoryItems(initial);
      return initial;
    }
    return parsed.map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `hk-item-${Date.now()}-${idx}`,
      name: String(item.name || '').trim(),
      category: String(item.category || DEFAULT_CATEGORIES[0]).trim(),
      unit: item.unit ? String(item.unit).trim() : '',
      quantity: Math.max(0, Math.floor(Number(item.quantity) || 0)),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    }));
  } catch {
    return createInitialMasterItems();
  }
}

export function saveInventoryItems(items: InventoryItem[]): void {
  try {
    window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadReportHistory(): WeeklyReportEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveReportHistory(history: WeeklyReportEntry[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function buildBackupPayload(
  items: InventoryItem[],
  history: WeeklyReportEntry[]
): InventoryBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    hotelName: 'The Venue Alharithia Hotel',
    projectName: 'Inventory for Hk',
    items,
    history,
  };
}

export function parseBackupPayload(jsonText: string): {
  items: InventoryItem[];
  history?: WeeklyReportEntry[];
} {
  const parsed = JSON.parse(jsonText);
  const rawItems = Array.isArray(parsed) ? parsed : parsed?.items;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Backup file does not contain a valid items list.');
  }

  const sanitizedItems: InventoryItem[] = rawItems.map((item, index) => {
    if (!item || typeof item !== 'object' || !String(item.name || '').trim()) {
      throw new Error(`Invalid item entry at row ${index + 1}.`);
    }
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `hk-import-${Date.now()}-${index}`,
      name: String(item.name).trim(),
      category: String(item.category || DEFAULT_CATEGORIES[0]).trim(),
      unit: item.unit ? String(item.unit).trim() : '',
      quantity: Math.max(0, Math.floor(Number(item.quantity) || 0)),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    };
  });

  const rawHistory = !Array.isArray(parsed) && Array.isArray(parsed?.history) ? parsed.history : undefined;

  return {
    items: sanitizedItems,
    history: rawHistory,
  };
}
