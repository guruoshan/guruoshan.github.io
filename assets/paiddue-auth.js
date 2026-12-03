const SUPABASE_ORIGIN = "https://ttvdpgxqvvtjnxxfkoui.supabase.co";
const SITE_ORIGIN = "https://guruoshan.github.io";
const CALLBACK_URL = SITE_ORIGIN + "/paiddue";
const ALLOWED_EMAIL_TYPES = new Set(["email", "recovery"]);
const PKCE_TOKEN_PREFIX = "pkce_";

function readFragment(hash) {
  const value = typeof hash === "string" ? hash : "";
  return new URLSearchParams(value.startsWith("#") ? value.slice(1) : value);
}

/**
 * Extract the original Supabase confirmation URL from the landing-page
 * fragment. It is navigated to only after an explicit user click.
 *
 * Never POST token_hash to /auth/v1/verify: that route issues an OTP session
 * and cannot preserve the Android device's PKCE recovery context.
 */
export function parseConfirmationUrlFragment(hash) {
  const encodedUrl = readFragment(hash).get("confirmation_url") || "";
  if (!encodedUrl) return null;

  let confirmation;
  try {
    confirmation = new URL(encodedUrl);
  } catch {
    return null;
  }

  if (
    confirmation.protocol !== "https:" ||
    confirmation.origin !== SUPABASE_ORIGIN ||
    confirmation.pathname !== "/auth/v1/verify" ||
    confirmation.username ||
    confirmation.password ||
    confirmation.port
  ) return null;

  const token = confirmation.searchParams.get("token") || "";
  const type = confirmation.searchParams.get("type") || "";
  const redirectTo = confirmation.searchParams.get("redirect_to") || "";
  if (!token.startsWith(PKCE_TOKEN_PREFIX) || !ALLOWED_EMAIL_TYPES.has(type) || redirectTo !== CALLBACK_URL) return null;

  return { confirmationUrl: confirmation.toString(), type };
}

export function clearUrlFragment() {
  if (typeof window !== "undefined" && window.history && window.location) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}
