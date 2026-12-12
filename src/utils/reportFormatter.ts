import { DEFAULT_CATEGORIES } from '../data/masterItems';
import { CategoryName, InventoryItem } from '../types/inventory';

export function formatReportDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getOrderedCategories(items: InventoryItem[]): CategoryName[] {
  const existing = new Set(items.map((item) => item.category));
  const ordered = DEFAULT_CATEGORIES.filter((cat) => existing.has(cat));
  const custom = Array.from(existing).filter((cat) => !DEFAULT_CATEGORIES.includes(cat));
  return [...ordered, ...custom];
}

export function generateWeeklyReportText(
  items: InventoryItem[],
  date: Date = new Date(),
  groupByCategory = true
): string {
  const dateLabel = formatReportDate(date);
  const availableItems = items.filter((item) => item.quantity > 0);
  const outOfStockItems = items.filter((item) => item.quantity === 0);

  const lines: string[] = [
    '📦 HOUSEKEEPING STORE WEEKLY INVENTORY',
    'The Venue Alharithia Hotel — Inventory for Hk',
    `Date: ${dateLabel}`,
    '',
    `✅ AVAILABLE STOCK (${availableItems.length})`,
  ];

  if (availableItems.length === 0) {
    lines.push('No items currently in stock.');
  } else if (groupByCategory) {
    const categories = getOrderedCategories(availableItems);
    for (const category of categories) {
      const catItems = availableItems.filter((item) => item.category === category);
      if (catItems.length === 0) continue;
      lines.push('');
      lines.push(`*${category}*`);
      for (const item of catItems) {
        const unitSuffix = item.unit ? ` ${item.unit}` : '';
        lines.push(`• ${item.name} - ${item.quantity}${unitSuffix}`);
      }
    }
  } else {
    lines.push('');
    for (const item of availableItems) {
      const unitSuffix = item.unit ? ` ${item.unit}` : '';
      lines.push(`• ${item.name} - ${item.quantity}${unitSuffix}`);
    }
  }

  lines.push('');
  lines.push(`❌ OUT OF STOCK (0 QTY) (${outOfStockItems.length})`);

  if (outOfStockItems.length === 0) {
    lines.push('All items are currently in stock.');
  } else {
    lines.push('');
    for (const item of outOfStockItems) {
      lines.push(`• ${item.name} - 0`);
    }
  }

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(reportText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(reportText)}`;
}
