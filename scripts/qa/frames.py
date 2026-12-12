"""Frame-time and behaviour checks, imported by measure.py."""
import statistics

DRAG_JS = """async ([sel, from, to, ms]) => {
  const el = document.querySelector(sel); const t0 = performance.now(); const d = []; let last = t0;
  return new Promise(res => { function f(now) { d.push(now - last); last = now;
    const t = Math.min(1, (now - t0) / ms); const v = t < 0.5 ? from + (to - from) * t * 2 : to - (to - from) * (t - 0.5) * 2;
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }));
    if (t < 1) requestAnimationFrame(f); else res(d.slice(3)); } requestAnimationFrame(f); }) }"""

WATCH_JS = """async (ms) => { const d = []; let last = performance.now(); const t0 = last;
  return new Promise(res => { function f(now) { d.push(now - last); last = now; if (now - t0 < ms) requestAnimationFrame(f); else res(d.slice(2)); } requestAnimationFrame(f); }) }"""


def summarise(d):
    d = sorted(d)
    return {'frames': len(d), 'median_ms': round(statistics.median(d), 1), 'p95_ms': round(d[int(len(d) * 0.95) - 1], 1),
            'over_20ms_pct': round(100 * sum(x > 20 for x in d) / len(d), 1)}


async def frames(b, page_with, base):
    out = {}
    for cpu in (4, 6):
        ctx = await b.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
        pg, cdp, _ = await page_with(ctx, throttle=False)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
        await pg.goto(base + '/tester', wait_until='networkidle')
        await pg.wait_for_timeout(1500)
        out[f'tester_size_drag_300px_cpu{cpu}x'] = summarise(await pg.evaluate(DRAG_JS, ['#t-size', 700, 1000, 3000]))
        await pg.fill('.ess input.num', '200'); await pg.keyboard.press('Enter')
        await pg.wait_for_timeout(300)
        out[f'tester_weight_drag_200px_cpu{cpu}x'] = summarise(await pg.evaluate(DRAG_JS, ['#ax-wght', 100, 900, 3000]))
        lite = await pg.evaluate("document.querySelector('.stage').dataset.lite")
        out[f'tester_lite_mode_engaged_cpu{cpu}x'] = lite
        for slug in ('tramo', 'cruce', 'pauta'):
            await pg.goto(base + f'/typefaces/{slug}', wait_until='load')
            out[f'bigword_sweep_{slug}_cpu{cpu}x'] = summarise(await pg.evaluate(WATCH_JS, 3200))
        await ctx.close()
        print('frames cpu', cpu, {k: v for k, v in out.items() if f'cpu{cpu}x' in k}, flush=True)
    return out


