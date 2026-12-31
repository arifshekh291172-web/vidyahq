export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anon && url.startsWith("http") && anon.length > 20);
}

export function getAppMode(): "supabase" | "demo" {
  const explicit = process.env.NEXT_PUBLIC_APP_MODE;
  if (explicit === "supabase") {
    return "supabase";
  }
  if (explicit === "demo") {
    return "demo";
  }
  return isSupabaseConfigured() ? "supabase" : "demo";
}

export function isPaymentGatewayConfigured(): boolean {
  return Boolean(
    (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) ||
      process.env.STRIPE_SECRET_KEY
  );
}

export function getCommunicationProviderStatus() {
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY?.trim() ||
      process.env.BREVO_API_KEY?.trim() ||
      (process.env.GMAIL_RELAY_URL?.trim()?.startsWith("https://")) ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
  return {
    email: emailConfigured,
    sms: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    whatsapp: Boolean(
      process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
    ),
  };
}
