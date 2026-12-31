import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = cva("inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0", {
  variants: {
    variant: {
      primary: "brand-gradient text-white shadow-lg shadow-violet/20 enabled:hover:brightness-115 [a&]:hover:brightness-115",
      secondary: "border border-line bg-overlay/5 text-ink hover:bg-overlay/10",
      ghost: "text-soft hover:bg-overlay/8 hover:text-ink",
      danger: "bg-bad/15 text-bad hover:bg-bad/25",
    },
    size: { sm: "h-9 px-3", md: "h-11 px-5", lg: "h-12 px-7 text-base", icon: "size-9" },
  },
  defaultVariants: { variant: "secondary", size: "md" },
});

type Props = React.ComponentProps<"button"> & VariantProps<typeof variants> & { asChild?: boolean; loading?: boolean };

export function Button({ className, variant, size, asChild, loading, children, disabled, ...props }: Props) {
  const classes = cn(variants({ variant, size }), className);
  if (asChild) return <Slot className={classes} {...props}>{children}</Slot>;
  return (
    <button type="button" className={classes} disabled={disabled || loading} {...props}>
      {loading && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
