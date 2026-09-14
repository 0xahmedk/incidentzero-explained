import Footer from './components/Footer'
import Hero from './components/Hero'
import Legend from './components/Legend'
import SiteHeader from './components/SiteHeader'

import FigureWorkflow from './figures/FigureWorkflow'
import Section01Setup from './sections/Section01Setup'
import Section02OneRule from './sections/Section02OneRule'
import Section03Evidence from './sections/Section03Evidence'
import Section04ReadToWriteGap from './sections/Section04ReadToWriteGap'
import Section05Endings from './sections/Section05Endings'
import Section06HumanGate from './sections/Section06HumanGate'
import Section07Budget from './sections/Section07Budget'
import Section08Graded from './sections/Section08Graded'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteHeader />

      <main id="main">
        <Hero />

        <div className="figure-slot">
          <FigureWorkflow />
        </div>

        <div className="figure-slot">
          <Legend />
        </div>

        <Section01Setup />
        <Section02OneRule />
        <Section03Evidence />
        <Section04ReadToWriteGap />
        <Section05Endings />
        <Section06HumanGate />
        <Section07Budget />
        <Section08Graded />
      </main>

      <Footer />
    </>
  )
}
