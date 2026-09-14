import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure02GatePipeline from '../figures/Figure02GatePipeline'

export default function Section02OneRule() {
  return (
    <Section id="one-rule">
      <p className="prose">
        One idea holds the whole system up: the model proposes, and Python decides. The model can
        read evidence, guess what went wrong and ask for a tool to run. It never gets a say in
        whether its own request is allowed.
      </p>

      <p className="prose">
        Between the model and the world sits a gate. A proposed{' '}
        <Term name="tool_call">
          One request for the agent to do something: read a metric, restart a service, roll back a
          release. The model writes it. Python is the only thing that can run it.
        </Term>{' '}
        is checked against the schema, then for approval if the action is risky, then for
        repetition, then for budget. Fail any one of those and it never reaches the simulator, and
        the model is told why.
      </p>

      <div className="figure-slot">
        <Figure
          number={2}
          caption="Put a gate in front of the world that every proposal has to pass. An invented tool, a malformed argument, a denied approval or a spent budget all stop there, and the model is told which one stopped it."
          note="Illustrative calls. The gate order and the replies are the ones the controller actually produces."
        >
          <Figure02GatePipeline />
        </Figure>
      </div>
    </Section>
  )
}
