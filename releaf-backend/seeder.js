import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Product from './models/Product.js'
import connectDB from './config/db.js'

dotenv.config()

const products = [
  // ── Personal Care (8) ──
  { name:"Bamboo Facial Tissue",       description:"Ultra-soft bamboo tissues, 3-ply, FSC certified. Gentle on skin, gentle on forests.",          price:120,  image:"/images/bamboo-facial-tissue.png",    categories:["Personal Care"], rating:4.2, stock:200 },
  { name:"Bamboo Toothbrush",          description:"BPA-free bristles on a biodegradable bamboo handle. Dentist recommended.",                      price:80,   image:"/images/bamboo-toothbrush.png",       categories:["Personal Care"], rating:4.8, stock:300 },
  { name:"Natural Skincare Kit",       description:"Organic face wash, serum & moisturiser bundle — free from parabens, sulfates & microplastics.", price:999,  image:"/images/natural-skincare.png",        categories:["Personal Care"], rating:4.9, stock:60  },
  { name:"Organic Soap Bar",           description:"Cold-pressed artisan soap with lavender & tea tree oil. No synthetic fragrance.",               price:190,  image:"/images/organic-soap.png",            categories:["Personal Care"], rating:4.5, stock:250 },
  { name:"Neem Wood Comb",             description:"Handcrafted neem wood comb — anti-static, reduces hair fall, 100% natural.",                    price:149,  image:"/images/bamboo-facial-tissue.png",    categories:["Personal Care"], rating:4.3, stock:180 },
  { name:"Herbal Hair Oil",            description:"Cold-pressed blend of coconut, amla & brahmi oils. No mineral oil, no silicones.",              price:299,  image:"/images/natural-skincare.png",        categories:["Personal Care"], rating:4.6, stock:120 },
  { name:"Charcoal Face Mask",         description:"Activated bamboo charcoal deep-cleanse mask — draws out impurities naturally.",                 price:249,  image:"/images/organic-soap.png",            categories:["Personal Care"], rating:4.4, stock:100 },
  { name:"Organic Lip Balm Set",       description:"Pack of 3 — beeswax, shea & coconut variants. Plastic-free cardboard tubes.",                  price:180,  image:"/images/bamboo-facial-tissue.png",    categories:["Personal Care"], rating:4.7, stock:200 },

  // ── Home & Kitchen (10) ──
  { name:"Coconut Shell Bowl Set",     description:"Set of 4 handcrafted coconut shell bowls with natural lacquer finish — no two identical.",      price:599,  image:"/images/coconut-shell-bowl.png",      categories:["Home & Kitchen"], rating:4.4, stock:80  },
  { name:"Compostable Plates (12 pk)", description:"Sugarcane-fibre plates that decompose in 60 days. Perfect for parties & picnics.",              price:280,  image:"/images/compostable-plates.png",      categories:["Home & Kitchen"], rating:4.0, stock:150 },
  { name:"Eco Lunchbox",              description:"Stainless steel 3-tier tiffin — zero BPA, leakproof, dishwasher safe.",                         price:650,  image:"/images/eco-lunchbox.png",            categories:["Home & Kitchen"], rating:4.6, stock:100 },
  { name:"Glass Storage Jars (Set 3)", description:"Airtight borosilicate jars with bamboo lids — store grains, pulses & spices beautifully.",     price:480,  image:"/images/glass-storage-jar.png",       categories:["Home & Kitchen"], rating:4.5, stock:90  },
  { name:"Wooden Cutlery Set",        description:"FSC-certified birch cutlery for camping & home — reusable, biodegradable, beautiful.",           price:400,  image:"/images/wooden-cutlery.png",          categories:["Home & Kitchen"], rating:4.3, stock:120 },
  { name:"Fridge Mesh Bags (6 pk)",   description:"GOTS-certified organic cotton mesh bags to keep produce fresh longer.",                          price:160,  image:"/images/fridge-drawstring-bags.png",  categories:["Home & Kitchen"], rating:4.1, stock:200 },
  { name:"Eco Cleaning Bundle",       description:"Plant-based surface spray, dish wash & floor cleaner — non-toxic, biodegradable, refillable.",  price:750,  image:"/images/eco-cleaning-products.png",   categories:["Home & Kitchen"], rating:4.5, stock:80  },
  { name:"Plant-Based Detergent",     description:"Enzyme-powered plant laundry powder, septic-safe, fragrance-free option available.",            price:450,  image:"/images/plant-based-detergent.png",   categories:["Home & Kitchen"], rating:4.2, stock:100 },
  { name:"Beeswax Wrap Set",          description:"Reusable beeswax food wraps in 3 sizes — replaces 100s of metres of cling film a year.",       price:399,  image:"/images/glass-storage-jar.png",       categories:["Home & Kitchen"], rating:4.7, stock:150 },
  { name:"Bamboo Dish Brush",         description:"Natural bamboo handle with plant-fibre bristles — compostable after use.",                      price:99,   image:"/images/wooden-cutlery.png",          categories:["Home & Kitchen"], rating:4.4, stock:250 },

  // ── Clothing (6) ──
  { name:"Organic Cotton T-Shirt",    description:"GOTS certified, 180gsm soft organic cotton. Ethically made in India. 12 colours.",              price:750,  image:"/images/organic-cotton-tshirt.png",   categories:["Clothing"], rating:4.8, stock:150 },
  { name:"Hemp Linen Shorts",         description:"Breathable hemp-linen blend shorts — cool, durable, gets softer with every wash.",              price:1200, image:"/images/sustainable-footwear.png",    categories:["Clothing"], rating:4.5, stock:80  },
  { name:"Recycled Fleece Hoodie",    description:"Made from 20 recycled plastic bottles. Warm, soft, colour-stable.",                             price:1800, image:"/images/eco-backpack.png",            categories:["Clothing"], rating:4.6, stock:60  },
  { name:"Organic Cotton Socks 3-pk", description:"Breathable, anti-odour organic cotton socks with no synthetic dyes.",                           price:349,  image:"/images/organic-cotton-tshirt.png",   categories:["Clothing"], rating:4.3, stock:200 },
  { name:"Bamboo Yoga Pants",         description:"4-way stretch bamboo fabric — buttery soft, moisture-wicking, eco-certified.",                  price:1400, image:"/images/eco-yoga-mat.png",            categories:["Clothing"], rating:4.7, stock:75  },
  { name:"Sustainable Footwear",      description:"Handcrafted cork insoles with recycled rubber soles — vegan, zero-waste production.",            price:2200, image:"/images/sustainable-footwear.png",    categories:["Clothing"], rating:4.9, stock:40  },

  // ── Stationery (6) ──
  { name:"Biodegradable Pen Set",     description:"Pack of 5 plant-based biodegradable pens — decompose in 3 years, write for 1.5 km each.",     price:250,  image:"/images/biodegradable-pen.png",       categories:["Stationery"], rating:4.0, stock:300 },
  { name:"Recycled Notebook A5",      description:"100% recycled paper notebook, FSC certified, 200 pages, lay-flat binding.",                     price:180,  image:"/images/recycled-notebook.png",       categories:["Stationery"], rating:4.4, stock:250 },
  { name:"Seed Paper Greeting Cards", description:"Plantable cards embedded with wildflower seeds — gift that grows! Pack of 6.",                  price:299,  image:"/images/recycled-notebook.png",       categories:["Stationery"], rating:4.8, stock:120 },
  { name:"Bamboo Pen Holder",         description:"Elegant bamboo desk organiser — holds pens, scissors, rulers & more.",                          price:350,  image:"/images/biodegradable-pen.png",       categories:["Stationery"], rating:4.2, stock:100 },
  { name:"Cork Board Set",            description:"Natural cork pin board with bamboo frame & recycled push pins — chemical free.",                price:599,  image:"/images/recycled-notebook.png",       categories:["Stationery"], rating:4.3, stock:60  },
  { name:"Eco Sticky Notes",          description:"Sticky notes made from sugarcane paper — same stickiness, zero trees cut.",                     price:99,   image:"/images/biodegradable-pen.png",       categories:["Stationery"], rating:4.1, stock:400 },

  // ── Food & Drink (6) ──
  { name:"Reusable Coffee Cup",       description:"Double-wall bamboo fibre cup with silicone lid — keeps coffee hot 4 hrs, 350ml.",              price:520,  image:"/images/reusable-coffee-cup.png",     categories:["Food & Drink"], rating:4.5, stock:100 },
  { name:"Reusable Water Bottle",     description:"18/8 stainless steel insulated bottle — 24hr cold, 12hr hot, leakproof flip lid.",             price:899,  image:"/images/reusable-water-bottle.png",   categories:["Food & Drink"], rating:4.9, stock:120 },
  { name:"Metal Straws Set",          description:"6 reusable stainless steel straws with 2 cleaning brushes & cotton pouch. Never buy plastic.",  price:280,  image:"/images/metal-straws.png",            categories:["Food & Drink"], rating:4.6, stock:300 },
  { name:"Organic Herbal Tea Kit",    description:"Box of 5 organic herbal teas — tulsi, chamomile, green, ginger, hibiscus. No strings, no tags.", price:399, image:"/images/reusable-coffee-cup.png",    categories:["Food & Drink"], rating:4.7, stock:150 },
  { name:"Beeswax Food Pouches",      description:"3-piece beeswax-lined fabric pouches — sandwich, snack & large sizes. Reusable & washable.",    price:350,  image:"/images/reusable-water-bottle.png",   categories:["Food & Drink"], rating:4.4, stock:80  },
  { name:"Reusable Produce Bags 8pk", description:"Ultra-lightweight GOTS cotton mesh bags weighed before use at checkout. See-through for easy scanning.",price:220,image:"/images/fridge-drawstring-bags.png",categories:["Food & Drink"], rating:4.3, stock:200 },

  // ── Garden (7) ──
  { name:"Indoor Air-Purifying Plants", description:"Curated set of 3 — Peace Lily, Snake Plant & Pothos in terracotta pots. Improves air quality.", price:799, image:"/images/indoor-plants.png",         categories:["Garden"], rating:4.8, stock:50  },
  { name:"Solar Garden Lights 4pk",    description:"Waterproof solar LED path lights — auto on/off at dusk. No wiring, no electricity bills.",     price:1200, image:"/images/solar-lights.png",            categories:["Garden"], rating:4.5, stock:60  },
  { name:"Jute Planter Mat",           description:"Handwoven natural jute mat for indoor plants — protects floors, biodegradable.",               price:250,  image:"/images/jute-rug.png",                categories:["Garden"], rating:4.2, stock:120 },
  { name:"Organic Compost Kit",        description:"Complete home composting starter — bin, bokashi mix & guide. Turn kitchen waste to plant gold.", price:1499, image:"/images/indoor-plants.png",          categories:["Garden"], rating:4.6, stock:40  },
  { name:"Seed Starter Kit",           description:"Peat-free coir pellets, 30 organic seeds (herbs & veggies) & bamboo labels. Grow your own!",   price:399,  image:"/images/solar-lights.png",            categories:["Garden"], rating:4.7, stock:80  },
  { name:"Terracotta Wind Chimes",     description:"Handpainted terracotta wind chimes — each piece is unique. Natural, biodegradable.",            price:350,  image:"/images/handmade-candles.png",        categories:["Garden"], rating:4.4, stock:70  },
  { name:"Bamboo Garden Stakes 20pk",  description:"Sturdy FSC bamboo plant stakes — better than plastic, lasts 3+ seasons.",                       price:149,  image:"/images/wooden-cutlery.png",          categories:["Garden"], rating:4.1, stock:250 },

  // ── Accessories (7) ──
  { name:"Eco Backpack",              description:"Made from 30 recycled bottles — 28L, padded laptop sleeve, water-resistant coating.",            price:2800, image:"/images/eco-backpack.png",            categories:["Accessories"], rating:4.8, stock:40  },
  { name:"Hemp Tote Bag",             description:"Undyed natural hemp canvas tote — stronger than cotton, holds 15kg, washes beautifully.",       price:380,  image:"/images/hemp-tote-bag.png",           categories:["Accessories"], rating:4.5, stock:150 },
  { name:"Eco Shopping Bag 3pk",      description:"Set of 3 compact recycled cotton fold-up bags — machine washable, fits in any pocket.",         price:199,  image:"/images/eco-shopping-bag.png",        categories:["Accessories"], rating:4.6, stock:300 },
  { name:"Upcycled Denim Crossbody",  description:"Handcrafted from reclaimed denim jeans — unique, durable, adjustable strap, interior zip.",    price:1400, image:"/images/upcycled-denim.png",          categories:["Accessories"], rating:4.4, stock:50  },
  { name:"Eco Yoga Mat",              description:"5mm natural rubber mat with tree-print design — non-slip, sweat-resistant, no PVC ever.",       price:1299, image:"/images/eco-yoga-mat.png",            categories:["Accessories"], rating:4.9, stock:60  },
  { name:"Recycled Rubber Phone Case",description:"100% recycled rubber case — shockproof, raised edges, fits iPhone & Samsung. Plant a tree with each purchase.", price:499, image:"/images/biodegradable-phone-case.png", categories:["Accessories"], rating:4.3, stock:100 },
  { name:"Handmade Soy Candles Set",  description:"Set of 4 soy wax candles with cotton wicks — vanilla, sandalwood, rose & citrus. 40hr burn each.", price:699, image:"/images/handmade-candles.png",       categories:["Accessories"], rating:4.7, stock:80  },
]

const seed = async () => {
  await connectDB()
  await Product.deleteMany()
  await Product.insertMany(products)
  console.log(`✅ ${products.length} products seeded!`)
  process.exit()
}

seed()
