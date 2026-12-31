export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-xs bg-danger px-1.5 py-0.5 text-[11px] leading-[14px] font-medium tracking-[0.5px] text-white">
      <span aria-hidden className="size-[5px] animate-live rounded-full bg-white" />
      Live
    </span>
  );
}
