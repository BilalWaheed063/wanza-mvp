import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const getSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: settings }, { data: profile }] = await Promise.all([
      context.supabase.from("settings").select("*").eq("owner_id", context.userId).maybeSingle(),
      context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
    ]);
    return { settings, profile };
  });

export const updateSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    daily_send_cap: z.number().int().min(1).max(2000).optional(),
    send_window_start: z.number().int().min(0).max(23).optional(),
    send_window_end: z.number().int().min(1).max(24).optional(),
    weekends_enabled: z.boolean().optional(),
    signature: z.string().max(2000).optional().nullable(),
    brand_color: z.string().max(20).optional().nullable(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("settings")
      .update(data)
      .eq("owner_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    full_name: z.string().trim().max(120).optional().nullable(),
    company: z.string().trim().max(160).optional().nullable(),
    sender_name: z.string().trim().max(120).optional().nullable(),
    sender_email: z.string().trim().email().max(255).optional().nullable(),
    signature: z.string().max(2000).optional().nullable(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").update(data).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });