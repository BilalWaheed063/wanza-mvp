import { o as __toESM } from "../_runtime.mjs";
import { v as useParams } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/unsubscribe._token-BKaPFM0W.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function UnsubPage() {
	const { token } = useParams({ from: "/unsubscribe/$token" });
	const [state, setState] = (0, import_react.useState)("loading");
	(0, import_react.useEffect)(() => {
		fetch(`/api/public/unsubscribe/${token}`, { method: "POST" }).then((r) => setState(r.ok ? "ok" : "error")).catch(() => setState("error"));
	}, [token]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen flex items-center justify-center bg-background text-foreground px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center max-w-md",
			children: [
				state === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Processing…" }),
				state === "ok" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: "You're unsubscribed"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: "You won't receive any more emails from this sender."
				})] }),
				state === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: "Could not unsubscribe"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: "The link is invalid or already expired."
				})] })
			]
		})
	});
}
//#endregion
export { UnsubPage as component };
