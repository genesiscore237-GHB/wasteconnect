"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { fr } from "@wasteconnect/i18n";
import { Icon, type IconName } from "@/components/icons";

const items: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/espace-client", label: fr.clientApp.nav.home, icon: "home" },
  {
    href: "/espace-client/demandes",
    label: fr.clientApp.nav.requests,
    icon: "package",
  },
  { href: "/espace-client/aide", label: fr.clientApp.nav.help, icon: "help" },
  {
    href: "/espace-client/profil",
    label: fr.clientApp.nav.profile,
    icon: "user",
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/espace-client") return pathname === "/espace-client";
  return pathname.startsWith(href);
}

export function ClientBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label={fr.clientApp.nav.aria}
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(17,24,39,0.06)] sm:bottom-4 sm:rounded-b-[2rem]"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-2xs font-medium transition-colors ${
                  active ? "text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <Icon
                  name={item.icon}
                  className={`h-5 w-5 ${active ? "text-accent" : "text-muted"}`}
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
