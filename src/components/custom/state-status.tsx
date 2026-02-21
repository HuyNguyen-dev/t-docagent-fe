import React, { useMemo } from "react";
import {
  CircleCheck,
  Clock,
  HelpCircle,
  Users,
  ShieldCheck,
  RefreshCcw,
  CheckCircle2,
  CircleDashed,
  XCircle,
  Loader,
} from "lucide-react";
import { TruncatedText } from "./truncated_text";
// Strongly type state with the keys of STATE_ICON_MAP
export type State = keyof typeof STATE_ICON_MAP;

export interface StateStatusProps {
  state: string | State;
  showLabel?: boolean;
  size?: number;
  className?: string;
  noIcon?: boolean;
}

const STATE_ICON_MAP = {
  Completed: { icon: CircleCheck, color: "text-green-600" },
  Queued: { icon: Clock, color: "text-yellow-500" },
  "Needs Training": { icon: HelpCircle, color: "text-blue-500" },
  "User Collaboration Needed": { icon: Users, color: "text-pink-500" },
  "Requires Further Review": { icon: ShieldCheck, color: "text-purple-500" },
  "Retry Required": { icon: RefreshCcw, color: "text-orange-500" },
  "Completed With Manual Intervention": {
    icon: CheckCircle2,
    color: "text-green-500",
  },
  Success: { icon: CircleCheck, color: "text-emerald-600" },
  "In Process": { icon: Loader, color: "text-gray-500" },
  New: { icon: CircleDashed, color: "text-gray-400" },
  Failed: { icon: XCircle, color: "text-red-600" },
} as const;
export const StateStatus: React.FC<StateStatusProps> = ({
  state,
  showLabel = true,
  size = 14,
  className = "",
  noIcon = false,
}) => {
  // Use useMemo to optimize performance
  const stateConfig = useMemo(() => {
    const stateKey = state as State;
    return STATE_ICON_MAP[stateKey];
  }, [state]);

  // Fallback for unknown state
  const hasValidConfig = !!stateConfig && !!stateConfig.icon;
  return (
    <span
      className={`flex items-center gap-2 ${className} border rounded-md px-2 py-1 w-fit`}>
      {!noIcon && hasValidConfig && (
        <span className={stateConfig.color}>
          <stateConfig.icon size={size} />
        </span>
      )}
      {showLabel && <TruncatedText text={String(state)} tooltipSide="top" />}
    </span>
  );
};

export default StateStatus;
