import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const SYNTHESES_DIR = 'C:\\Xscrap\\x-financial-analyzer\\data\\synteza'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: filename } = await params
    const filePath = path.join(SYNTHESES_DIR, filename)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Synthesis file not found' }, { status: 404 })
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    const data = JSON.parse(content)

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error reading synthesis file:', error)
    return NextResponse.json({ error: 'Failed to read synthesis' }, { status: 500 })
  }
}