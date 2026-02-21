import { SidebarData } from "@/types/agent";
import Link from "next/link";
import { Icon } from "../ui/icon";
import { cn } from "@/lib/utils";
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";

export function NavMain({
  items,
  pathname,
}: {
  items: SidebarData["main"];
  pathname: string;
}) {
  return (
    <SidebarGroup className="pr-10 py-0">
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const isActive =
              item.url === "/home"
                ? pathname === "/home" || pathname === "/"
                : pathname.startsWith(item.url);
            const activeClasses =
              "bg-gray-300 dark:bg-gray-800 text-gray-800 dark:text-gray-300 font-medium";
            const inactiveClasses =
              "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-500";

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  className="hover:bg-gray-200 dark:hover:bg-gray-800 rounded-sm">
                  <Link
                    href={item.url}
                    className={cn(
                      "flex items-center gap-2 custom-override-padding",
                      isActive ? activeClasses : inactiveClasses
                    )}>
                    {item.icon && (
                      <Icon
                        className={
                          isActive
                            ? "text-gray-800 dark:text-gray-300"
                            : "text-gray-600 dark:text-gray-500"
                        }
                        icon={item.icon}
                      />
                    )}
                    <span
                      className={
                        isActive
                          ? "text-gray-800 dark:text-gray-300"
                          : "text-gray-600 dark:text-gray-500"
                      }>
                      {item.title}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
