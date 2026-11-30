# packages/ui — M-UI (design system & UX socle, invariant)

- Tokens **Genesis Core** uniquement (source : `DOC/CHARTE-GRAPHIQUE/design-tokens.json`) :
  `bg #F6F4EF`, `surface #FFFFFF`, `ink #1F2A3A`, `accent #1B4F8C`, `accent-hover #143E70`,
  `mark #D9671C`, `success #1D8556`, `warn #A86A12`, `crit #BF3A2F`, `info #0E7490`,
  `line #DAD5C9`, `navy #0F2341` — DM Sans / Cormorant / JetBrains Mono.
- Composants Radix + cva ; layouts : liste, fiche, formulaire, document, tableau de bord.
- États obligatoires : vide (phrase + action), chargement (squelette), erreur explicitée.
- Toasts `sonner` (jamais `alert()`/`confirm()`), bouton Valider + `invalidate()`.
- Recherche globale `Ctrl+K`, focus visible, cibles tactiles, chiffres tabulaires.
- Aucune ressource externe (polices/icônes/scripts embarqués).
