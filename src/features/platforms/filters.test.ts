import { samplePlatforms } from "@/test/platforms";
import {
  addedFilters,
  countActiveFacets,
  countFacetOptions,
  EMPTY_FILTERS,
  filterPlatforms,
  parseFilters,
  serializeFilters,
  toggleFacet,
  type Filters,
} from "./filters";

function names(filters: Partial<Filters>): string[] {
  return filterPlatforms(samplePlatforms, { ...EMPTY_FILTERS, ...filters }).map(
    (platform) => platform.name,
  );
}

describe("parseFilters and serializeFilters", () => {
  it("round-trips a filtered view through the URL", () => {
    const filters: Filters = {
      ...EMPTY_FILTERS,
      query: "node js",
      region: "africa",
      open: ["worldwide", "varies"],
      cost: ["free"],
    };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
  });

  it("ignores unknown values in a shared link", () => {
    const params = new URLSearchParams(
      "open=worldwide,maybe&region=atlantis&type=nope&other=1",
    );
    expect(parseFilters(params)).toEqual({
      ...EMPTY_FILTERS,
      open: ["worldwide"],
    });
  });

  it("leaves the URL clean when nothing is active", () => {
    expect(serializeFilters({ ...EMPTY_FILTERS, query: "  " }).toString()).toBe(
      "",
    );
  });
});

describe("toggleFacet", () => {
  it("adds and removes an option, and ignores values outside the facet", () => {
    const on = toggleFacet(EMPTY_FILTERS, "open", "worldwide");
    expect(on.open).toEqual(["worldwide"]);
    expect(countActiveFacets(on)).toBe(1);
    expect(toggleFacet(on, "open", "worldwide")).toEqual(EMPTY_FILTERS);
    expect(toggleFacet(EMPTY_FILTERS, "open", "dev")).toEqual(EMPTY_FILTERS);
  });
});

describe("addedFilters", () => {
  it("names what was turned on and leaves the search text out", () => {
    const before = toggleFacet(EMPTY_FILTERS, "type", "job-board");
    const after = {
      ...toggleFacet(before, "cost", "free"),
      query: "private words",
      region: "africa" as const,
    };
    expect(addedFilters(before, after)).toEqual([
      { filter: "region", value: "africa" },
      { filter: "cost", value: "free" },
    ]);
    expect(addedFilters(after, EMPTY_FILTERS)).toEqual([]);
  });
});

describe("filterPlatforms", () => {
  it("returns everything without filters", () => {
    expect(names({})).toEqual(["Alfa", "Bravo", "Charlie"]);
  });

  it("matches text without accents, in any word order", () => {
    expect(names({ query: "resume programming" })).toEqual(["Alfa"]);
  });

  it("widens within a facet and narrows across facets", () => {
    expect(names({ open: ["worldwide", "regions"] })).toEqual([
      "Alfa",
      "Bravo",
    ]);
    expect(names({ open: ["worldwide", "regions"], cost: ["paid"] })).toEqual([
      "Bravo",
    ]);
  });

  it("hides only the platforms known to leave the region out", () => {
    expect(names({ region: "asia" })).toEqual(["Alfa", "Charlie"]);
    expect(names({ region: "europe" })).toEqual(["Alfa", "Bravo", "Charlie"]);
  });

  it("finds a platform limited to a country through its region", () => {
    expect(names({ region: "latin-america", open: ["regions"] })).toEqual([
      "Bravo",
    ]);
  });
});

describe("countFacetOptions", () => {
  it("counts an option against the other filters, not its own", () => {
    const filters: Filters = {
      ...EMPTY_FILTERS,
      open: ["worldwide"],
      region: "asia",
    };
    const open = countFacetOptions(samplePlatforms, filters, "open");
    const type = countFacetOptions(samplePlatforms, filters, "type");
    expect(open.get("unconfirmed")).toBe(1);
    expect(open.get("regions")).toBe(0);
    expect(type.get("job-board")).toBe(1);
    expect(type.get("talent-marketplace")).toBe(0);
  });
});
