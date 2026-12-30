import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "public/sw.js", "supabase/.temp/**"] },
  ...nextVitals,
  ...nextTs,
  {
    // R-ARCH-1: views go through a ViewModel, never straight to data or the network.
    files: ["src/components/**/*.tsx", "src/app/**/*.tsx"],
    rules: {
      "no-restricted-imports": ["error", { paths: [
        { name: "@/lib/api", message: "Call the API from a ViewModel in src/viewmodels." },
        { name: "@/lib/data/store", importNames: ["SupabaseStore", "BrowserStore"], message: "Use a ViewModel in src/viewmodels." },
      ] }],
      "no-restricted-globals": ["error", { name: "fetch", message: "Call the API from a ViewModel in src/viewmodels." }],
    },
  },
];
export default config;
