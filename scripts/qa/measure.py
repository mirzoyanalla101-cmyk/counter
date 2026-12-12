"""Measurements quoted in TYPE.md, DESIGN.md, MOTION.md and the README.

  node scripts/serve.mjs &        # serves dist/ like Vercel
  python3 scripts/qa/measure.py   # needs Playwright + Chrome

Emulates a slow phone: 375x812, 4x CPU slowdown, ~1.6 Mbps / 150 ms network.
These are emulations on a desktop machine, not a real cheap phone; the README
says which numbers still need checking on a real device.
"""
import asyncio, json, re, sys
from playwright.async_api import async_playwright

BASE = 'http://localhost:4173'
CHROME = '/usr/bin/google-chrome'
OUT = {}

CLS_JS = """() => new Promise(res => { let v = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value })
  .observe({ type: 'layout-shift', buffered: true }); setTimeout(() => res(v), 300) })"""
LCP_JS = """() => new Promise(res => { let v = 0; new PerformanceObserver(l => { const e = l.getEntries(); v = e[e.length - 1].startTime })
  .observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => res(v), 300) })"""


async def page_with(ctx, throttle=True, font_delay=0, strip_overrides=False):
    pg = await ctx.new_page()
    cdp = await ctx.new_cdp_session(pg)
    if throttle:
        await cdp.send('Network.enable')
        await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150,
                       'downloadThroughput': 1.6e6 / 8, 'uploadThroughput': 0.75e6 / 8})
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    fonts = []
    pg.on('request', lambda r: fonts.append(r.url.split('/fonts/')[1]) if r.url.endswith('.woff2') else None)
    if font_delay:
        async def delay(route):
            await asyncio.sleep(font_delay / 1000)
            await route.continue_()
        await pg.route('**/*.woff2', delay)
    if strip_overrides:
        async def strip(route):
            resp = await route.fetch()
            body = await resp.text()
            body = re.sub(r'(size-adjust|ascent-override|descent-override|line-gap-override):[^;]+;', '', body)
            await route.fulfill(response=resp, body=body)
        await pg.route('**/assets/*.css', strip)
    return pg, cdp, fonts


async def basics(b):
    """Font files per page, CLS with and without metric overrides, LCP."""
    rows = {}
    paths = ['/', '/typefaces', '/typefaces/tramo', '/typefaces/cruce', '/typefaces/pauta', '/typefaces/glosa',
             '/typefaces/rotulo', '/tester', '/journal/why-we-start-at-nine-pixels', '/licensing', '/typefaces/tramo/characters']
    for path in paths:
        row = {}
        for label, strip in (('with_overrides', False), ('without_overrides', True)):
            ctx = await b.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
            pg, cdp, fonts = await page_with(ctx, throttle=False, font_delay=900, strip_overrides=strip)
            await pg.goto(BASE + path, wait_until='load')
            await pg.wait_for_timeout(2500)
            row['cls_' + label] = round(await pg.evaluate(CLS_JS), 4)
            if not strip:
                row['font_files'] = sorted(set(fonts))
            await ctx.close()
        ctx = await b.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
        pg, cdp, fonts = await page_with(ctx, throttle=True)
        await pg.goto(BASE + path, wait_until='load')
        await pg.wait_for_timeout(1500)
        row['lcp_ms_throttled'] = round(await pg.evaluate(LCP_JS))
        row['cls_throttled'] = round(await pg.evaluate(CLS_JS), 4)
        await ctx.close()
        rows[path] = row
        print(path, row, flush=True)
    OUT['pages'] = rows


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        which = sys.argv[1:] or ['basics', 'frames', 'misc']
        if 'basics' in which:
            await basics(b)
        if 'frames' in which or 'misc' in which:  # noqa
            from frames import frames, misc  # same folder
            if 'frames' in which:
                OUT['frames'] = await frames(b, page_with, BASE)
            if 'misc' in which:
                OUT['misc'] = await misc(b, page_with, BASE)
        if 'swap' in which:
            from frames import swap_harness
            OUT['swap'] = await swap_harness(b, BASE)
        await b.close()
    prev = {}
    try:
        prev = json.load(open('scripts/qa/results.json'))
    except Exception:
        pass
    prev.update(OUT)
    json.dump(prev, open('scripts/qa/results.json', 'w'), indent=1)


if __name__ == '__main__':
    asyncio.run(main())
