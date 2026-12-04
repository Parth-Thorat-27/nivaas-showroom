const products = [
  {
    "id": "lock",
    "name": "Smart Door Lock",
    "category": "Security",
    "price": 14999,
    "description": "Fingerprint, PIN, RFID card, app and key — with auto-lock and tamper alarm.",
    "features": [
      "5 unlock modes",
      "Visitor OTP codes",
      "12-month battery"
    ]
  },
  {
    "id": "cam",
    "name": "Smart Camera 2K",
    "category": "Security",
    "price": 3499,
    "description": "Indoor and outdoor cameras with colour night vision, person detection and two-way talk.",
    "features": [
      "2K video, pan-tilt",
      "Person detection",
      "SD + cloud storage"
    ]
  },
  {
    "id": "switch",
    "name": "Smart Switch Module Panel",
    "category": "Control",
    "price": 4299,
    "description": "Glass touch panels and in-wall modules in 2, 4 or 6 gangs. Fits standard Indian modular boxes.",
    "features": [
      "Works with existing wiring",
      "Scene buttons",
      "Geyser & AC rated"
    ]
  },
  {
    "id": "curtain",
    "name": "Smart Curtain",
    "category": "Comfort",
    "price": 9999,
    "description": "Quiet motor and track that opens to sunrise and closes at sunset.",
    "features": [
      "Up to 6 m track",
      "Touch-pull start",
      "Schedules & voice"
    ]
  },
  {
    "id": "panel",
    "name": "Smart Panel Light",
    "category": "Lighting",
    "price": 2199,
    "description": "Slim ceiling and mirror panels with tunable white from warm 2700K to daylight 6500K.",
    "features": [
      "18W / 24W",
      "Tunable white",
      "Flicker-free"
    ]
  },
  {
    "id": "strip",
    "name": "Smart Strip Light",
    "category": "Lighting",
    "price": 1899,
    "description": "5 m RGBIC strip for coves, TV backs, wardrobes and under-bed glow.",
    "features": [
      "16 million colours",
      "Cuttable every 10 cm",
      "Music sync"
    ]
  },
  {
    "id": "facade",
    "name": "Smart Facade Light",
    "category": "Lighting",
    "price": 5499,
    "description": "IP65 wall washers for elevations, gates and gardens, with colour and sunset timers.",
    "features": [
      "IP65 outdoor",
      "24W RGBW",
      "Sunset schedule"
    ]
  },
  {
    "id": "cob",
    "name": "Smart COB Light",
    "category": "Lighting",
    "price": 1299,
    "description": "Deep anti-glare COB spots for porches, accents and showers, dimmable in the app.",
    "features": [
      "12W COB",
      "24° beam",
      "Tunable white"
    ]
  },
  {
    "id": "dimmer",
    "name": "Smart Dimmer",
    "category": "Control",
    "price": 1999,
    "description": "Rotary or touch dimmer module for smooth 1–100% control of any dimmable light.",
    "features": [
      "Leading & trailing edge",
      "Remembers last level",
      "Fits behind switch"
    ]
  },
  {
    "id": "hub",
    "name": "Nivaas Hub",
    "category": "Control",
    "price": 3999,
    "description": "Zigbee and Wi‑Fi hub that keeps scenes running even when the internet is down.",
    "features": [
      "Up to 128 devices",
      "Local scenes",
      "Alexa & Google Home"
    ]
  }
];
const formatPrice = value => '₹' + value.toLocaleString('en-IN');
