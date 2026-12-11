import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  FastForward,
  Flag,
  RotateCcw,
  ShoppingBag,
  Swords,
} from 'lucide-react';
import { BOSSES, GAME_ASSETS, ITEMS, MARIO_STAGES } from '../data/gameData';
import { MarioStageDefinition, MarioStageId } from '../types/game';
import { retroAudio } from '../utils/retroAudio';

export interface MarioRunRewards {
  stageId: MarioStageId;
  goldEarned: number;
  xpEarned: number;
  bugsStomped: number;
  blocksHit: number;
  itemsFound: string[];
  reachedGoal: boolean;
}

interface MarioRunStageProps {
  stageId: MarioStageId;
  bossAlreadyDefeated: boolean;
  isFinalStage: boolean;
  useCartoonStyle: boolean;
  onComplete: (rewards: MarioRunRewards, launchBoss: boolean) => void;
  onOpenShop: () => void;
}

interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'question' | 'brick';
  hit: boolean;
  bumpOffset: number;
  rewardItem?: string;
}

interface Pipe {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Coin {
  x: number;
  y: number;
  collected: boolean;
}

interface BugEnemy {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  label: string;
  alive: boolean;
  squishTimer: number;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const CANVAS_W = 960;
const CANVAS_H = 460;
const GROUND_Y = 392;
const WORLD_W = 3080;
const FLAG_X = 2750;

function makeBlock(x: number, y: number, kind: 'question' | 'brick', rewardItem?: string): Block {
  return { x, y, w: 44, h: 44, kind, hit: false, bumpOffset: 0, rewardItem };
}

function makeStaircase(startX: number, steps: number): Block[] {
  return Array.from({ length: steps }).flatMap((_, step) =>
    Array.from({ length: step + 1 }).map((__, row) =>
      makeBlock(startX + step * 44, GROUND_Y - (row + 1) * 44, 'brick')
    )
  );
}

function makeCoinArc(centerX: number, peakY: number, count = 3): Coin[] {
  if (count === 3) {
    return [
      { x: centerX - 36, y: peakY + 26, collected: false },
      { x: centerX, y: peakY, collected: false },
      { x: centerX + 36, y: peakY + 26, collected: false },
    ];
  }
  return Array.from({ length: count }).map((_, i) => ({
    x: centerX - ((count - 1) * 34) / 2 + i * 34,
    y: peakY + Math.abs(i - (count - 1) / 2) * 14,
    collected: false,
  }));
}

function makeCoinRow(startX: number, y: number, count: number, gap = 42): Coin[] {
  return Array.from({ length: count }).map((_, i) => ({
    x: startX + i * gap,
    y,
    collected: false,
  }));
}

function buildLevelForStage(stage: MarioStageDefinition) {
  const r = stage.questionRewards;
  const labels = stage.enemyLabels;

  let blocks: Block[] = [];
  let pipes: Pipe[] = [];
  let coins: Coin[] = [];
  let enemies: BugEnemy[] = [];

  if (stage.theme === 'home_morning') {
    // 1-1: Friendly warm-up dash from Home to Bus Stop
    blocks = [
      makeBlock(280, 272, 'question', r[0]),
      makeBlock(324, 272, 'brick'),
      makeBlock(368, 272, 'question', r[1]),
      makeBlock(412, 272, 'brick'),
      makeBlock(760, 268, 'question', r[2]),
      makeBlock(804, 268, 'brick'),
      makeBlock(848, 268, 'question'),
      makeBlock(1250, 260, 'brick'),
      makeBlock(1294, 260, 'question', r[3]),
      makeBlock(1338, 260, 'brick'),
      makeBlock(1720, 256, 'question', r[4]),
      makeBlock(1764, 256, 'brick'),
      makeBlock(1808, 256, 'question'),
      makeBlock(2140, 268, 'brick'),
      makeBlock(2184, 268, 'question'),
      ...makeStaircase(2470, 3),
    ];
    pipes = [
      { x: 560, y: GROUND_Y - 50, w: 62, h: 50 },
      { x: 1060, y: GROUND_Y - 56, w: 62, h: 56 },
      { x: 1540, y: GROUND_Y - 54, w: 62, h: 54 },
      { x: 2010, y: GROUND_Y - 60, w: 62, h: 60 },
    ];
    coins = [
      ...makeCoinRow(300, 220, 4),
      ...makeCoinArc(591, 256),
      ...makeCoinArc(1091, 252),
      ...makeCoinRow(1272, 208, 3),
      ...makeCoinArc(1571, 254),
      ...makeCoinArc(2041, 248),
      ...makeCoinRow(2260, 330, 3),
    ];
    enemies = [
      { id: 1, x: 470, y: GROUND_Y - 36, w: 38, h: 36, vx: -54, minX: 280, maxX: 540, label: labels[0] ?? 'ALARM', alive: true, squishTimer: 0 },
      { id: 2, x: 920, y: GROUND_Y - 36, w: 38, h: 36, vx: -60, minX: 650, maxX: 1030, label: labels[1] ?? 'TYPO', alive: true, squishTimer: 0 },
      { id: 3, x: 1380, y: GROUND_Y - 36, w: 38, h: 36, vx: 58, minX: 1160, maxX: 1510, label: labels[2] ?? 'SNOOZE', alive: true, squishTimer: 0 },
      { id: 4, x: 1850, y: GROUND_Y - 36, w: 38, h: 36, vx: -64, minX: 1640, maxX: 1980, label: labels[3] ?? 'SLEEP', alive: true, squishTimer: 0 },
      { id: 5, x: 2290, y: GROUND_Y - 36, w: 38, h: 36, vx: -60, minX: 2100, maxX: 2430, label: labels[4] ?? 'LATE', alive: true, squishTimer: 0 },
    ];
  } else if (stage.theme === 'commute') {
    // 1-2: Classic Chai Street Sprint with double-tier coin bridges
    blocks = [
      makeBlock(300, 266, 'question', r[0]),
      makeBlock(344, 266, 'brick'),
      makeBlock(388, 266, 'question', r[1]),
      makeBlock(432, 266, 'brick'),
      makeBlock(366, 154, 'question', r[2]),

      makeBlock(840, 256, 'brick'),
      makeBlock(884, 256, 'question'),
      makeBlock(928, 256, 'brick'),
      makeBlock(972, 256, 'question', r[3]),

      makeBlock(1300, 272, 'brick'),
      makeBlock(1344, 272, 'question'),
      makeBlock(1388, 272, 'brick'),
      makeBlock(1500, 196, 'brick'),
      makeBlock(1544, 196, 'question', r[4]),
      makeBlock(1588, 196, 'brick'),

      makeBlock(1990, 262, 'question'),
      makeBlock(2034, 262, 'brick'),
      makeBlock(2078, 262, 'question'),
      makeBlock(2122, 262, 'brick'),
      ...makeStaircase(2450, 4),
    ];
    pipes = [
      { x: 620, y: GROUND_Y - 58, w: 62, h: 58 },
      { x: 1120, y: GROUND_Y - 70, w: 62, h: 70 },
      { x: 1750, y: GROUND_Y - 64, w: 62, h: 64 },
      { x: 2270, y: GROUND_Y - 72, w: 62, h: 72 },
    ];
    coins = [
      ...makeCoinArc(651, 250),
      ...makeCoinRow(862, 208, 3, 44),
      ...makeCoinArc(1151, 238),
      ...makeCoinRow(1522, 148, 3, 44),
      ...makeCoinArc(1781, 242),
      ...makeCoinRow(2012, 210, 3, 44),
      ...makeCoinArc(2301, 232),
    ];
    enemies = [
      { id: 1, x: 500, y: GROUND_Y - 36, w: 38, h: 36, vx: -62, minX: 290, maxX: 595, label: labels[0] ?? '404', alive: true, squishTimer: 0 },
      { id: 2, x: 930, y: GROUND_Y - 36, w: 38, h: 36, vx: -72, minX: 710, maxX: 1090, label: labels[1] ?? 'GIT', alive: true, squishTimer: 0 },
      { id: 3, x: 1340, y: GROUND_Y - 36, w: 38, h: 36, vx: 72, minX: 1210, maxX: 1710, label: labels[2] ?? 'DIFF', alive: true, squishTimer: 0 },
      { id: 4, x: 1610, y: GROUND_Y - 36, w: 38, h: 36, vx: -78, minX: 1220, maxX: 1720, label: labels[3] ?? 'HEAD', alive: true, squishTimer: 0 },
      { id: 5, x: 1960, y: GROUND_Y - 36, w: 38, h: 36, vx: -74, minX: 1840, maxX: 2240, label: labels[4] ?? 'LAG', alive: true, squishTimer: 0 },
      { id: 6, x: 2160, y: GROUND_Y - 36, w: 38, h: 36, vx: 68, minX: 1850, maxX: 2240, label: labels[5] ?? 'RUSH', alive: true, squishTimer: 0 },
    ];
  } else if (stage.theme === 'tower_sky') {
    // 1-3: Staggered Concrete Balconies of the 5-Story Office Tower!
    blocks = [
      // Balcony Tier 1
      makeBlock(290, 290, 'brick'),
      makeBlock(334, 290, 'question', r[0]),
      makeBlock(378, 290, 'brick'),
      // Balcony Tier 2 (Higher!)
      makeBlock(520, 214, 'brick'),
      makeBlock(564, 214, 'question', r[1]),
      makeBlock(608, 214, 'brick'),
      // Balcony Tier 3 (High Sky Deck)
      makeBlock(790, 158, 'brick'),
      makeBlock(834, 158, 'question', r[2]),
      makeBlock(878, 158, 'brick'),
      // Mid-level balcony bridge
      makeBlock(1100, 260, 'brick'),
      makeBlock(1144, 260, 'question'),
      makeBlock(1188, 260, 'brick'),
      makeBlock(1232, 260, 'brick'),
      // Ascending twin balconies
      makeBlock(1440, 200, 'brick'),
      makeBlock(1484, 200, 'question', r[3]),
      makeBlock(1528, 200, 'brick'),
      makeBlock(1740, 266, 'brick'),
      makeBlock(1784, 266, 'question'),
      makeBlock(1828, 266, 'brick'),
      // High sky vault
      makeBlock(2010, 190, 'brick'),
      makeBlock(2054, 190, 'question', r[4]),
      makeBlock(2098, 190, 'brick'),
      makeBlock(2142, 190, 'brick'),
      ...makeStaircase(2450, 4),
    ];
    pipes = [
      { x: 980, y: GROUND_Y - 62, w: 62, h: 62 },
      { x: 1620, y: GROUND_Y - 68, w: 62, h: 68 },
      { x: 2270, y: GROUND_Y - 64, w: 62, h: 64 },
    ];
    coins = [
      ...makeCoinRow(312, 240, 3, 44),
      ...makeCoinRow(542, 166, 3, 44),
      ...makeCoinRow(812, 112, 3, 44),
      ...makeCoinArc(1011, 248),
      ...makeCoinRow(1122, 212, 4, 42),
      ...makeCoinRow(1462, 152, 3, 44),
      ...makeCoinArc(1651, 240),
      ...makeCoinRow(2032, 142, 4, 42),
    ];
    enemies = [
      { id: 1, x: 480, y: GROUND_Y - 36, w: 38, h: 36, vx: -68, minX: 280, maxX: 950, label: labels[0] ?? 'BADGE', alive: true, squishTimer: 0 },
      { id: 2, x: 840, y: GROUND_Y - 36, w: 38, h: 36, vx: 72, minX: 500, maxX: 950, label: labels[1] ?? 'WIFI', alive: true, squishTimer: 0 },
      { id: 3, x: 1260, y: GROUND_Y - 36, w: 38, h: 36, vx: -76, minX: 1070, maxX: 1590, label: labels[2] ?? 'GATE', alive: true, squishTimer: 0 },
      { id: 4, x: 1500, y: GROUND_Y - 36, w: 38, h: 36, vx: 70, minX: 1080, maxX: 1590, label: labels[3] ?? 'SCAN', alive: true, squishTimer: 0 },
      { id: 5, x: 1880, y: GROUND_Y - 36, w: 38, h: 36, vx: -78, minX: 1710, maxX: 2240, label: labels[4] ?? 'PING', alive: true, squishTimer: 0 },
      { id: 6, x: 2140, y: GROUND_Y - 36, w: 38, h: 36, vx: 74, minX: 1720, maxX: 2240, label: labels[5] ?? 'AUTH', alive: true, squishTimer: 0 },
    ];
  } else if (stage.theme === 'dev_floor') {
    // 1-4: Dual-deck neon UI code platforms leading to NullPointer Phantom
    blocks = [
      makeBlock(290, 266, 'brick'),
      makeBlock(334, 266, 'question', r[0]),
      makeBlock(378, 266, 'brick'),
      makeBlock(422, 266, 'question', r[1]),
      makeBlock(520, 174, 'brick'),
      makeBlock(564, 174, 'question', r[2]),
      makeBlock(608, 174, 'brick'),

      makeBlock(880, 262, 'question'),
      makeBlock(924, 262, 'brick'),
      makeBlock(968, 262, 'question', r[3]),
      makeBlock(1012, 262, 'brick'),

      makeBlock(1280, 272, 'brick'),
      makeBlock(1324, 272, 'brick'),
      makeBlock(1368, 272, 'question'),
      makeBlock(1412, 272, 'brick'),
      makeBlock(1456, 184, 'question', r[4]),
      makeBlock(1500, 184, 'brick'),
      makeBlock(1544, 184, 'question'),

      makeBlock(1940, 256, 'brick'),
      makeBlock(1984, 256, 'question'),
      makeBlock(2028, 256, 'brick'),
      makeBlock(2072, 256, 'question'),
      ...makeStaircase(2440, 4),
    ];
    pipes = [
      { x: 700, y: GROUND_Y - 64, w: 62, h: 64 },
      { x: 1140, y: GROUND_Y - 72, w: 62, h: 72 },
      { x: 1740, y: GROUND_Y - 66, w: 62, h: 66 },
      { x: 2250, y: GROUND_Y - 74, w: 62, h: 74 },
    ];
    coins = [
      ...makeCoinRow(530, 128, 3, 44),
      ...makeCoinArc(731, 246),
      ...makeCoinRow(900, 212, 3, 44),
      ...makeCoinArc(1171, 236),
      ...makeCoinRow(1470, 138, 3, 44),
      ...makeCoinArc(1771, 242),
      ...makeCoinRow(1960, 206, 4, 42),
      ...makeCoinArc(2281, 232),
    ];
    enemies = [
      { id: 1, x: 480, y: GROUND_Y - 36, w: 38, h: 36, vx: -72, minX: 280, maxX: 675, label: labels[0] ?? 'NULL', alive: true, squishTimer: 0 },
      { id: 2, x: 960, y: GROUND_Y - 36, w: 38, h: 36, vx: -80, minX: 790, maxX: 1110, label: labels[1] ?? 'NaN', alive: true, squishTimer: 0 },
      { id: 3, x: 1320, y: GROUND_Y - 36, w: 38, h: 36, vx: 82, minX: 1230, maxX: 1710, label: labels[2] ?? 'CSS', alive: true, squishTimer: 0 },
      { id: 4, x: 1620, y: GROUND_Y - 36, w: 38, h: 36, vx: -86, minX: 1240, maxX: 1710, label: labels[3] ?? 'DOM', alive: true, squishTimer: 0 },
      { id: 5, x: 1960, y: GROUND_Y - 36, w: 38, h: 36, vx: -82, minX: 1830, maxX: 2220, label: labels[4] ?? 'ERR', alive: true, squishTimer: 0 },
      { id: 6, x: 2150, y: GROUND_Y - 36, w: 38, h: 36, vx: 78, minX: 1840, maxX: 2220, label: labels[5] ?? 'PROP', alive: true, squishTimer: 0 },
    ];
  } else if (stage.theme === 'pipe_world') {
    // 2-1: Classic Mario Pipe Land — 7 rhythmic emerald warp pipes + overhead `?` bridges!
    blocks = [
      makeBlock(260, 260, 'question', r[0]),
      makeBlock(304, 260, 'brick'),
      makeBlock(680, 210, 'brick'),
      makeBlock(724, 210, 'question', r[1]),
      makeBlock(768, 210, 'brick'),
      makeBlock(1180, 200, 'question', r[2]),
      makeBlock(1224, 200, 'brick'),
      makeBlock(1268, 200, 'question'),
      makeBlock(1670, 212, 'brick'),
      makeBlock(1714, 212, 'question', r[3]),
      makeBlock(1758, 212, 'brick'),
      makeBlock(2130, 208, 'question', r[4]),
      makeBlock(2174, 208, 'brick'),
      ...makeStaircase(2460, 4),
    ];
    pipes = [
      { x: 430, y: GROUND_Y - 54, w: 62, h: 54 },
      { x: 610, y: GROUND_Y - 78, w: 62, h: 78 },
      { x: 920, y: GROUND_Y - 62, w: 62, h: 62 },
      { x: 1100, y: GROUND_Y - 88, w: 62, h: 88 },
      { x: 1440, y: GROUND_Y - 68, w: 62, h: 68 },
      { x: 1890, y: GROUND_Y - 86, w: 62, h: 86 },
      { x: 2290, y: GROUND_Y - 64, w: 62, h: 64 },
    ];
    coins = [
      ...makeCoinArc(461, 254),
      ...makeCoinArc(641, 226),
      ...makeCoinArc(951, 246),
      ...makeCoinArc(1131, 216),
      ...makeCoinArc(1471, 240),
      ...makeCoinRow(1692, 162, 3, 44),
      ...makeCoinArc(1921, 218),
      ...makeCoinArc(2321, 244),
    ];
    enemies = [
      { id: 1, x: 520, y: GROUND_Y - 36, w: 38, h: 36, vx: -68, minX: 498, maxX: 590, label: labels[0] ?? 'CORS', alive: true, squishTimer: 0 },
      { id: 2, x: 800, y: GROUND_Y - 36, w: 38, h: 36, vx: -78, minX: 690, maxX: 895, label: labels[1] ?? '401', alive: true, squishTimer: 0 },
      { id: 3, x: 1290, y: GROUND_Y - 36, w: 38, h: 36, vx: 80, minX: 1185, maxX: 1415, label: labels[2] ?? 'JSON', alive: true, squishTimer: 0 },
      { id: 4, x: 1650, y: GROUND_Y - 36, w: 38, h: 36, vx: -84, minX: 1525, maxX: 1865, label: labels[3] ?? 'SQL', alive: true, squishTimer: 0 },
      { id: 5, x: 1790, y: GROUND_Y - 36, w: 38, h: 36, vx: 76, minX: 1530, maxX: 1865, label: labels[4] ?? 'RATE', alive: true, squishTimer: 0 },
      { id: 6, x: 2110, y: GROUND_Y - 36, w: 38, h: 36, vx: -82, minX: 1980, maxX: 2265, label: labels[5] ?? '502', alive: true, squishTimer: 0 },
    ];
  } else if (stage.theme === 'qa_lab') {
    // 2-2: QA Regression Gauntlet — stepped QA checkpoints & mid-air coin vaults
    blocks = [
      makeBlock(280, 276, 'question', r[0]),
      makeBlock(324, 276, 'brick'),
      makeBlock(368, 232, 'question', r[1]),
      makeBlock(412, 232, 'brick'),
      makeBlock(456, 188, 'question', r[2]),

      // Mid-air QA vault
      makeBlock(820, 266, 'brick'),
      makeBlock(864, 266, 'question'),
      makeBlock(908, 266, 'brick'),
      makeBlock(952, 266, 'question', r[3]),
      makeBlock(864, 152, 'brick'),
      makeBlock(908, 152, 'question'),
      makeBlock(952, 152, 'brick'),

      // Stepped QA blocks
      makeBlock(1360, 268, 'brick'),
      makeBlock(1404, 268, 'question'),
      makeBlock(1448, 224, 'brick'),
      makeBlock(1492, 224, 'question', r[4]),
      makeBlock(1536, 180, 'brick'),
      makeBlock(1580, 180, 'question'),

      makeBlock(1980, 258, 'question'),
      makeBlock(2024, 258, 'brick'),
      makeBlock(2068, 258, 'question'),
      makeBlock(2112, 258, 'brick'),
      ...makeStaircase(2430, 4),
    ];
    pipes = [
      { x: 640, y: GROUND_Y - 68, w: 62, h: 68 },
      { x: 1170, y: GROUND_Y - 72, w: 62, h: 72 },
      { x: 1790, y: GROUND_Y - 76, w: 62, h: 76 },
      { x: 2260, y: GROUND_Y - 68, w: 62, h: 68 },
    ];
    coins = [
      ...makeCoinRow(310, 144, 4, 44),
      ...makeCoinArc(671, 240),
      ...makeCoinRow(868, 108, 3, 44),
      ...makeCoinArc(1201, 236),
      ...makeCoinRow(1460, 134, 4, 42),
      ...makeCoinArc(1821, 232),
      ...makeCoinRow(2000, 208, 4, 42),
    ];
    enemies = [
      { id: 1, x: 520, y: GROUND_Y - 36, w: 38, h: 36, vx: -78, minX: 280, maxX: 615, label: labels[0] ?? 'FLAKY', alive: true, squishTimer: 0 },
      { id: 2, x: 860, y: GROUND_Y - 36, w: 38, h: 36, vx: 82, minX: 730, maxX: 1140, label: labels[1] ?? 'EDGE', alive: true, squishTimer: 0 },
      { id: 3, x: 1060, y: GROUND_Y - 36, w: 38, h: 36, vx: -86, minX: 740, maxX: 1140, label: labels[2] ?? 'CASE', alive: true, squishTimer: 0 },
      { id: 4, x: 1440, y: GROUND_Y - 36, w: 38, h: 36, vx: -84, minX: 1260, maxX: 1760, label: labels[3] ?? 'MOCK', alive: true, squishTimer: 0 },
      { id: 5, x: 1680, y: GROUND_Y - 36, w: 38, h: 36, vx: 80, minX: 1270, maxX: 1760, label: labels[4] ?? 'FAIL', alive: true, squishTimer: 0 },
      { id: 6, x: 2060, y: GROUND_Y - 36, w: 38, h: 36, vx: -88, minX: 1880, maxX: 2230, label: labels[5] ?? 'WARN', alive: true, squishTimer: 0 },
    ];
  } else if (stage.theme === 'server_dungeon') {
    // 2-3: Underground Server Dungeon with ceiling beams & steel pipes
    blocks = [
      // Underground dungeon ceiling bricks
      ...Array.from({ length: 14 }).map((_, i) => makeBlock(340 + i * 160, 88, 'brick')),
      makeBlock(300, 262, 'question', r[0]),
      makeBlock(344, 262, 'brick'),
      makeBlock(388, 262, 'question', r[1]),
      makeBlock(432, 262, 'brick'),

      makeBlock(820, 248, 'brick'),
      makeBlock(864, 248, 'question', r[2]),
      makeBlock(908, 248, 'brick'),
      makeBlock(952, 248, 'question'),

      makeBlock(1290, 268, 'brick'),
      makeBlock(1334, 268, 'question', r[3]),
      makeBlock(1378, 268, 'brick'),
      makeBlock(1490, 198, 'brick'),
      makeBlock(1534, 198, 'question', r[4]),
      makeBlock(1578, 198, 'brick'),

      makeBlock(1960, 256, 'question'),
      makeBlock(2004, 256, 'brick'),
      makeBlock(2048, 256, 'question'),
      makeBlock(2092, 256, 'brick'),
      ...makeStaircase(2430, 4),
    ];
    pipes = [
      { x: 610, y: GROUND_Y - 70, w: 62, h: 70 },
      { x: 1110, y: GROUND_Y - 82, w: 62, h: 82 },
      { x: 1740, y: GROUND_Y - 74, w: 62, h: 74 },
      { x: 2250, y: GROUND_Y - 82, w: 62, h: 82 },
    ];
    coins = [
      ...makeCoinArc(641, 236),
      ...makeCoinRow(842, 198, 3, 44),
      ...makeCoinArc(1141, 224),
      ...makeCoinRow(1512, 152, 3, 44),
      ...makeCoinArc(1771, 232),
      ...makeCoinRow(1982, 206, 4, 42),
      ...makeCoinArc(2281, 224),
    ];
    enemies = [
      { id: 1, x: 490, y: GROUND_Y - 36, w: 38, h: 36, vx: -84, minX: 280, maxX: 585, label: labels[0] ?? '500', alive: true, squishTimer: 0 },
      { id: 2, x: 890, y: GROUND_Y - 36, w: 38, h: 36, vx: -90, minX: 700, maxX: 1080, label: labels[1] ?? 'LOOP', alive: true, squishTimer: 0 },
      { id: 3, x: 1320, y: GROUND_Y - 36, w: 38, h: 36, vx: 88, minX: 1200, maxX: 1710, label: labels[2] ?? 'MEM', alive: true, squishTimer: 0 },
      { id: 4, x: 1620, y: GROUND_Y - 36, w: 38, h: 36, vx: -94, minX: 1210, maxX: 1710, label: labels[3] ?? 'OOM', alive: true, squishTimer: 0 },
      { id: 5, x: 1940, y: GROUND_Y - 36, w: 38, h: 36, vx: -90, minX: 1830, maxX: 2220, label: labels[4] ?? 'CPU', alive: true, squishTimer: 0 },
      { id: 6, x: 2140, y: GROUND_Y - 36, w: 38, h: 36, vx: 86, minX: 1840, maxX: 2220, label: labels[5] ?? 'SYNC', alive: true, squishTimer: 0 },
    ];
  } else {
    // 2-4: Floor 5 Final Boss Castle — Crimson Curtain & Golden Balloon Gauntlet!
    blocks = [
      makeBlock(280, 266, 'question', r[0]),
      makeBlock(324, 266, 'brick'),
      makeBlock(368, 266, 'question', r[1]),
      makeBlock(412, 266, 'brick'),
      makeBlock(346, 152, 'question', r[2]),

      makeBlock(800, 250, 'brick'),
      makeBlock(844, 250, 'question', r[3]),
      makeBlock(888, 250, 'brick'),
      makeBlock(932, 250, 'question'),
      makeBlock(976, 250, 'brick'),

      makeBlock(1300, 264, 'brick'),
      makeBlock(1344, 264, 'question'),
      makeBlock(1388, 264, 'brick'),
      makeBlock(1480, 184, 'brick'),
      makeBlock(1524, 184, 'question', r[4]),
      makeBlock(1568, 184, 'brick'),

      makeBlock(1940, 246, 'question'),
      makeBlock(1984, 246, 'brick'),
      makeBlock(2028, 246, 'question'),
      makeBlock(2072, 246, 'brick'),
      makeBlock(2116, 246, 'question'),
      ...makeStaircase(2406, 5),
    ];
    pipes = [
      { x: 590, y: GROUND_Y - 72, w: 62, h: 72 },
      { x: 1120, y: GROUND_Y - 84, w: 62, h: 84 },
      { x: 1730, y: GROUND_Y - 78, w: 62, h: 78 },
      { x: 2230, y: GROUND_Y - 86, w: 62, h: 86 },
    ];
    coins = [
      ...makeCoinArc(621, 232),
      ...makeCoinRow(822, 200, 4, 44),
      ...makeCoinArc(1151, 222),
      ...makeCoinRow(1502, 138, 3, 44),
      ...makeCoinArc(1761, 228),
      ...makeCoinRow(1962, 196, 4, 44),
      ...makeCoinArc(2261, 220),
    ];
    enemies = [
      { id: 1, x: 480, y: GROUND_Y - 36, w: 38, h: 36, vx: -86, minX: 280, maxX: 565, label: labels[0] ?? 'PR!', alive: true, squishTimer: 0 },
      { id: 2, x: 920, y: GROUND_Y - 36, w: 38, h: 36, vx: -94, minX: 680, maxX: 1090, label: labels[1] ?? 'SCOPE', alive: true, squishTimer: 0 },
      { id: 3, x: 1320, y: GROUND_Y - 36, w: 38, h: 36, vx: 94, minX: 1210, maxX: 1700, label: labels[2] ?? '5PM', alive: true, squishTimer: 0 },
      { id: 4, x: 1620, y: GROUND_Y - 36, w: 38, h: 36, vx: -98, minX: 1220, maxX: 1700, label: labels[3] ?? 'DEMO', alive: true, squishTimer: 0 },
      { id: 5, x: 1920, y: GROUND_Y - 36, w: 38, h: 36, vx: -92, minX: 1820, maxX: 2200, label: labels[4] ?? 'HOTFIX', alive: true, squishTimer: 0 },
      { id: 6, x: 2120, y: GROUND_Y - 36, w: 38, h: 36, vx: 90, minX: 1830, maxX: 2200, label: labels[5] ?? 'CRIT', alive: true, squishTimer: 0 },
    ];
  }

  return { blocks, pipes, coins, enemies };
}

export const MarioRunStage: React.FC<MarioRunStageProps> = ({
  stageId,
  bossAlreadyDefeated,
  isFinalStage,
  useCartoonStyle,
  onComplete,
  onOpenShop,
}) => {
  const stage = MARIO_STAGES[stageId];
  const linkedBoss = stage.linkedBossId ? BOSSES[stage.linkedBossId] : null;
  const shouldLaunchBoss = Boolean(linkedBoss && !bossAlreadyDefeated);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [autoRun, setAutoRun] = useState(true);
  const autoRunRef = useRef(true);
  const [stageClearRewards, setStageClearRewards] = useState<MarioRunRewards | null>(null);

  const [hud, setHud] = useState({
    coins: 0,
    bugs: 0,
    blocksHit: 0,
    items: [] as string[],
    progressPct: 0,
    reachedGoal: false,
  });

  const keysRef = useRef({ left: false, right: false });
  const levelRef = useRef(buildLevelForStage(stage));
  const stateRef = useRef({
    px: 80,
    py: GROUND_Y - 58,
    pw: 48,
    ph: 58,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
    invuln: 0,
    walkTick: 0,
    cameraX: 0,
    coins: 0,
    bugsStomped: 0,
    blocksHit: 0,
    itemsFound: [] as string[],
    popups: [] as Popup[],
    finished: false,
    clearShown: false,
    finishTimer: 0,
    flagSlideY: 126,
  });

  const imagesRef = useRef<{
    hero: HTMLImageElement | null;
    landmark: HTMLImageElement | null;
    mate1: HTMLImageElement | null;
    mate2: HTMLImageElement | null;
  }>({ hero: null, landmark: null, mate1: null, mate2: null });

  useEffect(() => {
    autoRunRef.current = autoRun;
  }, [autoRun]);

  const resetRun = useCallback(() => {
    levelRef.current = buildLevelForStage(stage);
    stateRef.current = {
      px: 80,
      py: GROUND_Y - 58,
      pw: 48,
      ph: 58,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      jumpsLeft: 2,
      invuln: 0,
      walkTick: 0,
      cameraX: 0,
      coins: 0,
      bugsStomped: 0,
      blocksHit: 0,
      itemsFound: [],
      popups: [],
      finished: false,
      clearShown: false,
      finishTimer: 0,
      flagSlideY: 126,
    };
    setStageClearRewards(null);
    setHud({ coins: 0, bugs: 0, blocksHit: 0, items: [], progressPct: 0, reachedGoal: false });
  }, [stage]);

  useEffect(() => {
    resetRun();
  }, [resetRun]);

  // Preload stage images
  useEffect(() => {
    const load = (src: string, key: keyof typeof imagesRef.current) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      img.onload = () => {
        imagesRef.current[key] = img;
      };
    };
    load(useCartoonStyle ? GAME_ASSETS.heroCartoon : GAME_ASSETS.heroPixel, 'hero');
    const goalImg =
      stage.theme === 'boss_castle'
        ? useCartoonStyle
          ? GAME_ASSETS.bossCartoon
          : GAME_ASSETS.bossPixel
        : stage.theme === 'home_morning'
        ? GAME_ASSETS.commuteBackdrop
        : GAME_ASSETS.officePixel;
    load(goalImg, 'landmark');
    load(stage.teammate1.image, 'mate1');
    load(stage.teammate2.image, 'mate2');
  }, [stage, useCartoonStyle]);

