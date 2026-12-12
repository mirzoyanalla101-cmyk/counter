import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import Enquiry from '../components/Enquiry.jsx'

export default function Trials() {
  return (
    <>
      <Meta title="Trial fonts" description="How to get a Counter trial font to test in your own layouts before licensing." path="/trials" jsonLd={[organisation()]} />
      <div className="wrap grid-2">
        <div>
          <PageHead title="Trial fonts">Test a face in your own layouts before you buy it.</PageHead>
          <div className="copy">
            <p>A real foundry would send a trial: every family in desktop format, limited to the basic Latin alphabet, licensed for presentations and pitches but not for anything published.</p>
            <p><strong>Counter sends nothing.</strong> The typefaces on this site belong to their designers and are shown here as placeholders; handing them out as Counter trials would be redistributing their work under our name. If you need the fonts themselves, every one is free from its designer under the SIL Open Font License: the links are in the footer.</p>
            <p>The form works and shows what a trial request would ask for. Submitting it sends the message; nothing is sent back.</p>
          </div>
        </div>
        <div className="section"><Enquiry kind="trial" subject="Trial fonts, all families" cta="Request a trial" /></div>
      </div>
    </>
  )
}
