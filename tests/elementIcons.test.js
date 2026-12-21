import fs from 'node:fs'
import path from 'node:path'
import * as ElementPlusIcons from '@element-plus/icons-vue'
import { describe, expect, it } from 'vitest'
import { ELEMENT_ICON_NAMES } from '@/plugins/elementIcons'

const SOURCE_ROOT = path.resolve(process.cwd(), 'src')

function collectSourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) return collectSourceFiles(fullPath)
    return /\.(vue|js)$/.test(entry.name) ? [fullPath] : []
  })
}

describe('Element Plus 图标选择性注册', () => {
  it('源码中实际使用的图标都已注册', () => {
    const iconNames = new Set(Object.keys(ElementPlusIcons))
    const usedIcons = new Set()

    collectSourceFiles(SOURCE_ROOT).forEach((filePath) => {
      if (filePath.endsWith(path.join('plugins', 'elementIcons.js'))) return
      const source = fs.readFileSync(filePath, 'utf8')

      for (const match of source.matchAll(/<([A-Z][A-Za-z0-9]*)\b/g)) {
        if (iconNames.has(match[1])) usedIcons.add(match[1])
      }
      for (const match of source.matchAll(/['"]([A-Z][A-Za-z0-9]+)['"]/g)) {
        if (iconNames.has(match[1])) usedIcons.add(match[1])
      }
    })

    const registeredIcons = new Set(ELEMENT_ICON_NAMES)
    const missingIcons = Array.from(usedIcons).filter((name) => !registeredIcons.has(name))

    expect(missingIcons).toEqual([])
  })
})
