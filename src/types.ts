export type InventoryStatus = 'Working' | 'Ace9 Submitted' | 'Scrapped';

export interface Site {
  id: string;
  name: string;
  code: string;
  region: string;
  address: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  siteId: string;
  itemName: string;
  quantity: number;
  serialNumber: string;
  status: InventoryStatus;
  lastUpdated: string;
}
