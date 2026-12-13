import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/**
 * Nightglass pill button. Primary is ink on canvas (white on black in dark mode); secondary is glass.
 * Press settles to 0.97 in 120ms; hover only changes colour.
 */
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill border border-transparent font-semibold tracking-[-0.02em] whitespace-nowrap outline-none select-none transition-[transform,background-color,color,border-color,opacity] duration-[120ms,200ms,200ms,200ms,200ms] ease-out-strong focus-visible:ring-3 focus-visible:ring-azure/50 active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ink text-canvas hover:bg-ink/88",
        secondary: "glass text-ink hover:bg-glass-2",
        outline: "border-edge bg-transparent text-ink hover:bg-glass-1",
        ghost: "text-ink-2 hover:bg-glass-1 hover:text-ink",
        destructive: "bg-critical/15 text-critical hover:bg-critical/25",
        link: "text-azure underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-5 text-sm",
        xs: "h-7 gap-1 px-3 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3.5 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-6 text-[15px]",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

/** A diagonal sheen that sweeps across a primary button once on hover. */
function Shine() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(60deg,transparent_35%,rgb(120_210_255/0.6)_50%,transparent_65%)] group-hover/button:animate-shine"
    />
  )
}

export { Button, buttonVariants, Shine }
