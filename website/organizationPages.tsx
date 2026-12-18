import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { INFERRED_DISCLAIMER, organizationTitle } from "./src/orgBadge.ts";
import { sanitizeUrl } from "./src/sanitize.ts";
import type { Organization } from "./src/types.ts";

// React replaces the contents of #root when it mounts. Readers without
// JavaScript can still follow the same links to the organization and its feed.
export function* organizationPages(
  index: string,
  organizations: Organization[],
  base: string,
): Generator<[string, string]> {
  const root = '<div id="root"></div>';
  const preview =
    /<!-- registry preview -->[\s\S]*?<!-- end registry preview -->/;
  if (!index.includes(root) || !preview.test(index))
    throw new Error("Missing registry HTML template markers");

  for (const org of organizations) {
    if (!/^[a-z0-9-]+$/.test(org.id))
      throw new Error("Invalid organization ID");
    const title = organizationTitle(org);
    const url = "https://ai.open-vsx.org/orgs/" + org.id;
    const website = sanitizeUrl(org.website);
    const head = renderToStaticMarkup(
      <React.Fragment>
        <title>{title}</title>
        <meta name="description" content={org.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={org.description} />
      </React.Fragment>,
    );
    const body = renderToStaticMarkup(
      <div id="root">
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-3 break-words">
          <a className="text-primary underline" href={base}>
            All organizations
          </a>
          <h1 className="text-2xl font-bold">{org.name}</h1>
          {org.inferred && <p>{INFERRED_DISCLAIMER}</p>}
          <p>{org.description}</p>
          {website && (
            <p>
              <a className="text-primary underline" href={website}>
                {org.website}
              </a>
            </p>
          )}
          <a
            className="text-primary underline"
            href={base + "api/v1/orgs/" + org.id + ".json"}
          >
            View artifacts (JSON)
          </a>
        </main>
      </div>,
    );
    yield [
      "orgs/" + org.id + "/index.html",
      index.replace(preview, () => head).replace(root, () => body),
    ];
  }

  const directory = renderToStaticMarkup(
    <div id="root">
      <noscript>
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-3 break-words">
          <h1 className="text-2xl font-bold">AI Registry organizations</h1>
          <ul>
            {organizations.map((org) => (
              <li key={org.id}>
                <a
                  className="text-primary underline"
                  href={base + "orgs/" + org.id}
                >
                  {org.name}
                </a>
                {org.inferred && " (inferred)"}
              </li>
            ))}
          </ul>
        </main>
      </noscript>
    </div>,
  );
  yield ["index.html", index.replace(root, () => directory)];
}
