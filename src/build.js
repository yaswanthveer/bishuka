// Builds the static website into ../site. No dependencies: `node src/build.js`.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SRC = __dirname, OUT = path.join(ROOT, "site");
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const cfg = read(path.join(ROOT, "site.config.json"));
const cases = read(path.join(SRC, "content/cases.json"));
const services = read(path.join(SRC, "content/services.json"));
const dims = read(path.join(SRC, "content/images.json"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const br = (s) => esc(s).replace(/\n/g, "<br>");
const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let R = ""; // relative prefix of the page being written
// Links are written without ".html" (hosting uses clean addresses); the files on disk keep the extension
const url = (p) => (R + p.replace(/^index\.html/, "").replace(/\.html(?=$|#|\?)/, "")).replace(/^(?=$|#|\?)/, "./");
function img(hash, alt, { cls = "", eager = false, sizes = "" } = {}) {
  const d = dims[hash];
  if (!d) throw new Error("missing image " + hash);
  return `<img src="${url(`assets/img/${hash}.webp`)}" width="${d[0]}" height="${d[1]}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""}${sizes} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
const arrow = `<span aria-hidden="true">→</span>`;
const button = (label, href, kind = "") => `<a class="btn ${kind}" href="${href}"><span>${esc(label)}</span><i>${arrow}</i></a>`;
const eyebrow = (s) => `<p class="label">${esc(s)}</p>`;
const external = ' rel="noopener"'; // every link opens in the same tab

/* ---------- shared data ---------- */
const NAV = [["About Us", "about-us.html"], ["Services", "services.html"], ["Works", "works.html"], ["Testimonials", "testimonials.html"]];
const PROJECTS = [
  { slug: "the-rovera", name: "The Rovera", cover: "14b84201ab", bg: "#f1eeea", cats: "branding digital development editorial", sector: "Luxury Real Estate", kind: "Brand Identity & Editorial", place: "Bengaluru, India · 2026" },
  { slug: "clentr", name: "Clentr", cover: "0a95698564", bg: "#0a0a0a", cats: "digital development motion", sector: "Technology & App Publishing", kind: "Website Design & Motion", place: "India · 2026" },
  { slug: "cynarks", name: "Cynarks", cover: "a7dee7b404", bg: "#081712", cats: "branding digital product development", sector: "Cybersecurity & Technology", kind: "Identity & Full-stack Web", place: "Hyderabad, India · 2026" },
  { slug: "dealsamor", name: "DealsAmor", cover: "2b2387fbd7", bg: "#000", cats: "branding digital product development", sector: "Food Technology & Commerce", kind: "Cross-platform Product Design", place: "United States · 2026" },
  { slug: "rebase", name: "Rebase / PostureFlo", cover: "8a012e7fd6", bg: "#d2f066", cats: "digital product development motion", sector: "Health, Fitness & Wellness", kind: "3D Character & Product Design", place: "United States" },
  { slug: "white-clothing", name: "White Clothing", cover: "ed440f67f0", bg: "#d8cfc7", cats: "fashion", sector: "Fashion & Streetwear", kind: "Apparel Graphic Design", place: "India · 2025" },
  { slug: "restaurant-management", name: "Restaurant Management Software", cover: null, bg: "#1f1f1f", cats: "product development", sector: "Hospitality Technology", kind: "Web Application Development", place: "Chennai, India" },
  { slug: "portfolios", name: "Personal & Professional Portfolios", cover: "2f89b5965b", bg: "#14141a", cats: "branding digital development motion", sector: "Creative & Professional Services", kind: "Portfolio Design & Development", place: "Independent professionals" },
];
const LIVE = {
  "the-rovera": [["Visit website", "https://rovera-ventures.vercel.app/"]],
  clentr: [["Visit website", "https://www.clentr.com/"]],
  cynarks: [["Visit website", "https://cynarks.com/"], ["Visit learning platform", "https://learn.cynarks.com/"]],
  dealsamor: [["Visit website", "https://www.dealsamor.com/"]],
  rebase: [["Visit website", "https://postureflo.vercel.app/"]],
  portfolios: [["Visit featured portfolio", "https://yaswanthveerk.com/"]],
};
const SERVICE_THEME = ["light", "yellow", "pink", "dark", "yellow", "blue", "sand", "light", "green", "blue", "dark"];
const DETAIL_THEME = ["grey", "yellow", "pink", "dark", "yellow", "blue", "sand", "grey", "green", "blue", "grey"];
// Placeholder wording to show the layout. Not client quotes: never attach a real name to these.
const QUOTES = [
  "A calm, premium structure that lets the idea speak clearly.",
  "A complex offering turned into a digital presence that feels sharp and simple.",
  "A serious subject given a visual language people can easily follow.",
  "A playful, recognisable identity with a system that carries into every touchpoint.",
  "A campaign direction that stays true to the product and gives it a confident voice.",
  "A real creative partnership, with open conversations and clear ideas.",
  "Thoughtful and detail-minded, and friendly from the very first screen.",
  "Everyday flows thought through with the people who use them in mind.",
];
const SAMPLE_NOTE = "These are sample testimonials shown for layout. They are not real client quotes.";
const QUOTE_THEME = ["grey", "green", "yellow", "blue", "pink", "sand", "grey", "green"];

/* ---------- chrome ---------- */
// Scrolling one-liners at the top and bottom of every page: [text, page it opens]
const TICKER = [
  ["Let's make something meaningful. Work with BISHUKA", "careers.html"],
  ["Have something in mind? Schedule a strategy call", "contact.html"],
  ["Clarity before complexity. Meet BISHUKA", "about-us.html"],
  ["Brands that deserve to be seen. Explore our services", "services.html"],
  ["Different industries, one commitment to meaningful work. View our works", "works.html"],
  ["Strategy, design and technology, working together. See how we help", "services.html"],
  ["Designer, developer or creative thinker? Come create with us", "careers.html"],
];
// Four copies so the loop has no gap on very wide screens; only the first is read or tabbed to
const ticker = () => {
  const set = (copy) => TICKER.map(([text, page]) => `<a href="${url(page)}"${copy ? ' tabindex="-1" aria-hidden="true"' : ""}>${esc(text)} →</a>`).join("");
  return `<div class="ticker"><div>${set(false)}${set(true).repeat(3)}</div></div>`;
};
const navRow = (current, cls) => `<nav class="navrow ${cls}" aria-label="${cls === "top" ? "Main" : "Footer"}">
  <div class="navlinks">${NAV.map(([l, h]) => `<a href="${url(h)}"${current === h ? ' aria-current="page"' : ""}>${l}${l === "Works" ? "<sup>New</sup>" : ""}</a>`).join("")}</div>
  <p class="tagline">Creative Agency</p>
  <div class="navend"><button class="menubtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14"/></svg></button>${button("Contact Us", url("contact.html"), "soft")}</div>
</nav>`;
const wordmark = (cls) => `<a class="wordmark ${cls}" href="${url("index.html")}" aria-label="BISHUKA home"><img src="${url("assets/brand/bishuka-wordmark.svg")}" width="1282" height="247" alt="BISHUKA"></a>`;
const menu = () => `<div id="menu" class="menu" hidden role="dialog" aria-modal="true" aria-label="Menu">
  <div class="menutop"><span>BISHUKA · CREATIVE AGENCY</span><button type="button" class="menuclose">Close</button></div>
  <ul>${[["Home", "index.html"], ...NAV, ["Contact Us", "contact.html"], ["Careers", "careers.html"]].map(([l, h]) => `<li><a href="${url(h)}">${l}</a></li>`).join("")}</ul></div>`;
function footer(current) {
  const social = [["LinkedIn", cfg.linkedin], ["Instagram", cfg.instagram], ["Behance", cfg.behance]].filter((s) => s[1]);
  const col = (h, items) => `<div><h2>${h}</h2><ul>${items.join("")}</ul></div>`;
  const li = (l, h, ex = "") => `<li><a href="${h}"${ex}>${esc(l)}</a></li>`;
  return `<footer class="foot">${navRow(current, "bottom")}
<div class="footbox"><div class="footcols">
${col("Info", [...NAV.map(([l, h]) => li(l, url(h))), li("Contact Us", url("contact.html")), li("Careers", url("careers.html")), li("Back to top", "#top")])}
${social.length ? col("Social", social.map(([l, h]) => li(l, esc(h), external))) : ""}
${col("Contact", [li("Contact Us", url("contact.html")), li("Schedule a strategy call", url("contact.html#book")), li(cfg.email, "mailto:" + cfg.email)])}
</div>
<form class="loop" data-mail="Newsletter subscription"><h2>Stay in the loop</h2><p>Occasional notes on our work. This opens an email to us; send it to subscribe.</p>
<div><label class="sr" for="loop-email">Your email</label><input id="loop-email" name="Email" type="email" required placeholder="Your email" autocomplete="email"><button type="submit" aria-label="Subscribe by email">${arrow}</button></div></form></div>
${wordmark("big")}<p class="copy label">© 2026 BISHUKA CREATIVE AGENCY. ALL RIGHTS RESERVED. · <a href="${url("privacy.html")}">PRIVACY</a></p>${ticker()}</footer>`;
}
/* ---------- preloader (home page): count, full-screen tiger eye, one blink, BISHUKA comes through the pupil ---------- */
// Plays once in each browser tab: a new tab shows it, a refresh of that tab does not. "?intro" replays it and is then removed
const introHead = () => `<script>try{var d=document.documentElement,again=/[?&]intro(?![a-z])/.test(location.search);if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&(again||!sessionStorage.getItem("bishuka-intro"))){sessionStorage.setItem("bishuka-intro","1");if(again)history.replaceState(null,"",location.pathname+location.hash);d.classList.add("preloading");setTimeout(function(){d.classList.remove("preloading")},15000)}}catch(e){}</script>
<link rel="preload" href="${url("assets/brand/bishuka-tiger.webp")}" as="image">`;
const preloader = () => `<div class="pre">
<div class="pre-base" aria-hidden="true"><p class="pre-count">0%</p></div>
<div class="pre-eye" aria-hidden="true"><div class="pre-art"><img src="${url("assets/brand/bishuka-tiger.webp")}" width="2679" height="3021" alt="">
<svg viewBox="3 3 893 1007" focusable="false"><clipPath id="pre-lids"><path d="M150 590C225 465 340 380 480 357C560 345 625 360 662 395C668 480 645 540 605 560C555 630 470 672 370 680C290 690 205 655 168 584Z"/></clipPath>
<g clip-path="url(#pre-lids)"><g class="lid top"><path d="M150 590C300 650 520 610 665 400L760 330V0H80V590Z"/><path class="seam" d="M196 606C320 636 520 600 650 421"/></g><g class="lid bottom"><path d="M150 590C300 650 520 610 665 400L760 400V1000H80V590Z"/></g></g></svg></div></div>
<div class="pre-night" aria-hidden="true"></div>
<img class="pre-word" src="${url("assets/brand/bishuka-wordmark.svg")}" width="1282" height="247" alt="">
<button class="pre-skip" type="button">Skip intro</button>
</div>`;
const SITE = (cfg.siteUrl || "").replace(/\/$/, "");
const address = (file) => `${SITE}/${file.replace(/^index\.html$/, "").replace(/\.html$/, "")}`;
// Pages kept out of search results: the error page, and testimonials while they are only samples
const hidden = (file) => !cfg.allowSearchEngines || file === "404.html" || (file === "testimonials.html" && cfg.showSampleTestimonials);
const listed = [];
function seoHead(file, title) {
  if (hidden(file)) return '<meta name="robots" content="noindex">';
  if (!SITE) return "";
  listed.push(address(file));
  const share = `${SITE}/assets/brand/share.png`; // preview image for search results and shared links
  let out = `<meta name="robots" content="max-image-preview:large"><meta property="og:image" content="${share}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="BISHUKA tiger eye and wordmark"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${address(file)}"><meta property="og:url" content="${address(file)}"><meta property="og:type" content="website"><meta property="og:site_name" content="BISHUKA">`;
  if (file === "index.html") {
    const same = [cfg.linkedin, cfg.behance].filter(Boolean);
    const data = { "@context": "https://schema.org", "@graph": [
      { "@type": "Organization", "@id": `${SITE}/#agency`, name: "BISHUKA", alternateName: "Bishuka Creative Agency", url: `${SITE}/`, image: share, logo: `${SITE}/assets/brand/apple-touch-icon.png`, email: cfg.email, description: DESC, ...(same.length ? { sameAs: same } : {}) },
      ...(cfg.people || []).map((p) => ({ "@type": "Person", name: p.name, jobTitle: p.jobTitle, worksFor: { "@id": `${SITE}/#agency` }, sameAs: p.profiles })),
      { "@type": "WebSite", name: "BISHUKA", alternateName: "Bishuka Creative Agency", url: `${SITE}/`, publisher: { "@id": `${SITE}/#agency` } },
    ] };
    out += `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  }
  return out;
}
function write(file, { title, desc, body, current = "" }) {
  R = file.includes("/") ? "../" : "";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${seoHead(file, title)}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/assets/brand/favicon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="${url("assets/brand/apple-touch-icon.png")}">
<link rel="preload" href="${url("assets/fonts/Origin-RegularText.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url("assets/styles.css")}">${file === "index.html" ? introHead() : ""}</head>
<body id="top">${file === "index.html" ? preloader() : ""}<a class="skip" href="#main">Skip to content</a>
<header>${ticker()}${wordmark("head")}${navRow(current, "top")}</header>${menu()}
<main id="main">${body()}</main>${footer(current)}
<script src="${url("assets/main.js")}" defer></script></body></html>`;
  fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), html);
}

