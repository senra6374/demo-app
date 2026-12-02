import { DiagnosticTest } from './test';

export interface CartItem {
  testId: string;
  addedAt: string;
}

export interface PricingBreakdown {
  subtotal: number;
  discountAmount: number;
  discountLabel?: string;
  homeCollectionFee: number;
  totalAmount: number;
}

export interface CartSummary {
  items: DiagnosticTest[];
  itemCount: number;
  requiresFasting: boolean;
  maxFastingHours: number;
  pricingCentreVisit: PricingBreakdown;
  pricingHomeCollection: PricingBreakdown;
}
