// Sample data for the demo. The sales desk, airlines, flight numbers, rates and space are all made up.

export const DESK = "Kestrel Air Cargo Sales";
export const CURRENCY = "USD";
export const AWB_FEE = 25; // flat, per air waybill
export const QUOTE_VALID_DAYS = 7;
export const VOLUME_DIVISOR = 6000; // cm3 per kg, the IATA standard
export const MARGIN_FLOOR = 0.05; // below this share of the total, a manager signs the quote off

// Service levels a quote can be priced at. Standard is what every request gets unless someone changes it.
export const SERVICES = {
  standard: { label: "Standard" },
  priority: { label: "Priority", perKg: 0.55 },
  deferred: { label: "Deferred", freightDiscount: 0.15, minDaysOut: 3 },
};

export const CARRIERS = {
  SOLMAR: {
    name: "Solmar Airways",
    note: "Fictional passenger airline, cargo in the lower deck",
    fuelPerKg: 0.8,
    securityPerKg: 0.12,
    netFreightPct: 0.88, // what the desk pays the airline for air freight, as a share of the sell rate
  },
  NORDLYS: {
    name: "Nordlys Air Cargo",
    note: "Fictional all-cargo airline, Boeing 777 freighters",
    fuelPerKg: 0.95,
    securityPerKg: 0.15,
    netFreightPct: 0.9,
  },
};

// What each kind of aircraft can physically take, per piece.
export const AIRCRAFT_LIMITS = {
  belly: { label: "A350 lower deck", maxHeightCm: 160, maxLengthCm: 317, maxPieceKg: 1000, cargoAircraftOnlyAllowed: false },
  freighter: { label: "777 freighter main deck", maxHeightCm: 300, maxLengthCm: 600, maxPieceKg: 4000, cargoAircraftOnlyAllowed: true },
};

// Weight breaks: the rate per kg applies from that chargeable weight upwards.
// "N" is the normal rate under 45 kg. MIN is the minimum charge for the freight.
export const LANES = [
  {
    id: "DXB-CDG",
    origin: "DXB",
    destination: "CDG",
    carrier: "SOLMAR",
    routing: "DXB to CDG direct",
    aircraft: "belly",
    flightPrefix: "SLM 31",
    days: [0, 1, 2, 3, 4, 5, 6],
    departs: "02:40",
    transitDays: 1,
    min: 95,
    breaks: { N: 3.1, 45: 2.6, 100: 2.2, 300: 1.95, 500: 1.8, 1000: 1.65 },
    pharmaOk: true,
  },
  {
    id: "DXB-RUN",
    origin: "DXB",
    destination: "RUN",
    carrier: "SOLMAR",
    routing: "DXB to CDG, then CDG to RUN",
    aircraft: "belly",
    flightPrefix: "SLM 31 / SLM 9",
    days: [0, 1, 3, 5],
    departs: "02:40",
    transitDays: 3,
    min: 120,
    breaks: { N: 5.4, 45: 4.8, 100: 4.3, 300: 3.95, 500: 3.7, 1000: 3.5 },
    pharmaOk: false,
  },
  {
    id: "FRA-PTP",
    origin: "FRA",
    destination: "PTP",
    carrier: "SOLMAR",
    routing: "Truck FRA to CDG, then CDG to PTP",
    aircraft: "belly",
    flightPrefix: "SLM 7",
    days: [1, 2, 4, 5, 6],
    departs: "11:15",
    transitDays: 3,
    min: 110,
    breaks: { N: 4.9, 45: 4.3, 100: 3.8, 300: 3.45, 500: 3.25, 1000: 3.05 },
    pharmaOk: false,
  },
  {
    id: "PVG-CDG",
    origin: "PVG",
    destination: "CDG",
    carrier: "NORDLYS",
    routing: "PVG to CDG direct",
    aircraft: "freighter",
    flightPrefix: "NLC 88",
    days: [2, 4, 6],
    departs: "23:55",
    transitDays: 1,
    min: 150,
    breaks: { N: 4.2, 45: 3.4, 100: 2.95, 300: 2.7, 500: 2.55, 1000: 2.4 },
    pharmaOk: true,
  },
  {
    id: "IST-JFK",
    origin: "IST",
    destination: "JFK",
    carrier: "NORDLYS",
    routing: "IST to JFK direct",
    aircraft: "freighter",
    flightPrefix: "NLC 41",
    days: [1, 3, 5],
    departs: "09:30",
    transitDays: 1,
    min: 130,
    breaks: { N: 4.6, 45: 3.9, 100: 3.4, 300: 3.1, 500: 2.95, 1000: 2.8 },
    pharmaOk: false,
  },
];

