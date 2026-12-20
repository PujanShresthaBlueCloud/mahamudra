import "server-only";

// v3 returns a 0-1 risk score (1 = almost certainly human). 0.5 is Google's
// own suggested default threshold for a first pass.
const MIN_SCORE = 0.5;

interface SiteVerifyResponse {
  success: boolean;
  score?: number;
  action?: string;
  "error-codes"?: string[];
}

/**
 * Verifies a reCAPTCHA v3 token server-side. Fails OPEN (returns true) when
 * RECAPTCHA_SECRET_KEY isn't configured, so the contact/registration forms
 * keep working before the keys are set up — it just logs a warning instead
 * of silently blocking every public submission.
 */
export async function verifyRecaptcha(token: unknown, expectedAction: string): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    console.warn("RECAPTCHA_SECRET_KEY is not set — skipping reCAPTCHA verification.");
    return true;
  }

  if (typeof token !== "string" || !token) return false;

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });

    const data = (await res.json()) as SiteVerifyResponse;
    return data.success === true && data.action === expectedAction && (data.score ?? 0) >= MIN_SCORE;
  } catch (err) {
    console.error("reCAPTCHA verification request failed:", err);
    return false;
  }
}
