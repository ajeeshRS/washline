import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm border border-transparent font-medium tracking-[-0.02em] whitespace-nowrap outline-none select-none transition-[transform,background-color,color,border-color,opacity] duration-[120ms,200ms,200ms,200ms,200ms] ease-out-strong focus-visible:ring-3 focus-visible:ring-azure/50 active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ink text-canvas hover:bg-ink/88",
        secondary: "bg-glass-1 text-ink hover:bg-glass-2",
        outline: "border-edge bg-transparent text-ink hover:bg-glass-1",
        ghost: "text-ink-2 hover:bg-glass-1 hover:text-ink",
        destructive: "bg-critical/15 text-critical hover:bg-critical/25",
        link: "text-azure underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-3.5 text-[13px]",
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

export { Button, buttonVariants }
