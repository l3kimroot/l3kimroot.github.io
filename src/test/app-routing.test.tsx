import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches the independent CTF collection", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/ctf").at(-1)?.routeId).toBe("/ctf/");
  });

  it("keeps CTF articles separate from the collection", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/ctf/htb/example").at(-1)?.routeId).toBe("/ctf/$platform/$slug");
  });

  it("accepts the static directory URL without nesting articles inside the collection", () => {
    const router = createRouter({
      routeTree,
      trailingSlash: "preserve",
      context: { queryClient: new QueryClient() },
    });
    expect(router.matchRoutes("/ctf/").at(-1)?.routeId).toBe("/ctf/");
    expect(router.matchRoutes("/ctf/htb/example/").map((match) => match.routeId)).toEqual([
      rootRouteId,
      "/ctf/$platform/$slug",
    ]);
  });
});
