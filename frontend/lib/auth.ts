import "server-only";

import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  verifyAdminPasswordHash,
  verifyPlaintextPassword,
} from "@/lib/admin-password";

export const ADMIN_COOKIE = "portfolio_admin_session";

export function getAdminSigningSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  );
}

export function getAdminResetSigningSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  );
}

export function createAdminToken(username: string) {
  const configuredSecret = getAdminSigningSecret();
  if (!configuredSecret) return null;
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ username, expiresAt }),
  ).toString("base64url");
  const signature = createHmac("sha256", configuredSecret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyAdminToken(token: string | undefined) {
  if (!token) return false;
  const configuredSecret = getAdminSigningSecret();
  if (!configuredSecret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expected = createHmac("sha256", configuredSecret)
    .update(payload)
    .digest("base64url");
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return (
      typeof data.expiresAt === "number" &&
      data.expiresAt > Date.now() &&
      typeof data.username === "string"
    );
  } catch {
    return false;
  }
}

export async function isAdminSession() {
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}

export function getConfiguredAdminUsername() {
  return process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || "admin";
}

function isMissingCredentialTable(error: { code?: string }) {
  return error.code === "42P01" || error.code === "PGRST205";
}

function isMissingUsernameColumn(error: { code?: string }) {
  return error.code === "42703" || error.code === "PGRST204";
}

export async function getCurrentAdminUsername() {
  const fallbackUsername = getConfiguredAdminUsername();
  const supabase = getSupabaseAdmin();
  if (!supabase) return fallbackUsername;

  const { data, error } = await supabase
    .from("admin_credentials")
    .select("username")
    .eq("id", "main")
    .maybeSingle();

  if (error) {
    if (isMissingCredentialTable(error) || isMissingUsernameColumn(error)) {
      return fallbackUsername;
    }
    throw new Error("Admin username lookup failed");
  }

  return typeof data?.username === "string" && data.username.trim()
    ? data.username
    : fallbackUsername;
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  let storedUsername: string | null = null;
  let storedPasswordHash: string | null = null;

  if (supabase) {
    const { data, error } = await supabase
      .from("admin_credentials")
      .select("username,password_hash")
      .eq("id", "main")
      .maybeSingle();

    if (error && isMissingUsernameColumn(error)) {
      const legacyResult = await supabase
        .from("admin_credentials")
        .select("password_hash")
        .eq("id", "main")
        .maybeSingle();
      if (legacyResult.error && !isMissingCredentialTable(legacyResult.error)) {
        throw new Error("Admin credential lookup failed");
      }
      storedPasswordHash =
        typeof legacyResult.data?.password_hash === "string"
          ? legacyResult.data.password_hash
          : null;
    } else if (error && !isMissingCredentialTable(error)) {
      throw new Error("Admin credential lookup failed");
    } else if (!error) {
      storedUsername =
        typeof data?.username === "string" && data.username.trim()
          ? data.username
          : null;
      storedPasswordHash =
        typeof data?.password_hash === "string" && data.password_hash
          ? data.password_hash
          : null;
    }
  }

  const expectedUsername = storedUsername || getConfiguredAdminUsername();
  const usernameBuffer = Buffer.from(username);
  const expectedUsernameBuffer = Buffer.from(expectedUsername);
  if (
    usernameBuffer.length !== expectedUsernameBuffer.length ||
    !timingSafeEqual(usernameBuffer, expectedUsernameBuffer)
  ) {
    return false;
  }

  if (storedPasswordHash) {
    return verifyAdminPasswordHash(password, storedPasswordHash);
  }

  return verifyPlaintextPassword(password, process.env.ADMIN_PASSWORD);
}
