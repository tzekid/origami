const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');

const course = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const standalone = pathToFileURL(path.resolve(__dirname, '../dist/Origami/Your first folds.html')).href;
const lessons = {dog: 2, cup: 4, mark: 3, fan: 3, teller: 8, house: 7, swan: 8};

async function checkHosted(browser) {
  const page = await browser.newPage({viewport: {width: 320, height: 568}, reducedMotion: 'reduce'});
  const lesson = id => new URL('/lessons/' + id, course).href;
  for (const id of Object.keys(lessons)) {
    for (const ending of ['', '/finish']) {
      await page.goto(lesson(id) + ending);
      const link = page.getByRole('link', {name: 'Print this lesson (PDF)', exact: true});
      assert.equal(await link.getAttribute('href'), '/assets/lesson-' + id + '.pdf');
      assert((await link.boundingBox()).height >= 44);
      if (!ending) {
        const response = await page.request.get(new URL(await link.getAttribute('href'), course).href);
        assert.equal(response.status(), 200);
        assert.match(response.headers()['content-type'], /^application\/pdf\b/);
        assert((await response.body()).toString('ascii', 0, 5) === '%PDF-');
      }
    }
  }
  await page.getByRole('button', {name: 'Mark complete'}).click();
  assert(await page.getByRole('link', {name: 'Print this lesson (PDF)'}).isVisible());
  const plain = await browser.newPage({javaScriptEnabled: false});
  await plain.goto(lesson('cup'));
  assert.equal(await plain.getByRole('link', {name: 'Print this lesson (PDF)'}).getAttribute('href'), '/assets/lesson-cup.pdf');
  await plain.close();
  await page.close();
}

async function checkOffline(browser, name) {
  const page = await browser.newPage({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const networkRequests = [];
  await page.route(/^https?:/, route => {networkRequests.push(route.request().url()); return route.abort();});
  await page.goto(standalone);
  for (const [id, count] of Object.entries(lessons)) {
    await page.goto(standalone + '#lesson/' + id + '/0');
    const before = await page.evaluate(() => localStorage.getItem('paper-folds.v1'));
    // Exercise the real print button while leaving the operating system's print dialog closed.
    await page.evaluate(() => {window.print = () => window.dispatchEvent(new Event('beforeprint'));});
    const print = page.getByRole('button', {name: 'Print this lesson', exact: true});
    await print.focus();
    await page.keyboard.press('Enter');
    await page.emulateMedia({media: 'print'});
    const packet = page.locator('#print-lesson-pages');
    assert(await packet.isVisible());
    assert(!(await page.locator('#app').isVisible()));
    assert.equal(await packet.locator('.sheet').count(), count);
    assert.equal(await packet.locator('h1').count(), 1);
    assert(await packet.getByText('Try it.', {exact: true}).isVisible());
    assert((await packet.locator('article').evaluateAll(nodes => nodes.map(n => n.id))).every(step => step.startsWith('book-step-' + id + '-')));
    if (name === 'Chrome') {
      const evidence = process.env.ORIGAMI_PRINT_EVIDENCE;
      const pdf = await page.pdf({
        path: evidence && path.join(evidence, 'offline-' + id + '.pdf'),
        printBackground: true, preferCSSPageSize: true
      });
      // Chrome emits one uncompressed Page dictionary per printed sheet.
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || [];
      assert.equal(pages.length, count, id + ' printed page count');
    }
    await page.emulateMedia({media: 'screen'});
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    assert.equal(await packet.count(), 0);
    assert(await print.evaluate(el => el === document.activeElement));
    assert.equal(await page.evaluate(() => localStorage.getItem('paper-folds.v1')), before);
  }
  assert.deepEqual(networkRequests, []);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  for (const [name, engine, options] of [['Chrome', chromium, {channel:'chrome'}], ['WebKit', webkit, {}]]) {
    const browser = await engine.launch(options);
    try {
      await checkHosted(browser);
      await checkOffline(browser, name);
      console.log(name + ' passed all seven packet links, offline print selections, keyboard and progress checks.');
    } finally { await browser.close(); }
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
