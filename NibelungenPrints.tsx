import * as React from "react"
import { addPropertyControls } from "framer"

const BASE = "https://raw.githubusercontent.com/nabilrahman/nibelungen-prints/main/"

type Size = { key: string; label: string; use: string; w: number; h: number; print: string }

const SIZES: Size[] = [
    { key: "phone", label: "Phone & web", use: "Wallpaper, social posts, slides", w: 1080, h: 1440, print: "Prints sharp up to 3.5 × 4.75 in" },
    { key: "small-print", label: "Photo print", use: "4 × 6, 5 × 7, cards and small prints", w: 1800, h: 2400, print: "Sharp up to 6 × 8 in" },
    { key: "a4-frame", label: "Framed print", use: "A4, Letter, 8 × 10, 9 × 12 frames", w: 2700, h: 3600, print: "Sharp up to 9 × 12 in" },
    { key: "large-print", label: "Poster", use: "A3, A2, 16 × 20, 18 × 24", w: 4500, h: 6000, print: "Sharp up to 15 × 20 in · 22 × 30 in for posters" },
    { key: "billboard", label: "Banner & mural", use: "Banners, murals, vertical billboards, large canvas", w: 6912, h: 9216, print: "23 × 31 in up close · 11 × 15 ft from a distance" },
]

type Work = { slug: string; title: string; on: string; sub: string; note: string }

const WORKS: Work[] = [
    { slug: "nibelungen-siegfried", title: "Siegfried and the Dragon", on: "Sîvrit", sub: "The dragon-slayer", note: "Siegfried killed a dragon and bathed in its blood, which made his skin hard as horn. But a linden leaf fell between his shoulders, and that one place stayed open to a blade." },
    { slug: "nibelungen-hagen", title: "Hagen Sinks the Treasure", on: "Hagene von Tronege", sub: "The king’s vassal", note: "After killing Siegfried, Hagen took the Nibelung treasure from Kriemhild so she could not buy followers with it, and sank it in the Rhine at Lochheim. The kings swore never to tell where it lay." },
    { slug: "nibelungen-volker", title: "Volker Keeps Watch", on: "Volkêr von Alzeye", sub: "The minstrel knight", note: "At Etzel’s court the Burgundians slept knowing an attack was coming. Volker sat at the hall door with his fiddle and played them to sleep, then kept watch with Hagen, and the armed Huns who came by night turned back." },
    { slug: "nibelungen-rudiger", title: "Rüdiger’s Shield", on: "Rüedegêr von Bechelâren", sub: "The margrave", note: "Bound by oath to Etzel and by friendship to the Burgundians, Rüdiger had to fight his guests. Before the fight he gave Hagen his own shield, and then he fell." },
]

const SANS = "'Atkinson Hyperlegible', system-ui, sans-serif"
const SERIF = "'Cormorant Garamond', Georgia, serif"
const SHARE_TEXT = "Paintings of the Nibelungenlied, free to download and print: https://nabilrahman.com/nibelungen"

// Fresco plaster ground, ink text, Rhinegold accent
const C = {
    bg: "#EEEAE0",
    surface: "#E1DCCF",
    line: "rgba(30,30,40,0.14)",
    text: "#1E1F26",
    muted: "#555761",
    accent: "#8A6A1E"
}

