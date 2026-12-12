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

it("deixa entrar no cardápio em português sem escolher idioma antes", async () => {
  render(<MemoryRouter><I18nProvider><App /></I18nProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("link", { name: "Ver cardápio" }));
  expect(await screen.findByRole("heading", { name: "Carta completa", level: 1 })).toBeVisible();
});

it("permite trocar o idioma antes de abrir o cardápio", async () => {
  render(<MemoryRouter><I18nProvider><App /></I18nProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("link", { name: /view menu/i }));
  expect(await screen.findByRole("heading", { name: "Full menu", level: 1 })).toBeVisible();
  localStorage.removeItem("bella-cucina:lang");
});

it("combina busca sem acento com categorias e restaura a lista ao limpar", async () => {
  localStorage.removeItem("bella-cucina:lang");
  render(<MemoryRouter initialEntries={["/cardapio"]}><I18nProvider><App /></I18nProvider></MemoryRouter>);
  const search = screen.getByRole("textbox", { name: "Buscar pratos" });
  fireEvent.change(search, { target: { value: "Tiramisu" } });
  expect(screen.getByRole("heading", { name: /tiramisù/i })).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("1 prato");
  const pizza = screen.getByRole("button", { name: "Pizzas" });
  fireEvent.click(pizza);
  expect(pizza).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText(/Nenhum prato encontrado/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
  expect(search).toHaveValue("");
  expect(pizza).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("heading", { name: "Pizza Margherita DOC" })).toBeVisible();
});
