const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const caseStudies = fs.readdirSync(path.join(root, "projects")).map((f) => `projects/${f}`);
const pages = ["index.html", ...caseStudies];
const html = read("index.html");
const css = read("assets/site.css");
const js = read("assets/site.js");

test("every page has the metadata search engines and link previews need", () => {
  for (const page of pages) {
    const source = read(page);
    assert.match(source, /<html lang="en" data-title-vi="[^"]+">/, page);
    assert.match(source, /<title>[^<]+<\/title>/, page);
    assert.match(source, /<meta name="description" content="[^"]{60,200}">/, page);
    assert.match(source, /<link rel="canonical" href="https:\/\//, page);
    assert.match(source, /<meta property="og:image"/, page);
    assert.equal((source.match(/<h1[\s>]/g) || []).length, 1, `${page} needs exactly one h1`);
  }
  for (const page of caseStudies) assert.ok(read("sitemap.xml").includes(page), `${page} missing from sitemap`);
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(person.jobTitle, "Fullstack AI Engineer");
});

test("English and Vietnamese copy stay in pairs", () => {
  for (const page of pages) {
    const source = read(page);
    const count = (lang) => (source.match(new RegExp(`<(?:span|p|text) lang="${lang}"`, "g")) || []).length;
    assert.ok(count("en") > 20, page);
    assert.equal(count("en"), count("vi"), `${page} has an untranslated block`);
  }
  assert.match(css, /html\[lang="en"\] body \[lang="vi"\],html\[lang="vi"\] body \[lang="en"\]\{display:none\}/);
});

test("English copy has no Vietnamese diacritics in names or places", () => {
  for (const page of pages) {
    const source = read(page).replaceAll("NĐ-CP", ""); // the one term quoted on purpose
    const english = [...source.matchAll(/<(span|p|text) lang="en"[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => m[2]);
    const meta = [...source.matchAll(/<title>[^<]*|<meta [^>]*content="[^"]*"/g)].map((m) => m[0]);
    for (const text of [...english, ...meta]) assert.doesNotMatch(text.normalize("NFD"), /[\u0300-\u036fđĐ]/, `${page}: ${text}`);
    assert.doesNotMatch(source.replace(/<(span|p|text) lang="vi"[\s\S]*?<\/\1>/g, "").replace(/<script[\s\S]*?<\/script>|data-(?:title|label)-vi="[^"]*"|<button class="lang-toggle"[^<]*/g, "").normalize("NFD"), /[\u0300-\u036fđĐ]/, page);
  }
});

test("contains the supplied profile, experience, and education copy", () => {
  for (const copy of ["Pham Ngoc Tho", "Phạm Ngọc Thọ", "Ninh Binh, Viet Nam", "Fullstack AI Engineer", "JVB Việt Nam, chi nhánh Ninh Bình", "Học viện Công nghệ Gen AI / Army Technology", "AI Engineer, VDCD Ninh Bình", "Instructor, MindX Technology School", "React, Python, Scratch",
    "Cử nhân Trí tuệ nhân tạo", "Đại học Thăng Long", "Cole, 2025", "Cole, 2026", "mailto:phamtho034ls@gmail.com"]) {
    assert.ok(html.includes(copy), `Missing: ${copy}`);
  }
});

test("features three projects, each with a diagram and a case study", () => {
  const projects = html.match(/<article class="project"[\s\S]*?<\/article>/g);
  assert.equal(projects.length, 3);
  for (const project of projects) {
    assert.match(project, /<svg [^>]*role="img" aria-label="[^"]+"/);
    assert.match(project, /href="projects\/[a-z0-9-]+\.html"/);
  }
});

test("old section links keep working", () => {
  for (const id of ["home", "about", "skills", "projects", "experience", "education", "certifications", "contact", "government-ai-copilot", "ocr-v3", "face-ai"]) {
    assert.ok(html.includes(`id="${id}"`), `Missing id: ${id}`);
  }
});

test("links resolve and external links are safe", () => {
  for (const page of pages) {
    const source = read(page);
    for (const [, href] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|data:)/.test(href)) continue;
      const [file, hash] = href.split("#");
      const target = path.join(root, path.dirname(page), file || path.basename(page));
      assert.ok(fs.existsSync(target), `${page}: ${href}`);
      if (hash) assert.ok(fs.readFileSync(target, "utf8").includes(`id="${hash}"`), `${page}: ${href}`);
    }
    for (const [link] of source.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert.match(link, /rel="noopener noreferrer"/);
  }
  assert.ok(fs.existsSync(path.join(root, "assets/og.png")));
});

test("private projects link to no source, and no placeholder or skill percentage is visible", () => {
  for (const [id, end] of [["ocr-v3", "</article>"], ["people-counting", "</li>"]]) {
    const start = html.indexOf(`id="${id}"`);
    assert.notEqual(start, -1, id);
    const section = html.slice(start, html.indexOf(end, start));
    assert.doesNotMatch(section, /github\.com/i);
  }
  for (const page of pages) {
    const visible = read(page).replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>/g, "");
    assert.doesNotMatch(visible, /\[(?:TBD|TODO|bổ sung|điền|thêm ảnh)/i, page);
    assert.doesNotMatch(visible, /\b(?:Python|RAG|AI)\s+\d+%/i, page);
  }
});

test("supports small screens, focus, reduced motion, and accessible controls", () => {
  assert.match(css, /@media\(max-width:360px\)/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(html, /aria-expanded="false" aria-controls="nav-menu"/);
  assert.match(html, /role="status" data-copy-status/);
  assert.match(js, /navigator\.clipboard/);
});
