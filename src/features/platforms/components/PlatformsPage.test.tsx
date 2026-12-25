// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IntlProvider } from "react-intl";
import { createMemoryRouter, RouterProvider } from "react-router";
import { homePaths } from "@/config/paths";
import { messages } from "@/i18n/locale";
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
  render(
    <IntlProvider locale="en" messages={messages.en}>
      <RouterProvider router={router} />
    </IntlProvider>,
  );
  return router;
}

function row(name: string): HTMLElement {
  const heading = screen.getByRole("heading", { name, level: 2, hidden: true });
  const details = heading.closest("details");
  if (!details) throw new Error(`${name} has no row`);
  return details;
}

function summary(name: string): HTMLElement {
  const element = row(name).querySelector("summary");
  if (!element) throw new Error(`${name} has no summary`);
  return element;
}

function rowNames(): (string | null)[] {
  return screen
    .queryAllByRole("heading", { level: 2, hidden: true })
    .filter((heading) => heading.closest("details"))
    .map((heading) => heading.textContent);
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
    expect(rowNames()).toEqual(["Alfa", "Bravo"]);
    expect(row("Bravo")).toHaveAttribute("open");
    expect(row("Alfa")).not.toHaveAttribute("open");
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
    expect(rowNames()).toEqual(["Bravo"]);
    expect(router.state.location.search).toBe("?q=remote&cost=paid");

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(rowNames()).toEqual(["Alfa", "Bravo", "Charlie"]);
    expect(searchbox()).toHaveValue("");
    expect(router.state.location.search).toBe("");
  });

  it("narrows by region and removes it from its chip", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("radio", { name: "Asia" }));
    expect(rowNames()).toEqual(["Alfa", "Charlie"]);
    await user.click(
      screen.getByRole("button", { name: "Remove filter: Asia" }),
    );
    expect(rowNames()).toHaveLength(3);
  });

  it("opens one row at a time and lets the reader close it", async () => {
    const user = userEvent.setup();
    const router = renderPage("/?platform=alfa");
    expect(row("Alfa")).toHaveAttribute("open");

    await user.click(summary("Charlie"));
    expect(row("Charlie")).toHaveAttribute("open");
    expect(row("Alfa")).not.toHaveAttribute("open");
    expect(router.state.location.search).toBe("?platform=charlie");

    await user.click(summary("Charlie"));
    expect(row("Charlie")).not.toHaveAttribute("open");
    expect(row("Alfa")).not.toHaveAttribute("open");
    expect(router.state.location.search).toBe("");
  });

  it("starts with every row closed", () => {
    renderPage();
    for (const name of ["Alfa", "Bravo", "Charlie"]) {
      expect(row(name)).not.toHaveAttribute("open");
    }
  });

  it("closes with the button and gives the focus back to the row", async () => {
    const user = userEvent.setup();
    renderPage("/?platform=bravo");
    await user.click(
      within(row("Bravo")).getByRole("button", { name: "Close details" }),
    );
    expect(row("Bravo")).not.toHaveAttribute("open");
    expect(document.activeElement).toHaveAttribute("id", "bravo");
  });

  it("closes with Escape, except while the reader is searching", async () => {
    const user = userEvent.setup();
    renderPage("/?platform=bravo");
    await user.click(searchbox());
    await user.keyboard("{Escape}");
    expect(row("Bravo")).toHaveAttribute("open");

    await user.click(screen.getByRole("radio", { name: "All regions" }));
    await user.keyboard("{Escape}");
    expect(row("Bravo")).not.toHaveAttribute("open");
    expect(screen.getByRole("radio", { name: "All regions" })).toHaveFocus();
  });

  it("shows the evidence, and says so when there is none", () => {
    renderPage("/?platform=alfa");
    const alfa = within(row("Alfa"));
    expect(alfa.getByText("Open to people from any country.")).toHaveAttribute(
      "lang",
      "en",
    );
    expect(alfa.getByRole("link", { name: /^example\.com/ })).toHaveAttribute(
      "href",
      "https://www.example.com/faq",
    );
    expect(
      within(row("Bravo")).getAllByText("Brazil and Europe only"),
    ).not.toHaveLength(0);
    expect(
      within(row("Charlie")).getByText(/We found no page that shows/),
    ).toBeInTheDocument();
  });

  it("offers a way out when nothing matches", async () => {
    const user = userEvent.setup();
    renderPage("/?q=zzz");
    expect(rowNames()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(rowNames()).toHaveLength(3);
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
