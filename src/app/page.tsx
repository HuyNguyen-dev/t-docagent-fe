"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoadingContent from "@/components/custom/loading-content";

function RedirectToHome() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/home");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingContent />
    </div>
  );
}

export default function Page() {
  return <RedirectToHome />;
}
