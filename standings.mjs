// One game at a time. The caller supplies each player's approved bests and
// removes private fields before publishing rows. This module never edits input.
import leaguePlan from './seat-plan.js';
const { seats } = leaguePlan;
const pools = ['ch', 'md', 'pg'];

function byRating(a, b) {
  return b.rating - a.rating || (b.tie ?? 0) - (a.tie ?? 0) || a.id - b.id;
}

function byQualifier(a, b) {
  if (a.score == null && b.score == null) return byRating(a, b);
  if (a.score !== b.score) return (b.score ?? -Infinity) - (a.score ?? -Infinity);
  // Compare receipt times, never review times. Same millisecond: use receipt order.
  return (a.scoreTime ?? Infinity) - (b.scoreTime ?? Infinity)
    || (a.scoreOrder ?? Infinity) - (b.scoreOrder ?? Infinity) || a.id - b.id;
}

function seeds(players) {
  const sorted = players.filter(p => Number.isFinite(p.rating)).sort(byRating);
  // Invitations count towards the direct Challenger quota.
  const direct = new Set(sorted.filter(p => p.invited).slice(0, seats.ch));
  for (const p of sorted) {
    if (direct.size === seats.ch) break;
    direct.add(p);
  }
  return [...sorted.filter(p => direct.has(p)), ...sorted.filter(p => !direct.has(p))];
}

function originalPool(index) {
  if (index < seats.ch) return 'ch';
  return index < seats.ch + seats.ma + seats.di ? 'md' : 'pg';
}

// Call once at the upper payment deadline and persist the result, including
// 'out'. Removing a nonpayer first would move the cutoff onto someone else.
export function freezePools(players) {
  const assignments = assignPools(seeds(players), true);
  for (const p of players) if (!assignments.has(p.id)) assignments.set(p.id, 'out');
  return assignments;
}

function assignPools(sorted, closePayments) {
  const assignments = new Map();
  let ch = 0, md = 0;
  for (const [i, p] of sorted.entries()) {
    const original = originalPool(i);
    if (p.pool === 'out' || (closePayments && original !== 'pg' && !p.paid)) continue;
    let pool = original;
    if (!p.absent) {
      const willing = p.paid && p.promote;
      if (ch < seats.ch && (original === 'ch' || willing)) {
        pool = 'ch';
        ch++;
      } else if (md < seats.ma + seats.di && (original === 'md' || willing)) {
        pool = 'md';
        md++;
      } else {
        pool = 'pg';
      }
    }
    assignments.set(p.id, pool);
  }
  return assignments;
}

function leagueFor(group, place) {
  if (place == null) return null;
  if (group === 'ch') return place <= seats.ch ? 'ch' : null;
  const [first, second] = group === 'md' ? ['ma', 'di'] : ['pl', 'go'];
  if (place <= seats[first]) return first;
  return place <= seats[first] + seats[second] ? second : null;
}

// Each course has its own leaderboard. A replacement from MD precedes a
// replacement from PG, regardless of the raw totals on the two courses.
function allocate(groups, extras) {
  const rosters = Object.fromEntries(Object.keys(seats).map(key => [key, []]));
  let reserve = 0;
  for (const group of pools) {
    for (const row of groups[group]) {
      if (row.notAttending) continue;
      const target = row.league;
      row.league = null;
      if (row.place != null) {
        for (const [league, roster] of Object.entries(rosters)) {
          if (target !== league && !(row.paid && row.promote)) continue;
          if (roster.length < seats[league]) {
            row.league = league;
            row.advanced ||= target !== league;
            roster.push(row);
            break;
          }
          if (target === league) break;
        }
      }
      // Promotion consent controls vacancy offers only. Every paid entrant
      // still waiting for a seat gets a number in qualification order.
      if (!row.league && row.paid && row.place != null) {
        row.reserve = ++reserve;
        extras?.push(row);
      }
    }
  }
  return Object.values(rosters).flat();
}

export function standings(players, phase) {
  const frozen = ['qual', 'lower', 'final'].includes(phase);
  const final = phase === 'final';
  // Convenience for simulations. Once a snapshot exists, missing IDs cannot
  // enter a competition that is already under way.
  const sorted = seeds(players);
  const snapshot = !frozen || !players.some(p => p.pool != null) ? assignPools(sorted, frozen) : null;
  const ratings = [], withdrawn = [], groups = { ch: [], md: [], pg: [] }, extras = [];
  const results = { ch: [], md: [], pg: [] };
  for (const [i, p] of sorted.entries()) {
    const original = originalPool(i);
    const group = snapshot ? snapshot.get(p.id) : p.pool;
    if (p.pool === 'out' || !pools.includes(group)) continue;
    if (frozen && group !== 'pg' && !p.paid) continue;
    const row = { ...p, group, score: frozen && group !== 'ch' ? p.score ?? null : null,
      rank: null, place: null, league: null,
      advanced: pools.indexOf(group) < pools.indexOf(original) };
    // Keep a private row for backfill and the separate finals absence list.
    if (p.absent) {
      row.notAttending = true;
      row.advanced = false;
      if (p.paid) withdrawn.push(row);
    } else if (p.paid || !final) {
      row.rank = ratings.length + 1;
      ratings.push(row);
    }
    if (row.rank != null || p.paid || final) results[group].push(row);
  }
  ratings.push(...withdrawn);
  for (const group of pools) {
    const direct = group === 'ch';
    const ordered = results[group];
    if (!direct && frozen) {
      ordered.sort(byQualifier);
    }
    let beforePayment = 0;
    for (const row of ordered) {
      // Those already absent when pools were frozen have already been
      // replaced. Later withdrawals and nonpayers leave a seat to backfill.
      const alreadyReplaced = row.heldOut || (snapshot && row.notAttending);
      if (!alreadyReplaced) beforePayment++;
      if (row.rank == null) continue;
      const visible = groups[group];
      visible.push(row);
      // A missing course score falls behind submitted results, but still
      // earns a place and can qualify on the player's approved rating.
      if (direct || frozen) {
        row.place = visible.length;
        row.league = leagueFor(group, direct ? row.place : beforePayment);
      }
    }
  }
  // The projected leagues use the same backfill rules as the final roster.
  // A promotion never rewrites which qualifying course a player played.
  const roster = frozen ? allocate(groups, final ? extras : null) : [];
  const finals = final ? roster : [];
  return { ratings, groups, finals, extras };
}
