"""Original blog, Hakim conditions and the settings catalogue."""

HAKIM = [  # slug, name, name_bn, description, image
 ("digestion","Digestion","হজমের সমস্যা","গ্যাস, বদহজম ও পেট ফাঁপা নিয়ে ঐতিহ্যবাহী ইউনানি দৃষ্টিভঙ্গি ও খাদ্যাভ্যাসের পরামর্শ।","hakim-herbal"),
 ("weakness","General Weakness","শারীরিক দুর্বলতা","ক্লান্তি ও দুর্বলতা অনুভব করলে ঘুম, খাবার ও দৈনন্দিন ছন্দ নিয়ে আলোচনা।","wellness"),
 ("joint-pain","Joint Discomfort","জয়েন্টের ব্যথা","জয়েন্টের অস্বস্তিতে জীবনযাপন, ওজন ও ঐতিহ্যবাহী মালিশের ভূমিকা।","herbs"),
 ("skin","Skin Care","ত্বকের যত্ন","শুষ্কতা ও ত্বকের সাধারণ সমস্যায় প্রাকৃতিক যত্নের অভ্যাস।","wellness"),
 ("sleep","Sleep & Stress","ঘুম ও মানসিক চাপ","ঘুমের ছন্দ ফেরানো ও সন্ধ্যার অভ্যাস গড়া নিয়ে পরামর্শ।","tea"),
 ("weight","Weight Management","ওজন নিয়ন্ত্রণ","টেকসই খাদ্যাভ্যাস ও হাঁটার ছন্দ দিয়ে ওজন সামলানো।","moringa"),
 ("seasonal","Seasonal Cold","মৌসুমি সর্দি-কাশি","ঋতু বদলের সময় গরম পানীয়, মধু ও বিশ্রামের ঐতিহ্যবাহী যত্ন।","honey-1"),
]

_BLOG_ROWS = [
 ("খাঁটি মধু চেনার সহজ উপায়","How to recognise real honey","Honey","/images/blog/blog-1.jpg",
  "জমে যাওয়া, গন্ধ আর স্বাদ — মধু নিয়ে প্রচলিত ধারণার কোনটা সত্যি, কোনটা নয়।"),
 ("সরিষার তেল কেন ঝাঁজালো হয়","Why mustard oil has a bite","Oil","/images/products/mustard-oil.jpg",
  "ঘানি ভাঙা তেলের ঝাঁজ কোথা থেকে আসে এবং রান্নায় তা কীভাবে কাজে লাগাবেন।"),
 ("খেজুরের গুড়ের মৌসুম","The short season of date gur","Gurr","/images/blog/blog-3.jpg",
  "শীতের কয়েক সপ্তাহেই কেন ভালো গুড় তৈরি হয়, গাছির কাজের গল্পসহ।"),
 ("চিয়া সিড খাওয়ার সঠিক নিয়ম","Using chia seeds well","Super Food","/images/products/chia.jpg",
  "ভিজিয়ে খাবেন না শুকনো? পরিমাণ ও সময় নিয়ে ব্যবহারিক নির্দেশনা।"),
 ("ঘি সংরক্ষণের পাঁচটি ভুল","Five mistakes when storing ghee","Ghee","/images/products/ghee-1.jpg",
  "ভেজা চামচ থেকে রোদের পাশে রাখা — ঘিয়ের গন্ধ নষ্ট হয় যেসব কারণে।"),
 ("মরিঙ্গা: সজনে পাতার নতুন জীবন","Moringa, an old leaf rediscovered","Super Food","/images/products/moringa.jpg",
  "উঠোনের সজনে গাছ কেন এখন সকালের গ্লাসে জায়গা পাচ্ছে।"),
 ("হাকিমি পরামর্শে কী হয়","What happens in a Hakim consultation","Hakim","/images/hero/hakim.jpg",
  "আমাদের বিনামূল্যে পরামর্শে কী কী জিজ্ঞেস করা হয়, আর কী হয় না।"),
 ("আম পাকানোর কার্বাইড-মুক্ত পদ্ধতি","Ripening mangoes without carbide","Mango","/images/banners/promo-2.jpg",
  "খড় আর সময় — ধীরে পাকা আমের স্বাদ কেন আলাদা।"),
 ("কালোজিরা রান্নাঘরে ও ঐতিহ্যে","Black seed in kitchen and tradition","Herbs","/images/products/black-seed.jpg",
  "পাঁচফোড়ন থেকে সকালের অভ্যাস — একটি ছোট বীজের লম্বা ইতিহাস।"),
 ("বাদাম তাজা রাখার উপায়","Keeping nuts fresh longer","Nuts","/images/products/nuts.jpg",
  "বাতাস, আলো আর তাপ — বাদামের তিন শত্রুকে দূরে রাখার কৌশল।"),
 ("লাল চাল বনাম সাদা চাল","Red rice versus white rice","Functional Food","/images/story/story-2.jpg",
  "স্বাদ, রান্নার সময় ও পুষ্টির দিক থেকে সৎ তুলনা।"),
 ("সন্ধ্যার চায়ের অভ্যাস","Building an evening tea ritual","Wellness","/images/products/tea.jpg",
  "দিন শেষের এক কাপ হারবাল চা কীভাবে ছন্দ ফেরাতে সাহায্য করে।"),
 ("খেজুর দিয়ে রোজার প্রস্তুতি","Dates beyond Ramadan","Dates","/images/products/dates-1.jpg",
  "মেদজুল, আজওয়া ও সুক্কারি — স্বাদ ও গঠনের পার্থক্য বুঝুন।"),
 ("হলুদ: রান্নার বাইরেও","Turmeric beyond the curry","Super Food","/images/story/story-4.jpg",
  "দুধ-হলুদ থেকে গরম পানীয় — ঐতিহ্যবাহী ব্যবহারের সীমা ও সম্ভাবনা।"),
 ("ছোট চাষির কাছ থেকে কেনার মানে","What buying from small farmers means","Stories","/images/blog/blog-4.jpg",
  "দাম, মৌসুম আর আস্থা — আমাদের সরবরাহ শৃঙ্খল যেভাবে কাজ করে।"),
]