  const triggerJump = useCallback(() => {
    const s = stateRef.current;
    if (s.finished) return;
    if (s.jumpsLeft > 0) {
      s.vy = s.jumpsLeft === 2 ? -575 : -505;
      s.onGround = false;
      s.jumpsLeft -= 1;
      retroAudio.playJump();
    }
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'arrowup' || k === 'w') {
        e.preventDefault();
        triggerJump();
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        keysRef.current.left = true;
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        keysRef.current.right = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keysRef.current.left = false;
      if (k === 'arrowright' || k === 'd') keysRef.current.right = false;
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [triggerJump]);

  // 60fps Mario Platformer Loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const addPopup = (x: number, y: number, text: string, color: string) => {
      stateRef.current.popups.push({ x, y, text, color, life: 0.95 });
    };

    const rectsOverlap = (
      ax: number,
      ay: number,
      aw: number,
      ah: number,
      bx: number,
      by: number,
      bw: number,
      bh: number
    ) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

      const s = stateRef.current;
      const lvl = levelRef.current;

      if (!s.finished) {
        const moveSpeed = 248;
        let desiredVx = 0;
        if (keysRef.current.left) {
          desiredVx = -moveSpeed;
          s.facing = -1;
        } else if (keysRef.current.right) {
          desiredVx = moveSpeed;
          s.facing = 1;
        } else if (autoRunRef.current) {
          desiredVx = moveSpeed * 0.9;
          s.facing = 1;
        }

        s.vx = desiredVx;
        if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

        // Horizontal movement + helpful auto-hop over pipes & stairs in Auto-Run mode
        s.px = Math.max(16, Math.min(WORLD_W - s.pw - 16, s.px + s.vx * dt));
        const solids = [...lvl.pipes, ...lvl.blocks];
        for (const box of solids) {
          if (rectsOverlap(s.px, s.py + 4, s.pw, s.ph - 8, box.x, box.y, box.w, box.h)) {
            if (s.vx > 0) {
              s.px = box.x - s.pw;
              if (autoRunRef.current && s.onGround) {
                s.vy = -545;
                s.onGround = false;
                s.jumpsLeft = 1;
                retroAudio.playJump();
              }
            } else if (s.vx < 0) {
              s.px = box.x + box.w;
            }
          }
        }

        // Gravity & vertical movement
        s.vy += 1450 * dt;
        s.py += s.vy * dt;
        s.onGround = false;

        if (s.py + s.ph >= GROUND_Y) {
          s.py = GROUND_Y - s.ph;
          s.vy = 0;
          s.onGround = true;
          s.jumpsLeft = 2;
        }

        for (const box of solids) {
          if (rectsOverlap(s.px + 4, s.py, s.pw - 8, s.ph, box.x, box.y, box.w, box.h)) {
            if (s.vy >= 0 && s.py + s.ph - s.vy * dt <= box.y + 14) {
              s.py = box.y - s.ph;
              s.vy = 0;
              s.onGround = true;
              s.jumpsLeft = 2;
            } else if (s.vy < 0 && s.py - s.vy * dt >= box.y + box.h - 14) {
              s.py = box.y + box.h;
              s.vy = 40;
              if ('kind' in box) {
                const blk = box as Block;
                blk.bumpOffset = -10;
                if (blk.kind === 'question' && !blk.hit) {
                  blk.hit = true;
                  s.blocksHit += 1;
                  if (blk.rewardItem) {
                    s.itemsFound.push(blk.rewardItem);
                    const itemName = ITEMS[blk.rewardItem]?.name ?? 'Gear';
                    retroAudio.playPickup();
                    addPopup(blk.x + 22, blk.y - 12, `+${itemName}!`, '#4ade80');
                  } else {
                    s.coins += 2;
                    retroAudio.playCoin();
                    addPopup(blk.x + 22, blk.y - 12, '+10 G', '#fde047');
                  }
                } else {
                  retroAudio.playBlockBump();
                }
              }
            }
          }
        }

        if (Math.abs(s.vx) > 10 && s.onGround) {
          s.walkTick += dt * 10;
        }

        // Collect spinning coins
        for (const c of lvl.coins) {
          if (!c.collected && rectsOverlap(s.px, s.py, s.pw, s.ph, c.x - 14, c.y - 14, 28, 28)) {
            c.collected = true;
            s.coins += 1;
            retroAudio.playCoin();
            addPopup(c.x, c.y - 10, '+5 G', '#fde047');
          }
        }

        // Bug enemies + Mario stomp check
        for (const e of lvl.enemies) {
          if (!e.alive) {
            if (e.squishTimer > 0) e.squishTimer = Math.max(0, e.squishTimer - dt);
            continue;
          }
          e.x += e.vx * dt;
          if (e.x <= e.minX) {
            e.x = e.minX;
            e.vx = Math.abs(e.vx);
          } else if (e.x >= e.maxX) {
            e.x = e.maxX;
            e.vx = -Math.abs(e.vx);
          }

          if (rectsOverlap(s.px + 4, s.py + 4, s.pw - 8, s.ph - 4, e.x, e.y, e.w, e.h)) {
            const stomping = s.vy > 0 && s.py + s.ph - s.vy * dt <= e.y + e.h * 0.58;
            if (stomping) {
              e.alive = false;
              e.squishTimer = 0.5;
              s.vy = -445;
              s.jumpsLeft = 1;
              s.bugsStomped += 1;
              retroAudio.playStomp();
              addPopup(e.x + 18, e.y - 10, 'FIXED! +15 XP', '#6ee7b7');
            } else if (s.invuln <= 0) {
              s.invuln = 1.25;
              s.vy = -310;
              s.px = Math.max(24, s.px - 34);
              retroAudio.playEnemyHit();
              addPopup(s.px + 20, s.py - 10, 'BUG HIT!', '#f87171');
            }
          }
        }

        // Goal Flagpole Reached!
        if (s.px + s.pw >= FLAG_X) {
          s.finished = true;
          s.finishTimer = 1.1;
          s.vx = 0;
          s.vy = 0;
          retroAudio.playFlagpole();
          addPopup(FLAG_X, 130, `${stage.worldCode} CLEAR!`, '#fde047');
        }
      } else {
        s.flagSlideY = Math.min(GROUND_Y - 56, s.flagSlideY + 230 * dt);
        s.py = Math.min(GROUND_Y - s.ph, s.py + 260 * dt);
        if (!s.clearShown) {
          s.finishTimer -= dt;
          if (s.finishTimer <= 0) {
            s.clearShown = true;
            const bonusGold = s.bugsStomped >= stage.requiredBugsForBonus ? 25 : 0;
            const rewards: MarioRunRewards = {
              stageId: stage.id,
              goldEarned: s.coins * 5 + s.bugsStomped * 10 + 20 + bonusGold,
              xpEarned: s.bugsStomped * 15 + 25,
              bugsStomped: s.bugsStomped,
              blocksHit: s.blocksHit,
              itemsFound: [...s.itemsFound],
              reachedGoal: true,
            };
            setHud({
              coins: s.coins,
              bugs: s.bugsStomped,
              blocksHit: s.blocksHit,
              items: [...s.itemsFound],
              progressPct: 100,
              reachedGoal: true,
            });
            setStageClearRewards(rewards);
          }
        }
      }