/* ---------- shared sections ---------- */
const stats = (heading) => `<section class="wrap sec reveal">${heading ? `${eyebrow("BY THE NUMBERS")}<h2 class="title">Built on trust.</h2>` : '<h2 class="sr">By the numbers</h2>'}
<dl class="stats">${[["20+", "Clients Worked With"], ["1,000+", "Screens Designed & Developed"], ["99%", "Client Retention Rate"]].map(([n, l]) => `<div><dt>${l}</dt><dd data-count="${n}">${n}</dd></div>`).join("")}</dl></section>`;
function partners() {
  const logo = { rovera: ["8fc5b4e97d", "The Rovera"], clentr: ["151a35f499", "Clentr"], cynarks: ["8209f08f9c", "Cynarks"], dealsamor: ["beb1752533", "DealsAmor"], postureflo: ["2ede70feb7", "PostureFlo"] };
  const cell = (k) => `<li class="logo ${k}">${logo[k] ? img(logo[k][0], logo[k][1]) : `<span>${k === "white" ? "WHITE<br>CLOTHING" : "Dream Bright<br>Studios"}</span>`}</li>`;
  const row = (keys, dir) => { const set = keys.map(cell).join(""); return `<div class="marquee ${dir}"><ul>${set}</ul><ul aria-hidden="true">${set}</ul><ul aria-hidden="true">${set}</ul></div>`; };
  return `<section class="partners sec"><div class="wrap reveal">${eyebrow("SUCCESS PARTNERS")}<h2 class="title">Our Happy Clients</h2><p class="lead">Good work begins with good relationships.</p></div>
${row(["rovera", "clentr", "white", "cynarks", "dealsamor", "dream", "postureflo"], "left")}${row(["dealsamor", "dream", "postureflo", "rovera", "cynarks", "clentr", "white"], "right")}
<div class="wrap"><a class="btn solid" href="${url("contact.html")}"><span>Your brand next ${arrow}</span></a></div></section>`;
}
const quoteCard = (q, i) => `<li class="quote t-${QUOTE_THEME[i]}"><blockquote><p>“${esc(q)}”</p></blockquote><p class="who"><b>Sample testimonial</b><small>Not a real client quote</small></p></li>`;
const slider = (items, cls, label) => `<div class="slider ${cls}" data-slider><ul class="track" tabindex="0" aria-label="${esc(label)}">${items}</ul>
<div class="controls"><button type="button" data-prev aria-label="Previous">←</button><button type="button" data-next aria-label="Next">→</button></div></div>`;
const testimonials = () => cfg.showSampleTestimonials ? `<section class="wrap sec"><div class="split reveal"><div>${eyebrow("IN THEIR WORDS")}<h2 class="title">Testimonials</h2></div>${button("Schedule a strategy call", url("contact.html#book"), "soft")}</div>
${slider(QUOTES.map(quoteCard).join(""), "quotes", "Sample testimonials")}<p class="muted small">${SAMPLE_NOTE}</p></section>` : "";
const ctaPair = (a, b) => `<section class="wrap ctas reveal">${[[a, "dark"], [b, "yellow"]].map(([c, t]) => `<a class="cta t-${t}" href="${url(c[3])}"><span class="q">${esc(c[0])}</span><span class="s">${esc(c[1])}</span><i>${arrow}</i><strong>${esc(c[2])}</strong></a>`).join("")}</section>`;
const mainCtas = () => ctaPair(["Designer, developer or creative thinker?", "Work with BISHUKA", "Let's make something meaningful.", "careers.html"], ["Have something in mind?", "Schedule a strategy call", "Contact Us", "contact.html"]);
const STATEMENT = "BISHUKA brings ideas and craft together, turning imagination into clarity, and clarity into work worth remembering.";
function statement() {
  const clock = cfg.city && cfg.timeZone ? `<p class="clock label">${esc(cfg.city)} <time data-tz="${esc(cfg.timeZone)}"></time></p>` : "";
  return `<section class="wrap sec statement"><h2 data-words>${esc(STATEMENT)}</h2><div class="note"><p>We keep our process clear, collaborative and focused. Every idea is explored from several angles, refined together and guided by a shared sense of purpose.</p><p>Nothing is added without a reason, and nothing essential is left behind. The result is work that feels considered and built to last.</p></div>${clock}</section>`;
}
function projectCard(p, extra = "") {
  const media = p.cover ? img(p.cover, p.name + " project cover") : `<span class="typo">Restaurant Menu &amp;<br>Billing Management</span>`;
  return `<li class="card ${extra}" data-cats="${p.cats}"><a href="${url(`work/${p.slug}.html`)}"><div class="media ${["white-clothing", "the-rovera"].includes(p.slug) ? "cover" : ""}" style="--bg:${p.bg}">${media}</div>`;
}

