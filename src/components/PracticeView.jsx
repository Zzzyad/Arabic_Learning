import { useState, useRef } from 'react';
import LetterCanvas from '@/components/LetterCanvas';
import PositionBadge from '@/components/PositionBadge';
import ArabicWordExample from '@/components/ArabicWordExample';
import {
  FORMES_ORDRE,
  FORMES_META,
  getNextForme,
  getFormeDescription,
} from '@/lib/alphabetUtils';

export default function PracticeView({
  alphabetData,
  lettre,
  initialForme = 'isolee',
  initialMode = 'calque',
  initialBoucle = false,
  onChangeLetter,
  onBack,
}) {
  const [formeActuelle, setFormeActuelle] = useState(initialForme);
  const [mode, setMode] = useState(initialMode); // 'calque' (avec modèle) | 'test' (de mémoire)
  const [revelerSolution, setRevelerSolution] = useState(false);
  const [bouclerForme, setBouclerForme] = useState(initialBoucle);
  const [repetitions, setRepetitions] = useState(0);

  const drawingBoardRef = useRef(null);

  const currentIndex = alphabetData.findIndex((item) => item.id === lettre.id);
  const prevLetter =
    currentIndex > 0 ? alphabetData[currentIndex - 1] : alphabetData[alphabetData.length - 1];
  const nextLetter =
    currentIndex < alphabetData.length - 1 ? alphabetData[currentIndex + 1] : alphabetData[0];

  const handleSelectForme = (nouvelleForme) => {
    setFormeActuelle(nouvelleForme);
    setRevelerSolution(false);
    setRepetitions(0);
  };

  const handleChangeMode = (nouveauMode) => {
    setMode(nouveauMode);
    setRevelerSolution(false);
  };

  const handleEffacer = () => {
    if (drawingBoardRef.current) {
      drawingBoardRef.current.clearCanvas();
    }
  };

  const handleSuivant = () => {
    if (bouclerForme) {
      // Reste sur la même forme et remet l'ardoise à zéro
      setRevelerSolution(false);
      setRepetitions((r) => r + 1);
      handleEffacer();
    } else {
      setFormeActuelle((prev) => getNextForme(prev));
      setRevelerSolution(false);
      setRepetitions(0);
    }
  };

  const handleSwitchLetter = (targetLetter) => {
    setFormeActuelle('isolee');
    setRevelerSolution(false);
    setRepetitions(0);
    onChangeLetter(targetLetter);
  };

  const meta = FORMES_META[formeActuelle];
  const exemple = lettre.exemples?.[formeActuelle];
  const showExemple = mode === 'calque' || revelerSolution;

  return (
    <div className="min-h-screen py-6 sm:py-8 px-4 flex flex-col items-center">
      <div className="w-full max-w-xl flex flex-col gap-5">
        {/* BARRE SUPÉRIEURE */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onBack}
            className="text-sm font-semibold text-[#5B6B64] hover:text-[#22312B] flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-[#EAECE5] transition-colors cursor-pointer"
          >
            <span>←</span>
            <span>Alphabet</span>
          </button>

          {/* Navigation rapide entre lettres */}
          <div className="flex items-center gap-1 bg-[#FCFDFB] border border-[#E2E6DC] rounded-xl p-1 shadow-[0_1px_6px_rgba(34,49,43,0.03)]">
            <button
              onClick={() => handleSwitchLetter(prevLetter)}
              title={`Lettre précédente : ${prevLetter.nom}`}
              className="px-2.5 py-1 text-xs font-semibold text-[#5B6B64] hover:text-[#22312B] hover:bg-[#EFF2EC] rounded-lg transition-colors cursor-pointer"
            >
              ‹ {prevLetter.nom}
            </button>
            <span className="text-xs font-bold text-[#2C5449] bg-[#E6F0EC] px-2.5 py-1 rounded-lg">
              {lettre.nom}
            </span>
            <button
              onClick={() => handleSwitchLetter(nextLetter)}
              title={`Lettre suivante : ${nextLetter.nom}`}
              className="px-2.5 py-1 text-xs font-semibold text-[#5B6B64] hover:text-[#22312B] hover:bg-[#EFF2EC] rounded-lg transition-colors cursor-pointer"
            >
              {nextLetter.nom} ›
            </button>
          </div>
        </div>

        {/* SÉLECTEUR DE MODE AUX TEXTES CLAIRS */}
        <div className="grid grid-cols-2 gap-2 bg-[#EAECE5] p-1.5 rounded-2xl">
          <button
            onClick={() => handleChangeMode('calque')}
            className={`py-2.5 px-3 rounded-xl text-left transition-all cursor-pointer ${
              mode === 'calque'
                ? 'bg-[#FCFDFB] text-[#22312B] shadow-xs'
                : 'text-[#5B6B64] hover:text-[#22312B]'
            }`}
          >
            <div className="text-sm font-bold flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  mode === 'calque' ? 'bg-[#4A7C6F]' : 'bg-[#B7C2BC]'
                }`}
              />
              Avec modèle
            </div>
            <div className="text-[11px] text-[#6B7A73] mt-0.5 pl-3.5">
              Repasse en transparence
            </div>
          </button>

          <button
            onClick={() => handleChangeMode('test')}
            className={`py-2.5 px-3 rounded-xl text-left transition-all cursor-pointer ${
              mode === 'test'
                ? 'bg-[#FCFDFB] text-[#22312B] shadow-xs'
                : 'text-[#5B6B64] hover:text-[#22312B]'
            }`}
          >
            <div className="text-sm font-bold flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  mode === 'test' ? 'bg-[#4A7C6F]' : 'bg-[#B7C2BC]'
                }`}
              />
              De mémoire
            </div>
            <div className="text-[11px] text-[#6B7A73] mt-0.5 pl-3.5">
              Trace seul, puis vérifie
            </div>
          </button>
        </div>

        {/* SÉLECTEUR DIRECT DES 4 FORMES + MODE BOUCLE */}
        <div className="bg-[#FCFDFB] border border-[#E2E6DC] rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(34,49,43,0.03)] flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-2">
            {FORMES_ORDRE.map((f, idx) => {
              const isSelected = formeActuelle === f;
              return (
                <button
                  key={f}
                  onClick={() => handleSelectForme(f)}
                  className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6F0EC] border-[#4A7C6F] text-[#22312B]'
                      : 'bg-[#F7F8F4] border-[#E6E9E1] text-[#5B6B64] hover:border-[#BDCEC7]'
                  }`}
                >
                  <span className="text-[11px] font-semibold">
                    {idx + 1}. {FORMES_META[f].labelCourt}
                  </span>
                  <PositionBadge
                    forme={f}
                    nonLianteGauche={lettre.nonLianteGauche}
                    active={isSelected}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EFF1EB]">
            <button
              onClick={() => {
                setBouclerForme((v) => !v);
                setRepetitions(0);
              }}
              className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                bouclerForme
                  ? 'bg-[#E6F0EC] border-[#4A7C6F] text-[#2C5449]'
                  : 'bg-[#F7F8F4] border-[#E2E6DC] text-[#5B6B64] hover:text-[#22312B]'
              }`}
            >
              <span aria-hidden="true">↻</span>
              <span>
                {bouclerForme
                  ? `Boucle active sur « ${meta.labelCourt} »`
                  : 'Travailler cette forme en boucle'}
              </span>
            </button>

            <span className="text-[11px] text-[#84948C]">
              {bouclerForme
                ? repetitions > 0
                  ? `${repetitions} répétition${repetitions > 1 ? 's' : ''}`
                  : 'Reste sur cette forme'
                : 'Ordre classique en boucle'}
            </span>
          </div>
        </div>

        {/* CONSIGNE + INDICES PÉDAGOGIQUES */}
        <div className="bg-[#FCFDFB] border border-[#E2E6DC] rounded-2xl px-5 py-4 shadow-[0_2px_10px_rgba(34,49,43,0.03)] flex flex-col items-center text-center gap-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h2 className="text-xl font-bold text-[#22312B]">
              {lettre.nom}
            </h2>
            <span className="text-sm text-[#7B8B83]">« {lettre.prononciation} »</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5449] bg-[#E6F0EC] px-2.5 py-1 rounded-full">
              {meta.labelComplet}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#5B6B64] max-w-md leading-relaxed">
            {getFormeDescription(lettre, formeActuelle)}
          </p>

          {lettre.nonLianteGauche && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7B6948] bg-[#F5F1E7] border border-[#E6DEC9] px-3 py-1 rounded-full">
              <span>∥</span>
              <span>Lettre qui ne s&apos;attache jamais à gauche</span>
            </div>
          )}

          {/* Mot d'exemple réel (sans spoiler en mode De mémoire) */}
          <div className="pt-1">
            {showExemple ? (
              <ArabicWordExample exemple={exemple} />
            ) : (
              <span className="text-xs text-[#84948C] italic">
                Le mot d&apos;exemple s&apos;affichera après la vérification
              </span>
            )}
          </div>
        </div>

        {/* ZONE DE DESSIN (DrawingBoard + Grille STRICTEMENT PRÉSERVÉS) */}
        <LetterCanvas
          drawingBoardRef={drawingBoardRef}
          boardKey={`${lettre.id}-${formeActuelle}-${mode}-${repetitions}`}
          lettreActuelle={lettre}
          formeActuelle={formeActuelle}
          mode={mode}
          revelerSolution={revelerSolution}
        />

        {/* BARRE D'ACTIONS */}
        <div className="flex gap-3 w-full max-w-lg mx-auto">
          <button
            onClick={handleEffacer}
            className="flex-1 py-3 px-4 rounded-xl bg-[#FAF0EC] text-[#A84E3B] border border-[#E8C5B8] font-semibold text-sm sm:text-base hover:bg-[#F5E4DD] transition-colors active:scale-[0.98] cursor-pointer"
          >
            Effacer
          </button>

          {mode === 'test' && !revelerSolution && (
            <button
              onClick={() => setRevelerSolution(true)}
              className="flex-1 py-3 px-4 rounded-xl bg-[#4A7C6F] text-white font-semibold text-sm sm:text-base shadow-xs hover:bg-[#3B685C] transition-colors active:scale-[0.98] cursor-pointer"
            >
              Voir la correction
            </button>
          )}

          <button
            onClick={handleSuivant}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm sm:text-base transition-colors active:scale-[0.98] cursor-pointer ${
              mode === 'test' && !revelerSolution
                ? 'bg-[#E5E8E0] text-[#5B6B64] hover:bg-[#D9DDD3]'
                : 'bg-[#2C5449] text-white shadow-xs hover:bg-[#224239]'
            }`}
          >
            {bouclerForme ? 'Recommencer' : 'Forme suivante →'}
          </button>
        </div>
      </div>
    </div>
  );
}
