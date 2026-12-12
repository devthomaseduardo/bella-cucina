import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import { I18nProvider } from "./i18n/I18nProvider";

vi.mock("embla-carousel-react", () => ({ default: () => [() => {}, undefined] }));

function CurrentPath() {
  return <output aria-label="Rota atual">{useLocation().pathname}</output>;
}

afterEach(() => vi.unstubAllGlobals());

it("abre o cardápio por link direto e permite voltar ao início", async () => {
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  render(
    <MemoryRouter initialEntries={["/cardapio"]}>
      <I18nProvider><App /><CurrentPath /></I18nProvider>
    </MemoryRouter>,
  );
  expect(await screen.findByRole("heading", { name: "Carta completa" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: /voltar ao início/i }));
  expect(screen.getByLabelText("Rota atual")).toHaveTextContent("/menu");
  expect(screen.queryByRole("link", { name: /voltar ao início/i })).not.toBeInTheDocument();
});
