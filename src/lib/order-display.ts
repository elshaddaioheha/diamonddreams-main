import type { OrderStatus } from "@prisma/client";

export function reservationExpiresSoon(expiresAt: Date, now = new Date()) {
  return expiresAt.getTime() - now.getTime() <= 3 * 24 * 60 * 60 * 1000;
}

export function orderStatusLabel(status: OrderStatus, paymentMethod: string | null) {
  switch (status) {
    case "PAID": return "Payment received";
    case "FULFILLED": return "Completed";
    case "PAID_REVIEW": return "Payment received · awaiting review";
    case "CANCELLED": return "Cancelled";
    case "EXPIRED": return paymentMethod === "mall" ? "Reservation expired" : "Payment window expired";
    case "PENDING": return paymentMethod === "mall" ? "Reserved · payment pending" : "Awaiting online payment";
  }
}
