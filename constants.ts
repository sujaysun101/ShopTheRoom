import { ScanResult, DetectedItem } from './types';

export const DEMO_IMAGE_URL = "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2158&auto=format&fit=crop";

export const MOCK_DETECTED_ITEMS: DetectedItem[] = [
  {
    id: "item-1",
    label: "Mid-Century Armchair",
    description: "A beige armchair with wooden legs in a mid-century modern style.",
    tags: ["mid-century", "armchair", "beige"],
    confidence: 0.95,
    box_2d: [550, 100, 900, 350], // Mock coordinates [y1, x1, y2, x2] scaled 0-1000
    matches: [
      {
        id: "prod-1a",
        name: "Zardoni Armchair",
        merchant: "Ashley Furniture",
        price: 299.99,
        currency: "USD",
        imageUrl: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=300&q=80",
        productUrl: "#",
        similarityScore: 0.92
      },
      {
        id: "prod-1b",
        name: "Langley Chair",
        merchant: "Wayfair",
        price: 245.00,
        currency: "USD",
        salePrice: 219.00,
        imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=300&q=80",
        productUrl: "#",
        similarityScore: 0.88
      }
    ]
  },
  {
    id: "item-2",
    label: "Geometric Rug",
    description: "Large area rug with black and white geometric patterns.",
    tags: ["geometric", "rug", "monochrome"],
    confidence: 0.92,
    box_2d: [700, 200, 1000, 800],
    matches: [
      {
        id: "prod-2a",
        name: "Moroccan Diamond Rug",
        merchant: "Rugs USA",
        price: 159.00,
        currency: "USD",
        imageUrl: "https://images.unsplash.com/photo-1575414003591-ece8d0416c7a?auto=format&fit=crop&w=300&q=80",
        productUrl: "#",
        similarityScore: 0.95
      }
    ]
  },
  {
    id: "item-3",
    label: "Floor Lamp",
    description: "Black metal floor lamp with adjustable arm.",
    tags: ["industrial", "lamp", "black"],
    confidence: 0.89,
    box_2d: [100, 750, 600, 900],
    matches: [
      {
        id: "prod-3a",
        name: "Ranarp Floor Lamp",
        merchant: "IKEA",
        price: 49.99,
        currency: "USD",
        imageUrl: "https://images.unsplash.com/photo-1513506003011-38f04415426b?auto=format&fit=crop&w=300&q=80",
        productUrl: "#",
        similarityScore: 0.98
      }
    ]
  }
];

export const APP_NAME = "ShopTheRoom";

export const INSPIRATION_GALLERY: ScanResult[] = [
  {
    id: "ins-1",
    imageUrl: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=1974&auto=format&fit=crop",
    timestamp: Date.now(),
    status: 'completed',
    items: [
      {
        id: "ins-1-1",
        label: "Modern Velvet Sofa",
        description: "Deep green velvet sofa with gold legs.",
        tags: ["modern", "velvet", "green", "sofa"],
        confidence: 0.98,
        box_2d: [450, 150, 850, 850],
        matches: [],
        hasFetchedMatches: false
      },
      {
        id: "ins-1-2",
        label: "Abstract Wall Art",
        description: "Large abstract painting with neutral tones.",
        tags: ["art", "abstract", "decor"],
        confidence: 0.92,
        box_2d: [50, 300, 400, 700],
        matches: [],
        hasFetchedMatches: false
      }
    ]
  },
  {
    id: "ins-2",
    imageUrl: "https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?q=80&w=2070&auto=format&fit=crop",
    timestamp: Date.now(),
    status: 'completed',
    items: [
      {
        id: "ins-2-1",
        label: "Scandinavian Dining Table",
        description: "Light oak wood dining table with minimalist design.",
        tags: ["scandinavian", "oak", "dining", "table"],
        confidence: 0.96,
        box_2d: [400, 200, 800, 800],
        matches: [],
        hasFetchedMatches: false
      },
      {
        id: "ins-2-2",
        label: "Pendant Light",
        description: "Minimalist black pendant light hanging over the table.",
        tags: ["lighting", "minimalist", "black"],
        confidence: 0.88,
        box_2d: [0, 450, 300, 550],
        matches: [],
        hasFetchedMatches: false
      }
    ]
  },
  {
    id: "ins-3",
    imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=2069&auto=format&fit=crop",
    timestamp: Date.now(),
    status: 'completed',
    items: [
      {
        id: "ins-3-1",
        label: "Boho Rattan Chair",
        description: "Natural rattan accent chair with white cushion.",
        tags: ["boho", "rattan", "accent", "chair"],
        confidence: 0.94,
        box_2d: [500, 100, 900, 450],
        matches: [],
        hasFetchedMatches: false
      },
      {
        id: "ins-3-2",
        label: "Potted Monstera",
        description: "Large monstera plant in a ceramic pot.",
        tags: ["plant", "monstera", "greenery"],
        confidence: 0.91,
        box_2d: [400, 600, 950, 950],
        matches: [],
        hasFetchedMatches: false
      }
    ]
  },
  {
    id: "ins-4",
    imageUrl: "https://images.unsplash.com/photo-1505691938895-1758d7eaa511?q=80&w=2070&auto=format&fit=crop",
    timestamp: Date.now(),
    status: 'completed',
    items: [
      {
        id: "ins-4-1",
        label: "Industrial Bed Frame",
        description: "Black metal bed frame with rustic wood headboard.",
        tags: ["industrial", "metal", "bedroom", "bed"],
        confidence: 0.97,
        box_2d: [300, 100, 900, 900],
        matches: [],
        hasFetchedMatches: false
      },
      {
        id: "ins-4-2",
        label: "Nightstand",
        description: "Small wooden nightstand with a drawer.",
        tags: ["wood", "nightstand", "storage"],
        confidence: 0.85,
        box_2d: [600, 0, 900, 200],
        matches: [],
        hasFetchedMatches: false
      }
    ]
  },
  {
    id: "ins-5",
    imageUrl: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=2070&auto=format&fit=crop",
    timestamp: Date.now(),
    status: 'completed',
    items: [
      {
        id: "ins-5-1",
        label: "Minimalist Desk",
        description: "Clean white desk with integrated storage.",
        tags: ["minimalist", "office", "white", "desk"],
        confidence: 0.95,
        box_2d: [400, 150, 800, 750],
        matches: [],
        hasFetchedMatches: false
      },
      {
        id: "ins-5-2",
        label: "Office Chair",
        description: "Ergonomic grey office chair.",
        tags: ["office", "chair", "grey"],
        confidence: 0.90,
        box_2d: [500, 300, 950, 600],
        matches: [],
        hasFetchedMatches: false
      }
    ]
  },
  {
    id: "ins-6",
    imageUrl: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1974&auto=format&fit=crop",
    timestamp: Date.now(),
    status: 'completed',
    items: [
      {
        id: "ins-6-1",
        label: "Contemporary Coffee Table",
        description: "Glass top coffee table with sculptural base.",
        tags: ["contemporary", "glass", "living-room", "table"],
        confidence: 0.93,
        box_2d: [600, 300, 900, 700],
        matches: [],
        hasFetchedMatches: false
      },
      {
        id: "ins-6-2",
        label: "Area Rug",
        description: "Soft cream colored area rug.",
        tags: ["rug", "cream", "soft"],
        confidence: 0.89,
        box_2d: [700, 100, 1000, 900],
        matches: [],
        hasFetchedMatches: false
      }
    ]
  }
];
