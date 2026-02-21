"use client";

import { useEffect, useRef, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TruncatedTextProps {
  text: string;
  className?: string;
  maxLines?: number;
  tooltipSide?: "top" | "bottom" | "left" | "right";
  children?: React.ReactNode;
}

export function TruncatedText({
  text,
  className,
  maxLines = 1,
  tooltipSide = "top",
  children,
}: TruncatedTextProps) {
  const textRef = useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const element = textRef.current;
        
        if (maxLines === 1) {
          // For single line truncation
          setIsTruncated(element.scrollWidth > element.clientWidth);
        } else {
          // For multi-line truncation
          setIsTruncated(element.scrollHeight > element.clientHeight);
        }
      }
    };

    checkTruncation();
    
    // Check on window resize
    window.addEventListener("resize", checkTruncation);
    
    return () => {
      window.removeEventListener("resize", checkTruncation);
    };
  }, [text, maxLines]);

  const content = (
    <div
      ref={textRef}
      className={`${className} truncate` }
      style={{
        ...(maxLines > 1 && {
          display: "-webkit-box",
          WebkitLineClamp: maxLines,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }),
      }}
    >
      {children || text}
    </div>
  );

  if (!isTruncated) {
    return content;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {content}
      </TooltipTrigger>
      <TooltipContent side={tooltipSide} className="break-words">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}