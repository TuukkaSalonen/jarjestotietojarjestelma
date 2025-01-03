/// <reference types="vitest" />
import { defineConfig } from 'vite'

export default defineConfig({
	test: {
		name: 'node',
		root: './tests/vitest',
		environment: 'node',
	},
})
