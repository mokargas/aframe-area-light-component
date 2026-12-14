import { execFileSync } from 'node:child_process'
import { rename, rm } from 'node:fs/promises'

const run = min => execFileSync(process.execPath, ['scripts/build-one.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, MIN: min ? '1' : '0' }
})

run(false)
run(true)

await rename('dist/min/aframe-area-light-component.min.js', 'dist/aframe-area-light-component.min.js')
await rm('dist/min', { recursive: true, force: true })
