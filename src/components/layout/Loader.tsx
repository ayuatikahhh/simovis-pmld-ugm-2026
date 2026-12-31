import { Logo } from "./Logo";

/** Layar tunggu singkat saat status login ditentukan. */
export function Loader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface-container-low" role="status" aria-label="Memuat">
      <Logo className="animate-live" />
    </div>
  );
}
