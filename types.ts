export interface RetailerInfo {
  merchant: string;
  price: number;
  productUrl: string;
}

export interface ProductMatch {
  id: string;
  name: string;
  merchant: string;
  price: number;
  currency: string;
  imageUrl: string;
  productUrl: string;
  similarityScore: number;
  salePrice?: number;
  inStock?: boolean;
  otherRetailers?: RetailerInfo[];
}

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface DetectedItem {
  id: string;
  label: string;
  description: string;
  tags: string[];
  box_2d: number[]; // [ymin, xmin, ymax, xmax] raw from Gemini (0-1000)
  confidence: number;
  matches: ProductMatch[];
  hasFetchedMatches?: boolean;
}

export interface ScanResult {
  id: string;
  imageUrl: string;
  timestamp: number;
  items: DetectedItem[];
  status: 'processing' | 'completed' | 'failed';
}

export type ViewState = 'home' | 'scan' | 'results' | 'dashboard' | 'collection' | 'inspiration';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: string;
}

export interface SavedProduct extends ProductMatch {
  userId: string;
  savedAt: number;
}
