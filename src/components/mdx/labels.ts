export type MdxLocale = "en" | "fr";

export type MdxLabels = {
  code: string;
  copy: string;
  copied: string;
  copyCode: string;
  mermaidDiagram: string;
  architectureDiagram: string;
  drawioDiagram: string;
};

export const MDX_LABELS: Record<MdxLocale, MdxLabels> = {
  en: {
    code: "code",
    copy: "Copy",
    copied: "Copied",
    copyCode: "Copy code",
    mermaidDiagram: "Mermaid diagram",
    architectureDiagram: "Architecture diagram",
    drawioDiagram: "Draw.io architecture diagram",
  },
  fr: {
    code: "code",
    copy: "Copier",
    copied: "Copié",
    copyCode: "Copier le code",
    mermaidDiagram: "Diagramme Mermaid",
    architectureDiagram: "Diagramme d'architecture",
    drawioDiagram: "Diagramme d'architecture Draw.io",
  },
};
