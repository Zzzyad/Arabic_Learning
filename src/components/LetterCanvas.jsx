import DrawingBoard from '@/components/DrawingBoard';
import { notoArabic } from '@/lib/fonts';

/**
 * Wrapper qui conserve strictement à l'identique le DrawingBoard
 * et le calage exact de la grille du cahier et de la lettre Noto Naskh Arabic.
 */
export default function LetterCanvas({
  drawingBoardRef,
  boardKey,
  lettreActuelle,
  formeActuelle,
  mode,
  revelerSolution,
}) {
  return (
    <div className="w-full max-w-lg mx-auto">
      <DrawingBoard ref={drawingBoardRef} key={boardKey}>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
          <div className="relative w-full flex justify-center items-center h-[180px]">
            {/* 1. LA GRILLE DU CAHIER */}
            <div className="absolute inset-0 w-full z-10 opacity-60">
              <div className="absolute top-[20%] w-full border-t border-dashed border-gray-400"></div>

              {/* LA LIGNE ROUGE : Avec Noto Naskh, la ligne de base est parfaitement calée autour de 67% */}
              <div className="absolute top-[67%] w-full border-t-[2px] border-red-400 shadow-sm"></div>

              <div className="absolute top-[95%] w-full border-t border-dashed border-gray-400"></div>
            </div>

            {/* 2. LA LETTRE */}
            {lettreActuelle && (
              <span
                className={`${notoArabic.className} relative z-20 ${
                  mode === 'calque'
                    ? 'opacity-25'
                    : revelerSolution
                    ? 'opacity-65'
                    : 'opacity-0'
                } ${
                  revelerSolution && mode === 'test'
                    ? 'text-green-500 font-bold'
                    : 'text-[#1f2937]'
                }`}
                style={{
                  fontSize: '180px',
                  lineHeight: '180px',
                  display: 'inline-block',
                }}
                dir="rtl"
              >
                {lettreActuelle.formes[formeActuelle]}
              </span>
            )}
          </div>
        </div>
      </DrawingBoard>
    </div>
  );
}
