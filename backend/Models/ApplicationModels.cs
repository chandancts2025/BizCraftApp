namespace BizCraft.Api.Models;

public class SoftwareProduct
{
    public int Id { get; set; }
    public string AppCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string TargetAudience { get; set; } = string.Empty;
    public string IconName { get; set; } = string.Empty;
    public string BadgeText { get; set; } = "Enterprise Ready";
    public double Rating { get; set; } = 4.9;
    public int ActiveInstallations { get; set; } = 100;
    public string TechStackFrontend { get; set; } = string.Empty;
    public string TechStackBackend { get; set; } = string.Empty;
    public string TechStackDatabase { get; set; } = string.Empty;
    public decimal StandardPriceStartingFrom { get; set; }
    public decimal HostingAndDomainAnnual { get; set; }
    public int IncludedStaticPages { get; set; }
    public int IncludedDynamicPages { get; set; }
    public decimal ExtraStaticPagePrice { get; set; }
    public decimal ExtraDynamicPagePrice { get; set; }
    public decimal CustomizationStartingFrom { get; set; }
    public decimal MonthlyMaintenanceCost { get; set; }
    public decimal AnnualMaintenanceCost { get; set; }
    public string? LiveAppUrl { get; set; }
    public List<string> KeyFeatures { get; set; } = new();
    public List<string> DemoHighlights { get; set; } = new();
}

public class ClientInquiryRequest
{
    public string Id { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? BusinessName { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Mobile { get; set; } = string.Empty;
    public string? CityState { get; set; }
    public string? InterestedAppCode { get; set; }
    public string RequirementType { get; set; } = "Standard Product";
    public string MessageDetails { get; set; } = string.Empty;
    public string PreferredContactMethod { get; set; } = "WhatsApp";
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
}

public class QuoteCalculationRequest
{
    public string ClientName { get; set; } = string.Empty;
    public string BusinessName { get; set; } = string.Empty;
    public string Mobile { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string BaseAppCode { get; set; } = "BILLEASE";
    public string DeploymentType { get; set; } = "Cloud SaaS";
    public int EstimatedCounters { get; set; } = 1;
    public int EstimatedBranches { get; set; } = 1;
    public int ExtraStaticPages { get; set; } = 0;
    public int ExtraDynamicPages { get; set; } = 0;
    public string CustomizationTier { get; set; } = "None";
    public bool IncludeHostingAndDomain { get; set; } = false;
    public string MaintenancePlan { get; set; } = "None";
    public List<string> SelectedAddons { get; set; } = new();
    public string? Notes { get; set; }
}

public class QuoteCalculationResponse
{
    public string ReferenceNumber { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public string BusinessName { get; set; } = string.Empty;
    public string Mobile { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string BaseAppCode { get; set; } = string.Empty;
    public string DeploymentType { get; set; } = string.Empty;
    public int Counters { get; set; }
    public int Branches { get; set; }
    public List<string> SelectedAddons { get; set; } = new();
    public decimal ApplicationBaseCost { get; set; }
    public decimal ScaleAndAddonsCost { get; set; }
    public decimal PagesAndCustomizationCost { get; set; }
    public decimal HostingAndDomainCost { get; set; }
    public decimal PeriodicMaintenanceCost { get; set; }
    public decimal EstimatedMinCost { get; set; }
    public decimal EstimatedMaxCost { get; set; }
    public int EstimatedWeeks { get; set; }
    public string Summary { get; set; } = string.Empty;
    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
}

public class AIConsultationRequest
{
    public string UserMessage { get; set; } = string.Empty;
    public string? ContextAppCode { get; set; }
    public string? BusinessType { get; set; }
}

public class AIConsultationResponse
{
    public string Reply { get; set; } = string.Empty;
    public List<string> SuggestedFollowups { get; set; } = new();
    public string? RecommendedAppCode { get; set; }
    public string DirectWhatsAppUrl { get; set; } = string.Empty;
}

public class SmtpSettings
{
    public string Host { get; set; } = "smtp.gmail.com";
    public int Port { get; set; } = 587;
    public bool EnableSsl { get; set; } = true;
    public string UserName { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string FromEmail { get; set; } = string.Empty;
    public string FromName { get; set; } = "BizCraft Solutions";
    public bool DevMode { get; set; } = false;
}

