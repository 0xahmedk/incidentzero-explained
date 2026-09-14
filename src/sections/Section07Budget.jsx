import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure07Budget from '../figures/Figure07Budget'

export default function Section07Budget() {
  return (
    <Section id="budget">
      <p className="prose">
        Four hard ceilings: 14 model requests, 28 tool calls, 2 repeats of the same action, 120
        seconds. They live in{' '}
        <Term name="limits.json">
          The file holding every ceiling: requests, tool calls, repeats and time. The controller
          loads it at startup, so the numbers are configuration rather than code.
        </Term>{' '}
        and they cannot be quietly raised. Retries are not free either. Every retry is another
        request off the top.
      </p>

      <p className="prose">
        A well behaved agent sees the ceiling coming and stops investigating. If an action is
        already justified by what it has, it runs it, verifies, and closes. If nothing is
        justified, it escalates with what it has. Either way it lands on purpose instead of dying
        halfway. One recorded run used 8 requests and 8 tool calls, and still ended{' '}
        <Term name="escalated" />.
      </p>

      <div className="figure-slot">
        <Figure
          number={7}
          caption="Keep the last few requests in reserve. Verification and escalation are local tool calls, so once the run stops asking the model it can still land on a real ending at no extra cost."
          note="The ceilings are the configured ones. The run itself is illustrative, built to reach the warning threshold the way a long investigation would."
        >
          <Figure07Budget />
        </Figure>
      </div>
    </Section>
  )
}
