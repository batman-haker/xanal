import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const ANALYSIS_CACHE_DIR = 'C:\\Xscrap\\x-financial-analyzer\\data\\analysis_cache'

export async function GET() {
  try {
    if (!fs.existsSync(ANALYSIS_CACHE_DIR)) {
      return NextResponse.json([])
    }

    const files = fs.readdirSync(ANALYSIS_CACHE_DIR)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        try {
          const filePath = path.join(ANALYSIS_CACHE_DIR, file)
          const content = fs.readFileSync(filePath, 'utf-8')
          const analysis = JSON.parse(content)

          return {
            cache_key: file.replace('.json', ''),
            author: analysis.metadata?.author || 'Unknown',
            category: analysis.metadata?.category || 'Unknown',
            analyzed_at: analysis.metadata?.analyzed_at || null,
            tweet_count: analysis.metadata?.tweet_count || 0,
            model_used: analysis.metadata?.model_used || 'Unknown',
            tokens_used: analysis.metadata?.tokens_used || 0,
            file_size: fs.statSync(filePath).size
          }
        } catch (error) {
          console.error(`Error reading cache file ${file}:`, error)
          return null
        }
      })
      .filter(item => item !== null)
      .sort((a, b) => new Date(b.analyzed_at).getTime() - new Date(a.analyzed_at).getTime())

    return NextResponse.json(files)
  } catch (error) {
    console.error('Error listing cached analyses:', error)
    return NextResponse.json({ error: 'Failed to list cached analyses' }, { status: 500 })
  }
}