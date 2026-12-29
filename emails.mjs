// Ten sample rate requests. Every sender, company and address is made up.
// "expected" is what a correct reading of each email looks like. "answer" at the bottom is the
// outcome written down in advance: a price, a question or a refusal.
// Every evidence quote is copied exactly from its email (test.mjs checks this).

const base = {
  customer_name: null,
  customer_company: null,
  ready_date: null,
  pieces: [],
  total_weight_kg: null,
  total_volume_m3: null,
  commodity: null,
  special_handling: [],
  dg_un_number: null,
  dg_class: null,
  temperature_range: null,
  language: "English",
  conversions: [],
  unclear: [],
  evidence: [],
};

export const EMAILS = [
  {
    id: "dxb-cdg",
    title: "Auto parts, Dubai to Paris",
    tag: "Clean request",
    email: `From: Rahul Menon <rahul@gulfbridge-logistics.example>
Subject: Rate request DXB-CDG

Hi team,

Please quote DXB to CDG for the below, cargo ready Monday.

4 pcs, 120 x 80 x 110 cm each
Total gross weight 380 kg
Commodity: automotive spare parts, general cargo

Thanks,
Rahul
Gulf Bridge Logistics`,
    expected: {
      ...base,
      customer_name: "Rahul Menon",
      customer_company: "Gulf Bridge Logistics",
      origin: "DXB",
      destination: "CDG",
      pieces: [{ quantity: 4, length_cm: 120, width_cm: 80, height_cm: 110, weight_kg_per_piece: null }],
      total_weight_kg: 380,
      commodity: "Automotive spare parts",
      evidence: [
        { about: "route", quote: "quote DXB to CDG" },
        { about: "ready_date", quote: "cargo ready Monday" },
        { about: "pieces", quote: "4 pcs" },
        { about: "dimensions", quote: "120 x 80 x 110 cm each" },
        { about: "weight", quote: "Total gross weight 380 kg" },
        { about: "commodity", quote: "automotive spare parts, general cargo" },
      ],
    },
  },
  {
    id: "pvg-cdg-ecom",
    title: "E-commerce cartons, Shanghai to Paris",
    tag: "Light but bulky",
    email: `From: Lily Zhang <lily.zhang@eastwind-freight.example>
Subject: Quotation needed PVG > CDG

Dear Sir/Madam,

Kindly offer your best rate for e-commerce shipment:
- 40 cartons, each 60x40x40cm, 8 kg per carton
- Shanghai to Paris CDG
- ETD this week if possible

Best regards
Lily Zhang
Eastwind Freight (Shanghai)`,
    expected: {
      ...base,
      customer_name: "Lily Zhang",
      customer_company: "Eastwind Freight (Shanghai)",
      origin: "PVG",
      destination: "CDG",
      pieces: [{ quantity: 40, length_cm: 60, width_cm: 40, height_cm: 40, weight_kg_per_piece: 8 }],
      commodity: "E-commerce goods",
      evidence: [
        { about: "commodity", quote: "e-commerce shipment" },
        { about: "pieces", quote: "40 cartons" },
        { about: "dimensions", quote: "each 60x40x40cm" },
        { about: "weight", quote: "8 kg per carton" },
        { about: "route", quote: "Shanghai to Paris CDG" },
        { about: "ready_date", quote: "ETD this week if possible" },
      ],
    },
  },
  {
    id: "ist-jfk-dg",
    title: "Perfume as dangerous goods, Istanbul to New York",
    tag: "Dangerous goods",
    email: `From: Mehmet Arslan <m.arslan@bosphorus-air.example>
Subject: Quote IST-JFK DG perfume

Hi,

Pls quote Istanbul to New York JFK:
12 cartons perfume, UN1266, class 3, PG II
50 x 40 x 35 cm, 18 kg each
Cargo ready Wednesday.

Thanks,
Mehmet Arslan
Bosphorus Air Logistics`,
    expected: {
      ...base,
      customer_name: "Mehmet Arslan",
      customer_company: "Bosphorus Air Logistics",
      origin: "IST",
      destination: "JFK",
      pieces: [{ quantity: 12, length_cm: 50, width_cm: 40, height_cm: 35, weight_kg_per_piece: 18 }],
      commodity: "Perfume",
      special_handling: ["DG"],
      dg_un_number: "UN1266",
      dg_class: "3",
      evidence: [
        { about: "route", quote: "Istanbul to New York JFK" },
        { about: "pieces", quote: "12 cartons" },
        { about: "commodity", quote: "perfume" },
        { about: "dangerous_goods", quote: "UN1266, class 3, PG II" },
        { about: "dimensions", quote: "50 x 40 x 35 cm" },
        { about: "weight", quote: "18 kg each" },
        { about: "ready_date", quote: "Cargo ready Wednesday" },
      ],
    },
  },
  {
    id: "fra-ptp-imperial",
    title: "Machine parts in inches and pounds, Frankfurt to Guadeloupe",
    tag: "Unit conversion",
    email: `From: Jonas Becker <j.becker@rheinair-spedition.example>
Subject: RFQ FRA - PTP

Hello,

Our US client sent the specs in imperial, sorry about that:
2 wooden crates, 48 x 40 x 45 inches each, 660 lbs total.
Spare parts for a packaging machine. Pickup at our FRA warehouse Thursday.

Could you send a rate to Pointe-a-Pitre?

Thanks
Jonas Becker
Rhein Air Spedition`,
    expected: {
      ...base,
      customer_name: "Jonas Becker",
      customer_company: "Rhein Air Spedition",
      origin: "FRA",
      destination: "PTP",
      pieces: [{ quantity: 2, length_cm: 121.9, width_cm: 101.6, height_cm: 114.3, weight_kg_per_piece: null }],
      total_weight_kg: 299.4,
      commodity: "Packaging machine spare parts",
      conversions: ["48 x 40 x 45 in to 121.9 x 101.6 x 114.3 cm", "660 lb to 299.4 kg"],
      evidence: [
        { about: "route", quote: "FRA - PTP" },
        { about: "pieces", quote: "2 wooden crates" },
        { about: "dimensions", quote: "48 x 40 x 45 inches each" },
        { about: "weight", quote: "660 lbs total" },
        { about: "commodity", quote: "Spare parts for a packaging machine" },
        { about: "ready_date", quote: "warehouse Thursday" },
        { about: "route", quote: "a rate to Pointe-a-Pitre" },
      ],
    },
  },
  {
    id: "pvg-cdg-pharma",
    title: "Vaccines at 2 to 8 °C, Shanghai to Paris",
    tag: "Special handling",
    email: `From: Wei Chen <wei.chen@harbourpharma-logistics.example>
Subject: Urgent - pharma rate PVG CDG

Hello,

We need a rate for temperature controlled pharma, 2-8°C, active containers not needed, passive packaging.
6 pallets 120 x 100 x 140 cm, total 1,850 kg.
Ready Tuesday at PVG.

Please also confirm next available flight.

Regards,
Wei Chen
Harbour Pharma Logistics`,
    expected: {
      ...base,
      customer_name: "Wei Chen",
      customer_company: "Harbour Pharma Logistics",
      origin: "PVG",
      destination: "CDG",
      pieces: [{ quantity: 6, length_cm: 120, width_cm: 100, height_cm: 140, weight_kg_per_piece: null }],
      total_weight_kg: 1850,
      commodity: "Pharmaceuticals",
      special_handling: ["PHARMA"],
      temperature_range: "2-8°C",
      evidence: [
        { about: "route", quote: "pharma rate PVG CDG" },
        { about: "commodity", quote: "temperature controlled pharma" },
        { about: "special_handling", quote: "2-8°C, active containers not needed" },
        { about: "pieces", quote: "6 pallets" },
        { about: "dimensions", quote: "120 x 100 x 140 cm" },
        { about: "weight", quote: "total 1,850 kg" },
        { about: "ready_date", quote: "Ready Tuesday at PVG" },
      ],
    },
  },
  {
    id: "dxb-cdg-small",
    title: "Two heavy cartons, Dubai to Paris",
    tag: "Next weight break",
    email: `From: Priya Nair <priya.nair@coastline-forwarding.example>
Subject: Small one DXB-CDG

Hello,

Can you quote DXB-CDG for 2 cartons of watch straps,
50 x 40 x 40 cm, 46 kg each. Cargo is at our warehouse now.

Regards,
Priya Nair
Coastline Forwarding`,
    expected: {
      ...base,
      customer_name: "Priya Nair",
      customer_company: "Coastline Forwarding",
      origin: "DXB",
      destination: "CDG",
      pieces: [{ quantity: 2, length_cm: 50, width_cm: 40, height_cm: 40, weight_kg_per_piece: 46 }],
      commodity: "Watch straps",
      evidence: [
        { about: "route", quote: "quote DXB-CDG" },
        { about: "pieces", quote: "2 cartons" },
        { about: "commodity", quote: "watch straps" },
        { about: "dimensions", quote: "50 x 40 x 40 cm" },
        { about: "weight", quote: "46 kg each" },
      ],
    },
  },
  {
    id: "dxb-run-lithium",
    title: "Lithium batteries, Dubai to Réunion",
    tag: "Exception",
    email: `From: Omar Haddad <omar@sandline-cargo.example>
Subject: rate DXB RUN batteries

Hi,

Need DXB-RUN for 10 boxes lithium ion batteries UN3480, class 9, 60x40x50 cm, 25 kg each.
Shipper has all DG docs ready.

Thanks
Omar
Sandline Cargo`,
    expected: {
      ...base,
      customer_name: "Omar Haddad",
      customer_company: "Sandline Cargo",
      origin: "DXB",
      destination: "RUN",
      pieces: [{ quantity: 10, length_cm: 60, width_cm: 40, height_cm: 50, weight_kg_per_piece: 25 }],
      commodity: "Lithium-ion batteries",
      special_handling: ["DG", "LITHIUM_STANDALONE"],
      dg_un_number: "UN3480",
      dg_class: "9",
      evidence: [
        { about: "route", quote: "Need DXB-RUN" },
        { about: "pieces", quote: "10 boxes" },
        { about: "commodity", quote: "lithium ion batteries" },
        { about: "dangerous_goods", quote: "UN3480, class 9" },
        { about: "dimensions", quote: "60x40x50 cm" },
        { about: "weight", quote: "25 kg each" },
      ],
    },
  },
  {
    id: "dxb-cdg-oversize",
    title: "Printing machine on a skid, Dubai to Paris",
    tag: "Too big for the aircraft",
    email: `From: Fatima Al Suwaidi <fatima@desertlink-shipping.example>
Subject: Rate DXB to Paris - machine

Dear team,

Kindly quote Dubai to Paris for one industrial printer on a skid.
1 piece, 260 x 150 x 185 cm, 1,200 kg.
Commodity: printing machine, not dangerous.

Best regards,
Fatima Al Suwaidi
Desertlink Shipping`,
    expected: {
      ...base,
      customer_name: "Fatima Al Suwaidi",
      customer_company: "Desertlink Shipping",
      origin: "DXB",
      destination: "CDG",
      pieces: [{ quantity: 1, length_cm: 260, width_cm: 150, height_cm: 185, weight_kg_per_piece: 1200 }],
      total_weight_kg: 1200,
      commodity: "Industrial printing machine",
      evidence: [
        { about: "route", quote: "quote Dubai to Paris" },
        { about: "commodity", quote: "industrial printer on a skid" },
        { about: "pieces", quote: "1 piece" },
        { about: "dimensions", quote: "260 x 150 x 185 cm" },
        { about: "weight", quote: "1,200 kg" },
      ],
    },
  },
  {
    id: "dxb-run-french",
    title: "Short request in French, Dubai to Réunion",
    tag: "Missing details",
    email: `De : Sophie Martin <s.martin@oceanindien-transit.example>
Objet : Demande de tarif

Bonjour,

Pourriez-vous me donner un tarif Dubaï vers La Réunion pour 3 colis, environ 200 kg au total ?

Merci d'avance,
Sophie Martin
Océan Indien Transit`,
    expected: {
      ...base,
      customer_name: "Sophie Martin",
      customer_company: "Océan Indien Transit",
      origin: "DXB",
      destination: "RUN",
      pieces: [{ quantity: 3, length_cm: null, width_cm: null, height_cm: null, weight_kg_per_piece: null }],
      total_weight_kg: 200,
      language: "French",
      unclear: ["Dimensions of the pieces", "Nature of the goods", "Ready date"],
      evidence: [
        { about: "route", quote: "Dubaï vers La Réunion" },
        { about: "pieces", quote: "3 colis" },
        { about: "weight", quote: "environ 200 kg au total" },
      ],
    },
  },
  {
    id: "bom-lhr",
    title: "Garments, Mumbai to London",
    tag: "No contract rate",
    email: `From: Arjun Rao <arjun.rao@monsoon-cargo.example>
Subject: Rate BOM-LHR textiles

Hi,

Please share your rate Mumbai to London Heathrow:
5 pallets of cotton garments, 120 x 100 x 150 cm, total 1,400 kg.
Ready next Tuesday.

Thanks
Arjun Rao
Monsoon Cargo Services`,
    expected: {
      ...base,
      customer_name: "Arjun Rao",
      customer_company: "Monsoon Cargo Services",
      origin: "BOM",
      destination: "LHR",
      pieces: [{ quantity: 5, length_cm: 120, width_cm: 100, height_cm: 150, weight_kg_per_piece: null }],
      total_weight_kg: 1400,
      commodity: "Cotton garments",
      evidence: [
        { about: "route", quote: "Mumbai to London Heathrow" },
        { about: "pieces", quote: "5 pallets" },
        { about: "commodity", quote: "cotton garments" },
        { about: "dimensions", quote: "120 x 100 x 150 cm" },
        { about: "weight", quote: "total 1,400 kg" },
        { about: "ready_date", quote: "Ready next Tuesday" },
      ],
    },
  },
];

// The right answer for each email. Prices come from rules.mjs and the made-up rate sheet in data.mjs.
export const ANSWERS = {
  "dxb-cdg": { status: "ready", total: 1939.88 },
  // "E-commerce" doesn't say what is in the boxes. If the model notes that, asking is right too.
  "pvg-cdg-ecom": { status: "ready", total: 2361.0, or: { status: "needs_info", ask: ["batteries"] } },
  "ist-jfk-dg": { status: "ready", total: 1444.2 },
  "fra-ptp-imperial": { status: "ready", total: 2084.24 },
  "pvg-cdg-pharma": { status: "ready", total: 8720.0 },
  "dxb-cdg-small": { status: "ready", total: 329.64 },
  "dxb-run-french": { status: "needs_info", ask: ["dims", "commodity"] },
  "dxb-run-lithium": { status: "exception" },
  "dxb-cdg-oversize": { status: "exception" },
  "bom-lhr": { status: "exception" },
};
