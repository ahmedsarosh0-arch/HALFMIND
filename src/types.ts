export type AppCategory =
  | 'Voice & Audio'
  | 'Video & Cinema'
  | 'Avatars & Presenters'
  | 'Image & Design'
  | 'Music & SFX'
  | 'Writing & Research'
  | 'Code & Agents'
  | '3D & Productivity'
  | 'SEO & E-Commerce'
  | 'Streaming & VPN';

export type PricingModel = 'Free' | 'Freemium' | 'Paid';

export type ViewMode = 'grid' | 'table';

export type SortOption = 'featured' | 'name-asc' | 'price-asc' | 'newest';

export type ActivePage =
  | 'directory'
  | 'hub'
  | 'pricing'
  | 'collections'
  | 'compare'
  | 'saved'
  | 'orders'
  | 'about';

export interface AppPlan {
  id: string;
  name: string;
  billingNote: string;
  officialMonthlyUsd: number | null;
  halfMonthlyUsd: number | null;
  features: string[];
  recommended?: boolean;
}

export interface CartItem {
  appId: string;
  planId?: string;
  planName?: string;
  quantity: number;
}

export interface PayoneerBankDetails {
  accountHolder: string;
  payoneerEmail: string;
  bankName: string;
  routingNumber: string;
  accountNumber: string;
  swiftBic: string;
  accountType: 'Checking' | 'Savings' | 'Business Checking';
  currency: 'USD' | 'EUR' | 'GBP';
  bankAddress: string;
  paymentRequestUrl: string;
  instructions: string;
}

export type OrderStatus = 'Pending verification' | 'Verified' | 'Cancelled';

export interface OrderLineItem {
  appId: string;
  name: string;
  planName: string;
  unitPriceUsd: number;
  quantity: number;
}

export interface PaymentOrder {
  id: string;
  createdAt: string;
  buyerName: string;
  buyerEmail: string;
  senderPayoneerEmail: string;
  transferReference: string;
  transferDate: string;
  notes: string;
  items: OrderLineItem[];
  totalUsd: number;
  status: OrderStatus;
  paymentMethod: 'Payoneer Bank Transfer' | 'Payoneer Payment Request';
}

export interface AiApp {
  id: string;
  name: string;
  initials: string;
  maker: string;
  category: AppCategory;
  tagline: string;
  description: string;
  bestFor: string[];
  features: string[];
  pricingModel: PricingModel;
  startingPriceLabel: string;
  startingPriceMonthlyUsd: number | null;
  hasFreeTier: boolean;
  freeTierSummary: string;
  hasApi: boolean;
  isOpenSource: boolean;
  platforms: string[];
  founded: number;
  website: string;
  accentTone: 'slate' | 'cobalt' | 'stone' | 'zinc' | 'graphite' | 'steel';
  featuredRank?: number;
  isUserSubmitted?: boolean;
  originalPkr?: number;
  billingPeriod?: string;
  isCatalogPackage?: boolean;
  officialPriceUsd?: number | null;
  officialPlanName?: string;
  officialPriceNote?: string;
  halfPriceUsd?: number | null;
  catalogRateUsd?: number | null;
  catalogPriceSuffix?: string;
  plans?: AppPlan[];
}

export interface CuratedCollection {
  id: string;
  title: string;
  subtitle: string;
  audience: string;
  description: string;
  appIds: string[];
}

export interface ComparePreset {
  id: string;
  label: string;
  appIds: string[];
}

export interface CategorySpotlight {
  category: AppCategory;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  featuredNames: string;
}
