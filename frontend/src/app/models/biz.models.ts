export interface ProductPricingBreakdown {
  hostingDomainAnnual: number;
  includedStaticPages: number;
  includedDynamicPages: number;
  extraStaticPagePrice: number;
  extraDynamicPagePrice: number;
  customizationStartingFrom: number;
  monthlyAmc: number;
  annualAmc: number;
}

export interface SoftwareProduct {
  id: number;
  appCode: string;
  title: string;
  shortName: string;
  tagline: string;
  category: string;
  targetAudience: string;
  icon: string;
  badge: string;
  rating: number;
  installations: number;
  basePrice: number;
  pricingBreakdown: ProductPricingBreakdown;
  techStack: {
    frontend: string;
    backend: string;
    database: string;
    architecture: string;
  };
  features: string[];
  demoFeatures: string[];
  bannerColor: string;
  accentColor: string;
  liveAppUrl?: string;
}

export interface ClientInquiry {
  id?: string;
  fullName: string;
  businessName?: string;
  email: string;
  mobile: string;
  cityState?: string;
  interestedAppCode?: string;
  requirementType: string;
  messageDetails: string;
  preferredContactMethod: 'WhatsApp' | 'Phone Call' | 'Email';
  submittedAt: string;
}

export interface QuoteConfiguration {
  id?: string;
  referenceNumber: string;
  clientName: string;
  businessName: string;
  mobile: string;
  email: string;
  baseAppCode: string;
  deploymentType: 'Cloud SaaS' | 'On-Premise Windows/IIS' | 'Hybrid' | 'Mobile App';
  counters: number;
  branches: number;
  extraStaticPages: number;
  extraDynamicPages: number;
  customizationTier: 'None' | 'UI & Invoice Branding' | 'Custom Workflow Modules';
  includeHostingDomain: boolean;
  maintenancePlan: 'None' | 'Monthly AMC' | 'Annual AMC';
  selectedAddons: string[];
  estimatedMinCost: number;
  estimatedMaxCost: number;
  estimatedWeeks: number;
  notes?: string;
  generatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  recommendedAppCode?: string;
  actionChips?: string[];
}

export interface BillItem {
  id: string;
  name: string;
  barcode: string;
  price: number;
  qty: number;
  gstPercent: number;
}

export interface RepairTicket {
  ticketNo: string;
  customerName: string;
  mobile: string;
  brand: string;
  model: string;
  imei: string;
  issue: string;
  status: 'Inward / Diagnosed' | 'Spare Parts Assigned' | 'In Repair' | 'Quality Passed' | 'Ready for Pickup';
  estimatedCost: number;
  advancePaid: number;
  technician: string;
  createdAt: string;
}
