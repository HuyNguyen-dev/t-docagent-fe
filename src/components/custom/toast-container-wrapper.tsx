"use client";

import { ToastContainer } from "react-toastify";
import { useEffect, useState } from "react";
import "react-toastify/dist/ReactToastify.css";

export function ToastContainerWrapper() {
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }
  
  return (
    <ToastContainer
      position="top-right"
      autoClose={2000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      icon={false}
      theme="light"
      closeButton={true}
      className="z-[9999] pointer-events-auto"
      toastClassName={(context) => {
        const defaultClassName = context?.defaultClassName ?? "";
        return `${defaultClassName} pointer-events-auto bg-white text-[#262626] dark:bg-neutral-900 dark:text-gray-100 border border-gray-200 dark:border-neutral-800 shadow-md rounded-md`;
      }}
    />
  );
} 