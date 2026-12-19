import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MapPin, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { VILLAGES } from '../data/villages.ts';
import { CLANS } from '../data/clans.ts';
import { CHARACTERS } from '../data/characters.ts';
import { ASSETS } from '../data/assets.ts';
import { MetadataLine, SafeImage } from '../components/shared/UI.tsx';
import type { Village } from '../types/index.ts';

export function ExplorePage() {
  const [selected, setSelected] = useState<Village | null>(VILLAGES[0]);
  const [zoom, setZoom] = useState(1);

  const selectedClans = selected
    ? CLANS.filter((c) => selected.notableClans.includes(c.slug))
    : [];
  const selectedChars = selected
    ? CHARACTERS.filter((c) => c.villageSlug === selected.slug)
    : [];

  return (
    <div className="min-h-[calc(100dvh-56px)] bg-[#090A0E]">
      {/* Sasuke-inspired Midnight Lightning Page Header */}
      <div className="relative overflow-hidden border-b border-[#252836]">
        <img
          src={ASSETS.spotlightSasuke}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0E] via-[#090A0E]/80 to-[#090A0E]/55" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#5B9BD5]">
            World Atlas · Touch Interactive
          </p>
          <h1 className="mt-1 font-display text-4xl md:text-5xl font-bold text-[#F4F4F6]">
            Shinobi World Explorer
          </h1>
          <p className="mt-2 text-sm text-[#D1D3DC] max-w-xl">
            Illustrative continent atlas of the hidden villages. Select a marker to inspect regional lore, leadership, clans, and notable shinobi.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Touch Map Viewport */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#989AA6]">
              Stylized artist atlas (not canon-scale cartography)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                aria-label="Zoom out map"
                className="min-h-[40px] min-w-[40px] rounded-lg bg-[#171923] border border-[#252836] flex items-center justify-center text-[#F4F4F6] hover:border-[#F47721]/50"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono tabular-nums text-[#989AA6] w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                aria-label="Zoom in map"
                className="min-h-[40px] min-w-[40px] rounded-lg bg-[#171923] border border-[#252836] flex items-center justify-center text-[#F4F4F6] hover:border-[#F47721]/50"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Reset map zoom"
                className="min-h-[40px] min-w-[40px] rounded-lg bg-[#171923] border border-[#252836] flex items-center justify-center text-[#989AA6] hover:text-[#F4F4F6]"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-auto border border-[#252836] bg-[#0D0F14] aspect-[16/10] sm:aspect-[16/9] touch-pan-x touch-pan-y">
            <div
              className="relative transition-transform duration-200 origin-top-left"
              style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, minWidth: '100%', minHeight: '100%' }}
            >
              <SafeImage
                src={ASSETS.worldMap}
                alt="Shinobi continent illustrated map"
                className="w-full h-full object-cover select-none pointer-events-none"
              />
              {VILLAGES.map((village) => {
                const isActive = selected?.slug === village.slug;
                return (
                  <button
                    key={village.slug}
                    type="button"
                    onClick={() => setSelected(village)}
                    style={{
                      left: `${village.mapPosition.x}%`,
                      top: `${village.mapPosition.y}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none min-h-[44px] min-w-[44px] justify-center"
                    aria-label={`Inspect ${village.name}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-transform ${
                        isActive ? 'scale-115 shadow-lg' : 'group-hover:scale-110'
                      }`}
                      style={{
                        backgroundColor: isActive ? village.accentColor : '#090A0E',
                        borderColor: village.accentColor,
                      }}
                    >
                      <MapPin className={`w-4 h-4 ${isActive ? 'text-[#090A0E]' : 'text-[#F4F4F6]'}`} />
                    </span>
                    <span className="mt-1 px-2 py-0.5 rounded bg-[#090A0E]/90 border border-[#252836] text-[10px] sm:text-xs font-semibold text-[#F4F4F6] whitespace-nowrap">
                      {village.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizontal Village Quick Chips */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {VILLAGES.map((v) => (
              <button
                key={v.slug}
                type="button"
                onClick={() => setSelected(v)}
                className={`px-3.5 min-h-[40px] rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selected?.slug === v.slug
                    ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                    : 'bg-[#171923] border-[#252836] text-[#F4F4F6] hover:border-[#F47721]/50'
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Village Inspection Panel */}
        <div className="lg:col-span-4">
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div
                key={selected.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <MetadataLine items={[selected.country, selected.isMajor ? 'Great Nation' : 'Hidden Village']} />
                    <h2 className="font-display text-3xl font-bold text-[#F4F4F6] mt-1">
                      {selected.name}
                    </h2>
                    <p className="text-xs text-[#F47721]">{selected.englishName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Clear selection"
                    className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center text-[#989AA6]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-[#D1D3DC] leading-relaxed">{selected.description}</p>

                <div className="grid grid-cols-2 gap-3 text-xs border-y border-[#252836] py-3.5">
                  <div>
                    <span className="text-[#989AA6] block">Leadership</span>
                    <span className="text-[#F4F4F6] font-medium mt-0.5 block">{selected.currentLeader}</span>
                  </div>
                  <div>
                    <span className="text-[#989AA6] block">Climate</span>
                    <span className="text-[#F4F4F6] font-medium mt-0.5 block">{selected.climate}</span>
                  </div>
                </div>

                {selectedClans.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#989AA6] mb-2">Associated Clans</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedClans.slice(0, 6).map((c) => (
                        <Link
                          key={c.slug}
                          to={`/clans/${c.slug}`}
                          className="text-xs text-[#F4F4F6] bg-[#111219] border border-[#252836] hover:border-[#F47721]/60 px-2.5 py-1.5 rounded-lg"
                        >
                          {c.name.replace(' Clan', '')}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {selectedChars.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#989AA6] mb-2">Notable Shinobi</h3>
                    <div className="space-y-1.5">
                      {selectedChars.slice(0, 4).map((ch) => (
                        <Link
                          key={ch.slug}
                          to={`/characters/${ch.slug}`}
                          className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#111219] border border-[#252836] hover:border-[#F47721]/60"
                        >
                          <span className="text-[#F4F4F6] font-medium">{ch.name}</span>
                          <span className="text-[#989AA6]">{ch.rank}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <Link
                  to={`/villages/${selected.slug}`}
                  className="w-full min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#FF8A3D] transition-colors"
                >
                  Open Village Archive
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
