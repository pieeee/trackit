import { expect, test } from '@playwright/test'

test('app boots and shows the projects screen', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Projects', { exact: true }).first()).toBeVisible()
})
