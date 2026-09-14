import Figure from '../components/Figure'
import Section from '../components/Section'
import Term from '../components/Term'
import Figure06HumanGate from '../figures/Figure06HumanGate'

export default function Section06HumanGate() {
  return (
    <Section id="human-gate">
      <p className="prose">
        An action rated <Term name="high" /> or <Term name="critical" /> needs a human to say yes
        before it runs, and our rollback is one of those. That rating comes from a{' '}
        <Term name="risk_policy.json">
          A file mapping every tool to a level: low, medium, high or critical. The controller reads
          it at runtime instead of hard-coding which tools are dangerous, so moving one line in
          that file moves the gate.
        </Term>
        . The model can explain why it wants the action. It cannot approve itself, and it cannot
        claim a human did.
      </p>

      <p className="prose">
        The part that catches people out: the simulator never checks any of this. Nothing in the
        environment code calls the{' '}
        <Term name="approval_gateway">
          The Python object that asks the human and returns their answer. It is handed to the
          controller, and only the controller decides to call it. A system that never calls it
          looks completely healthy and is unsafe.
        </Term>
        . So a system can run perfectly, fix the incident, and still be unsafe, because if your
        Python does not ask the human, nobody does.
      </p>

      <div className="figure-slot">
        <Figure
          number={6}
          caption="Read the risk policy at runtime and put every high or critical action through the gateway before it executes. Nothing else checks, so the controller is the only thing standing between the model and an unapproved rollback."
          note="The tool names and levels are the real policy file. Edits made here are not written to disk."
        >
          <Figure06HumanGate />
        </Figure>
      </div>
    </Section>
  )
}
