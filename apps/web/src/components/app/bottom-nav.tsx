"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

const items: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/app", label: "Accueil", icon: "home" },
  { href: "/app/explorer", label: "Explorer", icon: "search" },
  { href: "/app/activites", label: "Activités", icon: "grid" },
  { href: "/app/messages", label: "Messages", icon: "message" },
  { href: "/app/profil", label: "Profil", icon: "user" },
];

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/app") {
      return pathname === "/app" || pathname.startsWith("/app/besoin");
    }
    if (href === "/app/explorer") {
      return (
        pathname.startsWith("/app/explorer") ||
        pathname.startsWith("/app/annonces") ||
        pathname.startsWith("/app/collecteurs")
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="Navigation de l'application"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(17,24,39,0.06)] sm:bottom-4 sm:rounded-b-[2rem]"
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium transition-colors ${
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
