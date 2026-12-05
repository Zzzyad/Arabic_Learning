import { useState } from 'react';
import { notoArabic } from '@/lib/fonts';
import { FAMILLES_GRAPHIQUES, SERIES_TAILLES } from '@/lib/alphabetUtils';

export default function AlphabetGrid({
  alphabetData,
  letterStatusMap,
  summary,
  weakCount,
  onSelectLetter,
  onStartSeries,
  onStartWeakSeries,
  onResetProgress,
}) {
  const [selectedSize, setSelectedSize] = useState(20);
  const [gridMode, setGridMode] = useState('alphabet'); // 'alphabet' | 'familles'
  const [confirmReset, setConfirmReset] = useState(false);

  const renderLetterButton = (lettre) => {
    const info = letterStatusMap[lettre.id] || { status: 'new' };

    const statusDot =
      info.status === 'mastered'
        ? { color: 'bg-[#4A7C6F]', title: 'Bien maîtrisée' }
        : info.status === 'weak'
        ? { color: 'bg-[#C86D5B]', title: `${info.weakCount} forme(s) à revoir` }
        : info.status === 'learning'
        ? { color: 'bg-[#C8A87A]', title: 'En cours d\'apprentissage' }
        : null;

    return (
      <button
        key={lettre.id}
        onClick={() => onSelectLetter(lettre)}
        className="group relative flex flex-col items-center justify-center rounded-2xl bg-[#FCFDFB] border border-[#E2E6DC] px-2 py-3.5 shadow-[0_2px_10px_rgba(34,49,43,0.03)] hover:border-[#6A9B8E] hover:bg-[#F8FBF9] hover:shadow-[0_6px_18px_rgba(74,124,111,0.10)] transition-all duration-150 active:scale-[0.97] cursor-pointer"
      >
        {/* Indicateur discret de maîtrise */}
        {statusDot && (
          <span
            title={statusDot.title}
            className={`absolute top-2.5 right-2.5 w-2 h-2 rounded-full ${statusDot.color}`}
          />
        )}

        {/* Repère discret pour les 6 lettres qui ne s'attachent pas à gauche */}
        {lettre.nonLianteGauche && (
          <span
            title="Ne s'attache pas à la lettre suivante (à gauche)"
            className="absolute top-2 left-2 text-[10px] font-semibold text-[#8A7858] bg-[#F3EFE6] border border-[#E6DEC9] px-1.5 py-0.5 rounded-md leading-none"
          >
            ∥
          </span>
        )}

        <span
          className={`${notoArabic.className} text-4xl leading-snug text-[#22312B] group-hover:text-[#2F594E] transition-colors mb-1`}
          dir="rtl"
        >
          {lettre.formes.isolee}
        </span>
        <span className="text-xs font-semibold text-[#3C4B44] leading-tight text-center">
          {lettre.nom}
        </span>
        <span className="text-[11px] text-[#84948C] mt-0.5">« {lettre.prononciation} »</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen py-8 sm:py-12 px-4 flex flex-col items-center">
      <div className="w-full max-w-4xl flex flex-col gap-8">
        {/* EN-TÊTE APAISANT */}
        <header className="text-center flex flex-col items-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-[#3A6559] bg-[#E6F0EC] border border-[#D1E3DC] px-3.5 py-1 rounded-full mb-3">
            Atelier d&apos;écriture arabe
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#22312B] tracking-tight">
            Apprendre à tracer les 28 lettres
          </h1>
          <p className="text-sm sm:text-base text-[#5B6B64] mt-2 max-w-xl leading-relaxed">
            Entraîne-toi au calme sur chaque lettre et ses quatre positions dans le mot, ou teste ta
            mémoire avec une série chronologique.
          </p>

          {/* Résumé discret de progression locale */}
          {summary.totalAttempts > 0 && (
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-[#FCFDFB] border border-[#E2E6DC] rounded-2xl px-4 py-2 text-xs text-[#5B6B64] shadow-[0_2px_10px_rgba(34,49,43,0.03)]">
              <span>
                <strong className="text-[#22312B] font-semibold">{summary.practicedCards}</strong> / 112 formes pratiquées
              </span>
              <span className="text-[#D2D8CC]">•</span>
              <span>
                Réussite globale :{' '}
                <strong className="text-[#376156] font-semibold">{summary.accuracy} %</strong>
              </span>
              <span className="text-[#D2D8CC]">•</span>
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="text-[#84948C] hover:text-[#B85A46] underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Réinitialiser
                </button>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span className="text-[#B85A46] font-medium">Effacer l&apos;historique ?</span>
                  <button
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="font-semibold text-[#B85A46] hover:underline cursor-pointer"
                  >
                    Oui
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="text-[#5B6B64] hover:underline cursor-pointer"
                  >
                    Annuler
                  </button>
                </span>
              )}
            </div>
          )}
        </header>

        {/* SECTION 1 : SÉRIES DE MÉMOIRE (DÉFIS) */}
        <section className="bg-[#FCFDFB] border border-[#E2E6DC] rounded-3xl p-5 sm:p-7 shadow-[0_4px_20px_rgba(34,49,43,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#22312B]">
                Séries de mémoire
              </h2>
              <p className="text-sm text-[#5B6B64] mt-0.5">
                Tirage sans répétition : trace chaque lettre de mémoire, vérifie puis consulte ton
                récapitulatif d&apos;erreurs à la fin.
              </p>
            </div>
          </div>

          {/* Choix de la longueur de série */}
          <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-5">
            {SERIES_TAILLES.map((item) => {
              const isSelected = selectedSize === item.count;
              return (
                <button
                  key={item.count}
                  onClick={() => setSelectedSize(item.count)}
                  className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6F0EC] border-[#4A7C6F] text-[#22312B] shadow-sm'
                      : 'bg-[#F7F8F4] border-[#E5E8DF] text-[#5B6B64] hover:border-[#B6CBC2] hover:bg-[#F1F5F2]'
                  }`}
                >
                  <span className="text-lg sm:text-xl font-bold leading-none">{item.label}</span>
                  <span
                    className={`text-[11px] mt-1 font-medium ${
                      isSelected ? 'text-[#376156]' : 'text-[#84948C]'
                    }`}
                  >
                    {item.sousTitre}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Boutons d'action de série */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onStartSeries(selectedSize)}
              className="flex-1 py-3.5 px-6 rounded-2xl bg-[#4A7C6F] hover:bg-[#3B685C] text-white font-semibold text-sm sm:text-base shadow-sm transition-all active:scale-[0.99] cursor-pointer"
            >
              Démarrer une série de {selectedSize} cartes
            </button>

            <button
              onClick={onStartWeakSeries}
              disabled={weakCount === 0}
              className={`sm:w-auto py-3.5 px-5 rounded-2xl border font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
                weakCount > 0
                  ? 'bg-[#FAF0EC] border-[#E8C5B8] text-[#A84E3B] hover:bg-[#F5E4DD] active:scale-[0.99] cursor-pointer'
                  : 'bg-[#F5F6F1] border-[#E5E8DF] text-[#9AA69F] cursor-not-allowed'
              }`}
              title={
                weakCount > 0
                  ? 'Lancer une série ciblée uniquement sur tes lettres et formes ratées'
                  : 'Fais une première série pour identifier tes points faibles'
              }
            >
              <span>Mes points faibles</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  weakCount > 0
                    ? 'bg-[#C86D5B] text-white'
                    : 'bg-[#E6E9E2] text-[#84948C]'
                }`}
              >
                {weakCount}
              </span>
            </button>
          </div>
        </section>

        {/* SECTION 2 : L'ALPHABET (ENTRAÎNEMENT LETTRE PAR LETTRE) */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#22312B]">
                S&apos;entraîner lettre par lettre
              </h2>
              <p className="text-sm text-[#5B6B64] mt-0.5">
                Clique sur une lettre pour parcourir ses 4 formes dans l&apos;ordre (Isolée → Début →
                Milieu → Fin) ou travailler une forme en boucle.
              </p>
            </div>

            {/* Bascule Ordre alphabétique / Par familles de formes */}
            <div className="inline-flex bg-[#EAECE5] p-1 rounded-xl self-start sm:self-auto shrink-0">
              <button
                onClick={() => setGridMode('alphabet')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  gridMode === 'alphabet'
                    ? 'bg-[#FCFDFB] text-[#2C5449] shadow-xs'
                    : 'text-[#5B6B64] hover:text-[#22312B]'
                }`}
              >
                Ordre alphabétique
              </button>
              <button
                onClick={() => setGridMode('familles')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  gridMode === 'familles'
                    ? 'bg-[#FCFDFB] text-[#2C5449] shadow-xs'
                    : 'text-[#5B6B64] hover:text-[#22312B]'
                }`}
              >
                Par familles de formes
              </button>
            </div>
          </div>

          {/* Légende discrète */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6B7A73] bg-[#F2EFE8]/70 border border-[#E8E3D8] rounded-xl px-3.5 py-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-[10px] font-semibold text-[#8A7858] bg-[#FCFDFB] border border-[#E6DEC9] px-1.5 py-0.5 rounded leading-none">
                ∥
              </span>
              Ne s&apos;attache pas à gauche (6 lettres)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#4A7C6F]" />
              Maîtrisée
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C8A87A]" />
              En cours
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C86D5B]" />
              À revoir
            </span>
          </div>

          {/* VUE GRILLE ALPHABÉTIQUE */}
          {gridMode === 'alphabet' ? (
            <div
              className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-3"
              dir="rtl"
            >
              {alphabetData.map((lettre) => renderLetterButton(lettre))}
            </div>
          ) : (
            /* VUE PAR FAMILLES DE FORMES */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAMILLES_GRAPHIQUES.map((famille) => {
                const lettresFamille = alphabetData.filter(
                  (l) => l.famille === famille.id
                );
                return (
                  <div
                    key={famille.id}
                    className={`bg-[#FCFDFB] border border-[#E2E6DC] rounded-2xl p-4 shadow-[0_2px_10px_rgba(34,49,43,0.03)] ${
                      famille.id === 'uniques' ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="mb-3">
                      <h3 className="text-sm font-bold text-[#22312B]">{famille.nom}</h3>
                      <p className="text-xs text-[#6B7A73] mt-0.5">{famille.indice}</p>
                    </div>
                    <div
                      dir="rtl"
                      className={`grid gap-2.5 ${
                        famille.id === 'uniques'
                          ? 'grid-cols-4 sm:grid-cols-4 md:grid-cols-8'
                          : lettresFamille.length === 3
                          ? 'grid-cols-3'
                          : 'grid-cols-2'
                      }`}
                    >
                      {lettresFamille.map((lettre) => renderLetterButton(lettre))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
