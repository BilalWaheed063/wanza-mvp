import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, o as stringType, r as enumType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/proposals.functions-BmgUXKfH.js
var generateProposal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	leadId: stringType().uuid(),
	auditId: stringType().uuid().optional(),
	templateId: stringType().uuid().optional(),
	tone: enumType([
		"friendly",
		"direct",
		"consultative"
	]).optional()
}).parse(d)).handler(createSsrRpc("90cab02f3b0a3882d88ec8ea93df58c71e7ccb1bafad3e8d23ac161285842783"));
/**
* Regenerate ONLY the 8 subject options for an existing proposal and re-select the best.
* The proposal body stays unchanged.
*/
var regenerateProposalSubjects = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("25f6e2249343928dea770074bce3921baaa36e1c96965b536a3645ee31bfce54"));
var updateProposal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	subject: stringType().trim().min(1).max(200).optional(),
	body_md: stringType().trim().min(1).max(2e4).optional()
}).parse(d)).handler(createSsrRpc("a790b993cc7a2c451138e6b4fb0937792d13310146fee5a8c36c80a8168ac51b"));
var approveProposal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	scheduledFor: stringType().datetime().nullable().optional()
}).parse(d)).handler(createSsrRpc("15b34728fdbc66186e468764c75cc12b58cf682a4ba447b574d6016178e0044a"));
var sendProposalNow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("fad00dedd2546a64d28b2f3e564ae715c9d365375a713a15d0f041ed72ccfa5a"));
/**
* Bulk send proposals for a list of lead IDs.
* For each lead: ensures a draft proposal exists (generating one if needed),
* then approves+sends it and schedules follow-ups. Errors per-lead are captured.
*/
var bulkSendProposals = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ leadIds: arrayType(stringType().uuid()).min(1).max(50) }).parse(d)).handler(createSsrRpc("7ab4045a24980ee26f5859a043b5184c9acd5d87bbab6e984567ce190c3749ea"));
//#endregion
export { sendProposalNow as a, regenerateProposalSubjects as i, bulkSendProposals as n, updateProposal as o, generateProposal as r, approveProposal as t };
