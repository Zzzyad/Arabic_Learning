import { useState, useRef } from 'react';
import LetterCanvas from '@/components/LetterCanvas';
import PositionBadge from '@/components/PositionBadge';
import ArabicWordExample from '@/components/ArabicWordExample';
import { FORMES_META, getFormeDescription } from '@/lib/alphabetUtils';

export default function QuizSessionView({
  cards,
  sessionTitle,
  onRecordAnswer,
  onFinish,
  onQuit,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revelerSolution, setRevelerSolution] = useState(false);
  const [results, setResults] = useState([]);
  const drawingBoardRef = useRef(null);

  const currentCard = cards[currentIndex];
  if (!currentCard) return null;

  const { lettre, forme } = currentCard;
  const meta = FORMES_META[forme];
  const exemple = lettre.exemples?.[forme];
  const total = cards.length;
  const progressPercent = Math.round(((currentIndex + (revelerSolution ? 0.5 : 0)) / total) * 100);

  const okCount = results.filter((r) => r.isSuccess).length;
  const failCount = results.length - okCount;

  const handleEffacer = () => {
    if (drawingBoardRef.current) {
      drawingBoardRef.current.clearCanvas();
    }
  };

  const handleEvaluate = (isSuccess) => {
    onRecordAnswer(lettre.id, forme, isSuccess);
    const updatedResults = [...results, { ...currentCard, isSuccess }];

    if (currentIndex + 1 >= total) {
      onFinish(updatedResults);
    } else {
      setResults(updatedResults);
      setCurrentIndex((idx) => idx + 1);
      setRevelerSolution(false);
    }
  };

  return (
    <div className="min-h-screen py-6 sm:py-8 px-4 flex flex-col items-center">
      <div className="w-full max-w-xl flex flex-col gap-5">
        {/* BARRE SUPÉRIEURE */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onQuit}
            className="text-sm font-semibold text-[#5B6B64] hover:text-[#22312B] flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-[#EAECE5] transition-colors cursor-pointer"
          >
            <span>←</span>
            <span>Quitter</span>
          </button>

          <span className="text-xs font-semibold text-[#2C5449] bg-[#E6F0EC] border border-[#D1E3DC] px-3 py-1 rounded-full">
            {sessionTitle}
          </span>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-[#376156]">✓ {okCount}</span>
            <span className="text-[#D2D8CC]">/</span>
            <span className="text-[#B85A46]">✗ {failCount}</span>
          </div>
        </div>

        {/* BARRE DE PROGRESSION */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-[#5B6B64] font-medium">
            <span>
              Carte <strong className="text-[#22312B]">{currentIndex + 1}</strong> sur {total}
            </span>
            <span>{Math.round((currentIndex / total) * 100)} % terminé</span>
          </div>
          <div className="w-full h-2 bg-[#E5E8E0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4A7C6F] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            />
          </div>
        </div>

        {/* CONSIGNE DE MÉMOIRE (SANS SPOILER) */}
        <div className="bg-[#FCFDFB] border border-[#E2E6DC] rounded-2xl px-5 py-4 shadow-[0_2px_10px_rgba(34,49,43,0.03)] flex flex-col items-center text-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#84948C]">
            Trace de mémoire
          </span>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <h2 className="text-2xl font-bold text-[#22312B]">{lettre.nom}</h2>
            <span className="text-sm text-[#7B8B83]">« {lettre.prononciation} »</span>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#E6F0EC] text-[#2C5449] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold">
            <span>{meta.labelComplet}</span>
            <PositionBadge
              forme={forme}
              nonLianteGauche={revelerSolution ? lettre.nonLianteGauche : false}
              active
            />
          </div>
        </div>

        {/* ZONE DE DESSIN (DrawingBoard + Grille STRICTEMENT PRÉSERVÉS) */}
        <LetterCanvas
          drawingBoardRef={drawingBoardRef}
          boardKey={`quiz-${currentIndex}-${lettre.id}-${forme}`}
          lettreActuelle={lettre}
          formeActuelle={forme}
          mode="test"
          revelerSolution={revelerSolution}
        />

        {/* INDICES RÉVÉLÉS UNIQUEMENT APRÈS LA CORRECTION */}
        {revelerSolution && (
          <div className="bg-[#FCFDFB] border border-[#DCE5DF] rounded-2xl p-4 flex flex-col items-center text-center gap-2.5 shadow-[0_2px_10px_rgba(34,49,43,0.03)]">
            <ArabicWordExample exemple={exemple} />
            <p className="text-xs text-[#5B6B64] max-w-md leading-relaxed">
              {getFormeDescription(lettre, forme)}
            </p>
            {lettre.nonLianteGauche && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7B6948] bg-[#F5F1E7] border border-[#E6DEC9] px-2.5 py-0.5 rounded-full">
                <span>∥</span>
                <span>Ne s&apos;attache pas à gauche</span>
              </span>
            )}
          </div>
        )}

        {/* ACTIONS : ÉTAPE 1 (TRACÉ) OU ÉTAPE 2 (AUTO-ÉVALUATION) */}
        {!revelerSolution ? (
          <div className="flex gap-3 w-full max-w-lg mx-auto">
            <button
              onClick={handleEffacer}
              className="flex-1 py-3.5 px-4 rounded-xl bg-[#FAF0EC] text-[#A84E3B] border border-[#E8C5B8] font-semibold text-sm sm:text-base hover:bg-[#F5E4DD] transition-colors active:scale-[0.98] cursor-pointer"
            >
              Effacer
            </button>

            <button
              onClick={() => setRevelerSolution(true)}
              className="flex-[1.5] py-3.5 px-5 rounded-xl bg-[#4A7C6F] text-white font-semibold text-sm sm:text-base shadow-xs hover:bg-[#3B685C] transition-colors active:scale-[0.98] cursor-pointer"
            >
              Voir la correction
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 w-full max-w-lg mx-auto">
            <p className="text-center text-xs font-medium text-[#5B6B64]">
              Compare ton tracé avec le modèle vert, puis note ton résultat :
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleEvaluate(false)}
                className="flex-1 py-3.5 px-4 rounded-xl bg-[#FAF0EC] text-[#A84E3B] border border-[#E5BFB1] font-bold text-sm sm:text-base hover:bg-[#F4DFD7] transition-colors active:scale-[0.98] cursor-pointer"
              >
                ✗ À revoir
              </button>

              <button
                onClick={() => handleEvaluate(true)}
                className="flex-1 py-3.5 px-4 rounded-xl bg-[#4A7C6F] text-white font-bold text-sm sm:text-base shadow-xs hover:bg-[#3B685C] transition-colors active:scale-[0.98] cursor-pointer"
              >
                ✓ J&apos;ai réussi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
