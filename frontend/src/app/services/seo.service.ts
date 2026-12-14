import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoMetadata {
  title: string;
  description: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  canonicalUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);

  private readonly siteBaseUrl = 'https://bizcraftsolutions.com';
  private readonly defaultTitle = 'BizCraft Solutions | Custom Business Software, POS & ERP Development by Chandan Kr Mandal';
  private readonly defaultDescription = 'Explore turnkey enterprise applications: BillEase Pro POS, ShreeJewellers ERP with BIS HUID, MobileHub Pro, EduManage Pro, and PharmaShop. Custom software engineering, enterprise modernization, and instant quotation by Chandan Kr Mandal (11+ Years Tech Lead).';
  private readonly defaultKeywords = 'Billing software, POS system, Retail POS, Jewelry ERP, ShreeJewellers, HUID compliance software, Bullion ERP, Mobile shop software, Mobile repair job sheet, Edu App, School management system, Coaching institute ERP, PharmaApp, Pharmacy software, Salt substitute finder, Custom software development, Chandan Kr Mandal, Cognizant, Kolkata software company, Newtown software developer, ASP.NET Core, Angular, SQL Server';

  /**
   * Initialize default master SEO tags
   */
  initDefaultSeo(): void {
    this.updateSeo({
      title: this.defaultTitle,
      description: this.defaultDescription,
      keywords: this.defaultKeywords,
      ogTitle: 'BizCraft Solutions | Turnkey Business Applications & Custom Software',
      ogDescription: this.defaultDescription,
      canonicalUrl: this.siteBaseUrl + '/'
    });
  }

  /**
   * Set custom SEO metadata dynamically for an active view or simulator
   */
  updateSeo(data: SeoMetadata): void {
    // 1. Browser Page Title
    this.titleService.setTitle(data.title);

    // 2. Primary Meta Tags
    this.metaService.updateTag({ name: 'title', content: data.title });
    this.metaService.updateTag({ name: 'description', content: data.description });
    if (data.keywords) {
      this.metaService.updateTag({ name: 'keywords', content: data.keywords });
    }

    // 3. Open Graph Tags
    this.metaService.updateTag({ property: 'og:title', content: data.ogTitle || data.title });
    this.metaService.updateTag({ property: 'og:description', content: data.ogDescription || data.description });
    if (data.ogUrl) {
      this.metaService.updateTag({ property: 'og:url', content: data.ogUrl });
    }

    // 4. Twitter Card Tags
    this.metaService.updateTag({ name: 'twitter:title', content: data.ogTitle || data.title });
    this.metaService.updateTag({ name: 'twitter:description', content: data.ogDescription || data.description });

    // 5. Canonical Link
    if (data.canonicalUrl) {
      this.setCanonicalUrl(data.canonicalUrl);
    }
  }

  /**
   * Update SEO specifically for when an application demo tab is active
   */
  updateForProduct(appCode: string): void {
    switch (appCode) {
      case 'BILLEASE':
        this.updateSeo({
          title: 'BillEase Pro | High-Speed Retail POS & GST Billing Software — BizCraft Solutions',
          description: 'Experience BillEase Pro live: 58mm/80mm thermal receipt printing, barcode scanner integration, GST calculation, and cash drawer management for supermarkets and retail stores.',
          keywords: 'BillEase Pro, Retail POS, Supermarket billing, GST tax invoice, Barcode billing software, POS thermal receipt, Kolkata billing software',
          canonicalUrl: `${this.siteBaseUrl}/#simulators?app=BILLEASE`
        });
        break;

      case 'SHREEJEWEL':
        this.updateSeo({
          title: 'ShreeJewellers ERP | Jewelry, Bullion & Mandatory BIS 6-Digit HUID Software — BizCraft Solutions',
          description: 'Live jewelry software demo: 24K/22K bullion rate pricing, gross/net/fine weight calculator, stone deductions, and mandatory BIS 6-digit HUID compliance.',
          keywords: 'ShreeJewellers, Jewelry software, Bullion ERP, BIS HUID software, Gold billing software, Jeweller POS Kolkata, Hallmark jewelry system',
          canonicalUrl: `${this.siteBaseUrl}/#simulators?app=SHREEJEWEL`
        });
        break;

      case 'MOBILEHUB':
        this.updateSeo({
          title: 'MobileHub Pro | Mobile Retail & Repair Service Desk Management — BizCraft Solutions',
          description: 'Test MobileHub Pro live: Dual IMEI warranty tracking, technician job-sheet workflow, spare parts inventory, and technician commission tracking.',
          keywords: 'MobileHub Pro, Mobile repair software, IMEI billing, Mobile shop POS, Repair service desk, Technician commission system',
          canonicalUrl: `${this.siteBaseUrl}/#simulators?app=MOBILEHUB`
        });
        break;

      case 'EDUMANAGE':
        this.updateSeo({
          title: 'EduManage Pro | School, College & Coaching Institute ERP — BizCraft Solutions',
          description: 'Interactive demo for EduManage Pro: Student admissions, fee installment collection, automated receipt generation, attendance, and parent communication.',
          keywords: 'EduManage Pro, School ERP software, Coaching management software, Student fee collection, Institute billing system Kolkata',
          canonicalUrl: `${this.siteBaseUrl}/#simulators?app=EDUMANAGE`
        });
        break;

      case 'PHARMASHOP':
        this.updateSeo({
          title: 'PharmaShop | Pharmacy ERP, Expiry Alerts & Generic Salt Finder — BizCraft Solutions',
          description: 'Try PharmaShop live: Batch & expiry matrix alerts, Schedule H/H1 drug compliance, doctor prescription records, and generic salt substitute finder.',
          keywords: 'PharmaShop, Pharmacy billing software, Generic salt finder, Medicine expiry alert, Chemist shop ERP, Schedule H drug compliance',
          canonicalUrl: `${this.siteBaseUrl}/#simulators?app=PHARMASHOP`
        });
        break;

      default:
        this.initDefaultSeo();
        break;
    }
  }

  /**
   * Update SEO when scrolling or navigating to major platform sections
   */
  updateForSection(sectionId: string, activeAppCode?: string): void {
    switch (sectionId) {
      case 'applications':
        this.updateSeo({
          title: 'Enterprise Business Applications Suite | POS, ERP & Management Systems — BizCraft Solutions',
          description: 'Browse 5 turnkey enterprise software systems plus custom applications for retail shops, hotels, restaurants, clinics, and wholesale businesses by Chandan Kr Mandal.',
          canonicalUrl: `${this.siteBaseUrl}/#products`
        });
        break;

      case 'custom-solutions':
        this.updateSeo({
          title: 'Custom Software for Shops, Hotels, Restaurants & Businesses — BizCraft Solutions',
          description: 'Bespoke .NET Core & Angular applications tailored for retail shops, hotels, resorts, restaurants (KOT POS), clinics, salons, and wholesale businesses by Chandan Kr Mandal.',
          keywords: 'Custom hotel software, restaurant KOT POS, retail shop billing software, clinic OPD software, salon management software, wholesale ERP Kolkata',
          canonicalUrl: `${this.siteBaseUrl}/#custom-solutions`
        });
        break;

      case 'simulators':
        this.updateForProduct(activeAppCode || 'BILLEASE');
        break;

      case 'quote-builder':
        this.updateSeo({
          title: 'Instant Custom Software Cost & Quotation Calculator — BizCraft Solutions',
          description: 'Configure counters, branches, cloud or on-premise deployment, and specialized modules to get an instant transparent software quotation.',
          canonicalUrl: `${this.siteBaseUrl}/#quote`
        });
        break;

      case 'architect':
        this.updateSeo({
          title: 'Chandan Kr Mandal | Technical Lead (Cognizant) & Enterprise Full-Stack Architect',
          description: 'Professional portfolio and verified background of Chandan Kr Mandal: 11+ years architecting ASP.NET Core, Angular, Microservices, and SQL Server systems in Newtown, Kolkata.',
          canonicalUrl: `${this.siteBaseUrl}/#architect`
        });
        break;

      case 'faq':
        this.updateSeo({
          title: 'Frequently Asked Questions & Technology Knowledge Base — BizCraft Solutions',
          description: 'Find answers on custom software development, BIS HUID compliance, hardware integrations, source code licensing, and pricing for BizCraft Solutions.',
          canonicalUrl: `${this.siteBaseUrl}/#faq`
        });
        break;

      case 'contact':
        this.updateSeo({
          title: 'Contact Chandan Kr Mandal | Custom Software Consultation & Demo Booking',
          description: 'Request a customized enterprise software demo, ask technical queries, or contact Chandan Kr Mandal directly via WhatsApp (+91 9851632391) or email.',
          canonicalUrl: `${this.siteBaseUrl}/#contact`
        });
        break;

      default:
        this.initDefaultSeo();
        break;
    }
  }

  /**
   * Update Canonical URL link in the <head>
   */
  private setCanonicalUrl(url: string): void {
    let link: HTMLLinkElement | null = this.document.querySelector("link[rel='canonical']");
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
