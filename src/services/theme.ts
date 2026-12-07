import { isSeasonalThemeActive, type SeasonalTheme } from "./seasonal";

/** Dark/light appearance (surface polarity). */
export type ThemeMode = "dark" | "light";

/**
 * Planeswalker accent skins — layered on top of dark/light via `data-skin`.
 * Classic is the product default (no attribute).
 */
export type SkinId =
  | "classic"
  | "chandra"
  | "teferi"
  | "liliana"
  | "ajani"
  | "elspeth"
  | "ugin"
  | "garruk"
  | "jace"
  | "kaito"
  | "tezzeret"
  | "winter";

export interface SkinMeta {
  id: SkinId;
  name: string;
  walker: string;
  blurb: string;
  /** Preview swatches for the picker. */
  swatches: [string, string, string];
  /**
   * Seasonal skins exist only while their season is on (`seasonal.ts`).
   * Outside it they leave the picker and anyone wearing one gets their
   * previous skin back.
   */
  seasonal?: SeasonalTheme;
}

export const SKINS: SkinMeta[] = [
  {
    id: "classic",
    name: "Classic",
    walker: "Filthy default",
    blurb: "Ink & gold — the original look",
    swatches: ["#0a0b10", "#e4c06a", "#4a7fd4"],
  },
  {
    id: "chandra",
    name: "Chandra",
    walker: "Chandra Nalaar",
    blurb: "Reds, embers, molten gold",
    swatches: ["#1a0806", "#ff6b2c", "#ffc14a"],
  },
  {
    id: "teferi",
    name: "Teferi",
    walker: "Teferi, Time Raveler",
    blurb: "Cool blues & ivory whites",
    swatches: ["#071018", "#7ec8ff", "#e8f2ff"],
  },
  {
    id: "liliana",
    name: "Liliana",
    walker: "Liliana Vess",
    blurb: "Deep violets & deathly pinks",
    swatches: ["#0c0614", "#a855f7", "#f0abfc"],
  },
  {
    id: "ajani",
    name: "Ajani",
    walker: "Ajani Goldmane",
    blurb: "Warm white-gold & tawny amber",
    swatches: ["#12100a", "#f5d76e", "#c4a35a"],
  },
  {
    id: "elspeth",
    name: "Elspeth",
    walker: "Elspeth Tirel",
    blurb: "Steel white & noble gold",
    swatches: ["#0c0e14", "#f0e6c8", "#d4af37"],
  },
  {
    id: "ugin",
    name: "Ugin",
    walker: "Ugin, the Spirit Dragon",
    blurb: "Slate, ash & pale spirit-fire",
    swatches: ["#0c0e12", "#94a3b8", "#e2e8f0"],
  },
  {
    id: "garruk",
    name: "Garruk",
    walker: "Garruk Wildspeaker",
    blurb: "Deep forest greens & moss",
    swatches: ["#061208", "#3d8b4f", "#a3e635"],
  },
  {
    id: "jace",
    name: "Jace",
    walker: "Jace, the Mind Sculptor",
    blurb: "Indigo mind-magic & psychic cyan",
    swatches: ["#080c1c", "#4f8cff", "#67e8f9"],
  },
  {
    id: "kaito",
    name: "Kaito",
    walker: "Kaito Shizuki",
    blurb: "Neon night, cyan steel & magenta signs",
    swatches: ["#080a12", "#22d3ee", "#e879f9"],
  },
  {
    id: "tezzeret",
    name: "Tezzeret",
    walker: "Tezzeret the Seeker",
    blurb: "Etherium brass & cold alloy",
    swatches: ["#0b0d12", "#d4a574", "#7a9eae"],
  },
  {
    id: "winter",
    name: "Winter",
    walker: "Seasonal",
    blurb: "Frost, pine & cranberry — this season only",
    swatches: ["#08111c", "#a5d8ff", "#e0475b"],
    seasonal: "winter",
  },
];

const THEME_ATTR = "data-theme";
const SKIN_ATTR = "data-skin";

const SKIN_IDS = new Set<string>(SKINS.map((s) => s.id));

export function isSkinId(v: unknown): v is SkinId {
  return typeof v === "string" && SKIN_IDS.has(v);
}

/** False for a seasonal skin outside its season. */
export function isSkinAvailable(skin: SkinId, now: Date = new Date()): boolean {
  const season = SKINS.find((s) => s.id === skin)?.seasonal;
  return !season || isSeasonalThemeActive(season, now);
}

/**
 * The skin to actually paint: the chosen one, unless it is a seasonal skin
 * whose season closed — then the skin worn before it, else Classic.
 */
export function effectiveSkin(
  skin: SkinId,
  before: SkinId | null | undefined,
  now: Date = new Date(),
): SkinId {
  if (isSkinAvailable(skin, now)) return skin;
  if (before && isSkinAvailable(before, now)) return before;
  return "classic";
}

/** Skins the picker offers today. */
export function availableSkins(now: Date = new Date()): SkinMeta[] {
  return SKINS.filter((s) => isSkinAvailable(s.id, now));
}

/** Apply dark/light polarity to the document root. Dark = no attribute. */
export function applyTheme(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "light") {
    root.setAttribute(THEME_ATTR, "light");
  } else {
    root.removeAttribute(THEME_ATTR);
  }
  // WebKitGTK (Linux) keys native form controls off the inline color-scheme,
  // not only the CSS property. Skip this and <select> paints Adwaita-light.
  root.style.colorScheme = theme;
}

/** Apply planeswalker accent skin. Classic removes the attribute. */
export function applySkin(skin: SkinId): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (skin === "classic") {
    root.removeAttribute(SKIN_ATTR);
  } else {
    root.setAttribute(SKIN_ATTR, skin);
  }
}

/** Apply both axes (order: skin then mode so light overrides stay correct). */
export function applyAppearance(theme: ThemeMode, skin: SkinId): void {
  applySkin(skin);
  applyTheme(theme);
}

/**
 * Reduce-motion preference: kills count-ups, pulses and long transitions via
 * a root attribute the stylesheet keys off (`[data-reduce-motion]`).
 */
export function applyReduceMotion(on: boolean): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (on) root.setAttribute("data-reduce-motion", "1");
  else root.removeAttribute("data-reduce-motion");
}

/**
 * Read theme + skin from localStorage prefs before React mounts so the first
 * paint doesn't flash the wrong palette.
 */
export function bootThemeFromStorage(): { theme: ThemeMode; skin: SkinId } {
  let theme: ThemeMode = "dark";
  let skin: SkinId = "classic";
  try {
    const raw = localStorage.getItem("bbi.prefs");
    if (raw) {
      const parsed = JSON.parse(raw) as {
        theme?: string;
        skin?: string;
        skinBeforeSeasonal?: string;
      };
      if (parsed.theme === "light") theme = "light";
      if (isSkinId(parsed.skin)) {
        skin = effectiveSkin(
          parsed.skin,
          isSkinId(parsed.skinBeforeSeasonal) ? parsed.skinBeforeSeasonal : null,
        );
      }
    }
  } catch {
    /* ignore */
  }
  applyAppearance(theme, skin);
  return { theme, skin };
}
