import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure05Endings from '../figures/Figure05Endings'

export default function Section05Endings() {
  return (
    <Section id="five-ways-to-end">
      <p className="prose">
        Every run has to land on one of five{' '}
        <Term name="status">
          The five values a run is allowed to end on. Only resolved claims the incident is over.
          The other four all say, in different words, that the agent stopped without fixing it.
        </Term>
        : <Term name="resolved" />, <Term name="escalated" />, <Term name="aborted" />,{' '}
        <Term name="budget_exhausted" /> or <Term name="failed" />. Only the first claims the
        incident is over, and it is not allowed to be a feeling. It needs a{' '}
        <Term name="verify_recovery">
          The one call that can prove an incident is over. It checks the customer-facing objective
          rather than the single service you happened to touch, and it returns criteria_met true or
          false.
        </Term>{' '}
        result that comes back true, and a close that quotes it.
      </p>

      <p className="prose">
        The trap sits one step earlier. An action can come back{' '}
        <Term name="status: ok">
          What a tool returns when the operation ran. It says nothing about whether the problem
          went away. A restart on the wrong service can return ok and fix nothing.
        </Term>{' '}
        and fix nothing that matters. A restart on the wrong service shaves a number off a graph
        and leaves checkout exactly as broken as it was.
      </p>

      <div className="figure-slot">
        <Figure
          number={5}
          caption="Never let a run close because an action succeeded. It has to verify the customer-facing objective, get a pass, and quote that result when it closes, and the simulator refuses the close otherwise."
          note="The effects and numbers are the ones this incident produces. The controller's refusals are the ones the simulator returns."
        >
          <Figure05Endings />
        </Figure>
      </div>
    </Section>
  )
}
