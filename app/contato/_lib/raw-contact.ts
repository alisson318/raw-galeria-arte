import type { RawHandName } from "./handwriting-engine";

// Número oficial do WhatsApp da RAW Galeria de Arte (DDI + DDD + número, apenas dígitos).
// Troque em uma única linha caso o número mude.
export const RAW_WHATSAPP_NUMBER = "5544991193568";

// Dados opcionais exibidos automaticamente na faixa escura quando preenchidos.
export const RAW_EMAIL = "";
export const RAW_INSTAGRAM = "";

export const RAW_ADDRESS = "Rua José do Patrocínio, 558, Zona 04";
export const RAW_CITY = "Maringá · Paraná";
export const RAW_SCHEDULE = "Atendimento com hora marcada";

export const HERO_WHATSAPP_GREETING =
  "Olá, Jamile. Gostaria de conversar sobre obras do acervo ou agendar uma visita à RAW Galeria de Arte.";

export type RawInkId = "carvao" | "prussia" | "musgo" | "terracota";

export type RawInkOption = {
  id: RawInkId;
  label: string;
  hex: string;
};

export const RAW_INKS: readonly RawInkOption[] = [
  { id: "carvao", label: "Carvão", hex: "#161513" },
  { id: "prussia", label: "Azul Prússia", hex: "#1D3557" },
  { id: "musgo", label: "Verde Musgo", hex: "#2F4838" },
  { id: "terracota", label: "Terracota", hex: "#9E472A" },
] as const;

export const RAW_HANDS: readonly { id: RawHandName; label: string }[] = [
  { id: "script", label: "Clássica" },
  { id: "casual", label: "Fluida" },
  { id: "playful", label: "Expressiva" },
] as const;

export type RawReasonId = "aquisicao" | "arquitetura" | "visita" | "eventos";

export type RawReasonCard = {
  id: RawReasonId;
  label: string;
  shortLabel: string;
  defaultMessage: string;
};

export const RAW_REASONS: readonly RawReasonCard[] = [
  {
    id: "aquisicao",
    label: "Aquisição de Obra",
    shortLabel: "Acervo",
    defaultMessage:
      "Uma obra do acervo chamou minha atenção e gostaria de saber mais sobre disponibilidade, dimensões e condições.",
  },
  {
    id: "arquitetura",
    label: "Projeto de Arquitetura",
    shortLabel: "Arquitetura",
    defaultMessage:
      "Estou desenvolvendo um projeto de interiores e gostaria de conversar sobre curadoria ou uma peça sob medida para o espaço.",
  },
  {
    id: "visita",
    label: "Visita ao Ateliê",
    shortLabel: "Ateliê",
    defaultMessage:
      "Gostaria de agendar uma visita presencial à RAW em Maringá para conhecer as obras de perto.",
  },
  {
    id: "eventos",
    label: "Eventos e Imprensa",
    shortLabel: "Imprensa",
    defaultMessage:
      "Escrevo para conversar sobre uma exposição, matéria editorial ou evento cultural em parceria com a galeria.",
  },
] as const;

export const HERO_NOTE = {
  greeting: "Olá.",
  body: "Se uma obra chamou sua atenção ou se você busca uma peça sob medida para um espaço, escreva para nós. Será um prazer receber você na RAW.",
  sign: "— Jamile Elias",
} as const;

export const HERO_ENVELOPES = [
  "RAW Galeria de Arte\nRua José do Patrocínio, 558\nMaringá, PR",
  "Curadoria & Acervo\nOriginais em papel e tela\nZona 04 · Maringá",
  "Atendimento Personalizado\nVisitas com hora marcada\nParaná · Brasil",
] as const;

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Você escreve",
    text: "Envie seu bilhete pelo WhatsApp ou conte qual obra e ambiente você tem em mente.",
  },
  {
    number: "02",
    title: "Curadoria sob medida",
    text: "Jamile Elias orienta na escolha de originais do acervo ou desenha uma proposta pensada para a arquitetura do espaço.",
  },
  {
    number: "03",
    title: "Visita ou entrega",
    text: "Recebemos você no ateliê em Maringá com hora marcada ou enviamos a obra com embalagem museológica para todo o Brasil.",
  },
] as const;

export function buildWhatsAppUrl(text: string): string {
  const digits = RAW_WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildComposerWhatsAppMessage(params: {
  reason: string;
  greeting: string;
  message: string;
  signature: string;
}): string {
  const lines: string[] = [];
  if (params.reason.trim()) {
    lines.push(`[${params.reason.trim()}]`);
  }
  if (params.greeting.trim()) {
    lines.push(params.greeting.trim());
  }
  if (params.message.trim()) {
    lines.push("", params.message.trim());
  }
  if (params.signature.trim()) {
    lines.push("", `— ${params.signature.trim()}`);
  }
  return lines.join("\n");
}
