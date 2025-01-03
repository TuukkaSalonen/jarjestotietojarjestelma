import { test, expect } from '@playwright/test'

test('there is the JTJ.fi title', async ({ page }) => {
	await page.goto('http://frontend:5173/')
	const name = await page.innerText('.navbar__title')
	expect(name).toBe('JTJ.fi')
})
