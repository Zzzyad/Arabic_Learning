/**
 * Repère visuel de la position dans un mot arabe (lecture de droite à gauche).
 * - Droite = liaison avec la lettre précédente
 * - Gauche = liaison avec la lettre suivante
 */
export default function PositionBadge({ forme, nonLianteGauche = false, active = false }) {
  const linkRight = forme === 'mediane' || forme === 'finale';
  const wantsLinkLeft = forme === 'initiale' || forme === 'mediane';
  const linkLeft = wantsLinkLeft && !nonLianteGauche;
  const blockedLeft = wantsLinkLeft && nonLianteGauche;

  const lineColor = active ? 'bg-[#376156]' : 'bg-[#8FA69C]';
  const dotColor = active ? 'bg-[#2C5449]' : 'bg-[#4A7C6F]';

  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className="inline-flex items-center justify-center gap-0.5 h-3.5"
      title={
        blockedLeft
          ? "Ne s'attache pas à la lettre suivante (à gauche)"
          : undefined
      }
    >
      {/* Côté gauche = liaison vers la lettre suivante */}
      {linkLeft ? (
        <span className={`w-3 h-[2px] rounded-full ${lineColor}`} />
      ) : blockedLeft ? (
        <span className="w-3 border-t-[2px] border-dashed border-[#C8A87A]" />
      ) : (
        <span className="w-1.5" />
      )}

      {/* Point représentant la lettre */}
      <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />

      {/* Côté droit = liaison venant de la lettre précédente */}
      {linkRight ? (
        <span className={`w-3 h-[2px] rounded-full ${lineColor}`} />
      ) : (
        <span className="w-1.5" />
      )}
    </span>
  );
}
