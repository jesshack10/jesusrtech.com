type CvLike = { data: { kind: string; org: string; title: string; start: string; publish: boolean } };

export interface ExperienceRow {
  org: string;
  role: string;
}

/**
 * Landing "Experience" rows: one per employer, most recent employer first.
 * Several roles at one employer read as a progression, "first → last".
 */
export function experienceRows(
  entries: CvLike[],
  { exclude = [], limit = 4 }: { exclude?: string[]; limit?: number } = {},
): ExperienceRow[] {
  const byOrg = new Map<string, CvLike['data'][]>();
  for (const { data } of entries) {
    if (data.kind !== 'experience' || !data.publish || exclude.includes(data.org)) continue;
    byOrg.set(data.org, [...(byOrg.get(data.org) ?? []), data]);
  }

  return [...byOrg.entries()]
    .map(([org, roles]) => {
      const sorted = [...roles].sort((a, b) => a.start.localeCompare(b.start));
      const titles = [...new Set(sorted.map((r) => r.title))];
      const role = titles.length > 1 ? `${titles[0]} → ${titles[titles.length - 1]}` : titles[0];
      return { org, role, latest: sorted[sorted.length - 1].start };
    })
    .sort((a, b) => b.latest.localeCompare(a.latest))
    .slice(0, limit)
    .map(({ org, role }) => ({ org, role }));
}
