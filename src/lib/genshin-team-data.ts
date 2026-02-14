/**
 * Données Genshin Impact pour les recommandations d'équipe :
 * - Livres de talents par personnage
 * - Planning des domaines (jour → livres disponibles)
 */

// Livre de talents → jours où le domaine est ouvert (0=Dim, 1=Lun, ..., 6=Sam)
export const TALENT_BOOK_DAYS: Record<string, number[]> = {
  freedom: [1, 4],      // Lun, Jeu
  resistance: [2, 5],   // Mar, Ven
  ballad: [3, 6],       // Mer, Sam
  prosperity: [1, 4],
  diligence: [2, 5],
  gold: [3, 6],
  transience: [1, 4],
  elegance: [2, 5],
  light: [3, 6],
  admonition: [1, 4],
  ingenuity: [2, 5],
  praxis: [3, 6],
  justice: [1, 4],
  order: [2, 5],
  equity: [3, 6],
  moonlight: [1, 4],
  elysium: [2, 5],
  vagrancy: [3, 6],
};

// Livre → nom du domaine
export const BOOK_TO_DOMAIN: Record<string, string> = {
  freedom: 'Forsaken Rift (Mondstadt)',
  resistance: 'Forsaken Rift (Mondstadt)',
  ballad: 'Forsaken Rift (Mondstadt)',
  prosperity: 'Taishan Mansion (Liyue)',
  diligence: 'Taishan Mansion (Liyue)',
  gold: 'Taishan Mansion (Liyue)',
  transience: 'Violet Court (Inazuma)',
  elegance: 'Violet Court (Inazuma)',
  light: 'Violet Court (Inazuma)',
  admonition: 'Steeple of Ignorance (Sumeru)',
  ingenuity: 'Steeple of Ignorance (Sumeru)',
  praxis: 'Steeple of Ignorance (Sumeru)',
  justice: 'Palais Mermonia (Fontaine)',
  order: 'Palais Mermonia (Fontaine)',
  equity: 'Palais Mermonia (Fontaine)',
  moonlight: 'Natlan',
  elysium: 'Natlan',
  vagrancy: 'Natlan',
};

// Noms de livres pour affichage
export const TALENT_BOOK_NAMES: Record<string, string> = {
  freedom: 'Liberté',
  resistance: 'Résistance',
  ballad: 'Ballade',
  prosperity: 'Prospérité',
  diligence: 'Diligence',
  gold: 'Or',
  transience: 'Éphémère',
  elegance: 'Élégance',
  light: 'Lumière',
  admonition: 'Admonition',
  ingenuity: 'Ingéniosité',
  praxis: 'Praxis',
  justice: 'Justice',
  order: 'Ordre',
  equity: 'Équité',
  moonlight: 'Clair de lune',
  elysium: 'Élysée',
  vagrancy: 'Errance',
};

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function getDayName(dayIndex: number): string {
  return JOURS[dayIndex] ?? '';
}

// Personnage (nom normalisé minuscules) → livre de talents
// Support EN + FR pour matcher l'API HoYoLab
export const CHARACTER_TALENT_BOOKS: Record<string, string> = {
  // Mondstadt
  amber: 'freedom', barbara: 'freedom', diona: 'freedom', klee: 'freedom',
  sucrose: 'freedom', tartaglia: 'freedom', childe: 'freedom', aloy: 'freedom',
  bennett: 'resistance', diluc: 'resistance', eula: 'resistance', jean: 'resistance',
  mona: 'resistance', noelle: 'resistance', razor: 'resistance',
  albedo: 'ballad', fischl: 'ballad', kaeya: 'ballad', lisa: 'ballad',
  rosaria: 'ballad', venti: 'ballad',
  // Liyue
  keqing: 'prosperity', ningguang: 'prosperity', qiqi: 'prosperity',
  shenhe: 'prosperity', xiao: 'prosperity',
  chongyun: 'diligence', ganyu: 'diligence', 'hu tao': 'diligence', hutao: 'diligence',
  kazuha: 'diligence', xiangling: 'diligence', 'yun jin': 'diligence', yunjin: 'diligence',
  beidou: 'gold', xingqiu: 'gold', xinyan: 'gold',
  // Inazuma
  ayaka: 'transience', 'kamisato ayaka': 'transience', sayu: 'transience', thoma: 'transience',
  ayato: 'elegance', 'kamisato ayato': 'elegance', miko: 'elegance', yae: 'elegance',
  'yae miko': 'elegance', sara: 'elegance', 'kujou sara': 'elegance',
  kokomi: 'light', 'sangonomiya kokomi': 'light', raiden: 'light', 'raiden shogun': 'light',
  yoimiya: 'light',
  // Sumeru
  collei: 'admonition', cyno: 'admonition', tighnari: 'admonition',
  candace: 'ingenuity', faruzan: 'ingenuity', layla: 'ingenuity', nahida: 'ingenuity',
  alhaitham: 'praxis', 'al-haitham': 'praxis', dehya: 'praxis', nilou: 'praxis',
  // Fontaine
  charlotte: 'justice', lyney: 'justice', neuvillette: 'justice',
  freminet: 'order', furina: 'order', wriothesley: 'order',
  chevreuse: 'equity', navia: 'equity', gaming: 'equity',
  // Natlan
  mavuika: 'moonlight', kinich: 'moonlight', xilonen: 'elysium', ororon: 'vagrancy',
};

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ');
}

