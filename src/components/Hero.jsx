export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <h1 className="hero__title" id="hero-title">
        The control layer between a model's tool call and a production change
      </h1>

      <p className="prose hero__standfirst">
        One agent reads an incident ticket, works out what is wrong, decides what to do and does
        it. Everything below is about the code that decides whether any of that is allowed to
        happen.
      </p>

      <p className="prose hero__body">
        The agent can be confidently wrong about the cause. The world can change underneath it
        between the decision and the action. An action can succeed and fix nothing. Some actions
        need a human to approve them first, and the run can run out of budget halfway through.
        None of that is solved by asking the model to be careful. It is solved in the Python
        around it: the model proposes, and the code decides.
      </p>

      <p className="hero__meta">
        The page follows one incident from start to finish: checkout failing after a deploy. Every
        number on it comes from a recorded run of the agent working through that incident.
      </p>
    </section>
  )
}
