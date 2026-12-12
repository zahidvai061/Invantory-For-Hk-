import { CategoryName, InventoryItem } from '../types/inventory';

export const DEFAULT_CATEGORIES: CategoryName[] = [
  'Chemicals & Cleaning Agents',
  'Guest Room Amenities',
  'Tea, Coffee & Pantry Supplies',
  'Tissues, Bags & Disposables',
  'Cleaning Tools & Equipment',
];

export const COMMON_UNITS = [
  'pcs',
  'bottles',
  'packs',
  'boxes',
  'rolls',
  'cartons',
  'bundles',
  'liters',
  'bags',
];

interface SeedItem {
  name: string;
  category: CategoryName;
  unit?: string;
  quantity?: number;
}

const MASTER_SEED_ITEMS: SeedItem[] = [
  // Chemicals & Cleaning Agents
  { name: 'R1 (Bathroom Cleaner)', category: 'Chemicals & Cleaning Agents', quantity: 9 },
  { name: 'R2 (Hygienic Hard Surface Cleaner)', category: 'Chemicals & Cleaning Agents', quantity: 10 },
  { name: 'R3 (Glass Cleaner)', category: 'Chemicals & Cleaning Agents', quantity: 9 },
  { name: 'R4 (Furniture Polish)', category: 'Chemicals & Cleaning Agents', quantity: 5 },
  { name: 'R7 (Non-Abrasive Cream Cleanser)', category: 'Chemicals & Cleaning Agents', quantity: 0 },
  { name: 'Sprint Flower (Floor Cleaner)', category: 'Chemicals & Cleaning Agents', quantity: 16 },
  { name: 'Oxivir Excel (Disinfectant)', category: 'Chemicals & Cleaning Agents', quantity: 0 },
  { name: 'Carpet Shampoo', category: 'Chemicals & Cleaning Agents', quantity: 7 },
  { name: 'Soft Care (Hand Soap)', category: 'Chemicals & Cleaning Agents', unit: 'pcs', quantity: 25 },
  { name: 'Feetclean', category: 'Chemicals & Cleaning Agents', quantity: 0 },
  { name: 'Good Sense (Air Freshener)', category: 'Chemicals & Cleaning Agents', unit: 'pcs', quantity: 0 },
  { name: 'Fairy (Dishwashing Liquid)', category: 'Chemicals & Cleaning Agents', quantity: 0 },

  // Guest Room Amenities
  { name: 'Shampoo (Small)', category: 'Guest Room Amenities', unit: 'pcs', quantity: 29 },
  { name: 'Hand and Body Wash (Small)', category: 'Guest Room Amenities', unit: 'pcs', quantity: 8 },
  { name: 'Body Lotion', category: 'Guest Room Amenities', quantity: 20 },
  { name: 'Big Bottles (Shampoo / Body Wash)', category: 'Guest Room Amenities', quantity: 0 },
  { name: 'Shaving Kit', category: 'Guest Room Amenities', quantity: 0 },
  { name: 'Dental Kit', category: 'Guest Room Amenities', quantity: 500 },
  { name: 'Comb', category: 'Guest Room Amenities', quantity: 1000 },
  { name: 'Shower Cap', category: 'Guest Room Amenities', quantity: 0 },
  { name: 'Vanity Kit', category: 'Guest Room Amenities', quantity: 4000 },
  { name: 'Sewing Kit', category: 'Guest Room Amenities', quantity: 0 },
  { name: 'Loofah', category: 'Guest Room Amenities', quantity: 500 },
  { name: 'Slippers', category: 'Guest Room Amenities', quantity: 200 },
  { name: 'Laundry Bag', category: 'Guest Room Amenities', unit: 'cartons', quantity: 4 },
  { name: 'Sanitary Bag', category: 'Guest Room Amenities', quantity: 0 },

  // Tea, Coffee & Pantry Supplies
  { name: 'Coffee', category: 'Tea, Coffee & Pantry Supplies', unit: 'cartons', quantity: 4 },
  { name: 'Coffee Creamer', category: 'Tea, Coffee & Pantry Supplies', unit: 'cartons', quantity: 3 },
  { name: 'Red Tea', category: 'Tea, Coffee & Pantry Supplies', unit: 'boxes', quantity: 21 },
  { name: 'Green Tea', category: 'Tea, Coffee & Pantry Supplies', unit: 'boxes', quantity: 8 },
  { name: 'Brown Sugar', category: 'Tea, Coffee & Pantry Supplies', unit: 'cartons', quantity: 0 },
  { name: 'White Sugar', category: 'Tea, Coffee & Pantry Supplies', unit: 'cartons', quantity: 4 },
  { name: 'Wood Stirrer Stick', category: 'Tea, Coffee & Pantry Supplies', unit: 'boxes', quantity: 2 },
  { name: 'Water Tag', category: 'Tea, Coffee & Pantry Supplies', quantity: 0 },
  { name: 'Coaster', category: 'Tea, Coffee & Pantry Supplies', quantity: 0 },

  // Tissues, Bags & Disposables
  { name: 'Auto Cut Tissue', category: 'Tissues, Bags & Disposables', unit: 'pcs', quantity: 24 },
  { name: 'Large Black Garbage Bag', category: 'Tissues, Bags & Disposables', unit: 'packs', quantity: 6 },
  { name: 'Small Garbage Bag', category: 'Tissues, Bags & Disposables', unit: 'packs', quantity: 2 },
  { name: 'Yellow Garbage Bag', category: 'Tissues, Bags & Disposables', quantity: 0 },
  { name: 'Hand Gloves', category: 'Tissues, Bags & Disposables', quantity: 0 },
  { name: 'Mask', category: 'Tissues, Bags & Disposables', quantity: 0 },

  // Cleaning Tools & Equipment
  { name: 'Mop', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'Dry Mop (Microfiber Flat Mop)', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'Small Wiper', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'Large Wiper', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'Wiper Stick (Big)', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'Hard Brush (Escalator Cleaning)', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'Spray Bottle (Chemical)', category: 'Cleaning Tools & Equipment', quantity: 0 },
  { name: 'WC Belt / Toilet Brush', category: 'Cleaning Tools & Equipment', unit: 'bundles', quantity: 6 },
  { name: 'File / Folder', category: 'Cleaning Tools & Equipment', quantity: 0 },
];

export function createInitialMasterItems(zeroOut = false): InventoryItem[] {
  const now = new Date().toISOString();
  return MASTER_SEED_ITEMS.map((seed, index) => ({
    id: `hk-seed-${index + 1}`,
    name: seed.name,
    category: seed.category,
    unit: seed.unit ?? '',
    quantity: zeroOut ? 0 : Math.max(0, seed.quantity ?? 0),
    updatedAt: now,
  }));
}
