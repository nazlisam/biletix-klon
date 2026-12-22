import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import eventsRouter from './routes/events'
import searchRouter from './routes/search'
import catalogRouter from './routes/catalog'
import { fail } from './utils/http'

const app = express()
const port = Number(process.env.API_PORT) || 3001

app.use(cors())
app.use(express.json())

app.use('/api/events', eventsRouter)
app.use('/api/search', searchRouter)
app.use('/api', catalogRouter)

app.use((_req, res) => fail(res, 404, 'NOT_FOUND', 'Uç bulunamadı'))
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err)
  fail(res, 500, 'INTERNAL_ERROR', 'Beklenmeyen bir hata oluştu')
})

app.listen(port, () => console.log(`API http://localhost:${port}/api`))
