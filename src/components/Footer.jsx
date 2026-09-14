const REFERENCES = [
  {
    label: 'Google Cloud, AI in SRE',
    href: 'https://cloud.google.com/blog/products/devops-sre/how-google-sre-is-using-agentic-ai-to-improve-operations/',
  },
  {
    label: 'Microsoft Azure, SRE Agent',
    href: 'https://azure.microsoft.com/en-us/products/sre-agent',
  },
  {
    label: 'Groq, tool use overview',
    href: 'https://console.groq.com/docs/tool-use/overview',
  },
  {
    label: 'Groq, rate limits',
    href: 'https://console.groq.com/docs/rate-limits',
  },
]

const REACH = [
  { label: 'Portfolio', href: 'https://0xahmedk.github.io/me' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/0xahmedkhan' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__body">
        <p className="footer__disclaimer">
          IncidentZero is a coursework problem from Agentic Artificial Intelligence, Fall 2026,
          FAST-NUCES Islamabad. The scenario, the terminology and every number on this page come
          from that assignment statement and from a recorded run of the implementation. The
          explanation around them is this page's own.
        </p>
        <p className="footer__links">
          {REFERENCES.map((reference, index) => (
            <span key={reference.href}>
              {index > 0 ? ' · ' : ''}
              <a href={reference.href} target="_blank" rel="noreferrer noopener">
                {reference.label}
              </a>
            </span>
          ))}
        </p>
        <p>Every figure on this page is hand-built SVG or canvas.</p>

        {/* The last thing on the page, and the only part of it about a person. It is deliberately
            plain: no card, no accent, nothing that competes with the sign-off above it. */}
        <div className="signoff">
          {/* Empty alt: the name is right underneath it, so announcing the portrait as well would
              just make a screen reader say who this is twice. */}
          <img
            className="signoff__avatar"
            src="./ahmed.png"
            alt=""
            width="48"
            height="48"
            loading="lazy"
            decoding="async"
          />
          <p className="signoff__name">Ahmed Khan</p>
          <p className="signoff__body">
            Software engineer working across DevOps and AI systems. He writes about AI software
            engineering, and about what it takes to build it, ship it and keep it running.
          </p>
          <p className="signoff__links">
            {REACH.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noreferrer noopener">
                {link.label}
              </a>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}