def blog_posts():
    out = []
    for i, (bn, en, cat, img, excerpt) in enumerate(_BLOG_ROWS):
        body_bn = (f"{excerpt}\n\nপ্রথম কথা হলো, প্রাকৃতিক পণ্যের ক্ষেত্রে একটাই নিয়ম সবার জন্য খাটে না। "
                   "মৌসুম, এলাকা আর সংরক্ষণের ধরন অনুযায়ী একই জিনিসের রং, গন্ধ ও স্বাদ বদলাতে পারে। "
                   "তাই লেবেলের বড় দাবির চেয়ে ব্যাচের তারিখ, উৎস আর প্যাক করার পদ্ধতি দেখা বেশি কাজের।\n\n"
                   "বাড়িতে যেটা করতে পারেন: ঠান্ডা ও শুকনো জায়গায় রাখুন, ঢাকনা শক্ত করে বন্ধ রাখুন, "
                   "আর সবসময় শুকনো চামচ ব্যবহার করুন। অল্প করে কিনে তাজা খাওয়া, অনেক কিনে মাসের পর মাস "
                   "ফেলে রাখার চেয়ে ভালো।\n\n"
                   "সাধারণ প্রশ্ন: দাম বেশি কেন? কারণ ছোট ব্যাচে বাছাই, যাচাই আর সরাসরি চাষির কাছ থেকে "
                   "কেনার খরচ আছে। আমরা চেষ্টা করি সেই খরচটা যেন স্বাদে আর আস্থায় ফেরত পান।\n\n"
                   "মনে রাখবেন, খাবার ওষুধ নয়। শারীরিক সমস্যা থাকলে চিকিৎসকের পরামর্শই প্রথম।")
        body_en = ("There is no single rule that fits every natural product. Season, region and storage "
                   "all change the colour, aroma and taste of the same ingredient, so the batch date, the "
                   "source and the packing method tell you more than a big claim on a label.\n\n"
                   "At home: keep it cool and dry, close the lid tight, and always use a dry spoon. Buying "
                   "a little and eating it fresh beats buying a lot and leaving it for months.\n\n"
                   "Why does it cost more? Small-batch sorting, checking and buying directly from farmers "
                   "all carry a cost, and we try to return that cost to you in taste and trust.\n\n"
                   "Food is not medicine. If you have a health problem, a doctor's advice comes first.")
        out.append(dict(title_bn=bn, title=en, category=cat, image=img if img.startswith("/") else f"/images/blog/{img}.jpg",
                        excerpt=excerpt, body_bn=body_bn, body_en=body_en,
                        author="Prakriti Team", read_minutes=3 + i % 5))
    return out

