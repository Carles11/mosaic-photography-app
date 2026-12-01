/// <reference lib="deno.ns" />
import { createClient } from "jsr:@supabase/supabase-js@2.58.0";

Deno.serve(async (req: Request) => {
  const supabaseClient = createClient(
    Deno.env.get("EXPO_PUBLIC_SUPABASE_URL")!,
    Deno.env.get("SERVICE_ROLE_KEY")!
  );

  // 1. Get and validate Authorization header
  const authHeader =
    req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return new Response(
      JSON.stringify({ error: "Missing or invalid authorization header" }),
      { status: 401 }
    );
  }
  const token = authHeader.replace("Bearer ", "");

  // 2. Verify the token with Supabase Auth (signature, expiry, user still exists).
  // Works with the legacy JWT secret and with the new signing keys, so the
  // dashboard's "Verify JWT with legacy secret" can be switched off.
  const {
    data: { user },
    error: authError,
  } = await supabaseClient.auth.getUser(token);
  if (authError || !user) {
    return new Response(JSON.stringify({ error: "Invalid access token" }), {
      status: 401,
    });
  }
  const user_id = user.id;

  // 3. Delete the user
  const { error } = await supabaseClient.auth.admin.deleteUser(user_id);
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
    });
  }

  return new Response(JSON.stringify({ success: true }), { status: 200 });
});
