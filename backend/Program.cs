using BizCraft.Api.Models;
using BizCraft.Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

// Add services
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { 
        Title = "BizCraft Solutions API — Chandan Kr Mandal", 
        Version = "v1",
        Description = "Enterprise Application Showcase, Live Demos, AI Consultant & Custom Requirement Engine"
    });
});

// Configure SMTP Settings and Email Service
builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("SmtpSettings"));
builder.Services.AddTransient<IEmailService, EmailService>();

// Configure CORS for Angular Frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularDev", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseCors("AllowAngularDev");
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "BizCraft API v1");
    c.RoutePrefix = "swagger";
});

app.MapGet("/", () => Results.Ok(new
{
    Service = "BizCraft Solutions API",
    Status = "Running",
    Swagger = "/swagger",
    Health = "/api/v1/health"
}));

// Zero-Database Persistence: In-Memory + Local JSON File (App_Data/bizcraft_store.json)
var storeLock = new object();
var storeDir = Path.Combine(app.Environment.ContentRootPath, "App_Data");
Directory.CreateDirectory(storeDir);
var storeFile = Path.Combine(storeDir, "bizcraft_store.json");

var inquiries = new List<ClientInquiryRequest>();
var quoteRequests = new List<QuoteCalculationResponse>();

if (File.Exists(storeFile))
{
    try
    {
        var json = File.ReadAllText(storeFile);
        var loaded = System.Text.Json.JsonSerializer.Deserialize<LocalStoreSnapshot>(json);
        if (loaded?.Inquiries is not null) inquiries.AddRange(loaded.Inquiries);
        if (loaded?.Quotes is not null) quoteRequests.AddRange(loaded.Quotes);
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "Could not parse existing local store JSON; starting with fresh in-memory store.");
    }
}

void PersistLocalStore()
{
    lock (storeLock)
    {
        try
        {
            var payload = System.Text.Json.JsonSerializer.Serialize(
                new LocalStoreSnapshot(inquiries, quoteRequests),
                new System.Text.Json.JsonSerializerOptions { WriteIndented = true }
            );
            File.WriteAllText(storeFile, payload);
        }
        catch (Exception ex)
        {
            app.Logger.LogWarning(ex, "Failed writing local JSON persistence store.");
        }
    }
}