/* ---------- pages ---------- */
// Folder-tab position of each stacked panel; a short last group takes the lowest tabs so the stack closes cleanly
const tab = (i) => { const n = services.length, r = n % 3; return r && i >= n - r ? 3 - r + (i - (n - r)) : i % 3; };
const BAND = ["e2af15cbeb", "ad45f9939b", "ff8f15ac1a", "dce0d19809", "b3eff5e3da", "1455129abf", "b27119e74c", "dfd981e147", "6e5840413f", "e2af15cbeb", "ad45f9939b"];
function home() {
  const featured = [["the-rovera", "The Rovera", "Luxury branding & editorial design", "Bengaluru, India · 2026"], ["clentr", "Clentr", "Motion-led digital experience", "India · 2026"], ["dealsamor", "DealsAmor", "Cross-platform digital product design", "United States · 2026"], ["rebase", "Rebase / PostureFlo", "3D character-driven product experience", "United States"]];
  const updates = cfg.updates.length ? `<section class="wrap sec">${eyebrow("NOTES FROM THE STUDIO")}<h2 class="title">Latest Updates</h2>${slider(cfg.updates.map((u) => `<li class="update"><a href="${esc(u.url)}"><p class="label">${esc(u.date)} | ${esc(u.category)}</p><h3>${esc(u.title)}</h3><span>Read ${arrow}</span></a></li>`).join(""), "updates", "Latest updates")}</section>` : "";
  return `<section class="wrap hero"><h1><span>Strategy <i class="pill">${img("4211366789", "", { eager: true })}</i></span><span>Design <i class="pill wide">${img("e2af15cbeb", "", { eager: true })}<b></b></i> &amp;</span><span>Technology <a class="round" href="${url("services.html")}" aria-label="See our services">${arrow}</a></span></h1></section>
<section class="wrap intro reveal"><div><p class="lead">BISHUKA brings strategy, design and technology together to shape meaningful brands, expressive digital experiences and ideas that deserve to be seen.</p>${button("About us", url("about-us.html"), "soft")}</div>
<div><p>BISHUKA is an independent creative agency working at the intersection of strategy, design, art and technology.</p><p>We bring different creative disciplines together to build identities, experiences and ideas with purpose.</p></div></section>
${statement()}
<section class="wrap sec tight reveal">${eyebrow("STRATEGY · DESIGN · TECHNOLOGY")}<h2 class="title">Our Expertise</h2></section>
<div class="bands">${services.map((s, i) => `<section class="band t-${SERVICE_THEME[i]}" style="--n:${tab(i)};--p:${i ? 2 - tab(i - 1) : 0}"><div class="wrap"><div class="b-main"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></div><div class="b-list"><a class="round" href="${url(`services.html#${slug(s.name)}`)}" aria-label="${esc(s.name)} details">${arrow}</a><ul>${s.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div class="b-img">${img(BAND[i], "")}</div></div></section>`).join("")}</div>
<section class="wrap sec">${eyebrow("SELECTED WORK")}<h2 class="title">Featured Projects</h2><p class="lead muted">Different industries. Different challenges. One commitment to meaningful work.</p>
<ul class="featured">${featured.map(([s, n, k, pl]) => `${projectCard(PROJECTS.find((p) => p.slug === s), "reveal")}<h3>${n}</h3><p>${esc(k)}</p><p><small>${pl}</small></p><span>View project ${arrow}</span></a></li>`).join("")}</ul>
${button("Explore All Works", url("works.html"), "soft")}</section>
${stats(true)}${partners()}${testimonials()}${updates}${booking()}${mainCtas()}`;
}

const TEAM = [
  ["e0659c9e09", "Head of Design", "Yaswanth Veer Kandukuri", 42, 4], ["bb13ed1b4e", "AI Engineer", "Hemanth Pagadala", 5, 8], ["1fc22a31f8", "Head of Development", "Rahul GP", 79, 7],
  ["7a3f2bedb2", "Creative Lead", "Aishwarya GP", 2, 45], ["7516d12716", "Graphic Designer", "Revanth G", 87, 49], ["2cbb4fe2cb", "Head of Operations", "Aman", 20, 63],
  ["13891cddca", "Head of Contacts", "Venkata Sumanth", 44, 63], ["b3b172b4e3", "Video Editor", "Gunavanth", 68, 68],
];
function about() {
  const principles = [["Clarity Before Complexity", "We remove the unnecessary and focus on what genuinely matters.", "grey"], ["Craft in Every Detail", "Every decision, from typography to interaction, contributes to the quality of the experience.", "green"], ["Creativity With Purpose", "Creative work should communicate something meaningful, not simply look impressive.", "dark"], ["Better Together", "Different perspectives make ideas stronger. Collaboration is fundamental to our process.", "yellow"], ["Technology Meets Imagination", "We combine creative thinking with technical capabilities to explore new possibilities.", "blue"], ["Relationships Matter", "Meaningful work begins with trust, respect and shared understanding.", "dark"]];
  const social = [["LinkedIn", cfg.linkedin], ["Instagram", cfg.instagram], ["Behance", cfg.behance]].filter((s) => s[1]).map((s) => s[0]).join(" · ");
  return `<section class="wrap pagehead">${eyebrow("INDEPENDENT CREATIVE AGENCY")}<h1 class="title">About Us</h1></section>
<section class="wrap collage" aria-label="Our team"><div class="headline"><h2>A team that lives for creativity.</h2><a class="pillbtn" href="${url("careers.html")}">View open roles</a></div>
<ul>${TEAM.map(([h, role, name, x, y], i) => `<li class="person" style="--x:${x}%;--y:${y}%;--d:${i}">${img(h, name)}<p class="label">${esc(role)}</p><p>${esc(name)}</p></li>`).join("")}</ul>
${[[["developers", "strategists", "photographers"], 19, 14], [["designers", "writers", "video editors"], 56, 16], [["creative thinkers", "motion artists", "collaborators"], 80, 83]].map(([roles, x, y], i) => `<p class="chip" style="--x:${x}%;--y:${y}%;--d:${i}" aria-hidden="true"><b>B</b><span><small>WE'D LOVE TO MEET</small><span class="who">${roles.map((r, k) => `<i${k ? "" : ' class="on"'}>${r}</i>`).join("")}</span></span></p>`).join("")}</section>
<section class="wrap intro reveal"><div><p class="lead">BISHUKA is an independent creative agency working at the intersection of strategy, design, art and technology.</p>${button("Schedule a strategy call", url("contact.html#book"), "soft")}</div><div><p class="big">We bring different creative disciplines together to build identities, experiences and ideas with purpose.</p></div></section>
${statement()}
<figure class="wrap studio reveal">${img("4211366789", "")}</figure>
<section class="wrap sec duo reveal"><div>${eyebrow("OUR MISSION")}<p class="lead">To transform meaningful ideas into thoughtful visual experiences through creativity, clarity, craftsmanship and technology.</p></div><div>${eyebrow("OUR VISION")}<p class="lead">To build a creative practice where design, strategy and technology work together to create lasting impact.</p></div></section>
${stats(false)}
<section class="wrap sec reveal">${eyebrow("TOOLS WE WORK WITH")}<ul class="tools">${["Figma", "Claude", "VS Code", "Next.js", "Notion", "WordPress"].map((t) => `<li>${t}</li>`).join("")}</ul></section>
<section class="wrap sec tight reveal">${eyebrow("HOW WE THINK")}<h2 class="title">Our Principles</h2></section>
<ul class="principles">${principles.map(([t, d, c]) => `<li class="t-${c}" tabindex="0"><p>${d}</p><h3>${t}</h3></li>`).join("")}</ul>
${partners()}
${ctaPair(["Aligned with our approach?", "Designers, developers, creative thinkers and collaborators", "Work With Us", "careers.html"], ["Follow the studio", social || "Write to us", "Say hello", "contact.html"])}`;
}

function servicesPage() {
  const evolve = [0, 1, 3, 8, 9, 10].map((i) => services[i]);
  const short = ["Strategy", "Branding", "Design", "Web", "Social", "Copywriting", "Scenography", "Press", "Motion", "Editorial", "Art"];
  const steps = [["Discover", "We listen, ask questions and understand the idea, the people and the ambition behind it.", "grey"], ["Define", "We set a clear direction, so every later decision has a reason.", "yellow"], ["Design & build", "We craft, test and refine the work together, from the first sketch to the final screen.", "green"], ["Deliver & evolve", "We hand over with care and stay available as the work grows.", "blue"]];
  return `<section class="wrap pagehead center">${eyebrow("ALL-IN-ONE CREATIVE AGENCY")}<h1 class="title">Our expertise at a glance</h1><nav class="chips" aria-label="Services">${services.map((s, i) => `<a href="#${slug(s.name)}">${short[i]}</a>`).join("")}</nav></section>
<div class="wrap mosaic reveal">${["e2af15cbeb", "ad45f9939b", "dce0d19809", "6e5840413f", "e2af15cbeb"].map((h) => `<div>${img(h, "")}</div>`).join("")}</div>
<section class="evolve wrap" data-evolve><h2>Evolve with</h2><div class="ev-list">${evolve.map((s) => `<article class="ev"><div class="ev-in"><h3><a href="#${slug(s.name)}">${esc(s.name)}</a></h3><p>${esc(s.text)}</p><ul>${s.items.map((x, i) => `<li style="--i:${i}">${esc(x)}</li>`).join("")}</ul></div></article>`).join("")}</div></section>
<div class="bands svc">${services.map((s, i) => { const v = `style="--n:${tab(i)};--p:${i ? 2 - tab(i - 1) : 0}"`; return `<span class="anchor" id="${slug(s.name)}" ${v}></span><section class="band t-${DETAIL_THEME[i]}" ${v}><div class="wrap"><div class="b-main"><h2>${esc(s.name)}</h2><div><p>${esc(s.text)}</p><p class="label">${String(i + 1).padStart(2, "0")} / ${services.length}</p></div></div><div class="b-list"><a class="btn solid" href="${url(`contact.html?service=${encodeURIComponent(s.name)}`)}"><span>Discuss this service ${arrow}</span></a><ul>${s.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div class="b-shots">${s.images.map((h) => `<div class="b-img">${img(h, "")}</div>`).join("")}</div></div></section>`; }).join("")}</div>
<section class="wrap sec reveal">${eyebrow("HOW WE WORK")}<h2 class="title">From first conversation to finished work.</h2><ol class="steps">${steps.map(([t, d, c], i) => `<li class="t-${c}"><span class="label">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol></section>
${stats(false)}${ctaPair(["Not sure where to start?", "Schedule a strategy call", "Let's talk.", "contact.html#book"], ["Want to see it applied?", "Browse selected projects", "Works", "works.html"])}`;
}

// A project as a folder panel; long names get a short tab title and appear in full underneath
function workPanel(p, i) {
  const n = PROJECTS.length, r = n % 3, at = (k) => (r && k >= n - r ? 3 - r + (k - (n - r)) : k % 3);
  const short = { "restaurant-management": "Restaurant Management", portfolios: "Portfolios" }[p.slug] || p.name;
  const href = url(`work/${p.slug}.html`);
  const media = p.cover ? img(p.cover, p.name + " project cover") : `<span class="typo">Restaurant Menu &amp;<br>Billing Management</span>`;
  return `<li class="band t-${WORK_THEME[i]}" data-cats="${p.cats}" style="--n:${at(i)};--p:${i ? 2 - at(i - 1) : 0}"><div class="wrap"><div class="b-main"><h3>${esc(short)}</h3><div><p>${esc(short === p.name ? p.kind : `${p.name} · ${p.kind}`)}</p><p class="label">${String(i + 1).padStart(2, "0")} / ${n}</p></div></div><div class="b-list"><a class="round" href="${href}" aria-label="View ${esc(p.name)}">${arrow}</a><ul><li>${esc(p.sector)}</li><li>${esc(p.place)}</li><li><a href="${href}">View project ${arrow}</a></li></ul></div><a class="b-img ${["white-clothing", "the-rovera"].includes(p.slug) ? "fill" : ""}" style="--bg:${p.bg}" href="${href}" tabindex="-1" aria-hidden="true">${media}</a></div></li>`;
}
const WORK_THEME = ["light", "dark", "green", "yellow", "pink", "sand", "blue", "grey"];
function works() {
  const filters = [["all", "All Works"], ["branding", "Branding"], ["digital", "Digital Experiences"], ["product", "Product Design"], ["development", "Development"], ["motion", "Motion & 3D"], ["editorial", "Editorial"], ["fashion", "Fashion"]];
  const practice = ["Poster Design", "Real Estate Brochures", "Editorial Design", "Brand Identity", "Logo Design", "3D Architectural Renders", "Blender Visualizations", "Apparel & T-Shirt Graphics", "Motion Design", "Website Development", "Creative Campaign Visuals"];
  return `<section class="wrap pagehead center"><h1 class="title">Selected Works.</h1><p class="lead">A collection of ideas brought to life through strategy, design, technology and creative collaboration.</p></section>
<section class="wrap intro"><div><p class="lead">Different industries. Different challenges. One commitment to meaningful work.</p></div><div><p>From defining identities to building digital experiences, our work brings together strategy, creativity and technology. Every project represents a different challenge, approached with the same attention to clarity, craft and purpose.</p><p class="label">REAL ESTATE · TECHNOLOGY · CYBERSECURITY · FOOD &amp; HOSPITALITY · HEALTH &amp; FITNESS · FASHION &amp; LIFESTYLE · RESTAURANT MANAGEMENT · PERSONAL BRANDING · CREATIVE INDUSTRIES</p></div></section>
<section class="wrap sec tight" data-works><h2 class="sr">Projects</h2><div class="filters" role="group" aria-label="Filter projects">${filters.map(([k, l], i) => `<button type="button" data-filter="${k}" aria-pressed="${!i}">${esc(l)}</button>`).join("")}<button type="button" data-view aria-pressed="false">List view</button></div>
<p class="sr" aria-live="polite" data-count-out></p>
</section>
<ul class="bands works" data-works-list>${PROJECTS.map((p, i) => workPanel(p, i)).join("")}</ul>
<section class="wrap sec reveal">${eyebrow("WIDER PRACTICE")}<h2 class="title">Beyond the Brief.</h2><p class="lead">Not every creative idea belongs to a single discipline. Our wider practice explores visual identities, editorial experiences, motion, dimensional design and creative collaborations across different industries.</p><p class="muted">We have worked with independent creators, students, professionals, small businesses and creative firms, including a collaboration with Dream Bright Studios in Chennai.</p><ul class="cols">${practice.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
${mainCtas()}`;
}

/* ---------- case studies (rendered from the Figma content export) ---------- */
const walkText = (n, out = []) => { if (n[0] === "t") out.push(n); else if (n[0] === "f") n[3].forEach((k) => walkText(k, out)); return out; };
const walkImg = (n, out = []) => { if (n[0] === "i") out.push(n); else if (n[0] === "f") n[3].forEach((k) => walkImg(k, out)); return out; };
function figureContent(n, alt) {
  if (n[0] === "slider") return slider(["ff8f15ac1a", "be79e36aae", "d2f5cf208a", "4a33d12125"].map((h, i) => `<li>${img(h, `${alt}, spread ${i + 1}`)}</li>`).join(""), "spreads", alt);
  if (n[0] === "i") return img(n[1], alt);
  const [, dir, bg, kids] = n;
  if (kids.every((k) => k[0] === "f" && k[3][0] && k[3][0][0] === "s"))
    return `<ul class="swatches">${kids.map((k) => `<li><i style="--c:${k[3][0][1]}"></i><b>${esc(k[3][1][2])}</b><span class="label">${esc(k[3][2][2])}</span></li>`).join("")}</ul>`;
  const images = kids.filter((k) => k[0] === "i");
  if (bg && images.length === kids.length) {
    const phones = images.every((k) => k[2] < 340);
    return `<div class="stage ${phones ? "phones" : ""}" style="--bg:${bg}">${images.map((k) => `<div style="--w:${((k[2] / 1382) * 100).toFixed(1)}%">${img(k[1], alt)}</div>`).join("")}</div>`;
  }
  if (bg) return `<div class="stage frames" style="--bg:${bg}">${kids.map((k) => `<div style="--w:${k[0] === "f" ? 45 : 40}%">${walkImg(k).map((x) => img(x[1], alt)).join("")}</div>`).join("")}</div>`;
  if (images.length === kids.length) {
    const cols = images.length === 4 ? 4 : 2;
    return `<div class="grid g${cols}">${images.map((k) => img(k[1], alt)).join("")}</div>`;
  }
  return kids.map((k) => figureContent(k, alt)).join("");
}
function caseStudy(c, i) {
  const p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
  const sec = Object.fromEntries(c.sections);
  const open = walkText(sec["A · Project opening"]).map((t) => t[2]);
  let out = `<section class="wrap pagehead case">${eyebrow(open[0])}<h1>${esc(open[1])}</h1><p class="sub">${esc(open[2])}</p><p class="title">${esc(open[3])}</p></section>`;
  out += p.cover
    ? `<div class="wrap"><div class="stage coverstage ${p.slug === "the-rovera" ? "fillimg" : ""}" style="--bg:${p.slug === "dealsamor" ? "#000" : p.slug === "the-rovera" ? "#f1eeea" : p.bg}"><div>${img(p.cover, p.name + " cover", { eager: true })}</div></div></div>`
    : `<div class="wrap"><div class="stage typo" style="--bg:${p.bg}"><span>Restaurant Menu &amp;<br>Billing Management</span></div></div>`;
  const info = sec["B · Project information"][3].map((k) => walkText(k).map((t) => t[2])).filter((r) => !/to be supplied/i.test(r[1]));
  out += `<dl class="wrap info reveal">${info.map(([k, v]) => `<div><dt class="label">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><div class="wrap">`;
  for (const k of ["C · The Context", "D · The Objective", "E · Our Approach"]) {
    const t = walkText(sec[k]);
    out += `<section class="row reveal"><h2>${esc(t[0][2])}</h2><p class="lead">${esc(t[1][2])}</p></section>`;
  }
  out += "</div>";
  const visual = sec["F · The visual experience"];
  if (visual) {
    out += `<div class="wrap visuals">`;
    for (const n of visual[3]) {
      if (n[0] === "t") { out += n[1] === "Label" ? eyebrow(n[2]) : `<h2 class="title">${esc(n[2])}</h2>`; continue; }
      const last = n[3][n[3].length - 1];
      const caption = last[0] === "t" ? last[2] : "";
      const body = (caption ? n[3].slice(0, -1) : n[3]);
      const alt = `${p.name}: ${caption || "project visual"}`;
      let inner;
      if (p.slug === "white-clothing" && /details/i.test(caption)) inner = `<div class="grid g4">${[1, 2, 3, 4].map((x) => img("wccrop" + x, `White Clothing T-shirt artwork detail ${x}`)).join("")}</div>`;
      else if (n[2]) inner = figureContent(["f", n[1], n[2], body], alt);
      else inner = body.map((b) => figureContent(b, alt)).join("");
      out += `<figure class="reveal">${inner}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
    }
    out += `</div>`;
  }
  const d = sec["G · Deliverables and outcomes"][3];
  out += `<section class="wrap sec reveal"><h2 class="title">${esc(d[0][2])}</h2><p class="lead">${esc(d[1][2])}</p><ul class="cols">${walkText(d[2]).map((t) => `<li>${esc(t[2])}</li>`).join("")}</ul></section>`;
  if (LIVE[p.slug]) out += `<section class="wrap sec tight">${eyebrow("LIVE PROJECT")}<div class="live">${LIVE[p.slug].map(([l, h]) => `<a class="btn solid" href="${h}"${external}><span>${l}</span><i>${arrow}</i></a>`).join("")}</div></section>`;
  const nextName = next.slug === "restaurant-management" ? "Restaurant Management" : next.slug === "portfolios" ? "Portfolios" : next.slug === "rebase" ? "Rebase" : next.name;
  out += `<section class="wrap sec next"><a href="${url(`work/${next.slug}.html`)}">${eyebrow("NEXT PROJECT")}<h2 class="title">${esc(nextName)} ${arrow}</h2><div class="stage coverstage short ${next.slug === "the-rovera" ? "fillimg" : ""}" style="--bg:${next.bg}">${next.cover ? `<div>${img(next.cover, "")}</div>` : `<span class="typo">Restaurant Menu &amp;<br>Billing Management</span>`}</div></a></section>`;
  return out;
}

function testimonialsPage() {
  const wall = cfg.showSampleTestimonials ? `<section class="wrap"><ul class="wall">${QUOTES.map(quoteCard).join("")}</ul><p class="muted small">${SAMPLE_NOTE}</p></section>` : "";
  return `<section class="wrap pagehead">${eyebrow("IN THEIR WORDS")}<h1 class="title">Testimonials</h1></section>${wall}${partners()}${mainCtas()}`;
}

const field = (name, label, o = {}) => `<div class="field ${o.wide ? "wide" : ""}"><label for="${o.id}">${label}</label>${o.area ? `<textarea id="${o.id}" name="${name}" rows="4"${o.req ? " required" : ""}></textarea>` : `<input id="${o.id}" name="${name}" type="${o.type || "text"}"${o.req ? " required" : ""}${o.auto ? ` autocomplete="${o.auto}"` : ""}>`}</div>`;
function booking() {
  const head = `<div class="bookhead reveal"><svg class="calicon" viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="10" width="52" height="48" rx="9" fill="#f26b57"/><path d="M6 24h52v25a9 9 0 0 1-9 9H15a9 9 0 0 1-9-9z" fill="#fff4ee"/><g fill="#f26b57">${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${14 + c * 10}" y="${30 + r * 8}" width="6" height="5" rx="1"/>`).join("")).join("")}</g><g stroke="#4a4a4a" stroke-width="4" stroke-linecap="round">${[18, 32, 46].map((x) => `<path d="M${x} 5v11"/>`).join("")}</g></svg><div><h2>Got a big idea? Let's map it.</h2><p>Book your strategy call with BISHUKA.</p></div></div>`;
  if (cfg.calLink) {
    const link = cfg.calLink.replace(/^https?:\/\/(app\.)?cal\.com\//, "").replace(/\/+$/, "");
    return `<section id="book" class="wrap sec book">${head}<div class="calframe reveal"><iframe src="https://cal.com/${esc(link)}?embed=true&theme=dark&layout=month_view" title="Choose a time on Cal.com" loading="lazy"></iframe></div><p class="powered"><a href="https://cal.com/${esc(link)}"${external}>Open on Cal.com ${arrow}</a></p></section>`;
  }
  return `<section id="book" class="wrap sec book">${head}
<div class="cal reveal" data-cal data-slots="${esc(JSON.stringify(cfg.callSlots))}">
<div class="cal-info"><p class="host"><img src="${url("assets/brand/bishuka-icon.png")}" alt="" width="512" height="512"><span>BISHUKA</span></p><h3>Strategy call with BISHUKA</h3><p>Book your strategy call.</p><ul class="facts"><li>20+ clients worked with</li><li>1,000+ screens designed and developed</li><li>99% client retention rate</li></ul>
<ul class="meta"><li><span aria-hidden="true">◷</span>${cfg.callMinutes}m</li><li><span aria-hidden="true">▣</span>Google Meet</li><li><span aria-hidden="true">◎</span><label class="sr" for="cal-tz">Your time zone</label><select id="cal-tz" data-tz-pick></select></li></ul></div>
<div class="cal-month"><div class="cal-bar"><p aria-live="polite"><b data-month></b> <span data-year></span></p><div><button type="button" data-prev-month aria-label="Previous month">‹</button><button type="button" data-next-month aria-label="Next month">›</button></div></div><div class="week" aria-hidden="true">${["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => `<span>${d}</span>`).join("")}</div><div class="days" data-days></div></div>
<div class="cal-times"><div class="cal-bar"><p data-dayname></p><div class="hours" role="group" aria-label="Time format"><button type="button" data-h="12" aria-pressed="false">12h</button><button type="button" data-h="24" aria-pressed="true">24h</button></div></div><p class="hint">Preferred time. We confirm it by email.</p>
<div class="slots" data-slot-list></div>
<form data-mail="Strategy call request" class="confirm" hidden><p data-chosen></p><input type="hidden" name="Preferred date"><input type="hidden" name="Preferred time"><input type="hidden" name="Time zone">${field("Name", "Full name", { id: "b-name", req: true, auto: "name" })}${field("Email", "Email", { id: "b-mail", type: "email", req: true, auto: "email" })}<button class="go" type="submit">Request by email ${arrow}</button><button class="back" type="button" data-back>Choose another time</button><p class="status" role="status"></p></form></div>
</div><noscript><p class="powered"><a href="mailto:${esc(cfg.email)}">Email us to arrange a call</a></p></noscript></section>`;
}
function contact() {
  const links = [["Email", cfg.email, "mailto:" + cfg.email], ["LinkedIn", "Follow us", cfg.linkedin], ["Behance", "See our work", cfg.behance]].filter((l) => l[2]);
  return `<section class="wrap pagehead">${eyebrow("CONTACT US")}<h1 class="title">Let's talk about your idea.</h1></section>
${booking()}
<section class="wrap sec">${eyebrow("PREFER TO WRITE?")}<h2 class="title">Send an enquiry</h2><form class="form" data-mail="Project enquiry">${field("Full name", "Full name", { id: "f-name", req: true, auto: "name" })}${field("Email", "Email", { id: "f-mail", type: "email", req: true, auto: "email" })}${field("Company", "Company", { id: "f-co", auto: "organization" })}${field("What do you need", "What do you need?", { id: "f-need" })}${field("Project", "Tell us about the project", { id: "f-msg", area: true, req: true, wide: true })}<div class="wide"><button class="btn solid" type="submit"><span>Send enquiry</span><i>${arrow}</i></button><p class="status" role="status"></p></div></form></section>
${stats(false)}<section class="wrap sec"><ul class="direct">${links.map(([k, v, h]) => `<li>${k} <a href="${esc(h)}">${esc(v)}</a></li>`).join("")}</ul></section>`;
}
function careers() {
  return `<section class="wrap pagehead">${eyebrow("CAREERS · WORK WITH US")}<h1 class="title">Let's make something meaningful.</h1></section>
<section class="wrap intro"><div><p class="lead">We welcome designers, developers, creative thinkers and collaborators who align with our approach.</p></div><div><p>Meaningful work begins with trust, respect and shared understanding.</p><p>Different perspectives make ideas stronger. Collaboration is fundamental to our process.</p></div></section>
<figure class="wrap studio reveal">${img("4211366789", "")}</figure>
<section class="wrap sec reveal">${eyebrow("JOIN US")}<h2 class="title">Ways to collaborate</h2><ul class="roles">${["Designers", "Developers", "Creative thinkers", "Collaborators"].map((r) => `<li><a href="#apply" data-role="${r}">${r}<span>${arrow}</span></a></li>`).join("")}</ul></section>
<section class="wrap sec" id="apply"><h2 class="title">Introduce yourself</h2><form class="form" data-mail="Career application">${field("Full name", "Full name", { id: "c-name", req: true, auto: "name" })}${field("Email", "Email", { id: "c-mail", type: "email", req: true, auto: "email" })}${field("Discipline", "Discipline", { id: "c-disc" })}${field("Portfolio link", "Portfolio link", { id: "c-link", type: "url", auto: "url" })}${field("Why BISHUKA", "Why BISHUKA?", { id: "c-why", area: true, req: true, wide: true })}<div class="wide"><button class="btn solid" type="submit"><span>Share your application</span><i>${arrow}</i></button><p class="status" role="status"></p></div></form></section>`;
}

