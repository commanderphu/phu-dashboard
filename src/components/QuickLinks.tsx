import { homeAssistantLink, musicAssistantLink, workmateLink } from "@/lib/appLinks";

export function QuickLinks() {
  // Workmate öffnet auf Android direkt die App (intent://, Fallback Web) —
  // App-Links dürfen nicht in einem neuen Tab landen, sonst bleibt Chrome hängen.
  const workmate = workmateLink();
  const ha = homeAssistantLink();
  const ma = musicAssistantLink();

  const links: { name: string; url: string; app?: boolean }[] = [
    // Jellyfin entfernt (20.11.2026): lief nirgends mehr, Domain ohne DNS.
    { name: "Workmate", url: workmate.href, app: workmate.isApp },
    { name: "Home Assistant", url: ha.href, app: ha.isApp },
    { name: "Paperless", url: "https://office.phudevelopement.xyz" },
    { name: "Navidrome", url: "https://music.intern.phudevelopement.xyz" },
    { name: "Music Assistant", url: ma.href, app: ma.isApp },
    { name: "Wiki", url: "https://wiki.phudevelopement.xyz" },
    { name: "Forgejo", url: "https://git.phudevelopement.xyz" },
    { name: "GitHub", url: "https://github.com/commanderphu" },
  ];
  return (
    <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
      {links.map((x) => (
        <li key={x.name}>
          <a
            href={x.url}
            target={x.app ? undefined : "_blank"}
            rel="noreferrer"
            className="group flex items-center justify-between rounded-xl border border-border bg-surface px-3 py-2 hover:border-ok/50"
          >
            <span>{x.name}</span>
            <svg
              className="h-4 w-4 opacity-60 group-hover:opacity-100"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M7 17L17 7M10 7h7v7" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
