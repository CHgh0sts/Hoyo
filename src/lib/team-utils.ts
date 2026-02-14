import {
  getTalentBookForCharacter,
  getDaysForBook,
  TALENT_BOOK_NAMES,
  BOOK_TO_DOMAIN,
  getWeaponMaterialForWeapon,
} from './genshin-team-data';

export type Character = {
  id: string;
  name: string;
  level: number | null;
  rawData?: Record<string, unknown> | null;
};

export type Recommendation = {
  type: 'level' | 'talent' | 'artifact' | 'weapon';
  characterName: string;
  priority: 'high' | 'medium' | 'low';
  message: string;
  detail?: string;
  days?: number[];
  bookName?: string;
  weaponName?: string;
  weaponMaterialKey?: string;
  weaponDomainName?: string;
};

export type TodayTask = {
  type: 'talent' | 'artifact' | 'level' | 'weapon';
  label: string;
  detail?: string;
  domainName?: string;
  resinEstimate?: number;
  runs?: number;
};

export function analyzeCharacter(char: Character, teamLevel: number): Recommendation[] {
  const recs: Recommendation[] = [];
  const raw = char.rawData ?? {};
  const level = char.level ?? 0;

  const targetLevel = Math.min(90, teamLevel + 10);
  if (level < targetLevel && level < 90) {
    recs.push({
      type: 'level',
      characterName: char.name,
      priority: level < 70 ? 'high' : level < 80 ? 'medium' : 'low',
      message: `Monter le niveau (${level} → ${targetLevel})`,
      detail: 'Boss hebdomadaires et monde pour les matériaux d\'ascension',
    });
  }

  const skills = (raw.skills as Array<{ name?: string; level?: number }>) ?? [];
  const talentBook = getTalentBookForCharacter(char.name);
  let hasLowTalent = false;
  for (const skill of skills) {
    const lvl = skill.level ?? 0;
    if (lvl > 0 && lvl < 8) {
      hasLowTalent = true;
      break;
    }
  }
  if (hasLowTalent && talentBook) {
    const days = getDaysForBook(talentBook);
    recs.push({
      type: 'talent',
      characterName: char.name,
      priority: 'high',
      message: 'Améliorer les compétences',
      detail: `Livres « ${TALENT_BOOK_NAMES[talentBook] ?? talentBook} »`,
      days,
      bookName: TALENT_BOOK_NAMES[talentBook] ?? talentBook,
    });
  }

  const relics = (raw.reliquaries ?? raw.reliquary ?? raw.relics ?? []) as Array<{
    level?: number;
    rarity?: number;
  }>;
  const lowArtifacts = relics.filter((r) => (r.level ?? 0) < 20 && (r.rarity ?? 0) >= 4);
  if (lowArtifacts.length > 0) {
    recs.push({
      type: 'artifact',
      characterName: char.name,
      priority: lowArtifacts.length >= 3 ? 'high' : 'medium',
      message: `${lowArtifacts.length} artéfact(s) à monter à +20`,
      detail: 'Domaines d\'artéfacts (tous les jours)',
    });
  }
  if (relics.length < 5) {
    recs.push({
      type: 'artifact',
      characterName: char.name,
      priority: 'high',
      message: 'Équiper des artéfacts manquants',
      detail: `${5 - relics.length} emplacement(s) vide(s)`,
    });
  }

  const weapon = raw.weapon as { name?: string; level?: number } | undefined;
  if (weapon?.name) {
    const wLevel = weapon.level ?? 0;
    if (wLevel > 0 && wLevel < 90) {
      const mat = getWeaponMaterialForWeapon(weapon.name);
      if (mat) {
        recs.push({
          type: 'weapon',
          characterName: char.name,
          priority: wLevel < 70 ? 'high' : wLevel < 80 ? 'medium' : 'low',
          message: `Monter l'arme : ${weapon.name} (${wLevel} → 90)`,
          detail: `Domaine : ${mat.domainName}`,
          days: mat.days,
          weaponName: weapon.name,
          weaponMaterialKey: mat.materialKey,
          weaponDomainName: mat.domainName,
        });
      }
    }
  }

  return recs;
}

export function getRecommendations(
  team: (Character | null)[],
  teamLevel: number
): Recommendation[] {
  const all: Recommendation[] = [];
  for (const m of team) {
    if (m) all.push(...analyzeCharacter(m, teamLevel));
  }
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return all.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}

