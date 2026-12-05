export const FORMES_ORDRE = ['isolee', 'initiale', 'mediane', 'finale'];

export const FORMES_META = {
  isolee: {
    id: 'isolee',
    labelCourt: 'Isolée',
    labelComplet: 'Seule (isolée)',
    schema: '•',
    description: "Lettre écrite seule, sans liaison ni à droite ni à gauche.",
  },
  initiale: {
    id: 'initiale',
    labelCourt: 'Début',
    labelComplet: 'En début de mot',
    schema: 'ـ•',
    description: "Au début d'un mot : elle s'attache à la lettre suivante (à gauche).",
    descriptionNonLiante:
      "Cette lettre ne s'attache pas à gauche : en début de mot, elle garde la même forme qu'isolée.",
  },
  mediane: {
    id: 'mediane',
    labelCourt: 'Milieu',
    labelComplet: 'En milieu de mot',
    schema: 'ـ•ـ',
    description: "Au cœur d'un mot : elle se relie à droite et à gauche.",
    descriptionNonLiante:
      "Cette lettre ne s'attache pas à gauche : au milieu d'un mot, elle se relie seulement à droite (comme en fin de mot).",
  },
  finale: {
    id: 'finale',
    labelCourt: 'Fin',
    labelComplet: 'En fin de mot',
    schema: '•ـ',
    description: "À la fin d'un mot : elle se relie à la lettre précédente (à droite).",
  },
};

export const FAMILLES_GRAPHIQUES = [
  {
    id: 'baa_group',
    nom: 'Barque & points',
    indice: 'Même base horizontale, seul le nombre et la place des points changent',
  },
  {
    id: 'jeem_group',
    nom: 'Courbe ouverte',
    indice: 'Point dessous, sans point, ou point dessus',
  },
  {
    id: 'daal_group',
    nom: 'Angle ouvert',
    indice: "Ne s'attachent pas à gauche",
  },
  {
    id: 'raa_group',
    nom: 'Croissant descendant',
    indice: "Descendent sous la ligne et ne s'attachent pas à gauche",
  },
  {
    id: 'seen_group',
    nom: 'Trois dents',
    indice: 'Sans points ou avec trois points au-dessus',
  },
  {
    id: 'saad_group',
    nom: 'Boucle & coupe',
    indice: 'Lettres emphatiques avec boucle fermée',
  },
  {
    id: 'taa_group',
    nom: 'Boucle & hampe',
    indice: 'Lettres emphatiques avec barre verticale',
  },
  {
    id: 'ayn_group',
    nom: 'Double courbe',
    indice: 'Forme ouverte en haut qui se ferme au milieu et en fin de mot',
  },
  {
    id: 'faa_group',
    nom: 'Tête ronde',
    indice: 'Un point sur la ligne (Fâ\') ou deux points avec coupe profonde (Qâf)',
  },
  {
    id: 'uniques',
    nom: 'Formes uniques',
    indice: 'Lettres aux silhouettes singulières (dont Alif et Wâw qui ne se lient pas à gauche)',
  },
];

export const SERIES_TAILLES = [
  { count: 5, label: '5', sousTitre: 'Express' },
  { count: 10, label: '10', sousTitre: 'Rapide' },
  { count: 20, label: '20', sousTitre: 'Idéal' },
  { count: 30, label: '30', sousTitre: 'Complet' },
  { count: 50, label: '50', sousTitre: 'Marathon' },
];

export function getCardKey(lettreId, forme) {
  return `${lettreId}::${forme}`;
}

export function getFormeDescription(lettre, forme) {
  const meta = FORMES_META[forme];
  if (!meta) return '';
  if (lettre?.nonLianteGauche && meta.descriptionNonLiante) {
    return meta.descriptionNonLiante;
  }
  return meta.description;
}

export function getNextForme(formeActuelle) {
  const idx = FORMES_ORDRE.indexOf(formeActuelle);
  if (idx === -1) return FORMES_ORDRE[0];
  return FORMES_ORDRE[(idx + 1) % FORMES_ORDRE.length];
}

export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Construit une série sans doublon (tirage type "paquet de cartes" Fisher-Yates)
 * et évite d'avoir deux fois la même lettre d'affilée autant que possible.
 */
export function buildBalancedSeries(alphabetData, count) {
  const allCards = [];
  for (const lettre of alphabetData) {
    for (const forme of FORMES_ORDRE) {
      allCards.push({ lettre, forme, key: getCardKey(lettre.id, forme) });
    }
  }

  const shuffled = shuffleArray(allCards);
  const selected = [];
  const pool = [...shuffled];

  while (selected.length < count && pool.length > 0) {
    const prevLettreId = selected.length > 0 ? selected[selected.length - 1].lettre.id : null;
    const candidateIdx = pool.findIndex((card) => card.lettre.id !== prevLettreId);
    const pickIdx = candidateIdx !== -1 ? candidateIdx : 0;
    selected.push(pool.splice(pickIdx, 1)[0]);
  }

  return selected;
}

/**
 * Construit une série ciblée à partir d'une liste précise de cartes (ex: erreurs ou points faibles).
 */
export function buildTargetedSeries(cards, maxCount = null) {
  const shuffled = shuffleArray(cards);
  const ordered = [];
  const pool = [...shuffled];

  while (pool.length > 0 && (!maxCount || ordered.length < maxCount)) {
    const prevLettreId = ordered.length > 0 ? ordered[ordered.length - 1].lettre.id : null;
    const candidateIdx = pool.findIndex((card) => card.lettre.id !== prevLettreId);
    const pickIdx = candidateIdx !== -1 ? candidateIdx : 0;
    ordered.push(pool.splice(pickIdx, 1)[0]);
  }

  return ordered;
}
