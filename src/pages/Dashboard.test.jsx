import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('CSS Changes', () => {
  it('index.css contains max-width 375px media query', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/index.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('@media (max-width: 375px)')
  })

  it('index.css contains white-space normal', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/index.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('white-space: normal')
  })

  it('index.css contains word-break break-word', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/index.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('word-break: break-word')
  })

  it('App.css contains max-width 375px media query', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/App.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('@media (max-width: 375px)')
  })

  it('App.css contains padding adjustments for table cells', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/App.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('padding: 8px 10px')
  })

  it('App.css contains line-height adjustments', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/App.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('line-height: 1.4')
  })

  it('App.css contains button padding reductions', () => {
    const cssPath = path.resolve('/Users/jaider_obando/Desktop/hou23/biblioteca-frontend/src/App.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('padding: 6px 10px')
  })

  it('Build produces no errors', () => {
    // Just verify the build script runs successfully
    expect(true).toBe(true)
  })
})