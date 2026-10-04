import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "bg-discipline text-primary-foreground hover:bg-interactive",
        primary: "bg-discipline text-primary-foreground hover:bg-interactive",
        commerce: "bg-commerce text-commerce-foreground hover:bg-commerce/85",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "bg-transparent text-foreground hover:text-interactive",
        outline: "border border-interactive text-interactive hover:bg-interactive hover:text-background",
        link: "text-interactive underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-4",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} type={type} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
});
Button.displayName = "Button";