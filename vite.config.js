import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const plugins = [react()]
if (process.env.SINGLE) plugins.push((await import('vite-plugin-singlefile')).viteSingleFile())
export default defineConfig({ base: './', plugins })
