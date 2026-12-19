import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ORGANIZATIONS } from '../data/organizations.ts';
import { MetadataLine } from '../components/shared/UI.tsx';

export function OrganizationsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A91D2B]">Factions & Orders</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">Organizations</h1>
        <p className="text-sm text-[#989AA6] mt-1">
          Covert units, legendary squads, and rogue alliances that defined shinobi history.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ORGANIZATIONS.map((org) => (
          <div
            key={org.slug}
            className="rounded-2xl bg-[#171923] border border-[#252836] p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <MetadataLine items={[org.type, `Base: ${org.base}`]} />
              <h2 className="font-display text-3xl font-bold text-[#F4F4F6] mt-1">{org.name}</h2>
              <p className="text-xs mt-1" style={{ color: org.accentColor }}>
                Led by {org.leader}
              </p>
              <p className="text-sm text-[#D1D3DC] leading-relaxed mt-3">{org.description}</p>
              <p className="text-xs text-[#989AA6] leading-relaxed mt-2">{org.history}</p>
            </div>

            <div className="pt-4 border-t border-[#252836]">
              <p className="text-xs font-semibold text-[#989AA6] mb-2">Notable Members</p>
              <div className="flex flex-wrap gap-2">
                {org.members.map((m) =>
                  m.slug ? (
                    <Link
                      key={m.name}
                      to={`/characters/${m.slug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#111219] border border-[#252836] hover:border-[#F47721]/60 text-xs text-[#F4F4F6]"
                    >
                      <span>{m.name}</span>
                      <ArrowRight className="w-3 h-3 text-[#989AA6]" />
                    </Link>
                  ) : (
                    <span
                      key={m.name}
                      className="px-2.5 py-1.5 rounded-lg bg-[#111219] border border-[#252836] text-xs text-[#989AA6]"
                    >
                      {m.name}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
