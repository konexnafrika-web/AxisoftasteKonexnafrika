export default function TitleBanner({ title }) {
  return (
    <div
      className="title-banner"
      style={{
        background:
          "linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.55)), radial-gradient(circle at center top, #0b3d0b, #181b31)",
      }}
    >
      <div className="container-k">
        <h1>{title}</h1>
      </div>
    </div>
  );
}