      for (const blk of lvl.blocks) {
        if (blk.bumpOffset < 0) blk.bumpOffset = Math.min(0, blk.bumpOffset + 65 * dt);
      }
      s.popups = s.popups
        .map((p) => ({ ...p, y: p.y - 46 * dt, life: p.life - dt }))
        .filter((p) => p.life > 0);

      const targetCam = Math.max(0, Math.min(WORLD_W - CANVAS_W, s.px - CANVAS_W * 0.34));
      s.cameraX += (targetCam - s.cameraX) * Math.min(1, dt * 8);

      hudTick += dt;
      if (hudTick >= 0.12 && !s.clearShown) {
        hudTick = 0;
        setHud({
          coins: s.coins,
          bugs: s.bugsStomped,
          blocksHit: s.blocksHit,
          items: [...s.itemsFound],
          progressPct: Math.min(100, Math.round((s.px / FLAG_X) * 100)),
          reachedGoal: s.finished,
        });
      }

      // === RENDER THEMED MARIO WORLD ===
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.imageSmoothingEnabled = false;

        // 1) Sky Gradient for all 8 Mario themes
        const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        switch (stage.theme) {
          case 'home_morning':
            skyGrad.addColorStop(0, '#f59e0b');
            skyGrad.addColorStop(0.55, '#fbbf24');
            skyGrad.addColorStop(1, '#fef3c7');
            break;
          case 'commute':
            skyGrad.addColorStop(0, '#38bdf8');
            skyGrad.addColorStop(0.75, '#7dd3fc');
            skyGrad.addColorStop(1, '#bae6fd');
            break;
          case 'tower_sky':
            skyGrad.addColorStop(0, '#0284c7');
            skyGrad.addColorStop(0.65, '#38bdf8');
            skyGrad.addColorStop(1, '#e0f2fe');
            break;
          case 'dev_floor':
            skyGrad.addColorStop(0, '#1e1b4b');
            skyGrad.addColorStop(0.65, '#312e81');
            skyGrad.addColorStop(1, '#3730a3');
            break;
          case 'pipe_world':
            skyGrad.addColorStop(0, '#065f46');
            skyGrad.addColorStop(0.65, '#059669');
            skyGrad.addColorStop(1, '#6ee7b7');
            break;
          case 'qa_lab':
            skyGrad.addColorStop(0, '#0f172a');
            skyGrad.addColorStop(0.6, '#134e4a');
            skyGrad.addColorStop(1, '#115e59');
            break;
          case 'server_dungeon':
            skyGrad.addColorStop(0, '#090d1c');
            skyGrad.addColorStop(0.7, '#0f172a');
            skyGrad.addColorStop(1, '#1e293b');
            break;
          case 'boss_castle':
            skyGrad.addColorStop(0, '#450a0a');
            skyGrad.addColorStop(0.7, '#7f1d1d');
            skyGrad.addColorStop(1, '#2b0914');
            break;
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // 2) Theme-specific Parallax Motifs
        if (stage.theme === 'home_morning') {
          // Warm rising sun + cozy apartment roofs & clouds
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(140, 92, 42, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fffbeb';
          for (let i = 0; i < 8; i++) {
            const cx = ((i * 380 - s.cameraX * 0.2) % (WORLD_W + 400)) - 60;
            const cy = 54 + (i % 2) * 38;
            ctx.fillRect(cx, cy + 10, 72, 18);
            ctx.fillRect(cx + 12, cy, 46, 20);
          }
          for (let i = 0; i < 9; i++) {
            const bx = i * 360 - s.cameraX * 0.4;
            ctx.fillStyle = '#b45309';
            ctx.fillRect(bx + 40, GROUND_Y - 120, 120, 120);
            ctx.fillStyle = '#fde68a';
            ctx.fillRect(bx + 62, GROUND_Y - 96, 26, 26);
            ctx.fillRect(bx + 106, GROUND_Y - 96, 26, 26);
          }
        } else if (stage.theme === 'commute') {
          ctx.fillStyle = '#ffffff';
          for (let i = 0; i < 10; i++) {
            const cx = ((i * 360 - s.cameraX * 0.25) % (WORLD_W + 400)) - 60;
            const cy = 48 + (i % 3) * 36;
            ctx.fillRect(cx, cy + 12, 76, 20);
            ctx.fillRect(cx + 14, cy, 48, 22);
          }
          for (let i = 0; i < 8; i++) {
            const hx = i * 480 - s.cameraX * 0.45;
            ctx.fillStyle = '#15803d';
            ctx.beginPath();
            ctx.arc(hx + 110, GROUND_Y, 110, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.arc(hx + 320, GROUND_Y, 74, Math.PI, 0);
            ctx.fill();
          }
        } else if (stage.theme === 'tower_sky') {
          // Clouds + staggered white office tower facade silhouettes
          ctx.fillStyle = '#ffffff';
          for (let i = 0; i < 9; i++) {
            const cx = ((i * 320 - s.cameraX * 0.22) % (WORLD_W + 360)) - 60;
            const cy = 38 + (i % 3) * 32;
            ctx.fillRect(cx, cy + 10, 82, 20);
            ctx.fillRect(cx + 16, cy, 48, 20);
          }
          for (let i = 0; i < 8; i++) {
            const tx = i * 380 - s.cameraX * 0.35;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(tx + 30, 120, 150, GROUND_Y - 120);
            ctx.fillStyle = '#94a3b8';
            for (let f = 0; f < 4; f++) {
              const offset = f % 2 === 0 ? 40 : 96;
              ctx.fillRect(tx + offset, 146 + f * 58, 70, 20);
            }
          }
        } else if (stage.theme === 'dev_floor') {
          // Office code windows parallax
          for (let i = 0; i < 10; i++) {
            const wx = i * 240 - ((s.cameraX * 0.35) % 240);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(wx + 30, 56, 130, 96);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(wx + 36, 62, 118, 84);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(wx + 46, 76, 56, 6);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(wx + 46, 92, 82, 6);
            ctx.fillStyle = '#c084fc';
            ctx.fillRect(wx + 46, 108, 66, 6);
          }
        } else if (stage.theme === 'pipe_world') {
          // Distant emerald hills & giant background pipes!
          for (let i = 0; i < 10; i++) {
            const px = i * 260 - ((s.cameraX * 0.32) % 260);
            ctx.fillStyle = 'rgba(6, 78, 59, 0.55)';
            ctx.fillRect(px + 60, 170, 44, GROUND_Y - 170);
            ctx.fillRect(px + 52, 158, 60, 18);
          }
          ctx.fillStyle = '#d1fae5';
          for (let i = 0; i < 8; i++) {
            const cx = ((i * 340 - s.cameraX * 0.2) % (WORLD_W + 340)) - 60;
            ctx.fillRect(cx, 54 + (i % 2) * 32, 68, 16);
          }
        } else if (stage.theme === 'qa_lab') {
          // QA green-check test dashboard panels
          for (let i = 0; i < 10; i++) {
            const qx = i * 240 - ((s.cameraX * 0.35) % 240);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(qx + 28, 60, 140, 104);
            ctx.strokeStyle = '#14b8a6';
            ctx.lineWidth = 2;
            ctx.strokeRect(qx + 28, 60, 140, 104);
            for (let row = 0; row < 3; row++) {
              ctx.fillStyle = '#4ade80';
              ctx.fillRect(qx + 42, 78 + row * 28, 12, 12);
              ctx.fillStyle = '#99f6e4';
              ctx.fillRect(qx + 62, 81 + row * 28, 86, 6);
            }
          }
        } else if (stage.theme === 'server_dungeon') {
          // Blinking underground server rack silhouettes
          for (let i = 0; i < 12; i++) {
            const rx = i * 190 - ((s.cameraX * 0.4) % 190);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(rx + 20, 96, 84, GROUND_Y - 96);
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.strokeRect(rx + 20, 96, 84, GROUND_Y - 96);
            for (let row = 0; row < 6; row++) {
              const blink = (Math.floor(now / 350) + i + row) % 3 === 0;
              ctx.fillStyle = blink ? '#fbbf24' : '#ef4444';
              ctx.fillRect(rx + 32, 114 + row * 40, 8, 6);
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(rx + 46, 114 + row * 40, 42, 6);
            }
          }
        } else {
          // Boss Castle crimson foil fringe & floating golden balloons!
          for (let x = 0; x < CANVAS_W; x += 24) {
            ctx.fillStyle = x % 48 === 0 ? 'rgba(220,38,38,0.35)' : 'rgba(127,29,29,0.35)';
            ctx.fillRect(x, 0, 12, GROUND_Y);
          }
          for (let i = 0; i < 10; i++) {
            const bx = i * 210 - ((s.cameraX * 0.35) % 210);
            const by = 68 + Math.sin(now / 500 + i) * 10 + (i % 2) * 34;
            ctx.fillStyle = '#d97706';
            ctx.fillRect(bx + 36, by, 34, 42);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(bx + 40, by + 4, 26, 34);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(bx + 46, by + 10, 8, 12);
          }
        }

        ctx.save();
        ctx.translate(-Math.round(s.cameraX), 0);

        // Start Signpost
        ctx.fillStyle = '#78350f';
        ctx.fillRect(46, GROUND_Y - 76, 10, 76);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(16, GROUND_Y - 104, 86, 32);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.strokeRect(16, GROUND_Y - 104, 86, 32);
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(stage.startSign, 24, GROUND_Y - 84);

        // Teammate Cheerleaders
        if (imagesRef.current.mate1) {
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(1008, GROUND_Y - 64, 48, 48);
          ctx.drawImage(imagesRef.current.mate1, 1010, GROUND_Y - 62, 44, 44);
          ctx.strokeStyle = '#a78bfa';
          ctx.lineWidth = 2;
          ctx.strokeRect(1008, GROUND_Y - 64, 48, 48);
          ctx.fillStyle = '#fef3c7';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(stage.teammate1.cheer, 992, GROUND_Y - 72);
        }
        if (imagesRef.current.mate2) {
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(2368, GROUND_Y - 64, 48, 48);
          ctx.drawImage(imagesRef.current.mate2, 2370, GROUND_Y - 62, 44, 44);
          ctx.strokeStyle = '#a78bfa';
          ctx.lineWidth = 2;
          ctx.strokeRect(2368, GROUND_Y - 64, 48, 48);
          ctx.fillStyle = '#fef3c7';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(stage.teammate2.cheer, 2354, GROUND_Y - 72);
        }

        // Goal Landmark (Street, Office Tower, or Final Boss Castle Portrait)
        if (imagesRef.current.landmark) {
          const lx = 2845;
          const lw = 200;
          const lh = 216;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(lx - 4, GROUND_Y - lh - 4, lw + 8, lh + 8);
          ctx.imageSmoothingEnabled = stage.theme === 'boss_castle' && useCartoonStyle;
          ctx.drawImage(imagesRef.current.landmark, lx, GROUND_Y - lh, lw, lh);
          ctx.imageSmoothingEnabled = false;
          ctx.strokeStyle = stage.theme === 'boss_castle' ? '#ef4444' : '#fbbf24';
          ctx.lineWidth = 4;
          ctx.strokeRect(lx - 2, GROUND_Y - lh - 2, lw + 4, lh + 4);
        }

        // Classic Mario Goal Flagpole
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(FLAG_X, 110, 8, GROUND_Y - 110);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(FLAG_X + 4, 106, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = linkedBoss ? '#dc2626' : '#16a34a';
        ctx.beginPath();
        ctx.moveTo(FLAG_X + 8, s.flagSlideY);
        ctx.lineTo(FLAG_X + 78, s.flagSlideY + 18);
        ctx.lineTo(FLAG_X + 8, s.flagSlideY + 36);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(stage.goalSign, FLAG_X + 12, s.flagSlideY + 22);

        // Ground Bricks themed for all 8 worlds
        const groundPalette: Record<
          MarioStageDefinition['theme'],
          { base: string; top: string; brick: string; pipeDark: string; pipeLight: string; pipeShine: string; enemy: string }
        > = {
          home_morning: {
            base: '#9a3412',
            top: '#65a30d',
            brick: '#ea580c',
            pipeDark: '#15803d',
            pipeLight: '#22c55e',
            pipeShine: '#86efac',
            enemy: '#dc2626',
          },
          commute: {
            base: '#b45309',
            top: '#16a34a',
            brick: '#c2410c',
            pipeDark: '#15803d',
            pipeLight: '#22c55e',
            pipeShine: '#4ade80',
            enemy: '#dc2626',
          },
          tower_sky: {
            base: '#475569',
            top: '#cbd5e1',
            brick: '#64748b',
            pipeDark: '#0369a1',
            pipeLight: '#38bdf8',
            pipeShine: '#bae6fd',
            enemy: '#ea580c',
          },
          dev_floor: {
            base: '#334155',
            top: '#38bdf8',
            brick: '#4f46e5',
            pipeDark: '#0f766e',
            pipeLight: '#2dd4bf',
            pipeShine: '#99f6e4',
            enemy: '#7c3aed',
          },
          pipe_world: {
            base: '#064e3b',
            top: '#34d399',
            brick: '#047857',
            pipeDark: '#15803d',
            pipeLight: '#22c55e',
            pipeShine: '#86efac',
            enemy: '#e11d48',
          },
          qa_lab: {
            base: '#1e293b',
            top: '#2dd4bf',
            brick: '#0f766e',
            pipeDark: '#0d9488',
            pipeLight: '#2dd4bf',
            pipeShine: '#ccfbf1',
            enemy: '#d97706',
          },
          server_dungeon: {
            base: '#1e293b',
            top: '#f59e0b',
            brick: '#334155',
            pipeDark: '#475569',
            pipeLight: '#94a3b8',
            pipeShine: '#cbd5e1',
            enemy: '#dc2626',
          },
          boss_castle: {
            base: '#581c1c',
            top: '#dc2626',
            brick: '#7f1d1d',
            pipeDark: '#991b1b',
            pipeLight: '#ef4444',
            pipeShine: '#fca5a5',
            enemy: '#b91c1c',
          },
        };
        const pal = groundPalette[stage.theme];

        ctx.fillStyle = pal.base;
        ctx.fillRect(0, GROUND_Y, WORLD_W, CANVAS_H - GROUND_Y);
        ctx.fillStyle = pal.top;
        ctx.fillRect(0, GROUND_Y, WORLD_W, 11);
        ctx.strokeStyle = '#090b17';
        ctx.lineWidth = 2;
        for (let gx = 0; gx < WORLD_W; gx += 44) {
          ctx.strokeRect(gx, GROUND_Y + 11, 44, 28);
          ctx.strokeRect(gx + 22, GROUND_Y + 39, 44, 28);
        }

        // Pipes
        for (const pipe of lvl.pipes) {
          ctx.fillStyle = pal.pipeDark;
          ctx.fillRect(pipe.x + 4, pipe.y + 18, pipe.w - 8, pipe.h - 18);
          ctx.fillStyle = pal.pipeLight;
          ctx.fillRect(pipe.x + 10, pipe.y + 18, 12, pipe.h - 18);
          ctx.fillStyle = pal.pipeDark;
          ctx.fillRect(pipe.x - 4, pipe.y, pipe.w + 8, 20);
          ctx.fillStyle = pal.pipeShine;
          ctx.fillRect(pipe.x + 4, pipe.y + 2, 14, 16);
          ctx.strokeStyle = '#090b17';
          ctx.lineWidth = 3;
          ctx.strokeRect(pipe.x - 4, pipe.y, pipe.w + 8, 20);
          ctx.strokeRect(pipe.x + 4, pipe.y + 20, pipe.w - 8, pipe.h - 20);
        }

        // Mario Bricks & `?` Mystery Blocks
        for (const blk of lvl.blocks) {
          const by = blk.y + blk.bumpOffset;
          if (blk.kind === 'question') {
            ctx.fillStyle = blk.hit ? '#64748b' : '#f59e0b';
            ctx.fillRect(blk.x, by, blk.w, blk.h);
            ctx.strokeStyle = blk.hit ? '#1e293b' : '#fef08a';
            ctx.lineWidth = 3;
            ctx.strokeRect(blk.x + 2, by + 2, blk.w - 4, blk.h - 4);
            if (!blk.hit) {
              ctx.fillStyle = '#451a03';
              ctx.font = 'bold 24px monospace';
              ctx.fillText('?', blk.x + 15, by + 31);
            }
          } else {
            ctx.fillStyle = pal.brick;
            ctx.fillRect(blk.x, by, blk.w, blk.h);
            ctx.strokeStyle = '#090b17';
            ctx.lineWidth = 2;
            ctx.strokeRect(blk.x, by, blk.w, blk.h);
            ctx.beginPath();
            ctx.moveTo(blk.x, by + blk.h / 2);
            ctx.lineTo(blk.x + blk.w, by + blk.h / 2);
            ctx.moveTo(blk.x + blk.w / 2, by);
            ctx.lineTo(blk.x + blk.w / 2, by + blk.h / 2);
            ctx.stroke();
          }
        }

        // Spinning Coins
        const spin = Math.abs(Math.sin(now / 170));
        for (const c of lvl.coins) {
          if (c.collected) continue;
          const cw = Math.max(5, Math.round(18 * spin));
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(c.x - cw / 2, c.y - 12, cw, 24);
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 2;
          ctx.strokeRect(c.x - cw / 2, c.y - 12, cw, 24);
        }

        // Patrolling Bug Goombas
        for (const e of lvl.enemies) {
          if (!e.alive && e.squishTimer <= 0) continue;
          const drawH = e.alive ? e.h : 12;
          const drawY = e.alive ? e.y : GROUND_Y - 12;

          ctx.fillStyle = pal.enemy;
          ctx.fillRect(e.x, drawY, e.w, drawH);
          ctx.strokeStyle = '#090b17';
          ctx.lineWidth = 2;
          ctx.strokeRect(e.x, drawY, e.w, drawH);

          if (e.alive) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(e.x + 7, drawY + 7, 7, 7);
            ctx.fillRect(e.x + 24, drawY + 7, 7, 7);
            ctx.fillStyle = '#090b17';
            ctx.fillRect(e.x + 9, drawY + 9, 3, 3);
            ctx.fillRect(e.x + 26, drawY + 9, 3, 3);
            ctx.fillStyle = '#fef08a';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(e.label, e.x + 4, drawY + 29);
          }
        }

        // Cartoon Mario Hero Character
        const blinkSkip = s.invuln > 0 && Math.floor(now / 80) % 2 === 0;
        if (!blinkSkip) {
          const runBounce =
            s.onGround && Math.abs(s.vx) > 10 ? Math.abs(Math.sin(s.walkTick)) * -5 : 0;
          const drawW = 58;
          const drawH = 62;
          const drawX = s.px - 5;
          const drawY = s.py - 4 + runBounce;

          ctx.save();
          if (s.facing === -1) {
            ctx.translate(drawX + drawW, drawY);
            ctx.scale(-1, 1);
          } else {
            ctx.translate(drawX, drawY);
          }

          ctx.fillStyle = '#161b33';
          ctx.fillRect(0, 0, drawW, drawH);
          if (imagesRef.current.hero) {
            ctx.imageSmoothingEnabled = useCartoonStyle;
            ctx.drawImage(imagesRef.current.hero, 2, 2, drawW - 4, drawH - 4);
            ctx.imageSmoothingEnabled = false;
          }
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.strokeRect(0, 0, drawW, drawH);
          ctx.restore();
        }

        // Floating reward popups
        for (const p of s.popups) {
          ctx.fillStyle = '#090b17';
          ctx.font = 'bold 13px monospace';
          ctx.fillText(p.text, p.x - 19, p.y + 1);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x - 20, p.y);
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [stage, linkedBoss, useCartoonStyle]);

  const step1Done = hud.blocksHit >= 2;
  const step2Done = hud.bugs >= stage.requiredBugsForBonus;
  const step3Done = hud.reachedGoal;
  const stepChecks = [step1Done, step2Done, step3Done];

  return (
    <div className="flex flex-col h-full gap-3">
      {/* World Title & Live Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-pixel text-[#fde68a]">{stage.worldCode}</span>
          <span className="text-[#64748b]" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold text-[#f8fafc]">{stage.title}</span>
          <span className="text-[#64748b]" aria-hidden="true">
            ·
          </span>
          <span className="font-stats text-[#fbbf24]">Coins {hud.coins}</span>
          <span className="text-[#64748b]" aria-hidden="true">
            ·
          </span>
          <span className="font-stats text-[#86efac]">
            Bugs {hud.bugs}/{stage.requiredBugsForBonus}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            retroAudio.playClick();
            onOpenShop();
          }}
          className="text-xs text-[#fde68a] hover:text-white flex items-center gap-1.5 underline underline-offset-4 whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Power-Up Shop</span>
        </button>
      </div>

      {/* Live Mario Task Steps Checklist */}
      <div className="pixel-panel p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
        {stage.taskSteps.map((label, idx) => {
          const done = stepChecks[idx];
          return (
            <div
              key={label}
              className={`pixel-panel-dark px-2.5 py-2 flex items-center gap-2 text-xs ${
                done ? 'border-[#16a34a] bg-[#064e3b]/60 text-[#bbf7d0]' : 'text-[#e2e8f0]'
              }`}
            >
              <span
                className={`w-5 h-5 shrink-0 flex items-center justify-center font-stats text-[11px] border ${
                  done
                    ? 'bg-[#16a34a] border-[#4ade80] text-white'
                    : 'bg-[#161b33] border-[#48548c] text-[#fde68a]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </span>
              <span className="leading-snug">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Interactive Mario Canvas + Stage Clear Overlay */}
      <div className="relative w-full pixel-panel overflow-hidden bg-[#0f172a]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={triggerJump}
          className="w-full h-auto block cursor-pointer touch-manipulation"
        />

        {!stageClearRewards && (
          <div className="pointer-events-none absolute top-2.5 left-3 bg-[#090b17]/80 border border-[#353f6e] px-2.5 py-1 text-[11px] text-[#f8fafc]">
            Tap canvas or Space to Double-Jump · Auto-Run hops pipes automatically!
          </div>
        )}

        {/* Stage Clear Overlay -> Next Stage or Direct Boss Launch */}
        {stageClearRewards && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#090b17]/85 p-4">
            <div className="pixel-panel w-full max-w-md p-5 space-y-4 text-center">
              <div className="font-pixel text-xs text-[#4ade80]">{stage.worldCode} CLEAR!</div>
              <h3 className="font-pixel text-base sm:text-lg text-[#fef3c7]">{stage.title}</h3>

              <div className="grid grid-cols-3 gap-2 font-stats text-xs">
                <div className="pixel-panel-dark p-2">
                  <div className="text-[10px] text-[#94a3b8]">Gold</div>
                  <div className="text-[#fbbf24] font-semibold">
                    +{stageClearRewards.goldEarned} G
                  </div>
                </div>
                <div className="pixel-panel-dark p-2">
                  <div className="text-[10px] text-[#94a3b8]">XP</div>
                  <div className="text-[#c084fc] font-semibold">+{stageClearRewards.xpEarned}</div>
                </div>
                <div className="pixel-panel-dark p-2">
                  <div className="text-[10px] text-[#94a3b8]">Bugs Fixed</div>
                  <div className="text-[#86efac] font-semibold">
                    {stageClearRewards.bugsStomped}
                  </div>
                </div>
              </div>

              {stageClearRewards.itemsFound.length > 0 && (
                <p className="text-xs text-[#bbf7d0]">
                  ? Block Loot:{' '}
                  {stageClearRewards.itemsFound
                    .map((id) => ITEMS[id]?.name)
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onComplete(stageClearRewards, shouldLaunchBoss)}
                  className="pixel-btn pixel-btn-primary px-4 py-2.5 font-pixel text-xs flex items-center gap-2 whitespace-nowrap"
                >
                  {shouldLaunchBoss ? (
                    <>
                      <Swords className="w-4 h-4" />
                      <span>Fight {linkedBoss?.name}!</span>
                    </>
                  ) : (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      <span>{isFinalStage ? 'Collect Rewards' : 'Next Mario Stage'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetRun}
                  className="pixel-btn bg-[#1e2647] px-3.5 py-2.5 text-xs font-medium text-[#f8fafc] whitespace-nowrap"
                >
                  Replay Stage
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Super-Easy Controls Bar */}
      <div className="pixel-panel p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={() => {
              setAutoRun(false);
              keysRef.current.left = true;
            }}
            onPointerUp={() => (keysRef.current.left = false)}
            onPointerLeave={() => (keysRef.current.left = false)}
            className="pixel-btn bg-[#1e2647] px-3 py-2 text-xs font-semibold flex items-center gap-1 select-none whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Left</span>
          </button>
          <button
            type="button"
            onPointerDown={() => {
              setAutoRun(false);
              keysRef.current.right = true;
            }}
            onPointerUp={() => (keysRef.current.right = false)}
            onPointerLeave={() => (keysRef.current.right = false)}
            className="pixel-btn bg-[#1e2647] px-3 py-2 text-xs font-semibold flex items-center gap-1 select-none whitespace-nowrap"
          >
            <span>Right</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onPointerDown={triggerJump}
            className="pixel-btn pixel-btn-primary px-5 py-2 font-pixel text-xs flex items-center gap-1.5 select-none whitespace-nowrap"
          >
            <ArrowUp className="w-4 h-4" />
            <span>JUMP!</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              setAutoRun((v) => !v);
            }}
            className={`pixel-btn px-3 py-2 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
              autoRun
                ? 'bg-[#065f46] border-[#10b981] text-[#ecfdf5]'
                : 'bg-[#1e2647] text-[#cbd5e1]'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>Auto-Run: {autoRun ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              resetRun();
            }}
            aria-label="Restart Stage"
            className="pixel-btn bg-[#1e2647] px-3 py-2 text-xs text-[#cbd5e1] flex items-center gap-1 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          {(shouldLaunchBoss || !isFinalStage) && (
            <button
              type="button"
              onClick={() => {
                const s = stateRef.current;
                onComplete(
                  {
                    stageId: stage.id,
                    goldEarned: s.coins * 5 + s.bugsStomped * 10 + 15,
                    xpEarned: s.bugsStomped * 15 + 15,
                    bugsStomped: s.bugsStomped,
                    blocksHit: s.blocksHit,
                    itemsFound: [...s.itemsFound],
                    reachedGoal: false,
                  },
                  shouldLaunchBoss
                );
              }}
              className={`pixel-btn px-3 py-2 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                shouldLaunchBoss
                  ? 'bg-[#7f1d1d] border-[#ef4444] text-[#fef2f2]'
                  : 'bg-[#1e2647] border-[#48548c] text-[#e2e8f0]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{shouldLaunchBoss ? 'Skip to Boss' : 'Next Stage'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
