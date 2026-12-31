import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
// Only expose local filenames to the dev server. Never import images into the build.
const portraits = new URL('./portraits.local/', import.meta.url)
export default defineConfig(({ command }) => ({
  define: {
    __LOCAL_PORTRAITS__: JSON.stringify(
      command === 'serve' && existsSync(portraits)
        ? readdirSync(portraits).filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
        : [],
    ),
  },
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/src\/rebirth\/(Art|Print)\.tsx$/.test(id)) return 'illustrations'
          if (
            /\/src\/rebirth\/(arc8|mentors8|time8|second8|cards|director|seasons|clubs7|tour|rules7|nba|routes|aftermath|draw|odds)\.ts$/.test(
              id,
            )
          )
            return 'stories'
          if (id.includes('/src/packs/')) return 'rosters'
        },
      },
    },
  },
}))
