// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import server from "../server";

describe("workers.dev address", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("shows the published Lovable site, keeping path and query", async () => {
    const fetched = vi.fn(async (_request: Request) => new Response("lovable"));
    vi.stubGlobal("fetch", fetched);
    const response = await server.fetch(
      new Request("https://freehold-menu-and-messages.melvinsingi122.workers.dev/reserve?guests=2"),
      {},
      {},
    );
    expect(await response.text()).toBe("lovable");
    expect(fetched.mock.calls[0]?.[0].url).toBe(
      "https://freehold-menu-and-messages.lovable.app/reserve?guests=2",
    );
  });
});
