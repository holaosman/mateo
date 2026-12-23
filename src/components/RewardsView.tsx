import { useState } from 'react';
import { Award, Check, Coins, Lock, ShoppingBag, Star } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { BADGES, SHOP_ITEMS } from '../constants/rewards';
import { XP_PER_EXPLORER_LEVEL } from '../engine/adaptive';
import type { PlayerProgress, ShopItem } from '../types';
import { AssetImage } from './AssetImage';
import { DynamicIcon } from './Icons';

interface RewardsViewProps {
  progress: PlayerProgress;
  onBuyItem: (item: ShopItem) => void;
  onEquipItem: (item: ShopItem) => void;
}

export function RewardsView({ progress, onBuyItem, onEquipItem }: RewardsViewProps) {
  const [tab, setTab] = useState<'badges' | 'shop'>('badges');
  const unlockedSet = new Set(progress.unlockedBadges);
  const ownedSet = new Set(progress.ownedItems);

  const xpInto = progress.xp % XP_PER_EXPLORER_LEVEL;
  const xpPct = Math.round((xpInto / XP_PER_EXPLORER_LEVEL) * 100);

  const frameItem = SHOP_ITEMS.find((i) => i.id === progress.equippedItems.frame);
  const hatItem = SHOP_ITEMS.find((i) => i.id === progress.equippedItems.hat);
  const accItem = SHOP_ITEMS.find((i) => i.id === progress.equippedItems.accessory);
  const compItem = SHOP_ITEMS.find((i) => i.id === progress.equippedItems.companion);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Mateo Explorer Passport Banner */}
      <section
        className="story-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6"
        style={{
          borderColor: frameItem ? frameItem.accent : '#e5dac3',
          borderWidth: frameItem ? 3 : 1.5,
        }}
      >
        <div className="relative shrink-0">
          <div
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 shadow-md bg-parchment"
            style={{ borderColor: frameItem ? frameItem.accent : '#ffffff' }}
          >
            <AssetImage
              src={ASSETS.mateo}
              alt="Avatar de Mateo Explorador"
              className="w-full h-full object-cover"
              fallbackLabel="Mateo"
            />
          </div>
          {compItem && (
            <div
              className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full flex items-center justify-center text-white border-2 border-white shadow"
              style={{ backgroundColor: compItem.accent }}
              title={`Compañero equipado: ${compItem.name}`}
            >
              <DynamicIcon name={compItem.iconName} className="w-5 h-5" />
            </div>
          )}
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="text-xs font-semibold text-emerald-andes">
            Pasaporte del Explorador · Colombia
          </div>
          <h1 className="text-3xl font-extrabold text-ink mt-0.5">
            Mateo · Nivel {progress.explorerLevel}
          </h1>

          <div className="mt-3 max-w-md mx-auto md:mx-0">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-1 tabular-nums">
              <span>Progreso al nivel {progress.explorerLevel + 1}</span>
              <span>{xpInto}/{XP_PER_EXPLORER_LEVEL} XP</span>
            </div>
            <div className="h-3 w-full rounded-full bg-parchment-deep overflow-hidden">
              <div
                className="h-full bg-emerald-andes rounded-full transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-semibold text-ink-muted">
            <span>{hatItem ? `Sombrero: ${hatItem.name}` : 'Sin sombrero equipado'}</span>
            <span aria-hidden="true">·</span>
            <span>{accItem ? `Accesorio: ${accItem.name}` : 'Sin accesorio equipado'}</span>
            <span aria-hidden="true">·</span>
            <span>{progress.unlockedBadges.length}/{BADGES.length} insignias</span>
          </div>
        </div>

        <div className="flex sm:flex-col gap-3 shrink-0 tabular-nums">
          <div className="px-4 py-3 rounded-2xl bg-parchment text-center min-w-[110px]">
            <div className="text-xl font-extrabold text-gold-dorado flex items-center justify-center gap-1">
              <Star className="w-4 h-4 fill-gold-dorado" aria-hidden="true" />
              {progress.stars}
            </div>
            <div className="text-[11px] font-semibold text-ink-muted">Estrellas</div>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-parchment text-center min-w-[110px]">
            <div className="text-xl font-extrabold text-[#b8710f] flex items-center justify-center gap-1">
              <Coins className="w-4 h-4" aria-hidden="true" />
              {progress.coins}
            </div>
            <div className="text-[11px] font-semibold text-ink-muted">Monedas</div>
          </div>
        </div>
      </section>

      {/* Switcher */}
      <div className="flex items-center gap-2 p-1 rounded-xl bg-parchment-deep w-fit">
        <button
          type="button"
          onClick={() => setTab('badges')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition-colors ${
            tab === 'badges' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
          }`}
        >
          <Award className="w-4 h-4" aria-hidden="true" />
          <span>Álbum de insignias</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('shop')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition-colors ${
            tab === 'shop' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
          }`}
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>Tienda del Mochilero</span>
        </button>
      </div>

      {tab === 'badges' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((b) => {
            const unlocked = unlockedSet.has(b.id);
            return (
              <article
                key={b.id}
                className={`rounded-2xl p-5 border-2 transition-opacity ${
                  unlocked
                    ? 'bg-white border-[#e5dac3] shadow-[0_3px_0_#e2d4b8]'
                    : 'bg-parchment/70 border-[#e5dcc8] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white"
                    style={{ backgroundColor: unlocked ? b.accent : '#a79e8d' }}
                  >
                    {unlocked ? (
                      <DynamicIcon name={b.iconName} className="w-5 h-5" />
                    ) : (
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-ink-muted">
                    {unlocked ? 'Desbloqueada' : 'Por ganar'}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-extrabold text-ink">{b.title}</h3>
                <p className="mt-1 text-xs text-ink-muted leading-relaxed">{b.description}</p>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SHOP_ITEMS.map((item) => {
            const owned = ownedSet.has(item.id);
            const equipped = progress.equippedItems[item.slot] === item.id;
            const canAfford = progress.coins >= item.price;

            return (
              <article
                key={item.id}
                className="story-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white"
                    style={{ backgroundColor: item.accent }}
                  >
                    <DynamicIcon name={item.iconName} className="w-6 h-6" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-ink">{item.name}</h3>
                  <p className="mt-1 text-xs text-ink-muted leading-relaxed">{item.description}</p>
                </div>

                {owned ? (
                  <button
                    type="button"
                    onClick={() => onEquipItem(item)}
                    className={`story-btn w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold cursor-pointer ${
                      equipped
                        ? 'bg-[#e6f5ef] text-emerald-andes border border-[#9ed6c1]'
                        : 'bg-parchment hover:bg-parchment-deep text-ink'
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Equipado (Quitar)</span>
                      </>
                    ) : (
                      <span>Equipar en pasaporte</span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item)}
                    className="story-btn w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gold-dorado hover:bg-[#b8710f] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed shadow-[0_2px_0_#8d5509]"
                  >
                    <Coins className="w-4 h-4" aria-hidden="true" />
                    <span className="tabular-nums">Canjear por {item.price}</span>
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
