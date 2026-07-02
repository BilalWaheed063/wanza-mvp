import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, i as numberType, n as booleanType, o as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-TAUNrjZd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.functions-pCQELlnX.js
var getSettings_createServerFn_handler = createServerRpc({
	id: "0a74c0f00a9e9c93d5f16d79257293fba64cd75c0790e5cd818a5622acb18d30",
	name: "getSettings",
	filename: "src/lib/settings.functions.ts"
}, (opts) => getSettings.__executeServer(opts));
var getSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getSettings_createServerFn_handler, async ({ context }) => {
	const [{ data: settings }, { data: profile }] = await Promise.all([context.supabase.from("settings").select("*").eq("owner_id", context.userId).maybeSingle(), context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle()]);
	return {
		settings,
		profile
	};
});
var updateSettings_createServerFn_handler = createServerRpc({
	id: "5299b58dad49224fef0972ebffc592e6fe00c6eb06289d764243d0c217936e8e",
	name: "updateSettings",
	filename: "src/lib/settings.functions.ts"
}, (opts) => updateSettings.__executeServer(opts));
var updateSettings = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	daily_send_cap: numberType().int().min(1).max(2e3).optional(),
	send_window_start: numberType().int().min(0).max(23).optional(),
	send_window_end: numberType().int().min(1).max(24).optional(),
	weekends_enabled: booleanType().optional(),
	signature: stringType().max(2e3).optional().nullable(),
	brand_color: stringType().max(20).optional().nullable()
}).parse(d)).handler(updateSettings_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("settings").update(data).eq("owner_id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var updateProfile_createServerFn_handler = createServerRpc({
	id: "c14bb099578dfe3967b4a82ad6946961511cfbb2e5ca307160fb2c9dfdb697c1",
	name: "updateProfile",
	filename: "src/lib/settings.functions.ts"
}, (opts) => updateProfile.__executeServer(opts));
var updateProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	full_name: stringType().trim().max(120).optional().nullable(),
	company: stringType().trim().max(160).optional().nullable(),
	sender_name: stringType().trim().max(120).optional().nullable(),
	sender_email: stringType().trim().email().max(255).optional().nullable(),
	signature: stringType().max(2e3).optional().nullable()
}).parse(d)).handler(updateProfile_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("profiles").update(data).eq("id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
//#endregion
export { getSettings_createServerFn_handler, updateProfile_createServerFn_handler, updateSettings_createServerFn_handler };
