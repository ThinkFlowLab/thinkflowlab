import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const read = (path) => readFileSync(fileURLToPath(new URL(`../public/${path}`, import.meta.url)), "utf8");
const page = read("openskydive/index.html");
const PHRASE = "alternative to OpenAI Skydive";

const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const text = (fragment) =>
  fragment
    .replace(/<svg[\s\S]*?<\/svg>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|#39);/g, (entity) => entities[entity])
    .replace(/\s+/g, " ")
    .trim();

const structuredData = () => {
  const match = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, "the page has structured data");
  return JSON.parse(match[1])["@graph"];
};

test("the title, the description and the main heading say what openSkydive is an alternative to", () => {
  const title = page.match(/<title>(.*?)<\/title>/)[1];
  const description = page.match(/<meta name="description" content="(.*?)">/)[1];
  const heading = text(page.match(/<h1[\s\S]*?<\/h1>/)[0]);
  for (const [name, value] of Object.entries({ title, description, heading })) assert.ok(value.includes(PHRASE), `${name}: ${value}`);
  assert.ok(title.length <= 60, `the title has ${title.length} characters`);
  assert.ok(description.length <= 160, `the description has ${description.length} characters`);
});

test("the questions in the structured data are the questions on the page, word for word", () => {
  const faq = page.slice(page.indexOf('<section id="faq"'));
  const shown = [...faq.slice(0, faq.indexOf("</section>")).matchAll(/<details[\s\S]*?<\/details>/g)].map(([item]) => ({
    question: text(item.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)[1]),
    answer: text(item.match(/<\/summary>([\s\S]*?)<\/details>/)[1]),
  }));
  const declared = structuredData()
    .find((node) => node["@type"] === "FAQPage")
    .mainEntity.map((entry) => ({ question: entry.name, answer: entry.acceptedAnswer.text }));
  assert.ok(shown.length > 0);
  assert.deepEqual(declared, shown);
});

test("the share image and the project guide the page names are files of the site", () => {
  const image = page.match(/<meta property="og:image" content="https:\/\/thinkflowlab\.ai\/(.*?)">/)[1];
  assert.ok(readFileSync(fileURLToPath(new URL(`../public/${image}`, import.meta.url))).length > 0);
  assert.ok(read("openskydive/llms.txt").includes(PHRASE));
  assert.equal(structuredData().find((node) => node["@type"] === "SoftwareApplication").image, `https://thinkflowlab.ai/${image}`);
});

test("the sitemap lists the page, and robots.txt names the sitemap", () => {
  assert.ok(read("sitemap.xml").includes("<loc>https://thinkflowlab.ai/openskydive/</loc>"));
  assert.ok(read("robots.txt").includes("Sitemap: https://thinkflowlab.ai/sitemap.xml"));
});