/** Retourne les recommandations pertinentes pour aujourd'hui (talents/armes selon le jour, artéfacts/niveau toujours). */
export function getTodayRecommendations(
  recommendations: Recommendation[],
  today: number
): Recommendation[] {
  return recommendations.filter((r) => {
    if (r.type === 'talent' || r.type === 'weapon') return r.days?.includes(today);
    if (r.type === 'artifact' || r.type === 'level') return true;
    return false;
  });
}

/** Infos d'affichage (domaine, résine) pour une recommandation. */
export function getRecommendationDisplayInfo(r: Recommendation): {
  domainName?: string;
  resinEstimate?: number;
  runs?: number;
} {
  if (r.type === 'talent' && r.bookName) {
    const domainKey = Object.entries(TALENT_BOOK_NAMES).find(([, v]) => v === r.bookName)?.[0];
    return {
      domainName: domainKey ? BOOK_TO_DOMAIN[domainKey] : undefined,
      resinEstimate: 60,
      runs: 3,
    };
  }
  if (r.type === 'weapon') {
    return { domainName: r.weaponDomainName, resinEstimate: 60, runs: 3 };
  }
  if (r.type === 'artifact' && r.message.includes('monter')) {
    return { domainName: "Domaines d'artéfacts", resinEstimate: 80, runs: 4 };
  }
  return {};
}

export function getTodayTasks(
  team: (Character | null)[],
  recommendations: Recommendation[],
  today: number
): TodayTask[] {
  const tasks: TodayTask[] = [];
  const talentRecs = recommendations.filter((r) => r.type === 'talent' && r.days?.includes(today));
  const weaponRecs = recommendations.filter((r) => r.type === 'weapon' && r.days?.includes(today));
  const artifactRecs = recommendations.filter((r) => r.type === 'artifact');
  const levelRecs = recommendations.filter((r) => r.type === 'level');

  if (talentRecs.length > 0) {
    const books = [...new Set(talentRecs.map((r) => r.bookName).filter(Boolean))] as string[];
    const chars = [...new Set(talentRecs.map((r) => r.characterName))];
    const bookDisplayName = talentRecs[0]?.bookName;
    const domainKey = Object.entries(TALENT_BOOK_NAMES).find(([, v]) => v === bookDisplayName)?.[0];
    const domainName = domainKey ? BOOK_TO_DOMAIN[domainKey] : undefined;
    const runs = 3;
    const resinEstimate = runs * 20;
    tasks.push({
      type: 'talent',
      label: `Talents : ${books.join(', ')}`,
      detail: `Pour ${chars.join(', ')} · Domaine : ${domainName ?? '—'}`,
      domainName,
      resinEstimate,
      runs,
    });
  }
  if (weaponRecs.length > 0) {
    const chars = [...new Set(weaponRecs.map((r) => r.characterName))];
    const weapons = [...new Set(weaponRecs.map((r) => r.weaponName).filter(Boolean))] as string[];
    const domainName = weaponRecs[0]?.weaponDomainName;
    const runs = 3;
    const resinEstimate = runs * 20;
    tasks.push({
      type: 'weapon',
      label: `Armes : ${weapons.join(', ')}`,
      detail: `Pour ${chars.join(', ')} · Domaine : ${domainName ?? '—'}`,
      domainName,
      resinEstimate,
      runs,
    });
  }
  if (artifactRecs.length > 0) {
    const chars = [...new Set(artifactRecs.map((r) => r.characterName))];
    const runs = 4;
    const resinEstimate = runs * 20;
    tasks.push({
      type: 'artifact',
      label: 'Artéfacts (tous les jours)',
      detail: `Monter/équiper pour ${chars.join(', ')} · N\'importe quel domaine d\'artéfacts`,
      domainName: 'Domaines d\'artéfacts',
      resinEstimate,
      runs,
    });
  }
  if (levelRecs.length > 0) {
    const chars = [...new Set(levelRecs.map((r) => r.characterName))];
    tasks.push({
      type: 'level',
      label: 'Boss et ascension',
      detail: `Monter le niveau de ${chars.join(', ')} · Boss hebdo + monde`,
    });
  }
  return tasks;
}

const STORAGE_KEY = 'chghosts_saved_teams';

