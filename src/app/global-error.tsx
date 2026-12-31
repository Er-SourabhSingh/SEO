"use client";
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en"><body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", textAlign: "center", colorScheme: "light dark", background: "Canvas", color: "CanvasText", fontFamily: "system-ui" }}>
      <h1>RankBoost AI could not load</h1><p><button onClick={reset}>Try again</button></p>
    </body></html>
  );
}
