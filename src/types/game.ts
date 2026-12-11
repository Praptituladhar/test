export type GamePhase = 'TITLE' | 'EXPLORE' | 'MARIO_RUN' | 'BATTLE' | 'VICTORY' | 'DEFEAT';

export type ZoneId =
  | 'HOME'
  | 'COMMUTE'
  | 'OFFICE_EXTERIOR'
  | 'OFFICE_DEV'
  | 'OFFICE_WAR_ROOM';

export type MarioStageId =
  | 'world_1_1'
  | 'world_1_2'
  | 'world_1_3'
  | 'world_1_4'
  | 'world_2_1'
  | 'world_2_2'
  | 'world_2_3'
  | 'world_2_4';

export interface MarioStageDefinition {
  id: MarioStageId;
  worldCode: string;
  shortCode: string;
  title: string;
  subtitle: string;
  theme:
    | 'home_morning'
    | 'commute'
    | 'tower_sky'
    | 'dev_floor'
    | 'pipe_world'
    | 'qa_lab'
    | 'server_dungeon'
    | 'boss_castle';
  startSign: string;
  goalSign: string;
  linkedBossId?: string;
  linkedZone: ZoneId;
  enemyLabels: string[];
  questionRewards: string[];
  teammate1: { name: string; image: string; cheer: string };
  teammate2: { name: string; image: string; cheer: string };
  taskSteps: [string, string, string];
  requiredBugsForBonus: number;
}

export type ItemCategory = 'weapon' | 'armor' | 'accessory' | 'consumable' | 'key';

export type PixelIconId =
  | 'keyboard_basic'
  | 'keyboard_mech'
  | 'hotfix_blade'
  | 'vim_katana'
  | 'white_tee'
  | 'hoodie'
  | 'headphones'
  | 'ts_aegis'
  | 'gold_chain'
  | 'duck_charm'
  | 'senior_badge'
  | 'espresso'
  | 'chai'
  | 'samosa'
  | 'rubber_duck'
  | 'scroll'
  | 'cold_brew'
  | 'id_card'
  | 'release_key';

export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  icon: PixelIconId;
  description: string;
  price?: number;
  atkBonus?: number;
  defBonus?: number;
  critBonus?: number;
  maxHpBonus?: number;
  maxMpBonus?: number;
  healHp?: number;
  healMp?: number;
  damageBoss?: number;
  stunBossTurns?: number;
  fullHealHp?: boolean;
  battleOnly?: boolean;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export interface EquipmentSlots {
  weapon: string | null;
  armor: string | null;
  accessory: string | null;
}

export interface SkillDefinition {
  id: string;
  name: string;
  mpCost: number;
  minLevel: number;
  description: string;
  kind: 'damage' | 'debuff_damage' | 'shield' | 'heal' | 'ultimate';
  multiplier?: number;
  shieldAmount?: number;
  healAmount?: number;
  breaksShield?: number;
}

export interface BossMove {
  name: string;
  description: string;
  damage: number;
  type: 'attack' | 'heavy' | 'drain_mp' | 'buff_shield' | 'multi';
  shieldGain?: number;
  mpDrain?: number;
}

export interface BossDefinition {
  id: string;
  name: string;
  title: string;
  zone: ZoneId;
  maxHp: number;
  maxShield: number;
  xpReward: number;
  goldReward: number;
  dropItems: string[];
  spriteType: 'merge_hydra' | 'null_phantom' | 'loop_leviathan' | 'chief_architect';
  weaknessHint: string;
  introDialogue: string;
  phase2Dialogue?: string;
  defeatDialogue: string;
  moves: BossMove[];
  phase2Moves?: BossMove[];
}

export type HotspotKind = 'loot' | 'npc' | 'shop' | 'boss' | 'portal' | 'rest';

export type NpcSpriteId = 'qa_puffer' | 'qa_olive' | 'dev_partner' | 'qa_maroon';

export interface WorldHotspot {
  id: string;
  label: string;
  kind: HotspotKind;
  x: number; // percentage 8..92
  y: number; // percentage 35..86
  targetZone?: ZoneId;
  spawnX?: number;
  spawnY?: number;
  bossId?: string;
  shopId?: 'chai_stall' | 'vending_machine';
  npcId?: NpcSpriteId;
  speakerName?: string;
  portraitImage?: string;
  repeatMpHeal?: number;
  lootItems?: { itemId: string; quantity: number; gold?: number }[];
  requiresItemId?: string;
  requiresDefeatedBossIds?: string[];
  lockedMessage?: string;
  dialogue: string;
  collectedDialogue?: string;
}

export interface ZoneDefinition {
  id: ZoneId;
  name: string;
  timeLabel: string;
  subtitle: string;
  backdropImage?: string;
  customInterior?: 'OFFICE_DEV' | 'OFFICE_WAR_ROOM';
  walkBounds: { minX: number; maxX: number; minY: number; maxY: number };
  defaultSpawn: { x: number; y: number };
  hotspots: WorldHotspot[];
}

export interface PlayerProgress {
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  mp: number;
  gold: number;
  zone: ZoneId;
  x: number;
  y: number;
  facing: 'left' | 'right';
  equipment: EquipmentSlots;
  inventory: InventoryEntry[];
  collectedHotspots: string[];
  defeatedBosses: string[];
  clearedMarioStages?: MarioStageId[];
  totalTurns: number;
  startedAt: number;
}

export interface CompletedRunRecord {
  id: string;
  dateIso: string;
  rank: 'S' | 'A' | 'B';
  level: number;
  totalTurns: number;
  gold: number;
  durationSec: number;
}

export interface FloatingDamageText {
  id: number;
  target: 'hero' | 'boss';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'mp' | 'shield' | 'status';
}
