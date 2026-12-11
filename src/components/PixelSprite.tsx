import React from 'react';
import { GAME_ASSETS } from '../data/gameData';
import { BossDefinition, PixelIconId } from '../types/game';

interface HeroSpriteProps {
  facing: 'left' | 'right';
  walking: boolean;
  stepFrame: number;
  size?: number;
  className?: string;
}

/**
 * Hand-crafted 16-bit pixel art sprite faithfully modeled after Photo #1:
 * Middle-parted dark hair with low pigtails resting by her shoulders,
 * warm brown skin, friendly eyes, crisp white t-shirt, tiny golden necklace,
 * dark denim pants, and comfy commuter sneakers.
 */
export const HeroPixelSprite: React.FC<HeroSpriteProps> = ({
  facing,
  walking,
  stepFrame,
  size = 64,
  className = '',
}) => {
  const bob = walking && stepFrame % 2 === 1 ? -1 : 0;
  const leftLegY = walking ? (stepFrame % 2 === 0 ? 19 : 18) : 19;
  const rightLegY = walking ? (stepFrame % 2 === 1 ? 19 : 18) : 19;
  const flip = facing === 'left' ? 'scale(-1, 1)' : 'scale(1, 1)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className={`pixelated select-none ${className}`}
      aria-label="Developer Hero Sprite"
    >
      <g transform={facing === 'left' ? `translate(24, ${bob}) ${flip}` : `translate(0, ${bob})`}>
        {/* Ground shadow */}
        <rect x="6" y="22" width="12" height="2" fill="rgba(9,11,23,0.45)" />

        {/* Low pigtails behind shoulders */}
        <rect x="4" y="9" width="3" height="4" fill="#18151d" />
        <rect x="3" y="10" width="2" height="3" fill="#272230" />
        <rect x="17" y="9" width="3" height="4" fill="#18151d" />
        <rect x="19" y="10" width="2" height="3" fill="#272230" />

        {/* Hair crown + center part */}
        <rect x="7" y="2" width="10" height="3" fill="#18151d" />
        <rect x="6" y="3" width="12" height="5" fill="#18151d" />
        <rect x="11" y="2" width="2" height="2" fill="#8b5a3c" />
        <rect x="8" y="3" width="2" height="1" fill="#312b3d" />
        <rect x="14" y="3" width="2" height="1" fill="#312b3d" />

        {/* Face */}
        <rect x="7" y="5" width="10" height="6" fill="#c9855a" />
        <rect x="8" y="10" width="8" height="2" fill="#c9855a" />
        {/* Warm cheek highlight */}
        <rect x="7" y="9" width="2" height="1" fill="#d97c6e" />
        <rect x="15" y="9" width="2" height="1" fill="#d97c6e" />
        {/* Dark eyebrows & expressive eyes */}
        <rect x="8" y="6" width="2" height="1" fill="#1c161d" />
        <rect x="14" y="6" width="2" height="1" fill="#1c161d" />
        <rect x="8" y="7" width="2" height="2" fill="#151118" />
        <rect x="14" y="7" width="2" height="2" fill="#151118" />
        <rect x="9" y="7" width="1" height="1" fill="#ffffff" />
        <rect x="15" y="7" width="1" height="1" fill="#ffffff" />
        {/* Warm smile */}
        <rect x="10" y="10" width="4" height="1" fill="#9c4f49" />

        {/* Neck */}
        <rect x="10" y="12" width="4" height="1" fill="#b7744c" />

        {/* White T-Shirt */}
        <rect x="6" y="13" width="12" height="6" fill="#f8fafc" />
        <rect x="5" y="14" width="2" height="3" fill="#e2e8f0" />
        <rect x="17" y="14" width="2" height="3" fill="#e2e8f0" />
        <rect x="7" y="18" width="10" height="1" fill="#cbd5e1" />
        {/* Gold chain necklace glint */}
        <rect x="9" y="13" width="1" height="1" fill="#f59e0b" />
        <rect x="10" y="14" width="4" height="1" fill="#fbbf24" />
        <rect x="14" y="13" width="1" height="1" fill="#f59e0b" />

        {/* Arms */}
        <rect x="5" y="16" width="2" height="2" fill="#c9855a" />
        <rect x="17" y="16" width="2" height="2" fill="#c9855a" />

        {/* Commuter laptop backpack strap */}
        <rect x="7" y="13" width="1" height="5" fill="#475569" />

        {/* Pants + Animated Legs */}
        <rect x="7" y={leftLegY} width="4" height="3" fill="#283552" />
        <rect x="13" y={rightLegY} width="4" height="3" fill="#1f2942" />
        {/* Sneakers */}
        <rect x="7" y={leftLegY + 2} width="4" height="1" fill="#f8fafc" />
        <rect x="13" y={rightLegY + 2} width="4" height="1" fill="#f8fafc" />
      </g>
    </svg>
  );
};

