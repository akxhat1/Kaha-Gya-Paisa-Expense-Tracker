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

  if (!USERNAME_RE.test(username) || username.length < 3 || username.length > 24) {
    return jsonResponse({ error: "Username must be 3-24 chars (a-z, 0-9, _)." }, 400);
  }

  if (typeof password !== "string" || password.length < 6 || password.length > 128) {
    return jsonResponse({ error: "Password must be 6-128 characters." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(supabaseUrl, serviceRoleKey);

  const existing = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (existing.data) {
    return jsonResponse({ error: "Username is already taken." }, 409);
  }

  const email = `${username}@users.kahagyapaisa.example`;
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username },
  });

  if (created.error || !created.data.user) {
    return jsonResponse({ error: created.error?.message || "Registration failed." }, 400);
  }

  const profileInsert = await admin
    .from("profiles")
    .insert({ id: created.data.user.id, username });

  if (profileInsert.error) {
    await admin.auth.admin.deleteUser(created.data.user.id);
    return jsonResponse({ error: profileInsert.error.message }, 500);
  }

  return jsonResponse({ ok: true, username, email }, 201);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    return await handleRegister(body);
  } catch (err) {
    return jsonResponse({ error: String(err) }, 400);
  }
});
