/**
 * Utilitaires pour les éléments (Genshin, HSR, ZZZ, HI3)
 * Aligné avec l'extension Nav
 */

export function getElementColor(element: string | null): string {
  const genshinColors: Record<string, string> = {
    Pyro: '#FF6B6B',
    Hydro: '#4ECDC4',
    Electro: '#9B59B6',
    Cryo: '#95E1D3',
    Anemo: '#81C784',
    Geo: '#FFD93D',
    Dendro: '#A8E063',
  };
  const honkaiColors: Record<string, string> = {
    physical: '#D4A574',
    fire: '#FF6B6B',
    ice: '#4ECDC4',
    lightning: '#9B59B6',
    wind: '#81C784',
    quantum: '#9B59B6',
    imaginary: '#FFD93D',
  };
  const zzzColors: Record<string, string> = {
    Physical: '#D4A574',
    Electric: '#9B59B6',
    Fire: '#FF6B6B',
    Ice: '#4ECDC4',
    Ether: '#A78BFA',
    physical: '#D4A574',
    electric: '#9B59B6',
    fire: '#FF6B6B',
    ice: '#4ECDC4',
    ether: '#A78BFA',
  };
  if (!element) return '#95a5a6';
  return (
    genshinColors[element] ??
    honkaiColors[element] ??
    zzzColors[element] ??
    '#95a5a6'
  );
}

export function getElementIconPath(element: string | null, gameId: number): string | null {
  const genshinIcons: Record<string, string> = {
    Pyro: '/images/icons/genshin/pyro.svg',
    Hydro: '/images/icons/genshin/hydro.svg',
    Electro: '/images/icons/genshin/electro.svg',
    Cryo: '/images/icons/genshin/cryo.svg',
    Anemo: '/images/icons/genshin/anemo.svg',
    Geo: '/images/icons/genshin/geo.svg',
    Dendro: '/images/icons/genshin/dendro.svg',
  };
  const hsrIcons: Record<string, string> = {
    physical: '/images/icons/starrail/physical.png',
    Physical: '/images/icons/starrail/physical.png',
    fire: '/images/icons/starrail/fire.png',
    Fire: '/images/icons/starrail/fire.png',
    ice: '/images/icons/starrail/ice.png',
    Ice: '/images/icons/starrail/ice.png',
    lightning: '/images/icons/starrail/lightning.png',
    Lightning: '/images/icons/starrail/lightning.png',
    Electric: '/images/icons/starrail/lightning.png',
    electric: '/images/icons/starrail/lightning.png',
    wind: '/images/icons/starrail/wind.png',
    Wind: '/images/icons/starrail/wind.png',
    quantum: '/images/icons/starrail/quantum.png',
    Quantum: '/images/icons/starrail/quantum.png',
    imaginary: '/images/icons/starrail/imaginary.png',
    Imaginary: '/images/icons/starrail/imaginary.png',
    Ether: '/images/icons/starrail/quantum.png',
    ether: '/images/icons/starrail/quantum.png',
  };
  if (!element) return null;
  if (gameId === 2 && genshinIcons[element]) return genshinIcons[element];
  if ([1, 6, 8].includes(gameId) && hsrIcons[element]) return hsrIcons[element];
  return genshinIcons[element] ?? hsrIcons[element] ?? null;
}
