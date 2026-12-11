import React, { useState } from 'react';
import { Check, Coins, Eye, Shield, Sparkles, Sword } from 'lucide-react';
import {
  computeDerivedStats,
  GAME_ASSETS,
  ITEMS,
  QUEST_STEPS,
} from '../data/gameData';
import { ItemDefinition, PlayerProgress } from '../types/game';
import { retroAudio } from '../utils/retroAudio';
import { PixelItemIcon } from './PixelSprite';

interface RpgSidebarProps {
  progress: PlayerProgress;
  inBattle: boolean;
  useCartoonStyle: boolean;
  onToggleArtStyle: () => void;
  onEquipItem: (itemId: string) => void;
  onUseConsumable: (itemId: string) => void;
}

type SidebarTab = 'inventory' | 'quests' | 'dossier';

export const RpgSidebar: React.FC<RpgSidebarProps> = ({
  progress,
  inBattle,
  useCartoonStyle,
  onToggleArtStyle,
  onEquipItem,
  onUseConsumable,
}) => {
  const [tab, setTab] = useState<SidebarTab>('inventory');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const stats = computeDerivedStats(progress);
  const hpPct = Math.max(0, Math.min(100, (progress.hp / stats.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (progress.mp / stats.maxMp) * 100));
  const xpPct = Math.max(0, Math.min(100, (progress.xp / progress.xpToNext) * 100));

  const selectedItem: ItemDefinition | null = selectedItemId ? ITEMS[selectedItemId] ?? null : null;
  const selectedEntry = progress.inventory.find((i) => i.itemId === selectedItemId);

  const equipmentList: { slotLabel: string; slotKey: 'weapon' | 'armor' | 'accessory'; itemId: string | null }[] = [
    { slotLabel: 'Weapon', slotKey: 'weapon', itemId: progress.equipment.weapon },
    { slotLabel: 'Armor', slotKey: 'armor', itemId: progress.equipment.armor },
    { slotLabel: 'Charm', slotKey: 'accessory', itemId: progress.equipment.accessory },
  ];

  const isEquipped = (id: string) =>
    progress.equipment.weapon === id ||
    progress.equipment.armor === id ||
    progress.equipment.accessory === id;

  return (
    <aside className="flex flex-col gap-3 h-full">
      {/* Hero Profile & Vitals Card */}
      <div className="pixel-panel p-3.5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="relative w-16 h-16 shrink-0 border-2 border-[#fbbf24] bg-[#0d1021] overflow-hidden">
            <img
              src={useCartoonStyle ? GAME_ASSETS.heroCartoon : GAME_ASSETS.heroPixel}
              alt="Developer Hero Portrait"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${useCartoonStyle ? '' : 'pixelated'}`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-pixel text-xs text-[#fef3c7] truncate">Dev Hero</h2>
              <span className="font-stats text-xs font-semibold text-[#fbbf24] whitespace-nowrap">
                Lv.{progress.level}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-2 text-xs text-[#94a3b8]">
              <span>Full-Stack Slayer</span>
              <span aria-hidden="true">·</span>
              <span className="font-stats text-[#fde68a] inline-flex items-center gap-1">
                <Coins className="w-3 h-3 text-[#fbbf24]" />
                {progress.gold} G
              </span>
            </div>

            {/* XP Progress */}
            <div className="mt-2">
              <div className="flex justify-between text-[10px] font-stats text-[#94a3b8] mb-0.5">
                <span>XP</span>
                <span>
                  {progress.xp}/{progress.xpToNext}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#090b17] border border-[#2b345c]">
                <div className="h-full bg-[#a855f7]" style={{ width: `${xpPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* HP & Focus Bars */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div>
            <div className="flex justify-between text-[11px] font-stats mb-1">
              <span className="text-[#86efac]">HP</span>
              <span className="text-[#f8fafc]">
                {progress.hp}/{stats.maxHp}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#090b17] border border-[#2b345c]">
              <div
                className={`h-full transition-all duration-200 ${
                  hpPct <= 25 ? 'bg-[#ef4444]' : 'bg-[#10b981]'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-stats mb-1">
              <span className="text-[#7dd3fc]">Focus MP</span>
              <span className="text-[#f8fafc]">
                {progress.mp}/{stats.maxMp}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#090b17] border border-[#2b345c]">
              <div
                className="h-full bg-[#38bdf8] transition-all duration-200"
                style={{ width: `${mpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Derived RPG Stats Row */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#2b345c] text-center font-stats text-xs">
          <div className="py-1">
            <div className="text-[10px] text-[#94a3b8]">ATK</div>
            <div className="text-[#fca5a5] font-semibold flex items-center justify-center gap-1">
              <Sword className="w-3 h-3" />
              {stats.atk}
            </div>
          </div>
          <div className="py-1 border-x border-[#2b345c]">
            <div className="text-[10px] text-[#94a3b8]">DEF</div>
            <div className="text-[#93c5fd] font-semibold flex items-center justify-center gap-1">
              <Shield className="w-3 h-3" />
              {stats.def}
            </div>
          </div>
          <div className="py-1">
            <div className="text-[10px] text-[#94a3b8]">CRIT</div>
            <div className="text-[#fde68a] font-semibold flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3" />
              {stats.crit}%
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Segmented Control Tabs */}
      <div className="pixel-panel p-3.5 flex-1 flex flex-col min-h-0">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#0d1021] border border-[#2b345c] mb-3">
          {(['inventory', 'quests', 'dossier'] as SidebarTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                retroAudio.playClick();
                setTab(t);
              }}
              className={`py-1.5 px-2 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                tab === t
                  ? 'bg-[#2a3463] text-[#fef3c7] border border-[#fbbf24]'
                  : 'text-[#94a3b8] hover:text-[#f8fafc]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'inventory' && (
          <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto pr-0.5">
            {/* Equipped Slots */}
            <div>
              <div className="text-xs font-semibold text-[#cbd5e1] mb-1.5">Equipped Gear</div>
              <div className="space-y-1.5">
                {equipmentList.map(({ slotLabel, itemId }) => {
                  const item = itemId ? ITEMS[itemId] : null;
                  return (
                    <button
                      key={slotLabel}
                      type="button"
                      onClick={() => item && setSelectedItemId(item.id)}
                      className="w-full pixel-panel-dark px-2.5 py-2 flex items-center gap-2.5 text-left hover:border-[#fbbf24] transition-colors"
                    >
                      <div className="w-8 h-8 flex items-center justify-center bg-[#161b33] border border-[#353f6e] shrink-0">
                        {item ? (
                          <PixelItemIcon icon={item.icon} size={22} />
                        ) : (
                          <span className="text-[10px] text-[#475569]">—</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] text-[#94a3b8]">{slotLabel}</div>
                        <div className="text-xs font-medium text-[#f8fafc] truncate">
                          {item ? item.name : 'Empty Slot'}
                        </div>
                      </div>
                      {item && (
                        <div className="font-stats text-[11px] text-[#fde68a] shrink-0">
                          {item.atkBonus ? `+${item.atkBonus} ATK` : ''}
                          {!item.atkBonus && item.defBonus ? `+${item.defBonus} DEF` : ''}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Backpack Grid */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#cbd5e1]">Backpack</span>
                <span className="font-stats text-[#94a3b8]">
                  {progress.inventory.length} items
                </span>
              </div>

              {progress.inventory.length === 0 ? (
                <p className="text-xs text-[#94a3b8] py-3">
                  Your backpack is empty. Inspect desks, lockers, or visit the Chai Stall!
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {progress.inventory.map((entry) => {
                    const item = ITEMS[entry.itemId];
                    if (!item) return null;
                    const active = selectedItemId === entry.itemId;
                    const equipped = isEquipped(entry.itemId);
                    return (
                      <button
                        key={entry.itemId}
                        type="button"
                        onClick={() => {
                          retroAudio.playClick();
                          setSelectedItemId(entry.itemId);
                        }}
                        className={`pixel-panel-dark p-2 text-left flex items-center gap-2 transition-colors ${
                          active ? 'border-[#fbbf24] bg-[#1e264a]' : 'hover:border-[#64748b]'
                        }`}
                      >
                        <PixelItemIcon icon={item.icon} size={22} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-medium text-[#f8fafc] truncate">
                            {item.name}
                          </div>
                          <div className="font-stats text-[10px] text-[#94a3b8] flex items-center gap-1">
                            <span>x{entry.quantity}</span>
                            {equipped && <span className="text-[#4ade80]">· Eq</span>}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Item Inspector */}
            {selectedItem && (
              <div className="mt-auto pixel-panel-dark p-3 border-[#48548c] space-y-2">
                <div className="flex items-center gap-2.5">
                  <PixelItemIcon icon={selectedItem.icon} size={26} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#fef3c7] truncate">
                      {selectedItem.name}
                    </div>
                    <div className="text-[11px] text-[#94a3b8] capitalize">
                      {selectedItem.category}
                      {selectedItem.atkBonus ? ` · +${selectedItem.atkBonus} ATK` : ''}
                      {selectedItem.defBonus ? ` · +${selectedItem.defBonus} DEF` : ''}
                      {selectedItem.critBonus ? ` · +${selectedItem.critBonus}% CRIT` : ''}
                      {selectedItem.maxHpBonus ? ` · +${selectedItem.maxHpBonus} HP` : ''}
                      {selectedItem.maxMpBonus ? ` · +${selectedItem.maxMpBonus} MP` : ''}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">{selectedItem.description}</p>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {(selectedItem.category === 'weapon' ||
                    selectedItem.category === 'armor' ||
                    selectedItem.category === 'accessory') &&
                    selectedEntry && (
                      <button
                        type="button"
                        disabled={isEquipped(selectedItem.id)}
                        onClick={() => onEquipItem(selectedItem.id)}
                        className="pixel-btn pixel-btn-primary px-3 py-1.5 text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                      >
                        {isEquipped(selectedItem.id) ? 'Equipped' : 'Equip Gear'}
                      </button>
                    )}

                  {selectedItem.category === 'consumable' && selectedEntry && (
                    <button
                      type="button"
                      disabled={inBattle || Boolean(selectedItem.battleOnly)}
                      onClick={() => onUseConsumable(selectedItem.id)}
                      className="pixel-btn pixel-btn-primary px-3 py-1.5 text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
                    >
                      {selectedItem.battleOnly
                        ? 'Use in Battle'
                        : inBattle
                        ? 'Use Battle Bag'
                        : 'Use Item'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'quests' && (
          <div className="space-y-2.5 overflow-y-auto pr-0.5">
            <div className="text-xs text-[#94a3b8]">
              Main Story · From Home to Production Deploy
            </div>
            {QUEST_STEPS.map((q) => {
              const done = q.check(progress);
              return (
                <div
                  key={q.id}
                  className={`pixel-panel-dark p-3 ${
                    done ? 'border-[#166534] bg-[#0b2019]/70' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        done ? 'text-[#86efac] line-through' : 'text-[#fef3c7]'
                      }`}
                    >
                      {q.title}
                    </span>
                    {done && <Check className="w-4 h-4 text-[#4ade80] shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[#cbd5e1] mt-1 leading-snug">{q.detail}</p>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'dossier' && (
          <div className="space-y-3 overflow-y-auto pr-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#cbd5e1]">Cast & Locations</span>
              <button
                type="button"
                onClick={() => {
                  retroAudio.playClick();
                  onToggleArtStyle();
                }}
                className="pixel-btn bg-[#1e2647] px-2.5 py-1 text-[11px] text-[#fde68a] flex items-center gap-1.5 whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{useCartoonStyle ? '16-Bit Pixel Art' : 'Mario Cartoon Art'}</span>
              </button>
            </div>

            {[
              {
                title: 'Developer Hero',
                subtitle: 'Red star cap, low pigtails, white tee & gold chain',
                cartoonSrc: GAME_ASSETS.heroCartoon,
                pixelSrc: GAME_ASSETS.heroPixel,
              },
              {
                title: 'The Office Tower',
                subtitle: '5-story white concrete tower & brick driveway',
                cartoonSrc: GAME_ASSETS.officePixel,
                pixelSrc: GAME_ASSETS.officePixel,
              },
              {
                title: 'Final Boss · Release Gatekeeper',
                subtitle: 'Floor 5 War Room · Mint kurta & gold balloons',
                cartoonSrc: GAME_ASSETS.bossCartoon,
                pixelSrc: GAME_ASSETS.bossPixel,
              },
            ].map((card) => (
              <div key={card.title} className="pixel-panel-dark p-2.5 flex items-center gap-3">
                <div className="w-16 h-16 shrink-0 border-2 border-[#48548c] bg-[#090b17] overflow-hidden">
                  <img
                    src={useCartoonStyle ? card.cartoonSrc : card.pixelSrc}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${
                      useCartoonStyle && card.cartoonSrc !== GAME_ASSETS.officePixel
                        ? ''
                        : 'pixelated'
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#fef3c7]">{card.title}</div>
                  <p className="text-[11px] text-[#94a3b8] mt-0.5 leading-snug">{card.subtitle}</p>
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-[#2b345c] text-xs font-semibold text-[#cbd5e1]">
              Office Squad · QA & Co-Dev Allies
            </div>

            {[
              {
                title: 'Fellow Developer',
                role: 'Floor 2 Dev Floor · Pair-Programming Ally',
                portrait: GAME_ASSETS.devPartner,
              },
              {
                title: 'QA Engineer · Bug Scout',
                role: 'Office Entrance · P0 Ticket Intel & Rubber Duck',
                portrait: GAME_ASSETS.qaPuffer,
              },
              {
                title: 'QA Engineer · Test Lead',
                role: 'Floor 2 Dev Floor · Regression & Bug Bounties',
                portrait: GAME_ASSETS.qaOlive,
              },
              {
                title: 'QA Engineer · Release Guard',
                role: 'Floor 5 War Room · Final Smoke-Test Support',
                portrait: GAME_ASSETS.qaMaroon,
              },
            ].map((ally) => (
              <div key={ally.title} className="pixel-panel-dark p-2.5 flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 border-2 border-[#a78bfa] bg-[#090b17] overflow-hidden">
                  <img
                    src={ally.portrait}
                    alt={ally.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover pixelated"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#ede9fe]">{ally.title}</div>
                  <p className="text-[11px] text-[#94a3b8] mt-0.5 leading-snug">{ally.role}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
