import { expect, test } from '@playwright/test'

test('a customer can find a product with the search box', async ({ page }) => {
  // Arrange: open the shop
  await page.goto('/')

  // Act: type in the search box
  await page.getByLabel('Search products').fill('cable')

  // Assert: only the cable is shown
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('article')).toContainText('USB-C Cable')
})

test('a customer can buy a product', async ({ page }) => {
  // Arrange: open the shop
  await page.goto('/')

  // Act: put a cable in the cart and order it
  const cable = page.getByRole('article').filter({ hasText: 'USB-C Cable' })
  await cable.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByRole('link', { name: 'Cart, 1 items' }).click()
  await page.getByRole('link', { name: 'Go to checkout' }).click()
  await page.getByRole('button', { name: 'Place order' }).click()

  // Assert: the thank-you page shows the order
  await expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible()
  await expect(page.getByRole('main')).toContainText('USB-C Cable')
})