var applications = new List<SoftwareProduct>
{
    new()
    {
        Id = 1,
        AppCode = "BILLEASE",
        Title = "BillEase Pro — Universal POS & Retail Billing Suite",
        Tagline = "High-speed GST billing, barcode scanning, thermal receipt printing, and live inventory control.",
        Category = "Retail POS & Invoicing",
        TargetAudience = "Supermarkets, Grocery, Garments, Hardware, Wholesale & Distribution",
        IconName = "receipt-text",
        BadgeText = "Most Popular",
        Rating = 4.9,
        ActiveInstallations = 240,
        TechStackFrontend = "Angular 20 Standalone, Signals, PrimeNG",
        TechStackBackend = "ASP.NET Core 8 Web API, C#, MediatR CQRS",
        TechStackDatabase = "SQL Server 2022, EF Core",
        StandardPriceStartingFrom = 34999,
        HostingAndDomainAnnual = 10000,
        IncludedStaticPages = 5,
        IncludedDynamicPages = 10,
        ExtraStaticPagePrice = 2500,
        ExtraDynamicPagePrice = 6500,
        CustomizationStartingFrom = 8000,
        MonthlyMaintenanceCost = 3000,
        AnnualMaintenanceCost = 30000,
        LiveAppUrl = "https://billing-sw.vercel.app/landing",
        KeyFeatures = new() {
            "Lightning Fast POS with keyboard shortcuts (F2 Search, F4 Discount, F8 Pay, Ctrl+P Print)",
            "Thermal (58mm/80mm) & Full A4 GST Tax Invoices (CGST/SGST/IGST & HSN)",
            "Hold / Draft Bills, Invoice Altering, Promo Coupons & Sales Returns",
            "Purchase Orders, GRN Stock-In, Low-Stock Alerts & Profit/Loss Reports",
            "Multi-Counter Shift Reconciliation, TOTP 2FA & Email Invoice Dispatch"
        },
        DemoHighlights = new() {
            "Instant barcode search & F2/F4/F8 keyboard POS",
            "Live GST (CGST/SGST) & Coupon code validation",
            "Cash, UPI, Card tender & Loyalty points redemption",
            "80mm Thermal Slip & Full A4 GST Tax Invoice Print"
        }
    },
    new()
    {
        Id = 2,
        AppCode = "SHREEJEWEL",
        Title = "ShreeJewellers — Luxury Jewelry & Bullion ERP",
        Tagline = "Specialized jewelry showroom management with live gold/silver rates, karatage conversion, HUID hallmarking, and making charges.",
        Category = "Jewelry & Bullion ERP",
        TargetAudience = "Gold & Silver Showrooms, Manufacturing Workshops, Wholesalers, Pawn Brokers",
        IconName = "gem",
        BadgeText = "Industry Specialist",
        Rating = 4.9,
        ActiveInstallations = 85,
        TechStackFrontend = "Angular 18/20 Standalone, Modern Material",
        TechStackBackend = "ASP.NET Core 8 Clean Architecture, Web API",
        TechStackDatabase = "SQL Server 2022, Stored Procedures",
        StandardPriceStartingFrom = 79999,
        HostingAndDomainAnnual = 20000,
        IncludedStaticPages = 6,
        IncludedDynamicPages = 18,
        ExtraStaticPagePrice = 3500,
        ExtraDynamicPagePrice = 9500,
        CustomizationStartingFrom = 18000,
        MonthlyMaintenanceCost = 7000,
        AnnualMaintenanceCost = 70000,
        LiveAppUrl = "https://shree-jewellers-amber.vercel.app/",
        KeyFeatures = new() {
            "Daily Live Bullion Rate Sync (24K, 22K, 18K Gold, 999 Silver)",
            "Gross Weight, Stone Weight deduction, Net Weight & Wastage %",
            "Mandatory 6-digit HUID Hallmarking code & Old Gold Exchange valuation",
            "Full Gold Loan Lifecycle: 75% LTV Eligibility, Interest Engine & Repayment Waterfall",
            "3-Step Customer KYC (AES-256 Encrypted PII) & 18 Excel/PDF Business Reports"
        },
        DemoHighlights = new() {
            "Live 24K/22K/18K gold rate ticker & showroom catalog",
            "Gold Loan 75% LTV & repayment schedule simulator",
            "BIS 6-Digit HUID Certificate Verification modal",
            "Old gold exchange & A4/Thermal Invoice print"
        }
    },
    new()
    {
        Id = 3,
        AppCode = "MOBILEHUB",
        Title = "MobileHub Pro — Mobile Retail & Service ERP",
        Tagline = "Complete retail phone showroom and repair ticketing management with dual-IMEI tracking and technician workflows.",
        Category = "Mobile Retail & Repair Center",
        TargetAudience = "Smartphone Retailers, Gadget Multi-brand Outlets, Authorized & Multi-brand Repair Centers",
        IconName = "smartphone",
        BadgeText = "Dual Engine",
        Rating = 4.8,
        ActiveInstallations = 160,
        TechStackFrontend = "Angular 20 Standalone, Tailwind CSS",
        TechStackBackend = "ASP.NET Core 8 Web API, C#, Repository Pattern",
        TechStackDatabase = "SQL Server 2022, EF Core",
        StandardPriceStartingFrom = 44999,
        HostingAndDomainAnnual = 12000,
        IncludedStaticPages = 6,
        IncludedDynamicPages = 15,
        ExtraStaticPagePrice = 2500,
        ExtraDynamicPagePrice = 7500,
        CustomizationStartingFrom = 10000,
        MonthlyMaintenanceCost = 4000,
        AnnualMaintenanceCost = 40000,
        LiveAppUrl = "https://mobileshop-web.vercel.app/home",
        KeyFeatures = new() {
            "Dual-IMEI & Serial Number tracking from distributor purchase to customer sale",
            "5-Stage Repair Job-Sheet: 8-Pt Diagnostics, Parts, Passcode & Customer Tracking",
            "Public E-Commerce Storefront with Wishlist Price-Drop Alerts & Verified Reviews",
            "4-Tier Loyalty Program (Bronze 1x → Silver 1.25x → Gold 1.5x → Platinum 2x)",
            "Automated Customer WhatsApp/SMS repair status updates & Delivery Gate Pass"
        },
        DemoHighlights = new() {
            "IMEI lookup & warranty validation",
            "Interactive 8-point hardware diagnostic checklist",
            "Spare parts coster & 5-stage repair tracker",
            "Printable A4 Service Job-Sheet & Gate Pass"
        }
    },
    new()
    {
        Id = 4,
        AppCode = "EDUMANAGE",
        Title = "EduManage Pro — Institute, School & Coaching ERP",
        Tagline = "Complete education administration covering student admissions, installment fee receipts, attendance, exams, and parent portals.",
        Category = "Education & Academy ERP",
        TargetAudience = "K-12 Schools, Coaching Institutes, Degree Colleges, Vocational Training Academies",
        IconName = "graduation-cap",
        BadgeText = "All-in-One Suite",
        Rating = 4.9,
        ActiveInstallations = 110,
        TechStackFrontend = "Angular 20 Standalone, Reactive Forms, PrimeNG",
        TechStackBackend = "ASP.NET Core 8 Clean Architecture, MediatR",
        TechStackDatabase = "SQL Server 2022, EF Core",
        StandardPriceStartingFrom = 64999,
        HostingAndDomainAnnual = 18000,
        IncludedStaticPages = 8,
        IncludedDynamicPages = 18,
        ExtraStaticPagePrice = 3000,
        ExtraDynamicPagePrice = 8500,
        CustomizationStartingFrom = 15000,
        MonthlyMaintenanceCost = 5500,
        AnnualMaintenanceCost = 55000,
        LiveAppUrl = "https://edu-app-henna.vercel.app/",
        KeyFeatures = new() {
            "Student 360 Admission CRM, Promotions & Printable Student ID Cards",
            "Multi-Particular Fee Structures, Concessions, Day-Book & Receipt Printing",
            "Daily Attendance, Student Leave Requests & Automated Parent Notifications",
            "Academic Exams, Rank Lists, Homework Grading & Conflict-Free Timetables",
            "GPS Transport Route Passes, Library Book Issue/Return & Staff Appraisal"
        },
        DemoHighlights = new() {
            "Multi-head Fee Calculator with scholarship rebates",
            "Live Printable Student ID Card & Attendance marker",
            "Interactive Exam Grade Card & Rank calculator",
            "Official A4 Institutional Fee Voucher print"
        }
    },
    new()
    {
        Id = 5,
        AppCode = "PHARMASHOP",
        Title = "PharmaShop — Pharmacy & Healthcare Retail ERP",
        Tagline = "Regulatory-compliant chemist software with batch expiry color alerts, salt substitute matching, and Schedule H/H1 narcotic registers.",
        Category = "Pharmacy & Chemist ERP",
        TargetAudience = "Retail Chemist Stores, Hospital Pharmacies, Wholesale Medicine Distributors",
        IconName = "pill",
        BadgeText = "Compliance Ready",
        Rating = 4.9,
        ActiveInstallations = 140,
        TechStackFrontend = "Angular 20 Standalone, Tailwind CSS, PrimeNG",
        TechStackBackend = "ASP.NET Core 8 Clean Architecture, Web API",
        TechStackDatabase = "SQL Server 2022, EF Core",
        StandardPriceStartingFrom = 49999,
        HostingAndDomainAnnual = 14000,
        IncludedStaticPages = 6,
        IncludedDynamicPages = 16,
        ExtraStaticPagePrice = 3000,
        ExtraDynamicPagePrice = 8000,
        CustomizationStartingFrom = 12000,
        MonthlyMaintenanceCost = 4500,
        AnnualMaintenanceCost = 45000,
        KeyFeatures = new() {
            "Fast Counter POS supporting Strip & Loose Tablet billing + Parked Bills",
            "Multi-Batch FIFO Consumption & Automated Expiry Block / Quarantine",
            "Generic Molecule / Salt Substitute Finder (Branded <-> Jan Aushadhi)",
            "Schedule H, H1 & X Narcotic Register with Pharmacist Rx Verification",
            "Online Customer Storefront with Chronic Auto-Refill & 21 GSTR-1/P&L Reports"
        },
        DemoHighlights = new() {
            "Strip & Loose unit Rx dispensing cart",
            "Live Salt Composition & Jan Aushadhi savings finder",
            "FIFO Batch Expiry Matrix (Safe / Near Expiry / Blocked)",
            "Schedule H1 80mm Memo & A4 Chemist Tax Invoice"
        }
    }
};

