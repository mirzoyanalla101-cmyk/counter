import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import Calculator from '../components/Calculator.jsx'
import { families } from '../lib/families.js'
import { LICENCES, euro } from '../lib/pricing.js'

export default function Licensing() {
  return (
    <>
      <Meta title="Licensing" description="Counter licences: desktop, web or app, one number each, paid once. Work out your price in thirty seconds." path="/licensing" jsonLd={[organisation()]} />
      <div className="wrap">
        <PageHead title="Licensing">Choose desktop, web or app, give one number, and you have a price. You pay once, and it does not expire.</PageHead>
        <Calculator />
        <section className="section">
          <h2>The whole price list</h2>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Price list, scrolls sideways">
            <table className="price-table tnum">
              <caption className="visually-hidden">Prices in euros for every family and tier</caption>
              <thead>
                <tr><th scope="col">Licence and tier</th>{families.map((f) => <th key={f.slug} scope="col">{f.name}</th>)}</tr>
              </thead>
              <tbody>
                {Object.values(LICENCES).flatMap((l) => l.tiers.map((t) => (
                  <tr key={l.label + t.upTo}>
                    <th scope="row">{l.label}, {t.label}</th>
                    {families.map((f) => <td key={f.slug}>{euro(Math.round(f.basePrice * t.x))}</td>)}
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="section copy">
          <h2>What the three licences mean</h2>
          <p><strong>Desktop</strong>: install the fonts on your organisation's computers, counted by the people who use them. Anything you make with them, printed or exported as images and PDFs, is covered.</p>
          <p><strong>Web</strong>: self-host the web fonts on one website, counted by monthly visitors in your own analytics. Subdomains are included; a second site is a second licence.</p>
          <p><strong>App</strong>: embed the fonts in an app, on any number of platforms and devices, counted by apps.</p>
          <p>Every licence is perpetual and includes updates. You may not pass the font files outside your organisation. Broadcast, logos you will register as trademarks, and anything beyond the last tier: ask, and we reply with a figure in two working days.</p>
        </section>
      </div>
    </>
  )
}
