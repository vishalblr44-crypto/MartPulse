require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");
const Review = require("./models/Review");
const Coupon = require("./models/Coupon");
const Order = require("./models/Order");

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/martpulse";

const rawProducts = [
  ["tomato","Fresh Tomatoes","Vegetables",35,"1 kg","🍅","Ripe tomatoes for curries, salads and everyday cooking.","photo-1546094096-0df4bcaaa337"],
  ["potato","Potatoes","Vegetables",32,"1 kg","🥔","Everyday potatoes for fries, curries and snacks.","photo-1518977676601-b53f82aba655"],
  ["onion","Red Onions","Vegetables",40,"1 kg","🧅","A kitchen staple with a balanced savoury flavour.","photo-1587049352846-4a222e784d38"],
  ["carrot","Carrots","Vegetables",48,"500 g","🥕","Crunchy carrots for salads, soups and stir-fries.","photo-1445282768818-728615cc910a"],
  ["cucumber","Cucumber","Vegetables",30,"500 g","🥒","Cool, crisp cucumber for salads and snacks.","photo-1604977042946-1eecc30f269e"],
  ["spinach","Spinach / Palak","Vegetables",25,"1 bunch","🥬","Leafy greens for palak dishes, dal and smoothies.","photo-1576045057995-568f588f82fb"],
  ["cabbage","Cabbage","Vegetables",35,"1 piece","🥬","Versatile cabbage for stir-fries and salads.","photo-1594282486552-05b4d80fbb9f"],
  ["cauliflower","Cauliflower","Vegetables",45,"1 piece","🥦","Fresh cauliflower for curries and roasting.","photo-1568584711075-3d021a7c3ca3"],
  ["brinjal","Brinjal / Eggplant","Vegetables",38,"500 g","🍆","Tender brinjal for sambar, curries and bharta.","photo-1659261200824-9f3c3e3d2d5a"],
  ["okra","Ladies Finger / Okra","Vegetables",42,"500 g","🌿","Tender okra for stir-fries and traditional dishes.","photo-1597362925123-77861d3fbac7"],
  ["capsicum","Green Capsicum","Vegetables",55,"500 g","🫑","Crisp capsicum for noodles, pizza and curries.","photo-1563565375-f3fdfdbefa83"],
  ["beans","Green Beans","Vegetables",44,"500 g","🫛","Fresh beans for mixed vegetables and pulao.","photo-1567375698348-5d9d5ae99de0"],
  ["peas","Green Peas","Vegetables",60,"500 g","🫛","Sweet peas for pulao, curries and snacks.","photo-1587486913049-53fc88980cfc"],
  ["pumpkin","Pumpkin","Vegetables",30,"500 g","🎃","Sweet pumpkin for soups and curries.","photo-1506917728037-b6af01a7d403"],
  ["bottlegourd","Bottle Gourd / Lauki","Vegetables",32,"1 piece","🥒","Mild bottle gourd for home-style meals.","photo-1598170845058-32b9d6a5da37"],
  ["bittergourd","Bitter Gourd","Vegetables",40,"500 g","🥒","Traditional bitter gourd for stir-fries.","photo-1764415438484-b5b28e5234be"],
  ["radish","Radish / Mooli","Vegetables",28,"500 g","🥕","Radish for salads, parathas and sambar.","photo-1598170845058-32b9d6a5da38"],
  ["beetroot","Beetroot","Vegetables",38,"500 g","🟣","Earthy beetroot for salads and juices.","photo-1570197788417-0e82375c9371"],
  ["coriander","Coriander Leaves","Vegetables",12,"1 bunch","🌿","Fragrant coriander for curries and chutneys.","photo-1615485290382-441e4d049cb5"],
  ["curryleaves","Curry Leaves","Vegetables",10,"1 bunch","🍃","Aromatic leaves for tempering and seasoning.","photo-1615485290382-441e4d049cb6"],
  ["chilli","Green Chillies","Vegetables",18,"100 g","🌶️","Fresh chillies for everyday cooking.","photo-1588252303782-cb80119abd6d"],
  ["ginger","Fresh Ginger","Vegetables",20,"200 g","🫚","Aromatic ginger for tea and cooking.","photo-1615485290382-441e4d049cb7"],
  ["garlic","Garlic","Vegetables",35,"250 g","🧄","Flavourful garlic for curries and sauces.","photo-1615477550927-6ec8445f3f6d"],
  ["lemon","Lemons","Vegetables",25,"4 pieces","🍋","Bright lemons for drinks and cooking.","photo-1590502593747-42a996133562"],
  ["rice","Everyday Rice","Groceries",75,"1 kg","🍚","A pantry staple for everyday meals.","photo-1586201375761-83865001e31c"],
  ["atta","Whole Wheat Atta","Groceries",58,"1 kg","🌾","Wheat flour for rotis and parathas.","photo-1600626333393-9f5b6f6f8e89"],
  ["dal","Toor Dal","Groceries",95,"1 kg","🫘","Lentils for dal and sambar.","photo-1515543904379-3d757afe72e4"],
  ["sugar","Sugar","Groceries",46,"1 kg","🧂","Everyday sugar for tea and baking.","photo-1622483767028-3f66f32aef97"],
  ["salt","Iodised Salt","Groceries",22,"1 kg","🧂","A basic seasoning for daily cooking.","photo-1608686207856-001b95cf60ca"],
  ["oil","Sunflower Oil","Groceries",145,"1 L","🫗","Cooking oil for frying and everyday meals.","photo-1474979266404-7eaacbcd87c5"],
  ["tea","Classic Tea","Groceries",120,"250 g","🍵","A comforting tea blend for your daily cup.","photo-1544787219-7f47d3c2d3cb"],
  ["coffee","Instant Coffee","Groceries",160,"100 g","☕","Quick coffee for busy mornings.","photo-1559056199-641a0ac8b55e"],
  ["pasta","Pasta","Groceries",55,"500 g","🍝","Easy pasta for quick lunches and dinners.","photo-1551462147-ff29053bfc14"],
  ["oats","Rolled Oats","Groceries",110,"500 g","🥣","A versatile breakfast option.","photo-1517673132405-a56a62b18caf"],
  ["soap","Bathing Soap Pack","Daily Essentials",95,"Pack of 4","🧼","Everyday bathing soap for your home.","photo-1608571423902-eed4a5ad8108"],
  ["shampoo","Daily Shampoo","Daily Essentials",125,"180 ml","🧴","A daily hair-care essential.","photo-1608248543803-ba4f8c70ae0b"],
  ["toothpaste","Toothpaste","Daily Essentials",65,"150 g","🪥","Freshness for your morning and evening routine.","photo-1609840114035-3c981b782dfe"],
  ["detergent","Laundry Detergent","Daily Essentials",145,"1 kg","🫧","Laundry powder for everyday washing.","photo-1585421514284-efb74c2b69ba"],
  ["tissue","Tissue Roll Pack","Daily Essentials",80,"Pack of 6","🧻","Useful paper essentials for home.","photo-1583947215259-38e31be8751f"],
  ["dishwash","Dishwashing Liquid","Daily Essentials",99,"500 ml","🧽","Dishwashing liquid for everyday cookware.","photo-1585421514284-efb74c2b69bb"],
  ["toothbrush","Soft Toothbrush","Daily Essentials",35,"1 piece","🪥","A soft-bristle toothbrush for daily care.","photo-1609840114035-3c981b782dff"],
  ["tee","Classic Cotton T-shirt","Clothing",299,"1 piece","👕","An easy everyday cotton tee.","photo-1521572163474-6864f9cf17ab"],
  ["shirt","Casual Shirt","Clothing",599,"1 piece","👔","A versatile casual shirt for everyday wear.","photo-1596755094514-f87e34085b2c"],
  ["jeans","Everyday Denim Jeans","Clothing",899,"1 piece","👖","Classic denim for everyday outfits.","photo-1542272604-787c3835535d"],
  ["hoodie","Comfort Hoodie","Clothing",799,"1 piece","🧥","A cosy hoodie for relaxed days.","photo-1556821840-3a63f95609a7"],
  ["socks","Cotton Socks","Clothing",129,"Pack of 3","🦦","Comfortable socks for everyday use.","photo-1586350977771-b3b0abea8c1e"],
  ["cap","Everyday Cap","Clothing",199,"1 piece","🧢","A simple cap for sunny days.","photo-1588850561407-ed78c282e89b"],
  ["blocks","Building Blocks Set","Toys",399,"1 set","🧱","Colourful blocks for creative play.","photo-1599623560574-39d485900c95"],
  ["teddy","Soft Teddy Bear","Toys",349,"1 piece","🧸","A soft cuddly teddy bear gift.","photo-1559454403-b8fb88521f11"],
  ["car","Toy Racing Car","Toys",199,"1 piece","🏎️","A fun toy car for imaginative play.","photo-1594787318286-3d835c1d207f"],
  ["puzzle","Learning Puzzle","Toys",279,"1 set","🧩","A puzzle to encourage problem-solving.","photo-1606503153255-59d8b8b8219b"],
  ["ball","Play Ball","Toys",149,"1 piece","⚽","A lightweight ball for outdoor games.","photo-1612872087720-bb876e2e67d1"],
  ["doll","Fashion Doll","Toys",299,"1 piece","🪆","A doll for imaginative storytelling.","photo-1559454403-b8fb88521f12"],
  ["milk","Fresh Milk","Dairy",30,"500 ml","🥛","Everyday milk for tea and breakfast.","photo-1563636619-e9143da7973b"],
  ["curd","Plain Curd","Dairy",35,"400 g","🥣","Creamy curd for meals and snacks.","photo-1571212515416-fef01fc43637"],
  ["paneer","Fresh Paneer","Dairy",95,"200 g","🧀","Soft paneer for curries and wraps.","photo-1634487359989-3e90c9432133"],
  ["butter","Butter","Dairy",58,"100 g","🧈","Creamy butter for toast and cooking.","photo-1589985270826-4b7bb135bc9d"],
  ["cheese","Cheese Slices","Dairy",125,"200 g","🧀","Cheese slices for sandwiches and burgers.","photo-1486297678162-eb2a19b0a32d"],
  ["yogurt","Fruit Yogurt","Dairy",40,"100 g","🍨","A sweet chilled yogurt snack.","photo-1488477181946-6428a0291777"],
  ["ghee","Pure Ghee","Dairy",175,"200 ml","🫙","A rich cooking staple for traditional meals.","photo-1474979266404-7eaacbcd87c6"],
  ["mango-juice","Mango Juice","Beverages",85,"1 L","🥭","A fruity mango drink, best served chilled.","photo-1600271886742-f049cd451bba"],
  ["orange-juice","Orange Juice","Beverages",90,"1 L","🍊","Bright citrus juice for a refreshing breakfast.","photo-1544145945-f90425340c7e"],
  ["coconut-water","Coconut Water","Beverages",45,"200 ml","🥥","Light coconut water for a naturally refreshing drink.","photo-1513558161293-cdaf765edfd7"],
  ["sparkling-water","Sparkling Water","Beverages",55,"750 ml","🫧","Crisp sparkling water for meals and mocktails.","photo-1517701604599-bb29b565090c"],
  ["iced-tea","Lemon Iced Tea","Beverages",65,"500 ml","🧋","Chilled tea with a bright lemon finish.","photo-1556679343-c7306c1976bc"],
  ["buttermilk","Spiced Buttermilk","Beverages",28,"300 ml","🥛","A cool, lightly spiced drink for everyday meals.","photo-1517448931760-9bf4414148c5"],
  ["potato-chips","Sea Salt Potato Chips","Snacks",45,"150 g","🥔","Crispy potato chips with a classic sea-salt seasoning.","photo-1566478989037-eec170784d0b"],
  ["masala-peanuts","Masala Peanuts","Snacks",55,"200 g","🥜","Crunchy peanuts tossed in a savoury spice mix.","photo-1599599810694-b5ac4dd8a0d4"],
  ["butter-cookies","Butter Cookies","Snacks",75,"250 g","🍪","Golden, crumbly cookies for tea-time breaks.","photo-1499636136210-6f4ee915583e"],
  ["salted-popcorn","Salted Popcorn","Snacks",50,"100 g","🍿","Light, crunchy popcorn for movie nights.","photo-1578849278619-e73505e9610f"],
  ["trail-mix","Fruit and Nut Trail Mix","Snacks",145,"200 g","🥜","A handy mix of dried fruit, seeds and roasted nuts.","photo-1590080877777-79cc6ec1a5e5"],
  ["dark-chocolate","Dark Chocolate Bar","Snacks",110,"100 g","🍫","Smooth dark chocolate for a rich little treat.","photo-1511381939415-e44015466834"],
  ["wheat-bread","Whole Wheat Bread","Bakery",55,"400 g","🍞","Soft whole wheat bread baked for everyday sandwiches.","photo-1509440159596-0249088772ff"],
  ["burger-buns","Sesame Burger Buns","Bakery",45,"Pack of 4","🍔","Soft sesame-topped buns for homemade burgers.","photo-1555507036-ab1f4038808a"],
  ["rusk-toast","Elaichi Rusk Toast","Bakery",65,"250 g","🥖","Crunchy twice-baked rusks with a hint of cardamom.","photo-1530610476181-d83430b64dcd"],
  ["chocolate-muffins","Chocolate Muffins","Bakery",120,"Pack of 2","🧁","Moist chocolate muffins for a sweet afternoon snack.","photo-1607958996333-41aef7caefaa"],
  ["butter-croissants","Butter Croissants","Bakery",95,"Pack of 2","🥐","Flaky golden croissants made for breakfast or brunch.","photo-1623334044303-241021148842"],
  ["garlic-bread","Garlic Bread","Bakery",110,"1 loaf","🥖","Toasted-style bread with a savoury garlic and herb finish.","photo-1619531040576-f9416740661c"],
  ["frozen-peas","Frozen Green Peas","Frozen Foods",85,"500 g","🫛","Sweet green peas ready for quick curries and pulao.","photo-1632640110804-58827a6b37fd"],
  ["frozen-corn","Frozen Sweet Corn","Frozen Foods",95,"500 g","🌽","Sweet corn kernels ready for soups and snacks.","photo-1551754655-cd27e38d2076"],
  ["french-fries","Frozen French Fries","Frozen Foods",125,"500 g","🍟","Crispy-cut fries ready for the oven or air fryer.","photo-1573080496219-bb080dd4f877"],
  ["veggie-nuggets","Vegetable Nuggets","Frozen Foods",160,"300 g","🥦","Crisp vegetable bites for an easy snack or side.","photo-1564834744159-ff0fbe7f6a56"],
  ["frozen-paratha","Frozen Aloo Paratha","Frozen Foods",145,"Pack of 4","🫓","Stuffed flatbreads for a quick, satisfying meal.","photo-1708783741187-ff1d081d87da"],
  ["vanilla-ice-cream","Vanilla Ice Cream","Frozen Foods",175,"500 ml","🍨","Creamy vanilla ice cream for desserts and sundaes.","photo-1563805042-7684c019e1cb"],
  ["dog-food","Chicken Dog Food","Pet Supplies",349,"1 kg","🐕","Balanced dry food for adult dogs.","photo-1589924691995-400dc9ecc119"],
  ["cat-food","Tuna Cat Food","Pet Supplies",299,"1 kg","🐈","Crunchy tuna-flavoured food for adult cats.","photo-1583337130417-3346a1be7dee"],
  ["dog-treats","Dog Treat Biscuits","Pet Supplies",125,"200 g","🦴","Reward-sized crunchy biscuits for good dogs.","photo-1601758228041-f3b2795255f1"],
  ["cat-litter","Clumping Cat Litter","Pet Supplies",279,"5 L","🐾","Absorbent clumping litter for everyday cat care.","photo-1573865526739-10659fec78a5"],
  ["chew-toy","Rope Chew Toy","Pet Supplies",199,"1 piece","🧸","A durable rope toy for supervised play and chewing.","photo-1548199973-03cce0bbc87b"],
  ["bird-seed","Bird Seed Mix","Pet Supplies",110,"500 g","🐦","A mixed seed blend for small pet birds.","photo-1552728089-57bdde30beb3"],
  ["ruled-notebook","Ruled Notebook","Stationery",65,"1 book","📓","A ruled notebook for class notes and daily lists.","photo-1517842645767-c639042777db"],
  ["ballpoint-pens","Ballpoint Pen Pack","Stationery",55,"Pack of 5","🖊️","Smooth-writing pens for school, office and home.","photo-1517971129774-8a2b38fa128e"],
  ["pencil-set","HB Pencil Set","Stationery",40,"Pack of 10","✏️","Everyday HB pencils for writing and sketching.","photo-1513542789411-b6a5d4f31634"],
  ["sketchbook","A4 Sketchbook","Stationery",180,"1 book","🎨","A blank-page sketchbook for drawing and creative ideas.","photo-1513364776144-60967b0f800f"],
  ["crayons","Colour Crayon Set","Stationery",95,"Set of 12","🖍️","Bright crayons for colouring and creative play.","photo-1694390187432-25f23879c838"],
  ["sticky-notes","Pastel Sticky Notes","Stationery",75,"Pack of 4","🗒️","Handy sticky notes for reminders and quick ideas.","photo-1455390582262-044cdead277a"]
];