// Endpoints
app.MapGet("/api/v1/profile", () => Results.Ok(new
{
    Name = "Chandan Kr Mandal",
    Title = "Senior Associate Projects / Technical Lead (Cognizant)",
    Experience = "11+ Years in Enterprise .NET & Angular Solutions",
    Mobile = "+91 9851632391",
    Email = "chandankr.mandal87@gmail.com",
    AlternativeEmail = "chandanmandal0@gmail.com",
    Address = "3B8-2D, Sanhita Township, Newtown, Kolkata - 700135, West Bengal",
    LinkedIn = "https://www.linkedin.com/in/chandankrmandal",
    Skills = new[] { "C#", ".NET Core 8", "ASP.NET MVC", "Web API", "Angular 8-20", "SQL Server", "Oracle", "Clean Architecture", "CQRS", "Azure DevOps", "Docker" },
    Education = new[] { "MCA (Bangalore University, 2011)", "BCA (WBUT, 2008)" }
}));

app.MapGet("/api/v1/applications", () => Results.Ok(applications));

app.MapGet("/api/v1/applications/{code}", (string code) =>
{
    var appItem = applications.FirstOrDefault(a => a.AppCode.Equals(code, StringComparison.OrdinalIgnoreCase));
    return appItem is not null ? Results.Ok(appItem) : Results.NotFound(new { Message = "Application not found" });
});

