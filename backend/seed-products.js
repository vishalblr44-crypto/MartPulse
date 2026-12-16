require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const { rawProducts } = require("./seed");

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/martpulse";
const categoryTags = {
  Vegetables: "Farm Fresh",
  Dairy: "Pure & Fresh",
  Beverages: "Refresh & Sip",
  Snacks: "Snack Time",
  Bakery: "Freshly Baked",
  "Frozen Foods": "Ready to Cook",
  "Pet Supplies": "Pet Favourite",
  Stationery: "Creative Essentials"
};
const imageCorrectionIds = new Set([
  "bittergourd",
  "frozen-peas",
  "frozen-paratha",
  "buttermilk",
  "butter-croissants",
  "crayons"
]);

async function seedMissingProducts() {
  await mongoose.connect(URI);

  const operations = rawProducts.map(
    ([legacyId, name, category, price, unit, emoji, description, photoId]) => ({
      updateOne: {
        filter: { legacyId },
        update: {
          $setOnInsert: {
            legacyId,
            name,
            category,
            price,
            originalPrice: Math.round(price * 1.2),
            unit,
            emoji,
            description,
            tag: categoryTags[category] || "Everyday favourite",
            image: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=85`,
            stock: 40,
            rating: 4.6,
            numReviews: 12
          }
        },
        upsert: true
      }
    }),
  );

  const result = await Product.bulkWrite(operations, { ordered: true });
  const imageOperations = rawProducts
    .filter(([legacyId]) => imageCorrectionIds.has(legacyId))
    .map(([legacyId, , , , , , , photoId]) => ({
      updateOne: {
        filter: { legacyId },
        update: {
          $set: {
            image: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=85`
          }
        }
      }
    }));

  const imageResult = await Product.bulkWrite(imageOperations, { ordered: true });
  console.log(
    `Added ${result.upsertedCount} products and corrected ${imageResult.modifiedCount} product images.`
  );
  await mongoose.disconnect();
}

seedMissingProducts().catch(async (error) => {
  console.error("Product seeding failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
