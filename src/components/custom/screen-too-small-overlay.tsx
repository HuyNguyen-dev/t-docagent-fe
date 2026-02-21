"use client";

import { MIN_WIDTH_SCREEN } from "@/constants";
import { useEffect, useState } from "react";
import { ScreenShareOffIcon } from "lucide-react";

export default function ScreenTooSmallOverlay() {
  const [isTooSmall, setIsTooSmall] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsTooSmall(window.innerWidth < MIN_WIDTH_SCREEN);
    };

    handleResize(); // check on mount
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!isTooSmall) return null;

  return (
    <div className="fixed inset-0 z-[9999] backdrop-blur-md flex flex-col items-center justify-center">
      <div className="text-center flex flex-col items-center justify-center">
        <div className="text-red-500 text-4xl mb-4">
          <ScreenShareOffIcon size={80} strokeWidth={1} />
        </div>
        <div className="text-2xl font-semibold">Your browser is too small</div>
        <p className="text-base text-gray-700 mt-2">
          The size of your browser must be at least{" "}
          <strong>{MIN_WIDTH_SCREEN}px</strong> wide to use this app.
        </p>
      </div>
    </div>
  );
}