app.MapGet("/api/v1/health", () => Results.Ok(new
{
    Status = "Healthy",
    DatabaseRequired = false,
    StorageMode = "ZeroDatabase (InMemory + Local JSON)",
    InquiriesCount = inquiries.Count,
    QuotesCount = quoteRequests.Count,
    TimestampUtc = DateTime.UtcNow
}));

app.MapGet("/api/v1/inquiries", () =>
{
    lock (storeLock) { return Results.Ok(inquiries.OrderByDescending(i => i.SubmittedAt).ToList()); }
});

app.MapDelete("/api/v1/inquiries/{id}", (string id) =>
{
    lock (storeLock)
    {
        int removed = inquiries.RemoveAll(i => i.Id.Equals(id, StringComparison.OrdinalIgnoreCase));
        if (removed == 0) return Results.NotFound();
    }
    PersistLocalStore();
    return Results.Ok(new { Success = true });
});

app.MapGet("/api/v1/quotes", () =>
{
    lock (storeLock) { return Results.Ok(quoteRequests.OrderByDescending(q => q.GeneratedAt).ToList()); }
});

app.MapDelete("/api/v1/quotes/{refNo}", (string refNo) =>
{
    lock (storeLock)
    {
        int removed = quoteRequests.RemoveAll(q => q.ReferenceNumber.Equals(refNo, StringComparison.OrdinalIgnoreCase));
        if (removed == 0) return Results.NotFound();
    }
    PersistLocalStore();
    return Results.Ok(new { Success = true });
});

