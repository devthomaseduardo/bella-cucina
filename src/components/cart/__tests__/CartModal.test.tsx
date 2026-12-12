import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CartModal from "@/components/cart/CartModal";
import { CartProvider, useCart } from "@/components/cart/CartContext";

const dish = { id: "pizza", name: "Pizza Margherita", price: 58, image: "/pizza.png", category: "pizza" };

function Shopper() {
  const cart = useCart();
  return <>
    <button onClick={() => cart.addItem(dish)}>Adicionar pizza</button>
    {cart.items.length > 0 && <CartModal open onOpenChange={() => {}} />}
  </>;
}

function Checkout({ close }: { close: (open: boolean) => void }) {
  const cart = useCart();
  return <>
    <button onClick={() => cart.addItem(dish)}>Adicionar pizza</button>
    <CartModal open onOpenChange={close} />
  </>;
}

describe("checkout de demonstração", () => {
  it("persistir pedido não significa enviar à cozinha e limpa o carrinho", async () => {
    const close = vi.fn();
    render(<CartProvider><Checkout close={close} /></CartProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Adicionar pizza", hidden: true }));
    fireEvent.change(screen.getByLabelText("Número da mesa"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Seu nome"), { target: { value: "Ana" } });
    fireEvent.click(screen.getByRole("button", { name: "Simular pedido" }));
    expect(await screen.findByRole("heading", { name: "Pedido de demonstração" })).toBeVisible();
    expect(screen.getByText(/Nada foi enviado à cozinha/)).toBeVisible();
    expect(JSON.parse(window.localStorage.getItem("cart")!)).toEqual([]);
  });

  it("não envia sem nome e mesa", () => {
    render(<CartProvider><Shopper /></CartProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Adicionar pizza" }));
    fireEvent.click(screen.getByRole("button", { name: "Simular pedido" }));
    expect(screen.queryByRole("heading", { name: "Pedido de demonstração" })).not.toBeInTheDocument();
  });
});
