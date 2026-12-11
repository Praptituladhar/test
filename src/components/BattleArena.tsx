import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Backpack, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import {
  computeDerivedStats,
  GAME_ASSETS,
  HERO_SKILLS,
  ITEMS,
} from '../data/gameData';
import {
  BossDefinition,
  BossMove,
  FloatingDamageText,
  PlayerProgress,
  SkillDefinition,
} from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { BossPixelVisual, HeroPixelSprite, PixelItemIcon } from './PixelSprite';

interface BattleArenaProps {
  boss: BossDefinition;
  progress: PlayerProgress;
  useCartoonStyle: boolean;
  onUpdatePlayerVitals: (hp: number, mp: number, consumedItemId?: string) => void;
  onBattleWin: (boss: BossDefinition, turnsTaken: number, finalHp: number, finalMp: number) => void;
  onBattleLose: (turnsTaken: number) => void;
  onRetreat: () => void;
}

type CommandMenu = 'ROOT' | 'SKILLS' | 'ITEMS' | 'TIMING';

export const BattleArena: React.FC<BattleArenaProps> = ({
  boss,
  progress,
  useCartoonStyle,
  onUpdatePlayerVitals,
  onBattleWin,
  onBattleLose,
  onRetreat,
}) => {
  const stats = computeDerivedStats(progress);

  const [heroHp, setHeroHp] = useState(progress.hp);
  const [heroMp, setHeroMp] = useState(progress.mp);
  const [heroShield, setHeroShield] = useState(0);
  const [reflectNext, setReflectNext] = useState(false);
  const [defending, setDefending] = useState(false);

  const [bossHp, setBossHp] = useState(boss.maxHp);
  const [bossShield, setBossShield] = useState(boss.maxShield);
  const [bossBroken, setBossBroken] = useState(false);
  const [bossStunTurns, setBossStunTurns] = useState(0);
  const [bossDefDebuffTurns, setBossDefDebuffTurns] = useState(0);
  const [phase2, setPhase2] = useState(false);

  const [turn, setTurn] = useState(1);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [menu, setMenu] = useState<CommandMenu>('ROOT');
  const [nextBossMove, setNextBossMove] = useState<BossMove>(boss.moves[0]);
  const [battleLog, setBattleLog] = useState<string[]>([boss.introDialogue]);

  // Animation states
  const [heroAnim, setHeroAnim] = useState<'idle' | 'lunge' | 'hit'>('idle');
  const [bossAnim, setBossAnim] = useState<'idle' | 'lunge' | 'hit'>('idle');
  const [floatingTexts, setFloatingTexts] = useState<FloatingDamageText[]>([]);

  // Timing strike bar state (0..100)
  const [timingPos, setTimingPos] = useState(0);
  const timingPosRef = useRef(0);
  const timingActiveRef = useRef(false);
  const timeoutIdsRef = useRef<number[]>([]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutIdsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    retroAudio.playBossIntro();
    return () => {
      timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutIdsRef.current = [];
    };
  }, []);

  const pushLog = useCallback((line: string) => {
    setBattleLog((prev) => [line, ...prev].slice(0, 4));
  }, []);

  const spawnFloat = useCallback(
    (target: 'hero' | 'boss', text: string, tone: FloatingDamageText['tone']) => {
      const id = Date.now() + Math.floor(Math.random() * 10000);
      setFloatingTexts((prev) => [...prev, { id, target, text, tone }]);
      schedule(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 950);
    },
    [schedule]
  );

  const pickNextMove = useCallback(
    (isP2: boolean, turnIdx: number): BossMove => {
      const pool = isP2 && boss.phase2Moves ? boss.phase2Moves : boss.moves;
      return pool[turnIdx % pool.length];
    },
    [boss]
  );

  const triggerBossTurn = useCallback(
    (
      currentHeroHp: number,
      currentHeroMp: number,
      currentHeroShield: number,
      isDefending: boolean,
      hasReflect: boolean,
      currentBossHp: number,
      currentBossShield: number,
      currentStun: number,
      isBroken: boolean,
      currentDebuff: number,
      isP2: boolean,
      currentTurn: number,
      moveToExecute: BossMove
    ) => {
      schedule(() => {
        // Stunned or Shield-Broken boss skips turn!
        if (currentStun > 0 || isBroken) {
          const nextStun = Math.max(0, currentStun - 1);
          setBossStunTurns(nextStun);
          if (isBroken) {
            setBossBroken(false);
            setBossShield(boss.maxShield);
            pushLog(`${boss.name} recovers from Stack-Trace Break and restores its shields!`);
            spawnFloat('boss', 'RECOVERED', 'status');
          } else {
            pushLog(`${boss.name} is stunned by your Rubber Duck and skips its turn!`);
            spawnFloat('boss', 'STUNNED!', 'status');
          }
          setDefending(false);
          setReflectNext(false);
          setBossDefDebuffTurns(Math.max(0, currentDebuff - 1));
          const upcoming = pickNextMove(isP2, currentTurn);
          setNextBossMove(upcoming);
          setTurn(currentTurn + 1);
          setIsPlayerTurn(true);
          return;
        }

        // Boss executes move
        setBossAnim('lunge');
        schedule(() => setBossAnim('idle'), 300);

        let updatedBossShield = currentBossShield;
        let updatedBossHp = currentBossHp;

        if (moveToExecute.type === 'buff_shield' && moveToExecute.shieldGain) {
          updatedBossShield = Math.min(boss.maxShield, currentBossShield + moveToExecute.shieldGain);
          setBossShield(updatedBossShield);
          retroAudio.playShield();
          spawnFloat('boss', `+${moveToExecute.shieldGain} SHIELD`, 'shield');
        }

        const rawDmg = moveToExecute.damage;
        const afterDef = Math.max(4, rawDmg - Math.floor(stats.def * 0.6));
        const mitigated = isDefending ? Math.max(2, Math.floor(afterDef * 0.45)) : afterDef;

        let absorbedByShield = 0;
        let remainingDamage = mitigated;
        let nextShield = currentHeroShield;

        if (nextShield > 0) {
          absorbedByShield = Math.min(nextShield, remainingDamage);
          nextShield -= absorbedByShield;
          remainingDamage -= absorbedByShield;
        }

        const nextHp = Math.max(0, currentHeroHp - remainingDamage);
        const mpLoss = moveToExecute.mpDrain ? moveToExecute.mpDrain : 0;
        const nextMp = Math.max(0, currentHeroMp - mpLoss);

        setHeroShield(nextShield);
        setHeroHp(nextHp);
        setHeroMp(nextMp);
        onUpdatePlayerVitals(nextHp, nextMp);

        setHeroAnim('hit');
        retroAudio.playEnemyHit();
        schedule(() => setHeroAnim('idle'), 300);

        if (absorbedByShield > 0 && remainingDamage === 0) {
          spawnFloat('hero', 'BLOCKED!', 'shield');
        } else {
          spawnFloat('hero', `-${remainingDamage} HP`, 'damage');
        }

        if (mpLoss > 0) {
          schedule(() => spawnFloat('hero', `-${mpLoss} MP`, 'mp'), 160);
        }

        let logMsg = `${boss.name} used ${moveToExecute.name} for ${remainingDamage} DMG${
          absorbedByShield > 0 ? ` (${absorbedByShield} blocked)` : ''
        }${mpLoss > 0 ? ` and drained ${mpLoss} MP` : ''}!`;

        // Unit Test Barrier reflection
        if (hasReflect && mitigated > 0) {
          const reflected = Math.max(6, Math.floor(mitigated * 0.35));
          updatedBossHp = Math.max(1, updatedBossHp - reflected);
          setBossHp(updatedBossHp);
          spawnFloat('boss', `-${reflected} REFLECT`, 'crit');
          logMsg += ` Unit Test Barrier reflected ${reflected} DMG!`;
        }

        pushLog(logMsg);

        if (nextHp <= 0) {
          retroAudio.playDefeat();
          schedule(() => onBattleLose(currentTurn), 750);
          return;
        }

        setDefending(false);
        setReflectNext(false);
        setBossDefDebuffTurns(Math.max(0, currentDebuff - 1));
        const upcoming = pickNextMove(isP2, currentTurn);
        setNextBossMove(upcoming);
        setTurn(currentTurn + 1);
        setIsPlayerTurn(true);
      }, 650);
    },
    [boss, onBattleLose, onUpdatePlayerVitals, pickNextMove, pushLog, schedule, spawnFloat, stats.def]
  );

  const applyDamageToBoss = useCallback(
    (
      baseDamage: number,
      options: {
        isCrit?: boolean;
        shieldBreak?: number;
        applyDefDebuff?: boolean;
        actionLabel: string;
        nextHeroHp: number;
        nextHeroMp: number;
        nextHeroShield: number;
        isDefending?: boolean;
        hasReflect?: boolean;
        stunBonus?: number;
      }
    ) => {
      setIsPlayerTurn(false);
      setMenu('ROOT');
      setHeroAnim('lunge');
      schedule(() => setHeroAnim('idle'), 280);

      let dmg = baseDamage;
      if (bossDefDebuffTurns > 0 || options.applyDefDebuff) {
        dmg = Math.round(dmg * 1.25);
      }
      if (bossBroken) {
        dmg = Math.round(dmg * 1.35);
      }
      if (options.isCrit) {
        dmg = Math.round(dmg * 1.55);
      }

      const nextBossHp = Math.max(0, bossHp - dmg);
      let nextBossShield = bossShield;
      let nextBroken = bossBroken;

      if (options.shieldBreak && nextBossShield > 0) {
        nextBossShield = Math.max(0, nextBossShield - options.shieldBreak);
        if (nextBossShield === 0) {
          nextBroken = true;
        }
      }

      const nextDebuff = options.applyDefDebuff ? 2 : bossDefDebuffTurns;
      const nextStun = bossStunTurns + (options.stunBonus ?? 0);

      setBossHp(nextBossHp);
      setBossShield(nextBossShield);
      setBossBroken(nextBroken);
      setBossDefDebuffTurns(nextDebuff);
      setBossStunTurns(nextStun);

      setBossAnim('hit');
      schedule(() => setBossAnim('idle'), 300);

      if (options.isCrit) {
        retroAudio.playCrit();
        spawnFloat('boss', `-${dmg} CRIT!`, 'crit');
      } else {
        retroAudio.playAttack();
        spawnFloat('boss', `-${dmg}`, 'damage');
      }

      if (nextBroken && !bossBroken) {
        schedule(() => spawnFloat('boss', 'SHIELD BREAK!', 'status'), 150);
      }

      let logEntry = `${options.actionLabel} dealt ${dmg} DMG${options.isCrit ? ' (CRITICAL COMMIT!)' : ''}!`;
      if (nextBroken && !bossBroken) {
        logEntry += ` ${boss.name}'s Stack-Trace Shield shattered!`;
      }

      // Check victory
      if (nextBossHp <= 0) {
        pushLog(`${logEntry} ${boss.defeatDialogue}`);
        retroAudio.playVictory();
        schedule(() => {
          onBattleWin(boss, turn, options.nextHeroHp, options.nextHeroMp);
        }, 900);
        return;
      }

      // Check Final Boss Phase 2 transition
      let nextPhase2 = phase2;
      if (!phase2 && boss.phase2Dialogue && nextBossHp <= boss.maxHp * 0.5) {
        nextPhase2 = true;
        setPhase2(true);
        retroAudio.playBossIntro();
        pushLog(boss.phase2Dialogue);
        spawnFloat('boss', 'PHASE 2!', 'crit');
      } else {
        pushLog(logEntry);
      }

      triggerBossTurn(
        options.nextHeroHp,
        options.nextHeroMp,
        options.nextHeroShield,
        options.isDefending ?? false,
        options.hasReflect ?? false,
        nextBossHp,
        nextBossShield,
        nextStun,
        nextBroken,
        nextDebuff,
        nextPhase2,
        turn,
        nextBossMove
      );
    },
    [
      boss,
      bossBroken,
      bossDefDebuffTurns,
      bossHp,
      bossShield,
      bossStunTurns,
      nextBossMove,
      onBattleWin,
      phase2,
      pushLog,
      schedule,
      spawnFloat,
      triggerBossTurn,
      turn,
    ]
  );

  // Resolve Timing Bar Strike
  const resolveTimingStrike = useCallback(
    (pos: number) => {
      if (!timingActiveRef.current) return;
      timingActiveRef.current = false;

      const inSweetSpot = pos >= 40 && pos <= 60;
      const randomCrit = Math.random() * 100 < stats.crit;
      const isCrit = inSweetSpot || randomCrit;
      const mpRegen = 8;
      const nextMp = Math.min(stats.maxMp, heroMp + mpRegen);
      setHeroMp(nextMp);
      onUpdatePlayerVitals(heroHp, nextMp);
      spawnFloat('hero', `+${mpRegen} MP`, 'mp');

      applyDamageToBoss(stats.atk, {
        isCrit,
        shieldBreak: inSweetSpot ? 1 : 0,
        actionLabel: inSweetSpot ? 'Perfect Code Strike' : 'Code Strike',
        nextHeroHp: heroHp,
        nextHeroMp: nextMp,
        nextHeroShield: heroShield,
      });
    },
    [applyDamageToBoss, heroHp, heroMp, heroShield, onUpdatePlayerVitals, spawnFloat, stats]
  );

  // Animate Timing Bar when in TIMING menu
  useEffect(() => {
    if (menu !== 'TIMING') return;
    timingActiveRef.current = true;
    timingPosRef.current = 0;
    setTimingPos(0);

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      if (!timingActiveRef.current) return;
      const dt = (now - last) / 1000;
      last = now;
      const next = timingPosRef.current + dt * 92;
      if (next >= 100) {
        resolveTimingStrike(100);
        return;
      }
      timingPosRef.current = next;
      setTimingPos(next);
      rafId = requestAnimationFrame(step);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        resolveTimingStrike(timingPosRef.current);
      }
    };

    window.addEventListener('keydown', onKey);
    rafId = requestAnimationFrame(step);

    return () => {
      timingActiveRef.current = false;
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(rafId);
    };
  }, [menu, resolveTimingStrike]);

  const handleUseSkill = (skill: SkillDefinition) => {
    if (!isPlayerTurn || heroMp < skill.mpCost) return;
    const nextMp = heroMp - skill.mpCost;
    setHeroMp(nextMp);

    if (skill.kind === 'shield') {
      const gained = skill.shieldAmount ?? 24;
      const nextShield = heroShield + gained;
      setHeroShield(nextShield);
      setReflectNext(true);
      setIsPlayerTurn(false);
      setMenu('ROOT');
      onUpdatePlayerVitals(heroHp, nextMp);
      retroAudio.playShield();
      spawnFloat('hero', `+${gained} SHIELD`, 'shield');
      pushLog(`Unit Test Barrier active! +${gained} Shield and 35% damage reflect on the next hit.`);
      triggerBossTurn(
        heroHp,
        nextMp,
        nextShield,
        false,
        true,
        bossHp,
        bossShield,
        bossStunTurns,
        bossBroken,
        bossDefDebuffTurns,
        phase2,
        turn,
        nextBossMove
      );
      return;
    }

    if (skill.kind === 'heal') {
      const healAmt = skill.healAmount ?? 42;
      const nextHp = Math.min(stats.maxHp, heroHp + healAmt);
      setHeroHp(nextHp);
      setIsPlayerTurn(false);
      setMenu('ROOT');
      onUpdatePlayerVitals(nextHp, nextMp);
      retroAudio.playHeal();
      spawnFloat('hero', `+${healAmt} HP`, 'heal');
      pushLog(`Git Revert restored ${healAmt} HP cleanly!`);
      triggerBossTurn(
        nextHp,
        nextMp,
        heroShield,
        false,
        reflectNext,
        bossHp,
        bossShield,
        bossStunTurns,
        bossBroken,
        bossDefDebuffTurns,
        phase2,
        turn,
        nextBossMove
      );
      return;
    }

    // Damage or Debuff-Damage or Ultimate skill
    onUpdatePlayerVitals(heroHp, nextMp);
    retroAudio.playSkill();
    const rawDamage = Math.round(stats.atk * (skill.multiplier ?? 1.5));
    const isCrit = Math.random() * 100 < stats.crit;

    applyDamageToBoss(rawDamage, {
      isCrit,
      shieldBreak: skill.breaksShield,
      applyDefDebuff: skill.kind === 'debuff_damage',
      actionLabel: skill.name,
      nextHeroHp: heroHp,
      nextHeroMp: nextMp,
      nextHeroShield: heroShield,
    });
  };

  const handleDefend = () => {
    if (!isPlayerTurn) return;
    setIsPlayerTurn(false);
    setMenu('ROOT');
    setDefending(true);
    const mpGain = 18;
    const nextMp = Math.min(stats.maxMp, heroMp + mpGain);
    setHeroMp(nextMp);
    onUpdatePlayerVitals(heroHp, nextMp);
    retroAudio.playShield();
    spawnFloat('hero', `GUARD +${mpGain} MP`, 'shield');
    pushLog(`You take cover behind clean documentation! Next hit halved & +${mpGain} Focus MP.`);

    triggerBossTurn(
      heroHp,
      nextMp,
      heroShield,
      true,
      reflectNext,
      bossHp,
      bossShield,
      bossStunTurns,
      bossBroken,
      bossDefDebuffTurns,
      phase2,
      turn,
      nextBossMove
    );
  };

  const handleUseBattleItem = (itemId: string) => {
    const item = ITEMS[itemId];
    if (!item || !isPlayerTurn) return;

    if (item.damageBoss) {
      onUpdatePlayerVitals(heroHp, heroMp, itemId);
      retroAudio.playSkill();
      applyDamageToBoss(item.damageBoss, {
        isCrit: false,
        shieldBreak: 1,
        actionLabel: item.name,
        nextHeroHp: heroHp,
        nextHeroMp: heroMp,
        nextHeroShield: heroShield,
      });
      return;
    }

    if (item.stunBossTurns) {
      setIsPlayerTurn(false);
      setMenu('ROOT');
      const nextStun = bossStunTurns + item.stunBossTurns;
      setBossStunTurns(nextStun);
      onUpdatePlayerVitals(heroHp, heroMp, itemId);
      retroAudio.playSkill();
      spawnFloat('boss', 'DUCK STUN!', 'status');
      pushLog(`You explained the bug to your Debug Rubber Duck—${boss.name} is stunned!`);
      triggerBossTurn(
        heroHp,
        heroMp,
        heroShield,
        defending,
        reflectNext,
        bossHp,
        bossShield,
        nextStun,
        bossBroken,
        bossDefDebuffTurns,
        phase2,
        turn,
        nextBossMove
      );
      return;
    }

    // Healing / MP item
    let nextHp = heroHp;
    let nextMp = heroMp;
    if (item.fullHealHp) {
      nextHp = stats.maxHp;
    } else if (item.healHp) {
      nextHp = Math.min(stats.maxHp, heroHp + item.healHp);
    }
    if (item.healMp) {
      nextMp = Math.min(stats.maxMp, heroMp + item.healMp);
    }

    setHeroHp(nextHp);
    setHeroMp(nextMp);
    setIsPlayerTurn(false);
    setMenu('ROOT');
    onUpdatePlayerVitals(nextHp, nextMp, itemId);
    retroAudio.playHeal();
    if (nextHp > heroHp) {
      spawnFloat('hero', `+${nextHp - heroHp} HP`, 'heal');
    }
    if (nextMp > heroMp) {
      schedule(() => spawnFloat('hero', `+${nextMp - heroMp} MP`, 'mp'), 120);
    }
    pushLog(`Used ${item.name}!`);

    triggerBossTurn(
      nextHp,
      nextMp,
      heroShield,
      defending,
      reflectNext,
      bossHp,
      bossShield,
      bossStunTurns,
      bossBroken,
      bossDefDebuffTurns,
      phase2,
      turn,
      nextBossMove
    );
  };

  const battleConsumables = progress.inventory
    .map((entry) => ({ entry, item: ITEMS[entry.itemId] }))
    .filter(({ item }) => item && item.category === 'consumable');

  const hpPct = Math.max(0, Math.min(100, (heroHp / stats.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (heroMp / stats.maxMp) * 100));
  const bossHpPct = Math.max(0, Math.min(100, (bossHp / boss.maxHp) * 100));

  const heroStatusText =
    hpPct <= 25 ? 'CRITICAL' : heroShield > 0 ? `SHIELD +${heroShield}` : 'READY';

  const arenaBackdropClass =
    boss.spriteType === 'chief_architect'
      ? 'bg-gradient-to-b from-[#450a0a] via-[#1f0c1d] to-[#11152c]'
      : boss.spriteType === 'merge_hydra'
      ? 'bg-gradient-to-b from-[#1e293b] via-[#172038] to-[#11152c]'
      : 'bg-gradient-to-b from-[#1a1638] via-[#141a34] to-[#0f1326]';

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Top Battle Metadata Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="font-pixel text-[#fca5a5]">BOSS BATTLE</span>
          <span className="text-[#64748b]" aria-hidden="true">
            ·
          </span>
          <span className="font-stats text-[#cbd5e1]">Turn {turn}</span>
          <span className="text-[#64748b]" aria-hidden="true">
            ·
          </span>
          <span className="text-[#fde68a]">{isPlayerTurn ? 'Your Turn' : 'Boss Acting...'}</span>
        </div>
        {boss.id !== 'chief_architect' && (
          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              onRetreat();
            }}
            className="text-xs text-[#94a3b8] hover:text-[#f8fafc] underline underline-offset-4 whitespace-nowrap"
          >
            Retreat to Map
          </button>
        )}
      </div>

      {/* Main 16-bit Battle Stage */}
      <div className={`relative w-full pixel-panel overflow-hidden ${arenaBackdropClass}`}>
        {/* Decorative foil-curtain stripes for the Final Boss */}
        {boss.spriteType === 'chief_architect' && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-35"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #991b1b 0px, #991b1b 6px, #450a0a 6px, #450a0a 12px, #dc2626 12px, #dc2626 16px)',
            }}
          />
        )}

        <div className="relative z-10 p-4 sm:p-6 flex flex-col gap-5">
          {/* Boss Status & Intent Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="pixel-panel-dark p-3 flex-1 max-w-md">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-pixel text-xs text-[#fef3c7] truncate">{boss.name}</span>
                <span className="font-stats text-xs text-[#fca5a5] whitespace-nowrap">
                  {bossHp}/{boss.maxHp} HP
                </span>
              </div>
              <div className="w-full h-3 bg-[#090b17] border border-[#353f6e] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    phase2 ? 'bg-[#f59e0b]' : 'bg-[#dc2626]'
                  }`}
                  style={{ width: `${bossHpPct}%` }}
                />
              </div>

              {/* Stack-Trace Shield Pips & Status */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#94a3b8]">Shields:</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: boss.maxShield }).map((_, i) => (
                      <span
                        key={i}
                        className={`inline-block w-3 h-3 border ${
                          i < bossShield
                            ? 'bg-[#38bdf8] border-[#bae6fd]'
                            : 'bg-[#090b17] border-[#334155]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[#cbd5e1] flex items-center gap-1.5">
                  {bossBroken && <span className="text-[#fbbf24] font-semibold">BROKEN</span>}
                  {bossStunTurns > 0 && <span className="text-[#fde047] font-semibold">STUNNED</span>}
                  {bossDefDebuffTurns > 0 && (
                    <span className="text-[#38bdf8]">DEF Down ({bossDefDebuffTurns}t)</span>
                  )}
                  {phase2 && <span className="text-[#fb923c] font-semibold">Phase 2</span>}
                </div>
              </div>
            </div>

            {/* Telegraph of Boss Next Move */}
            <div className="pixel-panel-dark px-3.5 py-2.5 sm:text-right">
              <div className="text-[11px] text-[#94a3b8] mb-0.5">Boss Intent</div>
              <div className="text-xs font-semibold text-[#fca5a5]">
                {bossBroken || bossStunTurns > 0
                  ? 'Skipping Turn (Vulnerable!)'
                  : `${nextBossMove.name} · ~${nextBossMove.damage} DMG`}
              </div>
              <div className="text-[11px] text-[#94a3b8] mt-0.5 max-w-[240px]">
                {boss.weaknessHint}
              </div>
            </div>
          </div>

          {/* Combatants Arena Floor */}
          <div className="relative grid grid-cols-2 items-end gap-4 min-h-[210px] sm:min-h-[235px] py-2">
            {/* Hero Side */}
            <div className="relative flex flex-col items-center justify-end">
              {/* Floating numbers for Hero */}
              <div className="pointer-events-none absolute -top-2 left-1/2 z-30">
                {floatingTexts
                  .filter((f) => f.target === 'hero')
                  .map((f) => (
                    <div
                      key={f.id}
                      className={`animate-float-up font-pixel text-xs whitespace-nowrap ${
                        f.tone === 'heal'
                          ? 'text-[#4ade80]'
                          : f.tone === 'mp'
                          ? 'text-[#38bdf8]'
                          : f.tone === 'shield'
                          ? 'text-[#fde68a]'
                          : 'text-[#f87171]'
                      }`}
                    >
                      {f.text}
                    </div>
                  ))}
              </div>

              <div
                className={`relative flex items-end gap-3 ${
                  heroAnim === 'lunge'
                    ? 'animate-lunge-right'
                    : heroAnim === 'hit'
                    ? 'animate-hit-shake brightness-150'
                    : ''
                }`}
              >
                {useCartoonStyle ? (
                  <div className="w-32 h-32 sm:w-40 sm:h-40 border-4 border-[#fbbf24] overflow-hidden bg-[#161b33] shadow-[0_8px_22px_rgba(0,0,0,0.6)]">
                    <img
                      src={GAME_ASSETS.heroCartoon}
                      alt="Cartoon Developer Hero"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <div className="hidden sm:block w-16 h-16 border-2 border-[#fbbf24] overflow-hidden bg-[#0d1021]">
                      <img
                        src={GAME_ASSETS.heroPixel}
                        alt="Developer Hero"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover pixelated"
                      />
                    </div>
                    <HeroPixelSprite facing="right" walking={false} stepFrame={0} size={92} />
                  </>
                )}
              </div>

              {/* Hero Compact Battle Vitals */}
              <div className="mt-3 w-full max-w-[230px] pixel-panel-dark p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-stats">
                  <span className="text-[#86efac]">
                    HP {heroHp}/{stats.maxHp}
                  </span>
                  <span className="text-[#fde68a]">{heroStatusText}</span>
                </div>
                <div className="w-full h-2.5 bg-[#090b17] border border-[#2b345c]">
                  <div
                    className={`h-full transition-all duration-200 ${
                      hpPct <= 25 ? 'bg-[#ef4444]' : 'bg-[#10b981]'
                    }`}
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-stats">
                  <span className="text-[#7dd3fc]">
                    Focus {heroMp}/{stats.maxMp}
                  </span>
                  <span className="text-[#94a3b8]">ATK {stats.atk}</span>
                </div>
                <div className="w-full h-2 bg-[#090b17] border border-[#2b345c]">
                  <div
                    className="h-full bg-[#38bdf8] transition-all duration-200"
                    style={{ width: `${mpPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Boss Side */}
            <div className="relative flex flex-col items-center justify-end">
              {/* Floating numbers for Boss */}
              <div className="pointer-events-none absolute -top-3 left-1/2 z-30">
                {floatingTexts
                  .filter((f) => f.target === 'boss')
                  .map((f) => (
                    <div
                      key={f.id}
                      className={`animate-float-up font-pixel text-xs sm:text-sm whitespace-nowrap ${
                        f.tone === 'crit'
                          ? 'text-[#fde047]'
                          : f.tone === 'shield'
                          ? 'text-[#38bdf8]'
                          : f.tone === 'status'
                          ? 'text-[#c084fc]'
                          : 'text-[#f87171]'
                      }`}
                    >
                      {f.text}
                    </div>
                  ))}
              </div>

              <div
                className={`${
                  bossAnim === 'lunge'
                    ? 'animate-lunge-left'
                    : bossAnim === 'hit'
                    ? 'animate-hit-shake brightness-150'
                    : 'animate-float-bob'
                }`}
              >
                <BossPixelVisual
                  spriteType={boss.spriteType}
                  phase2={phase2}
                  useCartoonStyle={useCartoonStyle}
                />
              </div>
              <div className="mt-2 text-xs text-[#cbd5e1] text-center">{boss.title}</div>
            </div>
          </div>

          {/* Battle Chronicle Box */}
          <div className="pixel-panel-dark p-3 space-y-1">
            {battleLog.slice(0, 2).map((line, i) => (
              <p
                key={i}
                className={`text-xs sm:text-sm leading-snug ${
                  i === 0 ? 'text-[#f8fafc] font-medium' : 'text-[#94a3b8]'
                }`}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Tactile RPG Command Deck */}
      <div className="pixel-panel p-3.5 sm:p-4">
        {menu === 'TIMING' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-pixel text-[#fde68a]">CRITICAL COMMIT TIMING!</span>
              <span className="text-[#cbd5e1]">Press Space or click Strike in the gold zone</span>
            </div>
            <div className="relative w-full h-9 bg-[#090b17] border-2 border-[#48548c] overflow-hidden">
              {/* Sweet spot 40%..60% */}
              <div
                className="absolute top-0 bottom-0 bg-[#f59e0b]/40 border-x-2 border-[#fde047]"
                style={{ left: '40%', width: '20%' }}
              />
              {/* Moving pixel cursor */}
              <div
                className="absolute top-0 bottom-0 w-2.5 bg-[#f8fafc] shadow-[0_0_10px_#fde047]"
                style={{ left: `calc(${timingPos}% - 5px)` }}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => resolveTimingStrike(timingPosRef.current)}
                className="pixel-btn pixel-btn-primary px-6 py-2.5 font-pixel text-xs whitespace-nowrap"
              >
                STRIKE NOW!
              </button>
            </div>
          </div>
        ) : menu === 'SKILLS' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-xs text-[#7dd3fc]">Developer Skills</span>
              <button
                type="button"
                onClick={() => setMenu('ROOT')}
                className="text-xs text-[#cbd5e1] hover:text-white underline underline-offset-4"
              >
                Back
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HERO_SKILLS.map((skill) => {
                const locked = progress.level < skill.minLevel;
                const insufficientMp = heroMp < skill.mpCost;
                const disabled = !isPlayerTurn || locked || insufficientMp;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleUseSkill(skill)}
                    className={`pixel-btn text-left p-2.5 bg-[#1b2240] ${
                      disabled ? 'opacity-45 cursor-not-allowed' : 'hover:bg-[#242e57]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#f8fafc]">{skill.name}</span>
                      <span className="font-stats text-xs text-[#7dd3fc]">
                        {locked ? `Lv.${skill.minLevel}` : `${skill.mpCost} MP`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#cbd5e1] leading-snug">{skill.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : menu === 'ITEMS' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-xs text-[#6ee7b7]">Battle Bag</span>
              <button
                type="button"
                onClick={() => setMenu('ROOT')}
                className="text-xs text-[#cbd5e1] hover:text-white underline underline-offset-4"
              >
                Back
              </button>
            </div>
            {battleConsumables.length === 0 ? (
              <p className="text-xs text-[#94a3b8] py-2">
                No consumable items in your bag. Visit the Chai Stall or Vending Terminal!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {battleConsumables.map(({ entry, item }) => (
                  <button
                    key={entry.itemId}
                    type="button"
                    disabled={!isPlayerTurn}
                    onClick={() => handleUseBattleItem(entry.itemId)}
                    className="pixel-btn text-left p-2.5 bg-[#1b2240] hover:bg-[#242e57] flex items-center gap-2.5 disabled:opacity-45"
                  >
                    <PixelItemIcon icon={item.icon} size={26} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#f8fafc] truncate">
                          {item.name}
                        </span>
                        <span className="font-stats text-xs text-[#fde68a]">x{entry.quantity}</span>
                      </div>
                      <p className="text-[11px] text-[#cbd5e1] truncate">{item.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => {
                retroAudio.playClick();
                setMenu('TIMING');
              }}
              className="pixel-btn pixel-btn-primary px-3 py-3 flex items-center justify-center gap-2 text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
            >
              <Swords className="w-4 h-4 shrink-0" />
              <span>Code Strike</span>
            </button>
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => {
                retroAudio.playClick();
                setMenu('SKILLS');
              }}
              className="pixel-btn bg-[#1d2d57] hover:bg-[#253a70] text-[#e0f2fe] px-3 py-3 flex items-center justify-center gap-2 text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
            >
              <Zap className="w-4 h-4 text-[#38bdf8] shrink-0" />
              <span>Dev Skills</span>
            </button>
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => {
                retroAudio.playClick();
                setMenu('ITEMS');
              }}
              className="pixel-btn bg-[#163832] hover:bg-[#1d4a42] text-[#d1fae5] px-3 py-3 flex items-center justify-center gap-2 text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
            >
              <Backpack className="w-4 h-4 text-[#34d399] shrink-0" />
              <span>Inventory</span>
            </button>
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleDefend}
              className="pixel-btn bg-[#272347] hover:bg-[#342f5e] text-[#ede9fe] px-3 py-3 flex items-center justify-center gap-2 text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
            >
              <Shield className="w-4 h-4 text-[#c4b5fd] shrink-0" />
              <span>Take Cover</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
