import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { exec } from 'child_process'
import fs from 'fs'
import path from 'path'

function surfmapApiPlugin() {
  // Simple mutex to prevent concurrent scrapes
  let scraping = false

  return {
    name: 'surfmap-api',
    configureServer(server: any) {
      // GET /api/forecast — reads and returns src/data/forecast.json
      server.middlewares.use('/api/forecast', (_req: any, res: any) => {
        const forecastPath = path.resolve('src/data/forecast.json')
        try {
          const data = fs.readFileSync(forecastPath, 'utf-8')
          res.setHeader('Content-Type', 'application/json')
          res.end(data)
        } catch {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'No forecast data' }))
        }
      })

      // POST /api/scrape/:spotId — runs the scraper and returns the new forecast
      server.middlewares.use('/api/scrape', (req: any, res: any) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }

        // Check mutex
        if (scraping) {
          res.statusCode = 409
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Scrape already in progress' }))
          return
        }

        // Extract spotId from URL: /api/scrape/el-emir → 'el-emir'
        const spotId = (req.url as string)?.replace(/^\//, '') || 'praia-do-rosa'
        console.log(`[SURFmap API] Scraping spot: ${spotId}`)

        scraping = true
        exec(
          `npx tsx scripts/scrape-windguru.ts ${spotId}`,
          { cwd: path.resolve('.') },
          (error, stdout, stderr) => {
            scraping = false
            if (error) {
              console.error('[SURFmap API] Scrape error:', stderr)
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: stderr || error.message }))
              return
            }
            console.log('[SURFmap API] Scrape complete:', stdout.trim())
            const forecastPath = path.resolve('src/data/forecast.json')
            try {
              const data = fs.readFileSync(forecastPath, 'utf-8')
              res.setHeader('Content-Type', 'application/json')
              res.end(data)
            } catch {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Failed to read forecast after scrape' }))
            }
          }
        )
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), surfmapApiPlugin()],
})
