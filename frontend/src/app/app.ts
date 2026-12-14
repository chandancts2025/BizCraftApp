import { Component, computed, ElementRef, HostListener, inject, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BizService } from './services/biz.service';
import { SeoService } from './services/seo.service';
import { BillItem, QuoteConfiguration, RepairTicket } from './models/biz.models';

export interface PharmaCartItem {
  id: string;
  name: string;
  salt: string;
  batch: string;
  exp: string;
  rack: string;
  qty: number;
  stripMrp: number;
  unitsPerStrip: number;
  packMode: 'Strip' | 'Loose';
  isGeneric?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  readonly bizService = inject(BizService);
  readonly seoService = inject(SeoService);

  @ViewChild('posBarcodeField') posBarcodeField?: ElementRef<HTMLInputElement>;
  @ViewChild('aiChatScroll') aiChatScroll?: ElementRef<HTMLDivElement>;

  // Profile data
  readonly architect = {
    name: 'Chandan Kr Mandal',
    title: 'Senior Associate Projects / Technical Lead (Cognizant)',
    experienceYears: 11,
    mobile: '+91 9851632391',
    mobileRaw: '9851632391',
    email: 'chandankr.mandal87@gmail.com',
    emailAlt: 'chandanmandal0@gmail.com',
    address: '3B8-2D, Sanhita Township, Newtown, Kolkata - 700135, West Bengal',
    linkedIn: 'https://www.linkedin.com/in/chandankrmandal',
    education: 'MCA (Bangalore University, 2011) | BCA (WBUT, 2008)',
    company: 'Cognizant Technology Solutions India Pvt. Ltd (Mar 2019 - Present)'
  };

  // Global UI State
  selectedCategory = signal<string>('ALL');
  activeSimulatorTab = signal<string>('BILLEASE');
  isLeadsDrawerOpen = signal<boolean>(false);
  isMobileMenuOpen = signal<boolean>(false);
  activeNav = signal<string>('hero');
  inquirySubmittedAlert = signal<string | null>(null);
  quoteSubmittedAlert = signal<QuoteConfiguration | null>(null);

