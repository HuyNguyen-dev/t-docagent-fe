"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  BrainCircuit,
  Check,
  Key,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
  Users,
  UserCog,
  TextSearch,
  Info,
} from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import { LucideIcon } from "lucide-react";
import { useMemo } from "react";
import { useScopes } from "@/hooks/use-scopes";
import { isRouteAllowed } from "@/components/auth/permissions";

// === Type Definitions ===

interface MenuOption {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
  value?: string;
  isActive?: boolean;
}

interface SidebarMenuConfig {
  label: string;
  icon: LucideIcon;
  options?: MenuOption[];
  href?: string;
}

// === Menu Config Generator ===

const menuConfig = (
  theme: string,
  setTheme: (theme: string) => void
): SidebarMenuConfig[] => [
  {
    label: "Appearance",
    icon: SlidersHorizontal,
    options: [
      {
        label: "Light",
        value: "light",
        icon: Sun,
        onClick: () => setTheme("light"),
        isActive: theme === "light",
      },
      {
        label: "Dark",
        value: "dark",
        icon: Moon,
        onClick: () => setTheme("dark"),
        isActive: theme === "dark",
      },
    ],
  },
  {
    label: "Settings",
    icon: Settings,
    options: [
      {
        label: "Models",
        icon: BrainCircuit,
        href: "/settings/models",
      },
      {
        label: "API Keys",
        icon: Key,
        href: "/settings/api-keys",
      },
      {
        label: "Roles",
        icon: UserCog,
        href: "/settings/roles-management",
      },
      {
        label: "Users",
        icon: Users,
        href: "/settings/users-management",
      },
      {
        label: "Audit Logs",
        icon: TextSearch,
        href: "/settings/audit-logs",
      },
    ],
  },
  {
    label: "About",
    icon: Info,
    href: "/about-us",
  },
];

// === Component ===

export function NavSetting() {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const menus = menuConfig(theme ?? "light", setTheme);
  const router = useRouter();
  const { scopes } = useScopes();

  // Filter settings options by route allowance (same logic as main sidebar)
  const permittedMenus = useMemo(() => {
    return menus
      .map((m) => {
        if (m.label !== "Settings") return m;
        const filtered =
          m.options?.filter((opt) => {
            if (!opt.href) return true;
            if (!scopes || scopes.length === 0) return true;
            return isRouteAllowed(scopes, opt.href);
          }) || [];
        // If no settings options are allowed, hide the entire Settings menu
        if (filtered.length === 0) return null;
        return { ...m, options: filtered };
      })
      .filter((m): m is SidebarMenuConfig => m !== null); // Remove null entries with type guard
  }, [menus, scopes]);
  return (
    <SidebarGroup>
      <SidebarMenu>
        {permittedMenus.map(({ label, icon: MenuIcon, options, href }) => (
          <SidebarMenuItem key={label}>
            {/* If menu item has direct href, render as simple button */}
            {href && !options ? (
              <SidebarMenuButton
                onClick={() => router.push(href)}
                className="focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 hover:bg-gray-200 dark:hover:bg-gray-800 cursor-pointer">
                <MenuIcon className="h-4 w-4 text-gray-600 dark:text-gray-500" />
                <span className="group-data-[collapsible=icon]:hidden text-gray-600 dark:text-gray-500">
                  {label}
                </span>
              </SidebarMenuButton>
            ) : (
              /* If menu item has options, render as dropdown */
              <DropdownMenu>
                <DropdownMenuTrigger
                  asChild
                  className="focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0">
                  <SidebarMenuButton className="focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 hover:bg-gray-200 dark:hover:bg-gray-800 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer">
                    <MenuIcon className="h-4 w-4 text-gray-600 dark:text-gray-500" />
                    <span className="group-data-[collapsible=icon]:hidden text-gray-600 dark:text-gray-500">
                      {label}
                    </span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="right"
                  align="end"
                  sideOffset={4}
                  className="overflow-visible">
                  <DropdownMenuGroup>
                    {options?.map(
                      ({
                        label,
                        icon: OptionIcon,
                        onClick,
                        href,
                        isActive,
                      }) => {
                        return href ? (
                          <DropdownMenuItem
                            onSelect={() => router.push(href)}
                            asChild
                            key={label}
                            className="cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800">
                            <div className="flex items-center justify-between w-50">
                              <div className="flex items-center gap-2">
                                <OptionIcon
                                  className={`h-4 w-4 ${
                                    pathname === href
                                      ? "text-gray-800 dark:text-gray-300"
                                      : "text-gray-600 dark:text-gray-500"
                                  }`}
                                />
                                <span
                                  className={
                                    pathname === href
                                      ? "text-gray-800 dark:text-gray-300"
                                      : "text-gray-600 dark:text-gray-500"
                                  }>
                                  {label}
                                </span>
                              </div>
                            </div>
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            key={label}
                            onSelect={onClick}
                            className="cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800">
                            <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-2">
                                <OptionIcon
                                  className={`h-4 w-4 ${
                                    isActive
                                      ? "text-gray-800 dark:text-gray-300"
                                      : "text-gray-600 dark:text-gray-500"
                                  }`}
                                />
                                <span
                                  className={
                                    isActive
                                      ? "text-gray-800 dark:text-gray-300"
                                      : "text-gray-600 dark:text-gray-500"
                                  }>
                                  {label}
                                </span>
                              </div>
                              {isActive && (
                                <Check className="h-4 w-4 ml-5 text-gray-800 dark:text-gray-300" />
                              )}
                            </div>
                          </DropdownMenuItem>
                        );
                      }
                    )}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
