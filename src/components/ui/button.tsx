import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "commerce" | "ghost" | "outline";
};

const variants = {
  primary: "bg-discipline text-primary-foreground hover:bg-interactive",
  commerce: "bg-commerce text-commerce-foreground hover:bg-commerce/85",
  ghost: "bg-transparent text-foreground hover:text-interactive",
  outline: "border border-interactive text-interactive hover:bg-interactive hover:text-background",
};

export function Button({ className, variant = "primary", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-semibold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive disabled:cursor-not-allowed disabled:opacity-40",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}