export type SavedTeam = {
  id: string;
  name: string;
  characterIds: string[];
};

type AccountTeams = {
  teams: SavedTeam[];
  selectedId: string | null;
};

function genId(): string {
  return `t_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function migrateOldFormat(data: Record<string, unknown>): Record<string, AccountTeams> {
  const result: Record<string, AccountTeams> = {};
  for (const [accountId, val] of Object.entries(data)) {
    if (Array.isArray(val)) {
      if (val.length > 0) {
        const id = genId();
        result[accountId] = {
          teams: [{ id, name: 'Équipe 1', characterIds: val }],
          selectedId: id,
        };
      } else {
        result[accountId] = { teams: [], selectedId: null };
      }
    } else if (val && typeof val === 'object' && 'teams' in val) {
      result[accountId] = val as AccountTeams;
    } else {
      result[accountId] = { teams: [], selectedId: null };
    }
  }
  return result;
}

function getAccountTeams(accountId: string): AccountTeams {
  if (typeof window === 'undefined') return { teams: [], selectedId: null };
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const oldRaw = localStorage.getItem('chghosts_saved_team');
      if (oldRaw) {
        const oldData = JSON.parse(oldRaw);
        const migrated = migrateOldFormat(oldData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        raw = JSON.stringify(migrated);
      }
    }
    if (!raw) return { teams: [], selectedId: null };
    const data = JSON.parse(raw);
    const migrated = migrateOldFormat(data);
    return migrated[accountId] ?? { teams: [], selectedId: null };
  } catch {
    return { teams: [], selectedId: null };
  }
}

function setAccountTeams(accountId: string, accountTeams: AccountTeams) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const migrated = migrateOldFormat(data);
    migrated[accountId] = accountTeams;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
  } catch {
    /* ignore */
  }
}

export function loadAllTeams(accountId: string): SavedTeam[] {
  return getAccountTeams(accountId).teams;
}

export function loadSelectedTeamId(accountId: string): string | null {
  return getAccountTeams(accountId).selectedId;
}

export function loadSavedTeam(accountId: string): string[] {
  const { teams, selectedId } = getAccountTeams(accountId);
  const team = selectedId ? teams.find((t) => t.id === selectedId) : teams[0];
  return team?.characterIds ?? [];
}

export function saveTeam(accountId: string, characterIds: string[], teamId?: string) {
  const { teams, selectedId } = getAccountTeams(accountId);
  if (teamId) {
    const idx = teams.findIndex((t) => t.id === teamId);
    if (idx >= 0) {
      teams[idx] = { ...teams[idx], characterIds };
      setAccountTeams(accountId, { teams, selectedId });
      return;
    }
  }
  const id = teamId ?? genId();
  const existing = teams.find((t) => t.id === id);
  const newTeams = existing
    ? teams.map((t) => (t.id === id ? { ...t, characterIds } : t))
    : [...teams, { id, name: `Équipe ${teams.length + 1}`, characterIds }];
  setAccountTeams(accountId, {
    teams: newTeams,
    selectedId: selectedId ?? id,
  });
}

export function createTeam(accountId: string, name: string): string {
  const { teams, selectedId } = getAccountTeams(accountId);
  const id = genId();
  const newTeams = [...teams, { id, name, characterIds: [] }];
  setAccountTeams(accountId, { teams: newTeams, selectedId: id });
  return id;
}

export function deleteTeam(accountId: string, teamId: string) {
  const { teams, selectedId } = getAccountTeams(accountId);
  const filtered = teams.filter((t) => t.id !== teamId);
  setAccountTeams(accountId, {
    teams: filtered,
    selectedId: selectedId === teamId ? (filtered[0]?.id ?? null) : selectedId,
  });
}

export function renameTeam(accountId: string, teamId: string, name: string) {
  const { teams, selectedId } = getAccountTeams(accountId);
  const idx = teams.findIndex((t) => t.id === teamId);
  if (idx >= 0) {
    teams[idx] = { ...teams[idx], name };
    setAccountTeams(accountId, { teams, selectedId });
  }
}

export function selectTeam(accountId: string, teamId: string) {
  const { teams } = getAccountTeams(accountId);
  if (teams.some((t) => t.id === teamId)) {
    setAccountTeams(accountId, { teams, selectedId: teamId });
  }
}
