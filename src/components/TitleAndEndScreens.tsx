import React from 'react';
import { Award, Play, RotateCcw, Trophy } from 'lucide-react';
import { GAME_ASSETS } from '../data/gameData';
import { CompletedRunRecord, PlayerProgress } from '../types/game';
import { retroAudio } from '../utils/retroAudio';

interface TitleScreenProps {
  hasSavedGame: boolean;
  recentRuns: CompletedRunRecord[];
  onStartNew: () => void;
  onContinue: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedGame,
  recentRuns,
  onStartNew,
  onContinue,
}) => {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-8 bg-[#0d1021]">
      <div className="w-full max-w-5xl pixel-panel overflow-hidden">
        {/* Hero Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Visual Showcase — Office Tower + Cast Portraits */}
          <div className="lg:col-span-7 relative min-h-[280px] lg:min-h-[440px] bg-[#090b17] overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-[#353f6e]">
            <img
              src={GAME_ASSETS.officePixel}
              alt="The Office Tower"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pixelated"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090b17]/95 via-[#090b17]/35 to-transparent" />

            {/* Cast Preview Lockup at bottom */}
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-[#fbbf24] bg-[#161b33] overflow-hidden shrink-0">
                  <img
                    src={GAME_ASSETS.heroCartoon}
                    alt="Cartoon Developer Hero"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="font-pixel text-[10px] text-[#fde68a]">YOU · DEV HERO</div>
                  <div className="text-xs text-[#e2e8f0] mt-1">Mario Run + RPG Boss Quest</div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-right">
                <div>
                  <div className="font-pixel text-[10px] text-[#fca5a5]">FINAL BOSS</div>
                  <div className="text-xs text-[#e2e8f0] mt-1">Floor 5 Release Gatekeeper</div>
                </div>
                <div className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-[#dc2626] bg-[#1b1024] overflow-hidden shrink-0">
                  <img
                    src={GAME_ASSETS.bossCartoon}
                    alt="Cartoon Final Boss"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Title & Action Column */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="text-xs text-[#94a3b8]">Retro Mario Platformer + Developer RPG</div>
              <h1 className="font-pixel text-2xl sm:text-3xl leading-snug text-[#fef3c7] [text-wrap:balance]">
                SUPER DEV BROS.
              </h1>
              <p className="text-sm text-[#cbd5e1] leading-relaxed">
                Run and double-jump through 8 Mario-style worlds from Home to the 5th-Floor Office
                Castle—bonk ? blocks for dev gear, stomp bugs, cheer with your QA & Dev squad, and
                defeat 4 epic RPG bosses.
              </p>

              <div className="space-y-2 pt-2 border-t border-[#2b345c] text-xs text-[#cbd5e1]">
                <div className="flex gap-2.5">
                  <span className="font-stats text-[#fbbf24]">W1.</span>
                  <span>Home Dash · Chai Street · Office Tower Climb · Floor 2 Frontend</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-stats text-[#fbbf24]">W2.</span>
                  <span>API Pipeworks · QA Gauntlet · Server Dungeon · Boss Castle</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-stats text-[#fbbf24]">RPG.</span>
                  <span>Auto-Run & 1-Tap Jump, RPG Inventory, Power-Up Shop & Boss Battles!</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {hasSavedGame && (
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playPickup();
                    onContinue();
                  }}
                  className="w-full pixel-btn pixel-btn-primary py-3 px-4 font-pixel text-xs flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  <span>Continue Quest</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  retroAudio.playPickup();
                  onStartNew();
                }}
                className={`w-full pixel-btn py-3 px-4 font-pixel text-xs flex items-center justify-center gap-2 whitespace-nowrap ${
                  hasSavedGame
                    ? 'bg-[#1e2647] text-[#f8fafc] hover:bg-[#2a3463]'
                    : 'pixel-btn-primary'
                }`}
              >
                <Play className="w-4 h-4" />
                <span>{hasSavedGame ? 'Start New Game' : 'Start Game'}</span>
              </button>

              {recentRuns.length > 0 && (
                <div className="pt-3 border-t border-[#2b345c] flex items-center justify-between text-xs text-[#94a3b8]">
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-[#fbbf24]" />
                    Best Deploy Rank
                  </span>
                  <span className="font-stats text-[#fde68a]">
                    Rank {recentRuns[0].rank} · {recentRuns[0].totalTurns} turns · Lv.
                    {recentRuns[0].level}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface VictoryScreenProps {
  progress: PlayerProgress;
  latestRun: CompletedRunRecord | null;
  onPlayAgain: () => void;
  onKeepExploring: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  progress,
  latestRun,
  onPlayAgain,
  onKeepExploring,
}) => {
  const rank = latestRun?.rank ?? 'A';
  const durationSec = latestRun?.durationSec ?? 0;
  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0d1021]">
      <div className="pixel-panel w-full max-w-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="flex items-center -space-x-3 shrink-0">
            <div className="w-20 h-20 border-2 border-[#fbbf24] overflow-hidden bg-[#161b33] z-10">
              <img
                src={GAME_ASSETS.heroCartoon}
                alt="Victorious Hero"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-20 h-20 border-2 border-[#4ade80] overflow-hidden bg-[#090b17]">
              <img
                src={GAME_ASSETS.bossCartoon}
                alt="Release Approved"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="text-center sm:text-left">
            <div className="font-pixel text-xs text-[#4ade80] mb-1.5">PRODUCTION DEPLOYED!</div>
            <h2 className="font-pixel text-xl sm:text-2xl text-[#fef3c7]">QUEST COMPLETE</h2>
            <p className="text-sm text-[#cbd5e1] mt-2 leading-relaxed">
              Every bug squashed, PR approved under the golden balloons, and zero regressions in
              production. Time to head home victorious!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-stats">
          <div className="pixel-panel-dark p-3 text-center">
            <div className="text-[11px] text-[#94a3b8]">Sprint Rank</div>
            <div className="font-pixel text-xl text-[#fbbf24] mt-1 flex items-center justify-center gap-1">
              <Award className="w-5 h-5" />
              {rank}
            </div>
          </div>
          <div className="pixel-panel-dark p-3 text-center">
            <div className="text-[11px] text-[#94a3b8]">Final Level</div>
            <div className="text-lg font-semibold text-[#f8fafc] mt-1">Lv.{progress.level}</div>
          </div>
          <div className="pixel-panel-dark p-3 text-center">
            <div className="text-[11px] text-[#94a3b8]">Battle Turns</div>
            <div className="text-lg font-semibold text-[#7dd3fc] mt-1">{progress.totalTurns}</div>
          </div>
          <div className="pixel-panel-dark p-3 text-center">
            <div className="text-[11px] text-[#94a3b8]">Run Time</div>
            <div className="text-lg font-semibold text-[#86efac] mt-1">
              {mins}m {secs.toString().padStart(2, '0')}s
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onKeepExploring}
            className="pixel-btn bg-[#1e2647] px-4 py-2.5 text-xs font-semibold text-[#f8fafc] whitespace-nowrap"
          >
            Continue Exploring
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="pixel-btn pixel-btn-primary px-5 py-2.5 font-pixel text-xs flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface DefeatScreenProps {
  bossName: string;
  onRetryBoss: () => void;
  onReturnHome: () => void;
}

export const DefeatScreen: React.FC<DefeatScreenProps> = ({
  bossName,
  onRetryBoss,
  onReturnHome,
}) => (
  <div className="min-h-screen flex items-center justify-center p-4 bg-[#0d1021]">
    <div className="pixel-panel w-full max-w-md p-6 space-y-5 text-center">
      <div className="font-pixel text-xs text-[#f87171]">OUT OF ENERGY</div>
      <h2 className="font-pixel text-lg text-[#fef3c7]">BURNOUT DETECTED</h2>
      <p className="text-sm text-[#cbd5e1] leading-relaxed">
        {bossName} overwhelmed your sprint energy! Take a quick coffee break and jump right back in
        with all your gear intact.
      </p>
      <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
        <button
          type="button"
          onClick={onRetryBoss}
          className="pixel-btn pixel-btn-primary px-4 py-2.5 text-xs font-pixel whitespace-nowrap"
        >
          Retry Boss
        </button>
        <button
          type="button"
          onClick={onReturnHome}
          className="pixel-btn bg-[#1e2647] px-4 py-2.5 text-xs font-semibold text-[#f8fafc] whitespace-nowrap"
        >
          Rest at Home
        </button>
      </div>
    </div>
  </div>
);