// Special handling. Each is priced or refused in plain code, never by the model.
export const SPECIAL_HANDLING = {
  DG: { label: "Dangerous goods", freightPct: 0.5, minCharge: 90, acceptanceFee: 80, refusedClasses: ["1", "7"] },
  LITHIUM_STANDALONE: { label: "Lithium batteries on their own (UN3480 / UN3090)", cargoAircraftOnly: true },
  PER: { label: "Perishables", perKg: 0.3 },
  PHARMA: { label: "Temperature-controlled pharma", perKg: 1.2 },
  AVI: { label: "Live animals", refused: "Live animals need the airline's approval case by case." },
  VAL: { label: "Valuables", refused: "Valuable cargo needs the airline's security approval case by case." },
};

// The desk's rule book. Every charge and every refusal in a quote cites one of these.
export const RULES = {
  "QD-01": { title: "Chargeable weight", text: `Charge on the greater of actual weight and volumetric weight (L x W x H in cm divided by ${VOLUME_DIVISOR.toLocaleString("en-US")}), rounded up to the next 0.5 kg.` },
  "QD-02": { title: "Weight breaks", text: "The rate per kg depends on the chargeable weight band. When charging at the start of a higher band costs less, charge there instead (next break)." },
  "QD-03": { title: "Minimum charge", text: "Air freight is never less than the lane's minimum charge." },
  "QD-04": { title: "Fuel surcharge", text: "Per chargeable kg, set by each airline." },
  "QD-05": { title: "Security surcharge", text: "Per chargeable kg, set by each airline." },
  "QD-06": { title: "Dangerous goods", text: "50% of air freight, at least USD 90, plus a USD 80 acceptance check. Classes 1 and 7 are not accepted. A UN number and class are needed." },
  "QD-07": { title: "Lithium batteries on their own", text: "UN3480 and UN3090 fly on cargo aircraft only, never in a passenger aircraft's lower deck." },
  "QD-08": { title: "Perishables", text: "USD 0.30 per chargeable kg." },
  "QD-09": { title: "Temperature-controlled pharma", text: "USD 1.20 per chargeable kg, only on lanes with a temperature-controlled product. A temperature range is needed." },
  "QD-10": { title: "Live animals and valuables", text: "Need the airline's approval case by case. Never quoted from the rate sheet." },
  "QD-11": { title: "Aircraft limits", text: "Every piece must fit the aircraft's height, length and per-piece weight limits." },
  "QD-12": { title: "Air waybill fee", text: `USD ${AWB_FEE} per air waybill.` },
  "QD-13": { title: "Quote validity", text: `Quotes are valid for ${QUOTE_VALID_DAYS} days and subject to space at booking.` },
  "QD-14": { title: "Space offer", text: "Offer the first flight with enough weight and volume left. Offer no flight while an exception is open." },
  "QD-15": { title: "Service level", text: "Priority adds USD 0.55 per chargeable kg and loads first. Deferred takes 15% off air freight and flies 3 or more days out." },
  "QD-17": { title: "Margin floor", text: "Surcharges pass through at cost. If the desk's margin falls below 5% of the total, a manager signs the quote off before it goes out." },
  "QD-16": { title: "Contract lanes", text: "Only lanes with a contract rate on file are quoted by the desk. Anything else goes to the airline's revenue team." },
};

export const AIRPORTS = {
  DXB: "Dubai",
  CDG: "Paris Charles de Gaulle",
  RUN: "Saint-Denis, Réunion",
  FRA: "Frankfurt",
  PTP: "Pointe-à-Pitre, Guadeloupe",
  PVG: "Shanghai Pudong",
  IST: "Istanbul",
  JFK: "New York JFK",
};

// Deterministic "space left" per flight, so the same day always shows the same numbers.
function seeded(str) {
  let h = 2166136261;
  for (const ch of str) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function addDaysIso(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function upcomingFlights(lane, fromDate, count = 3) {
  const flights = [];
  const d = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), fromDate.getUTCDate()));
  for (let i = 0; i < 21 && flights.length < count; i++) {
    if (lane.days.includes(d.getUTCDay())) {
      const date = d.toISOString().slice(0, 10);
      const r = seeded(lane.id + date);
      const freighter = lane.aircraft === "freighter";
      const kgLeft = Math.round((freighter ? 1500 + r * 28000 : 250 + r * 3800) / 10) * 10;
      const m3Left = Math.round((kgLeft / 167) * (0.9 + seeded(date + lane.id) * 0.5) * 10) / 10;
      flights.push({
        flight: lane.flightPrefix,
        date,
        departs: lane.departs,
        arrives: addDaysIso(date, lane.transitDays),
        kgLeft,
        m3Left,
      });
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return flights;
}
