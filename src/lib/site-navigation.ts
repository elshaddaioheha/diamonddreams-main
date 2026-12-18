export const homeLink = { label: "Home", href: "/home" };
export const academyLink = { label: "Academy", href: "/academy" };
export const leapLink = { label: "LEAP", href: "/foundation/leap" };
export const appointmentsLink = { label: "All Appointments", href: "/appointments" };
export const bridalFittingLink = { label: "Bridal Fitting", href: "/decor/book?service=bridal" };

export const shopCategories = [
  { label: "Bridal", href: "/bridal#collection", description: "Wedding gowns and accessories", image: "/home/bridal-couple.png", position: "center 53%" },
  { label: "Diamond Girl", href: "/girl#collection", description: "Clothing, gifts, and accessories", image: "/home/diamond-girl.jpg", position: "center 42%" },
  { label: "Decor Items", href: "/decor#collection", description: "Flowers, vases, and finishing touches", image: "/home/decor-items.png" },
] as const;

export const serviceCategories = [
  { label: "Decoration", href: "/decor/book?service=decoration", description: "Interior, exterior, and event styling", image: "/home/decoration.png", position: "center 55%" },
  { label: "Event Planning", href: "/decor/book?service=event", description: "Weddings, celebrations, and corporate events", image: "/home/event-planning.jpg" },
  { label: "Diamond Garden", href: "/decor/book?service=garden", description: "Visit our open-lawn event venue in Jos", image: null },
] as const;

export const serviceLinks = [...serviceCategories, bridalFittingLink, appointmentsLink];
export const accountLinks = [
  { label: "My Orders", href: "/orders" },
  { label: "Wishlist", href: "/wishlist" },
] as const;
export const companyLinks = [
  academyLink,
  leapLink,
  { label: "Our Story", href: "/about" },
  { label: "Resources", href: "/resources" },
];
