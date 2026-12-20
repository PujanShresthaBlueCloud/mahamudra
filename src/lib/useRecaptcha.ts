"use client";

import { useCallback, useEffect } from "react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (!SITE_KEY) return Promise.reject(new Error("reCAPTCHA site key is not configured."));
  if (window.grecaptcha) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load reCAPTCHA."));
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/** Loads reCAPTCHA v3 ahead of time and returns an `execute(action)` that resolves to a token. */
export function useRecaptcha() {
  useEffect(() => {
    if (SITE_KEY) loadScript().catch(() => {});
  }, []);

  const execute = useCallback(async (action: string): Promise<string | null> => {
    if (!SITE_KEY) return null; // Not configured — server-side verify fails open in that case.
    try {
      await loadScript();
      return await new Promise<string>((resolve, reject) => {
        window.grecaptcha!.ready(() => {
          window.grecaptcha!.execute(SITE_KEY, { action }).then(resolve).catch(reject);
        });
      });
    } catch (err) {
      console.error("reCAPTCHA execution failed:", err);
      return null;
    }
  }, []);

  return { execute };
}
