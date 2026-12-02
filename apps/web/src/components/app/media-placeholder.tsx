import { fr } from "@wasteconnect/i18n";
import { Icon, type IconName } from "@/components/icons";

const tones = {
  green:
    "from-[var(--wc-brand-2)] to-[var(--wc-accent-2)] text-[var(--wc-accent)]",
  amber:
    "from-[var(--wc-orange-2)] to-[var(--wc-warn-bg)] text-[var(--wc-orange-ink)]",
  blue: "from-[var(--wc-blue-2)] to-[var(--wc-info-bg)] text-[var(--wc-blue)]",
  violet:
    "from-[var(--wc-purple-2)] to-[var(--wc-surface-2)] text-[var(--wc-purple)]",
};

export function MediaPlaceholder({
  icon,
  tone = "green",
  className = "h-24 w-24",
  label = fr.app.media.label,
}: {
  icon: IconName;
  tone?: keyof typeof tones;
  className?: string;
  label?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${tones[tone]} ${className}`}
    >
      <span className="absolute -right-3 -top-3 h-10 w-10 rounded-full bg-[var(--wc-surface)] opacity-20" />
      <span className="absolute -bottom-4 -left-2 h-12 w-12 rounded-full bg-[var(--wc-surface)] opacity-20" />
      <Icon name={icon} className="h-8 w-8" strokeWidth={1.5} />
    </div>
  );
}
