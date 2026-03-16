export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -300, left: -300, width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(#7c6efa0a, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -300, right: -300, width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(#0eebd006, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 440, padding: "0 20px" }}>
        {children}
      </div>
    </div>
  );
}
