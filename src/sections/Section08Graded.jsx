import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure08Trace from '../figures/Figure08Trace'

export default function Section08Graded() {
  return (
    <Section id="graded">
      <p className="prose">
        Almost none of this is about writing a better prompt. The things that decide whether the
        system survives are all in the Python wrapped around the model: the gate that refuses a
        bad call, the budget that stops it, and the rules about when a run is allowed to end.
      </p>

      <p className="prose">
        Three things went wrong in this build that no offline test could have caught, because none
        of them were logic errors. Retrying a malformed response just produced the same broken
        response again. Charging a human's thinking time to the agent's clock killed a run that had
        already fixed the incident. And wrapping a run up safely is sometimes a decision the
        controller has to make on its own.
      </p>

      <div className="figure-slot">
        <Figure
          number={8}
          caption="Change the request instead of repeating it, stop charging a human's thinking time to the agent's clock, and let the controller wrap up near the ceiling. It can stop asking, but it cannot invent a recovery."
          note="The three failures and their fixes come from the implementation notes."
        >
          <Figure08Trace />
        </Figure>
      </div>

      <p className="prose">
        That last one is the strongest objection to the whole design, so it belongs here rather
        than in a footnote. The controller is allowed to close an incident the model never asked
        it to close. In what sense is that still an agent?
      </p>

      <p className="prose">
        The permission is narrow. It only fires when the remaining budget has dropped to its
        warning threshold, or the clock is nearly spent. It cannot invent a recovery: it runs the
        same <Term name="verify_recovery" /> the model would have run, and it only closes if{' '}
        <Term name="criteria_met" /> comes back true, quoting the same evidence id. What it can do
        is stop asking. The alternative is throwing away a fix that already happened, because the
        model spent its last request on a paragraph. Every time that path is taken, the trace
        records why.
      </p>
    </Section>
  )
}
