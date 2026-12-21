"use client";

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import Link from "next/link";

type HeroButtonVariant = "primary" | "secondary";

type HeroButtonAsButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: undefined;
  variant?: HeroButtonVariant;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

type HeroButtonAsLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> & {
  href: string;
  variant?: HeroButtonVariant;
  children: ReactNode;
  ref?: Ref<HTMLAnchorElement>;
};

type HeroButtonProps = HeroButtonAsButtonProps | HeroButtonAsLinkProps;

const BASE_CLASS =
  "inline-flex min-h-11 min-w-11 cursor-pointer touch-manipulation items-center justify-center font-tight transition-[opacity,transform] duration-200 ease [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161513] active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90";

const VARIANT_CLASS: Record<HeroButtonVariant, string> = {
  primary:
    "relative min-h-11 overflow-clip rounded-lg border border-solid border-white/20 bg-[#161513] px-5 text-[14px] font-medium tracking-[-0.28px] text-[#F4F3EF] shadow-[0px_2px_6px_0px_rgba(0,0,0,0.22)] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:shadow-[inset_0px_4px_4px_0px_rgba(255,255,255,0.25)] md:h-[55px] md:rounded-[11px] md:px-[27px] md:text-[18px] md:tracking-[-0.36px] xl:h-11 xl:rounded-lg xl:px-5 xl:text-[14px] xl:tracking-[-0.28px]",
  secondary:
    "min-h-11 rounded-lg border border-solid border-[#C8C4BA] bg-transparent px-4 py-2.5 text-[14px] font-medium tracking-[-0.28px] text-[#161513] transition-[border-color,opacity,transform] duration-200 ease md:h-[55px] md:rounded-[11px] md:px-[22px] md:py-0 md:text-[18px] md:tracking-[-0.36px] xl:h-11 xl:rounded-lg xl:px-4 xl:py-2.5 xl:text-[14px] xl:tracking-[-0.28px] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#161513] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100",
};

export const HeroButton = (props: HeroButtonProps) => {
  if (typeof props.href === "string") {
    const {
      href,
      variant = "primary",
      children,
      className = "",
      ref,
      ...linkProps
    } = props;
    return (
      <Link
        ref={ref}
        href={href}
        className={`${BASE_CLASS} ${VARIANT_CLASS[variant]} ${className}`}
        {...linkProps}
      >
        {children}
      </Link>
    );
  }

  const {
    variant = "primary",
    children,
    className = "",
    type = "button",
    ref,
    ...buttonProps
  } = props;

  return (
    <button
      ref={ref}
      type={type}
      className={`${BASE_CLASS} ${VARIANT_CLASS[variant]} ${className}`}
      {...buttonProps}
    >
      {children}
    </button>
  );
};
