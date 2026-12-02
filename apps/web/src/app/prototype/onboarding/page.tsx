import type { Metadata } from "next";
import { OnboardingPrototype } from "@/components/onboarding-prototype";

export const metadata: Metadata = {
  title: "Prototype d'inscription — WasteConnect",
  robots: { index: false, follow: false },
};

export default function OnboardingPrototypePage() {
  return <OnboardingPrototype />;
}
