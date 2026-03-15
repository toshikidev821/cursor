import { NextApiRequest, NextApiResponse } from 'next'
import fs from 'fs'
import path from 'path'
import { Status } from '../../types'

const dataFilePath = path.join(process.cwd(), 'data', 'statuses.json')

const defaultStatuses: Status[] = [
  { id: 'status-1', name: '未着手', color: '#94a3b8', order: 0 },
  { id: 'status-2', name: '進行中', color: '#3b82f6', order: 1 },
  { id: 'status-3', name: '完了', color: '#22c55e', order: 2 },
]

function ensureDataDir() {
  const dataDir = path.dirname(dataFilePath)
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
}

function readStatuses(): Status[] {
  if (!fs.existsSync(dataFilePath)) {
    return defaultStatuses
  }
  const raw = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'))
  return Array.isArray(raw) ? raw : defaultStatuses
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      res.status(200).json(readStatuses())
    } else if (req.method === 'POST') {
      const { statuses } = req.body as { statuses: Status[] }
      if (!Array.isArray(statuses)) {
        res.status(400).json({ error: 'statuses array required' })
        return
      }
      ensureDataDir()
      fs.writeFileSync(dataFilePath, JSON.stringify(statuses, null, 2))
      res.status(200).json({ success: true })
    } else {
      res.setHeader('Allow', ['GET', 'POST'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
    }
  } catch (error) {
    console.error('API Error:', error)
    res.status(500).json({ error: 'Internal Server Error' })
  }
}
