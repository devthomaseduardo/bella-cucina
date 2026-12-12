import { z } from "zod";
import { hoursForDay } from "@/data/restaurant";
import { supabase } from "@/lib/supabase";
import { hasSupabaseConfig } from "@/lib/table-session";

export const reservationSchema = z.object({
  name: z.string().trim().min(2, "Informe um nome com pelo menos 2 caracteres.").max(120),
  email: z.string().trim().email("Informe um e-mail válido.").max(254),
  phone: z.string().trim().max(30).refine(
    (value) => /^[+\d\s().-]+$/.test(value) && /^\d{10,15}$/.test(value.replace(/\D/g, "")),
    "Informe um telefone válido.",
  ),
  partySize: z.string().regex(/^(?:[1-9]|1\d|20)$/, "Informe de 1 a 20 pessoas."),
  specialRequests: z.string().trim().max(1000, "Use até 1.000 caracteres.").optional(),
});

export type ReservationValues = z.infer<typeof reservationSchema>;
export type ReservationResult = "demo" | "sent";

const saoPaulo = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Sao_Paulo",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit",
  minute: "2-digit", hourCycle: "h23",
});

function restaurantFields(date: Date) {
  return Object.fromEntries(saoPaulo.formatToParts(date).map(({ type, value }) => [type, Number(value)]));
}

export function restaurantCalendarToday(now: Date) {
  const { year, month, day } = restaurantFields(now);
  return new Date(year, month - 1, day);
}

function wallClock(date: Date) {
  const fields = restaurantFields(date);
  return Date.UTC(fields.year, fields.month - 1, fields.day, fields.hour, fields.minute);
}

export function reservationInstant(date: Date, time: string) {
  if (!Number.isFinite(date.getTime()) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error("Data ou horário inválido.");
  }
  const [hour, minute] = time.split(":").map(Number);
  // The date picker supplies a calendar day, not an instant at the restaurant.
  const target = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute);
  let instant = target;
  for (let i = 0; i < 3; i++) {
    const difference = target - wallClock(new Date(instant));
    if (!difference) return new Date(instant);
    instant += difference;
  }
  throw new Error("Horário inválido no fuso do restaurante.");
}

export function isReservationTimeAvailable(date: Date, time: string, now = new Date()) {
  const hours = hoursForDay(date);
  if (!hours) return false;
  const opens = hours.opens.replace("h", ":00");
  const closes = hours.closes.replace("h", ":00");
  return time >= opens && time < closes && reservationInstant(date, time) > now;
}

export async function requestReservation(
  input: ReservationValues, date: Date, time: string, now = new Date(),
): Promise<ReservationResult> {
  const values = reservationSchema.parse(input);
  if (!isReservationTimeAvailable(date, time, now)) {
    throw new Error("Escolha um horário futuro dentro do funcionamento do restaurante.");
  }
  if (!hasSupabaseConfig) return "demo";

  const { error } = await supabase.from("reservations").insert({
    customer_name: values.name,
    customer_email: values.email,
    customer_phone: values.phone,
    party_size: Number(values.partySize),
    datetime_iso: reservationInstant(date, time).toISOString(),
    special_requests: values.specialRequests ?? "",
    status: "pending",
  });
  if (error) throw new Error("Não foi possível registrar a solicitação.");
  return "sent";
}