app.MapPost("/api/v1/inquiries", async (ClientInquiryRequest req, IEmailService emailService) =>
{
    if (string.IsNullOrWhiteSpace(req.FullName) || string.IsNullOrWhiteSpace(req.Mobile))
    {
        return Results.BadRequest(new { Message = "Name and Mobile number are required." });
    }
    if (string.IsNullOrWhiteSpace(req.Id))
    {
        req.Id = $"INQ-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds().ToString()[^6..]}";
    }
    req.SubmittedAt = DateTime.UtcNow;

    lock (storeLock) { inquiries.Insert(0, req); }
    PersistLocalStore();

    // Asynchronously dispatch email notification
    _ = Task.Run(async () =>
    {
        try
        {
            await emailService.SendInquiryNotificationAsync(req);
        }
        catch (Exception ex)
        {
            app.Logger.LogError(ex, "Background error sending inquiry email notification.");
        }
    });

    return Results.Ok(new
    {
        Success = true,
        Message = $"Thank you {req.FullName}! Your inquiry has been received. Chandan Kr Mandal will reach out to you within 24 hours.",
        DirectWhatsAppUrl = $"https://wa.me/919851632391?text=Hi%20Chandan,%20I%20am%20{Uri.EscapeDataString(req.FullName)}.%20Interested%20in%20{Uri.EscapeDataString(req.InterestedAppCode ?? "software solutions")}"
    });
});

app.MapPost("/api/v1/quote/calculate", async (QuoteCalculationRequest req, IEmailService emailService) =>
{
    var matchedProduct = applications.FirstOrDefault(a => a.AppCode.Equals(req.BaseAppCode, StringComparison.OrdinalIgnoreCase));
    decimal basePrice = matchedProduct?.StandardPriceStartingFrom ?? 85000m;
    decimal hostingDomain = req.IncludeHostingAndDomain ? (matchedProduct?.HostingAndDomainAnnual ?? 15000m) : 0m;
    decimal staticRate = matchedProduct?.ExtraStaticPagePrice ?? 3500m;
    decimal dynamicRate = matchedProduct?.ExtraDynamicPagePrice ?? 9000m;

    decimal counterFactor = Math.Max(0, req.EstimatedCounters - 1) * 4000m;
    decimal branchFactor = Math.Max(0, req.EstimatedBranches - 1) * 15000m;
    decimal addonsCost = (req.SelectedAddons?.Count ?? 0) * 8500m;
    decimal scaleAndAddons = counterFactor + branchFactor + addonsCost;

    decimal customCost = req.CustomizationTier switch
    {
        "UI & Invoice Branding" => 8000m,
        "Custom Workflow Modules" => matchedProduct?.CustomizationStartingFrom * 2 ?? 36000m,
        _ => 0m
    };
    decimal pagesCost = (Math.Max(0, req.ExtraStaticPages) * staticRate) + (Math.Max(0, req.ExtraDynamicPages) * dynamicRate);
    decimal pagesAndCustomization = customCost + pagesCost;

    decimal deployMultiplier = req.DeploymentType switch
    {
        "On-Premise Windows/IIS" => 1.10m,
        "Hybrid" => 1.20m,
        "Mobile App" => 1.30m,
        _ => 1.0m
    };

    decimal maintenanceCost = req.MaintenancePlan switch
    {
        "Monthly AMC" => matchedProduct?.MonthlyMaintenanceCost ?? 6000m,
        "Annual AMC" => matchedProduct?.AnnualMaintenanceCost ?? 60000m,
        _ => 0m
    };

    decimal appBuildSubtotal = Math.Round((basePrice + scaleAndAddons + pagesAndCustomization) * deployMultiplier, 0);
    decimal minCost = appBuildSubtotal + hostingDomain + maintenanceCost;
    decimal maxCost = Math.Round(minCost * 1.25m, 0);
    int weeks = Math.Max(1, 1 + (req.SelectedAddons?.Count ?? 0) / 2 + (req.EstimatedBranches > 1 ? 1 : 0) + (req.ExtraDynamicPages > 2 ? 1 : 0));

    var response = new QuoteCalculationResponse
    {
        ReferenceNumber = $"BCS-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}",
        ClientName = req.ClientName,
        BusinessName = req.BusinessName,
        Mobile = req.Mobile,
        Email = req.Email,
        BaseAppCode = req.BaseAppCode,
        DeploymentType = req.DeploymentType,
        Counters = req.EstimatedCounters,
        Branches = req.EstimatedBranches,
        SelectedAddons = req.SelectedAddons ?? new(),
        ApplicationBaseCost = basePrice,
        ScaleAndAddonsCost = scaleAndAddons,
        PagesAndCustomizationCost = pagesAndCustomization,
        HostingAndDomainCost = hostingDomain,
        PeriodicMaintenanceCost = maintenanceCost,
        EstimatedMinCost = minCost,
        EstimatedMaxCost = maxCost,
        EstimatedWeeks = weeks,
        Summary = $"Turnkey TCO for {req.BusinessName} ({req.BaseAppCode}, {req.DeploymentType}): App Base ₹{basePrice:N0}, Hosting/Domain ₹{hostingDomain:N0}, Pages/Custom ₹{pagesAndCustomization:N0}, Maintenance ({req.MaintenancePlan}) ₹{maintenanceCost:N0}."
    };

    lock (storeLock) { quoteRequests.Insert(0, response); }
    PersistLocalStore();

    // Asynchronously dispatch quotation email notification to admin & client copy
    _ = Task.Run(async () =>
    {
        try
        {
            await emailService.SendQuoteNotificationAsync(req, response);
        }
        catch (Exception ex)
        {
            app.Logger.LogError(ex, "Background error sending quotation email notification.");
        }
    });

    return Results.Ok(response);
});

