import Link from "next/link";
import clsx from "clsx";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Button — mengikuti Design System Figma (halaman Design System › Buttons).
 * Hierarki : primary · secondary · destructive · outline · borderless
 * Ukuran   : xs 28 · sm 32 · md 44 · lg 52 · xl 64
 * State    : default · hover · pressed (active) · focused (focus-visible) · disabled
 *
 * Catatan: ring fokus secondary (#FBFAFB) & destructive (#FFF9F8) di Figma nyaris tak terlihat,
 * jadi dipakai ring brand #56008429 / #DD000029 agar fokus keyboard jelas (aksesibilitas).
 */
export type ButtonVariant = "primary" | "secondary" | "destructive" | "outline" | "borderless";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

const variants: Record<ButtonVariant, string> = {
  primary: clsx(
    "bg-primary text-on-primary",
    "hover:bg-btn-primary-hover active:bg-btn-primary-pressed",
    "focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
    "disabled:bg-btn-primary-disabled disabled:text-on-primary",
  ),
  secondary: clsx(
    "bg-secondary text-on-secondary",
    "hover:bg-btn-secondary-hover active:bg-btn-secondary-pressed",
    "focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
    "disabled:bg-btn-secondary-disabled disabled:text-ink-3",
  ),
  destructive: clsx(
    "bg-danger-container text-danger",
    "hover:bg-btn-destructive-hover active:bg-btn-destructive-pressed",
    "focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#dd000029]",
    "disabled:bg-btn-destructive-disabled disabled:text-btn-destructive-on-disabled",
  ),
  outline: clsx(
    "border-[1.33px] border-primary bg-transparent text-primary",
    "hover:bg-btn-outline-hover active:bg-btn-outline-pressed",
    "focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
    "disabled:border-btn-outline-pressed disabled:bg-transparent disabled:text-btn-primary-disabled",
  ),
  borderless: clsx(
    "bg-transparent text-primary",
    "hover:bg-btn-ghost-hover active:bg-btn-ghost-pressed",
    "focus-visible:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
    "disabled:bg-transparent disabled:text-btn-primary-disabled",
  ),
};

const sizes: Record<ButtonSize, string> = {
  xs: "h-7 gap-1 text-[11px] leading-[14px] font-medium tracking-[0.5px] [&>svg]:size-3.5",
  sm: "h-8 gap-2 text-[13px] leading-4 font-medium tracking-[0.1px] [&>svg]:size-4",
  md: "h-11 gap-2 text-sm leading-5 font-medium tracking-[0.1px] [&>svg]:size-5",
  lg: "h-[52px] gap-3 text-2xl leading-8 font-normal [&>svg]:size-5",
  xl: "h-16 gap-3 text-[28px] leading-9 font-normal [&>svg]:size-6",
};

const paddings: Record<ButtonSize, string> = {
  xs: "px-3.5",
  sm: "px-5",
  md: "px-6",
  lg: "px-8",
  xl: "px-10",
};

/** Tombol hanya-ikon (mis. tombol hapus di kartu kamera: 27×28). */
const iconOnlySizes: Record<ButtonSize, string> = {
  xs: "w-[27px] px-0",
  sm: "w-8 px-0",
  md: "w-11 px-0",
  lg: "w-[52px] px-0",
  xl: "w-16 px-0",
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
  /** Hanya ikon (wajib beri aria-label) */
  iconOnly?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined };
type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth,
  iconOnly,
  className,
}: Pick<CommonProps, "variant" | "size" | "fullWidth" | "iconOnly" | "className">) {
  return clsx(
    "inline-flex shrink-0 items-center justify-center rounded-md whitespace-nowrap select-none outline-none",
    "transition-[background-color,box-shadow,color,border-color,transform] duration-200 ease-out-soft",
    "active:scale-[0.98] disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    iconOnly ? iconOnlySizes[size] : paddings[size],
    fullWidth && "w-full",
    className,
  );
}

export function Button(props: ButtonProps) {
  const { variant, size, icon, iconRight, iconOnly, fullWidth, className, children, ...rest } = props;
  const classes = buttonClasses({ variant, size, fullWidth, iconOnly, className });
  const content = (
    <>
      {icon}
      {children}
      {iconRight}
    </>
  );

  if (props.href !== undefined) {
    const { href, ...anchorRest } = rest as Omit<ButtonAsLink, keyof CommonProps>;
    return (
      <Link href={href} className={classes} {...anchorRest}>
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonRest } = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type={type} className={classes} {...buttonRest}>
      {content}
    </button>
  );
}
