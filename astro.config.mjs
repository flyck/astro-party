import db from "@astrojs/db";
import netlify from "@astrojs/netlify";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  integrations: [db()],
  output: "server",
  adapter: netlify({
    // no edge functions in this app, so skip the local deno emulation in dev
    devFeatures: { edgeFunctions: false },
  }),
  vite: {
    plugins: [tailwindcss()],
  },
});
