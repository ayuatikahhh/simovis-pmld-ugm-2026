import Image from "next/image";

/** Sisi kanan halaman login: nama brand, tagline, dan ilustrasi APD (sesuai Figma). */
export function BrandHero() {
  return (
    <div className="relative h-full overflow-hidden">
      <div className="absolute top-[18.2%] left-[10.3%] w-[78%]">
        <div className="flex items-end text-[clamp(36px,3.77vw,57px)]">
          <span className="flex h-[1.455em] w-[1.333em] shrink-0 items-center justify-center" aria-hidden>
            <Image
              src="/brand/logo-mark.svg"
              alt=""
              width={67.432}
              height={49.355}
              unoptimized
              priority
              className="max-w-none w-[1.183em] -rotate-[60.8deg]"
            />
          </span>
          <span className="text-[1em] leading-[1.123] font-medium tracking-[-0.25px] text-primary">Simovis</span>
        </div>
        <p className="mt-[9px] max-w-[590px] text-[clamp(15px,1.32vw,20px)] leading-[1.4] tracking-[0.5px] text-ink-2">
          Verifikasi kepatuhan alat pelindung diri secara otomatis dan objektif di setiap lini operasional.
        </p>
      </div>

      <Image
        src="/images/login-art.png"
        alt="Perlengkapan APD: helm, kacamata pelindung, sarung tangan, dan penutup telinga di atas kubus ungu"
        width={1484}
        height={1206}
        unoptimized
        priority
        className="absolute bottom-0 left-[4%] h-auto w-[98%] max-w-none mix-blend-darken"
      />
    </div>
  );
}