# (key, group, label, default, is_secret)
SETTINGS = [
 ("store.name","store","Store name","Prakriti",0),
 ("store.name_bn","store","Store name (Bengali)","প্রকৃতি",0),
 ("store.tagline","store","Tagline","NATURE, AS IT WAS MEANT TO BE",0),
 ("store.phone","store","Phone","+880 1700-000000",0),
 ("store.whatsapp","store","WhatsApp number","8801700000000",0),
 ("store.email","store","Email","hello@prakriti.demo",0),
 ("store.address","store","Address","Dhaka, Bangladesh",0),
 ("store.hours","store","Opening hours","9 AM - 9 PM, every day",0),
 ("store.currency","store","Currency symbol","৳",0),
 ("store.default_variant","store","Default variant (largest|smallest)","largest",0),
 ("store.per_page","store","Products per page","25",0),
 ("store.return_days","store","Easy return days","7",0),
 ("shipping.inside_dhaka_city","shipping","Inside Dhaka City (৳)","50",0),
 ("shipping.outside_dhaka_city","shipping","Outside Dhaka City (৳)","80",0),
 ("shipping.outside_district","shipping","Outside District (৳)","100",0),
 ("shipping.inside_dhaka_city_bn","shipping","Inside Dhaka City label (BN)","ঢাকা সিটির ভিতরে",0),
 ("shipping.outside_dhaka_city_bn","shipping","Outside Dhaka City label (BN)","ঢাকা সিটির বাইরে",0),
 ("shipping.outside_district_bn","shipping","Outside District label (BN)","ঢাকা জেলার বাইরে",0),
 ("shipping.note","shipping","Delivery note","24-48 hours in Dhaka",0),
 ("otp.provider","otp","OTP/SMS provider (demo|twilio|bulksmsbd|ssl_wireless)","demo",0),
 ("otp.api_key","otp","SMS API key","",1),
 ("otp.api_secret","otp","SMS API secret","",1),
 ("otp.sender_id","otp","SMS sender ID","PRAKRITI",0),
 ("otp.template","otp","SMS template ({code} = code)","Your Prakriti code is {code}. Valid for 5 minutes.",0),
 ("otp.length","otp","OTP length","4",0),
 ("otp.expiry_minutes","otp","OTP expiry (minutes)","5",0),
 ("otp.country_code","otp","Country code","+88",0),
 ("payment.cod_enabled","cod","Cash on delivery enabled","true",0),
 ("payment.cod_fee_percent","cod","COD fee %","0",0),
 ("payment.cod_note","cod","COD note","Pay when your parcel arrives",0),
 ("payment.bkash_enabled","bkash","bKash enabled","true",0),
 ("payment.bkash_mode","bkash","bKash mode (manual|api)","manual",0),
 ("payment.bkash_number","bkash","bKash manual number","01700-000000",0),
 ("payment.bkash_account_type","bkash","bKash account type","Personal",0),
 ("payment.bkash_fee_percent","bkash","bKash fee % (ceil)","1.5",0),
 ("payment.bkash_app_key","bkash","bKash API app key","",1),
 ("payment.bkash_app_secret","bkash","bKash API app secret","",1),
 ("payment.bkash_username","bkash","bKash API username","",1),
 ("payment.bkash_password","bkash","bKash API password","",1),
 ("payment.bkash_base_url","bkash","bKash API base URL","https://tokenized.pay.bka.sh/v1.2.0-beta",0),
 ("payment.online_enabled","online","Online banking enabled","true",0),
 ("payment.online_provider","online","Online provider (sslcommerz|stripe)","sslcommerz",0),
 ("payment.online_fee_percent","online","Online fee % (ceil)","2.5",0),
 ("payment.sslcommerz_store_id","online","SSLCommerz store ID","",1),
 ("payment.sslcommerz_store_password","online","SSLCommerz store password","",1),
 ("payment.sslcommerz_sandbox","online","SSLCommerz sandbox","true",0),
 ("payment.stripe_publishable_key","online","Stripe publishable key","",0),
 ("payment.stripe_secret_key","online","Stripe secret key","",1),
 ("smtp.host","smtp","SMTP host","",0),
 ("smtp.port","smtp","SMTP port","587",0),
 ("smtp.username","smtp","SMTP username","",0),
 ("smtp.password","smtp","SMTP password","",1),
 ("smtp.from_email","smtp","From email","hello@prakriti.demo",0),
 ("smtp.from_name","smtp","From name","Prakriti",0),
 ("social.facebook","social","Facebook URL","https://facebook.com/",0),
 ("social.messenger","social","Messenger URL","https://m.me/",0),
 ("social.whatsapp_url","social","WhatsApp URL","https://wa.me/8801700000000",0),
 ("social.youtube","social","YouTube URL","",0),
 ("social.instagram","social","Instagram URL","",0),
 ("chat.enabled","social","Floating chat speed-dial enabled","true",0),
 ("chat.tooltip_bn","social","Chat tooltip (BN)","সাহায্য লাগবে? কথা বলুন",0),
 ("hakim.enabled","hakim","Hakim consultation enabled","true",0),
 ("hakim.name","hakim","Hakim name","Hakim Sahib",0),
 ("hakim.title_bn","hakim","Hakim heading (BN)","বিনামূল্যে হাকিমি পরামর্শ",0),
 ("hakim.hours","hakim","Consultation hours","10 AM - 6 PM",0),
 ("hakim.phone","hakim","Consultation phone","+880 1700-000000",0),
 ("hakim.disclaimer","hakim","Disclaimer","Traditional wellness advice, not a substitute for medical care.",0),
 ("subscription.enabled","subscription","Auto re-order enabled","true",0),
 ("subscription.months","subscription","Auto re-order months (comma list)","1,2,3",0),
 ("subscription.note_bn","subscription","Auto re-order note (BN)","নির্বাচিত সময় পরপর আমরা ফোন করে নিশ্চিত হয়ে আবার পাঠাব।",0),
 ("subscription.remind_days_before","subscription","Remind days before next order","3",0),
]

# Public allow-list: ONLY these keys ever leave /settings/public (no secrets, no keys).
PUBLIC_KEYS = [k for k, g, l, d, s in SETTINGS if not s and not k.startswith(("smtp.", "otp.api"))
               and k not in ("otp.template", "otp.sender_id", "payment.bkash_base_url",
                             "payment.sslcommerz_sandbox", "smtp.host")]
