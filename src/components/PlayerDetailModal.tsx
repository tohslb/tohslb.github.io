import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Pencil, User } from 'lucide-react';
import { formatOrdinal } from '../data/countries';
import {
  fetchRobloxProfile,
  getRobloxFallbackUrl,
  type RobloxProfile,
} from '../lib/roblox';
import type { Player, Tier } from '../types/leaderboard';
import { Flag } from './Flag';
import { ModalDialog } from './ModalDialog';
import { TIER_META, TierBadge } from './TierBadge';

interface PlayerDetailModalProps {
  player: Player | null;
  onClose: () => void;
  canEdit: boolean;
  onEdit: (player: Player) => void;
}

function StatBar({
  label,
  value,
  max,
  tier,
  emptyHint,
}: {
  label: string;
  value: number | null;
  max: number;
  tier: Tier;
  emptyHint?: string;
}) {
  const pct = value !== null ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <span className="font-mono text-sm font-bold text-white">
          {value !== null ? (
            <>
              {value}
              <span className="font-normal text-slate-400"> / {max}</span>
            </>
          ) : (
            <span className="font-sans text-xs font-medium text-slate-500">
              {emptyHint ?? '—'}
            </span>
          )}
        </span>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
        {value !== null && (
          <div
            className={`stat-bar-fill h-full rounded-full bg-gradient-to-r ${TIER_META[tier].barGradient}`}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function PlayerDetailModal({
  player,
  onClose,
  canEdit,
  onEdit,
}: PlayerDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [robloxProfile, setRobloxProfile] = useState<RobloxProfile | null>(null);
  const [loadingRoblox, setLoadingRoblox] = useState(false);

  useEffect(() => {
    if (!player) {
      setRobloxProfile(null);
      setLoadingRoblox(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setLoadingRoblox(true);
    setRobloxProfile(null);

    fetchRobloxProfile(player.username, controller.signal).then((profile) => {
      if (!active) return;
      setRobloxProfile(profile);
      setLoadingRoblox(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [player]);

  const handleCopy = async (username: string) => {
    try {
      await navigator.clipboard.writeText(`@${username}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const robloxAccountUrl =
    player && robloxProfile?.found && robloxProfile.profileUrl
      ? robloxProfile.profileUrl
      : player
        ? getRobloxFallbackUrl(player.username)
        : '#';

  const robloxSubtitle = !player
    ? undefined
    : loadingRoblox
      ? 'Loading Roblox display name…'
      : robloxProfile?.found && robloxProfile.displayName
        ? robloxProfile.displayName
        : undefined;

  return (
    <ModalDialog
      open={Boolean(player)}
      onClose={onClose}
      title={player ? `#${player.rankNo} — @${player.username}` : 'Player Profile'}
      subtitle={robloxSubtitle}
      lightDismiss
      maxWidthClass="max-w-xl"
    >
      {player && (
        <div className="space-y-5">
          {/* Top identity bar with live Roblox Avatar & Direct Account Link */}
          <div className="flex flex-col gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <a
                href={robloxAccountUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open @${player.username} on Roblox`}
                className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/80 shadow-[0_8px_22px_-8px_rgba(0,0,0,0.8)] transition-transform duration-150 hover:scale-[1.03] hover:border-amber-300/60"
              >
                {loadingRoblox ? (
                  <div className="h-full w-full animate-pulse bg-white/[0.08]" />
                ) : robloxProfile?.found && robloxProfile.avatarUrl ? (
                  <img
                    src={robloxProfile.avatarUrl}
                    alt={`@${player.username} Roblox avatar`}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <User className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}
              </a>

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TierBadge tier={player.tier} size="md" />
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-slate-200">
                    <Flag
                      countryCode={player.countryCode}
                      countryName={player.country}
                      showTooltip={false}
                    />
                    {player.country}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-white/12 bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-slate-200">
                    {player.device}
                  </span>
                  <span className="rounded-lg border border-white/12 bg-slate-950/60 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
                    Peak {formatOrdinal(player.peakNo)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:flex-col sm:items-stretch">
              <a
                href={robloxAccountUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-surface inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white hover:border-amber-300/50"
              >
                Roblox Profile
                <ExternalLink className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy(player.username)}
                className="btn-surface inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Copy @
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Speed Sources */}
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Speed Source
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {player.speedSources.length > 0 ? (
                player.speedSources.map((src) => (
                  <span
                    key={src}
                    className="rounded-md border border-white/15 bg-white/[0.07] px-2 py-0.5 text-xs font-medium text-slate-100"
                  >
                    {src}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">—</span>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          <div>
            <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Skill Stats
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <StatBar
                label="Rating (/10)"
                value={player.rating}
                max={10}
                tier={player.tier}
                emptyHint="Needs all 3 stats"
              />
              <StatBar
                label="Speed (/10)"
                value={player.speed}
                max={10}
                tier={player.tier}
              />
              <StatBar
                label="Consistency (/10)"
                value={player.consistency}
                max={10}
                tier={player.tier}
              />
              <StatBar
                label="Transitioning (/10)"
                value={player.transitioning}
                max={10}
                tier={player.tier}
              />
            </div>
          </div>

          {player.notes && (
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-sm text-slate-200">
              <span className="font-semibold text-white">Notes: </span>
              {player.notes}
            </div>
          )}

          {/* Footer metadata + Mod shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs text-slate-400">
            <span>
              Last updated by <strong className="text-slate-200">{player.updatedBy}</strong>{' '}
              on {new Date(player.updatedAt).toLocaleDateString()}
            </span>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(player);
                }}
                className="btn-cta inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Player
              </button>
            )}
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
