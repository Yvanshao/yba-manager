// Offline asset build, using sharp 0.34.5. The game and Pages build need no image library.
// Use the original JPEGs as <img> fallbacks. Match the old object-position at 16:9.
const sharp = require('sharp')
const fs = require('node:fs')
const offsets = { street1: 0.27, court2: 0.35, locker1: 0.64, arena1: 0.72 }
const sizes = [
  ['src/rebirth/previews', 144, 48],
  ['public/frames/small', 800, 79],
  ['public/frames/wide', 1120, 84],
]
async function encode() {
  for (const [dir] of sizes) fs.mkdirSync(dir, { recursive: true })
  for (const name of fs.readdirSync('public/frames').filter((x) => x.endsWith('.jpg'))) {
    const id = name.slice(0, -4)
    const src = sharp('public/frames/' + name)
    const { width, height } = await src.metadata()
    const visible = Math.round((width * 9) / 16)
    if (visible > height) throw Error('Check aspect ratio for ' + name)
    const top = Math.round((height - visible) * (offsets[id] ?? 0.48))
    const crop = src.extract({ left: 0, top, width, height: visible })
    const bytes = []
    for (const [dir, w, quality] of sizes) {
      const result = await crop
        .clone()
        .resize(w, (w * 9) / 16, { fit: 'fill' })
        .webp({ quality, effort: 6 })
        .toFile(dir + '/' + id + '.webp')
      bytes.push(result.size)
    }
    console.log(id, ...bytes)
  }
  const icon = await sharp('YBA-Manager-Logo.png')
    .resize(224)
    .png({ palette: true, compressionLevel: 9 })
    .toFile('src/brandmark.png')
  console.log('brandmark', icon.size)
}
encode().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
