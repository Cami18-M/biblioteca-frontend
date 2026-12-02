import { By, until } from 'selenium-webdriver'

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173'

const WAIT_TIMEOUT = 20000

export default class LoginPage {
  constructor(driver) {
    this.driver = driver
  }

  get emailInput() {
    return this.driver.findElement(By.id('input-email'))
  }

  get passwordInput() {
    return this.driver.findElement(By.id('input-password'))
  }

  get loginButton() {
    return this.driver.findElement(By.id('btn-login'))
  }

  get errorText() {
    return this.driver.findElement(By.id('login-error'))
  }

  async open() {
    await this.driver.get(`${BASE_URL}/login`)
    await this.driver.wait(until.elementLocated(By.id('input-email')), WAIT_TIMEOUT)
    return this
  }

  async login(email, password) {
    await this.emailInput.sendKeys(email)
    await this.passwordInput.sendKeys(password)
    await this.loginButton.click()
    return this
  }

  async getErrorText() {
    const element = await this.driver.wait(
      until.elementLocated(By.id('login-error')),
      WAIT_TIMEOUT,
    )
    return element.getText()
  }
}
