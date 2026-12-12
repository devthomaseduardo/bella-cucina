import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider, useCart } from "@/components/cart/CartContext";

const backend = vi.hoisted(() => ({ rpc: vi.fn(), join: vi.fn() }));
vi.mock("@/lib/table-session", () => ({
  hasSupabaseConfig: true,
  ensureCustomerTableSession: backend.join,
}));
vi.mock("@/lib/supabase", () => ({ supabase: { rpc: backend.rpc } }));

const wrapper = ({ children }: { children: ReactNode }) => <CartProvider>{children}</CartProvider>;
const order = {
  tableNumber: "QR", customerName: "Ana", status: "pending" as const,
  items: [{ id: "pizza", name: "Pizza", category: "pizza", image: "/pizza", price: 10, quantity: 1 }],
  totalPrice: 10,
};

beforeEach(() => {
  backend.rpc.mockReset();
  backend.join.mockReset().mockResolvedValue({
    sessionId: "sessao", guestId: "cliente", tableNumber: "12", guestName: "Ana",
  });
});

describe("checkout com banco", () => {
  it("registra somente o ID confirmado pelo banco", async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    backend.rpc.mockResolvedValue({ data: "pedido-real", error: null });
    await act(async () => {
      await expect(result.current.addOrder(order)).resolves.toBe("pedido-real");
    });
    expect(result.current.orders[0]).toMatchObject({ id: "pedido-real", tableNumber: "12" });
    expect(backend.rpc).toHaveBeenCalledWith("place_order", expect.objectContaining({
      p_session_id: "sessao", p_guest_id: "cliente",
      p_items: [{ slug: "pizza", quantity: 1, notes: "", customer_name: "" }],
    }));
  });

  it("não cria pedido local quando o banco não devolve confirmação", async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    backend.rpc.mockResolvedValue({ data: null, error: null });
    await act(async () => {
      await expect(result.current.addOrder(order)).rejects.toThrow("não foi confirmado");
    });
    expect(result.current.orders).toEqual([]);
  });

  it("não envia o pedido nem simula sucesso se não há sessão", async () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    backend.join.mockResolvedValue(null);
    await act(async () => {
      await expect(result.current.addOrder(order)).rejects.toThrow("sessão da mesa");
    });
    expect(backend.rpc).not.toHaveBeenCalled();
    expect(result.current.orders).toEqual([]);
  });
});