export function getTalentBookForCharacter(name: string): string | null {
  const n = normalizeName(name);
  const nNoSpace = n.replace(/\s/g, '');
  return CHARACTER_TALENT_BOOKS[n] ?? CHARACTER_TALENT_BOOKS[nNoSpace] ?? null;
}

export function getDaysForBook(book: string): number[] {
  return TALENT_BOOK_DAYS[book] ?? [];
}

// ─── Domaines d'armes ───
// Matériau d'arme → jours (0=Dim, 1=Lun, ..., 6=Sam). Dimanche = tout ouvert.
export const WEAPON_MATERIAL_DAYS: Record<string, number[]> = {
  dandelion: [3, 6], decarabian: [1, 4], boreal_wolf: [2, 5],
  aerosiderite: [3, 6], guyun: [1, 4], mist_veiled: [2, 5],
  mask: [3, 6], narukami: [2, 5], coral_branch: [1, 4],
  scorching_might: [1, 4], oasis: [2, 5], glowing_sands: [3, 6],
  pristine_sea: [3, 6], luminous_sands: [1, 4], flowing_tide: [2, 5],
  night_wind: [1, 4], far_north: [2, 5], radiant_prism: [3, 6],
};

export const WEAPON_MATERIAL_TO_DOMAIN: Record<string, string> = {
  dandelion: 'Cecilia Garden (Mondstadt)', decarabian: 'Cecilia Garden (Mondstadt)', boreal_wolf: 'Cecilia Garden (Mondstadt)',
  aerosiderite: 'Hidden Palace of Lianshan (Liyue)', guyun: 'Hidden Palace of Lianshan (Liyue)', mist_veiled: 'Hidden Palace of Lianshan (Liyue)',
  mask: 'Court of Flowing Sand (Inazuma)', narukami: 'Court of Flowing Sand (Inazuma)', coral_branch: 'Court of Flowing Sand (Inazuma)',
  scorching_might: 'Tower of Abject Pride (Sumeru)', oasis: 'Tower of Abject Pride (Sumeru)', glowing_sands: 'Tower of Abject Pride (Sumeru)',
  pristine_sea: 'Echoes of the Deep Tides (Fontaine)', luminous_sands: 'Echoes of the Deep Tides (Fontaine)', flowing_tide: 'Echoes of the Deep Tides (Fontaine)',
  night_wind: 'Ancient Watchtower (Natlan)', far_north: 'Lost Mooncourt (Natlan)', radiant_prism: 'Ancient Watchtower (Natlan)',
};

