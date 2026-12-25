import { pageMetadata, personJsonLd, routes, SITE_URL } from "./seo";

const all = routes.map((r) => pageMetadata(r));

test("every page has its own title and a description that fits in search results", () => {
  const titles = all.map((m) => JSON.stringify(m.title));
  const descriptions = all.map((m) => m.description!);
  expect(new Set(titles).size).toBe(5);
  expect(new Set(descriptions).size).toBe(5);
  for (const d of descriptions) expect(d.length).toBeLessThanOrEqual(160);
});

test("the person data links the profiles and leaves out contact details", () => {
  const person = JSON.parse(personJsonLd());
  expect(person["@type"]).toBe("Person");
  expect(person.url).toBe(SITE_URL);
  expect(person.sameAs).toHaveLength(3);
  expect(personJsonLd()).not.toMatch(/@gmail|tel|address|</);
});
