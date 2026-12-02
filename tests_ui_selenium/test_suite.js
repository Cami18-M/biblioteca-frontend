import { Builder, By, until } from 'selenium-webdriver'
import { Options } from 'selenium-webdriver/edge.js'
import LoginPage from './pages/LoginPage.js'
import DashboardPage from './pages/DashboardPage.js'


const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173'
const EMAIL = process.env.E2E_EMAIL || 'admin@biblioteca.com'
const PASSWORD = process.env.E2E_PASSWORD || 'Admin1234'

const WAIT_TIMEOUT = 20000

if (!process.env.E2E_EMAIL || !process.env.E2E_PASSWORD) {
  console.warn(
    '[aviso] No se definieron E2E_EMAIL / E2E_PASSWORD. Se usarán credenciales ' +
      'por defecto; si el login exitoso falla, exporta las variables correctas.',
  )
}

const results = []

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

async function test(name, fn) {
  try {
    await fn()
    results.push({ name, ok: true })
    console.log(`  \u2713 ${name}`)
  } catch (err) {
    results.push({ name, ok: false, error: err })
    console.error(`  \u2717 ${name}`)
    console.error(`      -> ${err.message}`)
  }
}

async function main() {
  try {
    const res = await fetch(BASE_URL)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
  } catch {
    console.error(
      `\n[error] No se pudo contactar con el frontend en ${BASE_URL}.\n` +
        '        Levanta el servidor con: npm run dev\n',
    )
    process.exit(2)
  }

  const options = new Options()
  const driver = await new Builder()
    .forBrowser('MicrosoftEdge')
    .setEdgeOptions(options)
    .build()

  const loginPage = new LoginPage(driver)
  const dashboardPage = new DashboardPage(driver)

  console.log('\n=== Suite de regresión E2E (Selenium + POM) ===\n')

  try {
    await test('(a) Login fallido muestra mensaje de error', async () => {
      await loginPage.open()
      await loginPage.login('correo@invalido.com', 'contrasena-incorrecta')
      const error = await loginPage.getErrorText()
      assert(
        error && error.trim().length > 0,
        'No se mostró ningún mensaje de error en el login fallido.',
      )
      console.log(`        mensaje de error: "${error.trim()}"`)
    })

    await test('(b) Login exitoso redirige al dashboard', async () => {
      await loginPage.open()
      await loginPage.login(EMAIL, PASSWORD)
      await dashboardPage.waitForLoad()
      await dashboardPage.waitForUrl('/dashboard')
      const title = await dashboardPage.getTitleText()
      assert(title === 'Catálogo de Libros', `Título inesperado: "${title}"`)
    })

    await test('(c) Catálogo, préstamo y devolución', async () => {
      const title = await dashboardPage.getTitleText()
      assert(title === 'Catálogo de Libros', `Título inesperado: "${title}"`)

      await dashboardPage.solicitarPrimerLibro()
      await driver.wait(
        until.elementTextContains(By.id('status-message'), 'Préstamo registrado'),
        WAIT_TIMEOUT,
      )

      await dashboardPage.devolverPrimerLibro()
      await driver.wait(
        until.elementTextContains(By.id('status-message'), 'Devolución registrada'),
        WAIT_TIMEOUT,
      )
    })

    await test('(d) Cierre de sesión redirige a /login', async () => {
      await dashboardPage.logout()
      await dashboardPage.waitForUrl('/login')
      const current = await driver.getCurrentUrl()
      assert(current.includes('/login'), `No redirigió a /login: ${current}`)
    })
  } finally {
    await driver.quit()
  }

  const passed = results.filter((r) => r.ok).length
  const failed = results.length - passed

  console.log('\n=== Resumen ===')
  console.log(`  Aprobadas: ${passed}`)
  console.log(`  Fallidas : ${failed}`)
  console.log(`  Total    : ${results.length}`)

  process.exitCode = failed === 0 ? 0 : 1
}

main().catch((err) => {
  console.error('\n[error fatal]', err)
  process.exitCode = 1
})
