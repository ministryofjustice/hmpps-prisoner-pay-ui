import { expect, type Locator, type Page } from '@playwright/test'
import AbstractPage from '../abstractPage'

export default class ConfirmedAddPrisonerPage extends AbstractPage {
  readonly header: Locator

  private constructor(page: Page, heading: string) {
    super(page)
    this.header = page.locator('h1', { hasText: heading })
  }

  static async verifyOnPage(
    page: Page,
    heading = 'Long-term sick status confirmed',
  ): Promise<ConfirmedAddPrisonerPage> {
    const confirmedAddPrisonerPage = new ConfirmedAddPrisonerPage(page, heading)
    await expect(confirmedAddPrisonerPage.header).toBeVisible()
    return confirmedAddPrisonerPage
  }
}