/* ---------- build ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(SRC, "assets"), path.join(OUT, "assets"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
fs.copyFileSync(path.join(SRC, "styles.css"), path.join(OUT, "assets/styles.css"));
fs.copyFileSync(path.join(SRC, "assets/favicon.ico"), path.join(OUT, "favicon.ico")); // browsers and crawlers ask for it at the root
fs.writeFileSync(path.join(OUT, "assets/main.js"), `window.BSK=${JSON.stringify({ email: cfg.email })};\n` + fs.readFileSync(path.join(SRC, "main.js"), "utf8"));
const DESC = "BISHUKA is an independent creative agency working at the intersection of strategy, design, art and technology.";
const page = (file, title, body, current = file, desc = DESC) => write(file, { title, desc, body, current });
page("index.html", "BISHUKA · Creative Agency", home);
page("about-us.html", "About Us · BISHUKA", about);
page("services.html", "Services · BISHUKA", servicesPage);
page("works.html", "Selected Works · BISHUKA", works);
page("testimonials.html", "Testimonials · BISHUKA", testimonialsPage);
page("contact.html", "Contact Us · BISHUKA", contact);
page("careers.html", "Careers · BISHUKA", careers);
cases.forEach((c, i) => page(`work/${PROJECTS[i].slug}.html`, `${PROJECTS[i].name} · BISHUKA`, () => caseStudy(c, i), "works.html"));
const PRIVACY = [
  ["What you send us", "Our enquiry, application and newsletter forms open your own email app with your message filled in. Nothing is sent until you press send. We then receive your email address and whatever you chose to write, and we use it to reply to you and to handle your request."],
  ["Booking a call", "Calls are booked through Cal.com, shown inside this website, and held as online video calls. The details you enter there are handled by Cal.com and the video service under their own privacy policies, and they may use cookies. We receive your booking details so that we can meet you."],
  ["What this website stores", "We do not run advertising or analytics tools. Your browser keeps one small note that the opening animation has played, so it is not shown again in the same tab."],
  ["Hosting and links", "The company that hosts this website may keep standard technical logs, such as IP address and browser type. Links to other websites are covered by their own policies."],
  ["Keeping and deleting", "We keep messages only as long as we need them for the conversation or project, or as the law requires. We do not sell your information."],
];
write("privacy.html", { title: "Privacy · BISHUKA", desc: "How BISHUKA handles the information you share.", body: () => `<section class="wrap pagehead">${eyebrow("PRIVACY")}<h1 class="title">Privacy</h1><p class="lead">A short note on the information you share with BISHUKA.</p></section>
<section class="wrap legal">${PRIVACY.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join("")}<h2>Your choices</h2><p>To see, correct or delete the information we hold about you, write to <a href="mailto:${cfg.email}">${cfg.email}</a>.</p><p class="muted small">Last updated 4 December 2026.</p></section>` });
write("404.html", { title: "Page not found · BISHUKA", desc: DESC, body: () => `<section class="wrap pagehead center"><h1 class="title">Page not found.</h1>${button("Back to home", url("index.html"), "soft")}</section>` });
// The 404 page can be served from any depth, so it uses root-relative links.
const nf = path.join(OUT, "404.html");
fs.writeFileSync(nf, fs.readFileSync(nf, "utf8").replace(/(href|src)="(?!https?:|mailto:|#|\/)/g, '$1="/').replace(/="\/\.\//g, '="/'));
const mapped = cfg.allowSearchEngines && SITE;
if (mapped) fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), cfg.allowSearchEngines ? `User-agent: *\nAllow: /\n${mapped ? `Sitemap: ${SITE}/sitemap.xml\n` : ""}` : "User-agent: *\nDisallow: /\n");
console.log(`Built ${8 + cases.length} pages into ${OUT}`);
