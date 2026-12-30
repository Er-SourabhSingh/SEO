const STOP = new Set(
  ("a an the and or but of to in on at for with from by is are was were be this that it its as your you my our we i me how what why when who which do does did can will just " +
    "not no so if than then too very more most all any about into over out up down new ka ki ke hai ho se me mein ko aur ye yeh wo woh kya kaise का की के है हैं से में को और यह वह क्या कैसे पर").split(" "),
);

/** Unicode-aware words, so Hindi (with combining vowel signs) works like English. */
export const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
export const keyWords = (text: string) => words(text).filter((w) => !STOP.has(w) && w.length > 1);

export const containsPhrase = (text: string, phrase: string) => {
  const p = words(phrase).join(" ");
  return p.length > 0 && ` ${words(text).join(" ")} `.includes(` ${p} `);
};

/** Share of the keyword's meaningful words that appear in the text, 0 to 1. */
export const keywordCoverage = (text: string, keyword: string) => {
  const wanted = keyWords(keyword);
  if (!wanted.length) return 0;
  const have = new Set(words(text));
  return wanted.filter((w) => have.has(w)).length / wanted.length;
};

export const countPhrase = (text: string, phrase: string) => {
  const p = words(phrase).join(" ");
  if (!p) return 0;
  return ` ${words(text).join("  ")} `.split(` ${words(phrase).join("  ")} `).length - 1;
};

export const splitTags = (input: string) => {
  const parts = input.includes(",") || input.includes("\n") ? input.split(/[,\n]+/).flatMap((p) => (p.includes("#") ? p.split(/(?=#)/) : [p])) : input.includes("#") ? input.split(/(?=#)|\s+/) : [input];
  return parts.map((p) => p.trim()).filter((p) => p && p !== "#");
};

export const toHashtag = (text: string) => {
  const clean = text.replace(/^#+/, "").replace(/[^\p{L}\p{M}\p{N}_]+/gu, "");
  return clean ? `#${clean}` : "";
};

export function topTerms(texts: string[], limit = 12) {
  const docs = new Map<string, number>();
  for (const text of texts) {
    const tokens = keyWords(text).filter((w) => !/^\d+$/.test(w));
    const seen = new Set(tokens);
    for (let i = 0; i < tokens.length - 1; i++) seen.add(`${tokens[i]} ${tokens[i + 1]}`);
    for (const t of seen) docs.set(t, (docs.get(t) ?? 0) + 1);
  }
  return [...docs.entries()]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([term, count]) => ({ term, count }));
}
