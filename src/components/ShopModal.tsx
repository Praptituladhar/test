import React from 'react';
import { Coins, X } from 'lucide-react';
import { ITEMS, SHOP_CATALOGS } from '../data/gameData';
import { PlayerProgress } from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { PixelItemIcon } from './PixelSprite';

interface ShopModalProps {
  shopId: 'chai_stall' | 'vending_machine';
  progress: PlayerProgress;
  onBuyItem: (itemId: string) => void;
  onSwitchShop?: (shopId: 'chai_stall' | 'vending_machine') => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  shopId,
  progress,
  onBuyItem,
  onSwitchShop,
  onClose,
}) => {
  const catalog = SHOP_CATALOGS[shopId];

  const getOwnedCount = (itemId: string) => {
    const bagCount = progress.inventory.find((i) => i.itemId === itemId)?.quantity ?? 0;
    const eqCount =
      progress.equipment.weapon === itemId ||
      progress.equipment.armor === itemId ||
      progress.equipment.accessory === itemId
        ? 1
        : 0;
    return Math.max(bagCount, eqCount);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b17]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={catalog.title}
    >
      <div className="pixel-panel w-full max-w-lg p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-pixel text-sm text-[#fde68a]">{catalog.title}</h3>
            <p className="text-xs text-[#cbd5e1] mt-1">
              {catalog.keeper}: “{catalog.greeting}”
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            aria-label="Close Shop"
            className="pixel-btn bg-[#1e2647] p-2 text-[#cbd5e1] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {onSwitchShop && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                retroAudio.playClick();
                onSwitchShop('chai_stall');
              }}
              className={`pixel-btn px-3 py-1.5 text-xs font-medium ${
                shopId === 'chai_stall'
                  ? 'bg-[#2a3463] border-[#fbbf24] text-[#fde68a]'
                  : 'bg-[#161b33] text-[#94a3b8]'
              }`}
            >
              World 1 · Chai & Gear Stall
            </button>
            <button
              type="button"
              onClick={() => {
                retroAudio.playClick();
                onSwitchShop('vending_machine');
              }}
              className={`pixel-btn px-3 py-1.5 text-xs font-medium ${
                shopId === 'vending_machine'
                  ? 'bg-[#2a3463] border-[#fbbf24] text-[#fde68a]'
                  : 'bg-[#161b33] text-[#94a3b8]'
              }`}
            >
              World 2 · Dev Vending Shop
            </button>
          </div>
        )}

        <div className="flex items-center justify-between text-xs border-y border-[#2b345c] py-2">
          <span className="text-[#94a3b8]">Your Gold Balance</span>
          <span className="font-stats font-semibold text-[#fbbf24] flex items-center gap-1.5">
            <Coins className="w-4 h-4" />
            {progress.gold} Gold
          </span>
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {catalog.itemIds.map((id) => {
            const item = ITEMS[id];
            if (!item || !item.price) return null;
            const owned = getOwnedCount(id);
            const isGear = item.category === 'weapon' || item.category === 'armor' || item.category === 'accessory';
            const alreadyOwnedGear = isGear && owned > 0;
            const canAfford = progress.gold >= item.price && !alreadyOwnedGear;

            return (
              <div
                key={id}
                className="pixel-panel-dark p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-[#161b33] border border-[#353f6e] flex items-center justify-center shrink-0">
                    <PixelItemIcon icon={item.icon} size={26} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#f8fafc] truncate">
                        {item.name}
                      </span>
                      {owned > 0 && (
                        <span className="font-stats text-[10px] text-[#86efac]">
                          Owned: {owned}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#94a3b8] leading-snug mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyItem(id)}
                  className="pixel-btn pixel-btn-primary px-3 py-2 text-xs font-stats font-semibold whitespace-nowrap shrink-0 disabled:opacity-40"
                >
                  {alreadyOwnedGear ? 'Owned' : `${item.price} G`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="pixel-btn bg-[#1e2647] px-4 py-2 text-xs font-medium text-[#f8fafc]"
          >
            Done Shopping
          </button>
        </div>
      </div>
    </div>
  );
};
