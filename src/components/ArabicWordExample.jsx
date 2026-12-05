import { notoArabic } from '@/lib/fonts';

/**
 * Affiche un mot arabe réel en colorant uniquement la lettre ciblée
 * (sans changer de graisse ni de marge afin de préserver les liaisons cursives arabes).
 */
export default function ArabicWordExample({ exemple, compact = false }) {
  if (!exemple) return null;

  const { mot, index, sens } = exemple;
  const before = mot.slice(0, index);
  const target = mot.slice(index, index + 1);
  const after = mot.slice(index + 1);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 bg-[#F2EFE8] border border-[#E6E0D3] rounded-lg px-2.5 py-1">
        <span
          dir="rtl"
          className={`${notoArabic.className} text-xl leading-none font-normal text-[#2A3832]`}
        >
          {before}
          <span className="text-[#B85A46]">{target}</span>
          {after}
        </span>
        <span className="text-xs text-[#6B7A73]">({sens})</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-3 bg-[#F4F1EA] border border-[#E6E0D3] rounded-xl px-4 py-2">
      <span className="text-xs font-medium text-[#6C614D]">Dans un mot</span>
      <span
        dir="rtl"
        className={`${notoArabic.className} text-3xl leading-relaxed font-normal text-[#25332D]`}
      >
        {before}
        <span className="text-[#B85A46]">{target}</span>
        {after}
      </span>
      <span className="text-xs text-[#6B7A73] italic">« {sens} »</span>
    </div>
  );
}
