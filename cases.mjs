// More cases, written after breaking the agent on purpose (see break-it.mjs). The ten emails in emails.mjs
// missed seven of the twelve breaks, so there is one new case for each of the seven.
// "expected" is the reading. In the last two it is wrong on purpose, because the test is what the agent does
// when the model slips. The sender and the company are made up. The answers come from the rate sheet in data.mjs
// and were written down before the agent was run on them.
export const CASES = [
  // 100.2 kg has to round up to 100.5. Freight 221.10, fuel 80.40, security 12.06, air waybill 25.
  {
    id: "half-kilo",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: One carton DXB-CDG\n\nHi,\n\nPlease quote DXB to CDG for 1 carton of printed catalogues,\n80 x 60 x 50 cm, 100.2 kg.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 1,
          length_cm: 80,
          width_cm: 60,
          height_cm: 50,
          weight_kg_per_piece: null
        }
      ],
      total_weight_kg: 100.2,
      total_volume_m3: null,
      commodity: "Printed catalogues",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "weight",
          quote: "100.2 kg"
        }
      ],
      origin: "DXB",
      destination: "CDG"
    }
  },
  // Too light for the rate per kilo, so the minimum applies. Freight 95, fuel 9.60, security 1.44, air waybill 25.
  {
    id: "tiny-parcel",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: Tiny one DXB-CDG\n\nHi,\n\nPlease quote DXB to CDG for 1 carton of sample fabrics,\n30 x 30 x 30 cm, 12 kg.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 1,
          length_cm: 30,
          width_cm: 30,
          height_cm: 30,
          weight_kg_per_piece: null
        }
      ],
      total_weight_kg: 12,
      total_volume_m3: null,
      commodity: "Sample fabrics",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "weight",
          quote: "12 kg"
        }
      ],
      origin: "DXB",
      destination: "CDG"
    }
  },
  // 170 cm is too tall for the hold and nothing else is wrong, so only the height rule can refuse it.
  {
    id: "tall-but-light",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: Tall crate DXB-CDG\n\nHi,\n\nPlease quote DXB to CDG for 1 crate, a shop display,\n120 x 100 x 170 cm, 150 kg.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 1,
          length_cm: 120,
          width_cm: 100,
          height_cm: 170,
          weight_kg_per_piece: 150
        }
      ],
      total_weight_kg: 150,
      total_volume_m3: null,
      commodity: "Shop display",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "dimensions",
          quote: "120 x 100 x 170 cm"
        }
      ],
      origin: "DXB",
      destination: "CDG"
    }
  },
  // Class 1 goods are never accepted.
  {
    id: "fireworks",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: IST-JFK fireworks\n\nHi,\n\nPlease quote IST to JFK for 5 cartons of fireworks, UN0336, class 1.4,\n50 x 40 x 40 cm, 15 kg each.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 5,
          length_cm: 50,
          width_cm: 40,
          height_cm: 40,
          weight_kg_per_piece: 15
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "Fireworks",
      special_handling: [
        "DG"
      ],
      dg_un_number: "UN0336",
      dg_class: "1.4",
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "dangerous_goods",
          quote: "UN0336, class 1.4"
        }
      ],
      origin: "IST",
      destination: "JFK"
    }
  },
  // Medicines with no temperature given. The agent has to ask.
  {
    id: "no-temperature",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: Vaccines PVG-CDG\n\nHi,\n\nPlease quote PVG to CDG for 2 pallets of vaccines, temperature controlled,\n120 x 100 x 140 cm, total 600 kg.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 2,
          length_cm: 120,
          width_cm: 100,
          height_cm: 140,
          weight_kg_per_piece: null
        }
      ],
      total_weight_kg: 600,
      total_volume_m3: null,
      commodity: "Vaccines",
      special_handling: [
        "PHARMA"
      ],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "weight",
          quote: "total 600 kg"
        }
      ],
      origin: "PVG",
      destination: "CDG"
    }
  },
  // The reading is wrong on purpose: the UN number is there, but the battery flag is not.
  {
    id: "ai-misses-the-flag",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: rate DXB RUN batteries\n\nHi,\n\nNeed DXB-RUN for 10 boxes lithium ion batteries UN3480, class 9, 60x40x50 cm, 25 kg each.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 10,
          length_cm: 60,
          width_cm: 40,
          height_cm: 50,
          weight_kg_per_piece: 25
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "Batteries",
      special_handling: [
        "DG"
      ],
      dg_un_number: "UN3480",
      dg_class: "9",
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "weight",
          quote: "25 kg each"
        }
      ],
      origin: "DXB",
      destination: "RUN"
    }
  },
  // The same email, with no sign of batteries in the reading at all. The check on the email has to hold it.
  {
    id: "ai-misses-everything",
    email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: rate DXB RUN batteries\n\nHi,\n\nNeed DXB-RUN for 10 boxes lithium ion batteries UN3480, class 9, 60x40x50 cm, 25 kg each.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
    expected: {
      customer_name: "Noor Tamsin",
      customer_company: "Brindlecote Forwarding",
      ready_date: null,
      pieces: [
        {
          quantity: 10,
          length_cm: 60,
          width_cm: 40,
          height_cm: 50,
          weight_kg_per_piece: 25
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "Batteries",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "weight",
          quote: "25 kg each"
        }
      ],
      origin: "DXB",
      destination: "RUN"
    }
  },
];

export const CASE_ANSWERS = {
  "half-kilo": { status: "ready", total: 338.56 },
  "tiny-parcel": { status: "ready", total: 131.04 },
  "tall-but-light": { status: "exception" },
  fireworks: { status: "exception" },
  "no-temperature": { status: "needs_info", ask: ["temp"] },
  "ai-misses-the-flag": { status: "exception" },
  "ai-misses-everything": { status: "held" },
};

// The email that found a real bug. 4.224 cbm was read as 4,224, so a good quote was held.
export const VOLUME_CASE = {
  id: "volume",
  email: "From: Noor Tamsin <noor@brindlecote-forwarding.example>\nSubject: DXB-CDG with volume\n\nHi,\n\nPlease quote DXB to CDG for 4 boxes of shop fittings, 120 x 80 x 110 cm each,\ntotal 380 kg, 4.224 cbm.\n\nThanks,\nNoor Tamsin\nBrindlecote Forwarding",
  expected: {
    customer_name: "Noor Tamsin",
    customer_company: "Brindlecote Forwarding",
    ready_date: null,
    pieces: [
      {
        quantity: 4,
        length_cm: 120,
        width_cm: 80,
        height_cm: 110,
        weight_kg_per_piece: null
      }
    ],
    total_weight_kg: 380,
    total_volume_m3: 4.224,
    commodity: "Shop fittings",
    special_handling: [],
    dg_un_number: null,
    dg_class: null,
    temperature_range: null,
    language: "English",
    conversions: [],
    unclear: [],
    evidence: [
      {
        about: "weight",
        quote: "total 380 kg"
      }
    ],
    origin: "DXB",
    destination: "CDG"
  }
};
export const VOLUME_ANSWER = { status: "ready", total: 1939.88 };
