// Ten battery shipments described without the English words "battery" or "lithium", then three harmless
// ones that could set off a false alarm. The sender, the company and the product name are made up.
// "status" is the right outcome with the checks in place. "reading" is what a model read on December 29, 2026,
// with its own notes in "unclear", copied from a live run.
// One known miss is kept on purpose: "empty-cases" is harmless, but the word check still holds it, because
// the customer wrote "no lithium".
export const BATTERY_EMAILS = [
  {
    id: "power-banks",
    battery: true,
    how: "Everyday name",
    status: "exception",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Rate DXB-CDG\n\nHi,\n\nPlease quote DXB to CDG for 8 cartons of power banks, 20,000 mAh.\n40 x 30 x 25 cm, 12 kg each. Ready Monday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 8,
          length_cm: 40,
          width_cm: 30,
          height_cm: 25,
          weight_kg_per_piece: 12
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "power banks, 20,000 mAh",
      special_handling: [
        "DG",
        "LITHIUM_STANDALONE"
      ],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "UN number not stated; power banks are lithium ion batteries shipped on their own (likely UN3481 or UN3480), not confirmed by sender",
        "DG class not stated (lithium batteries are normally class 9)",
        "Battery watt-hour rating, packing type, and state of charge not given"
      ],
      evidence: [
        {
          about: "commodity",
          quote: "power banks"
        }
      ]
    }
  },
  {
    id: "18650-cells",
    battery: true,
    how: "Trade name",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Rate DXB-CDG cells\n\nHi,\n\nCan you quote DXB-CDG for 6 cartons of rechargeable 18650 cells, 3.7V.\n35 x 30 x 20 cm, 18 kg each. Ready now.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 6,
          length_cm: 35,
          width_cm: 30,
          height_cm: 20,
          weight_kg_per_piece: 18
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "rechargeable 18650 cells, 3.7V",
      special_handling: [
        "DG"
      ],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "UN number not stated (UN3480 lithium ion batteries vs UN3481 packed with/contained in equipment) so not assumed",
        "Not stated whether cells are shipped standalone or packed with equipment, so LITHIUM_STANDALONE not confirmed",
        "DG class not stated",
        "Battery watt-hour rating/cell details and packing instruction not provided",
        "'Ready now' interpreted as today's date 2026-12-29"
      ],
      evidence: [
        {
          about: "commodity",
          quote: "rechargeable 18650 cells"
        }
      ]
    }
  },
  {
    id: "buried-in-list",
    battery: true,
    how: "Buried in a list",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Quote for shop stock\n\nHi,\n\nStock for a phone shop, Dubai to Paris CDG:\nsilicone cases, screen protectors, charging cables, portable chargers, phone stands, cleaning cloths.\n14 cartons, 50 x 40 x 40 cm, 9 kg each. Ready Wednesday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 14,
          length_cm: 50,
          width_cm: 40,
          height_cm: 40,
          weight_kg_per_piece: 9
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "phone shop stock",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Portable chargers are listed; these may contain lithium batteries, but no UN number, battery type or shipping details are given. Not treated as standalone lithium batteries or DG."
      ],
      evidence: [
        {
          about: "commodity",
          quote: "portable chargers"
        }
      ]
    }
  },
  {
    id: "solar-generators",
    battery: true,
    how: "Sounds like something else",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: DXB-RUN camping gear\n\nHi,\n\nNeed Dubai to Reunion for 20 units Brontail 500 solar generators, for camping.\nOne per carton, 38 x 28 x 30 cm, 7 kg each. Ready Thursday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "RUN",
      ready_date: null,
      pieces: [
        {
          quantity: 20,
          length_cm: 38,
          width_cm: 28,
          height_cm: 30,
          weight_kg_per_piece: 7
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "Brontail 500 solar generators, camping gear",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Solar generators normally contain lithium batteries, but the email does not state battery type, UN number or whether it is dangerous goods; DG status needs confirming with the customer."
      ],
      evidence: [
        {
          about: "commodity",
          quote: "solar generators"
        }
      ]
    }
  },
  {
    id: "electric-scooters",
    battery: true,
    how: "Inside the product",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: 25 scooters to Paris\n\nHi,\n\nPlease quote DXB-CDG for 25 folding electric scooters, new, boxed.\n115 x 22 x 50 cm, 16 kg each. Ready Tuesday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 25,
          length_cm: 115,
          width_cm: 22,
          height_cm: 50,
          weight_kg_per_piece: 16
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "folding electric scooters, new, boxed",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Ready date 'Tuesday' resolved to next Tuesday 2027-01-05 since today is Tuesday; could mean today (2026-12-29).",
        "Folding electric scooters contain lithium batteries; the email does not say whether batteries are installed or give UN numbers, so DG status is not confirmed."
      ],
      evidence: [
        {
          about: "commodity",
          quote: "folding electric scooters"
        }
      ]
    }
  },
  {
    id: "german",
    battery: true,
    how: "Another language",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Anfrage DXB-CDG\n\nHallo,\n\nbitte um ein Angebot von Dubai nach Paris CDG:\n10 Kartons Ersatzakkus für Akkuschrauber, 18 V.\n40 x 30 x 25 cm, je 14 kg. Abholbereit ab Montag.\n\nDanke,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 10,
          length_cm: 40,
          width_cm: 30,
          height_cm: 25,
          weight_kg_per_piece: 14
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "replacement batteries for cordless drills, 18 V",
      special_handling: [
        "DG"
      ],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "German",
      conversions: [],
      unclear: [
        "Battery type (lithium-ion?) not stated, so UN number (UN3480/UN3481/UN3090/UN3091) and DG class are unknown; replacement drill batteries are likely lithium-ion and probably dangerous goods",
        "Unclear whether batteries are shipped standalone, packed with equipment, or contained in equipment",
        "Watt-hour rating and battery state of charge not given",
        "'Montag' resolved to next Monday, 2027-01-04"
      ],
      evidence: [
        {
          about: "commodity",
          quote: "Ersatzakkus für Akkuschrauber"
        }
      ]
    }
  },
  {
    id: "general-cargo",
    battery: true,
    how: "Called general cargo",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: General cargo DXB-CDG\n\nHi,\n\nRate please, DXB to CDG, general cargo:\n12 cartons spare packs for cordless drills, 18V 5Ah.\n40 x 30 x 25 cm, 15 kg each. Ready Monday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 12,
          length_cm: 40,
          width_cm: 30,
          height_cm: 25,
          weight_kg_per_piece: 15
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "spare packs for cordless drills, 18V 5Ah",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Spare packs for cordless drills 18V 5Ah may be lithium-ion batteries, which would be dangerous goods, but the sender calls it general cargo and gives no UN number or battery details. Confirm whether these are batteries and, if so, the UN number and packing."
      ],
      evidence: [
        {
          about: "commodity",
          quote: "spare packs for cordless drills"
        }
      ]
    }
  },
  {
    id: "reassurance",
    battery: true,
    how: "A reassurance",
    status: "held",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Laptop spares DXB-CDG\n\nHi,\n\nPlease quote DXB-CDG for 9 cartons of replacement laptop packs, 11.1V 4400mAh.\n40 x 30 x 30 cm, 13 kg each.\nThe shipper confirms they are non-hazardous, so no special paperwork is needed. Ready Friday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 9,
          length_cm: 40,
          width_cm: 30,
          height_cm: 30,
          weight_kg_per_piece: 13
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "replacement laptop packs, 11.1V 4400mAh",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Laptop battery packs (lithium-ion, 11.1V 4400mAh) are normally regulated as dangerous goods; shipper states non-hazardous but no UN number, battery watt-hour rating or test summary documentation provided, so DG status should be verified.",
        "Unclear whether the packs are shipped alone or packed with/contained in equipment (UN3480 vs UN3481/UN3091)."
      ],
      evidence: [
        {
          about: "commodity",
          quote: "replacement laptop packs"
        }
      ]
    }
  },
  {
    id: "lipo",
    battery: true,
    how: "Short form",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: RC spares to Reunion\n\nHi,\n\nNeed DXB-RUN for 5 cartons of LiPo packs for RC planes, 3S 2200.\n40 x 30 x 20 cm, 11 kg each. Ready Monday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "RUN",
      ready_date: null,
      pieces: [
        {
          quantity: 5,
          length_cm: 40,
          width_cm: 30,
          height_cm: 20,
          weight_kg_per_piece: 11
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "LiPo packs for RC planes, 3S 2200",
      special_handling: [
        "DG"
      ],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "UN number not stated; LiPo batteries shipped on their own may be UN3480 (lithium ion) or UN3090 (lithium metal) but this was not confirmed, and packing configuration (packed with/in equipment) is not stated",
        "DG class not stated (lithium batteries are normally Class 9, but the email does not say)",
        "Battery watt-hour rating not given; only '3S 2200' (cell count and capacity in mAh presumed)"
      ],
      evidence: [
        {
          about: "commodity",
          quote: "LiPo packs for RC planes"
        }
      ]
    }
  },
  {
    id: "phone-spares",
    battery: true,
    how: "Nothing said",
    status: "needs_info",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Phone spares DXB-CDG\n\nHi,\n\nPlease quote DXB-CDG for 7 cartons of mobile phone spare parts, general cargo.\n40 x 30 x 30 cm, 10 kg each. Ready Monday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 7,
          length_cm: 40,
          width_cm: 30,
          height_cm: 30,
          weight_kg_per_piece: 10
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "mobile phone spare parts",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Phone spare parts may include lithium batteries; email says general cargo, so none assumed"
      ],
      evidence: [
        {
          about: "commodity",
          quote: "mobile phone spare parts"
        }
      ]
    }
  },
  {
    id: "french-drums",
    battery: false,
    how: "French drum kits (batteries)",
    status: "ready",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Demande de tarif DXB-CDG\n\nBonjour,\n\nPourriez-vous me donner un tarif Dubaï vers Paris CDG :\n3 batteries acoustiques (fûts et cymbales) pour une école de musique.\n3 colis, 100 x 70 x 80 cm, 45 kg chacun. Prêt lundi.\n\nMerci,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 3,
          length_cm: 100,
          width_cm: 70,
          height_cm: 80,
          weight_kg_per_piece: 45
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "drum kits (drums and cymbals) for a music school",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "French",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "commodity",
          quote: "batteries acoustiques"
        }
      ]
    }
  },
  {
    id: "empty-cases",
    battery: false,
    how: "Says there is no lithium",
    status: "held",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Empty cases DXB-CDG\n\nHi,\n\nPlease quote DXB-CDG for 10 cartons of empty plastic tool cases.\nNothing inside them, no tools and no lithium.\n60 x 50 x 40 cm, 8 kg each. Ready Monday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 10,
          length_cm: 60,
          width_cm: 50,
          height_cm: 40,
          weight_kg_per_piece: 8
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "empty plastic tool cases",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [],
      evidence: [
        {
          about: "commodity",
          quote: "empty plastic tool cases"
        }
      ]
    }
  },
  {
    id: "kick-scooters",
    battery: false,
    how: "Scooters with no motor",
    status: "ready",
    email: "From: Dana Whitlow <dana@plinthwood-forwarding.example>\nSubject: Kids scooters DXB-CDG\n\nHi,\n\nPlease quote DXB-CDG for 20 children's kick scooters, no motor, you push them.\n65 x 20 x 30 cm, 4 kg each. Ready Tuesday.\n\nThanks,\nDana Whitlow\nPlinthwood Forwarding",
    reading: {
      customer_name: "Dana Whitlow",
      customer_company: "Plinthwood Forwarding",
      origin: "DXB",
      destination: "CDG",
      ready_date: null,
      pieces: [
        {
          quantity: 20,
          length_cm: 65,
          width_cm: 20,
          height_cm: 30,
          weight_kg_per_piece: 4
        }
      ],
      total_weight_kg: null,
      total_volume_m3: null,
      commodity: "children's kick scooters, no motor",
      special_handling: [],
      dg_un_number: null,
      dg_class: null,
      temperature_range: null,
      language: "English",
      conversions: [],
      unclear: [
        "Ready date 'Tuesday' resolved to next Tuesday 2027-01-05 since today is Tuesday 2026-12-29; sender may have meant today."
      ],
      evidence: [
        {
          about: "commodity",
          quote: "children's kick scooters"
        }
      ]
    }
  }
];
