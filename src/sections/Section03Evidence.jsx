import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure03EvidenceChain from '../figures/Figure03EvidenceChain'

export default function Section03Evidence() {
  return (
    <Section id="evidence">
      <p className="prose">
        Every answer the simulator gives back is stamped with an{' '}
        <Term name="evidence_id">
          A reference the simulator attaches to each answer it gives, counting up from EV-0001.
          Only simulator answers get one. Nothing the model writes is ever stamped.
        </Term>{' '}
        like EV-0007. That stamp is the whole difference between something that happened and
        something that was said.
      </p>

      <p className="prose">
        Line up the four links of our incident: the ticket blames payment, payment checks out
        healthy, checkout is unhealthy on 2.4.1, and the logs and the deploy history agree the
        failures started when 2.4.1 shipped, 24 minutes ago. That chain is what makes a{' '}
        <Term name="rollback_deployment">
          Putting a service back on its previous release. Here that means 2.4.1 back to 2.4.0, the
          last version known to be good.
        </Term>{' '}
        a reasoned call instead of a coin flip.
      </p>

      <div className="figure-slot">
        <Figure
          number={3}
          caption="Stamp every answer the simulator gives, and let only stamped observations justify a high-risk action. A claim with no id on it, the ticket included, never counts toward the reason an action runs."
          note="Identifiers and values are taken from a recorded run of this incident. The verdict wording is the figure's own."
        >
          <Figure03EvidenceChain />
        </Figure>
      </div>
    </Section>
  )
}
