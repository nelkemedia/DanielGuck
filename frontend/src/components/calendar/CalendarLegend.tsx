import { CARE_COLORS, CARE_LABELS, ALL_CARE_TYPES } from '@/lib/constants';

interface Props {
  activeTypes: Set<string>;
  onToggle: (type: string) => void;
}

export function CalendarLegend({ activeTypes, onToggle }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {ALL_CARE_TYPES.map((type) => {
        const active = activeTypes.has(type);
        return (
          <button
            key={type}
            onClick={() => onToggle(type)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-opacity ${active ? 'opacity-100' : 'opacity-40'}`}
            style={{ borderColor: CARE_COLORS[type], color: CARE_COLORS[type], backgroundColor: CARE_COLORS[type] + '15' }}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CARE_COLORS[type] }} />
            {CARE_LABELS[type]}
          </button>
        );
      })}
    </div>
  );
}
