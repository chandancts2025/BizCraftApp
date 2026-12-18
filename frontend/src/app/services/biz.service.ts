import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SoftwareProduct, ClientInquiry, QuoteConfiguration, ChatMessage } from '../models/biz.models';

@Injectable({
  providedIn: 'root'
})
export class BizService {
  private readonly http = inject(HttpClient);
  readonly apiUrl = 'http://localhost:5088/api/v1';
  private readonly isLocalBackendEnabled =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  // Flagship Software Catalog
  readonly products = signal<SoftwareProduct[]>([
    {
      id: 1,
      appCode: 'BILLEASE',
      title: 'BillEase Pro — Universal POS & Retail Billing Suite',
      shortName: 'BillEase Pro',
      tagline: 'High-speed GST billing, barcode scanning, thermal receipt printing & live inventory control.',
      category: 'Retail & Supermarket POS',
      targetAudience: 'Supermarkets, Grocery, Fashion Boutiques, Hardware & Wholesale Traders',
      icon: 'receipt',
      badge: 'Bestseller',
      rating: 4.9,
      installations: 240,
      basePrice: 34999,
      pricingBreakdown: {
        hostingDomainAnnual: 10000,
        includedStaticPages: 5,
        includedDynamicPages: 10,
        extraStaticPagePrice: 2500,
        extraDynamicPagePrice: 6500,
        customizationStartingFrom: 8000,
        monthlyAmc: 3000,
        annualAmc: 30000
      },
      techStack: {
        frontend: 'Angular 20 Standalone, Signals, PrimeNG',
        backend: 'ASP.NET Core 8 Web API, C#, MediatR CQRS',
        database: 'MS SQL Server 2022, EF Core',
        architecture: 'Clean Architecture, Repository Pattern, JWT Auth'
      },
      features: [
        'Lightning-Fast POS (F2 Search, F4 Discount, F8 Pay, Ctrl+P Print)',
        'Thermal (58mm/80mm) & Full A4 GST Invoices (CGST/SGST/IGST & HSN)',
        'Hold / Draft Bills, Invoice Altering, Promo Coupons & Sales Returns',
        'Purchase Orders, GRN Stock-In, Low-Stock Alerts & Profit/Loss Reports',
        'Multi-Counter Shift Cash Reconciliation & TOTP 2FA Security',
        'Customer Loyalty Points, Credit Khata & Email Invoice Dispatch'
      ],
      demoFeatures: [
        'F2/F4/F8 keyboard POS & coupon validation',
        'Live GST (CGST/SGST) & Hold/Resume Bills',
        'Cash, UPI, Card tender & Loyalty redemption',
        '80mm Thermal Slip & A4 GST Tax Invoice Print'
      ],
      bannerColor: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
      accentColor: '#3b82f6',
      liveAppUrl: 'https://billing-sw.vercel.app/landing'
    },
    {
      id: 2,
      appCode: 'SHREEJEWEL',
      title: 'ShreeJewellers ERP — Luxury Jewelry & Bullion ERP',
      shortName: 'ShreeJewellers',
      tagline: 'Specialized jewelry showroom management with live gold/silver bullion rates, karatage conversion & HUID hallmarking.',
      category: 'Jewelry & Bullion ERP',
      targetAudience: 'Gold & Diamond Showrooms, Bullion Dealers, Manufacturing Karigars & Wholesalers',
      icon: 'gem',
      badge: 'Industry Specialist',
      rating: 4.9,
      installations: 85,
      basePrice: 79999,
      pricingBreakdown: {
        hostingDomainAnnual: 20000,
        includedStaticPages: 6,
        includedDynamicPages: 18,
        extraStaticPagePrice: 3500,
        extraDynamicPagePrice: 9500,
        customizationStartingFrom: 18000,
        monthlyAmc: 7000,
        annualAmc: 70000
      },
      techStack: {
        frontend: 'Angular 18/20 Standalone, Material Architecture',
        backend: 'ASP.NET Core 8 Clean Architecture, Web API',
        database: 'MS SQL Server 2022, Optimized Stored Procedures',
        architecture: 'Domain-Driven Design, High-Precision Decimal Math'
      },
      features: [
        'Daily Live Bullion Rate Sync (24K, 22K, 18K Gold, 999 Silver)',
        'Gross Wt, Stone Wt deduction, Net Wt, Wastage % & Making Charges',
        'Mandatory 6-digit Alphanumeric HUID & BIS Portal Verification',
        'Full Gold Loan Lifecycle: 75% LTV, Interest Engine & Repayment Waterfall',
        'Old Gold Exchange valuation with Tunch Purity testing deductions',
        '3-Step Customer KYC (AES-256 Encrypted) & 18 Excel/PDF Reports'
      ],
      demoFeatures: [
        'Live 24K/22K/18K gold ticker & showroom catalog',
        'Gold Loan 75% LTV & EMI repayment simulator',
        'BIS 6-Digit HUID Certificate Modal',
        'Old gold exchange & A4/Thermal Invoice print'
      ],
      bannerColor: 'linear-gradient(135deg, #78350f 0%, #d97706 100%)',
      accentColor: '#d97706',
      liveAppUrl: 'https://shree-jewellers-amber.vercel.app/'
    },
    {
      id: 3,
      appCode: 'MOBILEHUB',
      title: 'MobileHub Pro — Mobile Retail & Service ERP',
      shortName: 'MobileHub Pro',
      tagline: 'Dual-IMEI tracking, smartphone warranty management, and technician repair job-sheet ticketing.',
      category: 'Mobile Retail & Service ERP',
      targetAudience: 'Smartphone Showrooms, Gadget Multi-brand Outlets & Authorized Repair Centers',
      icon: 'smartphone',
      badge: 'Dual-Engine',
      rating: 4.8,
      installations: 160,
      basePrice: 44999,
      pricingBreakdown: {
        hostingDomainAnnual: 12000,
        includedStaticPages: 6,
        includedDynamicPages: 15,
        extraStaticPagePrice: 2500,
        extraDynamicPagePrice: 7500,
        customizationStartingFrom: 10000,
        monthlyAmc: 4000,
        annualAmc: 40000
      },
      techStack: {
        frontend: 'Angular 20 Standalone, Modern Responsive CSS',
        backend: 'ASP.NET Core 8 Web API, C#, Repository Pattern',
        database: 'MS SQL Server 2022, EF Core',
        architecture: 'Event-driven Notifications, REST API'
      },
      features: [
        'Dual-IMEI & Serial Number tracking from purchase to customer sale',
        '5-Stage Repair Job-Sheet: 8-Pt Diagnostics, Parts, Passcode & Tracking',
        'Public E-Commerce Storefront with Wishlist Price-Drop & Verified Reviews',
        '4-Tier Loyalty Rewards (Bronze 1x, Silver 1.25x, Gold 1.5x, Platinum 2x)',
        'Automated Customer WhatsApp/SMS repair milestone alerts',
        'Self-Service Repair Status Tracking, Expenses & GST Delivery Slips'
      ],
      demoFeatures: [
        'Dual-IMEI lookup & warranty validation',
        'Interactive 8-pt hardware diagnostic checklist',
        'Spare parts selector & 5-stage repair tracker',
        'Printable A4 Service Job-Sheet & Gate Pass'
      ],
      bannerColor: 'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
      accentColor: '#10b981',
      liveAppUrl: 'https://mobileshop-web.vercel.app/home'
    },
    {
      id: 4,
      appCode: 'EDUMANAGE',
      title: 'EduManage Pro — Institute, School & Coaching ERP',
      shortName: 'EduManage Pro',
      tagline: 'Complete student admission CRM, installment fee collection, RFID attendance & CBSE/ICSE report cards.',
      category: 'Education & Academy ERP',
      targetAudience: 'K-12 Schools, Coaching Classes, Degree Colleges & Skill Training Centers',
      icon: 'graduation-cap',
      badge: 'All-In-One',
      rating: 4.9,
      installations: 110,
      basePrice: 64999,
      pricingBreakdown: {
        hostingDomainAnnual: 18000,
        includedStaticPages: 8,
        includedDynamicPages: 18,
        extraStaticPagePrice: 3000,
        extraDynamicPagePrice: 8500,
        customizationStartingFrom: 15000,
        monthlyAmc: 5500,
        annualAmc: 55000
      },
      techStack: {
        frontend: 'Angular 20 Standalone, Reactive Forms, PrimeNG',
        backend: 'ASP.NET Core 8 Clean Architecture, MediatR',
        database: 'MS SQL Server 2022, EF Core',
        architecture: 'Role-Based Access (Admin, Teacher, Student, Parent)'
      },
      features: [
        'Student 360 Admission CRM, Promotions & Printable Student ID Cards',
        'Multi-Particular Fee Structures, Concessions, Day-Book & Receipt Print',
        'Daily Attendance, Student Leave Requests & Automated Parent Alerts',
        'Academic Exams, Rank Lists, Homework Grading & Conflict-Free Timetables',
        'GPS Transport Route Passes, Library Book Issue/Return & Staff Appraisal',
        'Public Campus Portal, Announcements, Gallery & Online Recruitment'
      ],
      demoFeatures: [
        'Multi-head Fee Calculator & A4 Receipt Voucher',
        'Live Printable Student ID Card & Attendance marker',
        'Interactive Exam Grade Card & Rank calculator',
        'Quarterly installment & bus route simulator'
      ],
      bannerColor: 'linear-gradient(135deg, #4c1d95 0%, #8b5cf6 100%)',
      accentColor: '#8b5cf6',
      liveAppUrl: 'https://edu-app-henna.vercel.app/'
    },
    {
      id: 5,
      appCode: 'PHARMASHOP',
      title: 'PharmaShop — Pharmacy & Healthcare Retail ERP',
      shortName: 'PharmaShop',
      tagline: 'Batch & shelf expiry color warnings, generic salt substitute finder, and Schedule H/H1 narcotic compliance.',
      category: 'Pharmacy & Healthcare ERP',
      targetAudience: 'Retail Chemist Stores, Hospital Pharmacies & Wholesale Medicine Distributors',
      icon: 'pill',
      badge: 'Compliance-Ready',
      rating: 4.9,
      installations: 140,
      basePrice: 49999,
      pricingBreakdown: {
        hostingDomainAnnual: 14000,
        includedStaticPages: 6,
        includedDynamicPages: 16,
        extraStaticPagePrice: 3000,
        extraDynamicPagePrice: 8000,
        customizationStartingFrom: 12000,
        monthlyAmc: 4500,
        annualAmc: 45000
      },
      techStack: {
        frontend: 'Angular 20 Standalone, High Performance UI',
        backend: 'ASP.NET Core 8 Clean Architecture, Web API',
        database: 'MS SQL Server 2022, Global Query Filters',
        architecture: 'Audit Logging, Secure Encrypted Prescription Records'
      },
      features: [
        'Fast Counter POS supporting Strip & Loose Tablet billing + Parked Bills',
        'Multi-Batch FIFO Consumption & Automated Expiry Block / Quarantine',
        'Generic Molecule / Salt Substitute Finder (Branded ↔ Jan Aushadhi)',
        'Schedule H, H1 & X Narcotic Register with Pharmacist Rx Verification',
        'Online Customer Storefront with Chronic Auto-Refill & Loyalty Tiers',
        '21 Automated Business Reports: GSTR-1, Near-Expiry, Dead Stock & P&L'
      ],
      demoFeatures: [
        'Strip & Loose unit Rx dispensing cart',
        'Live Salt Composition & Jan Aushadhi savings finder',
        'FIFO Batch Expiry Matrix (Safe / Near / Blocked)',
        'Schedule H1 80mm Memo & A4 Tax Invoice Print'
      ],
      bannerColor: 'linear-gradient(135deg, #831843 0%, #ec4899 100%)',
      accentColor: '#ec4899'
    }
  ]);

