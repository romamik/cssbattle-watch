import puppeteer, { Browser, Page } from 'puppeteer'
import chokidar from 'chokidar'
import path from 'path'
import fs from 'fs/promises'

const HTML_DIR = path.resolve('html')
const FILE = path.join(HTML_DIR, 'index.html')
const OUTPUT_DIR = path.resolve('screenshots')
const OUTPUT = path.join(OUTPUT_DIR, 'screenshot.png')

const VIEWPORT = { width: 400, height: 300 }
const CLIP = { x: 0, y: 0, width: 400, height: 300 }

async function main(): Promise<void> {
  const browser: Browser = await puppeteer.launch({
    headless: true
  })

  // handle SIGINT and SIGTERM and terminate the script
  async function handleSignal(signalName: string) {
    console.log(`Received ${signalName}, closing...`)
    await browser.close()
    process.exit(0)
  }
  process.on('SIGINT', handleSignal)
  process.on('SIGTERM', handleSignal)

  const page: Page = await browser.newPage()
  await page.setViewport(VIEWPORT)

  async function screenshot(): Promise<void> {
    await page.goto(`file://${FILE}`, {
      waitUntil: 'networkidle0'
    })

    await fs.mkdir(OUTPUT_DIR, { recursive: true })

    await page.screenshot({
      path: OUTPUT,
      clip: CLIP
    })

    console.log('Screenshot updated')
  }

  await screenshot()
  chokidar.watch(`${HTML_DIR}`).on('change', async () => {
    console.log('Changes detected')
    try {
      await screenshot()
    } catch (err) {
      console.error(err)
    }
  })
}

main().catch(console.error)
