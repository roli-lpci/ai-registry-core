import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { organizationPages } from "../organizationPages";
import { INFERRED_DISCLAIMER } from "./orgBadge";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const org = {
  id: "example-lab",
  name: "R&D Lab",
  description: "Research $& practice",
  website: "https://example.org/",
};

describe("static organization pages", () => {
  it("links the directory, profile, website and scoped feed at either base", () => {
    for (const base of ["/", "/ai-registry-core/"]) {
      const pages = new Map(organizationPages(index, [org], base));
      const home = pages.get("index.html")!;
      const page = pages.get("orgs/example-lab/index.html")!;
      assert.ok(home.includes('href="' + base + 'orgs/example-lab"'));
      assert.ok(
        home.includes("<title>AI Registry — Eclipse Foundation</title>"),
      );
      assert.match(page, /<h1[^>]*>R&amp;D Lab<\/h1>/);
      assert.ok(page.includes('href="https://example.org/"'));
      assert.ok(
        page.includes('href="' + base + 'api/v1/orgs/example-lab.json"'),
      );
      assert.ok(page.includes('content="Research $&amp; practice"'));
      assert.ok(
        page.includes('content="https://ai.open-vsx.org/orgs/example-lab"'),
      );
      assert.equal(page.match(/property="og:url"/g)?.length, 1);
      assert.equal(page.match(/<title>/g)?.length, 1);
      assert.ok(!page.includes("inferred"));
      assert.ok(page.includes('src="/src/main.tsx"'));
    }
  });

  it("keeps inferred status visible and renders feed values as text", () => {
    const pages = new Map(
      organizationPages(
        index,
        [
          {
            ...org,
            inferred: true,
            website: "javascript:void(0)",
            name: "Sample </title><b>",
            description: '"><b>',
          },
        ],
        "/",
      ),
    );
    const page = pages.get("orgs/example-lab/index.html")!;
    assert.ok(page.includes(INFERRED_DISCLAIMER.replace("'", "&#x27;")));
    assert.match(page, /<title>.*\(inferred\)/);
    assert.ok(pages.get("index.html")!.includes("(inferred)"));
    assert.doesNotMatch(page, /<b>|javascript:void/);
  });

  it("rejects invalid output paths and missing template markers", () => {
    assert.throws(
      () => [...organizationPages(index, [{ ...org, id: "../oops" }], "/")],
      /Invalid organization ID/,
    );
    assert.throws(
      () => [...organizationPages("", [org], "/")],
      /template markers/,
    );
  });
});
