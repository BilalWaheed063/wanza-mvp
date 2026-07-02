import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, o as stringType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads.functions-B4XXmGMU.js
var LeadInput = objectType({
	id: stringType().uuid().optional(),
	name: stringType().trim().max(120).optional().nullable(),
	email: stringType().trim().email().max(255),
	phone: stringType().trim().max(40).optional().nullable(),
	company: stringType().trim().max(160).optional().nullable(),
	website: stringType().trim().max(500).optional().nullable(),
	notes: stringType().trim().max(4e3).optional().nullable()
});
var listLeads = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("77acd1c20769f0aaa93fdea78adabaa9f8b27285e13363740e4c85703e8554bc"));
var getLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("9ba435182af651646a6e2c0c517332c38983db18d8dcda7e337e568b2e110db4"));
var upsertLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => LeadInput.parse(d)).handler(createSsrRpc("fa19cced666a11f79adfb2ffc17297cd48327e97e14007d1ede2f636fe2a6abd"));
var deleteLead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("a2d83a89925a8e6fc39241e2456466dcf5d6d586aa004c0da5480d8504e9bcbb"));
var bulkDeleteLeads = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ ids: arrayType(stringType().uuid()).min(1) }).parse(d)).handler(createSsrRpc("cbb0c0c93bb8dc85402309c16bd67dc6ba3a3af79d1efa54a0c94d510272408d"));
var bulkImportLeads = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ leads: arrayType(LeadInput.omit({ id: true })).min(1).max(2e3) }).parse(d)).handler(createSsrRpc("12f216bc5c1b702aaccd11004c7ef1cff372f0156c3a03432f12d64903838349"));
//#endregion
export { listLeads as a, getLead as i, bulkImportLeads as n, upsertLead as o, deleteLead as r, bulkDeleteLeads as t };