  // Toast Notification System (Replaces blocking browser alerts)
  toastNotification = signal<{ type: 'success' | 'info' | 'warning' | 'error'; text: string } | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  showToast(text: string, type: 'success' | 'info' | 'warning' | 'error' = 'info'): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastNotification.set({ text, type });
    this.toastTimer = setTimeout(() => {
      this.toastNotification.set(null);
    }, 4500);
  }

  dismissToast(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastNotification.set(null);
  }

  // SEO & Google Search Inspector State
  isSeoModalOpen = signal<boolean>(false);
  seoPreviewTarget = signal<string>('ALL');

  // FAQ & Knowledge Base State
  faqSearchQuery = signal<string>('');
  selectedFaqCategory = signal<string>('ALL');
  expandedFaqId = signal<number | null>(1);

  readonly faqs = [
    {
      id: 1,
      category: 'GENERAL',
      categoryLabel: 'Custom Software & Deployment',
      question: 'Can any shop owner or business (Shop, Hotel, Restaurant, Clinic) request a custom application?',
      answer: 'Yes, absolutely! Beyond our 5 turnkey applications, BizCraft Solutions builds 100% bespoke applications tailored for Retail Shops, Hotels & Resorts, Restaurants & Cloud Kitchens, Clinics & Labs, Salons/Gyms, and Wholesale Distributors. Built with Clean Architecture (.NET Core 8 + Angular 20), you can adapt any existing suite or commission a brand-new application built to your exact workflow.'
    },
    {
      id: 2,
      category: 'ARCHITECT',
      categoryLabel: 'Lead Architect & Credentials',
      question: 'Who is the principal architect and developer behind BizCraft Solutions?',
      answer: 'BizCraft Solutions is architected and engineered by Chandan Kr Mandal, Senior Associate Projects / Technical Lead at Cognizant with 11+ years of experience in enterprise full-stack development (ASP.NET Core, Angular, SQL Server, Microservices). Based in Newtown, Kolkata - 700135, West Bengal.'
    },
    {
      id: 3,
      category: 'JEWELRY',
      categoryLabel: 'Jewelry ERP & HUID',
      question: 'How does ShreeJewellers ERP handle BIS HUID hallmarking and Gold Loans?',
      answer: 'ShreeJewellers ERP enforces mandatory 6-digit alphanumeric BIS HUID tag verification for jewelry pieces, calculates net gold weight & wastage across 24K/22K/18K, and includes a complete Gold Loan (Girvi) lifecycle engine with 75% LTV eligibility, daily/monthly interest accrual, and repayment waterfall tracking.'
    },
    {
      id: 4,
      category: 'HARDWARE',
      categoryLabel: 'POS Hardware & Printing',
      question: 'What hardware is supported for POS and Retail billing in BillEase Pro?',
      answer: 'Our systems seamlessly support 58mm & 80mm ESC/POS thermal receipt printers, standard A4/A5 laser/inkjet printers, USB & Bluetooth barcode scanners, cash drawers, and RS-232 electronic weighing balances with real-time tare weight capture.'
    },
    {
      id: 5,
      category: 'PRICING',
      categoryLabel: 'Pricing, Hosting, Pages & AMC',
      question: 'How is total cost broken down across App License, Hosting/Domain, Static vs Dynamic Pages, Customization & AMC?',
      answer: 'Enterprise turnkey application licenses range from ₹34,999 (BillEase Pro) to ₹79,999 (ShreeJewellers ERP) based on module depth and compliance. Managed Cloud Server + Domain + SSL + SQL DB runs ₹10,000–₹20,000/yr. Extra Static pages cost ₹2,500–₹3,500/page and Dynamic API/DB pages cost ₹6,500–₹9,500/page. Customization starts at ₹8,000, and periodic SLA maintenance (AMC) ranges from ₹3,000–₹7,000/mo (or annual plans with 2 months free).'
    },
    {
      id: 6,
      category: 'MOBILE',
      categoryLabel: 'Mobile Shop & Repair',
      question: 'Can MobileHub Pro track technician repairs, loyalty tiers, and customer orders?',
      answer: 'Yes! MobileHub Pro generates serialized repair job-sheets with 8-point hardware diagnostics & customer passcodes, tracks spare parts consumed, includes a self-service customer repair status tracker, and offers a 4-tier loyalty rewards storefront (Bronze to Platinum).'
    },
    {
      id: 7,
      category: 'PHARMA',
      categoryLabel: 'Pharmacy & Drug Safety',
      question: 'How does PharmaShop handle Strip/Loose dispensing, FIFO expiry, and Schedule H drugs?',
      answer: 'PharmaShop supports Strip and Loose tablet billing, multi-batch FIFO consumption that automatically blocks expired stock, generic chemical salt matching (Jan Aushadhi equivalents), and Schedule H/H1 statutory registers with doctor registration logs.'
    },
    {
      id: 8,
      category: 'CONTACT',
      categoryLabel: 'Consultation & Demo',
      question: 'How can I schedule a live demo or discussion with Chandan Kr Mandal?',
      answer: 'You can connect directly via WhatsApp at +91 9851632391, email chandankr.mandal87@gmail.com, or submit the contact form on this platform. Live screen-share walkthroughs via Teams or Google Meet can be arranged within 24 hours.'
    },
    {
      id: 9,
      category: 'GENERAL',
      categoryLabel: 'Hotels, Restaurants & Retail Shops',
      question: 'What features can you build for Hotels, Restaurants, or Specialty Shops?',
      answer: 'For Hotels & Guest Houses we build room reservation calendars, check-in/check-out guest folios, GST tariff slabs, housekeeping & banquet billing. For Restaurants & Cloud Kitchens we build Dine-In Table POS, Digital KOT (Kitchen Display), QR menu ordering, recipe inventory & aggregator sync. For specialty Retail Shops (Apparel, Sweets, Hardware, Boutiques), we deliver barcode/weight-scale POS, supplier khata & WhatsApp digital receipts.'
    }
  ];

  // Custom Business Verticals Showcase (Beyond the 5 Core Turnkey Products)
  readonly customBusinessVerticals = [
    {
      id: 'retail-shop',
      icon: '🏪',
      badge: 'Retail & Wholesale',
      title: 'Custom Retail & Specialty Shop Software',
      examples: 'Garments, Footwear, Sweets/Bakery, Hardware, Electronics & Kirana',
      startingFrom: '₹34,999 – ₹85,000',
      suggestedBaseApp: 'BILLEASE',
      requirementType: 'Custom Modifications',
      accentClass: 'vertical-blue',
      features: [
        'Barcode & Weight-Scale GST POS Billing',
        'Size / Color / Batch / MRP Matrix Stock',
        'Supplier Credit (Khata) & Purchase GRN',
        'WhatsApp Digital Receipts & Loyalty Offers'
      ]
    },
    {
      id: 'hotel',
      icon: '🏨',
      badge: 'Hospitality PMS',
      title: 'Hotel, Resort & Guest House Management',
      examples: 'Hotels, Boutique Resorts, Lodges, Homestays & Banquet Halls',
      startingFrom: 'From ₹85,000',
      suggestedBaseApp: 'CUSTOM',
      requirementType: 'Brand New Development',
      accentClass: 'vertical-amber',
      features: [
        'Live Room Availability & Reservation Calendar',
        'Check-In / Check-Out Folio & Split GST Billing',
        'Housekeeping Status & Room Service Ordering',
        'Banquet Hall Booking, Advance & Guest ID KYC'
      ]
    },
    {
      id: 'restaurant',
      icon: '🍽️',
      badge: 'F&B POS & KOT',
      title: 'Restaurant, Cafe & Cloud Kitchen POS',
      examples: 'Fine-Dining Restaurants, Cafes, Fast-Food, QSR & Bars',
      startingFrom: 'From ₹65,000',
      suggestedBaseApp: 'CUSTOM',
      requirementType: 'Brand New Development',
      accentClass: 'vertical-rose',
      features: [
        'Interactive Dine-In Table & Takeaway/Delivery POS',
        'Instant Kitchen Order Ticket (KOT) Thermal/KDS',
        'QR Code Digital Table Menu & Waiter Captain App',
        'Recipe BOM Inventory & Daily Food Costing P&L'
      ]
    },
    {
      id: 'clinic',
      icon: '🩺',
      badge: 'Healthcare & OPD',
      title: 'Clinic, Pathology Lab & OPD Management',
      examples: 'Poly-Clinics, Dental Studios, Diagnostic Labs & Nursing Homes',
      startingFrom: 'From ₹85,000',
      suggestedBaseApp: 'CUSTOM',
      requirementType: 'Brand New Development',
      accentClass: 'vertical-emerald',
      features: [
        'Patient OPD Appointment & Live Token Queue Screen',
        'Doctor Digital Prescription (Rx) & Visit History',
        'Pathology Lab Test Values & Printable PDF Reports',
        'Combined Consultation, Procedure & Lab GST Billing'
      ]
    },
    {
      id: 'salon-gym',
      icon: '💈',
      badge: 'Service & Membership',
      title: 'Salon, Spa, Fitness Gym & Studio ERP',
      examples: 'Beauty Salons, Wellness Spas, Gyms, Yoga & Repair Studios',
      startingFrom: 'From ₹55,000',
      suggestedBaseApp: 'CUSTOM',
      requirementType: 'Brand New Development',
      accentClass: 'vertical-purple',
      features: [
        'Customer Slot Booking & Stylist/Trainer Roster',
        'Membership Plans, Prepaid Packages & Expiry Alerts',
        'Staff Commission Calculator & Consumable Tracking',
        'Automated WhatsApp Renewal & Feedback Reminders'
      ]
    },
    {
      id: 'wholesale',
      icon: '🏭',
      badge: 'B2B Distribution',
      title: 'Wholesale, Godown & Custom Business ERP',
      examples: 'FMCG Distributors, Cold Storage, Agencies & Manufacturing',
      startingFrom: 'From ₹85,000',
      suggestedBaseApp: 'CUSTOM',
      requirementType: 'Brand New Development',
      accentClass: 'vertical-indigo',
      features: [
        'Multi-Warehouse Godown & Batch Stock Transfers',
        'Delivery Challan to Consolidated GST Tax Invoice',
        'B2B Dealer Order Portal & Field Salesman App',
        'Party Outstanding Aging, e-Way Bill & Tally Sync'
      ]
    }
  ];

  selectCustomVerticalQuote(vertical: { title: string; suggestedBaseApp: string; features: string[] }): void {
    this.quoteBaseApp.set(vertical.suggestedBaseApp);
    if (vertical.suggestedBaseApp === 'CUSTOM') {
      this.quoteCustomizationTier.set('Custom Workflow Modules');
    } else {
      this.quoteCustomizationTier.set('UI & Invoice Branding');
    }
    this.quoteNotes = `Custom Requirement (${vertical.title}): Need ${vertical.features.join(', ')}.`;
    this.showToast(`Loaded "${vertical.title}" scope into the Quote Builder below.`, 'success');
    this.scrollTo('quote-builder');
  }

  inquireCustomVertical(vertical: { title: string; suggestedBaseApp: string; requirementType: string; features: string[] }): void {
    this.contactApp = vertical.suggestedBaseApp;
    this.contactRequirementType = vertical.requirementType;
    this.contactMessage = `Hi Chandan, I am looking for a customized application for my business (${vertical.title}). Key modules needed: ${vertical.features.join(', ')}. Please share a demo and proposal.`;
    this.showToast(`Pre-filled consultation form for "${vertical.title}".`, 'info');
    this.scrollTo('contact');
  }

  filteredFaqs = computed(() => {
    const q = this.faqSearchQuery().toLowerCase().trim();
    const cat = this.selectedFaqCategory();
    return this.faqs.filter(f => {
      const matchesCat = cat === 'ALL' || f.category === cat;
      const matchesQuery = !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  });

  toggleFaq(id: number): void {
    this.expandedFaqId.update(curr => (curr === id ? null : id));
  }

  ngOnInit(): void {
    this.seoService.initDefaultSeo();
    this.loadSimulatorStateFromStorage();
  }

  private loadSimulatorStateFromStorage(): void {
    try {
      const sales = localStorage.getItem('bizcraft_sim_pos_sales');
      if (sales) this.posSalesLog.set(JSON.parse(sales));
      const loans = localStorage.getItem('bizcraft_sim_gold_loans');
      if (loans) this.goldLoans.set(JSON.parse(loans));
      const tickets = localStorage.getItem('bizcraft_sim_repair_tickets');
      if (tickets) this.repairTickets.set(JSON.parse(tickets));
      const paidQ = localStorage.getItem('bizcraft_sim_edu_paid');
      if (paidQ) this.eduPaidQuarters.set(JSON.parse(paidQ));
      const rxLog = localStorage.getItem('bizcraft_sim_pharma_h1');
      if (rxLog) this.pharmaH1Logs.set(JSON.parse(rxLog));
    } catch {}
  }

  private saveSimKey(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  // Real Keyboard Shortcuts for BillEase Pro POS Simulator (F2 / F4 / F8)
  @HostListener('window:keydown', ['$event'])
  handlePosShortcuts(event: KeyboardEvent): void {
    if (this.activeSimulatorTab() !== 'BILLEASE' || this.isPrintModalOpen()) return;
    if (event.key === 'F2') {
      event.preventDefault();
      this.posBarcodeField?.nativeElement?.focus();
      this.showToast('POS Shortcut [F2]: Barcode Scanner Search Focused', 'info');
    } else if (event.key === 'F4') {
      event.preventDefault();
      this.discountPercent.update(d => (d === 5 ? 10 : 5));
      this.playScannerBeep();
      this.showToast(`POS Shortcut [F4]: Quick Discount toggled to ${this.discountPercent()}%`, 'info');
    } else if (event.key === 'F8') {
      event.preventDefault();
      this.openPrintPreview('BILLEASE', 'THERMAL');
    }
  }

  setSimulatorTab(tab: string): void {
    this.activeSimulatorTab.set(tab);
    this.seoService.updateForProduct(tab);
  }

  openSeoModal(target: string = 'ALL'): void {
    this.seoPreviewTarget.set(target);
    this.isSeoModalOpen.set(true);
  }

  closeSeoModal(): void {
    this.isSeoModalOpen.set(false);
  }

  // ==========================================
  // UNIVERSAL PRINT ENGINE & AUDIO FX
  // ==========================================
  isPrintModalOpen = signal<boolean>(false);
  activePrintDocType = signal<'BILLEASE' | 'SHREEJEWEL' | 'MOBILEHUB' | 'EDUMANAGE' | 'PHARMASHOP'>('BILLEASE');
  printFormat = signal<'THERMAL' | 'A4'>('THERMAL');
  isAudioMuted = signal<boolean>(false);

  toggleAudio(): void {
    this.isAudioMuted.update(v => !v);
  }

  playScannerBeep(): void {
    if (this.isAudioMuted()) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {}
  }

  openPrintPreview(docType: 'BILLEASE' | 'SHREEJEWEL' | 'MOBILEHUB' | 'EDUMANAGE' | 'PHARMASHOP', format: 'THERMAL' | 'A4' = 'THERMAL'): void {
    this.activePrintDocType.set(docType);
    this.printFormat.set(format);
    this.isPrintModalOpen.set(true);
  }

  closePrintPreview(): void {
    this.isPrintModalOpen.set(false);
  }

  executePrint(): void {
    const printEl = document.getElementById('printable-invoice-container');
    if (!printEl) {
      window.print();
      return;
    }

    try {
      const existingIframe = document.getElementById('bizcraft-print-frame');
      if (existingIframe) existingIframe.remove();

      const iframe = document.createElement('iframe');
      iframe.id = 'bizcraft-print-frame';
      iframe.style.position = 'fixed';
      iframe.style.top = '-9999px';
      iframe.style.left = '-9999px';
      iframe.style.width = '0px';
      iframe.style.height = '0px';
      iframe.style.border = 'none';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (!doc) {
        window.print();
        return;
      }

      let styleTags = '';
      document.querySelectorAll('style, link[rel="stylesheet"]').forEach(node => {
        styleTags += node.outerHTML;
      });

      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>BizCraft Document Print - ${this.activePrintDocType()}</title>
            ${styleTags}
            <style>
              @page { margin: 6mm; size: auto; }
              * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; box-sizing: border-box; }
              body { margin: 0; padding: 10px; background: #ffffff !important; color: #0f172a !important; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
              .no-print { display: none !important; }
              #printable-invoice-container { display: block !important; width: 100% !important; margin: 0 auto !important; padding: 0 !important; background: #ffffff !important; }
              .thermal-receipt-sheet { width: 78mm !important; max-width: 78mm !important; margin: 0 auto !important; padding: 4mm !important; border: 1px dashed #475569 !important; font-family: 'Courier New', Courier, monospace !important; background: #ffffff !important; }
              .a4-invoice-sheet { width: 100% !important; max-width: 820px !important; margin: 0 auto !important; padding: 10mm 14mm !important; border: 1px solid #cbd5e1 !important; box-shadow: none !important; background: #ffffff !important; }
            </style>
          </head>
          <body>
            <div id="printable-invoice-container">${printEl.innerHTML}</div>
          </body>
        </html>
      `);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          window.print();
        }
      }, 300);
    } catch {
      window.print();
    }
  }

  shareReceiptViaWhatsApp(): void {
    let text = '';
    const doc = this.activePrintDocType();
    if (doc === 'BILLEASE') {
      text = `*SUPERMART RETAIL STORE - POS INVOICE*\nInvoice: ${this.receiptNo()}\nCustomer: ${this.posCustomerName()}\nTotal Items: ${this.cartItems().length}\n*Grand Total: ₹${this.cartGrandTotal()}*\nPayment Mode: ${this.selectedPaymentMode()}\nThank you for shopping with us!`;
    } else if (doc === 'SHREEJEWEL') {
      text = `*SHREEJEWELLERS & BULLION MERCHANTS*\nInvoice: SJ-2026-8810\nArticle: ${this.ornamentName()} (${this.selectedKarat()})\nNet Wt: ${this.netGoldWeight()}g | ${this.huidBarcode()}\n*Net Payable: ₹${this.jewelryGrandTotal()}*\nCertified BIS Hallmarked.`;
    } else if (doc === 'MOBILEHUB') {
      const topTicket = this.repairTickets()[0];
      text = `*MOBILEHUB PRO REPAIR CARE*\nJob Sheet: ${topTicket?.ticketNo || 'JOB-2026-1092'}\nCustomer: ${topTicket?.customerName || 'Rahul Banerjee'}\nDevice: ${topTicket?.brand || 'Samsung'} ${topTicket?.model || 'Galaxy S23 5G'}\nStatus: ${topTicket?.status || 'Ready for Pickup'}\n*Balance Due: ₹${this.mobileBalanceDue()}*`;
    } else if (doc === 'EDUMANAGE') {
      text = `*ST. XAVIER'S CONVENT ACADEMY*\nFee Receipt: ${this.paymentVoucherNo()}\nStudent: ${this.eduStudentName()} (${this.eduClassGrade()})\nQuarter: ${this.selectedQuarter()}\n*Amount Received: ₹${this.eduTotalFee()}*`;
    } else {
      text = `*NEWTOWN WELLNESS PHARMACY*\nCash Memo: RX-2026-7491\nPatient: ${this.patientName()}\nDoctor: ${this.doctorName()}\n*Total Payable: ₹${this.pharmaCartGrandTotal()}*\nSchedule H/H1 statutory compliance verified.`;
    }
    window.open(`https://wa.me/919851632391?text=${encodeURIComponent(text)}`, '_blank');
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(v => !v);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  // Filtered Products
  filteredProducts = computed(() => {
    const cat = this.selectedCategory();
    const list = this.bizService.products();
    if (cat === 'ALL') return list;
    return list.filter(p => p.appCode === cat);
  });

  // ==========================================
  // SIMULATOR 1: BILLEASE PRO (RETAIL POS)
  // ==========================================
  billCatalog: BillItem[] = [
    { id: '1', name: 'Fresh Cow Milk 1L', barcode: '8901234001', price: 62.00, qty: 1, gstPercent: 5 },
    { id: '2', name: 'Royal Basmati Rice 5kg', barcode: '8901234002', price: 440.00, qty: 1, gstPercent: 5 },
    { id: '3', name: 'Sunflower Cooking Oil 1L', barcode: '8901234003', price: 135.00, qty: 1, gstPercent: 5 },
    { id: '4', name: 'Organic Almonds 250g', barcode: '8901234004', price: 210.00, qty: 1, gstPercent: 12 },
    { id: '5', name: 'Gentle Bathing Soap 4-Pack', barcode: '8901234005', price: 160.00, qty: 1, gstPercent: 18 }
  ];

  cartItems = signal<BillItem[]>([
    { id: '1', name: 'Fresh Cow Milk 1L', barcode: '8901234001', price: 62.00, qty: 2, gstPercent: 5 },
    { id: '2', name: 'Royal Basmati Rice 5kg', barcode: '8901234002', price: 440.00, qty: 1, gstPercent: 5 },
    { id: '5', name: 'Gentle Bathing Soap 4-Pack', barcode: '8901234005', price: 160.00, qty: 1, gstPercent: 18 }
  ]);

  barcodeInput = '';
  discountPercent = signal<number>(5);
  promoCodeInput = '';
  appliedPromo = signal<{ code: string; percent: number } | null>(null);
  selectedPaymentMode = signal<'CASH' | 'UPI' | 'CARD'>('UPI');
  receiptNo = signal<string>('INV-2026-8841');

  // Parked / Hold Bills (synced with BillEase Pro Draft Invoices feature)
  parkedBills = signal<Array<{ id: string; customer: string; items: BillItem[]; total: number; time: string }>>([]);

  posTenderAmount = signal<number>(1000);
  posCustomerPhone = signal<string>('9851632391');
  posCustomerName = signal<string>('Rahul Banerjee');
  posLoyaltyPoints = signal<number>(420);
  posPointsApplied = signal<boolean>(false);

  cartSubtotal = computed(() => this.cartItems().reduce((sum, item) => sum + (item.price * item.qty), 0));

  effectiveDiscountPercent = computed(() => {
    const base = this.discountPercent();
    const promo = this.appliedPromo()?.percent || 0;
    return Math.min(50, base + promo);
  });

  cartDiscountAmount = computed(() => Math.round((this.cartSubtotal() * this.effectiveDiscountPercent()) / 100));

  cartGstTotal = computed(() => {
    return this.cartItems().reduce((sum, item) => {
      const lineTotal = item.price * item.qty;
      return sum + (lineTotal * item.gstPercent) / 100;
    }, 0);
  });

  cartGrandTotal = computed(() => {
    const raw = this.cartSubtotal() - this.cartDiscountAmount() + this.cartGstTotal();
    const loyaltyCredit = this.posPointsApplied() ? 210 : 0;
    return Math.max(0, Math.round(raw - loyaltyCredit));
  });

  posChangeReturn = computed(() => Math.max(0, this.posTenderAmount() - this.cartGrandTotal()));

  setTenderQuick(amount: number): void {
    this.posTenderAmount.set(amount);
  }

  toggleLoyaltyPoints(): void {
    this.posPointsApplied.update(v => !v);
    this.playScannerBeep();
  }

  applyPromoCode(): void {
    const code = this.promoCodeInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'WELCOME5') {
      this.appliedPromo.set({ code, percent: 5 });
      this.showToast('Promo Coupon WELCOME5 applied (+5% instant savings)!', 'success');
    } else if (code === 'SUPER10') {
      this.appliedPromo.set({ code, percent: 10 });
      this.showToast('Promo Coupon SUPER10 applied (+10% instant savings)!', 'success');
    } else {
      this.showToast('Invalid coupon. Try WELCOME5 or SUPER10 for demo discount.', 'warning');
      return;
    }
    this.playScannerBeep();
    this.promoCodeInput = '';
  }

  holdCurrentBill(): void {
    if (this.cartItems().length === 0) {
      this.showToast('Add at least one item before holding a bill.', 'warning');
      return;
    }
    const parked = {
      id: 'HOLD-' + Math.floor(100 + Math.random() * 900),
      customer: this.posCustomerName(),
      items: [...this.cartItems()],
      total: this.cartGrandTotal(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.parkedBills.update(list => [parked, ...list]);
    this.cartItems.set([]);
    this.playScannerBeep();
    this.showToast(`Bill #${parked.id} parked (${parked.customer}). Terminal ready for next walk-in!`, 'info');
  }

  resumeParkedBill(id: string): void {
    const found = this.parkedBills().find(b => b.id === id);
    if (!found) return;
    this.cartItems.set(found.items);
    this.posCustomerName.set(found.customer);
    this.parkedBills.update(list => list.filter(b => b.id !== id));
    this.playScannerBeep();
    this.showToast(`Resumed parked bill #${id}`, 'success');
  }

  posSalesLog = signal<Array<{ invoiceNo: string; customer: string; itemsCount: number; total: number; mode: string; time: string }>>([
    { invoiceNo: 'INV-2026-8840', customer: 'Anirban Das', itemsCount: 4, total: 920, mode: 'UPI', time: '11:15 AM' }
  ]);

  completePosSale(): void {
    if (this.cartItems().length === 0) {
      this.showToast('Scan or add items before completing the POS sale.', 'warning');
      return;
    }
    const saleRecord = {
      invoiceNo: this.receiptNo(),
      customer: this.posCustomerName(),
      itemsCount: this.cartItems().reduce((s, i) => s + i.qty, 0),
      total: this.cartGrandTotal(),
      mode: this.selectedPaymentMode(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.posSalesLog.update(log => {
      const updated = [saleRecord, ...log].slice(0, 8);
      this.saveSimKey('bizcraft_sim_pos_sales', updated);
      return updated;
    });
    const nextNum = parseInt(this.receiptNo().split('-').pop() || '8841', 10) + 1;
    this.receiptNo.set(`INV-2026-${nextNum}`);
    this.posLoyaltyPoints.update(pts => pts + 25);
    this.cartItems.set([]);
    this.appliedPromo.set(null);
    this.posPointsApplied.set(false);
    this.playScannerBeep();
    this.showToast(`Sale ${saleRecord.invoiceNo} (₹${saleRecord.total}) saved to Local Shift Register!`, 'success');
  }

  addCartItem(item: BillItem): void {
    this.playScannerBeep();
    const existing = this.cartItems().find(i => i.id === item.id);
    if (existing) {
      this.updateQty(item.id, existing.qty + 1);
    } else {
      this.cartItems.set([...this.cartItems(), { ...item, qty: 1 }]);
    }
  }

  scanBarcode(): void {
    if (!this.barcodeInput.trim()) return;
    const found = this.billCatalog.find(
      i => i.barcode === this.barcodeInput.trim() || i.name.toLowerCase().includes(this.barcodeInput.toLowerCase())
    );
    if (found) {
      this.addCartItem(found);
      this.barcodeInput = '';
    } else {
      this.showToast(`Item "${this.barcodeInput}" not found. Try barcode 8901234001 or item name.`, 'warning');
    }
  }

  updateQty(id: string, qty: number): void {
    if (qty <= 0) {
      this.cartItems.set(this.cartItems().filter(i => i.id !== id));
    } else {
      this.cartItems.set(this.cartItems().map(i => (i.id === id ? { ...i, qty } : i)));
    }
  }

  clearCart(): void {
    this.cartItems.set([]);
    this.appliedPromo.set(null);
    this.posPointsApplied.set(false);
  }

  // ==========================================
  // SIMULATOR 2: SHREEJEWELLERS ERP (SHOWROOM + GOLD LOAN)
  // ==========================================
  jewelSubTab = signal<'SHOWROOM' | 'GOLDLOAN'>('SHOWROOM');
  goldRate24K = signal<number>(76500); // per 10g
  goldRate22K = computed(() => Math.round(this.goldRate24K() * (22 / 24)));
  goldRate18K = computed(() => Math.round(this.goldRate24K() * (18 / 24)));
  silverRate999 = signal<number>(920); // per 10g
  bullionLastUpdated = signal<string>('MCX Live • Today 21:30');
  isRefreshingRates = signal<boolean>(false);
  bisVerificationModalOpen = signal<boolean>(false);

  jewelryCustomerName = signal<string>('Debashis Roy');
  jewelryCustomerPhone = signal<string>('9831098765');
  selectedKarat = signal<'24K' | '22K' | '18K' | 'SILVER'>('22K');
  ornamentName = signal<string>('Royal Kundan Bridal Necklace');
  grossWeight = signal<number>(35.80);
  stoneWeight = signal<number>(3.30);
  wastagePercent = signal<number>(4.5);
  makingChargePerGram = signal<number>(520);
  hasOldGoldExchange = signal<boolean>(true);
  oldGoldWeight = signal<number>(8.50);
  oldGoldPurityPercent = signal<number>(88);
  huidBarcode = signal<string>('HUID: WB9851-K22-8761');

  jewelryCatalog = [
    { id: 'J1', name: 'Royal Kundan Bridal Necklace', karat: '22K' as const, gross: 35.80, stone: 3.30, wastage: 4.5, making: 520, icon: '👑', tag: 'Bridal Set' },
    { id: 'J2', name: 'Solitaire Diamond Engagement Ring', karat: '18K' as const, gross: 4.85, stone: 0.65, wastage: 2.0, making: 850, icon: '💍', tag: 'Solitaire' },
    { id: 'J3', name: 'Traditional Temple Gold Choker', karat: '22K' as const, gross: 46.50, stone: 1.50, wastage: 5.0, making: 490, icon: '📿', tag: 'Antique Gold' },
    { id: 'J4', name: 'Lightweight Floral Gold Earrings', karat: '22K' as const, gross: 7.10, stone: 0.30, wastage: 3.0, making: 420, icon: '💫', tag: 'Daily Wear' },
    { id: 'J5', name: 'Solid Men\'s Royal Kada Bangle', karat: '22K' as const, gross: 38.00, stone: 0.00, wastage: 3.5, making: 380, icon: '⚜️', tag: 'Hallmarked' },
    { id: 'J6', name: 'Lakshmi-Ganesh 24K Gold Coin (999)', karat: '24K' as const, gross: 10.00, stone: 0.00, wastage: 0.5, making: 150, icon: '🪙', tag: 'Bullion Mint' }
  ];

  selectJewelryItem(item: typeof this.jewelryCatalog[0]): void {
    this.ornamentName.set(item.name);
    this.selectedKarat.set(item.karat);
    this.grossWeight.set(item.gross);
    this.stoneWeight.set(item.stone);
    this.wastagePercent.set(item.wastage);
    this.makingChargePerGram.set(item.making);
    this.generateNewHUID();
    this.playScannerBeep();
  }

  refreshBullionRates(): void {
    this.isRefreshingRates.set(true);
    setTimeout(() => {
      const delta = (Math.floor(Math.random() * 7) - 3) * 50;
      this.goldRate24K.update(r => Math.max(70000, r + delta));
      this.bullionLastUpdated.set(`MCX Live • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      this.isRefreshingRates.set(false);
      this.showToast(`Bullion Ticker Synced: 24K Gold ₹${this.goldRate24K().toLocaleString()} / 10g`, 'success');
    }, 450);
  }

  verifyBisHuid(): void {
    this.bisVerificationModalOpen.set(true);
  }

  closeBisModal(): void {
    this.bisVerificationModalOpen.set(false);
  }

  netGoldWeight = computed(() => Math.max(0, +(this.grossWeight() - this.stoneWeight()).toFixed(3)));

  currentAppliedRatePerGram = computed(() => {
    const k = this.selectedKarat();
    if (k === '24K') return this.goldRate24K() / 10;
    if (k === '22K') return this.goldRate22K() / 10;
    if (k === '18K') return this.goldRate18K() / 10;
    return this.silverRate999() / 10;
  });

  pureMetalAmount = computed(() => Math.round(this.netGoldWeight() * this.currentAppliedRatePerGram()));

  wastageAmount = computed(() => {
    const wastageGrams = (this.netGoldWeight() * this.wastagePercent()) / 100;
    return Math.round(wastageGrams * this.currentAppliedRatePerGram());
  });

  totalMakingCharges = computed(() => Math.round(this.grossWeight() * this.makingChargePerGram()));

  jewelryGst = computed(() => {
    const sub = this.pureMetalAmount() + this.wastageAmount() + this.totalMakingCharges() + 45;
    return Math.round(sub * 0.03);
  });

  oldGoldDeduction = computed(() => {
    if (!this.hasOldGoldExchange()) return 0;
    const effectiveGrams = (this.oldGoldWeight() * this.oldGoldPurityPercent()) / 100;
    const rate24kGram = this.goldRate24K() / 10;
    return Math.round(effectiveGrams * rate24kGram * 0.97);
  });

  jewelryGrandTotal = computed(() => {
    const sub = this.pureMetalAmount() + this.wastageAmount() + this.totalMakingCharges() + 45 + this.jewelryGst();
    return Math.max(0, sub - this.oldGoldDeduction());
  });

  generateNewHUID(): void {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    this.huidBarcode.set(`HUID: ${code}-${this.selectedKarat()}`);
  }

  // Gold Loan (Girvi) Lifecycle Calculator (Aligned with JewelSHop GoldLoanController)
  loanCollateralGrams = signal<number>(40);
  loanPurityKarat = signal<'22K' | '18K' | '24K'>('22K');
  loanLtvPercent = signal<number>(75); // RBI capped 75% LTV
  loanInterestAnnual = signal<number>(12); // 12% p.a. (1% per month)
  loanTenureMonths = signal<number>(6);
  loanKycVerified = signal<boolean>(true);

  loanCollateralMarketValue = computed(() => {
    const k = this.loanPurityKarat();
    const ratePerGram = k === '24K' ? this.goldRate24K() / 10 : k === '22K' ? this.goldRate22K() / 10 : this.goldRate18K() / 10;
    return Math.round(this.loanCollateralGrams() * ratePerGram);
  });

  loanMaxEligibleAmount = computed(() => Math.round((this.loanCollateralMarketValue() * this.loanLtvPercent()) / 100));

  loanMonthlyInterest = computed(() => Math.round((this.loanMaxEligibleAmount() * (this.loanInterestAnnual() / 12)) / 100));

  loanTotalInterest = computed(() => this.loanMonthlyInterest() * this.loanTenureMonths());

  loanMaturityPayoff = computed(() => this.loanMaxEligibleAmount() + this.loanTotalInterest());

  goldLoans = signal<Array<{ loanNo: string; collateralGrams: number; purity: string; principal: number; monthlyInterest: number; paidMonths: number; status: 'Active' | 'Closed' }>>([
    { loanNo: 'GL-2026-4102', collateralGrams: 32, purity: '22K', principal: 168300, monthlyInterest: 1683, paidMonths: 2, status: 'Active' }
  ]);

  sanctionGoldLoan(): void {
    const loan = {
      loanNo: 'GL-2026-' + Math.floor(4103 + Math.random() * 890),
      collateralGrams: this.loanCollateralGrams(),
      purity: this.loanPurityKarat(),
      principal: this.loanMaxEligibleAmount(),
      monthlyInterest: this.loanMonthlyInterest(),
      paidMonths: 0,
      status: 'Active' as const
    };
    this.goldLoans.update(list => {
      const updated = [loan, ...list].slice(0, 6);
      this.saveSimKey('bizcraft_sim_gold_loans', updated);
      return updated;
    });
    this.playScannerBeep();
    this.showToast(`Gold Loan ${loan.loanNo} (₹${loan.principal.toLocaleString()}) recorded in Local Ledger!`, 'success');
  }

  payGoldLoanInterest(loanNo: string): void {
    this.goldLoans.update(list => {
      const updated = list.map(l => (l.loanNo === loanNo && l.status === 'Active' ? { ...l, paidMonths: l.paidMonths + 1 } : l));
      this.saveSimKey('bizcraft_sim_gold_loans', updated);
      return updated;
    });
    this.playScannerBeep();
    this.showToast(`1-Month Interest Installment posted for ${loanNo}`, 'info');
  }

  closeGoldLoan(loanNo: string): void {
    this.goldLoans.update(list => {
      const updated = list.map(l => (l.loanNo === loanNo ? { ...l, status: 'Closed' as const } : l));
      this.saveSimKey('bizcraft_sim_gold_loans', updated);
      return updated;
    });
    this.playScannerBeep();
    this.showToast(`Gold Loan ${loanNo} settled & collateral released!`, 'success');
  }

  // ==========================================
  // SIMULATOR 3: MOBILEHUB PRO (REPAIR + STORE + LOYALTY)
  // ==========================================
  mobileSubTab = signal<'JOBSHEET' | 'TRACKER'>('JOBSHEET');
  searchImei = '';
  trackQuery = signal<string>('JOB-2026-1092');
  loyaltyTier = signal<'Bronze (1x)' | 'Silver (1.25x)' | 'Gold (1.5x)' | 'Platinum (2x)'>('Gold (1.5x)');
  imeiLookupResult = signal<{ valid: boolean; device?: string; purchaseDate?: string; warrantyStatus?: string } | null>({
    valid: true,
    device: 'Samsung Galaxy S23 5G (256GB Phantom Black)',
    purchaseDate: '14-Aug-2024',
    warrantyStatus: 'Active Extended Care (Expires 13-Aug-2027)'
  });

  hardwareChecks = signal<{ [key: string]: boolean }>({
    screen: false,
    touch: false,
    battery: true,
    camera: true,
    port: false,
    speaker: true,
    water: true,
    faceid: true
  });

  toggleHardwareCheck(key: string): void {
    this.hardwareChecks.update(c => ({ ...c, [key]: !c[key] }));
    this.playScannerBeep();
  }

  failedDiagnosticsSummary = computed(() => {
    const c = this.hardwareChecks();
    const labels: { [k: string]: string } = {
      screen: 'Display Cracked',
      touch: 'Touch Fault',
      battery: 'Battery (<70%)',
      camera: 'Camera Issue',
      port: 'Charging Port',
      speaker: 'Audio/Mic Fault',
      water: 'Liquid Damage',
      faceid: 'Biometric Sensor'
    };
    return Object.keys(labels).filter(k => !c[k]).map(k => labels[k]);
  });

  sparePartsCatalog = [
    { id: 'P1', name: 'OEM 120Hz Dynamic AMOLED Display', cost: 4800, warranty: '90 Days' },
    { id: 'P2', name: 'Original High-Density Battery Cell', cost: 1950, warranty: '180 Days' },
    { id: 'P3', name: 'Type-C SuperVOOC Sub-Board', cost: 650, warranty: '30 Days' },
    { id: 'P4', name: 'Camera Sapphire Glass Lens', cost: 400, warranty: 'Tested' },
    { id: 'P5', name: 'Precision Frame Calibration', cost: 700, warranty: 'Lifetime' }
  ];

  selectedSpareParts = signal<string[]>(['P1', 'P5']);

  toggleSparePart(partId: string): void {
    this.selectedSpareParts.update(list => (list.includes(partId) ? list.filter(id => id !== partId) : [...list, partId]));
    this.playScannerBeep();
  }

  sparePartsTotal = computed(() => {
    return this.selectedSpareParts().reduce((sum, id) => {
      const p = this.sparePartsCatalog.find(item => item.id === id);
      return sum + (p ? p.cost : 0);
    }, 0);
  });

  mobileRepairLabor = signal<number>(500);
  totalEstimatedCost = computed(() => this.sparePartsTotal() + this.mobileRepairLabor());
  mobileAdvancePaid = signal<number>(2000);
  mobileBalanceDue = computed(() => Math.max(0, this.totalEstimatedCost() - this.mobileAdvancePaid()));

  repairTickets = signal<RepairTicket[]>([
    {
      ticketNo: 'JOB-2026-1092',
      customerName: 'Rahul Banerjee',
      mobile: '9830123456',
      brand: 'Samsung',
      model: 'Galaxy S23 5G',
      imei: '354892019284712',
      issue: 'Cracked Dynamic AMOLED Display & Frame Bent',
      status: 'Ready for Pickup',
      estimatedCost: 6000,
      advancePaid: 2000,
      technician: 'Chandan (Sr. Tech)',
      createdAt: 'Today, 11:30 AM'
    },
    {
      ticketNo: 'JOB-2026-1093',
      customerName: 'Priya Sen',
      mobile: '9831987654',
      brand: 'Apple',
      model: 'iPhone 14 Pro',
      imei: '359102847291048',
      issue: 'Battery Health 68% + Overheating',
      status: 'In Repair',
      estimatedCost: 2450,
      advancePaid: 1000,
      technician: 'Sumit R.',
      createdAt: 'Today, 02:15 PM'
    }
  ]);

  trackedTicket = computed(() => {
    const q = this.trackQuery().trim().toLowerCase();
    return this.repairTickets().find(t => t.ticketNo.toLowerCase().includes(q) || t.mobile.includes(q)) || this.repairTickets()[0];
  });

  readonly repairStageOrder: RepairTicket['status'][] = [
    'Inward / Diagnosed',
    'Spare Parts Assigned',
    'In Repair',
    'Quality Passed',
    'Ready for Pickup'
  ];

  getRepairStageIndex(status: RepairTicket['status']): number {
    return this.repairStageOrder.indexOf(status);
  }

  newTicketCustomer = 'Amitava Roy';
  newTicketMobile = '9830765432';
  newTicketBrand = 'OnePlus';
  newTicketModel = 'OnePlus 11R';
  newTicketImei = '864920194827104';
  newTicketIssue = 'Charging Port loose & slow charging';
  patternCode = signal<string>('L-Shape: 1-4-7-8-9');
  customerPasscode = signal<string>('2491');

  loadDevicePreset(preset: 'IPHONE' | 'SAMSUNG' | 'ONEPLUS'): void {
    if (preset === 'IPHONE') {
      this.searchImei = '359102847291048';
      this.newTicketBrand = 'Apple';
      this.newTicketModel = 'iPhone 15 Pro (256GB Titanium)';
      this.newTicketImei = '359102847291048';
      this.newTicketIssue = 'Front Screen shattered, FaceID intact';
      this.selectedSpareParts.set(['P1']);
      this.hardwareChecks.set({ screen: false, touch: false, battery: true, camera: true, port: true, speaker: true, water: true, faceid: true });
      this.patternCode.set('PIN: 110482');
      this.imeiLookupResult.set({ valid: true, device: 'Apple iPhone 15 Pro (256GB Titanium)', purchaseDate: '22-Nov-2024', warrantyStatus: 'AppleCare+ Active' });
    } else if (preset === 'SAMSUNG') {
      this.searchImei = '354892019284712';
      this.newTicketBrand = 'Samsung';
      this.newTicketModel = 'Galaxy S24 Ultra 5G';
      this.newTicketImei = '354892019284712';
      this.newTicketIssue = 'Display crack + Frame precision alignment';
      this.selectedSpareParts.set(['P1', 'P5']);
      this.hardwareChecks.set({ screen: false, touch: true, battery: true, camera: true, port: true, speaker: true, water: true, faceid: true });
      this.patternCode.set('Z-Pattern: 1-2-3-5-7-8-9');
      this.imeiLookupResult.set({ valid: true, device: 'Samsung Galaxy S24 Ultra 5G (512GB)', purchaseDate: '04-Feb-2025', warrantyStatus: 'Brand Warranty Valid' });
    } else {
      this.searchImei = '864920194827104';
      this.newTicketBrand = 'OnePlus';
      this.newTicketModel = 'OnePlus 12 (Emerald Green)';
      this.newTicketImei = '864920194827104';
      this.newTicketIssue = 'SuperVOOC USB-C port replacement + Battery check';
      this.selectedSpareParts.set(['P3', 'P2']);
      this.hardwareChecks.set({ screen: true, touch: true, battery: false, camera: true, port: false, speaker: true, water: true, faceid: true });
      this.patternCode.set('L-Shape: 1-4-7-8-9');
      this.imeiLookupResult.set({ valid: true, device: 'OnePlus 12 5G (16GB / 512GB)', purchaseDate: '19-Jun-2024', warrantyStatus: 'Out of Warranty (Paid Repair)' });
    }
    this.playScannerBeep();
    this.showToast(`Loaded ${this.newTicketBrand} ${this.newTicketModel} diagnostic profile`, 'info');
  }

  testImeiLookup(): void {
    const q = this.searchImei.trim();
    if (!q) {
      this.showToast('Please enter a 15-digit IMEI number to verify.', 'warning');
      return;
    }
    this.imeiLookupResult.set({
      valid: q.length >= 10,
      device: `${this.newTicketBrand} ${this.newTicketModel} (IMEI: ${q})`,
      purchaseDate: '14-Aug-2024',
      warrantyStatus: q.length >= 10 ? 'Active Warranty (Expires 13-Aug-2027)' : 'Invalid IMEI Format'
    });
    this.playScannerBeep();
  }

  createNewRepairTicket(): void {
    if (!this.newTicketCustomer.trim() || !this.newTicketMobile.trim()) {
      this.showToast('Customer Name and Mobile Number are required.', 'warning');
      return;
    }
    const newT: RepairTicket = {
      ticketNo: 'JOB-2026-' + Math.floor(1094 + Math.random() * 899),
      customerName: this.newTicketCustomer,
      mobile: this.newTicketMobile,
      brand: this.newTicketBrand,
      model: this.newTicketModel,
      imei: this.newTicketImei,
      issue: this.newTicketIssue || this.failedDiagnosticsSummary().join(', ') || 'General Diagnostics',
      status: 'Inward / Diagnosed',
      estimatedCost: this.totalEstimatedCost(),
      advancePaid: this.mobileAdvancePaid(),
      technician: 'Chandan Kr Mandal (Sr. Tech)',
      createdAt: 'Just now'
    };
    this.repairTickets.update(list => {
      const updated = [newT, ...list];
      this.saveSimKey('bizcraft_sim_repair_tickets', updated);
      return updated;
    });
    this.trackQuery.set(newT.ticketNo);
    this.playScannerBeep();
    this.showToast(`Job Sheet #${newT.ticketNo} created & persisted locally!`, 'success');
  }

  advanceTicketStatus(ticket: RepairTicket): void {
    const currentIndex = this.repairStageOrder.indexOf(ticket.status);
    const nextState = this.repairStageOrder[(currentIndex + 1) % this.repairStageOrder.length];
    this.repairTickets.update(list => {
      const updated = list.map(t => (t.ticketNo === ticket.ticketNo ? { ...t, status: nextState } : t));
      this.saveSimKey('bizcraft_sim_repair_tickets', updated);
      return updated;
    });
    this.playScannerBeep();
    this.showToast(`Ticket #${ticket.ticketNo} moved to "${nextState}"`, 'info');
  }

  // ==========================================
  // SIMULATOR 4: EDUMANAGE PRO (FEES + ID CARD/ATTENDANCE + EXAM REPORT)
  // ==========================================
  eduSubTab = signal<'FEES' | 'ID_ATTENDANCE' | 'EXAM'>('FEES');
  eduStudentName = signal<string>('Ananya Mukherjee');
  eduClassGrade = signal<string>('Class 10 - Section B');
  eduRollNo = signal<string>('EDU-2026-X-104');
  eduBloodGroup = signal<string>('O+');
  eduParentPhone = signal<string>('9830445566');
  eduAttendanceStatus = signal<'Present' | 'Absent' | 'Late'>('Present');
  eduAttendancePercent = signal<number>(96.4);

  eduTuitionFee = signal<number>(4500);
  eduTransportFee = signal<number>(1200);
  eduLabFee = signal<number>(800);
  eduSportsFee = signal<number>(500);
  eduLmsFee = signal<number>(300);
  eduScholarshipPercent = signal<number>(15);
  selectedQuarter = signal<string>('Q3 (Oct - Dec)');
  paymentVoucherNo = signal<string>('REC-2026-0914');
  eduBusRoute = signal<string>('Route 04 (Newtown Action Area 1 & 2)');

  eduFeeHeads = signal<{ [key: string]: boolean }>({
    tuition: true,
    transport: true,
    lab: true,
    sports: true,
    lms: true
  });

  eduExamSubjects = signal<Array<{ name: string; max: number; obtained: number }>>([
    { name: 'Mathematics', max: 100, obtained: 94 },
    { name: 'Science & Robotics', max: 100, obtained: 91 },
    { name: 'English Literature', max: 100, obtained: 88 },
    { name: 'Computer Applications', max: 100, obtained: 97 },
    { name: 'Social Studies', max: 100, obtained: 85 }
  ]);

  updateExamMark(subjectName: string, score: number): void {
    const clean = Math.max(0, Math.min(100, Number(score) || 0));
    this.eduExamSubjects.update(list => list.map(s => (s.name === subjectName ? { ...s, obtained: clean } : s)));
  }

  eduExamTotal = computed(() => this.eduExamSubjects().reduce((acc, s) => acc + s.obtained, 0));
  eduExamPercent = computed(() => +(this.eduExamTotal() / this.eduExamSubjects().length).toFixed(1));
  eduExamGrade = computed(() => {
    const p = this.eduExamPercent();
    if (p >= 90) return 'A1 (Outstanding)';
    if (p >= 80) return 'A2 (Excellent)';
    if (p >= 70) return 'B1 (Very Good)';
    if (p >= 60) return 'B2 (Good)';
    if (p >= 40) return 'C (Passed)';
    return 'Needs Improvement';
  });

  markAttendance(status: 'Present' | 'Absent' | 'Late'): void {
    this.eduAttendanceStatus.set(status);
    this.playScannerBeep();
    if (status === 'Absent') {
      this.showToast(`Parent Absent SMS Alert sent to +91 ${this.eduParentPhone()} for ${this.eduStudentName()}`, 'warning');
    } else {
      this.showToast(`RFID Attendance marked "${status}" for ${this.eduStudentName()}`, 'success');
    }
  }

  toggleEduFeeHead(key: string): void {
    this.eduFeeHeads.update(h => ({ ...h, [key]: !h[key] }));
    this.playScannerBeep();
  }

  loadStudentPreset(id: 'ANANYA' | 'ROHAN' | 'SNEHA'): void {
    if (id === 'ANANYA') {
      this.eduStudentName.set('Ananya Mukherjee');
      this.eduClassGrade.set('Class 10 - Section B');
      this.eduRollNo.set('EDU-2026-X-104');
      this.eduBloodGroup.set('O+');
      this.eduScholarshipPercent.set(15);
      this.paymentVoucherNo.set('REC-2026-0914');
      this.eduAttendancePercent.set(96.4);
      this.eduFeeHeads.set({ tuition: true, transport: true, lab: true, sports: true, lms: true });
    } else if (id === 'ROHAN') {
      this.eduStudentName.set('Rohan Sharma');
      this.eduClassGrade.set('Class 8 - Section A');
      this.eduRollNo.set('EDU-2026-VIII-082');
      this.eduBloodGroup.set('B+');
      this.eduScholarshipPercent.set(0);
      this.paymentVoucherNo.set('REC-2026-0922');
      this.eduAttendancePercent.set(89.2);
      this.eduFeeHeads.set({ tuition: true, transport: true, lab: false, sports: true, lms: true });
    } else {
      this.eduStudentName.set('Sneha Patel');
      this.eduClassGrade.set('Class 12 - Science PCM');
      this.eduRollNo.set('EDU-2026-XII-019');
      this.eduBloodGroup.set('A+');
      this.eduScholarshipPercent.set(25);
      this.paymentVoucherNo.set('REC-2026-0935');
      this.eduAttendancePercent.set(98.1);
      this.eduFeeHeads.set({ tuition: true, transport: false, lab: true, sports: true, lms: true });
    }
    this.playScannerBeep();
  }

  eduGrossFee = computed(() => {
    let sum = 0;
    const heads = this.eduFeeHeads();
    if (heads['tuition']) sum += this.eduTuitionFee();
    if (heads['transport']) sum += this.eduTransportFee();
    if (heads['lab']) sum += this.eduLabFee();
    if (heads['sports']) sum += this.eduSportsFee();
    if (heads['lms']) sum += this.eduLmsFee();
    return sum;
  });

  eduScholarshipDeduction = computed(() => Math.round((this.eduGrossFee() * this.eduScholarshipPercent()) / 100));
  eduTotalFee = computed(() => Math.max(0, this.eduGrossFee() - this.eduScholarshipDeduction()));

  eduPaidQuarters = signal<Record<string, { voucher: string; amount: number }>>({
    'Q1 (Apr - Jun)': { voucher: 'REC-2026-0412', amount: 6500 },
    'Q2 (Jul - Sep)': { voucher: 'REC-2026-0709', amount: 6500 }
  });

  collectEduFee(): void {
    const q = this.selectedQuarter();
    const voucher = this.paymentVoucherNo();
    const amt = this.eduTotalFee();
    this.eduPaidQuarters.update(map => {
      const updated = { ...map, [q]: { voucher, amount: amt } };
      this.saveSimKey('bizcraft_sim_edu_paid', updated);
      return updated;
    });
    const nextNum = parseInt(voucher.split('-').pop() || '0914', 10) + 1;
    this.paymentVoucherNo.set(`REC-2026-${String(nextNum).padStart(4, '0')}`);
    this.playScannerBeep();
    this.showToast(`Fee ₹${amt.toLocaleString()} for ${q} collected (${voucher})!`, 'success');
  }

  // ==========================================
  // SIMULATOR 5: PHARMASHOP (STRIP/LOOSE POS, FIFO & SCHEDULE H1)
  // ==========================================
  pharmaSearchQuery = signal<string>('Paracetamol 650');
  doctorName = signal<string>('Dr. S. K. Roy, MBBS, MD (Reg #WBMC-48192)');
  patientName = signal<string>('Amitava Sen (Age: 48, Male, Mob: 9830765432)');
  substituteAlert = signal<string | null>(null);

  pharmaCart = signal<PharmaCartItem[]>([
    { id: 'm1', name: 'Dolo 650 (Micro Labs)', salt: 'Paracetamol 650mg', batch: 'DL-882', exp: 'Nov 2028', rack: 'Rack A-12', qty: 2, stripMrp: 34.00, unitsPerStrip: 15, packMode: 'Strip' },
    { id: 'm2', name: 'Augmentin 625 Duo', salt: 'Amoxicillin + Clavulanic Acid', batch: 'AUG-491', exp: 'Dec 2027', rack: 'Rack B-02', qty: 1, stripMrp: 215.00, unitsPerStrip: 10, packMode: 'Strip' },
    { id: 'm3', name: 'Pan-D (Alkem)', salt: 'Pantoprazole 40mg + Domperidone', batch: 'PNT-22', exp: 'Mar 2028', rack: 'Rack C-02', qty: 5, stripMrp: 198.00, unitsPerStrip: 15, packMode: 'Loose' }
  ]);

  getPharmaLinePrice(item: PharmaCartItem): number {
    const unitPrice = item.packMode === 'Strip' ? item.stripMrp : item.stripMrp / item.unitsPerStrip;
    return +(unitPrice * item.qty).toFixed(2);
  }

  togglePharmaPackMode(id: string): void {
    this.pharmaCart.update(cart =>
      cart.map(c => (c.id === id ? { ...c, packMode: c.packMode === 'Strip' ? 'Loose' : 'Strip', qty: c.packMode === 'Strip' ? 5 : 1 } : c))
    );
    this.playScannerBeep();
  }

  pharmaCartSubtotal = computed(() => this.pharmaCart().reduce((sum, item) => sum + this.getPharmaLinePrice(item), 0));
  pharmaCartDiscount = computed(() => +(this.pharmaCartSubtotal() * 0.10).toFixed(2));
  pharmaCartGrandTotal = computed(() => Math.max(0, Math.round(this.pharmaCartSubtotal() - this.pharmaCartDiscount())));

  pharmaMemoNo = signal<string>('RX-2026-7491');
  pharmaH1Logs = signal<Array<{ memoNo: string; patient: string; doctor: string; itemsCount: number; total: number; time: string }>>([
    { memoNo: 'RX-2026-7490', patient: 'S. Chatterjee', doctor: 'Dr. S. K. Roy', itemsCount: 2, total: 249, time: '10:50 AM' }
  ]);

  completePharmaRx(): void {
    if (this.pharmaCart().length === 0) {
      this.showToast('Dispense at least one medicine before logging the Rx invoice.', 'warning');
      return;
    }
    const entry = {
      memoNo: this.pharmaMemoNo(),
      patient: this.patientName().split('(')[0].trim(),
      doctor: this.doctorName().split(',')[0].trim(),
      itemsCount: this.pharmaCart().length,
      total: this.pharmaCartGrandTotal(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.pharmaH1Logs.update(logs => {
      const updated = [entry, ...logs].slice(0, 6);
      this.saveSimKey('bizcraft_sim_pharma_h1', updated);
      return updated;
    });
    const nextNum = parseInt(this.pharmaMemoNo().split('-').pop() || '7491', 10) + 1;
    this.pharmaMemoNo.set(`RX-2026-${nextNum}`);
    this.playScannerBeep();
    this.showToast(`Rx ${entry.memoNo} (₹${entry.total}) dispensed & logged in Schedule H1 Register!`, 'success');
  }

  dispenseFromBatch(batchItem: typeof this.pharmaBatches[0]): void {
    if (batchItem.status === 'Expired') {
      this.showToast(`BLOCKED: ${batchItem.name} (Batch ${batchItem.batch}) expired ${batchItem.exp}. Cannot dispense!`, 'error');
      return;
    }
    this.pharmaCart.update(cart => [
      ...cart,
      {
        id: 'med_' + Date.now(),
        name: batchItem.name,
        salt: batchItem.salt,
        batch: batchItem.batch,
        exp: batchItem.exp,
        rack: batchItem.rack,
        qty: 1,
        stripMrp: batchItem.mrp,
        unitsPerStrip: 10,
        packMode: 'Strip'
      }
    ]);
    this.playScannerBeep();
    if (batchItem.status === 'Near Expiry') {
      this.showToast(`FIFO Priority: Added near-expiry batch ${batchItem.batch} (${batchItem.exp}). Inform patient of short validity.`, 'warning');
    } else {
      this.showToast(`Added ${batchItem.name} (Batch ${batchItem.batch}) to Rx Cart`, 'success');
    }
  }

  removeMedFromPharmaCart(id: string): void {
    this.pharmaCart.update(cart => cart.filter(c => c.id !== id));
    this.playScannerBeep();
  }

  updatePharmaQty(id: string, delta: number): void {
    this.pharmaCart.update(cart =>
      cart.map(c => (c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c))
    );
    this.playScannerBeep();
  }

  substituteGeneric(genericBrand: string, price: number, batch: string, expiry: string, rack: string): void {
    const curMolecule = this.filteredMolecule();
    const savings = (curMolecule.prescribedPrice - price).toFixed(2);

    this.pharmaCart.update(cart => {
      const idx = cart.findIndex(c => c.name === curMolecule.prescribedBrand);
      if (idx !== -1) {
        const copy = [...cart];
        copy[idx] = { ...copy[idx], name: genericBrand, stripMrp: price, batch, exp: expiry, rack, isGeneric: price < curMolecule.prescribedPrice };
        return copy;
      }
      return [
        ...cart,
        {
          id: 'med_' + Date.now(),
          name: genericBrand,
          salt: curMolecule.saltName,
          batch,
          exp: expiry,
          rack,
          qty: 1,
          stripMrp: price,
          unitsPerStrip: 10,
          packMode: 'Strip',
          isGeneric: price < curMolecule.prescribedPrice
        }
      ];
    });

    this.substituteAlert.set(`✓ Substituted with ${genericBrand} @ ₹${price}. Customer saves ₹${savings} per strip!`);
    this.playScannerBeep();
    setTimeout(() => this.substituteAlert.set(null), 6000);
  }

  pharmaMolecules = [
    {
      saltName: 'Paracetamol 650mg (Acetaminophen)',
      prescribedBrand: 'Dolo 650 (Micro Labs)',
      prescribedPrice: 34.00,
      alternatives: [
        { brand: 'Calpol 650 (GSK)', price: 32.50, batch: 'B781', expiry: 'Nov 2028', status: 'Safe', stock: 120, rack: 'A-12' },
        { brand: 'Pacimol 650 (IPCA)', price: 28.00, batch: 'P442', expiry: 'May 2027', status: 'Safe', stock: 85, rack: 'A-14' },
        { brand: 'Generic Paracetamol (Jan Aushadhi)', price: 12.00, batch: 'JA91', expiry: 'Dec 2028', status: 'Safe', stock: 240, rack: 'JA-02' }
      ]
    },
    {
      saltName: 'Azithromycin 500mg',
      prescribedBrand: 'Azithral 500 (Alembic)',
      prescribedPrice: 132.00,
      alternatives: [
        { brand: 'Azee 500 (Cipla)', price: 128.00, batch: 'AZ09', expiry: 'Jan 2027', status: 'Safe', stock: 45, rack: 'B-04' },
        { brand: 'Zithrox 500 (Macleods)', price: 115.00, batch: 'ZX33', expiry: 'Oct 2026', status: 'Near Expiry', stock: 18, rack: 'B-07' },
        { brand: 'Generic Azithromycin 500', price: 48.00, batch: 'GA12', expiry: 'Aug 2028', status: 'Safe', stock: 90, rack: 'JA-08' }
      ]
    },
    {
      saltName: 'Pantoprazole 40mg + Domperidone 30mg',
      prescribedBrand: 'Pan-D (Alkem)',
      prescribedPrice: 198.00,
      alternatives: [
        { brand: 'Pantocid DSR (Sun Pharma)', price: 195.00, batch: 'PNT22', expiry: 'Mar 2028', status: 'Safe', stock: 60, rack: 'C-02' },
        { brand: 'Pantodac DSR (Zydus)', price: 175.00, batch: 'PND91', expiry: 'Apr 2026', status: 'Near Expiry', stock: 12, rack: 'C-05' },
        { brand: 'Generic Panto-D (Jan Aushadhi)', price: 55.00, batch: 'JAPD', expiry: 'Jan 2028', status: 'Safe', stock: 110, rack: 'JA-15' }
      ]
    }
  ];

  filteredMolecule = computed(() => {
    const q = this.pharmaSearchQuery().toLowerCase();
    return (
      this.pharmaMolecules.find(m => m.saltName.toLowerCase().includes(q) || m.prescribedBrand.toLowerCase().includes(q)) ||
      this.pharmaMolecules[0]
    );
  });

  pharmaBatches = [
    { name: 'Augmentin 625 Duo', salt: 'Amoxicillin + Clavulanic Acid', mrp: 215, batch: 'AUG-491', mfg: 'Jan 2025', exp: 'Dec 2027', stock: 95, rack: 'Rack B-02', status: 'Safe' },
    { name: 'Cough Syrup Glycodin 100ml', salt: 'Dextromethorphan HBr', mrp: 89, batch: 'GLY-112', mfg: 'Mar 2024', exp: 'Jan 2027', stock: 14, rack: 'Rack D-01', status: 'Near Expiry' },
    { name: 'Amoxicillin 250mg Caps', salt: 'Amoxicillin Trihydrate', mrp: 75, batch: 'AMX-908', mfg: 'Feb 2023', exp: 'May 2025', stock: 4, rack: 'Quarantine Box', status: 'Expired' },
    { name: 'Cetirizine 10mg Tabs', salt: 'Cetirizine Hydrochloride', mrp: 22, batch: 'CET-881', mfg: 'Jun 2025', exp: 'May 2028', stock: 350, rack: 'Rack A-08', status: 'Safe' }
  ];

  isScheduleH1Active = signal<boolean>(true);
  doctorRegNo = 'WBMC-48192-DR. S. K. ROY';
  patientId = 'PT-2026-9041 (Amitava Sen)';

  // ==========================================
  // AI ADVISOR INTERACTION & SMART NAVIGATION
  // ==========================================
  userChatInput = '';

  formatChatText(raw: string): Array<{ text: string; bold: boolean }> {
    const parts: Array<{ text: string; bold: boolean }> = [];
    const tokens = raw.split(/(\*\*.*?\*\*)/g);
    for (const token of tokens) {
      if (token.startsWith('**') && token.endsWith('**')) {
        parts.push({ text: token.slice(2, -2), bold: true });
      } else if (token) {
        parts.push({ text: token, bold: false });
      }
    }
    return parts;
  }

  sendChatMessage(): void {
    if (!this.userChatInput.trim()) return;
    this.bizService.processUserMessage(this.userChatInput.trim());
    this.userChatInput = '';
    setTimeout(() => {
      if (this.aiChatScroll?.nativeElement) {
        this.aiChatScroll.nativeElement.scrollTop = this.aiChatScroll.nativeElement.scrollHeight;
      }
    }, 100);
  }

  sendPresetPrompt(promptText: string, appCode?: string): void {
    const lower = promptText.toLowerCase();
    if (lower.includes('whatsapp') || lower.includes('contact chandan directly')) {
      this.openWhatsApp('Hi Chandan, I was consulting with BizCraft AI Advisor and want to discuss my business software needs.');
      return;
    }
    if (lower.includes('linkedin') || lower.includes('resume')) {
      this.scrollTo('architect');
      return;
    }
    if ((lower.includes('launch') || lower.includes('try') || lower.includes('test')) && appCode) {
      this.setSimulatorTab(appCode);
      this.scrollTo('simulators');
      return;
    }
    if ((lower.includes('quote') || lower.includes('pricing')) && appCode) {
      this.quoteBaseApp.set(appCode);
      this.scrollTo('quote-builder');
      return;
    }
    if (lower.includes('configure custom software quote')) {
      this.quoteBaseApp.set('CUSTOM');
      this.scrollTo('quote-builder');
      return;
    }

    this.bizService.processUserMessage(promptText);
    setTimeout(() => {
      if (this.aiChatScroll?.nativeElement) {
        this.aiChatScroll.nativeElement.scrollTop = this.aiChatScroll.nativeElement.scrollHeight;
      }
    }, 100);
  }

  // ==========================================
  // CUSTOM QUOTE BUILDER (FULL TCO BREAKDOWN)
  // ==========================================
  quoteClientName = 'Subhash Dutta';
  quoteBusinessName = 'Dutta Departmental Store';
  quoteMobile = '9830554433';
  quoteEmail = 'subhash.dutta@gmail.com';
  quoteBaseApp = signal<string>('BILLEASE');
  quoteDeployment = signal<'Cloud SaaS' | 'On-Premise Windows/IIS' | 'Hybrid' | 'Mobile App'>('Cloud SaaS');
  quoteCounters = signal<number>(1);
  quoteBranches = signal<number>(1);
  quoteExtraStaticPages = signal<number>(0);
  quoteExtraDynamicPages = signal<number>(0);
  quoteCustomizationTier = signal<'None' | 'UI & Invoice Branding' | 'Custom Workflow Modules'>('None');
  quoteIncludeHostingDomain = signal<boolean>(false);
  quoteMaintenancePlan = signal<'None' | 'Monthly AMC' | 'Annual AMC'>('None');
  quoteNotes = 'Standard turnkey base application selection. Optional counters, add-ons, hosting, or AMC can be included below if needed.';

  availableAddons = signal([
    { id: 'WHATSAPP', name: 'Automated WhatsApp & SMS Billing Alerts', price: 7500, checked: false },
    { id: 'BARCODE', name: 'Barcode Printing & Weighing Scale Sync', price: 8500, checked: false },
    { id: 'TALLY', name: 'Tally / Accounting Software Auto-Sync', price: 10000, checked: false },
    { id: 'BRANCH', name: 'Multi-Branch Live Inventory Sync Engine', price: 15000, checked: false },
    { id: 'MOBILEAPP', name: 'Manager Android/iOS Mobile Companion App', price: 22000, checked: false },
    { id: 'PAYMENT', name: 'Direct Dynamic UPI QR Code & POS Machine Card Sync', price: 8500, checked: false }
  ]);

  selectQuoteApp(appCode: string): void {
    this.quoteBaseApp.set(appCode);
  }

  activeSimulatorProduct = computed(() =>
    this.bizService.products().find(p => p.appCode === this.activeSimulatorTab())
  );

  resetQuoteToBase(): void {
    this.quoteDeployment.set('Cloud SaaS');
    this.quoteCounters.set(1);
    this.quoteBranches.set(1);
    this.quoteExtraStaticPages.set(0);
    this.quoteExtraDynamicPages.set(0);
    this.quoteCustomizationTier.set('None');
    this.quoteIncludeHostingDomain.set(false);
    this.quoteMaintenancePlan.set('None');
    this.availableAddons.update(list => list.map(a => ({ ...a, checked: false })));
    this.showToast('Quote reset to standard Base Amount configuration.', 'info');
  }

  changeCounters(delta: number): void {
    this.quoteCounters.update(c => Math.max(1, Math.min(50, c + delta)));
  }

  changeBranches(delta: number): void {
    this.quoteBranches.update(b => Math.max(1, Math.min(20, b + delta)));
  }

  changeStaticPages(delta: number): void {
    this.quoteExtraStaticPages.update(p => Math.max(0, Math.min(30, p + delta)));
  }

  changeDynamicPages(delta: number): void {
    this.quoteExtraDynamicPages.update(p => Math.max(0, Math.min(30, p + delta)));
  }

  toggleAddon(id: string): void {
    this.availableAddons.update(list => list.map(a => (a.id === id ? { ...a, checked: !a.checked } : a)));
  }

  activeQuotePricingRates = computed(() => {
    const selectedCode = this.quoteBaseApp();
    const app = this.bizService.products().find(p => p.appCode === selectedCode);
    if (app) {
      return { basePrice: app.basePrice, ...app.pricingBreakdown };
    }
    return {
      basePrice: 85000,
      hostingDomainAnnual: 15000,
      includedStaticPages: 5,
      includedDynamicPages: 10,
      extraStaticPagePrice: 3500,
      extraDynamicPagePrice: 9000,
      customizationStartingFrom: 18000,
      monthlyAmc: 6000,
      annualAmc: 60000
    };
  });

  liveCalculatedQuote = computed(() => {
    const rates = this.activeQuotePricingRates();
    const counters = this.quoteCounters();
    const branches = this.quoteBranches();
    const addons = this.availableAddons().filter(a => a.checked);

    const counterCost = Math.max(0, counters - 1) * 4000;
    const branchCost = Math.max(0, branches - 1) * 15000;
    const addonCost = addons.reduce((sum, a) => sum + a.price, 0);
    const scaleAndAddons = counterCost + branchCost + addonCost;

    const staticCost = this.quoteExtraStaticPages() * rates.extraStaticPagePrice;
    const dynamicCost = this.quoteExtraDynamicPages() * rates.extraDynamicPagePrice;
    const pagesCost = staticCost + dynamicCost;

    let customCost = 0;
    if (this.quoteCustomizationTier() === 'UI & Invoice Branding') customCost = 8000;
    if (this.quoteCustomizationTier() === 'Custom Workflow Modules') customCost = rates.customizationStartingFrom * 2;

    let deployMultiplier = 1.0;
    const deploy = this.quoteDeployment();
    if (deploy === 'On-Premise Windows/IIS') deployMultiplier = 1.10;
    if (deploy === 'Hybrid') deployMultiplier = 1.20;
    if (deploy === 'Mobile App') deployMultiplier = 1.30;

    const hostingDomain = this.quoteIncludeHostingDomain() ? rates.hostingDomainAnnual : 0;

    let maintenance = 0;
    const plan = this.quoteMaintenancePlan();
    if (plan === 'Monthly AMC') maintenance = rates.monthlyAmc;
    if (plan === 'Annual AMC') maintenance = rates.annualAmc;

    const buildSubtotal = Math.round((rates.basePrice + scaleAndAddons + pagesCost + customCost) * deployMultiplier);
    const min = buildSubtotal + hostingDomain + maintenance;
    const max = Math.round(min * 1.25);
    const weeks = Math.max(1, 1 + Math.ceil(addons.length / 2) + (branches > 1 ? 1 : 0) + (this.quoteExtraDynamicPages() > 2 ? 1 : 0));

    return {
      baseApp: rates.basePrice,
      scaleAndAddons,
      pagesCost,
      customCost,
      deployOverhead: buildSubtotal - (rates.basePrice + scaleAndAddons + pagesCost + customCost),
      hostingDomain,
      maintenance,
      min,
      max,
      weeks
    };
  });

  submitCustomQuote(): void {
    if (!this.quoteClientName.trim() || !this.quoteMobile.trim()) {
      this.showToast('Please enter your Full Name and Mobile number to lock the quotation.', 'warning');
      return;
    }

    const res = this.bizService.calculateQuote({
      clientName: this.quoteClientName,
      businessName: this.quoteBusinessName,
      mobile: this.quoteMobile,
      email: this.quoteEmail,
      baseAppCode: this.quoteBaseApp(),
      deploymentType: this.quoteDeployment(),
      counters: this.quoteCounters(),
      branches: this.quoteBranches(),
      extraStaticPages: this.quoteExtraStaticPages(),
      extraDynamicPages: this.quoteExtraDynamicPages(),
      customizationTier: this.quoteCustomizationTier(),
      includeHostingDomain: this.quoteIncludeHostingDomain(),
      maintenancePlan: this.quoteMaintenancePlan(),
      selectedAddons: this.availableAddons().filter(a => a.checked).map(a => a.name),
      notes: this.quoteNotes
    });

    this.quoteSubmittedAlert.set(res);
    this.showToast(`Quotation #${res.referenceNumber} locked & dispatched!`, 'success');
  }

  // ==========================================
  // DIRECT CONTACT FORM
  // ==========================================
  contactName = '';
  contactBusiness = '';
  contactMobile = '';
  contactEmail = '';
  contactCity = 'Kolkata';
  contactApp = 'BILLEASE';
  contactRequirementType = 'Ready Standard Product';
  contactPreferredMethod: 'WhatsApp' | 'Phone Call' | 'Email' = 'WhatsApp';
  contactMessage = '';

  submitContactForm(): void {
    if (!this.contactName.trim() || !this.contactMobile.trim()) {
      this.showToast('Please provide your Full Name and WhatsApp/Mobile number.', 'warning');
      return;
    }

    const saved = this.bizService.submitInquiry({
      fullName: this.contactName,
      businessName: this.contactBusiness,
      mobile: this.contactMobile,
      email: this.contactEmail || 'N/A',
      cityState: this.contactCity,
      interestedAppCode: this.contactApp,
      requirementType: this.contactRequirementType,
      preferredContactMethod: this.contactPreferredMethod,
      messageDetails: this.contactMessage || 'Customer requested consultation.'
    });

    this.inquirySubmittedAlert.set(saved.id || 'INQ-SUCCESS');
    this.showToast(`Inquiry #${saved.id} submitted! Chandan Kr Mandal will contact you shortly.`, 'success');

    this.contactName = '';
    this.contactBusiness = '';
    this.contactMobile = '';
    this.contactEmail = '';
    this.contactMessage = '';
  }

  exportLeads(): void {
    const count = this.bizService.exportDataToCSV();
    if (count === 0) {
      this.showToast('No captured inquiries to export yet.', 'info');
    } else {
      this.showToast(`Exported ${count} leads to CSV successfully.`, 'success');
    }
  }

  // Scroll to section smoothly with dynamic SEO update
  scrollTo(id: string): void {
    this.activeNav.set(id);
    this.closeMobileMenu();
    this.seoService.updateForSection(id, this.activeSimulatorTab());
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  openWhatsApp(customText?: string): void {
    const text = customText || `Hi Chandan, I visited BizCraft Solutions and would like to discuss software requirements for my business.`;
    window.open(`https://wa.me/919851632391?text=${encodeURIComponent(text)}`, '_blank');
  }
}
