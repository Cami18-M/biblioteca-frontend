import { By, until } from 'selenium-webdriver'

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173'
const WAIT_TIMEOUT = 20000

export default class DashboardPage {
  constructor(driver) {
    this.driver = driver
  }

  get title() {
    return this.driver.findElement(By.id('dashboard-title'))
  }

  get statusMessage() {
    return this.driver.findElement(By.id('status-message'))
  }

  get firstBorrowButton() {
    return this.driver.findElement(By.css('.btn-prestar'))
  }

  get firstReturnButton() {
    return this.driver.findElement(By.css('.btn-devolver'))
  }

  get logoutButton() {
    return this.driver.findElement(By.css('.btn-logout'))
  }

  async waitForLoad() {
    await this.driver.wait(until.elementLocated(By.id('dashboard-title')), WAIT_TIMEOUT)
    return this
  }

  async getTitleText() {
    const element = await this.title
    return element.getText()
  }

  async solicitarPrimerLibro() {
    const button = await this.driver.wait(
      until.elementLocated(By.css('.btn-prestar')),
      WAIT_TIMEOUT,
    )
    await this.driver.wait(until.elementIsEnabled(button), WAIT_TIMEOUT)
    await button.click()
    return this
  }

  async devolverPrimerLibro() {
    const button = await this.driver.wait(
      until.elementLocated(By.css('.btn-devolver')),
      WAIT_TIMEOUT,
    )
    await this.driver.wait(until.elementIsEnabled(button), WAIT_TIMEOUT)
    await button.click()
    return this
  }

  async logout() {
    const button = await this.logoutButton
    await button.click()
    return this
  }

  async waitForUrl(fragment, timeout = WAIT_TIMEOUT) {
    await this.driver.wait(until.urlContains(fragment), timeout)
    return this
  }
}
