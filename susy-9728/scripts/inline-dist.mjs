import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'

const dist = resolve('dist')
const indexPath = join(dist, 'index.html')
let html = readFileSync(indexPath, 'utf8')
const inlined = []

html = html.replace(
  /<script[^>]*\ssrc="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/g,
  (match, src) => {
    const file = resolve(dist, src.replace(/^\.\//, ''))
    if (!existsSync(file)) return match
    const code = readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script')
    inlined.push(file)
    return `<script type="module">\n${code}\n</script>`
  },
)

html = html.replace(
  /<link[^>]*rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/g,
  (match, src) => {
    const file = resolve(dist, src.replace(/^\.\//, ''))
    if (!existsSync(file)) return match
    const css = readFileSync(file, 'utf8').replace(/<\/style/gi, '<\\/style')
    inlined.push(file)
    return `<style>\n${css}\n</style>`
  },
)

writeFileSync(indexPath, html)
for (const file of inlined) {
  try {
    unlinkSync(file)
  } catch {
    // 清理失败不影响产物
  }
}
console.log(`Inlined ${inlined.length} bundle files into dist/index.html`)
