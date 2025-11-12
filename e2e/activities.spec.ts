import { test, expect } from '@playwright/test';

test.describe('Activity Management', () => {
  let username: string;

  test.beforeEach(async ({ page }) => {
    // Register and login before each test
    username = `testuser${Date.now()}`;

    await page.goto('/register');
    await page.getByLabel(/username/i).fill(username);
    await page.getByLabel(/email/i).fill(`${username}@example.com`);
    await page.getByLabel('Password', { exact: true }).fill('password123');
    await page.getByLabel(/confirm password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page).toHaveURL('/dashboard', { timeout: 10000 });
  });

  test('should display dashboard with empty state', async ({ page }) => {
    await expect(page.getByText(/Current Streak/i)).toBeVisible();
    await expect(page.getByText(/0 days/i)).toBeVisible();
    await expect(page.getByText(/No activities yet/i)).toBeVisible();
  });

  test('should log a new activity', async ({ page }) => {
    // Click log activity button
    await page.getByRole('button', { name: /log activity/i }).click();

    // Fill in the form
    await page.getByLabel(/title/i).fill('Morning workout');

    // Select category
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /exercise/i }).click();

    await page.getByLabel(/description/i).fill('30 minutes of cardio');
    await page.getByLabel(/duration/i).fill('30');

    // Check the completed checkbox if not already checked
    const checkbox = page.getByLabel(/mark as completed/i);
    if (!(await checkbox.isChecked())) {
      await checkbox.check();
    }

    // Submit
    await page.getByRole('button', { name: /save activity/i }).click();

    // Should show the activity
    await expect(page.getByText(/Morning workout/i)).toBeVisible();
    await expect(page.getByText(/30 minutes of cardio/i)).toBeVisible();
  });

  test('should update streak after logging activity', async ({ page }) => {
    // Log an activity
    await page.getByRole('button', { name: /log activity/i }).click();
    await page.getByLabel(/title/i).fill('Daily task');
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /work/i }).click();
    await page.getByRole('button', { name: /save activity/i }).click();

    // Wait for the activity to be saved
    await expect(page.getByText(/Daily task/i)).toBeVisible();

    // Reload to see updated streak
    await page.reload();

    // Check that streak is updated (should be 1)
    await expect(page.getByText(/1 day/i).first()).toBeVisible();
  });

  test('should toggle activity completion', async ({ page }) => {
    // Log an activity
    await page.getByRole('button', { name: /log activity/i }).click();
    await page.getByLabel(/title/i).fill('Test activity');
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /study/i }).click();
    await page.getByRole('button', { name: /save activity/i }).click();

    await expect(page.getByText(/Test activity/i)).toBeVisible();

    // Toggle completion
    const undoButton = page.getByRole('button', { name: /undo/i }).first();
    await undoButton.click();

    // Should show as incomplete
    await expect(page.getByText(/incomplete/i)).toBeVisible();

    // Toggle back
    const completeButton = page.getByRole('button', { name: /complete/i }).first();
    await completeButton.click();

    // Should no longer show incomplete badge
    await expect(page.getByText(/incomplete/i)).not.toBeVisible();
  });

  test('should delete an activity', async ({ page }) => {
    // Log an activity
    await page.getByRole('button', { name: /log activity/i }).click();
    await page.getByLabel(/title/i).fill('Activity to delete');
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /exercise/i }).click();
    await page.getByRole('button', { name: /save activity/i }).click();

    await expect(page.getByText(/Activity to delete/i)).toBeVisible();

    // Set up dialog handler before clicking delete
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('Are you sure');
      dialog.accept();
    });

    // Delete the activity
    await page.getByRole('button', { name: /delete/i }).first().click();

    // Activity should be removed
    await expect(page.getByText(/Activity to delete/i)).not.toBeVisible();
  });

  test('should view calendar', async ({ page }) => {
    // Log an activity first
    await page.getByRole('button', { name: /log activity/i }).click();
    await page.getByLabel(/title/i).fill('Calendar test');
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /health/i }).click();
    await page.getByRole('button', { name: /save activity/i }).click();

    // Go to calendar tab
    await page.getByRole('tab', { name: /calendar/i }).click();

    // Should show calendar with current month
    const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    await expect(page.getByText(currentMonth)).toBeVisible();
  });

  test('should view statistics', async ({ page }) => {
    // Log an activity first
    await page.getByRole('button', { name: /log activity/i }).click();
    await page.getByLabel(/title/i).fill('Stats test');
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /reading/i }).click();
    await page.getByLabel(/duration/i).fill('45');
    await page.getByRole('button', { name: /save activity/i }).click();

    // Go to statistics tab
    await page.getByRole('tab', { name: /statistics/i }).click();

    // Should show stats
    await expect(page.getByText(/overview/i)).toBeVisible();
    await expect(page.getByText(/completed activities/i)).toBeVisible();
    await expect(page.getByText(/categories breakdown/i)).toBeVisible();
  });

  test('should view public profile', async ({ page }) => {
    // Log an activity
    await page.getByRole('button', { name: /log activity/i }).click();
    await page.getByLabel(/title/i).fill('Public activity');
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: /exercise/i }).click();
    await page.getByRole('button', { name: /save activity/i }).click();

    // Click view public profile
    await page.getByRole('link', { name: /view public profile/i }).click();

    // Should open in new tab
    const [newPage] = await Promise.all([
      page.context().waitForEvent('page'),
      page.getByRole('link', { name: /view public profile/i }).click()
    ]);

    await newPage.waitForLoadState();

    // Should show username and activity
    await expect(newPage.getByText(username)).toBeVisible();
    await expect(newPage.getByText(/Public activity/i)).toBeVisible();
  });
});
