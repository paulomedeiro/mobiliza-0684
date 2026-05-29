interface TagBadgeProps {
  nome: string;
  cor: string;
  onRemove?: () => void;
  size?: "sm" | "md";
}

function hexToRgba(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function TagBadge({ nome, cor, onRemove, size = "md" }: TagBadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1 font-medium rounded-full"
      style={{
        background: hexToRgba(cor, 0.15),
        color: cor,
        fontSize: size === "sm" ? "11px" : "12px",
        padding: size === "sm" ? "2px 8px" : "3px 10px",
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: cor }}
      />
      {nome}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 hover:opacity-70 leading-none"
          style={{ color: cor }}
        >
          ×
        </button>
      )}
    </span>
  );
}
