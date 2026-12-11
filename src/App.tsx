import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Crown,
  Home,
  Lock,
  ShoppingBag,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { MarioRunRewards, MarioRunStage } from './components/MarioRunStage';
import { RpgSidebar } from './components/RpgSidebar';
import { ShopModal } from './components/ShopModal';
import { DefeatScreen, TitleScreen, VictoryScreen } from './components/TitleAndEndScreens';
import {
  BOSSES,
  computeDerivedStats,
  createInitialProgress,
  ITEMS,
  MARIO_STAGE_ORDER,
  MARIO_STAGES,
} from './data/gameData';
import {
  BossDefinition,
  CompletedRunRecord,
  GamePhase,
  InventoryEntry,
  MarioStageId,
  PlayerProgress,
} from './types/game';
import { retroAudio } from './utils/retroAudio';
import {
  loadCompletedRuns,
  loadGameProgress,
  saveCompletedRun,
  saveGameProgress,
} from './utils/storage';

function addInventoryItems(
  current: InventoryEntry[],
  additions: { itemId: string; quantity: number }[]
): InventoryEntry[] {
  const next = current.map((e) => ({ ...e }));
  for (const add of additions) {
    const existing = next.find((e) => e.itemId === add.itemId);
    if (existing) {
      existing.quantity += add.quantity;
    } else {
      next.push({ itemId: add.itemId, quantity: add.quantity });
    }
  }
  return next;
}

function consumeInventoryItem(current: InventoryEntry[], itemId: string): InventoryEntry[] {
  return current
    .map((e) => (e.itemId === itemId ? { ...e, quantity: e.quantity - 1 } : e))
    .filter((e) => e.quantity > 0);
}

function isStageCleared(p: PlayerProgress, stageId: MarioStageId): boolean {
  const stage = MARIO_STAGES[stageId];
  if (stage.linkedBossId) {
    return p.defeatedBosses.includes(stage.linkedBossId);
  }
  return Boolean(p.clearedMarioStages?.includes(stageId));
}

