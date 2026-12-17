export function isSupabaseConfigured(): boolean {
  const hasPublic = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-ref")
  );
  if (!hasPublic) return false;
  if (typeof window === "undefined") {
    return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  }
  return true;
}

export function isLocalTestMode(): boolean {
  return process.env.ENLIGHT_LOCAL_TEST_MODE === "true";
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_WEBHOOK_SECRET
  );
}

export function getCommunicationProviderStatus(): {
  provider: "whatsapp_cloud" | "sms_twilio" | "manual";
  configured: boolean;
} {
  const provider =
    (process.env.COMMUNICATION_PROVIDER as "whatsapp_cloud" | "sms_twilio" | "manual") ||
    "manual";

  if (provider === "whatsapp_cloud") {
    return {
      provider,
      configured: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
      ),
    };
  }
  if (provider === "sms_twilio") {
    return {
      provider,
      configured: Boolean(process.env.SMS_API_KEY && process.env.SMS_SENDER_ID),
    };
  }
  return { provider: "manual", configured: false };
}
