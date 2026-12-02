import { fr } from "@wasteconnect/i18n";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/icons";

const avatarTones = {
  green: "bg-[var(--wc-accent-2)] text-[var(--wc-accent)]",
  blue: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
  amber: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
  violet: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
};

export type Collector = {
  id: string;
  name: string;
  specialty: string;
  segment: "Entreprise" | "Particulier";
  rating: number;
  reviews: number;
  experience: string;
  location: string;
  availability: string;
  initials: string;
  tone: keyof typeof avatarTones;
};

export function CollectorCard({ collector }: { collector: Collector }) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarTones[collector.tone]}`}
        >
          {collector.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-semibold text-ink">
              {collector.name}
            </h3>
            <Icon name="shield" className="h-4 w-4 shrink-0 text-[var(--wc-brand)]" />
          </div>
          <p className="text-xs text-muted">{collector.specialty}</p>
          <p className="mt-1 flex items-center gap-1 text-micro text-muted">
            <Icon name="star" className="h-3.5 w-3.5 text-[var(--wc-orange)]" />
            {collector.rating} ({collector.reviews} {fr.app.common.reviews}) ·{" "}
            {collector.experience}
          </p>
          <p className="mt-1 flex items-center gap-1 text-micro text-muted">
            <Icon name="mapPin" className="h-3.5 w-3.5" />
            {collector.location}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Badge tone="success">{collector.availability}</Badge>
        <ButtonLink href="/app/messages" variant="secondary" size="md">
          {fr.app.common.contact}
        </ButtonLink>
      </div>
    </article>
  );
}
