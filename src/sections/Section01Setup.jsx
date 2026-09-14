import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure01TenServices from '../figures/Figure01TenServices'

export default function Section01Setup() {
  return (
    <Section id="setup">
      <p className="prose">
        A shopping platform with ten services, running entirely on one machine. None of it is
        real, and that is the point: a simulator plays the part of the production system, and it
        alone knows which service is actually broken. The agent never reads the simulator
        directly. It asks questions, and it gets answers back.
      </p>

      <p className="prose">
        Our incident: checkout is failing after a deploy. The ticket names payment-service as the{' '}
        <Term name="suspected_service">
          The service the ticket blames. Whoever raised the ticket wrote that down before anyone
          checked anything, so it is a lead rather than a fact. In our incident it is wrong.
        </Term>
        . Treat it as the place the investigation starts, not the place it ends.
      </p>

      <div className="figure-slot">
        <Figure
          number={1}
          caption="Read the ticket as one observation, never as proof. Ask the simulator about the service it blames, and let the answer decide whether the lead is worth following."
          note="The states of payment-service and checkout-service are from the recorded run. The other eight services are illustrative."
        >
          <Figure01TenServices />
        </Figure>
      </div>
    </Section>
  )
}
