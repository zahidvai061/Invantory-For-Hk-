import { CategoryName, InventoryItem } from '../types/inventory';

export const DEFAULT_CATEGORIES: CategoryName[] = [
  'Chemicals & Cleaning Agents',
  'Guest Room Amenities',
  'Tea, Coffee & Pantry Supplies',
  'Tissues, Bags & Disposables',
  'Cleaning Tools & Equipment',
];

export const COMMON_UNITS = ['pcs', 'bottles', 'packs', 'boxes', 'rolls', 'cartons', 'liters', 'bags'];

interface SeedItem {
  name: string;
  category: CategoryName;
  unit?: string;
}

const MASTER_SEED_ITEMS: SeedItem[] = [
  // Chemicals & Cleaning Agents
  { name: 'R1 (Bathroom Cleaner)', category: 'Chemicals & Cleaning Agents' },
  { name: 'R2 (Hygienic Hard Surface Cleaner)', category: 'Chemicals & Cleaning Agents' },
  { name: 'R3 (Glass Cleaner)', category: 'Chemicals & Cleaning Agents' },
  { name: 'R4 (Furniture Polish)', category: 'Chemicals & Cleaning Agents' },
  { name: 'R7 (Non-Abrasive Cream Cleanser)', category: 'Chemicals & Cleaning Agents' },
  { name: 'Sprint Flower (Floor Cleaner)', category: 'Chemicals & Cleaning Agents' },
  { name: 'Oxivir Excel (Disinfectant)', category: 'Chemicals & Cleaning Agents' },
  { name: 'Carpet Shampoo', category: 'Chemicals & Cleaning Agents' },
  { name: 'Soft Care (Hand Soap)', category: 'Chemicals & Cleaning Agents' },
  { name: 'Feetclean', category: 'Chemicals & Cleaning Agents' },
  { name: 'Good Sense (Air Freshener)', category: 'Chemicals & Cleaning Agents' },
  { name: 'Fairy (Dishwashing Liquid)', category: 'Chemicals & Cleaning Agents' },

  // Guest Room Amenities
  { name: 'Shampoo (Small)', category: 'Guest Room Amenities' },
  { name: 'Hand and Body Wash (Small)', category: 'Guest Room Amenities' },
  { name: 'Body Lotion', category: 'Guest Room Amenities' },
  { name: 'Big Bottles (Shampoo / Body Wash)', category: 'Guest Room Amenities' },
  { name: 'Shaving Kit', category: 'Guest Room Amenities' },
  { name: 'Dental Kit', category: 'Guest Room Amenities' },
  { name: 'Comb', category: 'Guest Room Amenities' },
  { name: 'Shower Cap', category: 'Guest Room Amenities' },
  { name: 'Vanity Kit', category: 'Guest Room Amenities' },
  { name: 'Sewing Kit', category: 'Guest Room Amenities' },
  { name: 'Loofah', category: 'Guest Room Amenities' },
  { name: 'Slippers', category: 'Guest Room Amenities' },
  { name: 'Laundry Bag', category: 'Guest Room Amenities' },
  { name: 'Sanitary Bag', category: 'Guest Room Amenities' },

  // Tea, Coffee & Pantry Supplies
  { name: 'Coffee', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Creamer', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Red Tea', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Green Tea', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Brown Sugar', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'White Sugar', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Wood Stirrer Stick', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Water Tag', category: 'Tea, Coffee & Pantry Supplies' },
  { name: 'Coaster', category: 'Tea, Coffee & Pantry Supplies' },

  // Tissues, Bags & Disposables
  { name: 'Auto Cut Tissue', category: 'Tissues, Bags & Disposables' },
  { name: 'Large Garbage Bag', category: 'Tissues, Bags & Disposables' },
  { name: 'Small Garbage Bag', category: 'Tissues, Bags & Disposables' },
  { name: 'Hand Gloves', category: 'Tissues, Bags & Disposables' },
  { name: 'Mask', category: 'Tissues, Bags & Disposables' },

  // Cleaning Tools & Equipment
  { name: 'Mop', category: 'Cleaning Tools & Equipment' },
  { name: 'Microfiber Flat Mop', category: 'Cleaning Tools & Equipment' },
  { name: 'Small Wiper', category: 'Cleaning Tools & Equipment' },
  { name: 'Large Wiper', category: 'Cleaning Tools & Equipment' },
  { name: 'Wiper Stick (Big)', category: 'Cleaning Tools & Equipment' },
  { name: 'Hard Brush (Escalator Cleaning)', category: 'Cleaning Tools & Equipment' },
  { name: 'Spray Bottle (Chemical)', category: 'Cleaning Tools & Equipment' },
  { name: 'WC Belt / Toilet Brush', category: 'Cleaning Tools & Equipment' },
  { name: 'File / Folder', category: 'Cleaning Tools & Equipment' },
];

export function createInitialMasterItems(): InventoryItem[] {
  const now = new Date().toISOString();
  return MASTER_SEED_ITEMS.map((seed, index) => ({
    id: `hk-seed-${index + 1}`,
    name: seed.name,
    category: seed.category,
    unit: seed.unit ?? '',
    quantity: 0,
    updatedAt: now,
  }));
}
