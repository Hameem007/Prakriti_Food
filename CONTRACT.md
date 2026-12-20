# Prakriti API Contract (ports frontend 3002 / backend 8002)
Base: http://localhost:8002/api  (NEXT_PUBLIC_API_URL). Auth: Bearer JWT.
Brand: Prakriti (প্রকৃতি), tagline own: "NATURE, AS IT WAS MEANT TO BE". Original copy/photos.

Product: {id,slug,title,title_bn,title_en,category:{id,slug,name,name_bn},categories:[slug],image,images:[],short_bn,short_en,description_bn,description_en,benefits:[],is_combo,is_new,is_popular,is_best_selling,in_stock,price,compare_at,variants:[{id,weight,weight_bn,price,compare_at,stock,sku,is_default,sort_order}],created_at}
price/compare_at = default variant (largest by default, settings default_variant=largest). Titles Bengali-first: "বাংলা | English".
Category: {id,slug,name,name_bn,count,sort_order}
15 cats: honey wellness combo dates functional-food ghee gurr hakim herbs mango nuts oil others popular super-food (popular may be flag+cat)

GET /health -> {ok,products}
GET /categories -> [Category]
GET /home -> {best_selling,super_food,honey,wellness,new_arrivals,all_products,categories} (product arrays)
GET /products?category=&search=&sort=recommended|price_asc|price_desc|newest|name_asc|name_desc&weights=500g,1kg&min_price=&max_price=&availability=in|out&page=1&per_page=25
  -> {items,total,page,per_page,pages,weights:[{weight,weight_bn,count}],price_min,price_max}
  Weight filter: items price/compare_at/in_stock reflect matched variant, plus matched_variant.
GET /products/{slug} -> Product & {related:[],fbt:[],recently:[]}
GET /search/suggest?q= -> {items:[Product-lite]} ALL matches
POST /checkout/quote {items:[{variant_id,qty}],shipping_zone:null|inside_dhaka_city|outside_dhaka_city|outside_district,payment_method:null|cod|bkash|online,coupon}
  -> {items:[{variant_id,product_slug,title,weight,price,qty,line_total,image}],subtotal,shipping,discount,fee,fee_percent,total,shipping_zone,payment_method}
  Shipping 50/80/100 settings. Fees: bkash ceil((subtotal-discount+shipping)*1.5%), online ceil(2.5%), cod 0. Example subtotal+ship 2050 => bkash31 online52 (ceil 30.75/51.25). No shipping => shipping0 fee0.
POST /orders {name,mobile,address,email,note,shipping_zone,payment_method,coupon,bkash_trxid,auto_reorder_months:null|1|2|3,items:[{variant_id,qty}]} -> 201 order {id,order_number,status,total,subtotal,shipping,discount,fee,payment_method,shipping_zone,items,subscription,created_at}
  Validates shipping+payment required, stock decrement, coupon, subscription row if reorder.
GET /orders/track?order_number=&phone= -> order (phone must match if given)
POST /auth/otp/request {phone} -> {ok,expires_in,demo_code?} 4-digit, 5min, demo only if DEBUG
POST /auth/otp/verify {phone,code} -> {token,user:{id,phone,name,email,address}}
GET /me ; PATCH /me {name,email,address}; GET /me/orders; GET /me/subscriptions; PATCH /me/subscriptions/{id} {status}
GET /blog?search=&category=&page= -> {items:[{id,slug,title,title_bn,excerpt,image,category,author,created_at,read_minutes}],total,pages}
GET /blog/{slug} -> post & {body_bn,body_en,related}
GET /hakim/conditions -> [{id,slug,name,name_bn,description,image}]
GET /hakim/conditions/{slug}
POST /hakim/consultations {name,phone,age,condition,problem,preferred_time} -> 201
POST /leads {type:complaint|return|contact|newsletter,name,phone,email,subject,message,order_number} -> 201
GET /settings/public -> flat safe dict (store, shipping tiers, fees, payment enabled/manual number, social, hakim, subscription)
Admin: POST /admin/login {email,password}->{token,user}; GET /admin/stats; GET /admin/settings->{settings:[{key,group,label,value,is_secret}]} secrets masked "••••"; PATCH /admin/settings {values:{key:value}} ignore masked;
 GET/POST /admin/products; PATCH/DELETE /admin/products/{id}; GET /admin/orders; PATCH /admin/orders/{id}{status}; GET /admin/customers; GET /admin/subscriptions; GET /admin/consultations; GET/POST /admin/blog; PATCH/DELETE /admin/blog/{id}; GET/POST /admin/coupons; PATCH/DELETE /admin/coupons/{id}; GET /admin/leads; GET /admin/categories
Coupons seeded: WELCOME10 (10%), PRAKRITI100 (100 off min?)
Demo admin admin@prakriti.demo / Admin1234! (README only)

Images (frontend/public): /images/hero/hero-1..5.jpg, /images/hero/hakim.jpg, /images/banners/promo-1..3.jpg, /images/products/{honey-1,honey-2,ghee-1,ghee-2,mustard-oil,oil-2,gur-1,gur-2,dates-1,dates-2,nuts,seeds,chia,moringa,tea,turmeric,chilli,cumin,garam-masala,spices-2,combo,gift-box,rice,grain,butter,dry-fish,pickle-1,pickle-2,saffron,herbs,mango,mango-dried,hakim-herbal,wellness,black-seed,ashwagandha,protein,shilajit}.jpg, /images/story/story-1..5.jpg, /images/store/flagship.jpg, /images/blog/blog-1..4.jpg
