import { o as __toESM } from "../_runtime.mjs";
import { b as require_react, h as Slot, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/button-BsaDRJ3F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/15 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:translate-y-px", {
	variants: {
		variant: {
			default: "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow hover:brightness-105",
			premium: "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow hover:brightness-110 hover:-translate-y-0.5",
			destructive: "bg-destructive text-destructive-foreground shadow-premium-sm hover:bg-destructive/90",
			outline: "border border-border bg-card/90 text-foreground shadow-premium-sm hover:bg-accent hover:border-primary/25 hover:text-primary",
			secondary: "border border-border bg-secondary text-secondary-foreground shadow-premium-sm hover:bg-secondary/70",
			ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
			link: "text-primary underline-offset-4 hover:underline rounded-none shadow-none"
		},
		size: {
			default: "h-10 px-4 py-2",
			sm: "h-8 rounded-lg px-3 text-xs",
			lg: "h-12 rounded-2xl px-6 text-[15px]",
			icon: "h-9 w-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
//#endregion
export { Button as t };
