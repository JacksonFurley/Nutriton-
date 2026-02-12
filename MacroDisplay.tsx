'use client';

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  unit?: string;
  colour: string;
}

export function MacroBar({ label, current, target, unit = 'g', colour }: MacroBarProps) {
  const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const over = current > target;

  return (
    <div className="macro-pill bg-surface-800">
      <div className="text-xs text-surface-400 mb-1">{label}</div>
      <div className="text-lg font-bold text-white font-mono">
        {Math.round(current)}
        <span className="text-xs font-normal text-surface-400">/{target}{unit}</span>
      </div>
      <div className="mt-2 h-1.5 bg-surface-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${over ? 'bg-red-500' : colour}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

interface MacroGridProps {
  calories: { current: number; target: number };
  protein: { current: number; target: number };
  carbs: { current: number; target: number };
  fats: { current: number; target: number };
}

export function MacroGrid({ calories, protein, carbs, fats }: MacroGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <MacroBar label="Calories" current={calories.current} target={calories.target} unit="kcal" colour="bg-brand-500" />
      <MacroBar label="Protein" current={protein.current} target={protein.target} colour="bg-blue-500" />
      <MacroBar label="Carbs" current={carbs.current} target={carbs.target} colour="bg-amber-500" />
      <MacroBar label="Fats" current={fats.current} target={fats.target} colour="bg-rose-500" />
    </div>
  );
}
