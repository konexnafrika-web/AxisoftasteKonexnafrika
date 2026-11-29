export default function Logo({ variant = "dark", height = 60, className = "" }) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", ...(variant === "white" ? { background: "#fff", borderRadius: 6, padding: 4 } : {}) }}>
      <img src="/images/wordpress/logo.png" alt="Konexn Afrika" width={Math.round(height * 1.2)} height={height} style={{ objectFit: "contain", display: "block" }} />
    </span>
  );
}
