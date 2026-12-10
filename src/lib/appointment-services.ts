export const services = {
  bridal: { name: "Bridal Fitting", page: "Bridal", type: "BRIDAL_FITTING", detail: "Try on gowns and discuss your bridal look.", image: "/bridal1.JPG" },
  decoration: { name: "Decoration", page: "Decoration", type: "DECOR_CONSULTATION", detail: "Discuss interior or exterior décor for your space or event.", image: "/decor1.JPG" },
  event: { name: "Event Planning", page: "Event Planning", type: "EVENT_PLANNING", detail: "Plan your wedding, corporate event, birthday, or celebration.", image: "/decor1.JPG" },
  garden: { name: "Diamond Garden", page: "Diamond Garden", type: "GARDEN_VISIT", detail: "Request a visit to our open lawn event venue.", image: "" },
} as const;

export type AppointmentService = keyof typeof services;
export const eventTypes = ["Wedding", "Corporate event", "Birthday", "Other"];

export function isAppointmentService(value: string): value is AppointmentService {
  return Object.hasOwn(services, value);
}
