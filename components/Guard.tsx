'use client';
import { useEffect, useState } from "react";
import { onAuthChanged } from "@/app/utils/auth";
import { useRouter } from "next/navigation";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthChanged((user) => {
      if (!user) router.push("/");
      else setLoading(false);
    });

    return () => unsub();
  }, [router]);

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return <>{children}</>;
}
