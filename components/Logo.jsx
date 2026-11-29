export default function Logo({ variant = "dark", height = 60, className = "" }) {
  const color = variant === "white" ? "#fff" : "#009d00";
  const text = variant === "white" ? "#fff" : "#181b31";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label="Konexn Afrika">
      <svg width={height * 0.9} height={height} viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="28" fill={color} />
        <path d="M20 38c0-8 5-14 13-14 6 0 9 4 9 8 0 4-3 7-7 7h-4" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="41" cy="22" r="3" fill="#eae100" />
      </svg>
      <span className="leading-none">
        <span className="block font-extrabold" style={{ color: text, fontSize: height * 0.42, letterSpacing: "-.5px" }}>Konexn</span>
        <span className="block font-bold" style={{ color: color, fontSize: height * 0.34 }}>AFRIKA</span>
      </span>
    </span>
  );
}