const ICONOGRAPHY: { h: string; t: string }[] = [
    { h: "Linden leaf", t: "The leaf that stuck between Siegfried’s shoulders as he bathed in dragon’s blood. Kriemhild sewed a cross on his coat to mark the spot, and Hagen struck there." },
    { h: "Dragon’s blood", t: "It made Siegfried’s skin as hard as horn. The poem mentions the dragon only in passing; the full fight is told in older Norse sources." },
    { h: "Tarnkappe", t: "Siegfried’s cloak of invisibility, won from the dwarf Alberich. Wearing it, he secretly helped Gunther win Brünhild." },
    { h: "Balmung", t: "Siegfried’s sword. After his death Hagen carried it, and at the end Kriemhild took it from him and beheaded him with it." },
    { h: "Nibelung treasure", t: "The hoard Siegfried won from the Nibelung kings. Twelve wagons, going three times a day for four days and nights, were needed to carry it from its mountain." },
    { h: "The Rhine", t: "Worms on the Rhine was the Burgundian royal seat. Hagen sank the treasure in the river at Lochheim, and it was never found." },
    { h: "Fiddle", t: "Volker’s fiedel, played with a bow. The poem calls him a fiddler who fought as well as he played." },
    { h: "Etzel’s hall", t: "Etzel is the poem’s name for Attila the Hun. The Burgundians’ last stand in his burning hall ends the epic." },
    { h: "Rüdiger’s shield", t: "A gift given on the day of battle, between men about to fight. It is the poem’s clearest picture of loyalty torn in two." },
]

function fileName(slug: string, s: Size) {
    return `${slug}-${s.key}-${s.w}x${s.h}.jpg`
}
function mb(b?: number) {
    if (!b) return ""
    return b < 1e6 ? `${Math.round(b / 1e3)} KB` : `${(b / 1e6).toFixed(1)} MB`
}

function useWidth() {
    const ref = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1200)
    React.useLayoutEffect(() => {
        if (!ref.current) return
        const ro = new ResizeObserver((e) => setW(e[0].contentRect.width))
        ro.observe(ref.current)
        return () => ro.disconnect()
    }, [])
    return [ref, w] as const
}

function DownloadButton({ slug, size }: { slug: string; size: Size }) {
    const [state, setState] = React.useState<"idle" | "busy" | "done">("idle")
    const name = fileName(slug, size)
    const url = BASE + name
    const onClick = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (state === "busy") return
        setState("busy")
        try {
            const r = await fetch(url)
            if (!r.ok) throw new Error(String(r.status))
            const blob = await r.blob()
            const a = document.createElement("a")
            a.href = URL.createObjectURL(blob)
            a.download = name
            document.body.appendChild(a)
            a.click()
            a.remove()
            setTimeout(() => URL.revokeObjectURL(a.href), 4000)
            setState("done")
            setTimeout(() => setState("idle"), 2500)
        } catch {
            window.open(url, "_blank", "noopener")
            setState("idle")
        }
    }
    return (
        <a
            href={url}
            onClick={onClick}
            aria-label={`Download ${size.label}, ${size.w} by ${size.h} pixels`}
            style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                minWidth: 124,
                minHeight: 44,
                padding: "0 16px",
                borderRadius: 999,
                border: `1px solid ${state === "done" ? C.accent : "rgba(30,27,24,0.38)"}`,
                background: state === "done" ? C.accent : "transparent",
                color: state === "done" ? "#fff" : C.text,
                font: `600 14px/1 ${SANS}`,
                textDecoration: "none",
                cursor: state === "busy" ? "progress" : "pointer",
                whiteSpace: "nowrap",
                transition: "background .2s, border-color .2s",
            }}
        >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            {state === "busy" ? "Preparing…" : state === "done" ? "Saved" : "Download"}
        </a>
    )
}

function useBytes(slug: string) {
    const [bytes, setBytes] = React.useState<number[]>([])
    React.useEffect(() => {
        let live = true
        Promise.all(
            SIZES.map((s) =>
                fetch(BASE + fileName(slug, s), { method: "HEAD" })
                    .then((r) => (r.ok ? Number(r.headers.get("content-length")) || 0 : 0))
                    .catch(() => 0)
            )
        ).then((b) => live && setBytes(b))
        return () => {
            live = false
        }
    }, [slug])
    return bytes
}

