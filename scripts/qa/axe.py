"""Runs axe-core (WCAG 2.1 A/AA rules) on every prerendered route at phone and desktop width."""
import asyncio, json, sys
from playwright.async_api import async_playwright
AXE = open('node_modules/axe-core/axe.min.js').read()
async def main():
    routes = [l.split('<loc>')[1].split('</loc>')[0].replace('https://counter-foundry.vercel.app', '') for l in open('dist/sitemap.xml') if '<loc>' in l]
    out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for w in (375, 1366):
            ctx = await b.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce')
            pg = await ctx.new_page()
            for r in routes + ['/nope']:
                await pg.goto('http://localhost:4173' + r, wait_until='networkidle')
                await pg.add_script_tag(content=AXE)
                res = await pg.evaluate("axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}).then(r => r.violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes.slice(0,2).map(n=>n.target.join(' '))]))")
                if res:
                    out[f'{w} {r}'] = res
            await ctx.close()
        await b.close()
    print(json.dumps(out, indent=1) if out else 'no violations')
asyncio.run(main())
