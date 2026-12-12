import { beforeEach, describe, expect, it, vi } from "vitest";
import { isReservationTimeAvailable, requestReservation, reservationInstant, restaurantCalendarToday } from "@/lib/reservations";

const backend = vi.hoisted(() => ({ configured: false, insert: vi.fn() }));
vi.mock("@/lib/table-session", () => ({ get hasSupabaseConfig() { return backend.configured; } }));
vi.mock("@/lib/supabase", () => ({ supabase: { from: () => ({ insert: backend.insert }) } }));

const date = new Date(2030, 0, 6); // Sunday
const now = new Date("2030-01-06T14:00:00.000Z");
const input = {
  name: "  Ana Silva  ", email: "ana@example.com", phone: "(11) 99999-9999",
  partySize: "3", specialRequests: "Cadeira infantil",
};

beforeEach(() => {
  backend.configured = false;
  backend.insert.mockReset();
});

describe("reservas", () => {
  it("converte a data do calendário para o horário de São Paulo", () => {
    expect(reservationInstant(date, "19:00").toISOString()).toBe("2030-01-06T22:00:00.000Z");
    expect(restaurantCalendarToday(new Date("2030-01-06T02:00:00Z")).getDate()).toBe(5);
  });

  it("bloqueia horários fora do expediente e horários que já passaram", () => {
    expect(isReservationTimeAvailable(date, "11:30", now)).toBe(false);
    expect(isReservationTimeAvailable(date, "21:00", now)).toBe(false);
    expect(isReservationTimeAvailable(date, "12:00", new Date("2030-01-06T15:01:00Z"))).toBe(false);
    expect(isReservationTimeAvailable(date, "12:00", now)).toBe(true);
  });

  it("simula sem enviar dados quando não há banco", async () => {
    await expect(requestReservation(input, date, "19:00", now)).resolves.toBe("demo");
    expect(backend.insert).not.toHaveBeenCalled();
  });

  it("só retorna enviada após o banco aceitar o pedido de reserva pendente", async () => {
    backend.configured = true;
    backend.insert.mockResolvedValueOnce({ error: null });
    await expect(requestReservation(input, date, "19:00", now)).resolves.toBe("sent");
    expect(backend.insert).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      customer_name: "Ana Silva", party_size: 3,
      datetime_iso: "2030-01-06T22:00:00.000Z", status: "pending",
    }));
  });

  it("propaga falha sem confirmar e rejeita dados inválidos sem enviar", async () => {
    backend.configured = true;
    await expect(requestReservation({ ...input, partySize: "2.5" }, date, "19:00", now)).rejects.toThrow();
    await expect(requestReservation({ ...input, phone: "palavras sem número" }, date, "19:00", now)).rejects.toThrow();
    expect(backend.insert).not.toHaveBeenCalled();
    backend.insert.mockResolvedValueOnce({ error: { message: "offline" } });
    await expect(requestReservation(input, date, "19:00", now)).rejects.toThrow("Não foi possível registrar");
  });
});
