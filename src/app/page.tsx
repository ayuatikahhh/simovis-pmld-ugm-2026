"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader } from "@/components/layout/Loader";
import { useAuth } from "@/lib/auth";

/** Pintu masuk: arahkan ke dashboard bila sudah login, selain itu ke halaman login. */
export default function Home() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "authenticated") router.replace("/monitoring/");
    if (status === "anonymous") router.replace("/login/");
  }, [status, router]);

  return <Loader />;
}
