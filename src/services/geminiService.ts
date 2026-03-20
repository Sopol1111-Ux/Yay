import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateCreativeMechanics(theme: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Suggest 3 unique and creative game mechanics for a Minecraft Hide and Seek add-on with the theme: "${theme}". 
    For each mechanic, provide a name and a short description of how it would work in Minecraft Bedrock Edition (using commands or behavior packs).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["name", "description"],
        },
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
}

export function generateManifest(name: string, description: string) {
  const uuid1 = crypto.randomUUID();
  const uuid2 = crypto.randomUUID();
  
  return JSON.stringify({
    format_version: 2,
    header: {
      name: name,
      description: description,
      uuid: uuid1,
      version: [1, 0, 0],
      min_engine_version: [1, 19, 0]
    },
    modules: [
      {
        type: "data",
        uuid: uuid2,
        version: [1, 0, 0]
      }
    ]
  }, null, 2);
}

export function generateFunctions(rules: any) {
  const totalSeconds = rules.gameDuration * 60;
  const hideSeconds = rules.seekerWaitTime;

  return `
# ==========================================
# HIDE & SEEK PRO SYSTEM (BEDROCK EDITION)
# ==========================================

# --- SETUP (Run once or on world join) ---
# scoreboard objectives add hs_timer dummy "Time Remaining"
# scoreboard objectives add hs_lives dummy "Lives"
# scoreboard objectives add hs_state dummy "Game State"
# scoreboard objectives add hs_hiders dummy "Hider Count"
# scoreboard objectives add hs_seekers dummy "Seeker Count"

# --- GAME START (Auto-start logic) ---
# tag @a[tag=!playing] add playing
# execute as @a[tag=playing, c=1] run tag @s add seeker
# tag @a[tag=playing, tag=!seeker] add hider
# scoreboard players set @a[tag=hider] hs_lives ${rules.hiderLives}
# scoreboard players set global hs_timer ${totalSeconds}
# scoreboard players set global hs_state 1

# --- PHASE 1: HIDING (1 MIN) ---
# execute if score global hs_state matches 1 run title @a title "เริ่มเกม! ซ่อนตัว!"
# effect @a[tag=seeker] blindness 1 0 true
# effect @a[tag=seeker] slowness 1 255 true
# give @a[tag=seeker] golden_sword 1
# effect @a[tag=hider] speed 1 1 true
# effect @a[tag=hider] invisibility 1 0 true

# --- PHASE 2: SEEKING ---
# execute if score global hs_timer matches ${totalSeconds - hideSeconds} run title @a title "เริ่มหา!"
# execute if score global hs_timer matches ..${totalSeconds - hideSeconds} as @a[tag=hider] run effect @s slowness 1 255 true
# execute if score global hs_timer matches ..${totalSeconds - hideSeconds} as @a[tag=hider] run effect @s jump_boost 1 255 true
# execute if score global hs_timer matches ..${totalSeconds - hideSeconds} as @a[tag=hider] run effect @s mining_fatigue 1 255 true

# --- COMBAT: PROXIMITY CHECK ---
# execute as @a[tag=seeker] at @s as @a[tag=hider, r=${rules.combatRadius}] run scoreboard players remove @s hs_lives 1
# execute as @a[tag=seeker] at @s as @a[tag=hider, r=${rules.combatRadius}] run effect @a[tag=seeker, c=1] blindness 5 0 true
# execute as @a[tag=seeker] at @s as @a[tag=hider, r=${rules.combatRadius}] run effect @s speed 5 1 true

# --- DEATH / SPECTATOR ---
# execute as @a[tag=hider, score_hs_lives_min=0, score_hs_lives=0] run tag @s add dead
# execute as @a[tag=dead] run gamemode spectator @s
# execute as @a[tag=dead] run effect @s invisibility 1 0 true
# tag @a[tag=dead] remove hider

# --- SOUND SYSTEM ---
# execute as @a[tag=seeker] at @s if entity @a[tag=hider, r=${rules.proximitySoundRadius}] run playsound random.orb @s

# --- WIN CONDITIONS ---
# execute if score global hs_timer matches 0 run title @a title "คนซ่อนชนะ!"
# execute if score global hs_hiders matches 0 run title @a title "คนหาชนะ!"

# --- RESET & RESTART ---
# execute if score global hs_state matches 3 run kill @a
# execute if score global hs_state matches 3 run scoreboard objectives remove hs_timer
# ... and so on ...
  `.trim();
}
