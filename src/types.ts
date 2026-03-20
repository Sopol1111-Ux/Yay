export interface GameRules {
  seekerWaitTime: number; // seconds
  gameDuration: number; // minutes
  hiderLives: number;
  combatRadius: number;
  hintCooldown: number;
  proximitySoundRadius: number;
}

export interface PlayerRole {
  name: string;
  abilities: string[];
  items: string[];
}

export interface AddonConfig {
  name: string;
  description: string;
  rules: GameRules;
  hider: PlayerRole;
  seeker: PlayerRole;
}

export const ADVANCED_PRESET: AddonConfig = {
  name: "Pro Hide & Seek",
  description: "Advanced system with proximity combat, lives, and auto-restart.",
  rules: {
    seekerWaitTime: 60,
    gameDuration: 6,
    hiderLives: 3,
    combatRadius: 2,
    hintCooldown: 1, // uses
    proximitySoundRadius: 10,
  },
  hider: {
    name: "Hider",
    abilities: ["Speed", "Invisibility (Phase 1)", "Slowness 255 (Phase 2)"],
    items: [],
  },
  seeker: {
    name: "Seeker",
    abilities: ["Blindness (Phase 1)", "Slowness 255 (Phase 1)"],
    items: ["Golden Sword"],
  },
};

export const DEFAULT_CONFIG: AddonConfig = ADVANCED_PRESET;
