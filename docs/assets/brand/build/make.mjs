// From build/ with Node 22+, create an empty tmp/ and run
// npm install --prefix tmp --cache tmp/cache --ignore-scripts fontkit@2.0.4 @resvg/resvg-js@2.6.2
// node make.mjs
// Inspect ../preview.html, then remove that temporary directory.
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'

process.chdir(import.meta.dirname)
const require = createRequire(new URL('./tmp/package.json', import.meta.url))
const { Resvg } = require('@resvg/resvg-js')
const { openSync } = require('fontkit')

// Google Fonts, SIL Open Font License 1.1 (OFL.txt alongside each font).
const source = 'https://raw.githubusercontent.com/google/fonts/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/manrope/Manrope%5Bwght%5D.ttf'
execFileSync('curl', ['-fsSL', source, '-o', 'tmp/Manrope.ttf'])
const manrope = openSync('tmp/Manrope.ttf')
const face = manrope.getVariation({ wght: 800 })
const copy = manrope.getVariation({ wght: 650 })
const paper = '#ffffff', night = '#101010', accent = '#f25600'

function lettering(face, text, height, x, y, color) {
  const { glyphs, positions, bbox } = face.layout(text)
  const scale = height / (bbox.maxY - bbox.minY)
  const offsets = text === 'pitcrew' ? [0,-30,-18,-38,-64,-78,-82] : null
  let pen = -bbox.minX
  const paths = glyphs.map((glyph, i) => {
    const { xAdvance, xOffset, yOffset } = positions[i]
    const left = pen + xOffset + (offsets?.[i] ?? 0)
    pen += xAdvance
    // Give the i a clipped cursor dot in the wordmark only.
    if (text === 'pitcrew' && i === 1) return `<path transform="translate(${left} 0)" d="M160 0V1080H432V0ZM160 1230V1470H432V1320L342 1230Z"/>`
    return `<path transform="translate(${left} ${yOffset})" d="${glyph.path.toSVG()}"/>`
  })
  return {
    width: scale * (bbox.maxX - bbox.minX + (offsets?.at(-1) ?? 0)),
    svg: `<g fill="${color}" transform="translate(${x} ${y+scale*bbox.maxY}) scale(${scale} ${-scale})">${paths.join('')}</g>`
  }
}

function svg(width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><title>pitcrew</title>${body}</svg>\n`
}
function render(source) {
  return new Resvg(source, { font: { loadSystemFonts: false } }).render().asPng()
}
function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(c => parseInt(c, 16)/255)
  return channels.reduce((sum, c, i) => sum + [0.2126,0.7152,0.0722][i] *
    (c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4), 0)
}
function contrast(a, b) {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x,y) => x-y)
  return (hi+0.05)/(lo+0.05)
}

const icon = `<path fill="${accent}" fill-rule="evenodd" d="M1 20C1 9 6 2 16 2C23 2 29 6 30 13H21L25 21H30L31 28L29 30H11ZM6 10L12 16L6 22H12L18 16L12 10Z"/>`
const mark = svg(32, 32, icon)
writeFileSync('../mark.svg', mark)

function png(file, width, height, body) {
  const data = render(svg(width, height, body))
  assert(data.length < 1000000 && data.readUInt32BE(16) === width && data.readUInt32BE(20) === height)
  writeFileSync('../' + file + '.png', data)
}

// A 384 px artboard leaves the chin inside a 500 px circular crop.
png('avatar', 500, 500, `<rect width="500" height="500" fill="${night}"/><g transform="translate(58 58) scale(12)">${icon}</g>`)

let preview = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pitcrew · Prompt helmet</title>
<link rel="icon" href="mark.svg">
<style>
body { margin: auto; max-width: 1120px; font: 16px/1.5 system-ui,sans-serif; color: ${night} }
h1, p { margin: 1rem 4% }
main { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,485px),1fr)) }
section { padding: 6%; min-width: 0 }
section + section { color: white; background: ${night} }
img { display: block; max-width: 100% }
div { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-block: 24px }
.hero { margin: auto }
.mono { filter: brightness(0) }
section + section .mono { filter: brightness(0) invert(1) }
.avatar img { border-radius: 50% }
a { color: inherit }
</style>
<h1>Pitcrew / Prompt helmet</h1>
<p>Compare the mark at up to 400 px and at 64, 32 and 16 px. Open either social preview for full size.</p>
<main>
`
const sizes = [64,32,16]
for (const [mode,bg,ink] of [['light',paper,night],['dark',night,paper]]) {
  console.log(mode, 'mark', contrast(accent,bg).toFixed(2), 'text', contrast(ink,bg).toFixed(2))
  assert(contrast(accent,bg) >= 3 && contrast(ink,bg) >= 4.5)
  const type = lettering(face, 'pitcrew', 86, 115, 7, ink)
  const width = Math.ceil(118 + type.width)
  const logo = `<g transform="scale(3.125)">${icon}</g>` + type.svg
  const wordmark = svg(width, 100, logo)
  assert(Buffer.byteLength(wordmark) < 15000)
  writeFileSync('../wordmark-' + mode + '.svg', wordmark)

  const slogan = lettering(copy, 'Drivers change. Pitcrew keeps the race going.', 36, 0, 364, ink)
  const repo = lettering(copy, 'atsolute/pitcrew', 24, 0, 505, ink)
  assert(slogan.width < 1040 && repo.width < 1040)
  png('social-preview-' + mode, 1280, 640,
    `<rect width="1280" height="640" fill="${bg}"/>` +
    `<g transform="translate(260 123) scale(${760/width})">${logo}</g>` +
    `<g transform="translate(${640-slogan.width/2} 0)">${slogan.svg}</g>` +
    `<g transform="translate(${640-repo.width/2} 0)">${repo.svg}</g>`)

  const row = sizes.map(n => `<img src="mark.svg" width="${n}" alt="Helmet at ${n} pixels">`).join('')
  preview += `<section aria-label="${mode}">
<img class="hero" src="mark.svg" width="400" alt="Helmet with a terminal prompt">
<div>${row}</div>
<div class="mono">${row}</div>
<h2>Wordmark</h2>
<img src="wordmark-${mode}.svg" width="400" alt="pitcrew">
<div><img src="wordmark-${mode}.svg" height="32" alt="pitcrew"></div>
<h2>Circle crop</h2>
<div class="avatar">${[128,...sizes].map(n => `<img src="avatar.png" width="${n}" alt="Avatar at ${n} pixels">`).join('')}</div>
<h2>Social preview</h2>
<a href="social-preview-${mode}.png"><img src="social-preview-${mode}.png" alt="Drivers change. Pitcrew keeps the race going. atsolute/pitcrew"></a>
</section>\n`
}
writeFileSync('../preview.html', preview + '</main>\n</html>\n')