export const NpcPixelSprite: React.FC<{
  npcId: 'qa_puffer' | 'qa_olive' | 'dev_partner' | 'qa_maroon';
  size?: number;
}> = ({ npcId, size = 56 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className="pixelated select-none"
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <rect x="6" y="22" width="12" height="2" fill="rgba(9,11,23,0.45)" />

      {npcId === 'qa_puffer' && (
        <>
          {/* Short dark hair */}
          <rect x="7" y="2" width="10" height="4" fill="#18151d" />
          <rect x="6" y="4" width="12" height="3" fill="#18151d" />
          {/* Face */}
          <rect x="7" y="5" width="10" height="6" fill="#c68358" />
          <rect x="8" y="10" width="8" height="2" fill="#c68358" />
          <rect x="8" y="7" width="2" height="2" fill="#18151d" />
          <rect x="14" y="7" width="2" height="2" fill="#18151d" />
          <rect x="10" y="10" width="4" height="1" fill="#8d5044" />
          {/* Quilted black puffer jacket */}
          <rect x="5" y="12" width="14" height="7" fill="#1f2937" />
          <rect x="6" y="13" width="12" height="1" fill="#374151" />
          <rect x="6" y="15" width="12" height="1" fill="#374151" />
          <rect x="6" y="17" width="12" height="1" fill="#374151" />
          <rect x="11" y="12" width="2" height="7" fill="#0f172a" />
          {/* Blue jeans */}
          <rect x="7" y="19" width="4" height="3" fill="#3b82f6" />
          <rect x="13" y="19" width="4" height="3" fill="#2563eb" />
        </>
      )}

      {npcId === 'qa_olive' && (
        <>
          {/* Neat styled dark hair */}
          <rect x="7" y="1" width="10" height="4" fill="#18151d" />
          <rect x="6" y="3" width="12" height="3" fill="#18151d" />
          {/* Face + mustache + smile */}
          <rect x="7" y="5" width="10" height="6" fill="#cf8d60" />
          <rect x="8" y="10" width="8" height="2" fill="#cf8d60" />
          <rect x="8" y="7" width="2" height="2" fill="#18151d" />
          <rect x="14" y="7" width="2" height="2" fill="#18151d" />
          <rect x="9" y="9" width="6" height="1" fill="#27222b" />
          <rect x="10" y="10" width="4" height="1" fill="#f8fafc" />
          {/* Olive & navy jacket over white tee */}
          <rect x="5" y="12" width="4" height="7" fill="#4d5d3b" />
          <rect x="15" y="12" width="4" height="7" fill="#4d5d3b" />
          <rect x="6" y="15" width="3" height="4" fill="#1e293b" />
          <rect x="15" y="15" width="3" height="4" fill="#1e293b" />
          <rect x="9" y="12" width="6" height="7" fill="#f8fafc" />
          <rect x="10" y="15" width="4" height="1" fill="#334155" />
          {/* Black pants & sneakers */}
          <rect x="7" y="19" width="4" height="3" fill="#18181b" />
          <rect x="13" y="19" width="4" height="3" fill="#18181b" />
          <rect x="7" y="21" width="4" height="1" fill="#e2e8f0" />
          <rect x="13" y="21" width="4" height="1" fill="#e2e8f0" />
        </>
      )}

      {npcId === 'dev_partner' && (
        <>
          {/* Curly shoulder-length black hair */}
          <rect x="5" y="2" width="14" height="10" fill="#18151d" />
          <rect x="4" y="5" width="2" height="7" fill="#26212e" />
          <rect x="18" y="5" width="2" height="7" fill="#26212e" />
          {/* Face + round glasses */}
          <rect x="7" y="5" width="10" height="6" fill="#c9855a" />
          <rect x="8" y="10" width="8" height="2" fill="#c9855a" />
          <rect x="7" y="7" width="4" height="2" fill="#e2e8f0" opacity="0.45" />
          <rect x="13" y="7" width="4" height="2" fill="#e2e8f0" opacity="0.45" />
          <rect x="8" y="7" width="2" height="2" fill="#18151d" />
          <rect x="14" y="7" width="2" height="2" fill="#18151d" />
          <rect x="11" y="7" width="2" height="1" fill="#475569" />
          <rect x="10" y="10" width="4" height="1" fill="#9c4f49" />
          {/* Black-and-white striped/checkered cardigan */}
          <rect x="5" y="12" width="14" height="7" fill="#18181b" />
          <rect x="5" y="13" width="14" height="1" fill="#f8fafc" />
          <rect x="5" y="15" width="14" height="1" fill="#f8fafc" />
          <rect x="5" y="17" width="14" height="1" fill="#f8fafc" />
          <rect x="10" y="12" width="4" height="7" fill="#1f2937" />
          {/* Wide blue jeans */}
          <rect x="6" y="19" width="5" height="3" fill="#2563eb" />
          <rect x="13" y="19" width="5" height="3" fill="#1d4ed8" />
        </>
      )}

      {npcId === 'qa_maroon' && (
        <>
          {/* Short cropped dark hair */}
          <rect x="7" y="2" width="10" height="3" fill="#18151d" />
          <rect x="7" y="4" width="10" height="2" fill="#27222e" />
          {/* Face + light mustache */}
          <rect x="7" y="5" width="10" height="6" fill="#d19366" />
          <rect x="8" y="10" width="8" height="2" fill="#d19366" />
          <rect x="8" y="7" width="2" height="2" fill="#18151d" />
          <rect x="14" y="7" width="2" height="2" fill="#18151d" />
          <rect x="9" y="9" width="6" height="1" fill="#3a2f2f" />
          <rect x="10" y="10" width="4" height="1" fill="#9e5a4f" />
          {/* Maroon outer jacket over dark green sweatshirt + silver chain */}
          <rect x="5" y="12" width="4" height="7" fill="#881337" />
          <rect x="15" y="12" width="4" height="7" fill="#881337" />
          <rect x="9" y="12" width="6" height="7" fill="#166534" />
          <rect x="10" y="13" width="4" height="1" fill="#e2e8f0" />
          {/* Cream/off-white pants */}
          <rect x="7" y="19" width="4" height="3" fill="#f5f5f4" />
          <rect x="13" y="19" width="4" height="3" fill="#e7e5e4" />
        </>
      )}
    </svg>
  );
};

