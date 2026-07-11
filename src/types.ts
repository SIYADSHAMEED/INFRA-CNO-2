export type InventoryStatus = 'Working' | 'Ace9 Submitted' | 'Scrapped';
export type InventoryCategory = '4G' | '2G' | '3G' | 'INFRA' | 'OFC' | 'OLT' | 'MAAN';

export interface Site {
  id: string;
  name: string;
  code: string;
  region: string;
  address: string;
  createdAt: string;
  cefIp?: string;
  cefGwIp?: string;
  cefVlan?: number;
  mask?: number;
}

export interface InventoryItem {
  id: string;
  siteId: string;
  itemName: string;
  quantity: number;
  serialNumber: string;
  status: InventoryStatus;
  category: InventoryCategory;
  lastUpdated: string;
}
