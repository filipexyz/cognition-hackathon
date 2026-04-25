import type { AgentHistoryMessage } from "./agora";

export type HybridProfile = {
  skills: string[];
  intent: string;
  machineDelegation: string[];
  humanConstraints: string[];
  confidence: number;
};

export type Opportunity = {
  id: string;
  title: string;
  context: string;
  keywords: string[];
  humanNeed: string;
  devinNeed: string;
};

export type DealCard = {
  opportunity: Opportunity;
  score: number;
  humanDoes: string[];
  devinDoes: string[];
  humanReviews: string[];
  handoffPrompt: string;
};

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "pitch-polish",
    title: "Polir a demo e o pitch do prox.city",
    context: "Transformar o intake real em uma narrativa curta para banca.",
    keywords: ["pitch", "produto", "storytelling", "design", "demo", "comunidade"],
    humanNeed: "julgar mensagem, contexto e relevancia humana",
    devinNeed: "gerar roteiro, tela de status e checklist de apresentacao",
  },
  {
    id: "profile-page",
    title: "Criar uma pagina publica do perfil hibrido",
    context: "Materializar a pessoa entrevistada em um card compartilhavel.",
    keywords: ["frontend", "react", "design", "perfil", "site", "codigo"],
    humanNeed: "validar identidade, tom e limites publicos",
    devinNeed: "implementar pagina/card e deixar pronto para deploy",
  },
  {
    id: "agora-qa",
    title: "QA da experiencia Agora",
    context: "Testar se video, audio, agente e historico contam uma historia clara.",
    keywords: ["qa", "teste", "video", "audio", "agora", "integracao", "dev"],
    humanNeed: "avaliar se a experiencia parece humana e compreensivel",
    devinNeed: "criar checklist tecnico e corrigir falhas pequenas",
  },
];

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function hasAny(text: string, words: string[]) {
  return words.some((word) => text.includes(normalize(word)));
}

function truncate(text: string, max = 180) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}...`;
}

export function buildHybridProfile(messages: AgentHistoryMessage[]): HybridProfile {
  const userText = messages
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join(" ");
  const normalized = normalize(userText);

  const skills = [
    hasAny(normalized, ["design", "figma", "ux", "interface"]) && "design / UX",
    hasAny(normalized, ["codigo", "program", "dev", "react", "frontend", "backend"]) &&
      "desenvolvimento",
    hasAny(normalized, ["pitch", "venda", "story", "apresent"]) && "narrativa / pitch",
    hasAny(normalized, ["produto", "pm", "escopo", "cliente"]) && "produto",
    hasAny(normalized, ["comunidade", "network", "pessoa", "relacion"]) && "relacionamentos",
  ].filter(Boolean) as string[];

  const delegation = [
    hasAny(normalized, ["codigo", "implementar", "pagina", "site"]) && "implementacao com Devin",
    hasAny(normalized, ["pesquisa", "buscar", "levantar"]) && "pesquisa estruturada",
    hasAny(normalized, ["teste", "qa", "validar"]) && "QA e checklist tecnico",
    hasAny(normalized, ["roteiro", "pitch", "texto"]) && "rascunho de roteiro/texto",
  ].filter(Boolean) as string[];

  return {
    skills: skills.length ? skills : ["contexto humano ainda em coleta"],
    intent: userText ? truncate(userText) : "Aguardando respostas do intake por voz.",
    machineDelegation: delegation.length ? delegation : ["formalizar plano e primeira tarefa"],
    humanConstraints: [
      "humano aprova perfil antes do match",
      "humano aprova deal antes do Devin executar",
      "humano revisa output final",
    ],
    confidence: Math.min(0.95, Math.max(0.2, userText.length / 420)),
  };
}

export function buildDeal(profile: HybridProfile, messages: AgentHistoryMessage[]): DealCard {
  const userText = normalize(messages.map((message) => message.content).join(" "));
  const ranked = OPPORTUNITIES.map((opportunity) => {
    const score =
      opportunity.keywords.filter((keyword) => userText.includes(normalize(keyword))).length +
      profile.skills.filter((skill) => opportunity.keywords.some((keyword) => normalize(skill).includes(keyword)))
        .length;
    return { opportunity, score };
  }).sort((a, b) => b.score - a.score);

  const best = ranked[0] || { opportunity: OPPORTUNITIES[0], score: 0 };
  const score = best.score || 1;

  const humanDoes = [
    "aprovar o perfil gerado pelo intake",
    `contribuir com ${best.opportunity.humanNeed}`,
    "decidir se o deal deve seguir",
  ];

  const devinDoes = [
    `executar: ${best.opportunity.devinNeed}`,
    "gerar artefato revisavel em repo ou arquivo",
    "devolver resumo de mudancas e proximo passo",
  ];

  const humanReviews = [
    "se a divisao humano/maquina respeita os limites",
    "se o output ajuda a oportunidade real",
    "se o resultado pode ser mostrado na demo",
  ];

  return {
    opportunity: best.opportunity,
    score,
    humanDoes,
    devinDoes,
    humanReviews,
    handoffPrompt: [
      "Voce e Devin executando a parte maquínica de um deal do prox.city.",
      "",
      `Oportunidade: ${best.opportunity.title}`,
      `Contexto: ${best.opportunity.context}`,
      "",
      `Perfil humano: ${profile.intent}`,
      `Skills: ${profile.skills.join(", ")}`,
      `Delegavel para maquina: ${profile.machineDelegation.join(", ")}`,
      `Limites HITL: ${profile.humanConstraints.join("; ")}`,
      "",
      "Tarefa:",
      `1. ${best.opportunity.devinNeed}.`,
      "2. Gere um output pequeno e revisavel.",
      "3. Explique o que o humano precisa aprovar antes de usar.",
    ].join("\n"),
  };
}

export function buildHybridDeal(messages: AgentHistoryMessage[]) {
  const profile = buildHybridProfile(messages);
  const deal = buildDeal(profile, messages);
  return { profile, deal };
}