async def misc(b, page_with, base):
    out = {}
    # Reading measure: characters per line of the journal's first paragraph
    for w in (375, 1366):
        ctx = await b.new_context(viewport={'width': w, 'height': 900})
        pg = await ctx.new_page()
        await pg.goto(base + '/journal/why-we-start-at-nine-pixels', wait_until='networkidle')
        out[f'journal_chars_per_line_{w}px'] = await pg.evaluate("""() => { const p = document.querySelector('.prose p');
          const r = document.createRange(); r.selectNodeContents(p); const tops = new Set([...r.getClientRects()].map(x => Math.round(x.top)));
          return Math.round(p.textContent.length / tops.size) }""")
        await ctx.close()
    # Characters page: long tasks while the largest glyph set renders (4x CPU)
    ctx = await b.new_context(viewport={'width': 375, 'height': 812})
    pg, cdp, _ = await page_with(ctx, throttle=False)
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    await pg.add_init_script("window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration))).observe({type:'longtask',buffered:true})")
    await pg.goto(base + '/typefaces/rotulo/characters', wait_until='networkidle')
    await pg.wait_for_timeout(1500)
    out['characters_rotulo'] = await pg.evaluate("({glyphs: document.querySelectorAll('.glyph').length, longtasks_ms: window.__lt.map(Math.round)})")
    t = await pg.evaluate("""async () => { const i = document.querySelector('#gq'); const t0 = performance.now();
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'a');
      i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return [Math.round(performance.now() - t0), document.querySelectorAll('.glyph').length] }""")
    out['characters_rotulo_search_a'] = {'ms_to_next_frame': t[0], 'matches': t[1]}
    await ctx.close()
    # JavaScript disabled: does a specimen still show its typeface?
    ctx = await b.new_context(viewport={'width': 375, 'height': 812}, java_script_enabled=False)
    pg = await ctx.new_page()
    await pg.goto(base + '/typefaces/glosa', wait_until='networkidle')
    await pg.screenshot(path='scripts/qa/nojs-glosa.png')
    out['nojs_glosa_fonts_loaded'] = [f for f in await pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)")]
    await ctx.close()
    # URL round trip
    ctx = await b.new_context(viewport={'width': 1366, 'height': 900})
    pg = await ctx.new_page()
    await pg.goto(base + '/tester', wait_until='networkidle')
    await pg.click('.faces button:has-text("Cruce")')
    await pg.fill('.ess input.num', '33'); await pg.keyboard.press('Enter')
    await pg.click('button:has-text("Tabular figures")')
    await pg.click('button:has-text("Inverted")')
    await pg.select_option('#t-compare', 'glosa')
    await pg.wait_for_timeout(500)
    url = pg.url
    pg2 = await ctx.new_page()
    await pg2.goto(url, wait_until='networkidle')
    await pg2.wait_for_timeout(400)
    out['url_roundtrip'] = await pg2.evaluate("""() => ({ len: location.search.length,
      face: document.querySelector('.faces [aria-checked=true]').textContent, size: document.querySelector('.ess input.num').value,
      features: [...document.querySelectorAll('.feat button[aria-pressed=true] .tag')].map(e => e.textContent), inverted: document.querySelector('.tester').dataset.invert,
      panes: document.querySelectorAll('.pane').length })""")
    # Memory: 60 s of continuous dragging in the tester
    cdp = await ctx.new_cdp_session(pg2)
    await cdp.send('HeapProfiler.collectGarbage')
    before = (await cdp.send('Runtime.getHeapUsage'))['usedSize']
    for _ in range(20):
        await pg2.evaluate("""async () => { const el = document.querySelector('#t-size'); for (let i = 0; i < 90; i++) {
          el.value = 300 + (i * 37) % 700; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change'));
          await new Promise(r => requestAnimationFrame(r)) } }""")
    await cdp.send('HeapProfiler.collectGarbage')
    after = (await cdp.send('Runtime.getHeapUsage'))['usedSize']
    out['tester_heap_mb_before_after_1800_drag_frames'] = [round(before / 1e6, 2), round(after / 1e6, 2)]
    # Glyph search across families
    await pg2.goto(base + '/search?q=%C5%8B', wait_until='networkidle')
    await pg2.wait_for_timeout(800)
    out['search_eng_hits'] = await pg2.evaluate("[...document.querySelectorAll('.glyph-hits li')].map(l=>l.textContent)")
    await ctx.close()
    print('misc', out, flush=True)
    return out


SWAP_JS = """async ([real, fb, raw]) => {
  await document.fonts.load(`400 16px "${real}"`, 'abc');
  const run = async (from) => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;top:0;width:340px;background:white;z-index:99';
    box.innerHTML = `<p style="margin:0;font:400 17px/normal ${from};">The council published its revised timetable on Thursday, two weeks later than promised. Most of the changes are small: a bus that leaves four minutes earlier, a tram that no longer stops at the market after nine.</p><div style="height:40px;background:#888">below</div>`;
    document.body.appendChild(box);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const p = box.firstChild; const before = p.getBoundingClientRect();
    let cls = 0; const po = new PerformanceObserver(l => l.getEntries().forEach(e => cls += e.value)); po.observe({ type: 'layout-shift' });
    p.style.fontFamily = `'${real}'`;
    await new Promise(r => setTimeout(r, 200)); po.disconnect();
    const after = p.getBoundingClientRect(); box.remove();
    return { height_before: Math.round(before.height), height_after: Math.round(after.height), cls: +cls.toFixed(4) };
  };
  return { raw_fallback: await run(raw), metric_matched_fallback: await run(`'${fb}'`) };
}"""


async def swap_harness(b, base):
    """Brief 0.5/3.4: the same paragraph swapped from fallback to real font, with
    and without metric overrides. line-height: normal, so metrics matter."""
    out = {}
    ctx = await b.new_context(viewport={'width': 375, 'height': 812})
    pg = await ctx.new_page()
    for slug, name, raw in (('tramo', 'Tramo', 'Times New Roman, Liberation Serif, serif'), ('cruce', 'Cruce', 'Arial, Liberation Sans, sans-serif'),
                            ('pauta', 'Pauta', 'Arial, Liberation Sans, sans-serif'), ('glosa', 'Glosa', 'Times New Roman, Liberation Serif, serif'),
                            ('rotulo', 'Rótulo', 'Arial, Liberation Sans, sans-serif'), ('ui', 'Counter UI', 'Arial, Liberation Sans, sans-serif')):
        await pg.goto(base + (f'/typefaces/{slug}' if slug != 'ui' else '/about'), wait_until='networkidle')
        out[slug] = await pg.evaluate(SWAP_JS, [name, f'{name} Fallback', raw])
    await ctx.close()
    print('swap', out, flush=True)
    return out
