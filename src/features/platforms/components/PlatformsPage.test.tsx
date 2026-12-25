// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { homePaths } from "@/config/paths";
import { samplePlatforms } from "@/test/platforms";
import { PlatformsPage } from "./PlatformsPage";

function renderPage(url = "/"): ReturnType<typeof createMemoryRouter> {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: (
          <PlatformsPage
            paths={homePaths}
            title="Platforms"
            intro={null}
            platforms={samplePlatforms}
          />
        ),
      },
    ],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

/** Rows are found by slug, because a row that never opened has no details. */
function summary(slug: string): HTMLElement {
  const element = document.getElementById(slug);
  if (!element) throw new Error(`${slug} has no row`);
  return element;
}

function row(slug: string): HTMLElement {
  const details = summary(slug).closest("details");
  if (!details) throw new Error(`${slug} has no details`);
  return details;
}

function rowSlugs(): string[] {
  return [...document.querySelectorAll("summary[id]")].map(({ id }) => id);
}

/** jsdom applies no stylesheet, so both layouts are there. Use the first. */
function searchbox(): HTMLElement {
  const [first] = screen.getAllByRole("searchbox");
  if (!first) throw new Error("No search field");
  return first;
}

describe("PlatformsPage", () => {
  it("applies the filters and the selection found in a shared link", () => {
    renderPage("/?open=worldwide,regions&platform=bravo");
    expect(rowSlugs()).toEqual(["alfa", "bravo"]);
    expect(row("bravo")).toHaveAttribute("open");
    expect(row("alfa")).not.toHaveAttribute("open");
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3 platforms");
  });

  it("links the shorter lists after the last row", () => {
    renderPage();
    const lists = screen.getByRole("navigation", { name: "Shorter lists" });
    expect(
      within(lists).getByRole("link", { name: /only for developers/ }),
    ).toHaveAttribute("href", "/categories/developers-only/");
    expect(within(lists).getAllByRole("link")).toHaveLength(4);
  });

  it("writes the active filters to the URL and clears them", async () => {
    const user = userEvent.setup();
    const router = renderPage();

    await user.type(searchbox(), "remote");
    await user.click(screen.getByRole("checkbox", { name: /^Paid/ }));
    expect(rowSlugs()).toEqual(["bravo"]);
    expect(router.state.location.search).toBe("?q=remote&cost=paid");

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(rowSlugs()).toEqual(["alfa", "bravo", "charlie"]);
    expect(searchbox()).toHaveValue("");
    expect(router.state.location.search).toBe("");
  });

  it("narrows by region and removes it from its chip", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("radio", { name: "Asia" }));
    expect(rowSlugs()).toEqual(["alfa", "charlie"]);
    await user.click(
      screen.getByRole("button", { name: "Remove filter: Asia" }),
    );
    expect(rowSlugs()).toHaveLength(3);
  });

  it("opens one row at a time and lets the reader close it", async () => {
    const user = userEvent.setup();
    const router = renderPage("/?platform=alfa");
    expect(row("alfa")).toHaveAttribute("open");

    await user.click(summary("charlie"));
    expect(row("charlie")).toHaveAttribute("open");
    expect(row("alfa")).not.toHaveAttribute("open");
    expect(router.state.location.search).toBe("?platform=charlie");

    await user.click(summary("charlie"));
    expect(row("charlie")).not.toHaveAttribute("open");
    expect(row("alfa")).not.toHaveAttribute("open");
    expect(router.state.location.search).toBe("");
  });

  it("starts with every row closed", () => {
    renderPage();
    for (const name of ["alfa", "bravo", "charlie"]) {
      expect(row(name)).not.toHaveAttribute("open");
    }
  });

  it("closes with the button and gives the focus back to the row", async () => {
    const user = userEvent.setup();
    renderPage("/?platform=bravo");
    await user.click(
      within(row("bravo")).getByRole("button", { name: "Close details" }),
    );
    expect(row("bravo")).not.toHaveAttribute("open");
    expect(document.activeElement).toHaveAttribute("id", "bravo");
  });

  it("closes with Escape, except while the reader is searching", async () => {
    const user = userEvent.setup();
    renderPage("/?platform=bravo");
    await user.click(searchbox());
    await user.keyboard("{Escape}");
    expect(row("bravo")).toHaveAttribute("open");

    await user.click(screen.getByRole("radio", { name: "All regions" }));
    await user.keyboard("{Escape}");
    expect(row("bravo")).not.toHaveAttribute("open");
    expect(screen.getByRole("radio", { name: "All regions" })).toHaveFocus();
  });

  it("shows the evidence, and says so when there is none", async () => {
    const user = userEvent.setup();
    renderPage("/?platform=alfa");
    const alfa = within(row("alfa"));
    expect(alfa.getByText("Open to people from any country.")).toHaveAttribute(
      "lang",
      "en",
    );
    expect(alfa.getByRole("link", { name: /^example\.com/ })).toHaveAttribute(
      "href",
      "https://www.example.com/faq",
    );
    expect(
      within(row("bravo")).getAllByText("Brazil and Europe only"),
    ).not.toHaveLength(0);
    await user.click(summary("charlie"));
    expect(
      within(row("charlie")).getByText(/We found no page that shows/),
    ).toBeInTheDocument();
  });

  it("offers a way out when nothing matches", async () => {
    const user = userEvent.setup();
    renderPage("/?q=zzz");
    expect(rowSlugs()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(rowSlugs()).toHaveLength(3);
  });

  it("moves the focus to the search field with Ctrl K", async () => {
    // jsdom has no layout, so visibility is always true here.
    HTMLElement.prototype.checkVisibility = () => true;
    const user = userEvent.setup();
    renderPage();
    await user.keyboard("{Control>}k{/Control}");
    expect(document.activeElement).toHaveAttribute("type", "search");
  });
});
