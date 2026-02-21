"use client";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { NavSetting } from "./nav-setting";
import { useListAgentManagement } from "@/app/agents/hooks/use-agent";
import { META_DATA, LABEL_AGENT } from "@/constants";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import type { SidebarData } from "@/types/agent";
import { useScopes } from "@/hooks/use-scopes";
import { isRouteAllowed } from "@/components/auth/permissions";

import {
  Home,
  File,
  Zap,
  Pentagon,
  ChevronsRight,
  MessageSquare,
  BookText,
  ShieldCheck,
} from "lucide-react";
import { NavContent } from "./nav-content";
import { NavMain } from "./nav-main";

const defaultData: SidebarData = {
  main: [
    {
      title: "Home",
      url: "/home",
      icon: Home,
    },
    {
      title: "Agents",
      url: "/agents",
      icon: Pentagon,
    },
    {
      title: "Documents",
      url: "/documents",
      icon: File,
    },
    {
      title: "Actions",
      url: "/actions",
      icon: Zap,
    },
    {
      title: "Knowledge",
      url: "/knowledge",
      icon: BookText,
    },
    {
      title: "Test Extraction",
      url: "/test-extraction",
      icon: ShieldCheck,
    },
  ],
  content: [
    {
      title: "Conversational Agents",
      url: "/conversational-agents",
      icon: MessageSquare,
      isActive: true,
      items: [],
    },
    {
      title: "Worker Agents",
      url: "/worker-agents",
      icon: ChevronsRight,
      isActive: true,
      items: [],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { scopes } = useScopes();

  // Only fetch agents if user has permission to see content sections
  const shouldFetchAgents = useMemo(() => {
    if (!scopes || scopes.length === 0) return false;
    return (
      isRouteAllowed(scopes, "/conversational-agents") ||
      isRouteAllowed(scopes, "/worker-agents")
    );
  }, [scopes]);

  const { data: allAgents } = useListAgentManagement(
    "",
    META_DATA.DEFAULT_LIMIT_SIZE,
    QUERY_KEY.GET_AGENT_MANAGEMENT,
    { enabled: shouldFetchAgents }
  );

  // Memoize sidebar data to avoid re-renders
  const sidebarContent = useMemo<SidebarData>(() => {
    if (!allAgents) return defaultData;

    const updatedContent = defaultData.content.map((section) => {
      if (section.title === "Worker Agents") {
        return {
          ...section,
          items: allAgents
            .filter((agent) => agent.type === LABEL_AGENT.WORKER)
            .map((agent) => ({
              title: agent.name,
              id: agent.id,
              url: `/worker-agents/${agent.id}`,
            })),
        };
      }
      if (section.title === "Conversational Agents") {
        return {
          ...section,
          items: allAgents
            .filter((c) => c.type === LABEL_AGENT.CONVERSATION)
            .map((c) => ({
              title: c.name,
              id: c.id,
              url: `/conversational-agents/${c.id}`,
            })),
        };
      }
      return section;
    });

    return { ...defaultData, content: updatedContent };
  }, [allAgents]);

  // Filter content sections by route allowance
  const filteredContent = useMemo(() => {
    if (!scopes || scopes.length === 0) return sidebarContent.content;
    return sidebarContent.content.filter((section) =>
      isRouteAllowed(scopes, section.url)
    );
  }, [sidebarContent.content, scopes]);

  const filteredMain = useMemo(() => {
    if (!scopes || scopes.length === 0) return sidebarContent.main;
    return sidebarContent.main.filter((item) =>
      isRouteAllowed(scopes, item.url)
    );
  }, [sidebarContent.main, scopes]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent className="overflow-x-hidden flex flex-col">
        <SidebarToggle />
        <NavMain items={filteredMain} pathname={pathname} />
        <div className="mx-3 border-t border-gray-300" />
        <NavContent items={filteredContent} />
      </SidebarContent>
      <SidebarFooter className="border-t border-gray-300 dark:border-gray-700 p-0">
        <NavSetting />
      </SidebarFooter>
    </Sidebar>
  );
}

// 🔹 Toggle Component
function SidebarToggle() {
  return (
    <div className="relative">
      <TooltipProvider>
        <div className="group-data-[collapsible=icon]:block hidden">
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarTrigger className="flex static p-4 m-2 rounded-sm text-primary hover:bg-gray-200 dark:hover:bg-gray-800" />
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
          <div className="mx-3 border-t border-gray-300" />
        </div>

        <div className="group-data-[collapsible=icon]:hidden block">
          <SidebarTrigger className="absolute rounded-sm text-primary z-50 hover:bg-gray-200 dark:hover:bg-gray-800 right-1 mt-2 p-4" />
        </div>
      </TooltipProvider>
    </div>
  );
}
