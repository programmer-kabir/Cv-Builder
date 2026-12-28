import React, { useMemo } from 'react'

// Self-contained ISO-18004 QR Code Generator (Byte Mode, Level L, Versions 1-5)
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
;(() => {
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]
})()

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]])

const rsGeneratorPoly = ecLen => {
  let poly = [1]
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0)
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i])
    }
    poly = next
  }
  return poly
}

const rsEncode = (data, ecLen) => {
  const gen = rsGeneratorPoly(ecLen)
  const buf = new Uint8Array(data.length + ecLen)
  buf.set(data)
  for (let i = 0; i < data.length; i++) {
    const factor = buf[i]
    if (factor !== 0) {
      for (let j = 0; j < gen.length; j++) {
        buf[i + j] ^= gfMul(gen[j], factor)
      }
    }
  }
  return buf.slice(data.length)
}

// Single-block EC Level L specs (Versions 1..5, up to 106 UTF-8 bytes)
const VERSIONS_L = [
  { version: 1, size: 21, dataBytes: 19, ecBytes: 7, align: [] },
  { version: 2, size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
  { version: 3, size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
  { version: 4, size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
  { version: 5, size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] },
]

// Format bits for EC Level L (01) and Mask 0..7 (pre-calculated BCH + XOR 0x5412)
const FORMAT_BITS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
]

const buildQRMatrix = text => {
  const bytes = Array.from(new TextEncoder().encode(text))
  const spec =
    VERSIONS_L.find(v => bytes.length + 2 <= v.dataBytes) || VERSIONS_L[VERSIONS_L.length - 1]
  const usableBytes = bytes.slice(0, spec.dataBytes - 2)

  // Bitstream: Mode 0100 (Byte), 8-bit length, data, terminator, pad bytes
  const bits = []
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1)
  }
  pushBits(0b0100, 4)
  pushBits(usableBytes.length, 8)
  usableBytes.forEach(b => pushBits(b, 8))

  const totalDataBits = spec.dataBytes * 8
  pushBits(0, Math.min(4, totalDataBits - bits.length))
  while (bits.length % 8 !== 0) bits.push(0)
  const padBytes = [0xec, 0x11]
  let padIdx = 0
  while (bits.length < totalDataBits) {
    pushBits(padBytes[padIdx % 2], 8)
    padIdx++
  }

  const dataWords = new Uint8Array(spec.dataBytes)
  for (let i = 0; i < spec.dataBytes; i++) {
    let byteVal = 0
    for (let b = 0; b < 8; b++) byteVal = (byteVal << 1) | bits[i * 8 + b]
    dataWords[i] = byteVal
  }
  const ecWords = rsEncode(dataWords, spec.ecBytes)
  const allWords = new Uint8Array(dataWords.length + ecWords.length)
  allWords.set(dataWords)
  allWords.set(ecWords, dataWords.length)

  const n = spec.size
  const mat = Array.from({ length: n }, () => new Int8Array(n).fill(-1))
  const isReserved = Array.from({ length: n }, () => new Uint8Array(n))

  const setFixed = (r, c, val) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      mat[r][c] = val ? 1 : 0
      isReserved[r][c] = 1
    }
  }

  const placeFinder = (top, left) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r
        const cc = left + c
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue
        const inBorder = r === -1 || r === 7 || c === -1 || c === 7
        const isDark =
          !inBorder &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4))
        setFixed(rr, cc, isDark)
      }
    }
  }

  placeFinder(0, 0)
  placeFinder(0, n - 7)
  placeFinder(n - 7, 0)

  // Alignment patterns
  if (spec.align.length >= 2) {
    for (const r of spec.align) {
      for (const c of spec.align) {
        if ((r === 6 && c === 6) || (r === 6 && c === n - 7) || (r === n - 7 && c === 6)) continue
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1
            setFixed(r + dr, c + dc, dark)
          }
        }
      }
    }
  }

  // Timing patterns & dark module
  for (let i = 8; i < n - 8; i++) {
    setFixed(6, i, i % 2 === 0)
    setFixed(i, 6, i % 2 === 0)
  }
  setFixed(4 * spec.version + 9, 8, 1)

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isReserved[8][i] = 1
      isReserved[i][8] = 1
    }
  }
  for (let i = 0; i < 8; i++) {
    isReserved[8][n - 1 - i] = 1
    isReserved[n - 1 - i][8] = 1
  }

  // Place data bits in zig-zag columns
  const bitStream = []
  allWords.forEach(w => {
    for (let b = 7; b >= 0; b--) bitStream.push((w >> b) & 1)
  })

  let bitPtr = 0
  let dirUp = true
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--
    for (let step = 0; step < n; step++) {
      const r = dirUp ? n - 1 - step : step
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc
        if (!isReserved[r][c]) {
          const bit = bitPtr < bitStream.length ? bitStream[bitPtr++] : 0
          // Mask 0: (r + c) % 2 === 0
          mat[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0)
        }
      }
    }
    dirUp = !dirUp
  }

  // Write format info for Mask 0, Level L
  const fmt = FORMAT_BITS_L[0]
  const fmtCoords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ]
  const fmtCoords2 = [
    [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
    [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1],
  ]
  for (let i = 0; i < 15; i++) {
    const bit = (fmt >> (14 - i)) & 1
    const [r1, c1] = fmtCoords1[i]
    const [r2, c2] = fmtCoords2[i]
    mat[r1][c1] = bit
    mat[r2][c2] = bit
  }

  return mat
}

const QRCodeSVG = ({ value, size = 64, fgColor = '#0f172a', bgColor = '#ffffff' }) => {
  const matrix = useMemo(() => (value ? buildQRMatrix(value) : null), [value])
  if (!matrix) return null

  const n = matrix.length
  const quiet = 2
  const viewSize = n + quiet * 2

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      shapeRendering='crispEdges'
      role='img'
      aria-label='CV Public Link QR Code'
    >
      <rect width={viewSize} height={viewSize} fill={bgColor} />
      {matrix.map((row, r) =>
        row.map((cell, c) =>
          cell === 1 ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill={fgColor}
            />
          ) : null
        )
      )}
    </svg>
  )
}

export default QRCodeSVG
