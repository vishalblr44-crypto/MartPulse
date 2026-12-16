require("dotenv").config();
const mongoose = require("mongoose");
const Order = require("./models/Order");
const buildOrderTracking = require("./utils/orderTracking");

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/martpulse";

async function backfillOrderTracking() {
  await mongoose.connect(URI);

  const orders = await Order.find({
    $or: [
      { "tracking.destinationAddress": { $exists: false } },
      { "tracking.mapEmbedUrl": { $exists: false } },
      { "tracking.directionsUrl": { $exists: false } },
      { "tracking.lastUpdatedAt": { $exists: false } }
    ]
  });

  for (const order of orders) {
    order.tracking = buildOrderTracking(order.shippingAddress);
    await order.save();
  }

  console.log(`Backfilled Google Maps tracking details for ${orders.length} orders.`);
  await mongoose.disconnect();
}

backfillOrderTracking().catch(async (error) => {
  console.error("Order tracking backfill failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
