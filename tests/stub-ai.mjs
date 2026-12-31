// Stands in for the Gemini API in tests. Never used by the application itself.
import { createServer } from "node:http";

const META = new Set(["Search intent", "Click tip", "Keyword placement", "Visual", "Format", "Intent", "Group", "Difficulty", "Competition", "Style"]);

export const startStub = (port) => new Promise((resolve) => {
  const badOnce = new Set();
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const c of req) raw += c;
    const send = (status, body) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
    const answer = (text) => send(200, { candidates: [{ content: { parts: [{ text }] } }] });
    const key = req.headers["x-goog-api-key"];
    if (!["test-key", "own-key-for-tests-0001"].includes(key)) return send(400, { error: { message: "API key not valid" } });
    const body = JSON.parse(raw);
    const prompt = body.contents.at(-1).parts[0].text;
    if (prompt.includes("WHICHKEY")) return answer(key === "test-key" ? "shared key" : "own key");
    if (prompt.includes("FAIL")) return await new Promise((r) => setTimeout(r, 900)), send(500, { error: { message: "boom" } });
    if (prompt.includes("QUOTA") && !req.url.includes("lite")) return send(429, { error: { message: "quota" } });
    if (prompt.includes("BADJSON") && !badOnce.has(prompt)) { badOnce.add(prompt); return answer("not json"); }
    if (!body.generationConfig.responseMimeType) return answer(`**Reply** ${body.contents.length}\n- first step\n<img src=x onerror=alert(1)>`);
    const task = prompt.match(/Task: (.*)/)[1];
    const names = [...new Set([...task.matchAll(/"([A-Z][^"]+)"/g)].map((m) => m[1]))].filter((n) => !META.has(n));
    const hash = /hashtag/i.test(task) && !/caption/i.test(task);
    const count = names.includes("Titles") ? 10 : /exactly 30/.test(task) ? 6 : names.includes("Description") ? 1 : 5;
    await new Promise((r) => setTimeout(r, 900));
    answer(JSON.stringify({ sections: names.map((title) => ({ title, items: Array.from({ length: count }, (_, i) => ({
      text: title === "Titles" ? `Home workout plan ${i + 1}: easy moves` : hash ? `#${title.replace(/\W/g, "")}${i + 1}` : `${title} sample ${i + 1}`,
      meta: hash ? undefined : { Intent: "How-to", Group: i % 2 ? "Beginners" : "Equipment", Difficulty: "Low", Competition: "Medium", "Search intent": "How-to" } })) })) }));
  });
  server.listen(port, "127.0.0.1", () => resolve(server));
});
