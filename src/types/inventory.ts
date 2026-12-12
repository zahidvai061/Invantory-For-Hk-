export type CategoryName =
  | 'Chemicals & Cleaning Agents'
  | 'Guest Room Amenities'
  | 'Tea, Coffee & Pantry Supplies'
  | 'Tissues, Bags & Disposables'
  | 'Cleaning Tools & Equipment'
  | (string & {});

export interface InventoryItem {
  id: string;
  name: string;
  category: CategoryName;
  unit?: string;
  quantity: number;
  updatedAt: string;
}

export interface WeeklyReportEntry {
  id: string;
  createdAt: string;
  dateLabel: string;
  inStockCount: number;
  outOfStockCount: number;
  totalItemsCount: number;
  reportText: string;
  itemsSnapshot: Array<{
    id: string;
    name: string;
    category: CategoryName;
    unit?: string;
    quantity: number;
  }>;
}

export interface InventoryBackupPayload {
  version: number;
  exportedAt: string;
  hotelName: string;
  projectName: string;
  items: InventoryItem[];
  history: WeeklyReportEntry[];
}

export type AppTab = 'entry' | 'manage' | 'history';
