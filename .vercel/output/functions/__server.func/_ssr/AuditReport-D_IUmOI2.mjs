import { o as __toESM } from "../_runtime.mjs";
import { a as Trigger2, b as require_react, i as Root2, n as Header, r as Item, t as Content2, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { _ as ExternalLink, m as Image, v as ChevronDown } from "../_libs/lucide-react.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BsaDRJ3F.mjs";
import { t as Card } from "./card-lAAdV4Oo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuditReport-D_IUmOI2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Accordion = Root2;
var AccordionItem = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
	ref,
	className: cn("border-b", className),
	...props
}));
AccordionItem.displayName = "AccordionItem";
var AccordionTrigger = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {
	className: "flex",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Trigger2, {
		ref,
		className: cn("flex flex-1 items-center justify-between py-4 text-sm font-medium cursor-pointer transition-all hover:underline text-left [&[data-state=open]>svg]:rotate-180", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" })]
	})
}));
AccordionTrigger.displayName = Trigger2.displayName;
var AccordionContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	className: "overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("pb-4 pt-0", className),
		children
	})
}));
AccordionContent.displayName = Content2.displayName;
function scoreColor(score) {
	if (score == null) return "text-muted-foreground";
	if (score >= 90) return "text-success";
	if (score >= 50) return "text-warning";
	return "text-destructive";
}
function scoreStroke(score) {
	if (score == null) return "stroke-muted";
	if (score >= 90) return "stroke-success";
	if (score >= 50) return "stroke-warning";
	return "stroke-destructive";
}
function ScoreGauge({ score, size = 140, label }) {
	const r = (size - 14) / 2;
	const c = 2 * Math.PI * r;
	const off = c - (score == null ? 0 : Math.max(0, Math.min(100, score))) / 100 * c;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative inline-flex items-center justify-center",
		style: {
			width: size,
			height: size
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			width: size,
			height: size,
			viewBox: `0 0 ${size} ${size}`,
			className: "-rotate-90 absolute inset-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: size / 2,
				cy: size / 2,
				r,
				className: "fill-none stroke-border",
				strokeWidth: 8
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: size / 2,
				cy: size / 2,
				r,
				className: `fill-none ${scoreStroke(score)} transition-[stroke-dashoffset] duration-700`,
				strokeWidth: 8,
				strokeLinecap: "round",
				strokeDasharray: c,
				strokeDashoffset: off
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `font-semibold ${scoreColor(score)}`,
				style: { fontSize: size * .28 },
				children: score ?? "—"
			}), label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5",
				children: label
			})]
		})]
	});
}
function ScoreCard({ label, score }) {
	if (score == null) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "p-4 flex flex-col items-center justify-center metric-ring",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreGauge, {
			score,
			size: 88
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs uppercase tracking-wider text-muted-foreground mt-1",
			children: label
		})]
	});
}
function fmtMs(v) {
	if (v == null) return "—";
	if (v < 1e3) return `${Math.round(v)} ms`;
	return `${(v / 1e3).toFixed(2)} s`;
}
function metricColor(value, thresholds, lowerIsBetter = true) {
	if (value == null) return "text-muted-foreground";
	const good = lowerIsBetter ? value <= thresholds.good : value >= thresholds.good;
	const needs = lowerIsBetter ? value <= thresholds.needs : value >= thresholds.needs;
	if (good) return "text-success";
	if (needs) return "text-warning";
	return "text-destructive";
}
function MetricCard({ label, value, color, sub }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border bg-card/70 p-4 shadow-premium-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] uppercase tracking-wider text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `text-2xl font-semibold mt-1 ${color}`,
				children: value
			}),
			sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] text-muted-foreground mt-0.5",
				children: sub
			})
		]
	});
}
function ScreenshotBox({ src }) {
	if (!src) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aspect-[9/16] rounded-2xl border border-dashed border-border flex flex-col items-center justify-center text-muted-foreground text-xs gap-2 p-4 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-6 h-6" }), "Screenshot unavailable. Re-run audit."]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-2xl border border-border overflow-hidden bg-slate-950/5 max-h-[420px] flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "Page screenshot",
			className: "max-h-[420px] w-auto"
		})
	});
}
function AuditReport({ audit, publicReportUrl, showStrategyToggle = true, isPublicView = false, rightActions }) {
	const [strategy, setStrategy] = (0, import_react.useState)("mobile");
	const raw = strategy === "mobile" ? audit.mobile_raw : audit.desktop_raw;
	const cats = raw?.categories ?? {
		performance: strategy === "mobile" ? audit.mobile_score : audit.desktop_score,
		accessibility: audit.accessibility_score,
		best_practices: audit.best_practices_score,
		seo: audit.seo_score
	};
	const metrics = raw?.metrics ?? {
		fcp_ms: audit.fcp_ms,
		lcp_ms: audit.lcp_ms,
		tbt_ms: audit.tbt_ms,
		cls: audit.cls,
		speed_index_ms: audit.speed_index_ms,
		tti_ms: audit.tti_ms
	};
	const screenshot = raw?.finalScreenshot ?? audit.final_screenshot;
	const opportunities = raw?.opportunities ?? audit.opportunities ?? [];
	const diagnostics = raw?.diagnostics ?? audit.diagnostics ?? [];
	const passed = raw?.passed ?? audit.passed_audits ?? [];
	const agentic = cats.agentic_browsing ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "p-5 shadow-premium-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs uppercase tracking-wider text-muted-foreground",
								children: "Analyzed URL"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: audit.normalized_url || audit.website_url,
								target: "_blank",
								rel: "noreferrer",
								className: "text-base font-medium text-primary truncate inline-flex items-center gap-1 hover:underline",
								children: [audit.normalized_url || audit.website_url, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground mt-1",
								children: audit.fetch_time ? `Audited ${new Date(audit.fetch_time).toLocaleString()}` : audit.created_at ? `Audited ${new Date(audit.created_at).toLocaleString()}` : ""
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							showStrategyToggle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex rounded-md border border-border bg-card overflow-hidden text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: `px-3 py-1.5 ${strategy === "mobile" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`,
									onClick: () => setStrategy("mobile"),
									children: "Mobile"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: `px-3 py-1.5 ${strategy === "desktop" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`,
									onClick: () => setStrategy("desktop"),
									children: "Desktop"
								})]
							}),
							publicReportUrl && !isPublicView && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => {
									navigator.clipboard.writeText(publicReportUrl);
								},
								children: "Copy public report"
							}),
							audit.pagespeed_verify_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: audit.pagespeed_verify_url,
									target: "_blank",
									rel: "noreferrer",
									children: ["Verify on Google PageSpeed ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3 ml-1" })]
								})
							}),
							rightActions
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreCard, {
						label: "Performance",
						score: cats.performance ?? null
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreCard, {
						label: "Accessibility",
						score: cats.accessibility ?? audit.accessibility_score
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreCard, {
						label: "Best Practices",
						score: cats.best_practices ?? audit.best_practices_score
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreCard, {
						label: "SEO",
						score: cats.seo ?? audit.seo_score
					}),
					agentic != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreCard, {
						label: "Agentic Browsing",
						score: agentic
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "p-6 flex flex-col items-center justify-center metric-ring",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreGauge, {
							score: cats.performance ?? null,
							size: 200
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-medium mt-1",
							children: [
								"Performance (",
								strategy,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 mt-3 text-[11px] text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-destructive" }), " 0–49 Poor"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-warning" }), " 50–89 Needs Work"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-success" }), " 90–100 Good"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "p-4 shadow-premium-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs uppercase tracking-wider text-muted-foreground",
							children: "Screenshot preview"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground",
							children: strategy
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenshotBox, { src: screenshot })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5 shadow-premium-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs uppercase tracking-wider text-muted-foreground mb-3",
					children: "Core Web Vitals & metrics"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							label: "First Contentful Paint",
							value: fmtMs(metrics.fcp_ms ?? null),
							color: metricColor(metrics.fcp_ms ?? null, {
								good: 1800,
								needs: 3e3
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							label: "Largest Contentful Paint",
							value: fmtMs(metrics.lcp_ms ?? null),
							color: metricColor(metrics.lcp_ms ?? null, {
								good: 2500,
								needs: 4e3
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							label: "Total Blocking Time",
							value: fmtMs(metrics.tbt_ms ?? null),
							color: metricColor(metrics.tbt_ms ?? null, {
								good: 200,
								needs: 600
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							label: "Cumulative Layout Shift",
							value: metrics.cls == null ? "—" : Number(metrics.cls).toFixed(3),
							color: metricColor(metrics.cls ?? null, {
								good: .1,
								needs: .25
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							label: "Speed Index",
							value: fmtMs(metrics.speed_index_ms ?? null),
							color: metricColor(metrics.speed_index_ms ?? null, {
								good: 3400,
								needs: 5800
							})
						}),
						metrics.tti_ms != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							label: "Time to Interactive",
							value: fmtMs(metrics.tti_ms),
							color: metricColor(metrics.tti_ms, {
								good: 3800,
								needs: 7300
							})
						})
					]
				})]
			}),
			audit.top_issues && audit.top_issues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs uppercase tracking-wider text-muted-foreground mb-3",
					children: "Top issues to fix"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border",
					children: audit.top_issues.map((i, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-3 flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `mt-0.5 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ${i.severity === "high" ? "bg-destructive/15 text-destructive" : i.severity === "medium" ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"}`,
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
			audit.recommendations && audit.recommendations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs uppercase tracking-wider text-muted-foreground mb-3",
					children: "Recommendations"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2 text-sm",
					children: audit.recommendations.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-primary",
							children: "→"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r })]
					}, i))
				})]
			}),
			opportunities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 pb-2 text-xs uppercase tracking-wider text-muted-foreground",
					children: [
						"Opportunities (",
						opportunities.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
					type: "multiple",
					className: "px-4 pb-2",
					children: opportunities.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
						value: o.id,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 flex-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-2 h-2 rounded-full ${o.score == null ? "bg-muted" : o.score >= .9 ? "bg-success" : o.score >= .5 ? "bg-warning" : "bg-destructive"}` }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate font-medium text-sm",
									children: o.title
								}),
								o.displayValue && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-xs text-muted-foreground",
									children: o.displayValue
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground prose-sm",
							children: o.description
						}) })]
					}, o.id))
				})]
			}),
			diagnostics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 pb-2 text-xs uppercase tracking-wider text-muted-foreground",
					children: [
						"Diagnostics (",
						diagnostics.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
					type: "multiple",
					className: "px-4 pb-2",
					children: diagnostics.slice(0, 20).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
						value: o.id,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 flex-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-2 h-2 rounded-full ${o.score == null ? "bg-muted" : o.score >= .9 ? "bg-success" : o.score >= .5 ? "bg-warning" : "bg-destructive"}` }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-sm",
									children: o.title
								}),
								o.displayValue && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-xs text-muted-foreground",
									children: o.displayValue
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: o.description
						}) })]
					}, o.id))
				})]
			}),
			passed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "p-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
					type: "single",
					collapsible: true,
					className: "px-4 py-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
						value: "passed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs uppercase tracking-wider text-muted-foreground",
							children: [
								"Passed audits (",
								passed.length,
								")"
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "text-sm divide-y divide-border",
							children: passed.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "py-2 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-success" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: p.title
								})]
							}, p.id))
						}) })]
					})
				})
			})
		]
	});
}
//#endregion
export { scoreColor as n, AuditReport as t };
