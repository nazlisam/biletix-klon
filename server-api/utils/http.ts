import type { Response } from 'express'
import type { ApiError, PaginationMeta } from '../../types/index'

export function ok<T>(res: Response, data: T) {
  res.json({ success: true, data })
}

export function okPaged<T>(res: Response, data: T[], meta: PaginationMeta) {
  res.json({ success: true, data, meta })
}

export function fail(res: Response, status: number, code: ApiError['error']['code'], message: string) {
  const body: ApiError = { success: false, error: { code, message } }
  res.status(status).json(body)
}

export function paginate<T>(items: T[], pageRaw: unknown, limitRaw: unknown) {
  const page = Math.max(1, Number(pageRaw) || 1)
  const limit = Math.min(50, Math.max(1, Number(limitRaw) || 12))
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const data = items.slice((page - 1) * limit, page * limit)
  return { data, meta: { page, limit, total, totalPages } }
}

export function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined
}

export function num(v: unknown): number | undefined {
  if (typeof v !== 'string' || v.trim() === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

export function norm(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
}