  // Lead / Inquiries Store
  readonly inquiries = signal<ClientInquiry[]>([]);
  readonly quotes = signal<QuoteConfiguration[]>([]);

  // AI Chat History
  readonly chatMessages = signal<ChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: 'Hello! I am Chandan Kr Mandal’s AI Technical & Business Solution Advisor. How can I help you choose or customize the perfect software for your business today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionChips: [
        'Show me POS Billing for my supermarket',
        'How does ShreeJewellers handle HUID hallmarking?',
        'Can you build custom software for my hotel, restaurant, or retail shop?',
        'Can you build a custom ERP for our company?'
      ]
    }
  ]);

  constructor() {
    this.loadFromStorage();
    this.syncFromBackendApi();
  }

  private loadFromStorage(): void {
    try {
      const savedInquiries = localStorage.getItem('bizcraft_inquiries');
      if (savedInquiries) {
        this.inquiries.set(JSON.parse(savedInquiries));
      }

      const savedQuotes = localStorage.getItem('bizcraft_quotes');
      if (savedQuotes) {
        this.quotes.set(JSON.parse(savedQuotes));
      }
    } catch (e) {
      console.warn('Could not load from localStorage', e);
    }
  }

  private syncFromBackendApi(): void {
    if (!this.isLocalBackendEnabled) return;
    this.http.get<any[]>(`${this.apiUrl}/inquiries`).subscribe({
      next: (apiList) => {
        if (!Array.isArray(apiList) || apiList.length === 0) return;
        const localIds = new Set(this.inquiries().map(i => i.id));
        const merged = [
          ...this.inquiries(),
          ...apiList
            .filter(a => a.id && !localIds.has(a.id))
            .map(a => ({
              id: a.id,
              fullName: a.fullName,
              businessName: a.businessName,
              email: a.email,
              mobile: a.mobile,
              cityState: a.cityState,
              interestedAppCode: a.interestedAppCode,
              requirementType: a.requirementType,
              messageDetails: a.messageDetails,
              preferredContactMethod: a.preferredContactMethod,
              submittedAt: a.submittedAt ? new Date(a.submittedAt).toLocaleString() : ''
            }))
        ];
        this.inquiries.set(merged);
        try { localStorage.setItem('bizcraft_inquiries', JSON.stringify(merged)); } catch {}
      },
      error: () => {}
    });

    this.http.get<any[]>(`${this.apiUrl}/quotes`).subscribe({
      next: (apiQuotes) => {
        if (!Array.isArray(apiQuotes) || apiQuotes.length === 0) return;
        const localRefs = new Set(this.quotes().map(q => q.referenceNumber));
        const merged: QuoteConfiguration[] = [
          ...this.quotes(),
          ...apiQuotes
            .filter(q => q.referenceNumber && !localRefs.has(q.referenceNumber))
            .map(q => ({
              id: 'Q-' + q.referenceNumber,
              referenceNumber: q.referenceNumber,
              clientName: q.clientName || 'Client',
              businessName: q.businessName || 'Business',
              mobile: q.mobile || '',
              email: q.email || '',
              baseAppCode: q.baseAppCode || 'BILLEASE',
              deploymentType: q.deploymentType || 'Cloud SaaS',
              counters: q.counters || 1,
              branches: q.branches || 1,
              extraStaticPages: 0,
              extraDynamicPages: 0,
              customizationTier: 'UI & Invoice Branding' as const,
              includeHostingDomain: true,
              maintenancePlan: 'Annual AMC' as const,
              selectedAddons: q.selectedAddons || [],
              estimatedMinCost: q.estimatedMinCost || 0,
              estimatedMaxCost: q.estimatedMaxCost || 0,
              estimatedWeeks: q.estimatedWeeks || 2,
              generatedAt: q.generatedAt ? new Date(q.generatedAt).toLocaleDateString() : ''
            }))
        ];
        this.quotes.set(merged);
        try { localStorage.setItem('bizcraft_quotes', JSON.stringify(merged)); } catch {}
      },
      error: () => {}
    });
  }

  // Save Inquiry (Zero-DB: localStorage + Backend JSON Store)
  submitInquiry(inquiry: Omit<ClientInquiry, 'id' | 'submittedAt'>): ClientInquiry {
    const newInquiry: ClientInquiry = {
      ...inquiry,
      id: 'INQ-' + Date.now().toString().slice(-6),
      submittedAt: new Date().toLocaleString()
    };

    const updated = [newInquiry, ...this.inquiries()];
    this.inquiries.set(updated);
    try {
      localStorage.setItem('bizcraft_inquiries', JSON.stringify(updated));
    } catch (e) {}

    if (this.isLocalBackendEnabled) {
      this.http.post(`${this.apiUrl}/inquiries`, { ...inquiry, id: newInquiry.id }).subscribe({
        next: () => console.log('Inquiry synced with BizCraft Zero-DB JSON Backend'),
        error: () => console.log('Inquiry saved in browser localStorage (Backend offline mode)')
      });
    }

    return newInquiry;
  }

  deleteInquiry(id: string): void {
    const updated = this.inquiries().filter(i => i.id !== id);
    this.inquiries.set(updated);
    try { localStorage.setItem('bizcraft_inquiries', JSON.stringify(updated)); } catch {}
    if (this.isLocalBackendEnabled) {
      this.http.delete(`${this.apiUrl}/inquiries/${encodeURIComponent(id)}`).subscribe({ error: () => {} });
    }
  }

  deleteQuote(refNo: string): void {
    const updated = this.quotes().filter(q => q.referenceNumber !== refNo);
    this.quotes.set(updated);
    try { localStorage.setItem('bizcraft_quotes', JSON.stringify(updated)); } catch {}
    if (this.isLocalBackendEnabled) {
      this.http.delete(`${this.apiUrl}/quotes/${encodeURIComponent(refNo)}`).subscribe({ error: () => {} });
    }
  }

  // Calculate & Save Custom Quote (Full TCO: App + Scale + Pages + Custom + Hosting/Domain + AMC)
  calculateQuote(config: Omit<QuoteConfiguration, 'id' | 'referenceNumber' | 'estimatedMinCost' | 'estimatedMaxCost' | 'estimatedWeeks' | 'generatedAt'>): QuoteConfiguration {
    const app = this.products().find(p => p.appCode === config.baseAppCode);
    const base = app ? app.basePrice : 85000;
    const hostingAnnual = config.includeHostingDomain ? (app ? app.pricingBreakdown.hostingDomainAnnual : 15000) : 0;
    const staticRate = app ? app.pricingBreakdown.extraStaticPagePrice : 3500;
    const dynamicRate = app ? app.pricingBreakdown.extraDynamicPagePrice : 9000;

    const counterCost = Math.max(0, config.counters - 1) * 4000;
    const branchCost = Math.max(0, config.branches - 1) * 15000;
    const addonCost = config.selectedAddons.length * 8500;
    const pagesCost = (Math.max(0, config.extraStaticPages) * staticRate) + (Math.max(0, config.extraDynamicPages) * dynamicRate);

    let customCost = 0;
    if (config.customizationTier === 'UI & Invoice Branding') customCost = 8000;
    if (config.customizationTier === 'Custom Workflow Modules') customCost = (app ? app.pricingBreakdown.customizationStartingFrom * 2 : 36000);

    let deployMultiplier = 1.0;
    if (config.deploymentType === 'On-Premise Windows/IIS') deployMultiplier = 1.10;
    if (config.deploymentType === 'Hybrid') deployMultiplier = 1.20;
    if (config.deploymentType === 'Mobile App') deployMultiplier = 1.30;

    let maintenanceCost = 0;
    if (config.maintenancePlan === 'Monthly AMC') maintenanceCost = app ? app.pricingBreakdown.monthlyAmc : 6000;
    if (config.maintenancePlan === 'Annual AMC') maintenanceCost = app ? app.pricingBreakdown.annualAmc : 60000;

    const buildSubtotal = Math.round((base + counterCost + branchCost + addonCost + pagesCost + customCost) * deployMultiplier);
    const minCost = buildSubtotal + hostingAnnual + maintenanceCost;
    const maxCost = Math.round(minCost * 1.25);
    const weeks = Math.max(1, 1 + Math.ceil(config.selectedAddons.length / 2) + (config.branches > 1 ? 1 : 0) + (config.extraDynamicPages > 2 ? 1 : 0));

    const quote: QuoteConfiguration = {
      ...config,
      id: 'Q-' + Date.now().toString().slice(-6),
      referenceNumber: `BCS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      estimatedMinCost: minCost,
      estimatedMaxCost: maxCost,
      estimatedWeeks: weeks,
      generatedAt: new Date().toLocaleDateString()
    };

    const updated = [quote, ...this.quotes()];
    this.quotes.set(updated);
    try {
      localStorage.setItem('bizcraft_quotes', JSON.stringify(updated));
    } catch (e) {}

    // Async sync to BizCraft backend API when running locally
    if (this.isLocalBackendEnabled) {
      this.http.post<any>(`${this.apiUrl}/quote/calculate`, {
        clientName: config.clientName,
        businessName: config.businessName,
        mobile: config.mobile,
        email: config.email,
        baseAppCode: config.baseAppCode,
        deploymentType: config.deploymentType,
        estimatedCounters: config.counters,
        estimatedBranches: config.branches,
        extraStaticPages: config.extraStaticPages,
        extraDynamicPages: config.extraDynamicPages,
        customizationTier: config.customizationTier,
        includeHostingAndDomain: config.includeHostingDomain,
        maintenancePlan: config.maintenancePlan,
        selectedAddons: config.selectedAddons,
        notes: config.notes
      }).subscribe({
        next: (res) => console.log('Quote synced to BizCraft backend API:', res.referenceNumber),
        error: () => console.log('Quote calculated & stored locally')
      });
    }

    return quote;
  }

  // AI Assistant Engine (Backend-connected with instant local domain fallback)
  readonly isAiThinking = signal<boolean>(false);

  processUserMessage(userText: string): void {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    this.chatMessages.set([...this.chatMessages(), userMsg]);
    this.isAiThinking.set(true);

    if (!this.isLocalBackendEnabled) {
      setTimeout(() => {
        const response = this.generateAIResponse(userText);
        this.chatMessages.set([...this.chatMessages(), response]);
        this.isAiThinking.set(false);
      }, 300);
      return;
    }

    this.http.post<any>(`${this.apiUrl}/ai-consultant`, { userMessage: userText }).subscribe({
      next: (res) => {
        const localRich = this.generateAIResponse(userText);
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: res?.reply || localRich.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          recommendedAppCode: res?.recommendedAppCode || localRich.recommendedAppCode,
          actionChips: (res?.suggestedFollowups && res.suggestedFollowups.length > 0)
            ? res.suggestedFollowups
            : localRich.actionChips
        };
        this.chatMessages.set([...this.chatMessages(), aiMsg]);
        this.isAiThinking.set(false);
      },
      error: () => {
        setTimeout(() => {
          const response = this.generateAIResponse(userText);
          this.chatMessages.set([...this.chatMessages(), response]);
          this.isAiThinking.set(false);
        }, 450);
      }
    });
  }

  private generateAIResponse(query: string): ChatMessage {
    const q = query.toLowerCase();
    let reply = '';
    let appCode: string | undefined = undefined;
    let chips: string[] = [];

    if (q.includes('price') || q.includes('cost') || q.includes('hosting') || q.includes('domain') || q.includes('amc') || q.includes('maintenance') || q.includes('static') || q.includes('dynamic')) {
      reply = `**Enterprise Complete Cost Breakdown (INR)**:\n• **Applications (Single-Org Turnkey)**: BillEase Pro (₹34,999), MobileHub Pro (₹44,999), PharmaShop (₹49,999), EduManage Pro (₹64,999), ShreeJewellers ERP (₹79,999), Custom Greenfield Build (from ₹85,000)\n• **Domain + Managed Cloud Hosting + SQL + SSL**: ₹10,000–₹20,000 / year depending on DB & storage capacity\n• **Static vs Dynamic Pages**: Extra Static branding pages ₹2,500–₹3,500/page; Extra Dynamic data/API pages ₹6,500–₹9,500/page\n• **Customization**: ₹8,000 (branding/GST) to ₹18,000–₹36,000+ per custom workflow module\n• **Periodic Maintenance (AMC)**: ₹3,000–₹7,000/month (or ₹30,000–₹70,000/yr with 2 months free).`;
      chips = ['Configure Custom Software Quote', 'Chat with Chandan on WhatsApp'];
    } else if (q.includes('jewel') || q.includes('gold') || q.includes('silver') || q.includes('huid') || q.includes('karat') || q.includes('shree') || q.includes('loan')) {
      appCode = 'SHREEJEWEL';
      reply = `**ShreeJewellers ERP** is engineered for luxury jewelry showrooms, bullion trading, and secured gold lending:\n• Live bullion ticker (24K, 22K, 18K Gold & 999 Silver)\n• Auto-calculates Gross Wt, Stone deduction, Net Wt, Wastage % & Making Charges\n• Mandatory 6-digit BIS HUID hallmarking + verification portal\n• Old Gold exchange & Full Gold Loan module (75% LTV, daily/monthly interest & repayment waterfall)\n• AES-256 encrypted KYC & 18 Excel/PDF reports.`;
      chips = ['Launch ShreeJewellers Live Simulator', 'Calculate Quote for ShreeJewellers', 'Chat with Chandan on WhatsApp'];
    } else if (q.includes('mobile') || q.includes('phone') || q.includes('imei') || q.includes('repair') || q.includes('job sheet') || q.includes('ticket') || q.includes('loyalty')) {
      appCode = 'MOBILEHUB';
      reply = `**MobileHub Pro** powers both smartphone retail storefronts and repair service labs:\n• Dual-IMEI tracking from distributor purchase to customer sale\n• 5-Stage Repair Job-Sheet with 8-point hardware diagnostics, pattern/PIN capture & spare parts auto-costing\n• Self-service customer repair tracker & automated WhatsApp milestone alerts\n• Public e-commerce storefront with Wishlist price-drop alerts, Verified Reviews & 4-Tier Loyalty Rewards (Bronze → Platinum).`;
      chips = ['Try Mobile Repair Simulator', 'Quote for Mobile Store & Service Center', 'Ask about WhatsApp SMS API'];
    } else if (q.includes('hotel') || q.includes('resort') || q.includes('lodge') || q.includes('banquet') || q.includes('restaurant') || q.includes('cafe') || q.includes('kitchen') || q.includes('kot') || q.includes('dhaba') || q.includes('bakery') || q.includes('sweet') || q.includes('clinic') || q.includes('hospital') || q.includes('lab') || q.includes('salon') || q.includes('spa') || q.includes('gym') || q.includes('boutique') || q.includes('garment') || q.includes('hardware') || q.includes('wholesale')) {
      appCode = !q.includes('hotel') && !q.includes('restaurant') && !q.includes('clinic') && (q.includes('boutique') || q.includes('garment') || q.includes('hardware') || q.includes('sweet') || q.includes('bakery')) ? 'BILLEASE' : 'CUSTOM';
      reply = `Yes! Beyond our 5 flagship suites, we build **100% customized applications tailored for Shops, Hotels, Restaurants, Clinics & Service Businesses**:\n• **Hotels & Resorts**: Room booking calendar, Check-In/Check-Out folio, GST tariff billing, housekeeping & banquet management (From ₹85,000)\n• **Restaurants & Cafes**: Table/Takeaway POS, instant Kitchen Order Tickets (KOT/KDS), QR digital menus & recipe stock control (From ₹65,000)\n• **Specialty Retail Shops** (Apparel, Sweets, Hardware, Boutiques): Barcode/weight-scale GST POS, size/color matrix & supplier khata (From ₹34,999+)\n• **Clinics, Pathology Labs, Salons, Gyms & Wholesalers**: OPD queues, PDF lab reports, memberships, and B2B godown ERP.`;
      chips = ['Configure Custom Software Quote', 'Try BillEase POS Simulator', 'Chat with Chandan on WhatsApp'];
    } else if (q.includes('billing') || q.includes('supermarket') || q.includes('grocery') || q.includes('pos') || q.includes('retail') || q.includes('barcode') || q.includes('receipt')) {
      appCode = 'BILLEASE';
      reply = `**BillEase Pro** is our universal Clean Architecture POS & retail billing platform:\n• Keyboard-driven POS (F2 search, F4 discount, F8 tender, Ctrl+P print)\n• 58mm/80mm thermal receipts & full A4 GST invoices (CGST/SGST/IGST & HSN)\n• Hold/Resume draft bills, promo coupons, sales returns & GRN stock management\n• Multi-counter shift reconciliation, P&L analytics & TOTP 2FA authentication.`;
      chips = ['Try BillEase POS Simulator', 'Generate Sample Thermal Receipt', 'Get BillEase Pricing'];
    } else if (q.includes('school') || q.includes('coaching') || q.includes('college') || q.includes('edu') || q.includes('student') || q.includes('fee') || q.includes('attendance') || q.includes('report card')) {
      appCode = 'EDUMANAGE';
      reply = `**EduManage Pro** is a complete Campus & Coaching Institute ERP:\n• Student 360 Admission CRM, class promotions & PDF Student ID cards\n• Multi-particular Fee Structures, scholarships/concessions, Day-Book & printable vouchers\n• Daily attendance, leave requests, homework grading & CBSE/ICSE Exam Rank Lists\n• Conflict-free Timetable scheduler, GPS Transport passes & Library book issue/return.`;
      chips = ['Try EduManage Fee Calculator', 'View Sample Report Card', 'Request School Demo'];
    } else if (q.includes('pharmacy') || q.includes('chemist') || q.includes('medicine') || q.includes('drug') || q.includes('expiry') || q.includes('salt') || q.includes('pharma')) {
      appCode = 'PHARMASHOP';
      reply = `**PharmaShop** provides full healthcare retail compliance & smart POS:\n• Fast POS supporting Strip & Loose tablet billing + Parked Bills\n• Multi-Batch FIFO stock consumption with Expiry Risk Matrix (Safe / Near Expiry / Expired Blocked)\n• Generic Salt & Jan Aushadhi composition substitute finder\n• Schedule H, H1 & X register with Pharmacist Rx queue, Chronic Auto-Refill & 21 GSTR-1/P&L reports.`;
      chips = ['Test Salt Substitute Finder', 'Test Batch Expiry Simulator', 'Get PharmaShop Pricing'];
    } else if (q.includes('custom') || q.includes('migration') || q.includes('legacy') || q.includes('chandan') || q.includes('experience') || q.includes('architect') || q.includes('.net') || q.includes('angular')) {
      reply = `**Chandan Kr Mandal** is a Technical Lead with **11+ years of enterprise experience** at Cognizant. He specializes in:\n• Enterprise .NET Core 8, C#, Web API, Angular 8–20 & MS SQL Server\n• Upgrading legacy ASP.NET/Angular apps to Clean Architecture + MediatR CQRS\n• Custom business software tailored to your exact operational workflow\n• Performance tuning, security hardening (JWT, 2FA, AES-256 PII), and CI/CD deployment.\n\nYou can request custom modules for any existing suite or commission a brand-new application!`;
      chips = ['Configure Custom Software Quote', 'Contact Chandan Directly', 'View Verified Resume & LinkedIn'];
    } else {
      reply = `I can help you explore our 5 production-grade business applications:\n1. **BillEase Pro** (Universal POS, Coupons, GRN & GST Billing)\n2. **ShreeJewellers ERP** (Jewelry, Bullion, HUID & Gold Loans)\n3. **MobileHub Pro** (Dual-IMEI, 8-Pt Repair Desk & 4-Tier Loyalty)\n4. **EduManage Pro** (Admissions, Fees, ID Cards, Exams & Transport)\n5. **PharmaShop** (Strip/Loose POS, FIFO Expiry & Salt Substitutes)\n\nOr we can build a **100% custom enterprise solution** tailored to your exact business workflow. What type of business do you run?`;
      chips = ['I run a Retail Shop', 'I own a Jewelry Business', 'I run a Mobile / Electronics Shop', 'I run a School / Coaching Center', 'I run a Pharmacy'];
    }

    return {
      id: Date.now().toString(),
      sender: 'assistant',
      text: reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      recommendedAppCode: appCode,
      actionChips: chips
    };
  }

  // Export Both Inquiries & Quotes to CSV (returns count exported)
  exportDataToCSV(): number {
    const inqList = this.inquiries();
    const quoteList = this.quotes();
    const totalCount = inqList.length + quoteList.length;
    if (totalCount === 0) {
      return 0;
    }

    const headers = ['Record Type', 'ID / Reference', 'Name', 'Business', 'Mobile', 'Email', 'App Code', 'Scope / Deployment', 'Estimated Budget / Method', 'Date', 'Notes'];
    const inqRows = inqList.map(i => [
      'Inquiry',
      i.id,
      `"${i.fullName}"`,
      `"${i.businessName || ''}"`,
      `"${i.mobile}"`,
      `"${i.email}"`,
      `"${i.interestedAppCode || 'General'}"`,
      `"${i.requirementType}"`,
      `"${i.preferredContactMethod}"`,
      `"${i.submittedAt}"`,
      `"${(i.messageDetails || '').replace(/"/g, '""')}"`
    ]);

    const quoteRows = quoteList.map(q => [
      'Quote',
      q.referenceNumber,
      `"${q.clientName}"`,
      `"${q.businessName}"`,
      `"${q.mobile}"`,
      `"${q.email}"`,
      `"${q.baseAppCode}"`,
      `"${q.deploymentType} (${q.counters}C/${q.branches}B, ${q.maintenancePlan})"`,
      `"₹${q.estimatedMinCost} - ₹${q.estimatedMaxCost}"`,
      `"${q.generatedAt}"`,
      `"${(q.selectedAddons || []).join(' | ').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...inqRows.map(e => e.join(',')), ...quoteRows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BizCraft_Leads_Quotes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return totalCount;
  }
}
