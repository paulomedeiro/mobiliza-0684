const COLORS = [
  "#EF4444", // red
  "#F97316", // orange
  "#EAB308", // yellow
  "#22C55E", // green
  "#16A34A", // dark green
  "#14B8A6", // teal
  "#06B6D4", // cyan
  "#3B82F6", // blue
  "#6366F1", // indigo
  "#8B5CF6", // violet
  "#A855F7", // purple
  "#EC4899", // pink
  "#F43F5E", // rose
  "#6B7280", // gray
  "#374151", // dark gray
  "#78350F", // brown
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className="w-8 h-8 rounded-full transition-transform hover:scale-110 focus:outline-none"
          style={{
            background: color,
            boxShadow: value === color ? `0 0 0 3px #fff, 0 0 0 5px ${color}` : "none",
            transform: value === color ? "scale(1.15)" : undefined,
          }}
          title={color}
        />
      ))}
    </div>
  );
}
