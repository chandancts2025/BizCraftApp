namespace BizCraft.Api.Services;

using BizCraft.Api.Models;

public interface IEmailService
{
    Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, string? replyTo = null);
    Task<bool> SendInquiryNotificationAsync(ClientInquiryRequest inquiry);
    Task<bool> SendQuoteNotificationAsync(QuoteCalculationRequest request, QuoteCalculationResponse response);
}
