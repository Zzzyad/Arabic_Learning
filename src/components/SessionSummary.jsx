import { notoArabic } from '@/lib/fonts';
import PositionBadge from '@/components/PositionBadge';
import ArabicWordExample from '@/components/ArabicWordExample';
import { FORMES_META } from '@/lib/alphabetUtils';

export default function SessionSummary({
  results,
  sessionTitle,
  onRetryErrors,
  onNewSameSeries,
  onPracticeCard,
  onBackHome,
}) {
  const total = results.length;
  const successes = results.filter((r) => r.isSuccess);
  const errors = results.filter((r) => !r.isSuccess);
  const percent = total > 0 ? Math.round((successes.length / total) * 100) : 0;

  let titre = 'Beau travail !';
  let message =
    'Chaque erreur repérée est une étape vers la mémorisation. Prends le temps de revoir celles ci-dessous.';

  if (percent === 100) {
    titre = 'Sans faute !';
    message =
      'Tu as réussi toutes les lettres et positions de cette série. Ton geste devient vraiment sûr.';
  } else if (percent >= 80) {
    titre = 'Très solide !';
    message =
      'La grande majorité est acquise. Une petite révision ciblée sur tes quelques erreurs suffira à les ancrer.';
  } else if (percent < 50) {
    titre = 'Bon échauffement !';
    message =
      'Ces formes demandent encore un peu de pratique guidée : entraîne-toi avec le modèle sur les cartes ci-dessous.';
  }

  return (
    <div className="min-h-screen py-8 sm:py-12 px-4 flex flex-col items-center">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        {/* CARTE SCORE PRINCIPAL */}
        <section className="bg-[#FCFDFB] border border-[#E2E6DC] rounded-3xl p-6 sm:p-8 text-center shadow-[0_4px_20px_rgba(34,49,43,0.04)] flex flex-col items-center">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#3A6559] bg-[#E6F0EC] border border-[#D1E3DC] px-3 py-1 rounded-full mb-3">
            Bilan · {sessionTitle}
          </span>

          <div className="text-5xl sm:text-6xl font-bold text-[#22312B] tracking-tight">
            {successes.length}
            <span className="text-2xl sm:text-3xl font-semibold text-[#84948C]"> / {total}</span>
          </div>

          <div className="mt-2 text-sm font-semibold text-[#376156]">{percent} % de réussite</div>

          <h1 className="text-xl sm:text-2xl font-bold text-[#22312B] mt-4">{titre}</h1>
          <p className="text-sm text-[#5B6B64] mt-1.5 max-w-md leading-relaxed">{message}</p>

          {/* Pastilles de synthèse */}
          <div className="flex items-center justify-center gap-3 mt-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#E6F0EC] text-[#2C5449] px-3.5 py-1.5 rounded-full">
              ✓ {successes.length} réussie{successes.length > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#FAF0EC] text-[#A84E3B] px-3.5 py-1.5 rounded-full">
              ✗ {errors.length} à revoir
            </span>
          </div>

          {/* Actions rapides */}
          <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
            {errors.length > 0 && (
              <button
                onClick={() => onRetryErrors(errors)}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-[#4A7C6F] hover:bg-[#3B685C] text-white font-semibold text-sm sm:text-base shadow-xs transition-all active:scale-[0.99] cursor-pointer"
              >
                Réviser mes {errors.length} erreur{errors.length > 1 ? 's' : ''} en série
              </button>
            )}

            <button
              onClick={onNewSameSeries}
              className={`flex-1 py-3.5 px-5 rounded-2xl font-semibold text-sm sm:text-base transition-all active:scale-[0.99] cursor-pointer ${
                errors.length === 0
                  ? 'bg-[#4A7C6F] hover:bg-[#3B685C] text-white shadow-xs'
                  : 'bg-[#EFF2EC] hover:bg-[#E3E8DE] text-[#22312B] border border-[#DCE1D7]'
              }`}
            >
              Relancer une nouvelle série
            </button>
          </div>

          <button
            onClick={onBackHome}
            className="mt-4 text-sm font-semibold text-[#5B6B64] hover:text-[#22312B] transition-colors cursor-pointer"
          >
            ← Retour à l&apos;alphabet
          </button>
        </section>

        {/* RÉCAPITULATIF DÉTAILLÉ DES ERREURS */}
        {errors.length > 0 && (
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#22312B]">
                Points à retravailler ({errors.length})
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6B64] mt-0.5">
                Ces cartes ont aussi été enregistrées dans tes « Points faibles ». Clique sur une
                carte pour t&apos;entraîner dessus avec le modèle.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {errors.map((item, idx) => {
                const meta = FORMES_META[item.forme];
                const exemple = item.lettre.exemples?.[item.forme];
                return (
                  <div
                    key={`${item.key}-${idx}`}
                    className="bg-[#FCFDFB] border border-[#E9D8D1] rounded-2xl p-4 shadow-[0_2px_10px_rgba(34,49,43,0.03)] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base font-bold text-[#22312B]">
                            {item.lettre.nom}
                          </span>
                          <span className="text-xs text-[#84948C]">
                            « {item.lettre.prononciation} »
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A84E3B] bg-[#FAF0EC] px-2.5 py-0.5 rounded-full w-fit">
                          <span>{meta.labelComplet}</span>
                          <PositionBadge
                            forme={item.forme}
                            nonLianteGauche={item.lettre.nonLianteGauche}
                          />
                        </div>

                        {item.lettre.nonLianteGauche && (
                          <span className="text-[11px] text-[#7B6948]">
                            ∥ Ne s&apos;attache pas à gauche
                          </span>
                        )}
                      </div>

                      {/* Rendu exact de la forme attendue */}
                      <div className="w-16 h-16 rounded-xl bg-[#F5F6F1] border border-[#E2E6DC] flex items-center justify-center shrink-0">
                        <span
                          dir="rtl"
                          className={`${notoArabic.className} text-4xl text-[#22312B] leading-none`}
                        >
                          {item.lettre.formes[item.forme]}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1EFEA]">
                      <ArabicWordExample exemple={exemple} compact />
                      <button
                        onClick={() => onPracticeCard(item.lettre, item.forme)}
                        className="text-xs font-semibold text-[#2C5449] hover:text-[#1D3B33] bg-[#E6F0EC] hover:bg-[#D7E8E1] px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer"
                      >
                        Travailler →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
