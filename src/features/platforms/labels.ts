import type { MessageId } from "@/i18n/locale";
import type {
  CandidateCost,
  Focus,
  Language,
  PlatformType,
  Scope,
} from "./entry";
import type { FacetKey } from "./filters";
import type { Area } from "./vocabulary";

/** The filter options. "regions" becomes the name of the area in a badge. */
export const scopeLabel: Record<Scope, MessageId> = {
  worldwide: "open.worldwide",
  varies: "open.varies",
  regions: "open.regions",
  unconfirmed: "open.unconfirmed",
};

export const areaLabel: Record<Area, MessageId> = {
  africa: "area.africa",
  asia: "area.asia",
  europe: "area.europe",
  "latin-america": "area.latin-america",
  "middle-east": "area.middle-east",
  "north-america": "area.north-america",
  oceania: "area.oceania",
  BR: "area.BR",
  GB: "area.GB",
  US: "area.US",
};

export const typeLabel: Record<PlatformType, MessageId> = {
  "job-board": "type.job-board",
  "talent-marketplace": "type.talent-marketplace",
  recruiting: "type.recruiting",
};

export const focusLabel: Record<Focus, MessageId> = {
  dev: "focus.dev",
  tech: "focus.tech",
  general: "focus.general",
};

export const costLabel: Record<CandidateCost, MessageId> = {
  free: "cost.free",
  partial: "cost.partial",
  paid: "cost.paid",
  unconfirmed: "cost.unconfirmed",
};

export const languageLabel: Record<Language, MessageId> = {
  en: "language.en",
  pt: "language.pt",
  es: "language.es",
};

export const facetLabel: Record<FacetKey, MessageId> = {
  open: "facet.open",
  type: "facet.type",
  focus: "facet.focus",
  cost: "facet.cost",
};

/** Keyed by facet so each option resolves through its own typed map. */
export const facetOptionLabel: Record<
  FacetKey,
  Readonly<Record<string, MessageId>>
> = {
  open: scopeLabel,
  type: typeLabel,
  focus: focusLabel,
  cost: costLabel,
};
