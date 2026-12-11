/**
 * The admin rail's navigation model.
 *
 * One source for the desktop rail and the mobile drawer — they render the same
 * list, so a destination can never exist in one and not the other. Billing and
 * profile used to be reachable only from the navbar's account dropdown, which
 * is why they were easy to lose; in the rail they are a visible group.
 */

export interface AdminNavItem {
  /** Key under `dashboard.nav` in src/messages/<locale>/dashboard.json. */
  labelKey: string;
  /** Matched against `pathname` with `startsWith`, so detail routes stay lit. */
  href: string;
  icon: string;
  /** Opens in a new tab and never takes the active state. */
  external?: boolean;
}

export interface AdminNavGroup {
  /** Key under `dashboard.nav` for the small caps header above the group. */
  labelKey?: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    labelKey: "workspace",
    items: [
      {
        labelKey: "inventory",
        href: "/app/inventory",
        icon: "solar:box-minimalistic-linear",
      },
      {
        labelKey: "insights",
        href: "/app/insights",
        icon: "solar:chart-square-linear",
      },
    ],
  },
  {
    labelKey: "account",
    items: [
      {
        labelKey: "billing",
        href: "/app/subscription-page",
        icon: "solar:card-2-linear",
      },
      {
        labelKey: "profile",
        href: "/app/manage-profile",
        icon: "solar:settings-linear",
      },
    ],
  },
  {
    labelKey: "reference",
    items: [
      // Opens in a new tab on purpose. /app/docs is a public route with its own
      // section sidebar, so navigating to it in place drops the rail and swaps
      // in the marketing navbar — and pulling it inside the shell would put two
      // rails on screen. Documentation is also reference material you keep open
      // beside your work rather than a place you go instead of it.
      {
        labelKey: "docs",
        href: "/app/docs",
        icon: "solar:book-2-linear",
        external: true,
      },
    ],
  },
];

/**
 * Routes that render inside the admin shell instead of the marketing navbar.
 *
 * `/app/docs` is deliberately absent: it is public, has its own section
 * sidebar, and a logged-out visitor reading it must not see an admin rail.
 * The rail still links to it — leaving the shell is the correct behaviour
 * there, the same as following any other outbound link.
 */
const ADMIN_ROUTE_PREFIXES = [
  "/app/inventory",
  "/app/insights",
  "/app/subscription-page",
  "/app/manage-profile",
] as const;

export const isAdminRoute = (pathname: string | null): boolean =>
  !!pathname && ADMIN_ROUTE_PREFIXES.some((p) => pathname.startsWith(p));
