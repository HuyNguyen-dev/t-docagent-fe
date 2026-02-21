"use client";

interface LoadingContentProps {
  readonly title?: string;
  readonly subtitle?: string;
}

export default function LoadingContent({
  title,
  subtitle,
}: LoadingContentProps) {
  return (
    <div className="h-full w-full">
      <div className="flex h-full flex-col items-center justify-center">
        <div className="flex gap-1">
          <span className="w-4 h-4 rounded-full animate-bounce bg-red-tma delay-0"></span>
          <span className="w-4 h-4 rounded-full animate-bounce bg-blue-tma delay-200"></span>
          <span className="w-4 h-4 rounded-full animate-bounce bg-green-tma delay-400"></span>
        </div>
        {title && (
          <div className="flex items-center mt-4 text-3xl font-bold font-serif">
            {title}
          </div>
        )}
        {subtitle && (
          <div className="text-base mt-2 text-gray-700 font-medium text-center">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
