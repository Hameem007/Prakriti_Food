# Account v2 contract (backend implements exactly, frontend consumes)
Auth Bearer customer token. Statuses: pending|on_hold|processing|shipped|delivered|cancelled. Map legacy confirmed->processing.
Order obj (extend existing, keep old fields): id,order_number,status,total,subtotal,shipping,discount,fee,payment_method,shipping_zone,name,mobile,address,email,note,coupon,items[{variant_id,product_slug,title,weight,price,qty,line_total,image}],created_at,updated_at,tracking_events:[{status,label,label_bn,description,at}],reviewed:bool
GET /me/stats -> {total_orders,pending,on_hold,processing,shipped,delivered,cancelled,money_spent,active_orders:[Order recent active max5]}
GET /me/orders?status=all|...&search=&page=1 -> {items:[Order],total,counts:{all,pending,...}}  (BACKCOMPAT: if no query params still this shape; frontend updated)
GET /me/orders/{order_number} -> Order
POST /me/orders/{order_number}/reorder -> {items:[{variant_id,qty,title,weight,price,image,product_slug}],unavailable:[]}
POST /me/orders/{order_number}/report {subject,message} -> 201 ticket
POST /me/reviews {order_number,rating,title,body,product_slug?} -> 201 (delivered only, 400 else, upsert per order+product)
GET /me/reviews -> [{id,order_number,product_slug,title_product,image,rating,title,body,created_at}]
GET /me/coupons -> {available:[Coupon],claimed:[],used:[],expired:[]} Coupon:{id,code,description,type,value,min_subtotal,expires_at,status,claimed_at,used_at}
POST /me/coupons/{code}/claim -> Coupon
GET /me/coupons/auto -> {code|null} best claimed valid
Checkout: order creation marks claimed coupon used if user authed/coupon matches; frontend auto-applies /me/coupons/auto when logged in.
GET /me/addresses -> [{id,label,name,phone,address,district,upazila,is_default}]
POST /me/addresses; PATCH /me/addresses/{id}; DELETE /me/addresses/{id}; POST /me/addresses/{id}/default
GET /me/hakim -> consultations for user phone [{id,condition,name,phone,age,problem,preferred_time,status,created_at}]
GET /me/subscriptions -> [{id,order_number,interval_months,status,next_date,items,total}] ; PATCH /me/subscriptions/{id} {status:active|paused,next_date?}
PATCH /me {name,email,address} phone locked (ignore phone)
GET /me -> +created_at,member_since
Admin order status accepts new statuses. Tracking endpoint includes tracking_events.
Seed coupons: several available (WELCOME10, PRAKRITI100, HONEY50 etc with expiry future, one expired for demo? expired tab only if claimed? Include expired unclaimed in expired list). No demo customer in clean seed.
Dhaka time: backend ISO with +06:00 or frontend format Asia/Dhaka. Do both safely (store UTC, serialize ISO Z; frontend Intl Asia/Dhaka).
Routes frontend: /my-account (dashboard or login), /my-orders, /my-reorders, /my-coupons, /my-hakim-consultation, /my-reviews, /my-profile, /tracking
