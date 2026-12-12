import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import Enquiry from '../components/Enquiry.jsx'

export default function Custom() {
  return (
    <>
      <Meta title="Custom and commissioned type" description="Counter draws custom typefaces and adapts its families for transport systems, interfaces and publishers." path="/custom" jsonLd={[organisation()]} />
      <div className="wrap grid-2">
        <div>
          <PageHead title="Custom work">We draw new typefaces, and adapt our own, for organisations whose type has to work small.</PageHead>
          <div className="copy">
            <h2>What we usually do</h2>
            <ul>
              <li>Extend a family with the characters your languages need.</li>
              <li>Tune a family for one screen, one sign system or one printing process.</li>
              <li>Draw a new face for a transport system, an operating system or a publisher.</li>
            </ul>
            <h2>How it works</h2>
            <p>A first call about sizes and situations; a written brief with a price; drawings tested in your real conditions; delivery as variable fonts you own the right to use without limit.</p>
            <p className="muted">Adaptations take one to three months. New families take a year or more.</p>
          </div>
        </div>
        <div className="section"><Enquiry kind="custom" subject="Custom or commissioned typeface" cta="Start a conversation" /></div>
      </div>
    </>
  )
}
