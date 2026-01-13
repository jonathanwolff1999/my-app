const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const OWNER_ID = "cmk8905k20000tydos6jnqyl5";
const OWNER_COUNT = 8; // wie viele Listings diesem User gehören sollen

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

const cityImages = {
  Barcelona: "photo-1464790719320-516ecd75af6c",
  Zürich: "photo-1528909514045-2fa4ac7a08ba",
  Rom: "photo-1506806732259-39c2d0268443",
  Lissabon: "photo-1528909514045-2fa4ac7a08ba",
  Paris: "photo-1502602898657-3e91760cbb34",
  Amsterdam: "photo-1512470876302-972faa2aa9a4",
  Prag: "photo-1519681393784-d120267933ba",
  Wien: "photo-1511739001486-6bfe10ce785f",
  Mailand: "photo-1529260830199-42c24126f198",
  Budapest: "photo-1509228468518-180dd4864904",
  Kopenhagen: "photo-1520975916090-3105956dac38",
  Stockholm: "photo-1509358271058-acd22cc93898",
  Madrid: "photo-1508057198894-247b23fe5ade",
  Valencia: "photo-1506806732259-39c2d0268443",
  Sevilla: "photo-1508609349937-5ec4ae374ebf",
  Neapel: "photo-1504198458649-3128b932f49b",
  Florenz: "photo-1523906834658-6e24ef2386f9",
  Genf: "photo-1528909514045-2fa4ac7a08ba",
  Athen: "photo-1529253355930-ddbe423a2ac7",
  Thessaloniki: "photo-1529253355930-ddbe423a2ac7",
};

function unsplashImageById(photoId) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1600&q=80`;
}

async function main() {
  console.log("🌱 Seeding offers with images + ownership…");

  // 0) check owner user exists
  const owner = await prisma.user.findUnique({
    where: { id: OWNER_ID },
    select: { id: true },
  });

  if (!owner) {
    console.log(`⚠️ Owner user not found: ${OWNER_ID}`);
    console.log("   -> Seeding offers WITHOUT UserId");
  } else {
    console.log(`✅ Owner found: ${OWNER_ID} (assigning ${OWNER_COUNT} offers)`);
  }

  // Optional: clean offers first (wenn du bei jedem seed neu starten willst)
  // await prisma.offer.deleteMany();

  for (let i = 0; i < destinations.length; i++) {
    const city = destinations[i];

    const assignToOwner = !!owner && i < OWNER_COUNT; // die ersten N gehören dem owner

    await prisma.offer.create({
      data: {
        title: city,
        subtitle: "Direktflug • 2–3 Nächte",
        destination: city,
        imageSrc: unsplashImageById(cityImages[city]),

        priceCents: randomInt(89, 289) * 100,
        currency: "EUR",
        badges: badgesPool[randomInt(0, badgesPool.length - 1)],

        startDate: new Date(2026, randomInt(0, 5), randomInt(1, 20)),
        endDate: new Date(2026, randomInt(0, 5), randomInt(22, 28)),
        adults: 2,

        // ✅ Ownership
        ...(assignToOwner ? { userId: OWNER_ID } : {}),
      },
    });
  }

  console.log(`✅ ${destinations.length} Offers erstellt (inkl. imageSrc)`);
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
