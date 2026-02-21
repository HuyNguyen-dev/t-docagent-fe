// Scope configuration: scope -> allowed routes
// To add a new scope, extend this map
export const SCOPE_CONFIG: Record<
  string,
  { routes: string[]; defaultRedirect: string }
> = {
  // Full access scope
  api: {
    routes: [
      "/",
      "/home",
      "/agents",
      "/documents",
      "/actions",
      "/knowledge",
      "/conversational-agents",
      "/worker-agents",
      "/settings/models",
      "/settings/api-keys",
      "/settings/roles-management",
      "/settings/users-management",
      "/settings/audit-logs",
      "/about-us",
      "/test-extraction",
    ],
    defaultRedirect: "/home",
  },
  // Screen-specific scopes
  agent_read: {
    routes: ["/", "/home", "/agents", "/about-us"],
    defaultRedirect: "/home",
  },
  agent_admin: {
    routes: ["/", "/home", "/agents", "/about-us"],
    defaultRedirect: "/home",
  },
  document_read: {
    routes: ["/", "/home", "/documents", "/about-us"],
    defaultRedirect: "/home",
  },
  document_admin: {
    routes: ["/", "/home", "/documents", "/about-us", "/test-extraction",],
    defaultRedirect: "/home",
  },
  action_package_read: {
    routes: ["/", "/home", "/actions", "/about-us"],
    defaultRedirect: "/home",
  },
  action_package_admin: {
    routes: ["/", "/home", "/actions", "/about-us"],
    defaultRedirect: "/home",
  },
  kb_read: {
    routes: ["/", "/home", "/knowledge", "/about-us"],
    defaultRedirect: "/home",
  },
  kb_admin: {
    routes: ["/", "/home", "/knowledge", "/about-us"],
    defaultRedirect: "/home",
  },
  conversation_read: {
    routes: ["/", "/home", "/conversational-agents", "/about-us"],
    defaultRedirect: "/home",
  },
  work_item_read: {
    routes: ["/", "/home", "/worker-agents", "/about-us"],
    defaultRedirect: "/home",
  },
  // Settings scopes
  llm_access: {
    routes: ["/", "/home", "/settings/models", "/about-us"],
    defaultRedirect: "/home",
  },
  token_admin: {
    routes: ["/", "/home", "/settings/api-keys", "/settings/users-management", "/about-us"],
    defaultRedirect: "/home",
  },
  audit_read: {
    routes: ["/", "/home", "/settings/audit-logs", "/about-us"],
    defaultRedirect: "/home",
  },
  audit_admin: {
    routes: ["/", "/home", "/settings/audit-logs", "/about-us"],
    defaultRedirect: "/home",
  },
};

// Helper: merge routes from multiple scopes
export function mergeRoutesFromScopes(scopes: string[] | undefined): {
  allowedRoutes: Set<string>;
  defaultRedirect: string;
} {
  const allowedRoutes = new Set<string>();
  let defaultRedirect = "/home";

  if (!scopes || scopes.length === 0) return { allowedRoutes, defaultRedirect };

  for (const scope of scopes) {
    const cfg = SCOPE_CONFIG[scope];
    if (!cfg) continue;
    cfg.routes.forEach((r) => allowedRoutes.add(r));
    // Prefer defaultRedirect from the first valid scope
    if (defaultRedirect === "/home" && cfg.defaultRedirect) {
      defaultRedirect = cfg.defaultRedirect;
    }
  }

  return { allowedRoutes, defaultRedirect };
}

// Helper: check if current route is allowed
export function isRouteAllowed(
  scopes: string[] | undefined,
  pathname: string
): boolean {
  const { allowedRoutes } = mergeRoutesFromScopes(scopes);
  if (allowedRoutes.size === 0) return false;

  // Exact match
  if (allowedRoutes.has(pathname)) return true;

  // Prefix match: if a base route is allowed, also allow its sub-paths
  for (const base of allowedRoutes) {
    if (base === "*") return true;
    if (base !== "/" && pathname.startsWith(base + "/")) {
      return true;
    }
  }

  return false;
}

// Helper: compute default redirect for current scopes
export function getDefaultRedirectForScopes(
  scopes: string[] | undefined
): string {
  const { defaultRedirect } = mergeRoutesFromScopes(scopes);
  return defaultRedirect || "/home";
}
