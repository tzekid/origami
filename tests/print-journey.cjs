const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require(process.env.ORIGAMI_PLAYWRIGHT || 'playwright');

const course = new URL(process.env.ORIGAMI_URL || 'http://127.0.0.1:8747');
const standalone = pathToFileURL(path.resolve(__dirname, '../dist/Origami/Your first folds.html')).href;
const lessons = {dog: 2, cup: 4, mark: 3, fan: 3, teller: 8, house: 7, swan: 8, box: 9};

async function checkHosted(browser) {
  const page = await browser.newPage({viewport: {width: 320, height: 568}, reducedMotion: 'reduce'});
  const lesson = id => new URL('/lessons/' + id, course).href;
  for (const id of Object.keys(lessons)) {
    for (const ending of ['', '/finish']) {
      await page.goto(lesson(id) + ending);
      const link = page.getByRole('link', {name: 'Print this lesson · ' + lessons[id] + ' pages', exact:true});
      const packetPath = '/lessons/' + id + '/print?via=' + (ending ? 'finish' : 'prep');
      assert.equal(await link.getAttribute('href'), packetPath);
      assert((await link.boundingBox()).height >= 44);
      const before = await page.evaluate(() => localStorage.getItem('paper-folds.v1'));
      await link.click();
      assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, packetPath);
      assert.equal(await page.locator('.sheet').count(), lessons[id]);
      assert(await page.getByRole('button', {name:'Print', exact:true}).isVisible());
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const pdf = page.getByRole('link', {name:'Open PDF (new tab)'});
      assert.equal(await pdf.getAttribute('target'), '_blank');
      if (!ending) {
        if (id === 'swan') {
          await page.addScriptTag({path:process.env.ORIGAMI_AXE || require.resolve('axe-core/axe.min.js')});
          const issues=await page.evaluate(async ()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(issue=>issue.id));
          assert.deepEqual(issues, []);
        }
        const response = await page.request.get(new URL(await pdf.getAttribute('href'), course).href);
        assert.equal(response.status(), 200);
        assert.match(response.headers()['content-type'], /^application\/pdf\b/);
        assert.equal((await response.body()).toString('ascii', 0, 5), '%PDF-');
      }
      await page.getByRole('link',{name:ending ? 'Back to finished model' : 'Back to lesson', exact:true}).click();
      await page.waitForURL(lesson(id) + ending);
      assert.equal(await page.evaluate(() => localStorage.getItem('paper-folds.v1')), before);
    }
  }
  await page.getByRole('button', {name: 'Mark complete'}).click();
  assert(await page.getByRole('link', {name: /^Print this lesson/}).isVisible());
  const plain = await browser.newPage({javaScriptEnabled: false});
  await plain.goto(lesson('cup'));
  await plain.getByRole('link', {name:/^Print this lesson/}).click();
  assert.equal(await plain.locator('article').count(), 6);
  assert(await plain.getByRole('link', {name:'Open PDF (new tab)'}).isVisible());
  await plain.getByRole('link', {name:'Back to lesson', exact:true}).click();
  await plain.waitForURL(lesson('cup'));
  await plain.goto(new URL('/guide?from=swan.12',course).href);
  await plain.getByText('Print one lesson', {exact:true}).click();
  await plain.getByRole('link',{name:'Kite-base swan · 8 pages',exact:true}).click();
  await plain.getByRole('link',{name:'Recheck step 8 on page 5',exact:true}).click();
  await plain.getByRole('link',{name:'Back to paper guide'}).click();
  await plain.getByRole('link',{name:'Return to my fold'}).click();
  await plain.waitForURL(lesson('swan') + '/steps/12');

  await page.goto(new URL('/guide?from=swan.12',course).href);
  await page.getByText('Print one lesson', {exact:true}).click();
  await page.getByRole('link',{name:'Kite-base swan · 8 pages',exact:true}).click();
  await page.getByRole('link',{name:'Recheck step 8 on page 5',exact:true}).click();
  assert.equal(new URL(page.url()).hash,'#book-step-swan-8');
  await page.reload();
  await page.getByRole('link',{name:'Back to paper guide'}).click();
  await page.waitForURL(url => url.pathname==='/guide' && url.search==='?from=swan.12');
  await page.getByRole('link',{name:'Return to my fold'}).click();
  assert.equal(new URL(page.url()).pathname,'/lessons/swan/steps/12');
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
    await page.locator('main.detail.' + id + ' h1').waitFor();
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
      console.log(name + ' passed all eight packet links, offline print selections, keyboard and progress checks.');
    } finally { await browser.close(); }
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