function WorkBlock({ work, index, narrow }: { work: Work; index: number; narrow: boolean }) {
    const preview = BASE + fileName(work.slug, SIZES[0])
    const bytes = useBytes(work.slug)
    return (
        <section
            aria-labelledby={`w-${work.slug}`}
            style={{
                display: "grid",
                gridTemplateColumns: narrow ? "1fr" : "minmax(0, 5fr) minmax(0, 6fr)",
                gap: narrow ? 24 : 56,
                alignItems: "start",
                padding: narrow ? "40px 0" : "72px 0",
                borderTop: `1px solid ${C.line}`,
            }}
        >
            <figure style={{ margin: 0, position: narrow ? "static" : "sticky", top: 32 }}>
                <img
                    src={preview}
                    alt={`${work.title} (${work.on}): free painting from the Nibelungenlied to download and print`}
                    loading={index === 0 ? "eager" : "lazy"}
                    width={1080}
                    height={1440}
                    style={{ display: "block", width: "100%", height: "auto", aspectRatio: "3 / 4", objectFit: "cover", borderRadius: 2, background: C.surface, boxShadow: "0 1px 2px rgba(40,30,20,.18), 0 14px 40px rgba(40,30,20,.18)" }}
                />
            </figure>
            <div>
                <div style={{ font: `500 13px/1 ${SANS}`, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted }}>
                    {String(index + 1).padStart(2, "0")} / {String(WORKS.length).padStart(2, "0")}
                </div>
                <h2 id={`w-${work.slug}`} style={{ margin: "14px 0 8px", font: `500 ${narrow ? 34 : 44}px/1.05 ${SERIF}`, color: C.text }}>
                    {work.title}
                </h2>
                <div style={{ margin: "0 0 14px", display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 14px" }}>
                    <span lang="de" style={{ font: `italic 500 ${narrow ? 22 : 24}px/1.4 ${SERIF}`, color: C.accent }}>{work.on}</span>
                    <span style={{ font: `400 15px/1.3 ${SANS}`, color: C.muted }}>{work.sub}</span>
                </div>
                <p style={{ margin: "0 0 28px", maxWidth: 520, font: `400 17px/1.55 ${SANS}`, color: C.muted }}>
                    {work.note}
                </p>
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {SIZES.map((s, i) => (
                        <li
                            key={s.key}
                            style={{
                                display: "flex",
                                flexWrap: narrow ? "wrap" : "nowrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 16,
                                padding: "18px 0",
                                borderTop: `1px solid ${C.line}`,
                                borderBottom: i === SIZES.length - 1 ? `1px solid ${C.line}` : undefined,
                            }}
                        >
                            <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                                <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                                    <span style={{ font: `700 16px/1.3 ${SANS}`, color: C.text }}>{s.label}</span>
                                    <span style={{ font: `400 14px/1.3 ${SANS}`, color: C.muted, fontVariantNumeric: "tabular-nums" }}>
                                        {s.w.toLocaleString()} × {s.h.toLocaleString()} px{bytes[i] ? ` · ${mb(bytes[i])}` : ""}
                                    </span>
                                </div>
                                <div style={{ marginTop: 4, font: `400 14px/1.45 ${SANS}`, color: C.muted }}>
                                    {s.use}. {s.print}.
                                </div>
                            </div>
                            <DownloadButton slug={work.slug} size={s} />
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}

function ArtistNote({ narrow }: { narrow: boolean }) {
    return (
        <aside aria-labelledby="artist-note" style={{ margin: narrow ? "36px 0 0" : "48px 0 0", maxWidth: 720 }}>
            <div id="artist-note" style={{ font: `500 13px/1 ${SANS}`, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>
                A note from the artist
            </div>
            <p style={{ margin: "0 0 14px", font: `italic 500 ${narrow ? 22 : 26}px/1.35 ${SERIF}`, color: C.text }}>
                I’m an artist, and these images are my work. The Nibelungenlied was written down in Middle High German around 1200 by an unknown poet on the Danube, from older songs about the fall of the Burgundian kingdom in 437. Between 1827 and 1867 Julius Schnorr von Carolsfeld painted its scenes on the walls of the Munich Residenz in clear outline and bright fresco colour. These follow him, with my face as the model.
            </p>
            <p style={{ margin: "0 0 16px", font: `400 16px/1.6 ${SANS}`, color: C.muted }}>
                Each painting takes one scene from the epic. The images are free for anyone to use.
            </p>
            <div style={{ font: `500 15px/1.4 ${SANS}`, color: C.text }}>— Nabil Rahman</div>
        </aside>
    )
}

function IconographySection({ narrow }: { narrow: boolean }) {
    return (
        <section id="reading" aria-labelledby="reading-h" style={{ borderTop: `1px solid ${C.line}`, padding: narrow ? "40px 0 48px" : "72px 0 80px" }}>
            <h2 id="reading-h" style={{ margin: "0 0 6px", font: `500 ${narrow ? 34 : 44}px/1.05 ${SERIF}` }}>
                Reading the paintings
            </h2>
            <div style={{ margin: "0 0 28px", font: `italic 500 ${narrow ? 18 : 20}px/1.5 ${SERIF}`, color: C.accent }}>
                What the epic says
            </div>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: narrow ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: narrow ? 0 : "0 40px", maxWidth: 1080 }}>
                {ICONOGRAPHY.map((p, i) => (
                    <li key={p.h} style={{ display: "grid", gridTemplateColumns: "32px minmax(0, 1fr)", gap: 10, padding: "20px 0", borderTop: `1px solid ${C.line}` }}>
                        <span aria-hidden style={{ font: `500 13px/1.9 ${SANS}`, color: C.muted, fontVariantNumeric: "tabular-nums" }}>{String(i + 1).padStart(2, "0")}</span>
                        <div>
                            <h3 style={{ margin: "0 0 6px", font: `700 17px/1.35 ${SANS}`, color: C.text }}>{p.h}</h3>
                            <p style={{ margin: 0, font: `400 15px/1.6 ${SANS}`, color: C.muted }}>{p.t}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function NibelungenPrints() {
    const [ref, width] = useWidth()
    const narrow = width < 760
    const pad = narrow ? 20 : 48
    React.useEffect(() => {
        const id = "nib-fonts"
        if (document.getElementById(id)) return
        const l = document.createElement("link")
        l.id = id
        l.rel = "stylesheet"
        l.href = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap"
        document.head.appendChild(l)
    }, [])
    return (
        <div ref={ref} style={{ width: "100%", background: C.bg, color: C.text, overflowX: "clip" }}>
            <main style={{ maxWidth: 1180, margin: "0 auto", padding: `0 ${pad}px` }}>
                <header style={{ padding: narrow ? "28px 0 40px" : "40px 0 72px" }}>
                    <a href="/" style={{ font: `500 14px/1 ${SANS}`, color: C.muted, textDecoration: "none", letterSpacing: "0.04em" }}>
                        Nabil Rahman
                    </a>
                    <h1 style={{ margin: narrow ? "48px 0 12px" : "88px 0 16px", maxWidth: 1040, font: `500 ${narrow ? 46 : 76}px/0.98 ${SERIF}`, letterSpacing: "-0.01em" }}>
                        The Nibelungenlied, <em style={{ fontStyle: "italic" }}>free to print</em>
                    </h1>
                    <div lang="de" style={{ margin: "0 0 20px", font: `italic 500 ${narrow ? 24 : 28}px/1.4 ${SERIF}`, color: C.accent }}>
                        Der Nibelunge nôt
                    </div>
                    <p style={{ margin: 0, maxWidth: 560, font: `400 ${narrow ? 17 : 19}px/1.55 ${SANS}`, color: C.muted }}>
                        Four paintings of the dragon-slayer, the king’s vassal, the minstrel and the margrave from the German epic, in the manner of Schnorr von Carolsfeld’s Munich frescoes, each in five sizes, from a phone screen to a billboard. Pick the size closest to how big you’ll print it.
                    </p>
                    <div style={{ margin: narrow ? "28px 0 0" : "36px 0 0", maxWidth: 720, padding: narrow ? "18px 18px" : "22px 26px", background: C.surface, border: `1px solid ${C.line}`, borderLeft: `3px solid ${C.accent}`, borderRadius: 4 }}>
                        <p style={{ margin: "0 0 10px", font: `400 16px/1.6 ${SANS}`, color: C.text }}>
                            <strong style={{ fontWeight: 700 }}>Free for everyone.</strong> Download, print, frame, sell or share. No permission or credit needed. Public domain (<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="license" style={{ color: C.text }}>CC0</a>).
                        </p>
                        <p lang="de" style={{ margin: 0, font: `400 15px/1.7 ${SANS}`, color: C.muted }}>
                            Für alle kostenlos. Herunterladen, drucken, rahmen, verkaufen, teilen. Keine Erlaubnis und keine Namensnennung nötig.
                        </p>
                    </div>
                    <a
                        href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`}
                        target="_blank"
                        rel="noopener"
                        style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 20, minHeight: 48, padding: "0 22px", borderRadius: 999, background: C.accent, color: "#fff", textDecoration: "none", font: `600 16px/1 ${SANS}` }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
                        </svg>
                        Share on WhatsApp
                    </a>
                    <ArtistNote narrow={narrow} />
                </header>
                {WORKS.map((w, i) => (
                    <WorkBlock key={w.slug} work={w} index={i} narrow={narrow} />
                ))}
                <IconographySection narrow={narrow} />
                <section aria-labelledby="guide" style={{ borderTop: `1px solid ${C.line}`, padding: narrow ? "40px 0 56px" : "72px 0 96px" }}>
                    <h2 id="guide" style={{ margin: "0 0 20px", font: `500 ${narrow ? 30 : 36}px/1.1 ${SERIF}` }}>
                        Choosing a size
                    </h2>
                    <div style={{ display: "grid", gridTemplateColumns: narrow ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: narrow ? 20 : 40, maxWidth: 1000 }}>
                        {[
                            ["Held in the hand", "Cards, photos and frames are seen from arm’s length, so they need about 300 pixels per inch. Use Photo print or Framed print."],
                            ["On a wall", "Posters are looked at from a few feet away; 150–200 pixels per inch is plenty. Use Poster for anything up to about 2 × 3 ft."],
                            ["Across a room or street", "Banners, murals and billboards are seen from far off and print at 15–50 pixels per inch. The largest file covers them; tell the printer it is a vertical design."],
                        ].map(([h, t]) => (
                            <div key={h}>
                                <div style={{ font: `700 16px/1.3 ${SANS}`, marginBottom: 6 }}>{h}</div>
                                <p style={{ margin: 0, font: `400 15px/1.55 ${SANS}`, color: C.muted }}>{t}</p>
                            </div>
                        ))}
                    </div>
                    <p style={{ margin: narrow ? "32px 0 0" : "48px 0 0", maxWidth: 640, font: `400 15px/1.55 ${SANS}`, color: C.muted }}>
                        All files are 3:4 portrait JPEGs. For a different shape, such as 4 × 6 or A-sizes, ask the printer to fit the image with a narrow border rather than crop it, so nothing at the edges gets cut off.
                    </p>
                    <p id="disclaimer" style={{ margin: narrow ? "28px 0 0" : "36px 0 0", maxWidth: 720, padding: narrow ? "16px 18px" : "18px 22px", border: `1px solid ${C.line}`, borderRadius: 4, font: `400 14px/1.6 ${SANS}`, color: C.muted }}>
                        <strong style={{ fontWeight: 700, color: C.text }}>Disclaimer.</strong> These Nibelungenlied paintings are given away free for anyone to use. Nabil Rahman, as the artist and as the person whose likeness appears in them, is not responsible for how anyone uses, alters, prints, sells or shares them. No use of these images implies his endorsement of, or connection with, any person, product, organisation, cause or message. The CC0 dedication covers copyright only; it does not give anyone the right to use his name or likeness to suggest that he endorses or is involved with anything.
                    </p>
                </section>
            </main>
        </div>
    )
}

addPropertyControls(NibelungenPrints, {})
