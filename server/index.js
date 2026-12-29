import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { app } from './app.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const publicDir = path.join(root, 'public')

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  next()
})

app.use(express.static(distDir))
app.use(express.static(publicDir))

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  res.sendFile(path.join(distDir, 'index.html'))
})

const port = Number(process.env.PORT) || 5000
app.listen(port, '0.0.0.0', () => console.log(`Juby Club running on http://0.0.0.0:${port}`))
