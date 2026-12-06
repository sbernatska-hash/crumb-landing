/**
 * CRUMB Hand Cream Catalog & Store Configuration
 */
window.CRUMB_DATA = {
  brand: {
    name: "CRUMB",
    rating: 4.8,
    reviewCount: 825,
    freeShippingThreshold: 35,
    carabinerPrice: 4,
    giftWrapPrice: 3,
    promoCodes: {
      CRUMB10: { code: "CRUMB10", discountPercent: 10, label: "10% off" },
      MEADOW15: { code: "MEADOW15", discountPercent: 15, label: "15% off" }
    }
  },

  products: [
    {
      id: "white-strawberry",
      slug: "white-strawberry",
      name: "White Strawberry",
      subtitle: "DEEPLY NOURISHING",
      tagline: "antioxidant and hydration + VITAMINS B, E, F + HAMAMELIS",
      volume: "30 ml / 1.0 fl oz",
      price: 18,
      accentColor: "#C8527E",
      surfaceColor: "#E89AB5",
      surfaceSoft: "#FBEAF0",
      cardImage: "assets/card-strawberry.jpg",
      handImage: "assets/hand-strawberry.jpg",
      closeupImage: "assets/closeup-strawberry.jpg",
      cutoutImage: "assets/spotlight-strawberry.png",
      shortDescription:
        "Premium hand cream infused with active botanicals like Squalane and Shea Butter. Restore your skin's natural barrier without the greasy residue.",
      fullDescription:
        "White strawberry extract paired with cold-pressed shea butter and squalane. Melts quickly into dry hands and cuticles, leaving skin soft with a light berry-blossom scent and no sticky film.",
      scentNotes: {
        top: "White Strawberry",
        heart: "Meadow Blossom",
        base: "Whipped Shea"
      },
      keyActives: [
        {
          name: "Squalane",
          benefit: "Weightless moisture that supports your skin's natural lipid barrier."
        },
        {
          name: "Vitamins B, E & F",
          benefit: "Calms redness, softens cuticles, and protects dry skin."
        },
        {
          name: "Hamamelis",
          benefit: "Gentle witch hazel distillate that tones and refreshes."
        },
        {
          name: "Shea Butter",
          benefit: "Conditions rough patches with a smooth, non-greasy finish."
        }
      ],
      ingredientsFull:
        "Aqua (Water), Butyrospermum Parkii (Shea) Butter, Squalane, Glycerin, Cetearyl Olivate, Sorbitan Olivate, Fragaria Chiloensis Fruit Extract, Hamamelis Virginiana Leaf Water, Panthenol, Tocopherol, Linoleic Acid, Sodium Hyaluronate, Parfum.",
      reviews: [
        {
          author: "Kateryna M.",
          rating: 5,
          date: "Nov 2026",
          title: "Clipped to my bag everywhere",
          body: "The grommet loop is so practical—I clip it onto my tote and never dig around for hand cream. Sinks in right away so I can type immediately."
        },
        {
          author: "Olena V.",
          rating: 5,
          date: "Nov 2026",
          title: "Soft hands, zero grease",
          body: "Doesn't leave marks on my phone screen and keeps my knuckles comfortable all afternoon."
        }
      ]
    },
    {
      id: "raspberry-tulip",
      slug: "raspberry-tulip",
      name: "Raspberry & Tulip",
      subtitle: "LIGHT & SILKY",
      tagline: "hamamelis extract, panthenol + HYALURONIC ACID, SQUALANE",
      volume: "30 ml / 1.0 fl oz",
      price: 18,
      accentColor: "#C9A800",
      surfaceColor: "#F6EF9C",
      surfaceSoft: "#FEFCE8",
      cardImage: "assets/card-raspberry.jpg",
      handImage: "assets/hand-raspberry.jpg",
      closeupImage: "assets/closeup-raspberry.jpg",
      cutoutImage: "assets/spotlight-raspberry.png",
      shortDescription:
        "Silky daily hand cream with Hyaluronic Acid, Panthenol, and Squalane. Smooths dry skin with a crisp blend of tart raspberry and fresh tulip stems.",
      fullDescription:
        "Tart garden raspberries layered over freshly cut tulip stems. Formulated with hyaluronic acid, panthenol, and squalane to keep skin supple and comfortable throughout the day.",
      scentNotes: {
        top: "Wild Raspberry",
        heart: "Fresh Tulip",
        base: "Cedar Leaf"
      },
      keyActives: [
        {
          name: "Hyaluronic Acid",
          benefit: "Binds moisture inside the upper skin layers for lasting softness."
        },
        {
          name: "Panthenol (B5)",
          benefit: "Soothes dry knuckles and helps smooth rough texture."
        },
        {
          name: "Hamamelis Extract",
          benefit: "Calms skin exposed to wind and frequent handwashing."
        },
        {
          name: "Squalane",
          benefit: "Seals in hydration without heaviness."
        }
      ],
      ingredientsFull:
        "Aqua (Water), Squalane, Butyrospermum Parkii (Shea) Butter, Glycerin, Panthenol, Sodium Hyaluronate, Rubus Idaeus Fruit Extract, Tulipa Gesneriana Flower Extract, Hamamelis Virginiana Extract, Cetearyl Alcohol, Tocopherol, Parfum.",
      reviews: [
        {
          author: "Sofiia B.",
          rating: 5,
          date: "Dec 2026",
          title: "Bright, fresh scent",
          body: "The tulip stem and raspberry balance each other really well—fresh and green rather than overly sweet."
        },
        {
          author: "Daria K.",
          rating: 5,
          date: "Oct 2026",
          title: "Second tube on my desk",
          body: "Love the yellow aluminum tube and the light texture. Absorbs fast."
        }
      ]
    },
    {
      id: "mint-matcha",
      slug: "mint-matcha",
      name: "Mint & Matcha",
      subtitle: "CALMING & FRESH",
      tagline: "matcha extract, panthenol + HYALURONIC ACID, SQUALANE",
      volume: "30 ml / 1.0 fl oz",
      price: 18,
      accentColor: "#4F6D3D",
      surfaceColor: "#A5C393",
      surfaceSoft: "#F0F5EC",
      cardImage: "assets/card-matcha.jpg",
      handImage: "assets/hand-matcha.jpg",
      closeupImage: "assets/closeup-matcha.jpg",
      cutoutImage: "assets/spotlight-matcha.png",
      shortDescription:
        "Restorative hand cream blended with Matcha extract, cooling garden mint, and Squalane. Soothes weather-worn hands with a calm herbal finish.",
      fullDescription:
        "Earthy green tea meets crushed garden mint in a fast-absorbing cream. Matcha extract and panthenol calm stressed skin while squalane keeps hands moisturized with a clean matte feel.",
      scentNotes: {
        top: "Garden Mint",
        heart: "Green Matcha",
        base: "Soft Vetiver"
      },
      keyActives: [
        {
          name: "Matcha Extract",
          benefit: "Rich in natural antioxidants that help protect skin from dryness."
        },
        {
          name: "Garden Mint",
          benefit: "Brings a crisp, clean herbal note without stinging."
        },
        {
          name: "Hyaluronic Acid + Squalane",
          benefit: "Balanced hydration that stays breathable."
        },
        {
          name: "Panthenol & Shea",
          benefit: "Softens cuticles and shields hands in cool weather."
        }
      ],
      ingredientsFull:
        "Aqua (Water), Squalane, Butyrospermum Parkii (Shea) Butter, Glycerin, Camellia Sinensis Leaf Extract, Mentha Spicata Herb Oil, Panthenol, Sodium Hyaluronate, Cetearyl Olivate, Tocopherol, Parfum.",
      reviews: [
        {
          author: "Maksym T.",
          rating: 5,
          date: "Nov 2026",
          title: "Clean herbal scent",
          body: "Not sweet at all and doesn't leave residue on my laptop. The sage tube looks great."
        },
        {
          author: "Anna L.",
          rating: 4,
          date: "Oct 2026",
          title: "Calm everyday cream",
          body: "Mint and matcha feel very soothing after washing hands."
        }
      ]
    }
  ],

  packOptions: [
    { id: "single", label: "Single Tube (30 ml)", multiplier: 1, price: 18, badge: null },
    { id: "duo", label: "Duo Pack (2 × 30 ml)", multiplier: 2, price: 32, badge: "Save 11%" },
    { id: "trio", label: "The Crumb Trio (All 3 + Keyring)", multiplier: 3, price: 46, badge: "Save 15%" }
  ],

  merchItems: [
    {
      id: "crumb-trio-kit",
      name: "The Crumb Trio Set",
      description: "All three 30 ml aluminum tubes (White Strawberry, Raspberry & Tulip, Mint & Matcha) with a brushed steel keyring carabiner.",
      price: 46,
      image: "assets/hero-trio.png"
    }
  ],

  shippingMethods: [
    {
      id: "standard",
      name: "Standard Delivery",
      eta: "3–5 business days",
      description: "Recyclable kraft parcel with tracking",
      price: 5,
      freeOverThreshold: true
    },
    {
      id: "express",
      name: "Express Delivery",
      eta: "1–2 business days",
      description: "Priority courier dispatch",
      price: 12,
      freeOverThreshold: false
    }
  ],

  modals: {
    faqs: {
      title: "FAQs",
      items: [
        {
          q: "Why an aluminum tube with a grommet?",
          a: "Each 30 ml tube has a reinforced metal eyelet at the top crimp so you can clip it onto keys or a bag strap and keep it within reach."
        },
        {
          q: "Does it leave hands greasy?",
          a: "No. Squalane and shea butter are emulsified to absorb in about 10–15 seconds with a clean, dry touch."
        },
        {
          q: "Is CRUMB vegan and cruelty-free?",
          a: "Yes. All three formulas are vegan, paraben-free, silicone-free, and never tested on animals."
        }
      ]
    },
    returns: {
      title: "Returns",
      items: [
        {
          q: "30-day returns",
          a: "If a scent isn't right for you, contact us within 30 days of delivery for an exchange or full refund."
        },
        {
          q: "Free shipping over $35",
          a: "Orders of $35 or more qualify for free standard delivery automatically."
        }
      ]
    },
    contacts: {
      title: "Contacts",
      items: [
        {
          q: "Customer support",
          a: "hello@crumb-care.com · Mon–Fri, 9:00–18:00."
        },
        {
          q: "Press & wholesale",
          a: "studio@crumb-care.com"
        }
      ]
    },
    careers: {
      title: "Careers",
      items: [
        {
          q: "Work with us",
          a: "We collaborate with packaging designers, formulators, and photographers. Write to studio@crumb-care.com."
        }
      ]
    }
  }
};
