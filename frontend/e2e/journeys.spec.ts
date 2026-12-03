import { expect, test } from '@playwright/test'

const unique = Date.now().toString(36)

test('dashboard shows stats, status chart and navigates to patients', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await expect(page.getByTestId('status-chart')).toBeVisible()
  await expect(page.getByText('Total patients')).toBeVisible()

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Patients' })
    .click()
  await expect(page).toHaveURL(/\/patients$/)
  await expect(page.getByTestId('patient-list')).toBeVisible()
})

test('patient list: search, sort and virtualized rendering', async ({ page }) => {
  await page.goto('/patients?page_size=100')
  const list = page.getByTestId('patient-list')
  await expect(list.getByRole('link').first()).toBeVisible()

  // Virtualized: far fewer rows mounted than the page holds.
  const mounted = await list.getByRole('link').count()
  expect(mounted).toBeLessThan(25)

  await page.getByLabel('Search patients').fill('olivia martinez')
  await expect(list.getByRole('link')).toHaveCount(1)
  await expect(list.getByText('Olivia Martinez')).toBeVisible()
  await expect(page).toHaveURL(/search=olivia/)

  await page.getByLabel('Search patients').fill('zzzz-no-match')
  await expect(page.getByText('No patients match your criteria.')).toBeVisible()
})

test('patient list: filter by status', async ({ page }) => {
  await page.goto('/patients')
  await page.getByRole('button', { name: /Filters/ }).click()
  await page.getByLabel('Status', { exact: true }).selectOption('critical')
  const rows = page.getByTestId('patient-list').getByRole('link')
  await expect(rows.first()).toBeVisible()
  for (const badge of await rows.locator('span.rounded-full').allInnerTexts()) {
    expect(badge.toLowerCase()).toBe('critical')
  }
})

test('create, annotate, edit and delete a patient', async ({ page }) => {
  page.on('dialog', (d) => d.accept())
  await page.goto('/patients/new')

  // Client-side validation
  await page.getByRole('button', { name: 'Create patient' }).click()
  await expect(page.getByText('First name is required')).toBeVisible()

  await page.getByLabel('First name').fill('E2E')
  await page.getByLabel('Last name').fill(`Tester${unique}`)
  await page.getByLabel('Date of birth').fill('1990-05-17')
  await page.getByLabel('Email').fill(`e2e-${unique}@example.com`)
  await page.getByLabel('Phone').fill('+1 555 010 9999')
  await page.getByLabel('Blood type').selectOption('B+')
  await page.getByLabel(/Allergies/).fill('Latex')
  await page.getByLabel(/Conditions/).fill('Asthma')
  await page.getByRole('button', { name: 'Create patient' }).click()

  await expect(page.getByRole('heading', { name: new RegExp(`E2E Tester${unique}`) })).toBeVisible()
  await expect(page).toHaveURL(/\/patients\/\d+$/)

  // Notes
  await page.getByLabel('Note text').fill('Initial consultation completed.')
  await page.getByRole('button', { name: 'Add note' }).click()
  await expect(page.getByText('Initial consultation completed.')).toBeVisible()

  // Summary
  await page.getByRole('button', { name: 'Generate summary' }).click()
  await expect(page.getByText(/1 clinical note has been recorded/)).toBeVisible()

  // Delete note
  await page.getByRole('button', { name: 'Delete note' }).click()
  await expect(page.getByText('No notes yet.')).toBeVisible()

  // Edit
  await page.getByRole('link', { name: 'Edit' }).click()
  await page.getByLabel('Status').selectOption('critical')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('critical').first()).toBeVisible()

  // Delete patient
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page).toHaveURL(/\/patients$/)
  await page.getByLabel('Search patients').fill(`Tester${unique}`)
  await expect(page.getByText('No patients match your criteria.')).toBeVisible()
})

test('shows server-side duplicate email error', async ({ page }) => {
  await page.goto('/patients/new')
  await page.getByLabel('First name').fill('Dup')
  await page.getByLabel('Last name').fill('Licate')
  await page.getByLabel('Date of birth').fill('1990-01-01')
  await page.getByLabel('Email').fill('olivia.martinez@example.com')
  await page.getByLabel('Phone').fill('+1 555 010 1111')
  await page.getByLabel('Blood type').selectOption('A+')
  await page.getByRole('button', { name: 'Create patient' }).click()
  await expect(page.getByText('A patient with this email already exists')).toBeVisible()
})

test('unknown routes and patients show friendly errors', async ({ page }) => {
  await page.goto('/does-not-exist')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.goto('/patients/999999')
  await expect(page.getByText('Patient not found.')).toBeVisible()
})

test('theme toggle persists across reloads', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  const wasDark = (await html.getAttribute('class'))?.includes('dark') ?? false
  await page.getByRole('button', { name: /Switch to/ }).click()
  await expect(html).toHaveClass(wasDark ? /^(?!.*dark)/ : /dark/)
  await page.reload()
  await expect(html).toHaveClass(wasDark ? /^(?!.*dark)/ : /dark/)
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 700 } })

  test('menu opens and navigates', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Patients' })
      .click()
    await expect(page).toHaveURL(/\/patients$/)
    await expect(page.getByTestId('patient-list')).toBeVisible()
  })
})