function getNextMarioStage(p: PlayerProgress): MarioStageId {
  for (const stageId of MARIO_STAGE_ORDER) {
    if (!isStageCleared(p, stageId)) {
      return stageId;
    }
  }
  return 'world_2_4';
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [progress, setProgress] = useState<PlayerProgress>(() => createInitialProgress());
  const [hasSavedGame, setHasSavedGame] = useState<boolean>(() => Boolean(loadGameProgress()));
  const [recentRuns, setRecentRuns] = useState<CompletedRunRecord[]>(() => loadCompletedRuns());
  const [latestRun, setLatestRun] = useState<CompletedRunRecord | null>(null);

  const [activeMarioStage, setActiveMarioStage] = useState<MarioStageId>('world_1_1');
  const [activeBossId, setActiveBossId] = useState<string | null>(null);
  const [activeShopId, setActiveShopId] = useState<'chai_stall' | 'vending_machine' | null>(null);
  const [banner, setBanner] = useState<{ title: string; text: string } | null>(null);
  const [muted, setMuted] = useState(false);
  const [useCartoonStyle, setUseCartoonStyle] = useState(true);

  // Auto-save whenever player progresses during active gameplay
  useEffect(() => {
    if (phase === 'MARIO_RUN' || phase === 'BATTLE' || phase === 'VICTORY') {
      saveGameProgress(progress);
      setHasSavedGame(true);
    }
  }, [progress, phase]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    retroAudio.setMuted(next);
    if (!next) retroAudio.playClick();
  };

  const isMarioStageUnlocked = (stageId: MarioStageId): boolean => {
    const idx = MARIO_STAGE_ORDER.indexOf(stageId);
    if (idx <= 0) return true;
    const prevId = MARIO_STAGE_ORDER[idx - 1];
    return isStageCleared(progress, prevId) || isStageCleared(progress, stageId);
  };

  const openContextualShop = () => {
    retroAudio.playClick();
    const isWorld2 = activeMarioStage.startsWith('world_2');
    setActiveShopId(isWorld2 ? 'vending_machine' : 'chai_stall');
  };

  const handleStartNew = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setActiveBossId(null);
    setActiveShopId(null);
    setBanner(null);
    setActiveMarioStage('world_1_1');
    setPhase('MARIO_RUN');
  };

  const handleContinue = () => {
    const saved = loadGameProgress();
    if (saved) {
      const normalized: PlayerProgress = {
        ...saved,
        clearedMarioStages: saved.clearedMarioStages ?? [],
      };
      setProgress(normalized);
      setBanner(null);
      setActiveMarioStage(getNextMarioStage(normalized));
      setPhase('MARIO_RUN');
    } else {
      handleStartNew();
    }
  };

  const handleEquipItem = (itemId: string) => {
    const item = ITEMS[itemId];
    if (!item) return;
    if (item.category !== 'weapon' && item.category !== 'armor' && item.category !== 'accessory') {
      return;
    }

    retroAudio.playPickup();
    setProgress((prev) => {
      const slot = item.category as 'weapon' | 'armor' | 'accessory';
      const oldItemId = prev.equipment[slot];
      let nextInv = [...prev.inventory];
      if (oldItemId && !nextInv.some((e) => e.itemId === oldItemId)) {
        nextInv = addInventoryItems(nextInv, [{ itemId: oldItemId, quantity: 1 }]);
      }
      const nextProgress: PlayerProgress = {
        ...prev,
        equipment: {
          ...prev.equipment,
          [slot]: itemId,
        },
        inventory: nextInv,
      };
      const newStats = computeDerivedStats(nextProgress);
      return {
        ...nextProgress,
        hp: Math.min(newStats.maxHp, nextProgress.hp + (item.maxHpBonus ?? 0)),
        mp: Math.min(newStats.maxMp, nextProgress.mp + (item.maxMpBonus ?? 0)),
      };
    });
  };

  const handleUseConsumable = (itemId: string) => {
    const item = ITEMS[itemId];
    if (!item || item.category !== 'consumable' || item.battleOnly) return;

    const derived = computeDerivedStats(progress);
    retroAudio.playHeal();
    setProgress((prev) => {
      const nextHp = item.fullHealHp
        ? derived.maxHp
        : Math.min(derived.maxHp, prev.hp + (item.healHp ?? 0));
      const nextMp = Math.min(derived.maxMp, prev.mp + (item.healMp ?? 0));
      return {
        ...prev,
        hp: nextHp,
        mp: nextMp,
        inventory: consumeInventoryItem(prev.inventory, itemId),
      };
    });
  };

  const handleBuyItem = (itemId: string) => {
    const item = ITEMS[itemId];
    if (!item || !item.price || progress.gold < item.price) return;
    retroAudio.playPickup();
    setProgress((prev) => {
      const nextInv = addInventoryItems(prev.inventory, [{ itemId, quantity: 1 }]);
      const nextEquip = { ...prev.equipment };
      if (item.category === 'weapon') {
        const cur = nextEquip.weapon ? ITEMS[nextEquip.weapon]?.atkBonus ?? 0 : 0;
        if ((item.atkBonus ?? 0) > cur) nextEquip.weapon = itemId;
      } else if (item.category === 'armor') {
        const cur = nextEquip.armor ? ITEMS[nextEquip.armor]?.defBonus ?? 0 : 0;
        if ((item.defBonus ?? 0) > cur) nextEquip.armor = itemId;
      }
      const draft: PlayerProgress = {
        ...prev,
        gold: prev.gold - item.price!,
        equipment: nextEquip,
        inventory: nextInv,
      };
      const derived = computeDerivedStats(draft);
      return {
        ...draft,
        hp: Math.min(derived.maxHp, draft.hp + (item.maxHpBonus ?? 0)),
      };
    });
  };

  const handleUpdateBattleVitals = useCallback(
    (hp: number, mp: number, consumedItemId?: string) => {
      setProgress((prev) => ({
        ...prev,
        hp,
        mp,
        inventory: consumedItemId
          ? consumeInventoryItem(prev.inventory, consumedItemId)
          : prev.inventory,
      }));
    },
    []
  );

  const handleBattleWin = useCallback(
    (boss: BossDefinition, turnsTaken: number, finalHp: number, finalMp: number) => {
      let leveledUp = false;
      let nextLevelVal = progress.level;

      const bossStageId =
        MARIO_STAGE_ORDER.find((id) => MARIO_STAGES[id].linkedBossId === boss.id) ?? activeMarioStage;

      setProgress((prev) => {
        let level = prev.level;
        let xp = prev.xp + boss.xpReward;
        let xpToNext = prev.xpToNext;

        while (xp >= xpToNext) {
          xp -= xpToNext;
          level += 1;
          xpToNext = Math.round(xpToNext * 1.45);
          leveledUp = true;
        }
        nextLevelVal = level;

        const dropped = boss.dropItems.map((id) => ({ itemId: id, quantity: 1 }));
        const nextInv = addInventoryItems(prev.inventory, dropped);

        // Auto-equip stronger dropped RPG gear
        const nextEquip = { ...prev.equipment };
        for (const itemId of boss.dropItems) {
          const item = ITEMS[itemId];
          if (!item) continue;
          if (item.category === 'weapon') {
            const cur = nextEquip.weapon ? ITEMS[nextEquip.weapon]?.atkBonus ?? 0 : 0;
            if ((item.atkBonus ?? 0) > cur) nextEquip.weapon = itemId;
          } else if (item.category === 'armor') {
            const cur = nextEquip.armor ? ITEMS[nextEquip.armor]?.defBonus ?? 0 : 0;
            if ((item.defBonus ?? 0) > cur) nextEquip.armor = itemId;
          } else if (item.category === 'accessory') {
            const cur = nextEquip.accessory ? ITEMS[nextEquip.accessory]?.atkBonus ?? 0 : -1;
            if ((item.atkBonus ?? 0) >= cur) nextEquip.accessory = itemId;
          }
        }

        const defeated = prev.defeatedBosses.includes(boss.id)
          ? prev.defeatedBosses
          : [...prev.defeatedBosses, boss.id];
        const prevCleared = prev.clearedMarioStages ?? [];
        const cleared = prevCleared.includes(bossStageId)
          ? prevCleared
          : [...prevCleared, bossStageId];

        const draft: PlayerProgress = {
          ...prev,
          level,
          xp,
          xpToNext,
          gold: prev.gold + boss.goldReward,
          equipment: nextEquip,
          inventory: nextInv,
          defeatedBosses: defeated,
          clearedMarioStages: cleared,
          totalTurns: prev.totalTurns + turnsTaken,
          hp: finalHp,
          mp: finalMp,
        };

        const derived = computeDerivedStats(draft);
        return {
          ...draft,
          hp: leveledUp ? derived.maxHp : Math.min(derived.maxHp, finalHp + 20),
          mp: leveledUp ? derived.maxMp : Math.min(derived.maxMp, finalMp + 15),
        };
      });

      if (leveledUp) {
        retroAudio.playLevelUp();
      }

      setActiveBossId(null);

      // Final Boss defeated -> Victory!
      if (boss.id === 'chief_architect') {
        const totalTurns = progress.totalTurns + turnsTaken;
        const rank: 'S' | 'A' | 'B' = totalTurns <= 24 ? 'S' : totalTurns <= 34 ? 'A' : 'B';
        const record: CompletedRunRecord = {
          id: String(Date.now()),
          dateIso: new Date().toISOString(),
          rank,
          level: nextLevelVal,
          totalTurns,
          gold: progress.gold + boss.goldReward,
          durationSec: Math.max(1, Math.round((Date.now() - progress.startedAt) / 1000)),
        };
        const updatedRuns = saveCompletedRun(record);
        setRecentRuns(updatedRuns);
        setLatestRun(record);
        setPhase('VICTORY');
        return;
      }

      const dropNames = boss.dropItems
        .map((id) => ITEMS[id]?.name)
        .filter(Boolean)
        .join(', ');

      const curIdx = MARIO_STAGE_ORDER.indexOf(bossStageId);
      const nextStageId =
        curIdx >= 0 && curIdx < MARIO_STAGE_ORDER.length - 1
          ? MARIO_STAGE_ORDER[curIdx + 1]
          : bossStageId;

      setActiveMarioStage(nextStageId);
      setPhase('MARIO_RUN');
      setBanner({
        title: leveledUp ? `LEVEL UP! Lv.${nextLevelVal} · ${boss.name} Defeated!` : `${boss.name} Defeated!`,
        text: `Earned +${boss.xpReward} XP, +${boss.goldReward} Gold${
          dropNames ? `, and looted ${dropNames}` : ''
        }. ${MARIO_STAGES[nextStageId].worldCode} (${MARIO_STAGES[nextStageId].title}) unlocked!`,
      });
    },
    [activeMarioStage, progress]
  );

  const handleBattleLose = useCallback((turnsTaken: number) => {
    setProgress((prev) => ({
      ...prev,
      totalTurns: prev.totalTurns + turnsTaken,
    }));
    setPhase('DEFEAT');
  }, []);

  const handleRetryBoss = () => {
    const derived = computeDerivedStats(progress);
    setProgress((prev) => ({
      ...prev,
      hp: derived.maxHp,
      mp: derived.maxMp,
    }));
    setPhase('BATTLE');
  };

  const handleReturnToStages = () => {
    const derived = computeDerivedStats(progress);
    setActiveBossId(null);
    setProgress((prev) => ({
      ...prev,
      hp: derived.maxHp,
      mp: derived.maxMp,
    }));
    setPhase('MARIO_RUN');
    setBanner({
      title: 'Rested & Recharged!',
      text: 'HP and Focus restored to 100%. Visit the Power-Up Shop or replay earlier stages for extra Gold & XP before challenging the boss again!',
    });
  };

  const handleMarioComplete = useCallback(
    (rewards: MarioRunRewards, launchBoss: boolean) => {
      const stage = MARIO_STAGES[rewards.stageId];
      let leveledUp = false;
      let nextLevelVal = progress.level;

      setProgress((prev) => {
        let level = prev.level;
        let xp = prev.xp + rewards.xpEarned;
        let xpToNext = prev.xpToNext;

        while (xp >= xpToNext) {
          xp -= xpToNext;
          level += 1;
          xpToNext = Math.round(xpToNext * 1.45);
          leveledUp = true;
        }
        nextLevelVal = level;

        const additions = rewards.itemsFound.map((itemId) => ({ itemId, quantity: 1 }));
        const nextInv = addInventoryItems(prev.inventory, additions);

        // Auto-equip any stronger weapon/armor/accessory popped from Mario ? blocks!
        const nextEquip = { ...prev.equipment };
        for (const itemId of rewards.itemsFound) {
          const item = ITEMS[itemId];
          if (!item) continue;
          if (item.category === 'weapon') {
            const cur = nextEquip.weapon ? ITEMS[nextEquip.weapon]?.atkBonus ?? 0 : 0;
            if ((item.atkBonus ?? 0) > cur) nextEquip.weapon = itemId;
          } else if (item.category === 'armor') {
            const cur = nextEquip.armor ? ITEMS[nextEquip.armor]?.defBonus ?? 0 : 0;
            if ((item.defBonus ?? 0) > cur) nextEquip.armor = itemId;
          } else if (item.category === 'accessory') {
            const cur = nextEquip.accessory ? ITEMS[nextEquip.accessory]?.atkBonus ?? 0 : -1;
            if (!nextEquip.accessory || (item.atkBonus ?? 0) > cur) nextEquip.accessory = itemId;
          }
        }

        const prevCleared = prev.clearedMarioStages ?? [];
        const nextCleared = prevCleared.includes(rewards.stageId)
          ? prevCleared
          : [...prevCleared, rewards.stageId];

        const draft: PlayerProgress = {
          ...prev,
          level,
          xp,
          xpToNext,
          gold: prev.gold + rewards.goldEarned,
          equipment: nextEquip,
          inventory: nextInv,
          clearedMarioStages: nextCleared,
          zone: stage.linkedZone,
        };

        const derived = computeDerivedStats(draft);
        return {
          ...draft,
          hp: leveledUp ? derived.maxHp : Math.min(derived.maxHp, draft.hp + 18),
          mp: leveledUp ? derived.maxMp : Math.min(derived.maxMp, draft.mp + 12),
        };
      });

      if (leveledUp) {
        retroAudio.playLevelUp();
      }

      if (launchBoss && stage.linkedBossId) {
        setActiveBossId(stage.linkedBossId);
        setBanner(null);
        setPhase('BATTLE');
        return;
      }

      const curIdx = MARIO_STAGE_ORDER.indexOf(rewards.stageId);
      const nextStageId =
        curIdx >= 0 && curIdx < MARIO_STAGE_ORDER.length - 1
          ? MARIO_STAGE_ORDER[curIdx + 1]
          : rewards.stageId;

      const itemNames = rewards.itemsFound
        .map((id) => ITEMS[id]?.name)
        .filter(Boolean)
        .join(', ');

      setActiveMarioStage(nextStageId);
      setPhase('MARIO_RUN');
      setBanner({
        title: leveledUp
          ? `LEVEL UP! Lv.${nextLevelVal} · ${stage.worldCode} Clear!`
          : `${stage.worldCode} Clear!`,
        text: `Earned +${rewards.goldEarned} Gold & +${rewards.xpEarned} XP${
          itemNames ? ` plus ${itemNames}` : ''
        }. Next up: ${MARIO_STAGES[nextStageId].worldCode} · ${MARIO_STAGES[nextStageId].title}!`,
      });
    },
    [progress.level]
  );

  if (phase === 'TITLE') {
    return (
      <TitleScreen
        hasSavedGame={hasSavedGame}
        recentRuns={recentRuns}
        onStartNew={handleStartNew}
        onContinue={handleContinue}
      />
    );
  }

  if (phase === 'VICTORY') {
    return (
      <VictoryScreen
        progress={progress}
        latestRun={latestRun}
        onPlayAgain={handleStartNew}
        onKeepExploring={() => setPhase('MARIO_RUN')}
      />
    );
  }

  if (phase === 'DEFEAT') {
    const bossName = activeBossId ? BOSSES[activeBossId]?.name ?? 'The Boss' : 'The Boss';
    return (
      <DefeatScreen
        bossName={bossName}
        onRetryBoss={handleRetryBoss}
        onReturnHome={handleReturnToStages}
      />
    );
  }

  const activeBoss = activeBossId ? BOSSES[activeBossId] : null;
  const activeStageDef = MARIO_STAGES[activeMarioStage];
  const world2Unlocked = isMarioStageUnlocked('world_2_1');
  const clearedCount = MARIO_STAGE_ORDER.filter((id) => isStageCleared(progress, id)).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#0d1021] text-[#f3f0e6]">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b-2 border-[#2b345c] bg-[#12162b] px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
        {/* Zone 1: Wordmark */}
        <button
          type="button"
          onClick={() => {
            retroAudio.playClick();
            setPhase('TITLE');
          }}
          className="font-pixel text-sm sm:text-base text-[#fef3c7] hover:text-[#fbbf24] transition-colors whitespace-nowrap shrink-0"
        >
          SUPER DEV BROS.
        </button>

        {/* Zone 2: Primary World & Shop Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-xs font-medium"
        >
          <button
            type="button"
            disabled={phase === 'BATTLE'}
            onClick={() => {
              retroAudio.playJump();
              setBanner(null);
              const firstW1 =
                MARIO_STAGE_ORDER.slice(0, 4).find((id) => !isStageCleared(progress, id)) ??
                'world_1_1';
              setActiveMarioStage(firstW1);
              setPhase('MARIO_RUN');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              phase === 'MARIO_RUN' && activeMarioStage.startsWith('world_1')
                ? 'text-[#fde68a] border-b-2 border-[#fbbf24]'
                : phase !== 'BATTLE'
                ? 'text-[#cbd5e1] hover:text-white'
                : 'text-[#475569] cursor-not-allowed'
            }`}
          >
            World 1 · Commute
          </button>

          <button
            type="button"
            disabled={!world2Unlocked || phase === 'BATTLE'}
            onClick={() => {
              retroAudio.playJump();
              setBanner(null);
              const firstW2 =
                MARIO_STAGE_ORDER.slice(4).find((id) => !isStageCleared(progress, id)) ??
                'world_2_1';
              setActiveMarioStage(firstW2);
              setPhase('MARIO_RUN');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              phase === 'MARIO_RUN' && activeMarioStage.startsWith('world_2')
                ? 'text-[#fde68a] border-b-2 border-[#fbbf24]'
                : world2Unlocked && phase !== 'BATTLE'
                ? 'text-[#cbd5e1] hover:text-white'
                : 'text-[#475569] cursor-not-allowed'
            }`}
          >
            World 2 · Office Castle
          </button>

          <button
            type="button"
            disabled={phase === 'BATTLE'}
            onClick={openContextualShop}
            className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 flex items-center gap-1.5 ${
              phase !== 'BATTLE'
                ? 'text-[#cbd5e1] hover:text-[#fde68a]'
                : 'text-[#475569] cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Power-Up Shop</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              setPhase('TITLE');
            }}
            className="whitespace-nowrap shrink-0 text-[#cbd5e1] hover:text-white transition-colors pb-0.5"
          >
            Title
          </button>
        </nav>

        {/* Zone 3: Sound & Compact Utility */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openContextualShop}
            disabled={phase === 'BATTLE'}
            aria-label="Open Power-Up Shop"
            className="pixel-btn bg-[#1e2647] p-1.5 text-[#fde68a] md:hidden disabled:opacity-40"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
            className="pixel-btn bg-[#1e2647] px-3 py-1.5 text-xs text-[#e2e8f0] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              setPhase('TITLE');
            }}
            aria-label="Return to Title Menu"
            className="pixel-btn bg-[#1e2647] p-1.5 text-[#cbd5e1] hover:text-white md:hidden"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Responsive Split Stage */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Dominant Focal Anchor: 8-Stage Mario World Map + Active Stage OR Boss Battle */}
        <section className="lg:col-span-8 xl:col-span-8 flex flex-col min-w-0 gap-3">
          {phase === 'MARIO_RUN' && (
            <>
              {/* 8-Stage Mario World Map Path */}
              <div className="pixel-panel p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="font-pixel text-[10px] text-[#fde68a]">
                    MARIO WORLD MAP · 8 STAGES
                  </span>
                  <span className="font-stats text-xs text-[#86efac]">
                    {clearedCount}/8 Cleared
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {MARIO_STAGE_ORDER.map((stageId) => {
                    const st = MARIO_STAGES[stageId];
                    const unlocked = isMarioStageUnlocked(stageId);
                    const cleared = isStageCleared(progress, stageId);
                    const active = activeMarioStage === stageId;
                    const isFinal = stageId === 'world_2_4';
                    const hasBoss = Boolean(st.linkedBossId);

                    return (
                      <button
                        key={stageId}
                        type="button"
                        disabled={!unlocked}
                        title={`${st.worldCode}: ${st.title}`}
                        onClick={() => {
                          retroAudio.playJump();
                          setBanner(null);
                          setActiveMarioStage(stageId);
                        }}
                        className={`pixel-btn px-2 py-2 flex flex-col items-center justify-center gap-1 transition-all ${
                          active
                            ? 'bg-[#2a3463] border-[#fbbf24] text-[#fef3c7]'
                            : cleared
                            ? 'bg-[#064e3b]/70 border-[#16a34a] text-[#bbf7d0]'
                            : unlocked
                            ? 'bg-[#161b33] border-[#48548c] text-[#e2e8f0] hover:border-[#93c5fd]'
                            : 'bg-[#0d1021] border-[#1e293b] text-[#475569] opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-1 font-pixel text-[10px]">
                          <span>{st.shortCode}</span>
                          {cleared ? (
                            <Check className="w-3 h-3 text-[#4ade80]" />
                          ) : !unlocked ? (
                            <Lock className="w-2.5 h-2.5 text-[#64748b]" />
                          ) : isFinal ? (
                            <Crown className="w-3 h-3 text-[#fbbf24]" />
                          ) : hasBoss ? (
                            <Swords className="w-3 h-3 text-[#f87171]" />
                          ) : null}
                        </div>
                        <span className="text-[10px] leading-none truncate max-w-full opacity-85">
                          {st.startSign}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Retro Stage / Boss Reward Banner */}
              {banner && (
                <div className="pixel-panel-dark border-[#16a34a] bg-[#064e3b]/40 px-3.5 py-2.5 flex items-start justify-between gap-3">
                  <div className="space-y-0.5 text-xs">
                    <div className="font-pixel text-[10px] text-[#4ade80]">{banner.title}</div>
                    <p className="text-[#e2e8f0] leading-snug">{banner.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.playClick();
                      setBanner(null);
                    }}
                    aria-label="Dismiss Notice"
                    className="text-[#94a3b8] hover:text-white p-0.5 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <MarioRunStage
                key={activeMarioStage}
                stageId={activeMarioStage}
                bossAlreadyDefeated={
                  activeStageDef.linkedBossId
                    ? progress.defeatedBosses.includes(activeStageDef.linkedBossId)
                    : false
                }
                isFinalStage={activeMarioStage === 'world_2_4'}
                useCartoonStyle={useCartoonStyle}
                onComplete={handleMarioComplete}
                onOpenShop={openContextualShop}
              />
            </>
          )}

          {phase === 'BATTLE' && activeBoss && (
            <BattleArena
              key={activeBoss.id}
              boss={activeBoss}
              progress={progress}
              useCartoonStyle={useCartoonStyle}
              onUpdatePlayerVitals={handleUpdateBattleVitals}
              onBattleWin={handleBattleWin}
              onBattleLose={handleBattleLose}
              onRetreat={() => {
                setActiveBossId(null);
                setPhase('MARIO_RUN');
              }}
            />
          )}
        </section>

        {/* Right Integrated RPG Inventory, Quests & Squad Dossier */}
        <section className="lg:col-span-4 xl:col-span-4 min-w-0">
          <RpgSidebar
            progress={progress}
            inBattle={phase === 'BATTLE'}
            useCartoonStyle={useCartoonStyle}
            onToggleArtStyle={() => setUseCartoonStyle((v) => !v)}
            onEquipItem={handleEquipItem}
            onUseConsumable={handleUseConsumable}
          />
        </section>
      </main>

      {/* Interactive Power-Up Shop Overlay */}
      {activeShopId && (
        <ShopModal
          shopId={activeShopId}
          progress={progress}
          onBuyItem={handleBuyItem}
          onSwitchShop={(nextShop) => setActiveShopId(nextShop)}
          onClose={() => setActiveShopId(null)}
        />
      )}
    </div>
  );
}
