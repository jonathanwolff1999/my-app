const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const OWNER_ID = "cmk8905k20000tydos6jnqyl5";
const OWNER_COUNT = 8; // die ersten N Offers gehören dem owner (wenn User existiert)

const destinations = [
  "Barcelona",
  "Rom",
  "Lissabon",
  "Paris",
  "Amsterdam",
  "Prag",
  "Wien",
  "Mailand",
  "Budapest",
  "Kopenhagen",
  "Stockholm",
  "Madrid",
  "Valencia",
  "Sevilla",
  "Neapel",
  "Florenz",
  "Zürich",
  "Genf",
  "Athen",
  "Thessaloniki",
];

const badgesPool = [
  [{ label: "Last Minute", tone: "good" }],
  [{ label: "Top Deal" }],
  [{ label: "Beliebt" }],
  [{ label: "Günstig", tone: "good" }],
  [{ label: "Fast ausgebucht", tone: "warn" }],
  [],
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

/**
 * ✅ Jede Stadt bekommt eine eigene Unsplash Photo-ID (unique)
 * (IDs sind nur Bezeichner – du kannst später easy tauschen)
 */
const cityImages = {
  Barcelona: "photo-1464790719320-516ecd75af6c",
  Rom: "photo-1526481280695-3c687fd5432c",
  Lissabon: "photo-1526406915894-6c3d8cfe5f0f",
  Paris: "photo-1502602898657-3e91760cbb34",
  Amsterdam: "photo-1512470876302-972faa2aa9a4",
  Prag: "photo-1519681393784-d120267933ba",
  Wien: "photo-1511739001486-6bfe10ce785f",
  Mailand: "photo-1529260830199-42c24126f198",
  Budapest: "photo-1509228468518-180dd4864904",
  Kopenhagen: "photo-1520975916090-3105956dac38",
  Stockholm: "photo-1509358271058-acd22cc93898",
  Madrid: "photo-1508057198894-247b23fe5ade",
  Valencia: "photo-1473187983305-f615310e7daa",
  Sevilla: "photo-1508609349937-5ec4ae374ebf",
  Neapel: "photo-1516483638261-f4dbaf036963",
  Florenz: "photo-1523906834658-6e24ef2386f9",
  Zürich: "photo-1528909514045-2fa4ac7a08ba",
  Genf: "photo-1506377247377-2a5b3b417ebb",
  Athen: "photo-1505739773434-c5a0bdf8f75f",
  Thessaloniki: "photo-1544986581-efac024faf62",
};

function unsplashImageById(photoId) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1600&q=80`;
}

function makeDateIn2026(month0) {
  // month0: 0..11
  const day = randomInt(1, 24);
  return new Date(2026, month0, day);
}

function addDays(d, days) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

async function main() {
  console.log("🌱 Seeding offers (unique city images + filter variety)…");

  // 0) check owner user exists
  const owner = await prisma.user.findUnique({
    where: { id: OWNER_ID },
    select: { id: true },
  });

  if (!owner) {
    console.log(`⚠️ Owner user not found: ${OWNER_ID}`);
    console.log("   -> Seeding offers WITHOUT userId");
  } else {
    console.log(`✅ Owner found: ${OWNER_ID} (assigning ${OWNER_COUNT} offers)`);
  }

  // Optional: clean offers first
  // await prisma.offer.deleteMany();

  for (let i = 0; i < destinations.length; i++) {
    const city = destinations[i];

    if (!cityImages[city]) {
      throw new Error(`Missing cityImages mapping for: ${city}`);
    }

    const assignToOwner = !!owner && i < OWNER_COUNT;

    // Filter-Test: Streuung über Monate, Preise, Pax
    const month0 = i % 12; // deterministische Monatsstreuung
    const startDate = makeDateIn2026(month0);
    const nights = randomInt(2, 7);
    const endDate = addDays(startDate, nights);

    const adults = randomInt(1, 4);
    const children = randomInt(0, 2);
    const infants = randomInt(0, 1);

    const priceCents = randomInt(79, 499) * 100;

    // Subtitle variiert leicht für UI / Filter
    const subtitle =
      nights <= 3
        ? "Direktflug • 2–3 Nächte"
        : nights <= 5
        ? "Direktflug • 4–5 Nächte"
        : "Direktflug • 6–7 Nächte";

    await prisma.offer.create({
      data: {
        title: city,
        subtitle,
        destination: city,
        imageSrc: unsplashImageById(cityImages[city]),

        priceCents,
        currency: "EUR",
        badges: pick(badgesPool),

        startDate,
        endDate,

        adults,
        children,
        infants,

        ...(assignToOwner ? { userId: OWNER_ID } : {}),
      },
    });
  }

  console.log(`✅ ${destinations.length} Offers erstellt (jede Stadt eigenes Bild)`);
  if (owner) console.log(`👤 Davon gehören ${OWNER_COUNT} dem User ${OWNER_ID}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