interface BossSpriteProps {
  spriteType: BossDefinition['spriteType'];
  phase2?: boolean;
  useCartoonStyle?: boolean;
  className?: string;
}

export const BossPixelVisual: React.FC<BossSpriteProps> = ({
  spriteType,
  phase2 = false,
  useCartoonStyle = true,
  className = '',
}) => {
  if (spriteType === 'chief_architect') {
    return (
      <div
        className={`relative w-36 h-36 sm:w-44 sm:h-44 overflow-hidden border-4 ${
          phase2 ? 'border-[#fbbf24] shadow-[0_0_24px_rgba(251,191,36,0.45)]' : 'border-[#dc2626]'
        } bg-[#1b1024] ${className}`}
      >
        <img
          src={useCartoonStyle ? GAME_ASSETS.bossCartoon : GAME_ASSETS.bossPixel}
          alt="Final Boss — The Release Gatekeeper"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${useCartoonStyle ? '' : 'pixelated'}`}
        />
        {phase2 && (
          <div className="pointer-events-none absolute inset-0 border-2 border-[#fde68a]/60 bg-gradient-to-t from-[#dc2626]/25 via-transparent to-[#fbbf24]/15" />
        )}
      </div>
    );
  }

  if (spriteType === 'merge_hydra') {
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className={`w-36 h-36 sm:w-44 sm:h-44 pixelated ${className}`}
        aria-label="8:55 AM Merge Conflict Hydra"
      >
        {/* Tangled git branch necks */}
        <rect x="13" y="18" width="6" height="10" fill="#991b1b" />
        <rect x="11" y="25" width="10" height="4" fill="#7f1d1d" />
        <rect x="6" y="14" width="8" height="4" fill="#dc2626" />
        <rect x="18" y="14" width="8" height="4" fill="#d97706" />
        <rect x="14" y="10" width="4" height="9" fill="#ef4444" />

        {/* Left HEAD */}
        <rect x="3" y="8" width="8" height="7" fill="#dc2626" />
        <rect x="4" y="10" width="2" height="2" fill="#fef08a" />
        <rect x="8" y="10" width="2" height="2" fill="#fef08a" />
        <rect x="4" y="13" width="6" height="1" fill="#18181b" />
        {/* Center MAIN HEAD */}
        <rect x="11" y="3" width="10" height="8" fill="#b91c1c" />
        <rect x="12" y="2" width="2" height="2" fill="#fbbf24" />
        <rect x="18" y="2" width="2" height="2" fill="#fbbf24" />
        <rect x="13" y="5" width="2" height="2" fill="#ffffff" />
        <rect x="17" y="5" width="2" height="2" fill="#ffffff" />
        <rect x="13" y="8" width="6" height="2" fill="#18181b" />
        <rect x="14" y="8" width="1" height="1" fill="#ffffff" />
        <rect x="17" y="8" width="1" height="1" fill="#ffffff" />
        {/* Right INCOMING HEAD */}
        <rect x="21" y="8" width="8" height="7" fill="#d97706" />
        <rect x="22" y="10" width="2" height="2" fill="#fef08a" />
        <rect x="26" y="10" width="2" height="2" fill="#fef08a" />
        <rect x="22" y="13" width="6" height="1" fill="#18181b" />

        {/* Git commit nodes */}
        <rect x="14" y="20" width="4" height="4" fill="#fbbf24" />
        <rect x="15" y="21" width="2" height="2" fill="#18181b" />
        <rect x="8" y="19" width="3" height="3" fill="#f87171" />
        <rect x="21" y="19" width="3" height="3" fill="#fcd34d" />
      </svg>
    );
  }

  if (spriteType === 'null_phantom') {
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className={`w-36 h-36 sm:w-44 sm:h-44 pixelated ${className}`}
        aria-label="NullPointer Phantom"
      >
        {/* Glitch pixels around ghost */}
        <rect x="4" y="7" width="3" height="2" fill="#38bdf8" />
        <rect x="25" y="11" width="3" height="2" fill="#c084fc" />
        <rect x="3" y="20" width="2" height="2" fill="#a855f7" />
        <rect x="26" y="22" width="3" height="1" fill="#38bdf8" />

        {/* Spectral hood & robe */}
        <rect x="9" y="4" width="14" height="4" fill="#6d28d9" />
        <rect x="7" y="7" width="18" height="13" fill="#7c3aed" />
        <rect x="9" y="8" width="14" height="10" fill="#1e1b4b" />
        {/* Glowing void eyes */}
        <rect x="11" y="11" width="3" height="3" fill="#38bdf8" />
        <rect x="18" y="11" width="3" height="3" fill="#38bdf8" />
        <rect x="12" y="12" width="1" height="1" fill="#ffffff" />
        <rect x="19" y="12" width="1" height="1" fill="#ffffff" />
        {/* Null zero mouth */}
        <rect x="14" y="15" width="4" height="2" fill="#c084fc" />
        {/* Floating tattered tail */}
        <rect x="8" y="20" width="4" height="6" fill="#5b21b6" />
        <rect x="14" y="20" width="4" height="8" fill="#6d28d9" />
        <rect x="20" y="20" width="4" height="5" fill="#5b21b6" />
        {/* Spectral hands */}
        <rect x="4" y="13" width="3" height="4" fill="#c4b5fd" />
        <rect x="25" y="13" width="3" height="4" fill="#c4b5fd" />
      </svg>
    );
  }

  // Infinite Loop Leviathan
  return (
    <svg
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      className={`w-36 h-36 sm:w-44 sm:h-44 pixelated ${className}`}
      aria-label="Infinite Loop Leviathan"
    >
      {/* Infinity figure-8 coils */}
      <rect x="4" y="10" width="10" height="12" fill="#be123c" />
      <rect x="7" y="13" width="4" height="6" fill="#161b33" />
      <rect x="18" y="10" width="10" height="12" fill="#e11d48" />
      <rect x="21" y="13" width="4" height="6" fill="#161b33" />
      <rect x="12" y="13" width="8" height="6" fill="#fb7185" />
      {/* Glowing circuit scales */}
      <rect x="5" y="12" width="2" height="2" fill="#fbbf24" />
      <rect x="25" y="12" width="2" height="2" fill="#fbbf24" />
      <rect x="14" y="15" width="4" height="2" fill="#fef08a" />
      {/* Serpent Head on top */}
      <rect x="10" y="3" width="12" height="8" fill="#9f1239" />
      <rect x="9" y="2" width="3" height="3" fill="#fbbf24" />
      <rect x="20" y="2" width="3" height="3" fill="#fbbf24" />
      <rect x="12" y="5" width="2" height="2" fill="#fde047" />
      <rect x="18" y="5" width="2" height="2" fill="#fde047" />
      <rect x="13" y="9" width="6" height="2" fill="#0f172a" />
      <rect x="13" y="9" width="1" height="2" fill="#ffffff" />
      <rect x="18" y="9" width="1" height="2" fill="#ffffff" />
      {/* Lower tail spike */}
      <rect x="12" y="22" width="8" height="5" fill="#881337" />
      <rect x="14" y="27" width="4" height="3" fill="#fbbf24" />
    </svg>
  );
};

export const PixelItemIcon: React.FC<{ icon: PixelIconId; size?: number }> = ({
  icon,
  size = 28,
}) => {
  const renderPixels = () => {
    switch (icon) {
      case 'keyboard_basic':
        return (
          <>
            <rect x="1" y="5" width="14" height="7" fill="#64748b" />
            <rect x="2" y="6" width="12" height="5" fill="#334155" />
            <rect x="3" y="7" width="2" height="1" fill="#cbd5e1" />
            <rect x="6" y="7" width="2" height="1" fill="#cbd5e1" />
            <rect x="9" y="7" width="2" height="1" fill="#cbd5e1" />
            <rect x="4" y="9" width="8" height="1" fill="#94a3b8" />
          </>
        );
      case 'keyboard_mech':
        return (
          <>
            <rect x="1" y="4" width="14" height="8" fill="#1e293b" />
            <rect x="2" y="5" width="12" height="6" fill="#0f172a" />
            <rect x="3" y="6" width="2" height="2" fill="#f59e0b" />
            <rect x="6" y="6" width="2" height="2" fill="#38bdf8" />
            <rect x="9" y="6" width="2" height="2" fill="#34d399" />
            <rect x="12" y="6" width="1" height="2" fill="#f43f5e" />
            <rect x="4" y="9" width="8" height="1" fill="#fbbf24" />
          </>
        );
      case 'hotfix_blade':
        return (
          <>
            <rect x="11" y="2" width="3" height="3" fill="#38bdf8" />
            <rect x="9" y="4" width="3" height="3" fill="#7dd3fc" />
            <rect x="7" y="6" width="3" height="3" fill="#38bdf8" />
            <rect x="5" y="8" width="3" height="3" fill="#0284c7" />
            <rect x="3" y="9" width="5" height="2" fill="#fbbf24" />
            <rect x="2" y="11" width="3" height="3" fill="#78350f" />
          </>
        );
      case 'vim_katana':
        return (
          <>
            <rect x="12" y="1" width="3" height="3" fill="#4ade80" />
            <rect x="10" y="3" width="3" height="3" fill="#86efac" />
            <rect x="8" y="5" width="3" height="3" fill="#22c55e" />
            <rect x="6" y="7" width="3" height="3" fill="#16a34a" />
            <rect x="4" y="9" width="4" height="2" fill="#fbbf24" />
            <rect x="2" y="11" width="3" height="3" fill="#1e293b" />
          </>
        );
      case 'white_tee':
        return (
          <>
            <rect x="4" y="3" width="8" height="10" fill="#f8fafc" />
            <rect x="2" y="4" width="3" height="4" fill="#e2e8f0" />
            <rect x="11" y="4" width="3" height="4" fill="#e2e8f0" />
            <rect x="6" y="3" width="4" height="2" fill="#94a3b8" />
          </>
        );
      case 'hoodie':
        return (
          <>
            <rect x="5" y="2" width="6" height="3" fill="#2563eb" />
            <rect x="4" y="4" width="8" height="10" fill="#3b82f6" />
            <rect x="2" y="5" width="2" height="7" fill="#1d4ed8" />
            <rect x="12" y="5" width="2" height="7" fill="#1d4ed8" />
            <rect x="7" y="5" width="2" height="8" fill="#dbeafe" />
          </>
        );
      case 'headphones':
        return (
          <>
            <rect x="4" y="3" width="8" height="2" fill="#94a3b8" />
            <rect x="3" y="4" width="2" height="6" fill="#64748b" />
            <rect x="11" y="4" width="2" height="6" fill="#64748b" />
            <rect x="2" y="8" width="3" height="5" fill="#f59e0b" />
            <rect x="11" y="8" width="3" height="5" fill="#f59e0b" />
          </>
        );
      case 'ts_aegis':
        return (
          <>
            <rect x="3" y="2" width="10" height="9" fill="#2563eb" />
            <rect x="4" y="11" width="8" height="2" fill="#1d4ed8" />
            <rect x="6" y="13" width="4" height="2" fill="#1e40af" />
            <rect x="5" y="5" width="6" height="2" fill="#f8fafc" />
            <rect x="7" y="7" width="2" height="4" fill="#f8fafc" />
          </>
        );
      case 'gold_chain':
        return (
          <>
            <rect x="4" y="3" width="2" height="5" fill="#f59e0b" />
            <rect x="10" y="3" width="2" height="5" fill="#f59e0b" />
            <rect x="5" y="8" width="6" height="2" fill="#fbbf24" />
            <rect x="7" y="10" width="2" height="3" fill="#fef08a" />
          </>
        );
      case 'duck_charm':
      case 'rubber_duck':
        return (
          <>
            <rect x="5" y="3" width="5" height="4" fill="#facc15" />
            <rect x="10" y="5" width="3" height="2" fill="#f97316" />
            <rect x="8" y="4" width="1" height="1" fill="#0f172a" />
            <rect x="3" y="7" width="9" height="5" fill="#eab308" />
            <rect x="5" y="9" width="4" height="2" fill="#fef08a" />
          </>
        );
      case 'senior_badge':
        return (
          <>
            <rect x="4" y="2" width="8" height="8" fill="#fbbf24" />
            <rect x="6" y="4" width="4" height="4" fill="#fef08a" />
            <rect x="5" y="10" width="2" height="4" fill="#dc2626" />
            <rect x="9" y="10" width="2" height="4" fill="#dc2626" />
          </>
        );
      case 'espresso':
        return (
          <>
            <rect x="6" y="2" width="1" height="2" fill="#cbd5e1" />
            <rect x="9" y="2" width="1" height="2" fill="#cbd5e1" />
            <rect x="4" y="5" width="7" height="7" fill="#f8fafc" />
            <rect x="11" y="6" width="2" height="4" fill="#e2e8f0" />
            <rect x="5" y="6" width="5" height="2" fill="#78350f" />
            <rect x="3" y="12" width="9" height="2" fill="#94a3b8" />
          </>
        );
      case 'chai':
        return (
          <>
            <rect x="6" y="2" width="1" height="2" fill="#fde68a" />
            <rect x="9" y="1" width="1" height="3" fill="#fde68a" />
            <rect x="4" y="5" width="8" height="8" fill="#b45309" />
            <rect x="5" y="6" width="6" height="2" fill="#f59e0b" />
            <rect x="5" y="12" width="6" height="2" fill="#92400e" />
          </>
        );
      case 'samosa':
        return (
          <>
            <rect x="7" y="3" width="2" height="2" fill="#f59e0b" />
            <rect x="5" y="5" width="6" height="3" fill="#d97706" />
            <rect x="3" y="8" width="10" height="4" fill="#b45309" />
            <rect x="6" y="8" width="4" height="2" fill="#fbbf24" />
          </>
        );
      case 'scroll':
        return (
          <>
            <rect x="3" y="3" width="10" height="2" fill="#d97706" />
            <rect x="4" y="5" width="8" height="6" fill="#fef3c7" />
            <rect x="5" y="6" width="6" height="1" fill="#f97316" />
            <rect x="5" y="8" width="4" height="1" fill="#78350f" />
            <rect x="3" y="11" width="10" height="2" fill="#d97706" />
          </>
        );
      case 'cold_brew':
        return (
          <>
            <rect x="7" y="1" width="2" height="3" fill="#38bdf8" />
            <rect x="4" y="4" width="8" height="10" fill="#78350f" />
            <rect x="5" y="5" width="6" height="3" fill="#d97706" />
            <rect x="5" y="9" width="2" height="2" fill="#bae6fd" />
            <rect x="9" y="8" width="2" height="2" fill="#bae6fd" />
          </>
        );
      case 'id_card':
        return (
          <>
            <rect x="7" y="1" width="2" height="3" fill="#ef4444" />
            <rect x="3" y="4" width="10" height="9" fill="#f8fafc" />
            <rect x="4" y="6" width="3" height="4" fill="#38bdf8" />
            <rect x="8" y="6" width="4" height="1" fill="#475569" />
            <rect x="8" y="8" width="4" height="1" fill="#94a3b8" />
            <rect x="4" y="11" width="8" height="1" fill="#2563eb" />
          </>
        );
      case 'release_key':
      default:
        return (
          <>
            <rect x="3" y="4" width="5" height="5" fill="#fbbf24" />
            <rect x="4" y="5" width="3" height="3" fill="#161b33" />
            <rect x="8" y="6" width="6" height="2" fill="#f59e0b" />
            <rect x="11" y="8" width="2" height="3" fill="#fbbf24" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      {renderPixels()}
    </svg>
  );
};
