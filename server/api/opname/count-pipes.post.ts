import { defineEventHandler, readBody, createError } from 'h3'

/**
 * AI Pipe Counter for Stock Opname Cerdas.
 *
 * Priority 1 (Recommended, < 1s, 95-99% accuracy):
 *   Roboflow Hosted YOLO Object Detection (`ROBOFLOW_API_KEY` + optional `ROBOFLOW_MODEL_ID`).
 *
 * Priority 2 (Automatic fallback when ROBOFLOW_API_KEY is not configured):
 *   Gemini Vision API (`GEMINI_API_KEY`) with `thinkingConfig: { thinkingBudget: 0 }`.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<{ image?: string; confidence?: number }>(event)
  const imageData = String(body?.image || '').trim()
  if (!imageData) {
    throw createError({ statusCode: 400, statusMessage: 'Foto pipa wajib dilampirkan.' })
  }

  const cfEnv = (event.context as { cloudflare?: { env?: Record<string, string> } })?.cloudflare?.env
  const roboflowKey = (cfEnv?.ROBOFLOW_API_KEY || process.env.ROBOFLOW_API_KEY || '').trim()
  const customRoboflowModel = (cfEnv?.ROBOFLOW_MODEL_ID || process.env.ROBOFLOW_MODEL_ID || '').trim()
  const geminiKey = (cfEnv?.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim()

  const mimeMatch = imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/)
  const mimeType = mimeMatch?.[1] || 'image/jpeg'
  const base64 = imageData.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '')

  // =========================================================================
  // ENGINE 1: ROBOFLOW YOLO (PRIMARY — FAST & ACCURATE FOR DENSE PIPE STACKS)
  // =========================================================================
  if (roboflowKey) {
    const defaultPublicModels = [
      'pipe-counter-kemlj/1',
      'pipe-counter-kemlj/2',
      'pipe-counter-lqhbm/1',
      'pipe_counting-lsfwd/1'
    ]
    const modelsToTry = customRoboflowModel
      ? [customRoboflowModel.replace(/^\/+|\/+$/g, ''), ...defaultPublicModels]
      : defaultPublicModels

    const confidence = Math.min(85, Math.max(15, Math.round(Number(body?.confidence || 35))))
    const overlap = 45
    let lastRfError = 'Gagal menghubungi server YOLO Roboflow.'

    for (const cleanModel of modelsToTry) {
      const rfUrl = `https://detect.roboflow.com/${cleanModel}?api_key=${encodeURIComponent(roboflowKey)}&confidence=${confidence}&overlap=${overlap}`

      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 12000)

      try {
        const resp = await fetch(rfUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: base64,
          signal: controller.signal
        })
        clearTimeout(timer)

        const json: any = await resp.json().catch(() => ({}))

        if (!resp.ok) {
          const detail = json?.message || json?.error || `Roboflow HTTP ${resp.status}`
          lastRfError = `YOLO Roboflow Error (${resp.status}) [${cleanModel}]: ${detail}`
          if (resp.status === 404 || resp.status >= 500) {
            continue // otomatis coba model publik YOLO pipa berikutnya
          }
          return {
            ok: false,
            engine: 'yolo',
            error: `${lastRfError}. Pastikan ROBOFLOW_API_KEY benar di Cloudflare Pages.`
          }
        }

        const imgW = Math.max(1, Number(json?.image?.width || 800))
        const imgH = Math.max(1, Number(json?.image?.height || 600))
        const preds: any[] = Array.isArray(json?.predictions) ? json.predictions : []

        // Sort detections top-to-bottom, left-to-right so numbering is neat and easy to verify
        const normalized = preds
          .map((p) => {
            const py = Math.min(995, Math.max(5, Math.round((Number(p.y || 0) / imgH) * 1000)))
            const px = Math.min(995, Math.max(5, Math.round((Number(p.x || 0) / imgW) * 1000)))
            const conf = Number(p.confidence || 0)
            return { py, px, conf }
          })
          .sort((a, b) => {
            const rowDiff = Math.round(a.py / 40) - Math.round(b.py / 40)
            return rowDiff !== 0 ? rowDiff : a.px - b.px
          })

        const points = normalized.map((n) => [n.py, n.px])
        const avgConf = normalized.length > 0
          ? Math.round((normalized.reduce((s, n) => s + n.conf, 0) / normalized.length) * 100)
          : 0

        return {
          ok: true,
          engine: 'yolo',
          model: cleanModel,
          count: points.length,
          notes: points.length > 0
            ? `YOLO (${cleanModel}) · keyakinan rata-rata ${avgConf}%`
            : `YOLO tidak melihat ujung pipa (coba foto lebih dekat atau ketuk manual di foto)`,
          points,
          boxes: []
        }
      } catch (err: any) {
        clearTimeout(timer)
        lastRfError = err?.name === 'AbortError'
          ? `YOLO Roboflow timeout [${cleanModel}]`
          : (err?.message || 'Gagal menghubungi server YOLO Roboflow.')
      }
    }

    return {
      ok: false,
      engine: 'yolo',
      error: `${lastRfError}. Cek ROBOFLOW_API_KEY & ROBOFLOW_MODEL_ID di Cloudflare Pages.`
    }
  }

  // =========================================================================
  // ENGINE 2: GEMINI VISION FALLBACK (WHEN ROBOFLOW_API_KEY IS NOT SET YET)
  // =========================================================================
  if (!geminiKey) {
    return {
      ok: false,
      error: 'ROBOFLOW_API_KEY (YOLO) atau GEMINI_API_KEY belum dipasang di Cloudflare Pages (Settings → Variables & Secrets).'
    }
  }

  const prompt = [
    'Hitung jumlah UJUNG pipa baja (lingkaran/penampang pipa) yang terlihat di foto ini.',
    'Jawab HANYA JSON singkat tanpa markdown:',
    '{"count": <angka>, "notes": "<maks 8 kata>", "points": [[y, x], ...]}',
    'points adalah titik tengah [y, x] (skala 0-1000) setiap ujung pipa. Jumlah points = count.'
  ].join('\n')

  const isStandardKey = geminiKey.startsWith('AIzaSy')
  const modelsToTry = [
    { name: 'gemini-3.8-flash', useThinkingBudgetZero: true },
    { name: 'gemini-2.5-flash', useThinkingBudgetZero: true },
    { name: 'gemini-3.6-flash', useThinkingBudgetZero: false }
  ]

  let lastErr = 'Gagal menghubungi AI Gemini.'

  for (const m of modelsToTry) {
    const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${m.name}:generateContent`
    const url = isStandardKey ? `${baseUrl}?key=${encodeURIComponent(geminiKey)}` : baseUrl
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (!isStandardKey) {
      headers['x-goog-api-key'] = geminiKey
    }

    const generationConfig: Record<string, any> = {
      temperature: 0.1,
      maxOutputTokens: 2048,
      response_mime_type: 'application/json'
    }
    if (m.useThinkingBudgetZero) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 }
    }

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64 } }
          ]
        }
      ],
      generationConfig
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 22000)

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      })
      clearTimeout(timer)
      const json: any = await resp.json().catch(() => ({}))

      if (!resp.ok) {
        lastErr = json?.error?.message || `Gemini API HTTP ${resp.status}`
        if (resp.status === 429 || resp.status === 404 || resp.status === 400 || resp.status >= 500) {
          continue
        }
        return { ok: false, engine: 'gemini', error: `API Error (HTTP ${resp.status}): ${lastErr}` }
      }

      let text = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '')
      text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()

      try {
        const parsed = JSON.parse(text)
        if (parsed && typeof parsed.count !== 'undefined') {
          const rawPoints: number[][] = Array.isArray(parsed.points) ? parsed.points : []
          const rawBoxes: number[][] = Array.isArray(parsed.boxes) ? parsed.boxes : []
          const points = rawPoints.length > 0
            ? rawPoints
            : rawBoxes.map((b) => [
                Math.round((Number(b[0] || 0) + Number(b[2] || 0)) / 2),
                Math.round((Number(b[1] || 0) + Number(b[3] || 0)) / 2)
              ])
          return {
            ok: true,
            engine: 'gemini',
            model: m.name,
            count: Math.max(0, Math.round(Number(parsed.count || points.length || 0))),
            notes: String(parsed.notes || ''),
            points,
            boxes: []
          }
        }
      } catch {
        const numMatch = text.match(/(\d+)/)
        if (numMatch) {
          return {
            ok: true,
            engine: 'gemini',
            model: m.name,
            count: Number(numMatch[1]),
            notes: text.slice(0, 80),
            points: [],
            boxes: []
          }
        }
      }

      return { ok: false, engine: 'gemini', error: 'AI tidak bisa menghitung pipa dari foto ini. Coba foto lebih dekat atau ketuk manual di foto.' }
    } catch (err: any) {
      clearTimeout(timer)
      lastErr = err?.name === 'AbortError' ? `Model ${m.name} terlalu lambat (timeout 22 detik)` : (err?.message || 'Koneksi ke server AI gagal.')
    }
  }

  return { ok: false, engine: 'gemini', error: lastErr }
})
