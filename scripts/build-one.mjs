import { build } from 'vite'

const minify = process.env.MIN === '1'

await build({
  configFile: false,
  logLevel: 'warn',
  build: {
    target: 'es2022',
    outDir: minify ? 'dist/min' : 'dist',
    emptyOutDir: true,
    minify,
    lib: {
      entry: 'index.js',
      formats: ['iife'],
      name: 'AFrameAreaLight',
      fileName: () => (minify ? 'aframe-area-light-component.min.js' : 'aframe-area-light-component.js')
    }
  }
})
