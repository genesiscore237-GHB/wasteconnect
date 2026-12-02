import Link from "next/link";
import { AppHeader } from "@/components/app/app-header";
import { Badge } from "@/components/ui/badge";
import { Icon, type IconName } from "@/components/icons";
import { currentUser } from "@/lib/demo";

const menu: Array<{ label: string; icon: IconName }> = [
  { label: "Mes informations", icon: "user" },
  { label: "Mes transactions", icon: "wallet" },
  { label: "Mes abonnements", icon: "card" },
  { label: "Notifications", icon: "bell" },
  { label: "Paramètres", icon: "settings" },
  { label: "Aide & support", icon: "help" },
];

export default function ProfilePage() {
  return (
    <>
      <AppHeader title="Profil" />

      <div className="px-4 pb-6 pt-5">
        <section className="rounded-2xl border border-line bg-surface p-5 text-center shadow-sm">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--wc-accent-2)] text-2xl font-bold text-accent">
            {currentUser.initials}
          </span>
          <h1 className="mt-3 text-lg font-bold text-ink">{currentUser.name}</h1>
          <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted">
            <Icon name="mapPin" className="h-3.5 w-3.5" />
            {currentUser.location}
          </p>
          <div className="mt-3 flex justify-center">
            <Badge tone="success">Compte de démonstration</Badge>
          </div>
        </section>

        <section className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
          {menu.map((item) => (
            <div
              key={item.label}
              aria-disabled="true"
              className="flex items-center gap-3 border-b border-line px-4 py-3.5 last:border-b-0"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--wc-surface-2)] text-muted">
                <Icon name={item.icon} className="h-4 w-4" />
              </span>
              <span className="flex-1 text-sm font-medium text-ink">
                {item.label}
              </span>
              <Badge tone="neutral">Bientôt</Badge>
            </div>
          ))}
        </section>

        <div className="mt-4 rounded-xl border border-line bg-surface-2 p-4">
          <p className="text-xs font-semibold text-ink">Prototype</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Ce profil utilise des données fictives. Aucun compte réel, aucune
            transaction et aucun abonnement ne sont associés à cet écran.
          </p>
        </div>

        <Link
          href="/"
          className="mt-4 flex h-11 items-center justify-center rounded-full border border-line bg-surface text-sm font-semibold text-ink hover:bg-surface-2"
        >
          Quitter la démo
        </Link>
      </div>
    </>
  );
}
