import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import Enquiry, { CONTACT_EMAIL } from '../components/Enquiry.jsx'

export default function Contact() {
  return (
    <>
      <Meta title="Contact" description="Write to Counter about licences, custom work or anything else." path="/contact" jsonLd={[organisation()]} />
      <div className="wrap grid-2">
        <div>
          <PageHead title="Contact">For licences, custom work, press, or a question about a glyph.</PageHead>
          <div className="copy">
            <p>Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> (a placeholder address: Counter is fictional).</p>
            <p>Studio: Carrer de la Tipografia 9, Valencia. Also fictional.</p>
          </div>
        </div>
        <div className="section"><Enquiry kind="contact" subject="General" cta="Send" /></div>
      </div>
    </>
  )
}
