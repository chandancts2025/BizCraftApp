namespace BizCraft.Api.Services;

using System.Net;
using System.Net.Http.Json;
using System.Net.Mail;
using Microsoft.Extensions.Options;
using BizCraft.Api.Models;

public class EmailService : IEmailService
{
    private readonly SmtpSettings _settings;
    private readonly ILogger<EmailService> _logger;
    private static readonly HttpClient _httpClient = new();

    public EmailService(IOptions<SmtpSettings> settings, ILogger<EmailService> logger)
    {
        _settings = settings.Value;
        _logger = logger;
    }

    private static string SanitizeHeader(string? s) =>
        (s ?? string.Empty).Replace("\r", " ").Replace("\n", " ").Trim();

    private static string SafeDigits(string? s) =>
        new string((s ?? string.Empty).Where(char.IsDigit).ToArray());

    public async Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, string? replyTo = null)
    {
        subject = SanitizeHeader(subject);
        if (string.IsNullOrWhiteSpace(toEmail))
        {
            _logger.LogWarning("Recipient email is empty. Skipping email dispatch.");
            return false;
        }

        if (_settings.DevMode)
        {
            _logger.LogInformation("[DEV MODE] Email to {To}: Subject: {Subject}\nBody: {Body}", toEmail, subject, htmlBody);
            return true;
        }

        // Optional HTTPS email transport (Resend API over port 443) for Render Free Tier where SMTP ports are blocked
        var resendKey = Environment.GetEnvironmentVariable("RESEND_API_KEY");
        if (!string.IsNullOrWhiteSpace(resendKey))
        {
            try
            {
                var resendFrom = Environment.GetEnvironmentVariable("RESEND_FROM_EMAIL") ?? "BizCraft Solutions <onboarding@resend.dev>";
                using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
                req.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", resendKey);
                req.Content = JsonContent.Create(new
                {
                    from = resendFrom,
                    to = new[] { toEmail },
                    subject,
                    html = htmlBody,
                    reply_to = (!string.IsNullOrWhiteSpace(replyTo) && replyTo.Contains('@')) ? replyTo : null
                });
                var resp = await _httpClient.SendAsync(req);
                if (resp.IsSuccessStatusCode)
                {
                    _logger.LogInformation("Successfully sent email via Resend HTTPS API to {To}", toEmail);
                    return true;
                }
                var errText = await resp.Content.ReadAsStringAsync();
                _logger.LogWarning("Resend API returned {Status}: {Error}", resp.StatusCode, errText);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Resend API dispatch error; falling back to SMTP.");
            }
        }

        if (string.IsNullOrWhiteSpace(_settings.Password))
        {
            _logger.LogWarning("SMTP Password is not configured. Skipping SMTP dispatch to {To}.", toEmail);
            return false;
        }

        try
        {
            using var client = new SmtpClient(_settings.Host, _settings.Port)
            {
                EnableSsl = _settings.EnableSsl,
                Credentials = new NetworkCredential(_settings.UserName, _settings.Password)
            };

            using var message = new MailMessage
            {
                From = new MailAddress(_settings.FromEmail, _settings.FromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };

            message.To.Add(toEmail);

            if (!string.IsNullOrWhiteSpace(replyTo) && replyTo.Contains('@'))
            {
                message.ReplyToList.Add(new MailAddress(replyTo));
            }

            await client.SendMailAsync(message);
            _logger.LogInformation("Successfully sent email to {To} with subject: {Subject}", toEmail, subject);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {To}. Reason: {Message}", toEmail, ex.Message);
            return false;
        }
    }

    public async Task<bool> SendInquiryNotificationAsync(ClientInquiryRequest inquiry)
    {
        string safeName = WebUtility.HtmlEncode(inquiry.FullName);
        string safePhone = SafeDigits(inquiry.Mobile);
        string safeEmail = WebUtility.HtmlEncode(inquiry.Email);
        string safeApp = WebUtility.HtmlEncode(inquiry.InterestedAppCode ?? "General");
        string safeReqType = WebUtility.HtmlEncode(inquiry.RequirementType);
        string safeMethod = WebUtility.HtmlEncode(inquiry.PreferredContactMethod);

        // 1. Send alert notification to Chandan Kr Mandal
        string adminSubject = SanitizeHeader($"[BizCraft Lead] New Contact from {inquiry.FullName} ({inquiry.InterestedAppCode ?? "General"})");
        string adminBody = $@"
<!DOCTYPE html>
<html>
<head>
  <style>
    body {{ font-family: 'Segoe UI', Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 20px; }}
    .card {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }}
    .header {{ background: linear-gradient(135deg, #1e3a8a, #3b82f6); color: #ffffff; padding: 24px; }}
    .header h2 {{ margin: 0; font-size: 20px; }}
    .header p {{ margin: 6px 0 0; font-size: 13px; opacity: 0.9; }}
    .content {{ padding: 24px; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }}
    th, td {{ padding: 10px 12px; border-bottom: 1px solid #f1f5f9; text-align: left; }}
    th {{ color: #64748b; font-weight: 600; width: 35%; background: #f8fafc; }}
    td {{ color: #0f172a; font-weight: 500; }}
    .message-box {{ background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px; margin-top: 16px; border-radius: 4px; font-size: 14px; }}
    .cta-btn {{ display: inline-block; background: #25d366; color: #ffffff !important; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 18px; }}
    .footer {{ padding: 16px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }}
  </style>
</head>
<body>
  <div class='card'>
    <div class='header'>
      <h2>BizCraft Solutions — New Client Inquiry</h2>
      <p>A new visitor has submitted an inquiry on your portfolio website.</p>
    </div>
    <div class='content'>
      <table>
        <tr><th>Full Name</th><td><strong>{safeName}</strong></td></tr>
        <tr><th>Business Name</th><td>{WebUtility.HtmlEncode(inquiry.BusinessName ?? "N/A")}</td></tr>
        <tr><th>Mobile / Phone</th><td><a href='tel:+91{safePhone}'>+91 {WebUtility.HtmlEncode(inquiry.Mobile)}</a></td></tr>
        <tr><th>Email Address</th><td>{safeEmail}</td></tr>
        <tr><th>City / Location</th><td>{WebUtility.HtmlEncode(inquiry.CityState ?? "Kolkata")}</td></tr>
        <tr><th>Interested Application</th><td><strong>{safeApp}</strong></td></tr>
        <tr><th>Requirement Type</th><td>{safeReqType}</td></tr>
        <tr><th>Preferred Contact</th><td>{safeMethod}</td></tr>
      </table>

      <div class='message-box'>
        <strong>Client Message / Scope:</strong><br/>
        {WebUtility.HtmlEncode(inquiry.MessageDetails)}
      </div>

      <div style='text-align: center;'>
        <a href='https://wa.me/91{safePhone}?text=Hi%20{Uri.EscapeDataString(inquiry.FullName)},%20thank%20you%20for%20contacting%20BizCraft%20Solutions.' class='cta-btn'>
          Direct Chat on WhatsApp
        </a>
      </div>
    </div>
    <div class='footer'>
      BizCraft Solutions • Chandan Kr Mandal • Newtown, Kolkata - 700135
    </div>
  </div>
</body>
</html>";

        bool adminSent = await SendEmailAsync(_settings.FromEmail, adminSubject, adminBody, inquiry.Email);

        // 2. Send acknowledgment to the client (if valid email provided)
        if (!string.IsNullOrWhiteSpace(inquiry.Email) && inquiry.Email.Contains('@') && !inquiry.Email.Equals("N/A", StringComparison.OrdinalIgnoreCase))
        {
            string clientSubject = "Thank you for contacting BizCraft Solutions!";
            string clientBody = $@"
<!DOCTYPE html>
<html>
<head>
  <style>
    body {{ font-family: 'Segoe UI', Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; }}
    .card {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }}
    .header {{ background: #0f172a; color: #ffffff; padding: 24px; text-align: center; }}
    .content {{ padding: 24px; line-height: 1.6; font-size: 14px; }}
    .highlight {{ background: #eff6ff; border-radius: 8px; padding: 14px; margin: 16px 0; border: 1px solid #bfdbfe; }}
    .footer {{ padding: 16px; background: #f8fafc; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }}
  </style>
</head>
<body>
  <div class='card'>
    <div class='header'>
      <h2 style='margin:0;'>BizCraft Solutions</h2>
      <p style='margin:4px 0 0; font-size:13px; color:#94a3b8;'>Enterprise Turnkey Applications & Custom Development</p>
    </div>
    <div class='content'>
      <p>Dear <strong>{WebUtility.HtmlEncode(inquiry.FullName)}</strong>,</p>
      <p>Thank you for reaching out to <strong>BizCraft Solutions</strong>. We have received your inquiry regarding <strong>{safeApp}</strong>.</p>
      
      <div class='highlight'>
        <strong>Your Request Summary:</strong><br/>
        • Business: {WebUtility.HtmlEncode(inquiry.BusinessName ?? "Self / Independent")}<br/>
        • Requirement: {safeReqType}<br/>
        • Preferred Communication: {safeMethod}
      </div>

      <p>Senior Technical Lead <strong>Chandan Kr Mandal</strong> will personally review your specifications and get in touch with you within 24 hours.</p>

      <p>If you would like to connect immediately or schedule a live screen-share demo, feel free to call or WhatsApp directly at <strong>+91 9851632391</strong>.</p>

      <p style='margin-top:24px;'>
        Warm regards,<br/>
        <strong>Chandan Kr Mandal</strong><br/>
        <span style='color:#64748b; font-size:13px;'>Technical Lead / Senior Architect (11+ Years Experience)<br/>
        Newtown, Kolkata - 700135, West Bengal<br/>
        <a href='https://www.linkedin.com/in/chandankrmandal'>LinkedIn Profile</a></span>
      </p>
    </div>
    <div class='footer'>
      © {DateTime.UtcNow.Year} BizCraft Solutions. All rights reserved.
    </div>
  </div>
</body>
</html>";

            await SendEmailAsync(inquiry.Email, clientSubject, clientBody, _settings.FromEmail);
        }

        return adminSent;
    }

    public async Task<bool> SendQuoteNotificationAsync(QuoteCalculationRequest request, QuoteCalculationResponse response)
    {
        // 1. Send alert notification to Chandan Kr Mandal
        string safeRef = WebUtility.HtmlEncode(response.ReferenceNumber);
        string safeClientName = WebUtility.HtmlEncode(request.ClientName);
        string safeBiz = WebUtility.HtmlEncode(request.BusinessName);
        string safeMobileDigits = SafeDigits(request.Mobile);
        string safeBaseApp = WebUtility.HtmlEncode(request.BaseAppCode);
        string safeDeploy = WebUtility.HtmlEncode(request.DeploymentType);
        string adminSubject = SanitizeHeader($"[BizCraft Quote] #{response.ReferenceNumber}: {request.BusinessName} (₹{response.EstimatedMinCost:N0} - ₹{response.EstimatedMaxCost:N0})");
        string addonsList = (request.SelectedAddons != null && request.SelectedAddons.Count > 0)
            ? string.Join(", ", request.SelectedAddons)
            : "None";

        string adminBody = $@"
<!DOCTYPE html>
<html>
<head>
  <style>
    body {{ font-family: 'Segoe UI', Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; }}
    .card {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }}
    .header {{ background: linear-gradient(135deg, #065f46, #10b981); color: #ffffff; padding: 24px; }}
    .content {{ padding: 24px; }}
    .price-box {{ background: #ecfdf5; border: 1px solid #a7f3d0; padding: 16px; border-radius: 8px; text-align: center; margin-bottom: 16px; }}
    .price-val {{ font-size: 24px; font-weight: 800; color: #047857; }}
    table {{ width: 100%; border-collapse: collapse; font-size: 14px; }}
    th, td {{ padding: 8px 12px; border-bottom: 1px solid #f1f5f9; }}
    th {{ color: #64748b; font-weight: 600; width: 35%; background: #f8fafc; }}
    .footer {{ padding: 16px; background: #f8fafc; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }}
  </style>
</head>
<body>
  <div class='card'>
    <div class='header'>
      <h2 style='margin:0;'>BizCraft Solutions — Custom Quotation Generated</h2>
      <p style='margin:4px 0 0; font-size:13px;'>Reference: <strong>{safeRef}</strong></p>
    </div>
    <div class='content'>
      <div class='price-box'>
        <div style='font-size:12px; color:#065f46; font-weight:700; text-transform:uppercase;'>Estimated Investment Scope</div>
        <div class='price-val'>₹{response.EstimatedMinCost:N0} – ₹{response.EstimatedMaxCost:N0}</div>
        <div style='font-size:13px; color:#047857; margin-top:4px;'>Estimated Delivery Timeline: <strong>{response.EstimatedWeeks} Weeks</strong></div>
      </div>

      <table>
        <tr><th>Client Name</th><td><strong>{safeClientName}</strong></td></tr>
        <tr><th>Business Name</th><td>{safeBiz}</td></tr>
        <tr><th>Mobile Number</th><td><a href='tel:+91{safeMobileDigits}'>+91 {WebUtility.HtmlEncode(request.Mobile)}</a></td></tr>
        <tr><th>Email Address</th><td>{WebUtility.HtmlEncode(request.Email)}</td></tr>
        <tr><th>Base Solution</th><td><strong>{safeBaseApp}</strong></td></tr>
        <tr><th>Deployment Model</th><td>{safeDeploy}</td></tr>
        <tr><th>Counters / Outlets</th><td>{request.EstimatedCounters} Counters / {request.EstimatedBranches} Outlets</td></tr>
        <tr><th>Extra Pages (Static/Dyn)</th><td>+{request.ExtraStaticPages} Static / +{request.ExtraDynamicPages} Dynamic</td></tr>
        <tr><th>Customization Tier</th><td>{WebUtility.HtmlEncode(request.CustomizationTier)} (₹{response.PagesAndCustomizationCost:N0})</td></tr>
        <tr><th>Hosting &amp; Domain (Yr 1)</th><td>{(request.IncludeHostingAndDomain ? $"Included (₹{response.HostingAndDomainCost:N0})" : "Excluded / Client Owned")}</td></tr>
        <tr><th>Maintenance (AMC)</th><td>{WebUtility.HtmlEncode(request.MaintenancePlan)} (₹{response.PeriodicMaintenanceCost:N0})</td></tr>
        <tr><th>Selected Add-ons</th><td>{WebUtility.HtmlEncode(addonsList)}</td></tr>
        <tr><th>Notes / Requests</th><td>{WebUtility.HtmlEncode(request.Notes ?? "None")}</td></tr>
      </table>

      <div style='text-align:center; margin-top:20px;'>
        <a href='https://wa.me/91{safeMobileDigits}?text=Hi%20{Uri.EscapeDataString(request.ClientName)},%20received%20your%20quote%20request%20{Uri.EscapeDataString(response.ReferenceNumber)}%20for%20{Uri.EscapeDataString(request.BusinessName)}.' style='background:#25d366; color:#ffffff; padding:10px 20px; border-radius:6px; text-decoration:none; font-weight:bold;'>
          Contact Client on WhatsApp
        </a>
      </div>
    </div>
    <div class='footer'>
      BizCraft Solutions • Chandan Kr Mandal
    </div>
  </div>
</body>
</html>";

        bool adminSent = await SendEmailAsync(_settings.FromEmail, adminSubject, adminBody, request.Email);

        // 2. Send quote estimate copy to client (if valid email provided)
        if (!string.IsNullOrWhiteSpace(request.Email) && request.Email.Contains('@') && !request.Email.Equals("N/A", StringComparison.OrdinalIgnoreCase))
        {
            string clientSubject = $"Your Software Quotation Estimate - BizCraft Solutions (Ref: {response.ReferenceNumber})";
            string clientBody = $@"
<!DOCTYPE html>
<html>
<head>
  <style>
    body {{ font-family: 'Segoe UI', Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; }}
    .card {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; }}
    .header {{ background: #0f172a; color: #ffffff; padding: 24px; text-align: center; }}
    .content {{ padding: 24px; font-size: 14px; line-height: 1.6; }}
    .quote-summary {{ background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 16px 0; }}
    .quote-price {{ font-size: 22px; font-weight: 800; color: #15803d; }}
    table {{ width: 100%; border-collapse: collapse; font-size: 13px; margin: 12px 0; }}
    th, td {{ padding: 8px 10px; border-bottom: 1px solid #f1f5f9; }}
    th {{ color: #64748b; width: 40%; text-align: left; }}
    .footer {{ padding: 16px; background: #f8fafc; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }}
  </style>
</head>
<body>
  <div class='card'>
    <div class='header'>
      <h2 style='margin:0;'>BizCraft Solutions</h2>
      <p style='margin:4px 0 0; font-size:13px; color:#94a3b8;'>Custom Software Estimate Proposal</p>
    </div>
    <div class='content'>
      <p>Dear <strong>{WebUtility.HtmlEncode(request.ClientName)}</strong>,</p>
      <p>Thank you for using the <strong>BizCraft Solutions Interactive Quote Builder</strong>. Here is your official scope estimate:</p>

      <div class='quote-summary'>
        <div style='font-size:12px; color:#166534; font-weight:700;'>QUOTATION REFERENCE: {safeRef}</div>
        <div class='quote-price'>₹{response.EstimatedMinCost:N0} – ₹{response.EstimatedMaxCost:N0}</div>
        <div style='font-size:13px; color:#15803d;'>Estimated Delivery: <strong>{response.EstimatedWeeks} Weeks</strong></div>
      </div>

      <table>
        <tr><th>Business / Organization</th><td>{safeBiz}</td></tr>
        <tr><th>Base Solution</th><td>{safeBaseApp}</td></tr>
        <tr><th>Deployment Model</th><td>{safeDeploy}</td></tr>
        <tr><th>Hardware / Outlets</th><td>{request.EstimatedCounters} Counters / {request.EstimatedBranches} Outlets</td></tr>
        <tr><th>Selected Modules</th><td>{WebUtility.HtmlEncode(addonsList)}</td></tr>
      </table>

      <p>Our solutions are engineered with high-throughput <strong>.NET Core 8 Web APIs</strong>, reactive <strong>Angular 20 SPAs</strong>, and scalable <strong>Microsoft SQL Server</strong> databases.</p>

      <p>Senior Technical Lead <strong>Chandan Kr Mandal</strong> will be in touch shortly to discuss your workflow in detail, schedule a live screen-share demo, or fine-tune this proposal.</p>

      <p style='margin-top:20px;'>
        Direct Contact: <strong>+91 9851632391</strong><br/>
        Email: <a href='mailto:chandankr.mandal87@gmail.com'>chandankr.mandal87@gmail.com</a><br/>
        Address: 3B8-2D, Sanhita Township, Newtown, Kolkata - 700135
      </p>
    </div>
    <div class='footer'>
      © {DateTime.UtcNow.Year} BizCraft Solutions. All rights reserved.
    </div>
  </div>
</body>
</html>";

            await SendEmailAsync(request.Email, clientSubject, clientBody, _settings.FromEmail);
        }

        return adminSent;
    }
}