app.MapPost("/api/v1/email/test", async (IEmailService emailService) =>
{
    bool sent = await emailService.SendEmailAsync(
        "chandankr.mandal87@gmail.com",
        "BizCraft Solutions — SMTP Email Verification Test",
        "<div style='font-family: Arial; padding: 20px;'><h2 style='color:#1e3a8a;'>SMTP Test Successful!</h2><p>Your Gmail SMTP settings (Port 587, TLS) are working on BizCraft Solutions.</p></div>"
    );
    return Results.Ok(new
    {
        Success = sent,
        Recipient = "chandankr.mandal87@gmail.com",
        Message = sent ? "Verification test email successfully dispatched via Gmail SMTP." : "Failed to dispatch email. Please check your network connection or credentials."
    });
});

app.MapPost("/api/v1/ai-consultant", (AIConsultationRequest req) =>
{
    var msg = (req.UserMessage ?? "").ToLower();
    string reply;
    string? recommendedApp = null;
    List<string> followups = new();

    if (msg.Contains("price") || msg.Contains("cost") || msg.Contains("hosting") || msg.Contains("domain") || msg.Contains("amc") || msg.Contains("maintenance") || msg.Contains("static") || msg.Contains("dynamic"))
    {
        reply = "**Enterprise Complete Cost Breakdown (INR)**:\n• **Applications (Single-Org Turnkey)**: BillEase Pro (₹34,999), MobileHub Pro (₹44,999), PharmaShop (₹49,999), EduManage Pro (₹64,999), ShreeJewellers ERP (₹79,999), Custom Greenfield Build (from ₹85,000)\n• **Domain + Managed Cloud Hosting + SQL + SSL**: ₹10,000–₹20,000 / year depending on DB & storage capacity\n• **Static vs Dynamic Pages**: Extra Static branding pages ₹2,500–₹3,500/page; Extra Dynamic data/API pages ₹6,500–₹9,500/page\n• **Customization**: ₹8,000 (branding/GST) to ₹18,000–₹36,000+ per custom workflow module\n• **Periodic Maintenance (AMC)**: ₹3,000–₹7,000/month (or ₹30,000–₹70,000/yr with 2 months free).";
        followups.Add("Configure Custom Software Quote");
        followups.Add("Chat with Chandan on WhatsApp");
    }
    else if (msg.Contains("jewel") || msg.Contains("gold") || msg.Contains("silver") || msg.Contains("huid") || msg.Contains("karat") || msg.Contains("loan"))
    {
        recommendedApp = "SHREEJEWEL";
        reply = "For your jewelry business, **ShreeJewellers ERP** is the ideal choice. It offers live 24K/22K/18K gold and silver rate updates, net weight & stone deduction, mandatory 6-digit HUID hallmarking, old gold exchange workflows, and a full 75% LTV Gold Loan (Girvi) interest & repayment engine with AES-256 KYC.";
        followups.Add("Launch ShreeJewellers Live Simulator");
        followups.Add("Calculate Quote for ShreeJewellers");
        followups.Add("Chat with Chandan on WhatsApp");
    }
    else if (msg.Contains("mobile") || msg.Contains("phone") || msg.Contains("imei") || msg.Contains("repair") || msg.Contains("job sheet") || msg.Contains("loyalty"))
    {
        recommendedApp = "MOBILEHUB";
        reply = "For smartphone retail and service operations, **MobileHub Pro** provides end-to-end control with dual-IMEI barcode tracking, 8-point hardware diagnostics, a 5-stage repair job-sheet workflow, self-service customer tracker, public storefront with wishlist/reviews, and 4-tier loyalty rewards (Bronze → Platinum).";
        followups.Add("Try Mobile Repair Simulator");
        followups.Add("Quote for Mobile Store & Service Center");
        followups.Add("Ask about WhatsApp SMS API");
    }
    else if (msg.Contains("school") || msg.Contains("college") || msg.Contains("coaching") || msg.Contains("student") || msg.Contains("fee") || msg.Contains("attendance"))
    {
        recommendedApp = "EDUMANAGE";
        reply = "**EduManage Pro** is a 17-module Campus ERP covering student admissions, PDF Student ID cards, multi-head fee collection with receipts, RFID/biometric attendance alerts, exam report cards & rank lists, conflict-free timetables, GPS transport passes, and library management.";
        followups.Add("Try EduManage Fee Calculator");
        followups.Add("View Sample Report Card");
        followups.Add("Request School Demo");
    }
    else if (msg.Contains("pharmacy") || msg.Contains("chemist") || msg.Contains("medicine") || msg.Contains("expiry") || msg.Contains("salt") || msg.Contains("drug"))
    {
        recommendedApp = "PHARMASHOP";
        reply = "**PharmaShop** delivers medical retail compliance with Strip/Loose tablet POS, multi-batch FIFO expiry blocking, generic chemical/Jan Aushadhi salt substitute matching, Schedule H/H1 narcotic registers, chronic auto-refill storefront, and 21 GSTR-1/expiry reports.";
        followups.Add("Test Salt Substitute Finder");
        followups.Add("Test Batch Expiry Simulator");
        followups.Add("Get PharmaShop Pricing");
    }
    else if (msg.Contains("hotel") || msg.Contains("resort") || msg.Contains("lodge") || msg.Contains("banquet") || msg.Contains("restaurant") || msg.Contains("cafe") || msg.Contains("kitchen") || msg.Contains("kot") || msg.Contains("bakery") || msg.Contains("sweet") || msg.Contains("clinic") || msg.Contains("hospital") || msg.Contains("lab") || msg.Contains("salon") || msg.Contains("spa") || msg.Contains("gym") || msg.Contains("boutique") || msg.Contains("garment") || msg.Contains("hardware") || msg.Contains("wholesale"))
    {
        recommendedApp = (!msg.Contains("hotel") && !msg.Contains("restaurant") && !msg.Contains("clinic") && (msg.Contains("boutique") || msg.Contains("garment") || msg.Contains("hardware") || msg.Contains("sweet") || msg.Contains("bakery"))) ? "BILLEASE" : "CUSTOM";
        reply = "Yes! Beyond our 5 turnkey suites, **BizCraft Solutions** builds **custom software tailored for Shops, Hotels, Restaurants, Clinics & Service Businesses**:\n• **Hotels, Resorts & Guest Houses**: Room availability calendar, check-in/out folios, GST tariffs, housekeeping & banquet billing (From ₹85,000)\n• **Restaurants, Cafes & Cloud Kitchens**: Dine-In Table POS, Digital KOT (Kitchen Display), QR Table Menus & recipe stock P&L (From ₹65,000)\n• **Specialty Retail Shops** (Apparel, Sweets, Hardware, Boutiques): Barcode/weight-scale POS, size/color matrix & khata (From ₹34,999+)\n• **Clinics, Pathology Labs, Salons, Gyms & Wholesalers**: OPD queues, PDF reports, memberships & multi-godown ERP.";
        followups.Add("Configure Custom Software Quote");
        followups.Add("Try BillEase POS Simulator");
        followups.Add("Chat with Chandan on WhatsApp");
    }
    else if (msg.Contains("billing") || msg.Contains("supermarket") || msg.Contains("grocery") || msg.Contains("pos") || msg.Contains("retail") || msg.Contains("barcode") || msg.Contains("receipt"))
    {
        recommendedApp = "BILLEASE";
        reply = "**BillEase Pro** is our flagship retail POS & billing suite featuring F2/F4/F8 keyboard billing, Hold/Resume draft bills, promo coupons, CGST/SGST 80mm thermal & A4 invoices, GRN purchasing, sales returns, and P&L reporting.";
        followups.Add("Try BillEase POS Simulator");
        followups.Add("Get BillEase Pricing");
    }
    else if (msg.Contains("custom") || msg.Contains("migration") || msg.Contains("legacy") || msg.Contains(".net") || msg.Contains("angular") || msg.Contains("chandan"))
    {
        reply = "Chandan Kr Mandal brings **11+ years of enterprise experience** as a Technical Lead at Cognizant. He specializes in designing tailored ERP solutions, migrating legacy ASP.NET/Angular 8 systems to modern .NET Core 8 and Angular 20, performance tuning, and clean microservices. We can customize any of our 5 products or build a brand-new application to your exact specifications!";
        followups.Add("Configure Custom Software Quote");
        followups.Add("Contact Chandan Directly");
    }
    else
    {
        recommendedApp = "BILLEASE";
        reply = "Welcome to **BizCraft Solutions**! We offer 5 ready-to-deploy enterprise systems: **BillEase Pro** (Retail POS & Billing), **ShreeJewellers ERP** (Jewelry & Gold Loans), **MobileHub Pro** (Mobile Shop & Repair), **EduManage Pro** (Education & Fees), and **PharmaShop** (Pharmacy & Expiry Tracking). Ask about features, pricing, hosting, or custom requirements!";
        followups.Add("Tell me about BillEase Pro for my shop");
        followups.Add("Show complete pricing & AMC breakdown");
        followups.Add("Contact Chandan on WhatsApp");
    }

    return Results.Ok(new AIConsultationResponse
    {
        Reply = reply,
        SuggestedFollowups = followups,
        RecommendedAppCode = recommendedApp,
        DirectWhatsAppUrl = "https://wa.me/919851632391?text=Hi%20Chandan,%20I%20am%20consulting%20with%20your%20AI%20Advisor%20and%20want%20to%20discuss%20my%20business%20requirements."
    });
});

app.Run();

record LocalStoreSnapshot(List<ClientInquiryRequest> Inquiries, List<QuoteCalculationResponse> Quotes);
