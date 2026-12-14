import type { PublicWidget, QuoteItem } from "./quote";

export type DemoIndustry = { id: string; name: string; category: string; config: PublicWidget };

export const DEMO_CATEGORIES = [
  { id: "home", name: "Home trades & maintenance" },
  { id: "auto", name: "Mobile auto & detailing" },
  { id: "property", name: "Cleaning, garden & property" },
  { id: "events", name: "Events, clinics & freelancers" },
];

type Row = [code: string, label: string, price: number];

function demo(
  id: string,
  category: string,
  name: string,
  accent_color: string,
  text: { business: string; title: string; subtitle: string; promo: string; cta?: string },
  rows: Row[],
): DemoIndustry {
  const items: QuoteItem[] = rows.map(([code, label, price], i) => ({
    id: `${id}-${i + 1}`,
    code,
    label,
    price,
  }));
  return {
    id,
    name,
    category,
    config: {
      widget_id: `demo_${id}`,
      business_name: text.business,
      title: text.title,
      subtitle: text.subtitle,
      phone: "",
      accent_color,
      cta_label: text.cta ?? "Lock in this quote",
      promo_text: text.promo,
      items,
    },
  };
}

export const DEMO_INDUSTRIES: DemoIndustry[] = [
  demo(
    "electrician",
    "home",
    "Electricians & EV",
    "#f2d21f",
    {
      business: "Apex Electrical & EV",
      title: "Price it from the breaker panel.",
      subtitle: "Flip on the jobs you need. You get a guide price straight away.",
      promo: "No call-out fee when booked online",
    },
    [
      ["32A", "EV charger 7kW", 895],
      ["100A", "Consumer unit upgrade", 550],
      ["6A", "EICR safety check", 160],
      ["63A", "Rewire 3-bed", 4200],
      ["16A", "Extra double socket", 95],
      ["16A", "Outdoor socket", 140],
    ],
  ),
  demo(
    "plumbing",
    "home",
    "Plumbing & heating",
    "#fb923c",
    {
      business: "Tideway Plumbing & Heating",
      title: "Price the job before we knock.",
      subtitle: "Turn on the work you need and see a guide price straight away.",
      promo: "No call-out fee when booked online",
    },
    [
      ["GAS", "Boiler service", 95],
      ["22MM", "Radiator swap", 190],
      ["999", "Emergency call-out", 120],
      ["BATH", "Bathroom fitting package", 3400],
      ["15MM", "Tap replacement", 85],
      ["28MM", "Power flush", 380],
    ],
  ),
  demo(
    "roofing",
    "home",
    "Roofing, windows & locks",
    "#f87171",
    {
      business: "Ridgeline Roofing & Locks",
      title: "Weatherproof it. Price it now.",
      subtitle: "Switch on the repairs you need for an instant guide price.",
      promo: "Free roof health check with any repair",
    },
    [
      ["TILE", "Roof repair (up to 10 tiles)", 240],
      ["GUT", "Gutter clean", 90],
      ["LOCK", "Lock replacement", 110],
      ["DG", "Double-glazed window", 620],
      ["FLAT", "Flat roof patch", 380],
      ["24H", "Emergency lockout", 95],
    ],
  ),
  demo(
    "detailing",
    "auto",
    "Detailing & valeting",
    "#38bdf8",
    {
      business: "Mirror Finish Detailing",
      title: "Build your detail, see the price.",
      subtitle: "Switch on what your car needs and get a guide price in seconds.",
      promo: "Free air freshener with every booking",
    },
    [
      ["MINI", "Mini valet", 35],
      ["FULL", "Full interior & exterior detail", 160],
      ["CER", "Ceramic coating", 480],
      ["POL", "Machine polish", 220],
      ["ENG", "Engine bay detail", 60],
      ["ODOUR", "Odour removal", 45],
    ],
  ),
  demo(
    "mechanic",
    "auto",
    "Mechanics, tyres & alloys",
    "#818cf8",
    {
      business: "Driveway Mechanics",
      title: "We come to you. Price it first.",
      subtitle: "Pick the work your car needs and see a guide price before we set off.",
      promo: "Free brake check with every service",
    },
    [
      ["SVC", "Full service", 189],
      ["BRK", "Brake pads (front pair)", 120],
      ["ALLOY", "Alloy wheel refurbishment", 75],
      ["ECU", "Stage 1 remap", 299],
      ["TYRE", "Tyre fitted at home", 85],
      ["DIAG", "Diagnostic check", 50],
    ],
  ),
  demo(
    "cleaning",
    "property",
    "Tenancy & home cleaning",
    "#4ade80",
    {
      business: "Keys Back Cleaning Co.",
      title: "Get your deposit-back clean priced.",
      subtitle: "Pick your property size and extras for an instant guide price.",
      promo: "Carpet clean half price with any full clean",
    },
    [
      ["1-BED", "1-bed deep clean", 180],
      ["2-BED", "2-bed deep clean", 240],
      ["3-BED", "3-bed deep clean", 320],
      ["4-BED", "4-bed deep clean", 410],
      ["OVEN", "Oven clean", 55],
      ["CARPET", "Carpet steam clean", 90],
    ],
  ),
  demo(
    "garden",
    "property",
    "Gardens, trees & driveways",
    "#a3e635",
    {
      business: "Greenline Gardens",
      title: "Tidy garden. Clear price.",
      subtitle: "Flip on the jobs outside and see a guide price straight away.",
      promo: "Green waste taken away free",
    },
    [
      ["LAWN", "Lawn mowing", 35],
      ["HEDGE", "Hedge trimming", 80],
      ["PATIO", "Patio pressure wash", 140],
      ["FENCE", "Fence panel fitted", 95],
      ["TREE", "Tree pruning", 180],
      ["DRIVE", "Driveway clean & seal", 260],
    ],
  ),
  demo(
    "barber",
    "events",
    "Barbers, aesthetics & whitening",
    "#f472b6",
    {
      business: "Fade & Glow Mobile Clinic",
      title: "Book the look. See the price.",
      subtitle: "Switch on your treatments and get a price before you book.",
      promo: "Home visits 7 days a week",
      cta: "Book this visit",
    },
    [
      ["CUT", "Haircut", 25],
      ["BEARD", "Haircut + beard package", 38],
      ["SKIN", "Skin treatment", 65],
      ["WHITE", "Teeth whitening session", 120],
      ["HOME", "Home-visit booking", 15],
      ["KIDS", "Kids' cut", 15],
    ],
  ),
  demo(
    "events",
    "events",
    "DJs, photographers & party decor",
    "#c084fc",
    {
      business: "Big Night Events",
      title: "Build your event package.",
      subtitle: "Turn on what you want on the day and see a guide price in seconds.",
      promo: "Free playlist consult with every booking",
      cta: "Hold this date",
    },
    [
      ["HALF", "DJ half-day package", 350],
      ["FULL", "DJ full-day package", 600],
      ["LIGHT", "Lighting add-on", 120],
      ["BOOTH", "Photo booth rental", 280],
      ["PHOTO", "Photographer (4 hours)", 450],
      ["DECOR", "Balloon & backdrop decor", 190],
    ],
  ),
  demo(
    "freelance",
    "events",
    "Web, video & marketing",
    "#2dd4bf",
    {
      business: "Northlight Studio",
      title: "Scope the project. See the price.",
      subtitle: "Switch on the pieces you need and get a guide price without a sales call.",
      promo: "Free 20-minute strategy call",
      cta: "Start this project",
    },
    [
      ["LAND", "Landing page package", 650],
      ["VIDEO", "Social video bundle (5 clips)", 400],
      ["SEO", "SEO audit", 250],
      ["LOGO", "Logo refresh", 300],
      ["ADS", "Ad campaign setup", 350],
      ["CARE", "Monthly site care", 80],
    ],
  ),
];
