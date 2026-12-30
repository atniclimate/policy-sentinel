// The focus page: a shared address opens it without sending anything, a pressed
// search leaves it for Results with a way back, and closing clears the address.
import { cleanup, render, waitFor, within } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadSources, readPolicy, search } from "../../demo/api";
import { App } from "../../demo/main";
import { focus as FOCUS } from "../../src/demo/copy/focus";
import { searchResult, sources } from "./frontend-fixtures";

vi.mock("../../demo/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../demo/api")>()),
  loadSources: vi.fn(),
  readPolicy: vi.fn(),
  search: vi.fn(),
}));
vi.mock("../../demo/pdf-fonts", () => ({
  loadPdfFonts: vi.fn(),
  loadPdfSeal: vi.fn(),
}));
vi.mock("../../src/demo/pdf", () => ({ buildPdf: vi.fn() }));

vi.hoisted(() => {
  vi.stubGlobal("__APP_VERSION__", "test-version");
});

const TITLE = "Bipartisan American Affordability and Jobs Act of 2026";

beforeEach(() => {
  vi.resetAllMocks();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
  vi.mocked(loadSources).mockResolvedValue(sources);
  vi.mocked(search).mockResolvedValue(searchResult());
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

function open(address: string) {
  window.history.replaceState(null, "", address);
  const { container } = render(<App />);
  const pane = container.querySelector(".pane-results") as HTMLElement;
  return { container, pane, ui: within(pane) };
}

describe("the focus page", () => {
  it("opens from a shared address with links and read dates, and sends nothing", async () => {
    const { container, pane, ui } = open("/#focus=baaja");
    expect(
      ui.getByRole("heading", { level: 2, name: TITLE }),
    ).toBeInTheDocument();
    expect(container.querySelector(".shell")).toHaveAttribute(
      "data-pane",
      "results",
    );
    expect(pane).toHaveTextContent(FOCUS.limits);
    const rows = pane.querySelectorAll(".focus-topic .focus-rows > li");
    expect(rows.length).toBeGreaterThan(30);
    for (const row of rows) {
      expect(row.querySelector("a[href^='https://']")).not.toBeNull();
      expect(row).toHaveTextContent(/read \d{4}-\d{2}-\d{2}/);
    }
    await waitFor(() => expect(loadSources).toHaveBeenCalled());
    expect(search).not.toHaveBeenCalled();
    expect(readPolicy).not.toHaveBeenCalled();
  });

  it("ignores an address that names no listed page", () => {
    const { ui } = open("/#focus=salmon");
    expect(ui.getByRole("heading", { level: 2 })).toHaveTextContent("Results");
    expect(
      ui.getByRole("button", { name: FOCUS.open("BAAJA") }),
    ).toBeInTheDocument();
  });

  it("runs a topic's search in Results, offers the way back, and closes to a clean address", async () => {
    const user = userEvent.setup();
    const { pane, ui } = open("/");
    await user.click(ui.getByRole("button", { name: FOCUS.open("BAAJA") }));
    expect(window.location.hash).toBe("#focus=baaja");
    const chip = await ui.findByRole("button", {
      name: "Search this issue: Section 106 consultation",
      hidden: true,
    });
    await waitFor(() => expect(chip).toHaveAttribute("aria-disabled", "false"));
    await user.click(chip);
    await waitFor(() => expect(search).toHaveBeenCalled());
    expect(ui.getByRole("heading", { level: 2 })).toHaveTextContent("Results");
    await user.click(ui.getByRole("button", { name: FOCUS.back("BAAJA") }));
    expect(ui.getByRole("heading", { level: 2 })).toHaveTextContent(TITLE);
    expect(pane).toHaveFocus();
    await user.click(ui.getByRole("button", { name: FOCUS.close }));
    expect(window.location.hash).toBe("#mode=research");
    expect(ui.getByRole("heading", { level: 2 })).toHaveTextContent("Results");
  });

  it("copies an address with no search words or settings, or shows it when copying fails", async () => {
    const user = userEvent.setup();
    const { pane, ui } = open("/?theme=light#focus=baaja");
    const writeText = vi.fn().mockResolvedValueOnce(undefined);
    vi.spyOn(navigator, "clipboard", "get").mockReturnValue({
      writeText,
    } as unknown as Clipboard);
    await user.click(ui.getByRole("button", { name: FOCUS.copyLink }));
    const address = `${window.location.origin}/#focus=baaja`;
    expect(writeText).toHaveBeenCalledWith(address);
    await waitFor(() => expect(pane).toHaveTextContent(FOCUS.copied));
    writeText.mockRejectedValueOnce(new Error("denied"));
    await user.click(ui.getByRole("button", { name: FOCUS.copyLink }));
    await waitFor(() =>
      expect(pane).toHaveTextContent(FOCUS.copyFailed(address)),
    );
  });
});
