import { Fragment, type ReactNode } from "react";

/** Inline: **bold** and [text](https://link). Everything else is escaped text. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index} className="font-medium text-white">{m[1]}</strong>);
    else out.push(<a key={m.index} href={m[3]} {...(m[3].startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{m[2]}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Minimal, safe renderer for admin-authored content: paragraphs, "## " / "### "
 * headings and "- " lists. No raw HTML is ever injected.
 */
export function RichText({ source, className = "prose-lux" }: { source: string; className?: string }) {
  const blocks = source.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (!lines.length) return null;
        if (lines[0].startsWith("### ")) return <h3 key={i}>{lines[0].slice(4)}</h3>;
        if (lines[0].startsWith("## "))
          return (
            <Fragment key={i}>
              <h2>{lines[0].slice(3)}</h2>
              {lines.length > 1 && (lines.slice(1).every((l) => l.startsWith("- ")) ? <ul>{lines.slice(1).map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul> : <p>{inline(lines.slice(1).join(" "))}</p>)}
            </Fragment>
          );
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        return <p key={i}>{inline(lines.join(" "))}</p>;
      })}
    </div>
  );
}
