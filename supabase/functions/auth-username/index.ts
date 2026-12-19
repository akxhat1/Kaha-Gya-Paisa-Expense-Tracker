import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = new Headers([
  ["Access-Control-Allow-Origin", "*"],
  ["Access-Control-Allow-Headers", "authorization, x-client-info, apikey, content-type"],
  ["Access-Control-Allow-Methods", "POST, OPTIONS"],
  ["Content-Type", "application/json"],
]);

const jsonResponse = (data: unknown, status: number) =>
  new Response(JSON.stringify(data), { status, headers: corsHeaders });

const USERNAME_RE = /^[a-z0-9_]+$/;

async function handleRegister(body: Record<string, unknown>) {
  const username = String(body?.username ?? "").trim().toLowerCase();
  const password = body?.password;

  if (!username) {
    return jsonResponse({ error: "Please enter a username." }, 400);
  }
  if (!USERNAME_RE.test(username) || username.length < 3 || username.length > 24) {
    return jsonResponse({ error: "Username must be 3-24 characters using only letters, numbers, and underscores." }, 400);
  }
  if (typeof password !== "string" || password.length === 0) {
    return jsonResponse({ error: "Please enter a password." }, 400);
  }
  if (password.length < 6 || password.length > 128) {
    return jsonResponse({ error: "Password must be between 6 and 128 characters." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Server configuration error. Please try again later." }, 500);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);

  const existing = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (existing.error) {
    return jsonResponse({ error: "Unable to verify username availability. Please try again." }, 500);
  }
  if (existing.data) {
    return jsonResponse({ error: "This username is already taken. Please choose another." }, 409);
  }

  const email = `${username}@users.kahagyapaisa.example`;
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username },
  });

  if (created.error || !created.data.user) {
    const msg = created.error?.message || "";
    if (/already|exists|registered/i.test(msg)) {
      return jsonResponse({ error: "This username is already taken. Please choose another." }, 409);
    }
    return jsonResponse({ error: msg || "Registration failed. Please try again." }, 400);
  }

  const profileInsert = await admin
    .from("profiles")
    .insert({ id: created.data.user.id, username });

  if (profileInsert.error) {
    await admin.auth.admin.deleteUser(created.data.user.id);
    if (profileInsert.error.code === "23505") {
      return jsonResponse({ error: "This username is already taken. Please choose another." }, 409);
    }
    return jsonResponse({ error: "Could not initialize user profile. Please try again." }, 500);
  }

  return jsonResponse({ ok: true, username, email }, 201);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return jsonResponse({ error: "Invalid request payload." }, 400);
    }
    return await handleRegister(body as Record<string, unknown>);
  } catch {
    return jsonResponse({ error: "Invalid JSON request body." }, 400);
  }
});