async function seedDatabase() {
  try {
    await mongoose.connect(URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing collections
    await User.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});
    await Coupon.deleteMany({});
    await Order.deleteMany({});

    console.log("Cleared old data.");

    // Create Admin User
    const adminPassword = await bcrypt.hash("Admin@123", 10);
    const admin = await User.create({
      name: "Nexus Admin",
      email: "admin@nexusmart.com",
      passwordHash: adminPassword,
      role: "admin",
      addresses: [
        {
          fullName: "Nexus Admin Office",
          phone: "+91 98765 43210",
          street: "100 Ft Road, Indiranagar",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560038",
          isDefault: true
        }
      ]
    });

    // Create Demo Shopper User
    const demoPassword = await bcrypt.hash("Demo@123", 10);
    const demoUser = await User.create({
      name: "Vishal Gowda",
      email: "demo@nexusmart.com",
      passwordHash: demoPassword,
      role: "user",
      addresses: [
        {
          fullName: "Vishal Gowda",
          phone: "+91 98450 12345",
          street: "4th Cross, Malleshwaram",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560003",
          isDefault: true
        }
      ]
    });

    console.log("Created users: admin@nexusmart.com & demo@nexusmart.com");

    // Insert Products
    const productsToInsert = rawProducts.map(([legacyId, name, category, price, unit, emoji, description, photoId]) => ({
      legacyId,
      name,
      category,
      price,
      originalPrice: Math.round(price * 1.2),
      unit,
      emoji,
      description,
      tag: {
        Vegetables: "Farm Fresh",
        Dairy: "Pure & Fresh",
        Beverages: "Refresh & Sip",
        Snacks: "Snack Time",
        Bakery: "Freshly Baked",
        "Frozen Foods": "Ready to Cook",
        "Pet Supplies": "Pet Favourite",
        Stationery: "Creative Essentials"
      }[category] || "Everyday favourite",
      image: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=85`,
      stock: Math.floor(Math.random() * 40) + 20,
      rating: parseFloat((4.2 + Math.random() * 0.7).toFixed(1)),
      numReviews: Math.floor(Math.random() * 25) + 5
    }));

    const insertedProducts = await Product.insertMany(productsToInsert);
    console.log(`Seeded ${insertedProducts.length} products.`);

    // Insert Coupons
    await Coupon.create([
      {
        code: "WELCOME20",
        description: "20% off up to ₹200 for your order",
        discountPercent: 20,
        minOrder: 250,
        maxDiscount: 200,
        isActive: true
      },
      {
        code: "FRESH50",
        description: "Flat ₹50 off on fresh vegetables and groceries",
        discountAmount: 50,
        minOrder: 300,
        maxDiscount: 50,
        isActive: true
      },
      {
        code: "SAVENEXUS",
        description: "15% discount on all household essentials",
        discountPercent: 15,
        minOrder: 400,
        maxDiscount: 250,
        isActive: true
      }
    ]);
    console.log("Seeded active coupons (WELCOME20, FRESH50, SAVENEXUS).");

    // Sample Reviews
    const topProducts = insertedProducts.slice(0, 5);
    for (const p of topProducts) {
      await Review.create({
        product: p._id,
        user: demoUser._id,
        userName: demoUser.name,
        rating: 5,
        comment: `Exceptional quality and freshness! Fast delivery too. Highly recommend this ${p.name}.`,
        verifiedPurchase: true
      });
    }

    // Demo Initial Order for Vishal to test tracking
    const orderItems = [
      {
        product: insertedProducts[0]._id,
        name: insertedProducts[0].name,
        price: insertedProducts[0].price,
        quantity: 2,
        unit: insertedProducts[0].unit,
        image: insertedProducts[0].image
      },
      {
        product: insertedProducts[24]._id, // rice
        name: insertedProducts[24].name,
        price: insertedProducts[24].price,
        quantity: 1,
        unit: insertedProducts[24].unit,
        image: insertedProducts[24].image
      }
    ];

    const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const estDelivery = new Date();
    estDelivery.setDate(estDelivery.getDate() + 1);

    await Order.create({
      user: demoUser._id,
      items: orderItems,
      shippingAddress: demoUser.addresses[0],
      paymentMethod: "UPI",
      paymentStatus: "Paid",
      itemsPrice: subtotal,
      shippingPrice: 0,
      discountAmount: 20,
      couponApplied: "WELCOME20",
      totalPrice: subtotal - 20,
      orderStatus: "Processing",
      statusTimeline: [
        {
          status: "Placed",
          timestamp: new Date(Date.now() - 3600000 * 3),
          note: "Order confirmed via UPI payment."
        },
        {
          status: "Processing",
          timestamp: new Date(Date.now() - 3600000),
          note: "Items packed and dispatched to your local delivery hub."
        }
      ],
      estimatedDelivery: estDelivery
    });

    console.log("Seeded demo order with live status 'Processing'.");
    console.log("🎉 Seeding completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

module.exports = { rawProducts };

if (require.main === module) {
  seedDatabase();
}
