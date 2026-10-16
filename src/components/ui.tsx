import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const buttonStyles = cva(
  "press inline-flex items-center justify-center gap-2 font-medium disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine/40",
  {
    variants: {
      variant: {
        primary: "bg-pine text-paper hover:bg-ink",
        secondary: "border border-line bg-card text-ink hover:bg-paper",
        ghost: "text-ink hover:bg-line/70",
        quiet: "text-muted hover:text-ink",
      },
      size: {
        sm: "h-9 rounded-sm px-3 text-sm",
        md: "h-11 rounded-md px-4 text-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>) {
  return <button type={type} className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}

const field =
  "h-11 w-full rounded-md border border-line bg-card px-3 text-sm text-ink placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine/40";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(field, props.className)} {...props} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(field, "h-auto min-h-24 py-2 leading-normal", props.className)}
      {...props}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(field, props.className)} {...props} />;
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-ink">
      {children}
    </label>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-xl border border-line bg-card p-4", className)}>{children}</section>;
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-line bg-pine-soft px-3 py-2 text-sm text-ink">
      {children}
    </p>
  );
}
