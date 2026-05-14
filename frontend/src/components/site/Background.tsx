export function AuroraBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="blob animate-float-slow"
        style={{
          top: "-10%",
          left: "-10%",
          width: 500,
          height: 500,
          background: "var(--lavender)",
        }}
      />
      <div
        className="blob animate-float-slow"
        style={{
          top: "30%",
          right: "-15%",
          width: 600,
          height: 600,
          background: "var(--teal)",
          animationDelay: "2s",
        }}
      />
      <div
        className="blob animate-float-slow"
        style={{
          bottom: "-15%",
          left: "20%",
          width: 550,
          height: 550,
          background: "var(--sky)",
          animationDelay: "4s",
        }}
      />
    </div>
  );
}
