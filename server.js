require("dotenv").config();
const express=require("express"), mongoose=require("mongoose"), session=require("express-session"), MongoStore=require("connect-mongo"), bcrypt=require("bcryptjs"), path=require("path");
const app=express(), PORT=process.env.PORT||3000, URI=process.env.MONGODB_URI||"mongodb://127.0.0.1:27017/martpulse";
const User=mongoose.model("User",new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:60},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 passwordHash:{type:String,required:true}
},{timestamps:true}));
const categories=["All Products","Vegetables","Groceries","Daily Essentials","Clothing","Toys","Dairy"];
const products=[
["tomato","Fresh Tomatoes","Vegetables",35,"1 kg","🍅","Ripe tomatoes for curries, salads and everyday cooking."],
["potato","Potatoes","Vegetables",32,"1 kg","🥔","Everyday potatoes for fries, curries and snacks."],
["onion","Red Onions","Vegetables",40,"1 kg","🧅","A kitchen staple with a balanced savoury flavour."],
["carrot","Carrots","Vegetables",48,"500 g","🥕","Crunchy carrots for salads, soups and stir-fries."],
["cucumber","Cucumber","Vegetables",30,"500 g","🥒","Cool, crisp cucumber for salads and snacks."],
["spinach","Spinach / Palak","Vegetables",25,"1 bunch","🥬","Leafy greens for palak dishes, dal and smoothies."],
["cabbage","Cabbage","Vegetables",35,"1 piece","🥬","Versatile cabbage for stir-fries and salads."],
["cauliflower","Cauliflower","Vegetables",45,"1 piece","🥦","Fresh cauliflower for curries and roasting."],
["brinjal","Brinjal / Eggplant","Vegetables",38,"500 g","🍆","Tender brinjal for sambar, curries and bharta."],
["okra","Ladies Finger / Okra","Vegetables",42,"500 g","🌿","Tender okra for stir-fries and traditional dishes."],
["capsicum","Green Capsicum","Vegetables",55,"500 g","🫑","Crisp capsicum for noodles, pizza and curries."],
["beans","Green Beans","Vegetables",44,"500 g","🫛","Fresh beans for mixed vegetables and pulao."],
["peas","Green Peas","Vegetables",60,"500 g","🫛","Sweet peas for pulao, curries and snacks."],
["pumpkin","Pumpkin","Vegetables",30,"500 g","🎃","Sweet pumpkin for soups and curries."],
["bottlegourd","Bottle Gourd / Lauki","Vegetables",32,"1 piece","🥒","Mild bottle gourd for home-style meals."],
["bittergourd","Bitter Gourd","Vegetables",40,"500 g","🥒","Traditional bitter gourd for stir-fries."],
["radish","Radish / Mooli","Vegetables",28,"500 g","🥕","Radish for salads, parathas and sambar."],
["beetroot","Beetroot","Vegetables",38,"500 g","🟣","Earthy beetroot for salads and juices."],
["coriander","Coriander Leaves","Vegetables",12,"1 bunch","🌿","Fragrant coriander for curries and chutneys."],
["curryleaves","Curry Leaves","Vegetables",10,"1 bunch","🍃","Aromatic leaves for tempering and seasoning."],
["chilli","Green Chillies","Vegetables",18,"100 g","🌶️","Fresh chillies for everyday cooking."],
["ginger","Fresh Ginger","Vegetables",20,"200 g","🫚","Aromatic ginger for tea and cooking."],
["garlic","Garlic","Vegetables",35,"250 g","🧄","Flavourful garlic for curries and sauces."],
["lemon","Lemons","Vegetables",25,"4 pieces","🍋","Bright lemons for drinks and cooking."],
["rice","Everyday Rice","Groceries",75,"1 kg","🍚","A pantry staple for everyday meals."],
["atta","Whole Wheat Atta","Groceries",58,"1 kg","🌾","Wheat flour for rotis and parathas."],
["dal","Toor Dal","Groceries",95,"1 kg","🫘","Lentils for dal and sambar."],
["sugar","Sugar","Groceries",46,"1 kg","🧂","Everyday sugar for tea and baking."],
["salt","Iodised Salt","Groceries",22,"1 kg","🧂","A basic seasoning for daily cooking."],
["oil","Sunflower Oil","Groceries",145,"1 L","🫗","Cooking oil for frying and everyday meals."],
["tea","Classic Tea","Groceries",120,"250 g","🍵","A comforting tea blend for your daily cup."],
["coffee","Instant Coffee","Groceries",160,"100 g","☕","Quick coffee for busy mornings."],
["pasta","Pasta","Groceries",55,"500 g","🍝","Easy pasta for quick lunches and dinners."],
["oats","Rolled Oats","Groceries",110,"500 g","🥣","A versatile breakfast option."],
["soap","Bathing Soap Pack","Daily Essentials",95,"Pack of 4","🧼","Everyday bathing soap for your home."],
["shampoo","Daily Shampoo","Daily Essentials",125,"180 ml","🧴","A daily hair-care essential."],
["toothpaste","Toothpaste","Daily Essentials",65,"150 g","🪥","Freshness for your morning and evening routine."],
["detergent","Laundry Detergent","Daily Essentials",145,"1 kg","🫧","Laundry powder for everyday washing."],
["tissue","Tissue Roll Pack","Daily Essentials",80,"Pack of 6","🧻","Useful paper essentials for home."],
["dishwash","Dishwashing Liquid","Daily Essentials",99,"500 ml","🧽","Dishwashing liquid for everyday cookware."],
["toothbrush","Soft Toothbrush","Daily Essentials",35,"1 piece","🪥","A soft-bristle toothbrush for daily care."],
["tee","Classic Cotton T-shirt","Clothing",299,"1 piece","👕","An easy everyday cotton tee."],
["shirt","Casual Shirt","Clothing",599,"1 piece","👔","A versatile casual shirt for everyday wear."],
["jeans","Everyday Denim Jeans","Clothing",899,"1 piece","👖","Classic denim for everyday outfits."],
["hoodie","Comfort Hoodie","Clothing",799,"1 piece","🧥","A cosy hoodie for relaxed days."],
["socks","Cotton Socks","Clothing",129,"Pack of 3","🧦","Comfortable socks for everyday use."],
["cap","Everyday Cap","Clothing",199,"1 piece","🧢","A simple cap for sunny days."],
["blocks","Building Blocks Set","Toys",399,"1 set","🧱","Colourful blocks for creative play."],
["teddy","Soft Teddy Bear","Toys",349,"1 piece","🧸","A soft cuddly teddy bear gift."],
["car","Toy Racing Car","Toys",199,"1 piece","🏎️","A fun toy car for imaginative play."],
["puzzle","Learning Puzzle","Toys",279,"1 set","🧩","A puzzle to encourage problem-solving."],
["ball","Play Ball","Toys",149,"1 piece","⚽","A lightweight ball for outdoor games."],
["doll","Fashion Doll","Toys",299,"1 piece","🪆","A doll for imaginative storytelling."],
["milk","Fresh Milk","Dairy",30,"500 ml","🥛","Everyday milk for tea and breakfast."],
["curd","Plain Curd","Dairy",35,"400 g","🥣","Creamy curd for meals and snacks."],
["paneer","Fresh Paneer","Dairy",95,"200 g","🧀","Soft paneer for curries and wraps."],
["butter","Butter","Dairy",58,"100 g","🧈","Creamy butter for toast and cooking."],
["cheese","Cheese Slices","Dairy",125,"200 g","🧀","Cheese slices for sandwiches and burgers."],
["yogurt","Fruit Yogurt","Dairy",40,"100 g","🍨","A sweet chilled yogurt snack."],
["ghee","Pure Ghee","Dairy",175,"200 ml","🫙","A rich cooking staple for traditional meals."]
].map(([id,name,category,price,unit,emoji,description])=>({id,name,category,price,unit,emoji,description,tag:category==="Vegetables"?"Fresh pick":"Everyday favourite",image:(()=>{const byId={"tomato": "photo-1546094096-0df4bcaaa337", "potato": "photo-1518977676601-b53f82aba655", "onion": "photo-1587049352846-4a222e784d38", "carrot": "photo-1445282768818-728615cc910a", "cucumber": "photo-1604977042946-1eecc30f269e", "spinach": "photo-1576045057995-568f588f82fb", "cabbage": "photo-1594282486552-05b4d80fbb9f", "cauliflower": "photo-1568584711075-3d021a7c3ca3", "brinjal": "photo-1659261200824-9f3c3e3d2d5a", "okra": "photo-1597362925123-77861d3fbac7", "capsicum": "photo-1563565375-f3fdfdbefa83", "beans": "photo-1567375698348-5d9d5ae99de0", "peas": "photo-1587486913049-53fc88980cfc", "pumpkin": "photo-1506917728037-b6af01a7d403", "bottlegourd": "photo-1598170845058-32b9d6a5da37", "bittergourd": "photo-1597362925123-77861d3fbac7", "radish": "photo-1598170845058-32b9d6a5da38", "beetroot": "photo-1570197788417-0e82375c9371", "coriander": "photo-1615485290382-441e4d049cb5", "curryleaves": "photo-1615485290382-441e4d049cb6", "chilli": "photo-1588252303782-cb80119abd6d", "ginger": "photo-1615485290382-441e4d049cb7", "garlic": "photo-1615477550927-6ec8445f3f6d", "lemon": "photo-1590502593747-42a996133562", "rice": "photo-1586201375761-83865001e31c", "atta": "photo-1600626333393-9f5b6f6f8e89", "dal": "photo-1515543904379-3d757afe72e4", "sugar": "photo-1622483767028-3f66f32aef97", "salt": "photo-1608686207856-001b95cf60ca", "oil": "photo-1474979266404-7eaacbcd87c5", "tea": "photo-1544787219-7f47d3c2d3cb", "coffee": "photo-1559056199-641a0ac8b55e", "pasta": "photo-1551462147-ff29053bfc14", "oats": "photo-1517673132405-a56a62b18caf", "soap": "photo-1608571423902-eed4a5ad8108", "shampoo": "photo-1608248543803-ba4f8c70ae0b", "toothpaste": "photo-1609840114035-3c981b782dfe", "detergent": "photo-1585421514284-efb74c2b69ba", "tissue": "photo-1583947215259-38e31be8751f", "dishwash": "photo-1585421514284-efb74c2b69bb", "toothbrush": "photo-1609840114035-3c981b782dff", "tee": "photo-1521572163474-6864f9cf17ab", "shirt": "photo-1596755094514-f87e34085b2c", "jeans": "photo-1542272604-787c3835535d", "hoodie": "photo-1556821840-3a63f95609a7", "socks": "photo-1586350977771-b3b0abea8c1e", "cap": "photo-1588850561407-ed78c282e89b", "blocks": "photo-1599623560574-39d485900c95", "teddy": "photo-1559454403-b8fb88521f11", "car": "photo-1594787318286-3d835c1d207f", "puzzle": "photo-1606503153255-59d8b8b8219b", "ball": "photo-1612872087720-bb876e2e67d1", "doll": "photo-1559454403-b8fb88521f12", "milk": "photo-1563636619-e9143da7973b", "curd": "photo-1571212515416-fef01fc43637", "paneer": "photo-1634487359989-3e90c9432133", "butter": "photo-1589985270826-4b7bb135bc9d", "cheese": "photo-1486297678162-eb2a19b0a32d", "yogurt": "photo-1488477181946-6428a0291777", "ghee": "photo-1474979266404-7eaacbcd87c6"};return `https://images.unsplash.com/${byId[id]||byId.tomato}?auto=format&fit=crop&w=900&q=85`})()}));
app.set("view engine","ejs"); app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:false})); app.use(express.static(path.join(__dirname,"public")));
app.use(session({secret:process.env.SESSION_SECRET||"development-only-change-this-secret",resave:false,saveUninitialized:false,store:MongoStore.create({mongoUrl:URI}),cookie:{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",maxAge:14400000}}));
app.use((req,res,next)=>{res.locals.currentUserName=req.session.userName||null;res.locals.cartCount=(req.session.cart||[]).reduce((s,i)=>s+i.quantity,0);next()});
function auth(req,res,next){if(!req.session.userId)return res.redirect("/login");next()}
function safeReturn(s){return typeof s==="string"&&s.startsWith("/")&&!s.startsWith("//")?s:"/cart"}
app.get("/",(req,res)=>res.redirect(req.session.userId?"/shop":"/signup"));
app.get("/signup",(req,res)=>req.session.userId?res.redirect("/shop"):res.render("signup",{error:null,name:"",email:""}));
app.post("/signup",async(req,res)=>{let name=(req.body.name||"").trim(),email=(req.body.email||"").trim().toLowerCase(),password=req.body.password||"",confirm=req.body.confirmPassword||"";try{
if(!name||!email||!password||!confirm)return res.status(400).render("signup",{error:"Complete every field.",name,email});
if(name.length>60)return res.status(400).render("signup",{error:"Name must be 60 characters or fewer.",name,email});
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res.status(400).render("signup",{error:"Enter a valid email address.",name,email});
if(password.length<8)return res.status(400).render("signup",{error:"Password must be at least 8 characters.",name,email});
if(password!==confirm)return res.status(400).render("signup",{error:"Passwords do not match.",name,email});
if(await User.findOne({email}))return res.status(409).render("signup",{error:"This email already has an account. Please log in.",name,email});
const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12)});req.session.userId=user._id.toString();req.session.userName=user.name;req.session.cart=[];res.redirect("/shop")
}catch(e){console.error(e.message);res.status(500).render("signup",{error:"Could not create account. Check MongoDB is running.",name,email})}});
app.get("/login",(req,res)=>req.session.userId?res.redirect("/shop"):res.render("login",{error:null,email:""}));
app.post("/login",async(req,res)=>{let email=(req.body.email||"").trim().toLowerCase(),password=req.body.password||"";try{const u=await User.findOne({email});if(!u||!(await bcrypt.compare(password,u.passwordHash)))return res.status(401).render("login",{error:"Email or password is incorrect.",email});req.session.userId=u._id.toString();req.session.userName=u.name;req.session.cart=req.session.cart||[];res.redirect("/shop")}catch(e){console.error(e.message);res.status(500).render("login",{error:"Login failed. Try again.",email})}});
app.get("/shop",auth,(req,res)=>{let category=categories.includes(req.query.category)?req.query.category:"All Products",search=(req.query.search||"").trim().slice(0,80),list=products;if(category!=="All Products")list=list.filter(p=>p.category===category);if(search){const q=search.toLowerCase();list=list.filter(p=>(p.name+" "+p.category+" "+p.description).toLowerCase().includes(q))}res.render("shop",{products:list,categories,activeCategory:category,search,totalProducts:products.length})});
app.get("/product/:id",auth,(req,res)=>{const product=products.find(p=>p.id===req.params.id);if(!product)return res.status(404).render("not-found");res.render("product",{product})});
app.post("/cart/add/:id",auth,(req,res)=>{const p=products.find(x=>x.id===req.params.id);if(!p)return res.redirect("/shop");const q=Math.max(1,Math.min(20,parseInt(req.body.quantity,10)||1));req.session.cart=req.session.cart||[];const found=req.session.cart.find(x=>x.productId===p.id);if(found)found.quantity=Math.min(99,found.quantity+q);else req.session.cart.push({productId:p.id,quantity:q});req.session.save(()=>res.redirect(safeReturn(req.body.returnTo)))});
app.get("/cart",auth,(req,res)=>{const cart=(req.session.cart||[]).map(i=>{const p=products.find(x=>x.id===i.productId);return p?{...p,quantity:i.quantity,subtotal:p.price*i.quantity}:null}).filter(Boolean);res.render("cart",{cart,total:cart.reduce((s,i)=>s+i.subtotal,0)})});
app.post("/cart/update/:id",auth,(req,res)=>{const q=parseInt(req.body.quantity,10),item=(req.session.cart||[]).find(i=>i.productId===req.params.id);if(item){if(!Number.isFinite(q)||q<=0)req.session.cart=req.session.cart.filter(i=>i.productId!==req.params.id);else item.quantity=Math.min(99,q)}res.redirect("/cart")});
app.post("/cart/clear",auth,(req,res)=>{req.session.cart=[];res.redirect("/cart")});
app.get("/profile",auth,async(req,res)=>{try{const user=await User.findById(req.session.userId).select("name email createdAt");if(!user){req.session.destroy(()=>res.redirect("/login"));return}res.render("profile",{user})}catch(e){res.status(500).send("Could not load profile.")}});
app.post("/logout",(req,res)=>req.session.destroy(e=>{res.clearCookie("connect.sid");res.redirect("/login")}));
app.use((req,res)=>res.status(404).render("not-found"));
mongoose.connect(URI).then(()=>{console.log("MongoDB connected successfully.");console.log(`Loaded ${products.length} demo products.`);app.listen(PORT,()=>console.log(`MartPulse running at http://localhost:${PORT}`))}).catch(e=>{console.error("MongoDB connection failed:",e.message);process.exit(1)});