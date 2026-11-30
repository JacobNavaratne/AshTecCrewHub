/**
 * Ticket 51f0f44c: announcements carried links, and the links were dead text.
 * Everything the noticeboard prints in an announcement body goes through this,
 * so a URL someone pasted is something you can actually press.
 */
const URL_RE = /((?:https?:\/\/|www\.)[^\s<>()]+[^\s<>().,;:!?'"])/gi;

export function Linkified({ text, className }: { text: string; className?: string }) {
  const parts = text.split(URL_RE);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const href = part.toLowerCase().startsWith('www.') ? `https://${part}` : part;
        return (
          <a
            key={`${part}-${i}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words underline underline-offset-2 decoration-1 hover:decoration-2"
          >
            {part}
          </a>
        );
      })}
    </span>
  );
}

export default Linkified;
