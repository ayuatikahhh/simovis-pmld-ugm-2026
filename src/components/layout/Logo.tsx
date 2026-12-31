import clsx from "clsx";
import Image from "next/image";

/** Logo Simovis: tanda helm (diputar -60.8°) + teks Poppins SemiBold Italic 32px. */
export function Logo({ className, tone = "brand" }: { className?: string; tone?: "brand" | "muted" }) {
  return (
    <span className={clsx("inline-flex items-end", className)} aria-label="Simovis" role="img">
      <span className="flex h-[44.28px] w-[40.565px] shrink-0 items-center justify-center pb-[5px]" aria-hidden>
        <Image
          src="/brand/logo-mark.svg"
          alt=""
          width={36}
          height={26.349}
          unoptimized
          className="max-w-none -rotate-[60.8deg]"
        />
      </span>
      <span
        aria-hidden
        className={clsx(
          "text-[32px] leading-10 font-semibold tracking-normal italic",
          tone === "brand" ? "text-primary" : "text-[#e2dae7]",
        )}
      >
        Simovis
      </span>
    </span>
  );
}
