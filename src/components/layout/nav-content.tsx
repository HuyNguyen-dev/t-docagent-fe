"use client";

import { ChevronRight, ChevronsDown, type LucideIcon } from "lucide-react";

import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "../ui/icon";
import { useListAgentManagement } from "@/app/agents/hooks/use-agent";
import { META_DATA, LABEL_AGENT } from "@/constants";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { TruncatedText } from "../custom/truncated_text";
export interface NavContentProps {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      icon?: LucideIcon;
      id?: string | null;
      url?: string;
    }[];
  }[];
}
export function NavContent({ items }: NavContentProps) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [showMoreConversation, setShowMoreConversation] = useState(false);
  const [showMoreWorker, setShowMoreWorker] = useState(false);
  const pathname = usePathname();
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [fetchedMap, setFetchedMap] = useState<Record<string, boolean>>({});
  const {
    data: dataConversation,
    fetchNextPage: fetchNextPageConversation,
    hasNextPage: hasNextPageConversation,
  } = useListAgentManagement(
    LABEL_AGENT.CONVERSATION,
    META_DATA.DEFAULT_PAGE_SIZE,
    QUERY_KEY.GET_AGENT_MANAGEMENT_SIDEBAR,
    { enabled: !!fetchedMap["/conversational-agents"] }
  );

  const {
    data: dataWorker,
    fetchNextPage: fetchNextPageWorker,
    hasNextPage: hasNextPageWorker,
  } = useListAgentManagement(
    LABEL_AGENT.WORKER,
    META_DATA.DEFAULT_PAGE_SIZE,
    QUERY_KEY.GET_AGENT_MANAGEMENT_SIDEBAR,
    { enabled: !!fetchedMap["/worker-agents"] }
  );

  useEffect(() => {
    // Select the sidebar element that contains data-collapsible attribute
    const sidebar = document.querySelector("[data-collapsible]");
    if (!sidebar) return;

    const observer = new MutationObserver(() => {
      const hasIcon = sidebar.getAttribute("data-collapsible") === "icon";
      setIsCollapsed(hasIcon);
    });

    // Start observing the attribute changes on sidebar element
    observer.observe(sidebar, {
      attributes: true,
      attributeFilter: ["data-collapsible"],
    });

    // Set initial collapsed state on component mount
    setIsCollapsed(sidebar.getAttribute("data-collapsible") === "icon");

    // Cleanup observer on unmount
    return () => observer.disconnect();
  }, []);
  return (
    <SidebarGroup className="py-0 overflow-y-auto overflow-x-hidden">
      <SidebarMenu>
        {items.map((item, index) => {
          const isMainActive = pathname === item.url;
          return (
            <Collapsible
              key={index}
              asChild
              open={!!openMap[item.url]}
              onOpenChange={(isOpen) => {
                setOpenMap((prev) => ({ ...prev, [item.url]: isOpen }));
                if (isOpen && !fetchedMap[item.url]) {
                  setFetchedMap((prev) => ({ ...prev, [item.url]: true }));
                }
              }}
              className="group/collapsible">
              <SidebarMenuItem>
                <div className="flex items-center">
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    className={`flex-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-sm ${
                      !isCollapsed ? "mr-2" : ""
                    }`}>
                    <Link
                      href={item.url}
                      className={cn(
                        "flex items-center gap-2 custom-override-padding",
                        isMainActive
                          ? "bg-gray-300 dark:bg-gray-800 text-gray-800 dark:text-gray-300 font-medium"
                          : "text-gray-600 dark:text-gray-500"
                      )}>
                      {item.icon && (
                        <Icon
                          className={
                            isMainActive
                              ? "text-gray-800 dark:text-gray-300"
                              : "text-gray-600 dark:text-gray-500"
                          }
                          icon={item.icon}
                        />
                      )}
                      <span
                        className={
                          isMainActive
                            ? "text-gray-800 dark:text-gray-300"
                            : "text-gray-600 dark:text-gray-500"
                        }>
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                  {!isCollapsed && (
                    <CollapsibleTrigger>
                      <Icon
                        icon={ChevronRight}
                        size={20}
                        className="ml-auto text-gray-600 dark:text-gray-500 rounded-sm cursor-pointer transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                      />
                    </CollapsibleTrigger>
                  )}
                </div>
                {isCollapsed &&
                  item.items &&
                  item?.items.map((subItem, index) => {
                    const subItemHref =
                      subItem.url ||
                      (subItem.id ? `${item.url}/${subItem.id}` : "#");
                    const isSubActive =
                      pathname === subItemHref ||
                      pathname.startsWith(subItemHref + "/");
                    return (
                      <TooltipProvider key={index}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              href={subItemHref}
                              className={`h-7 rounded-sm mt-1 flex items-center justify-center gap-2 w-full ${
                                isSubActive
                                  ? "bg-gray-300 dark:bg-gray-800 text-gray-600 dark:text-gray-500 font-bold"
                                  : "hover:bg-gray-200 dark:hover:bg-gray-800"
                              }`}>
                              <span className="w-3 h-3 border rounded-full bg-primary" />
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent side="right">
                            {subItem.title}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    );
                  })}

                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.url === "/conversational-agents" && (
                      <>
                        {(showMoreConversation
                          ? dataConversation
                          : dataConversation.slice(0, 10)
                        ).map((subItem, index) => {
                          const isSubActive =
                            pathname ===
                              `/conversational-agents/${subItem.id}` ||
                            pathname.startsWith(
                              `/conversational-agents/${subItem.id}/`
                            );

                          return (
                            <SidebarMenuSubItem key={index}>
                              <SidebarMenuSubButton
                                asChild
                                className="mr-2 rounded-sm">
                                <Link
                                  href={`/conversational-agents/${subItem.id}`}
                                  className={`mt-1 flex items-center gap-2 px-2 py-1 rounded-sm ${
                                    isSubActive
                                      ? "bg-gray-300 dark:bg-gray-800 text-gray-800 dark:text-gray-300 font-medium"
                                      : "text-gray-600 dark:text-gray-500"
                                  }`}>
                                  <span className="w-3 h-3 min-w-3 min-h-3 border rounded-full bg-primary" />
                                  <TruncatedText text={subItem.name}>
                                    <span
                                      className={`${
                                        isSubActive
                                          ? "text-gray-800 dark:text-gray-300"
                                          : "text-gray-600 dark:text-gray-500"
                                      } truncate`}>
                                      {subItem.name}
                                    </span>
                                  </TruncatedText>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                        {hasNextPageConversation && (
                          <SidebarMenuSubItem>
                            <button
                              onClick={() => {
                                setShowMoreConversation((prev) => !prev);
                                fetchNextPageConversation();
                              }}
                              className="flex items-center text-sm text-primary px-4 py-2 cursor-pointer gap-1 hover:bg-gray-200 dark:hover:bg-gray-800 hover:rounded-2xl">
                              Show more <ChevronsDown size={16} />
                            </button>
                          </SidebarMenuSubItem>
                        )}
                      </>
                    )}

                    {item.url === "/worker-agents" && (
                      <>
                        {(showMoreWorker
                          ? dataWorker
                          : dataWorker.slice(0, 10)
                        ).map((subItem, index) => {
                          const isSubActive =
                            pathname === `/worker-agents/${subItem.id}` ||
                            pathname.startsWith(
                              `/worker-agents/${subItem.id}/`
                            );

                          return (
                            <SidebarMenuSubItem key={index}>
                              <SidebarMenuSubButton
                                asChild
                                className="mr-2 rounded-sm">
                                <Link
                                  href={`/worker-agents/${subItem.id}`}
                                  className={`mt-1 flex items-center gap-2 px-2 py-1 rounded-sm ${
                                    isSubActive
                                      ? "bg-gray-300 dark:bg-gray-800 text-gray-800 dark:text-gray-300 font-medium"
                                      : "text-gray-600 dark:text-gray-500"
                                  }`}>
                                  <span className="w-3 h-3 min-w-3 min-h-3 border rounded-full bg-primary" />
                                  <TruncatedText text={subItem.name}>
                                    <span
                                      className={`${
                                        isSubActive
                                          ? "text-gray-800 dark:text-gray-300"
                                          : "text-gray-600 dark:text-gray-500"
                                      } truncate`}>
                                      {subItem.name}
                                    </span>
                                  </TruncatedText>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                        {hasNextPageWorker && (
                          <SidebarMenuSubItem>
                            <button
                              onClick={() => {
                                setShowMoreWorker((prev) => !prev);
                                fetchNextPageWorker();
                              }}
                              className="flex items-center text-sm text-primary px-4 py-2 cursor-pointer gap-1 hover:bg-gray-200 dark:hover:bg-gray-800 hover:rounded-2xl">
                              Show more <ChevronsDown size={16} />
                            </button>
                          </SidebarMenuSubItem>
                        )}
                      </>
                    )}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
