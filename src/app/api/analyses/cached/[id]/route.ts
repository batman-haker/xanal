import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const ANALYSIS_CACHE_DIR = 'C:\\Xscrap\\x-financial-analyzer\\data\\analysis_cache'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cacheKey } = await params
    const filePath = path.join(ANALYSIS_CACHE_DIR, `${cacheKey}.json`)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Cached analysis not found' }, { status: 404 })
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    const analysis = JSON.parse(content)

    return NextResponse.json({
      ...analysis,
      metadata: {
        ...analysis.metadata,
        cached: true
      }
    })
  } catch (error) {
    console.error('Error reading cached analysis:', error)
    return NextResponse.json({ error: 'Failed to read cached analysis' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cacheKey } = await params
    const filePath = path.join(ANALYSIS_CACHE_DIR, `${cacheKey}.json`)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Cached analysis not found' }, { status: 404 })
    }

    fs.unlinkSync(filePath)
    return NextResponse.json({ message: 'Cached analysis deleted successfully' })
  } catch (error) {
    console.error('Error deleting cached analysis:', error)
    return NextResponse.json({ error: 'Failed to delete cached analysis' }, { status: 500 })
  }
}