// Arme (nom normalisé) → clé matériau. Support FR + EN.
export const WEAPON_TO_MATERIAL: Record<string, string> = {
  // Mondstadt - Dandelion [3,6]
  'freedom-sworn': 'dandelion', 'festering desire': 'dandelion', 'sacrificial sword': 'dandelion',
  'epee rituelle': 'dandelion', 'epee du sacrifice': 'dandelion',
  "traveler's handy sword": 'dandelion', "wolf's gravestone": 'dandelion', 'favonius greatsword': 'dandelion',
  'mailed flower': 'dandelion', 'royal greatsword': 'dandelion', 'white iron greatsword': 'dandelion',
  'skyward spine': 'dandelion', 'favonius lance': 'dandelion', 'lance de favonius': 'dandelion',
  'iron point': 'dandelion', "beginner's protector": 'dandelion',
  'lost prayer to the sacred winds': 'dandelion', 'frostbearer': 'dandelion', 'sacrificial fragments': 'dandelion',
  'otherworldly story': 'dandelion', "amos' bow": 'dandelion', "amos bow": 'dandelion',
  'the daybreak chronicles': 'dandelion', 'alley hunter': 'dandelion', 'favonius warbow': 'dandelion',
  'royal bow': 'dandelion', 'windblume ode': 'dandelion', 'recurve bow': 'dandelion',
  // Mondstadt - Decarabian [1,4]
  'skyward blade': 'decarabian', 'favonius sword': 'decarabian', 'royal longsword': 'decarabian',
  'skyward pride': 'decarabian', 'skyward harp': 'decarabian', 'the stringless': 'decarabian',
  // Mondstadt - Boreal Wolf [2,5]
  'aquila favonia': 'boreal_wolf', 'prototype rancour': 'boreal_wolf', 'cool steel': 'boreal_wolf',
  'serpent spine': 'boreal_wolf', 'rainslasher': 'boreal_wolf', 'prototype starglitter': 'boreal_wolf',
  'black tassel': 'boreal_wolf', 'memory of dust': 'boreal_wolf', 'solar pearl': 'boreal_wolf',
  'mappa mare': 'boreal_wolf', 'compound bow': 'boreal_wolf', 'rust': 'boreal_wolf',
  // Liyue - Aerosiderite [3,6]
  'iron sting': 'aerosiderite', 'skyrider sword': 'aerosiderite', 'luxurious sea-lord': 'aerosiderite',
  'luxurious sea lord': 'aerosiderite', 'prototype archaic': 'aerosiderite', 'serpent spine': 'aerosiderite',
  'skyrider greatsword': 'aerosiderite', 'staff of homa': 'aerosiderite', 'vortex vanquisher': 'aerosiderite',
  'lithic spear': 'aerosiderite', 'prototype starglitter': 'aerosiderite', 'black tassel': 'aerosiderite',
  'memory of dust': 'aerosiderite', 'mappa mare': 'aerosiderite', 'cloudforged': 'aerosiderite',
  'compound bow': 'aerosiderite', 'fading twilight': 'aerosiderite',
  // Liyue - Guyun [1,4]
  'primordial jade cutter': 'guyun', 'summit shaper': 'guyun', 'skyward blade': 'guyun',
  // Liyue - Mist Veiled [2,5]
  'primordial jade winged-spear': 'mist_veiled', 'calamity queller': 'mist_veiled', 'skyward spine': 'mist_veiled',
  // Inazuma - Mask [3,6]
  'kagotsurube isshin': 'mask', 'engulfing lightning': 'mask', 'the catch': 'mask',
  'kitain cross spear': 'mask', 'wavebreaker\'s fin': 'mask', "wavebreaker's fin": 'mask',
  "kagura's verity": 'mask', 'polar star': 'mask',
  // Inazuma - Narukami [2,5]
  'mistsplitter reforged': 'narukami', 'haran geppaku futsu': 'narukami', 'thundering pulse': 'narukami',
  // Inazuma - Coral [1,4]
  'amenoma kageuchi': 'coral_branch', 'katsuragikiri nagamasa': 'coral_branch', 'hakushin ring': 'coral_branch',
  // Sumeru
  'beacon of the reed sea': 'scorching_might', 'makhaira aquamarine': 'scorching_might',
  "tulaytullah's remembrance": 'scorching_might', "hunter's path": 'scorching_might',
  'end of the line': 'scorching_might', "king's squire": 'scorching_might',
  'scion of the blazing sun': 'scorching_might',
  // Fontaine
  "ultimate overlord's mega magic sword": 'pristine_sea', 'portable power saw': 'pristine_sea',
  'tidal shadow': 'pristine_sea', "crimson moon's semblance": 'pristine_sea',
  'lumidouce elegy': 'pristine_sea', 'ballad of the fjords': 'pristine_sea',
  'rightful reward': 'pristine_sea', 'cashflow supervision': 'pristine_sea',
  // Natlan
  'azurelight': 'night_wind', 'peak patrol song': 'night_wind', 'fruitful hook': 'night_wind',
  'ash-graven drinking horn': 'night_wind', "ash graven drinking horn": 'night_wind',
  "astral vulture's crimson plumage": 'night_wind', 'chain breaker': 'night_wind',
  'flower-wreathed feathers': 'night_wind', "rainbow serpent's rain bow": 'night_wind',
  'moonweaver\'s dawn': 'far_north', "moonweaver's dawn": 'far_north',
  'master key': 'far_north', 'etherlight spindlelute': 'far_north',
};

export function getWeaponMaterialForWeapon(weaponName: string): { materialKey: string; days: number[]; domainName: string } | null {
  const n = normalizeName(weaponName);
  const nNoSpace = n.replace(/\s/g, '');
  const materialKey = WEAPON_TO_MATERIAL[n] ?? WEAPON_TO_MATERIAL[nNoSpace];
  if (!materialKey) return null;
  const days = WEAPON_MATERIAL_DAYS[materialKey];
  const domainName = WEAPON_MATERIAL_TO_DOMAIN[materialKey];
  if (!days || !domainName) return null;
  return { materialKey, days, domainName };
}
