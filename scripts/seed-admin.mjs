/**
 * Seeds a pre-confirmed admin/demo account so you can sign in immediately
 * (no email confirmation) with the Pro plan (no free-analysis limit).
 *
 * Usage:
 *   npm run seed:admin
 *
 * Reads from .env.local (or the environment):
 *   NEXT_PUBLIC_SUPABASE_URL     required
 *   SUPABASE_SERVICE_ROLE_KEY    required (server-only key — never commit it)
 *   ADMIN_EMAIL                  optional, default admin@rizzradar.local
 *   ADMIN_PASSWORD               optional, default: random (printed once)
 *
 * Safe to re-run: if the user already exists, its password and plan are
 * updated instead.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

// --- minimal .env.local loader (no dotenv dependency) ---------------------
const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const value = match[2].replace(/^["']|["']$/g, "");
    if (!(match[1] in process.env)) process.env[match[1]] = value;
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey || url.includes("placeholder")) {
  console.error(
    "✖ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "  Fill them in .env.local first (see README → Setup)."
  );
  process.exit(1);
}

const email = process.env.ADMIN_EMAIL || "admin@rizzradar.local";
const generatedPassword = !process.env.ADMIN_PASSWORD;
const password =
  process.env.ADMIN_PASSWORD || randomBytes(9).toString("base64url");

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findUserByEmail(targetEmail) {
  let page = 1;
  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    const found = data.users.find(
      (u) => u.email?.toLowerCase() === targetEmail.toLowerCase()
    );
    if (found) return found;
    if (data.users.length < 200) return null;
    page += 1;
  }
}

async function main() {
  let userId;

  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // skip the confirmation email entirely
    });

  if (createError) {
    if (!/already.*(registered|exists)/i.test(createError.message)) {
      throw createError;
    }
    const existing = await findUserByEmail(email);
    if (!existing) throw createError;
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      existing.id,
      { password, email_confirm: true }
    );
    if (updateError) throw updateError;
    userId = existing.id;
    console.log(`• User ${email} already existed — password reset.`);
  } else {
    userId = created.user.id;
    console.log(`• Created user ${email}.`);
  }

  // The on_auth_user_created trigger inserts the profile row; upsert covers
  // databases seeded before the trigger existed.
  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: userId, email, plan: "pro" }, { onConflict: "id" });
  if (profileError) throw profileError;
  console.log("• Plan set to 'pro' (no free-analysis limit).");

  console.log("\n✔ Admin account ready. Sign in at /login with:");
  console.log(`    Email:    ${email}`);
  console.log(`    Password: ${password}`);
  if (generatedPassword) {
    console.log(
      "\n  (Random password — save it now or set ADMIN_PASSWORD in .env.local\n" +
        "   and re-run to pick your own.)"
    );
  }
}

main().catch((error) => {
  console.error("✖ Seeding failed:", error.message ?? error);
  process.exit(1);
});
