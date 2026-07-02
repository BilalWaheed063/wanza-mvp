import { o as __toESM } from "../_runtime.mjs";
import { g as Link, v as useParams } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, o as stringType } from "../_libs/zod.mjs";
import { t as analyzeWebsite } from "./audits.functions-DmFge4i8.mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as PageHeader } from "./app-shell-D_W_A8rJ.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as sendProposalNow, i as regenerateProposalSubjects, o as updateProposal, r as generateProposal, t as approveProposal } from "./proposals.functions-BmgUXKfH.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CdCei0Qj.mjs";
import { t as Input } from "./input-DpD-hFos.mjs";
import { t as Textarea } from "./textarea-TN9TdVg2.mjs";
import { i as getLead, o as upsertLead, r as deleteLead } from "./leads.functions-B4XXmGMU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads._id-Dhgv8bmG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var scheduleFollowUps = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ proposalId: stringType().uuid() }).parse(d)).handler(createSsrRpc("35213ad3c2508bd0a8947dbb9e2b2051e2320d195809cff15af1ef1d8a431c70"));
function normalizedScore(value) {
	if (value == null || value === "") return null;
	const n = Number(value);
	if (Number.isNaN(n)) return null;
	return Math.max(0, Math.min(100, Math.round(n)));
}
function getAuditCategoryValue(audit, key, stored) {
	const mobileCats = audit?.mobile_raw?.categories ?? {};
	const desktopCats = audit?.desktop_raw?.categories ?? {};
	return normalizedScore(stored ?? mobileCats[key] ?? desktopCats[key]);
}
function getAuditCategoryCards(audit) {
	return [
		{
			label: "Performance",
			value: normalizedScore(audit?.performance_score ?? audit?.mobile_score ?? audit?.mobile_raw?.categories?.performance ?? audit?.desktop_score ?? audit?.desktop_raw?.categories?.performance)
		},
		{
			label: "Accessibility",
			value: getAuditCategoryValue(audit, "accessibility", audit?.accessibility_score)
		},
		{
			label: "Best Practices",
			value: getAuditCategoryValue(audit, "best_practices", audit?.best_practices_score)
		},
		{
			label: "SEO",
			value: getAuditCategoryValue(audit, "seo", audit?.seo_score)
		}
	];
}
function getAuditDisplayScore(audit) {
	if (!audit) return null;
	const weights = {
		Performance: .45,
		Accessibility: .15,
		"Best Practices": .15,
		SEO: .25
	};
	let total = 0;
	let usedWeight = 0;
	for (const item of getAuditCategoryCards(audit)) {
		if (item.value == null) continue;
		const weight = weights[item.label] ?? 0;
		total += item.value * weight;
		usedWeight += weight;
	}
	if (!usedWeight) return normalizedScore(audit.score);
	return normalizedScore(total / usedWeight);
}
function LeadDetail() {
	const { id } = useParams({ from: "/_authenticated/leads/$id" });
	const get = useServerFn(getLead);
	const audit = useServerFn(analyzeWebsite);
	const genProp = useServerFn(generateProposal);
	const updateProp = useServerFn(updateProposal);
	const approve = useServerFn(approveProposal);
	const sendNow = useServerFn(sendProposalNow);
	const regenSubjects = useServerFn(regenerateProposalSubjects);
	const sched = useServerFn(scheduleFollowUps);
	const del = useServerFn(deleteLead);
	const upd = useServerFn(upsertLead);
	const qc = useQueryClient();
	const { data, isLoading } = useQuery({
		queryKey: ["lead", id],
		queryFn: () => get({ data: { id } })
	});
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)({
		subject: "",
		body_md: ""
	});
	if (isLoading || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "page-shell text-muted-foreground",
		children: "Loading…"
	});
	const { lead, audits, proposals, events } = data;
	const latestAudit = audits[0];
	const latestAuditScore = getAuditDisplayScore(latestAudit);
	const overviewScore = latestAuditScore ?? normalizedScore(lead.score);
	const auditStatus = lead.audit_status;
	const auditPill = (() => {
		if (!auditStatus || auditStatus === "none") return null;
		const x = {
			pending: {
				label: "Audit pending",
				cls: "bg-warning/15 text-warning"
			},
			running: {
				label: "Audit running…",
				cls: "bg-primary/15 text-primary animate-pulse"
			},
			completed: {
				label: "Audit completed",
				cls: "bg-success/15 text-success"
			},
			failed: {
				label: "Audit failed",
				cls: "bg-destructive/15 text-destructive"
			}
		}[auditStatus] ?? {
			label: auditStatus,
			cls: "bg-muted text-muted-foreground"
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `text-[11px] font-mono uppercase px-2 py-0.5 rounded ${x.cls}`,
			children: x.label
		});
	})();
	async function run(name, fn) {
		setBusy(name);
		try {
			await fn();
			qc.invalidateQueries({ queryKey: ["lead", id] });
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: lead.name || lead.email,
		description: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-2 flex-wrap",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: lead.company ? `${lead.company} · ${lead.website ?? ""}` : lead.website ?? lead.email }), auditPill]
		}),
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/leads",
					children: "← All leads"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "destructive",
				size: "sm",
				onClick: async () => {
					if (!confirm("Delete this lead and all its data?")) return;
					await del({ data: { id } });
					toast.success("Deleted");
					window.location.href = "/leads";
				},
				children: "Delete"
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "page-shell",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "overview",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "overview",
						children: "Overview"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "audit",
						children: [
							"Audit",
							" ",
							latestAuditScore != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-1 text-xs font-mono",
								children: [
									"(",
									latestAuditScore,
									")"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "proposals",
						children: [
							"Proposals (",
							proposals.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "emails",
						children: [
							"Emails (",
							events.length,
							")"
						]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "overview",
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "p-5 grid grid-cols-1 gap-4 text-sm md:grid-cols-2 shadow-premium-md",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Status",
									value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono uppercase text-xs",
										children: lead.status
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Score",
									value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono",
										children: overviewScore ?? "—"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Email",
									value: lead.email
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Phone",
									value: lead.phone || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Website",
									value: lead.website ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: lead.website,
										target: "_blank",
										rel: "noreferrer",
										className: "text-primary underline",
										children: lead.website
									}) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Last contacted",
									value: lead.last_contacted_at ? new Date(lead.last_contacted_at).toLocaleString() : "Never"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "p-5 shadow-premium-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs uppercase tracking-wider text-muted-foreground mb-2",
								children: "Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesEditor, {
								lead,
								onSave: async (notes) => {
									await upd({ data: {
										id: lead.id,
										email: lead.email,
										notes
									} });
									qc.invalidateQueries({ queryKey: ["lead", id] });
									toast.success("Saved");
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => run("audit", () => audit({ data: { leadId: id } })),
								disabled: busy === "audit" || !lead.website,
								children: busy === "audit" ? "Auditing…" : latestAudit ? "Re-run audit" : "Run audit"
							}), latestAudit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => run("prop", () => genProp({ data: { leadId: id } })),
								disabled: busy === "prop",
								children: busy === "prop" ? "Generating…" : "Generate proposal"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "audit",
					children: !latestAudit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "p-10 text-center text-muted-foreground",
						children: [
							"No audit yet.",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => run("audit", () => audit({ data: { leadId: id } })),
									disabled: !lead.website || busy === "audit",
									children: busy === "audit" ? "Auditing…" : "Run audit now"
								})
							}),
							!lead.website && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs",
								children: "Add a website URL to this lead first."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditTabSummary, {
							audit: latestAudit,
							onRerun: () => run("audit", () => audit({ data: { leadId: id } })),
							busy: busy === "audit",
							onGenProp: () => run("prop", () => genProp({ data: { leadId: id } })),
							busyProp: busy === "prop"
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "proposals",
					className: "space-y-4",
					children: [proposals.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "p-10 text-center text-muted-foreground",
						children: "No proposals yet — run an audit, then generate one."
					}), proposals.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "p-5 shadow-premium-md",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-medium",
									children: editing === p.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: draft.subject,
										onChange: (e) => setDraft({
											...draft,
											subject: e.target.value
										})
									}) : p.subject
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-xs font-mono uppercase px-2 py-0.5 rounded ${p.status === "sent" ? "bg-primary/20 text-primary" : p.status === "failed" ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"}`,
									children: [p.status, p.is_follow_up ? ` · F${p.follow_up_step}` : ""]
								})]
							}),
							editing === p.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								className: "min-h-[220px] font-mono text-sm",
								value: draft.body_md,
								onChange: (e) => setDraft({
									...draft,
									body_md: e.target.value
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm whitespace-pre-wrap text-muted-foreground rounded-2xl border border-border bg-muted/25 p-4 leading-relaxed",
								children: p.body_md
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 mt-3 flex-wrap",
								children: [
									p.status === "draft" && editing !== p.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											setEditing(p.id);
											setDraft({
												subject: p.subject,
												body_md: p.body_md
											});
										},
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: () => run("approve" + p.id, async () => {
											await approve({ data: { id: p.id } });
											await sendNow({ data: { id: p.id } });
											await sched({ data: { proposalId: p.id } });
											toast.success("Sent + follow-ups scheduled");
										}),
										disabled: busy === "approve" + p.id,
										children: "Approve & send now"
									})] }),
									p.status === "failed" && editing !== p.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											setEditing(p.id);
											setDraft({
												subject: p.subject,
												body_md: p.body_md
											});
										},
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: () => run("resend" + p.id, async () => {
											await sendNow({ data: { id: p.id } });
											toast.success("Email resent");
										}),
										disabled: busy === "resend" + p.id,
										children: busy === "resend" + p.id ? "Resending…" : "Resend email"
									})] }),
									editing === p.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: () => run("save" + p.id, async () => {
											await updateProp({ data: {
												id: p.id,
												...draft
											} });
											setEditing(null);
											toast.success("Updated");
										}),
										children: "Save"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setEditing(null),
										children: "Cancel"
									})] }),
									p.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-destructive ml-2",
										children: p.error
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProposalExtras, {
								proposal: p,
								onRegenSubjects: () => run("subs" + p.id, async () => {
									await regenSubjects({ data: { id: p.id } });
									toast.success("Subject options refreshed");
								}),
								busy: busy === "subs" + p.id
							})
						]
					}, p.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "emails",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "divide-y divide-border shadow-premium-md",
						children: [events.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-10 text-center text-muted-foreground",
							children: "No events yet."
						}), events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 py-2 flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono uppercase text-xs",
								children: e.type
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground text-xs",
								children: new Date(e.occurred_at).toLocaleString()
							})]
						}, e.id))]
					})
				})
			]
		})
	})] });
}
function Field({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-xs uppercase tracking-wider text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-1",
		children: value
	})] });
}
function ProposalExtras({ proposal, onRegenSubjects, busy }) {
	const opts = proposal.subject_options ?? [];
	const score = proposal.quality_score;
	const selected = proposal.selected_subject || proposal.subject;
	const reason = proposal.subject_score_reason;
	if (!opts.length && score == null) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 border-t border-border pt-3 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3 text-xs",
			children: [
				score != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `font-mono px-2 py-0.5 rounded ${score >= 85 ? "bg-success/15 text-success" : score >= 70 ? "bg-warning/15 text-warning" : "bg-destructive/15 text-destructive"}`,
					children: [
						"Quality ",
						score,
						"/100"
					]
				}),
				reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted-foreground",
					children: ["Subject pick: ", reason]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: onRegenSubjects,
					disabled: busy,
					children: busy ? "Refreshing…" : "Regenerate subjects"
				})
			]
		}), opts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
				className: "cursor-pointer text-muted-foreground",
				children: [opts.length, " subject options"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 space-y-1",
				children: opts.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `px-2 py-1 rounded ${o.text === selected ? "bg-primary/10" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[10px] uppercase text-muted-foreground mr-2",
							children: o.category
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: o.text }),
						o.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-muted-foreground pl-1",
							children: ["— ", o.reason]
						})
					]
				}, i))
			})]
		})]
	});
}
function NotesEditor({ lead, onSave }) {
	const [v, setV] = (0, import_react.useState)(lead.notes ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
		value: v,
		onChange: (e) => setV(e.target.value),
		className: "min-h-[100px]"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		size: "sm",
		className: "mt-2",
		onClick: () => onSave(v),
		children: "Save notes"
	})] });
}
function AuditTabSummary({ audit, onRerun, busy, onGenProp, busyProp }) {
	const cats = getAuditCategoryCards(audit);
	const displayScore = getAuditDisplayScore(audit);
	const publicUrl = audit.public_report_slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/public-report/${audit.public_report_slug}` : null;
	const verifyUrl = audit.pagespeed_verify_url;
	const topIssues = audit.top_issues ?? audit.issues ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "p-5 shadow-premium-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs uppercase tracking-wider text-muted-foreground",
						children: "Audit score"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-4xl font-mono mt-1",
						children: [displayScore ?? "—", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-base text-muted-foreground",
							children: "/100"
						})]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/audits/$id",
									params: { id: audit.id },
									children: "View full report"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: onRerun,
								disabled: busy,
								children: busy ? "Re-running…" : "Re-run audit"
							}),
							publicUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									navigator.clipboard.writeText(publicUrl);
									toast.success("Public link copied");
								},
								children: "Copy public report"
							}),
							verifyUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: verifyUrl,
									target: "_blank",
									rel: "noreferrer",
									children: "Verify on Google PageSpeed"
								})
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-3",
					children: cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border bg-card/70 p-3 text-center shadow-premium-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `text-2xl font-semibold ${c.value == null ? "text-muted-foreground" : c.value >= 90 ? "text-success" : c.value >= 50 ? "text-warning" : "text-destructive"}`,
							children: c.value ?? "—"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] uppercase tracking-wider text-muted-foreground mt-1",
							children: c.label
						})]
					}, c.label))
				}),
				audit.final_screenshot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 rounded-2xl overflow-hidden border border-border max-h-72 flex items-center justify-center bg-slate-950/5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: audit.final_screenshot,
						alt: "Screenshot",
						className: "max-h-72 w-auto"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-3",
					children: audit.summary
				})
			]
		}),
		topIssues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "shadow-premium-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 border-b border-border text-xs uppercase tracking-wider text-muted-foreground",
				children: [
					"Top issues (",
					topIssues.length,
					")"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-border",
				children: topIssues.slice(0, 5).map((i, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `mt-1 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ${i.severity === "high" ? "bg-destructive/15 text-destructive" : i.severity === "medium" ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"}`,
						children: i.severity
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-medium",
						children: i.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground",
						children: i.detail
					})] })]
				}, `${i.id}_${idx}`))
			})]
		}),
		audit.recommendations?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "p-5 shadow-premium-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs uppercase tracking-wider text-muted-foreground mb-2",
				children: "Recommendations"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1 text-sm",
				children: audit.recommendations.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-primary",
						children: "→"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r })]
				}, i))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: onGenProp,
			disabled: busyProp,
			children: busyProp ? "Generating…" : "Generate proposal from this audit"
		})
	] });
}
//#endregion
export { LeadDetail as component };
