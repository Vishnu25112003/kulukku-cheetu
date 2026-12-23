import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] })
const page = await browser.newPage(); await page.setViewport({ width: +(process.argv[4]||1200), height: +(process.argv[5]||500) })
page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) console.log('[404]', r.url()) })
page.on('pageerror', e => console.log('[err]', e.message))
await page.goto('http://localhost:5199/' + process.argv[2])
console.log(JSON.stringify(await page.evaluate(() => window.ready)))
await page.screenshot({ path: process.argv[3] })
await browser.close()
