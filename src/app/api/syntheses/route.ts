import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const SYNTHESES_DIR = 'C:\\Xscrap\\x-financial-analyzer\\data\\synteza'

interface SynthesisFile {
  filename: string
  author: string
  generated_at: string
  type: 'advanced' | 'analysis'
  size: number
}

export async function GET() {
  try {
    if (!fs.existsSync(SYNTHESES_DIR)) {
      return NextResponse.json({ error: 'Syntheses directory not found' }, { status: 404 })
    }

    const files = fs.readdirSync(SYNTHESES_DIR)
    const jsonFiles = files.filter(file => file.endsWith('.json'))

    const syntheses: SynthesisFile[] = []

    for (const filename of jsonFiles) {
      try {
        const filePath = path.join(SYNTHESES_DIR, filename)
        const stats = fs.statSync(filePath)

        // Parse filename to extract info
        // Format: synteza_advanced_naval_20250926_095943.json
        const parts = filename.replace('.json', '').split('_')

        let author = 'unknown'
        let type: 'advanced' | 'analysis' = 'advanced'
        let timestamp = ''

        if (parts.length >= 3) {
          type = parts[1] === 'advanced' ? 'advanced' : 'analysis'

          // Extract author and timestamp
          if (type === 'advanced') {
            author = parts[2]
            timestamp = parts.slice(3).join('_')
          } else {
            author = parts[2]
            timestamp = parts.slice(3).join('_')
          }
        }

        // Convert timestamp to ISO format
        let generated_at = stats.mtime.toISOString()
        if (timestamp && timestamp.length >= 8) {
          try {
            // Format: 20250926_095943 -> 2025-09-26T09:59:43
            const dateStr = timestamp.substring(0, 8)
            const timeStr = timestamp.substring(9) || '000000'
            const year = dateStr.substring(0, 4)
            const month = dateStr.substring(4, 6)
            const day = dateStr.substring(6, 8)
            const hour = timeStr.substring(0, 2) || '00'
            const minute = timeStr.substring(2, 4) || '00'
            const second = timeStr.substring(4, 6) || '00'

            generated_at = `${year}-${month}-${day}T${hour}:${minute}:${second}.000Z`
          } catch {
            // Use file modification time if parsing fails
          }
        }

        syntheses.push({
          filename,
          author,
          generated_at,
          type,
          size: stats.size
        })
      } catch (error) {
        console.error(`Error processing file ${filename}:`, error)
      }
    }

    // Sort by generation date (newest first)
    syntheses.sort((a, b) => new Date(b.generated_at).getTime() - new Date(a.generated_at).getTime())

    return NextResponse.json(syntheses)
  } catch (error) {
    console.error('Error reading syntheses directory:', error)
    return NextResponse.json({ error: 'Failed to read syntheses' }, { status: 500 })
  }
}