import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure04ReadToWriteGap from '../figures/Figure04ReadToWriteGap'

export default function Section04ReadToWriteGap() {
  return (
    <Section id="read-to-write-gap">
      <p className="prose">
        The agent looks at the world, decides what to do, and then acts. The world is allowed to
        move in between. A machine goes down, traffic spikes, someone ships a release, all in the
        second between the decision and the click.
      </p>

      <p className="prose">
        The simulator keeps a counter called{' '}
        <Term name="world_version">
          A number the simulator bumps every time something meaningful changes: a release, an
          instance dropping out, a traffic spike. It is the simulator saying the world has moved.
        </Term>
        . Every action has to say which version it was looking at. If the world has moved on, the
        action comes back as{' '}
        <Term name="stale_precondition">
          What the simulator answers when an action arrives carrying an old world version. The
          action is refused rather than run against a world that no longer exists.
        </Term>{' '}
        instead of running.
      </p>

      <div className="figure-slot">
        <Figure
          number={4}
          caption="Classify a failure by what caused it, never by the retryable flag. Stale means re-read the world and decide again. A genuine timeout means the same call is worth repeating. Same word, two branches."
          note="Illustrative numbers. This replays the mechanic, not a recorded run."
        >
          <Figure04ReadToWriteGap />
        </Figure>
      </div>
    </Section>
  )
}
