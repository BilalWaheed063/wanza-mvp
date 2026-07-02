import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, n as booleanType, o as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-TAUNrjZd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/templates.functions-DsirUVZM.js
var TInput = objectType({
	id: stringType().uuid().optional(),
	name: stringType().trim().min(1).max(120),
	subject: stringType().trim().min(1).max(200),
	body_md: stringType().trim().min(1).max(2e4),
	is_default: booleanType().optional()
});
var listTemplates_createServerFn_handler = createServerRpc({
	id: "ea3b2e03510df15b26e1cf3326151895dab5993659fe85eafee4ccc35ca24618",
	name: "listTemplates",
	filename: "src/lib/templates.functions.ts"
}, (opts) => listTemplates.__executeServer(opts));
var listTemplates = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listTemplates_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("templates").select("*").order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return data ?? [];
});
var upsertTemplate_createServerFn_handler = createServerRpc({
	id: "728cc185ac25a77c01a0a81dabd12318868d0df2adfa268393b46093b26a4270",
	name: "upsertTemplate",
	filename: "src/lib/templates.functions.ts"
}, (opts) => upsertTemplate.__executeServer(opts));
var upsertTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => TInput.parse(d)).handler(upsertTemplate_createServerFn_handler, async ({ data, context }) => {
	const payload = {
		...data,
		owner_id: context.userId
	};
	if (data.is_default) await context.supabase.from("templates").update({ is_default: false }).eq("owner_id", context.userId);
	const { data: row, error } = data.id ? await context.supabase.from("templates").update(payload).eq("id", data.id).select().single() : await context.supabase.from("templates").insert(payload).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteTemplate_createServerFn_handler = createServerRpc({
	id: "9dbcd5e51b76ef2cd47258b171eadbb293a0ed7d927a66ae4fa172b2487460cd",
	name: "deleteTemplate",
	filename: "src/lib/templates.functions.ts"
}, (opts) => deleteTemplate.__executeServer(opts));
var deleteTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(deleteTemplate_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("templates").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
//#endregion
export { deleteTemplate_createServerFn_handler, listTemplates_createServerFn_handler, upsertTemplate_createServerFn_handler };
