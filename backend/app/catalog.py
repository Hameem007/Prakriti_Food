"""Original Prakriti catalog: 112 products, Bengali-first titles, TRUE weight variants.
Tuple: (title_bn, title_en, price_of_largest_variant_taka, image_name, variant_profile)
"""
import re

CATEGORIES = [  # (slug, name, name_bn) — nav order, 15
    ("honey", "Honey", "মধু"), ("wellness", "Wellness", "ওয়েলনেস"),
    ("combo", "Combo", "কম্বো"), ("dates", "Dates", "খেজুর"),
    ("functional-food", "Functional Food", "ফাংশনাল ফুড"), ("ghee", "Ghee", "ঘি"),
    ("gurr", "Gurr", "গুড়"), ("hakim", "Hakim", "হাকিমি"),
    ("herbs", "Herbs", "ভেষজ"), ("mango", "Mango", "আম"),
    ("nuts", "Nuts", "বাদাম"), ("oil", "Oil", "তেল"),
    ("others", "Others", "অন্যান্য"), ("popular", "Popular", "জনপ্রিয়"),
    ("super-food", "Super Food", "সুপার ফুড"),
]

# profile -> [(weight, price_ratio_vs_largest)]  largest LAST (default)
PROFILES = {
    "std": [("250g", .30), ("500g", .56), ("1kg", 1.0)],
    "liquid": [("250ml", .32), ("500ml", .58), ("1L", 1.0)],
    "small": [("100g", .28), ("250g", .60), ("500g", 1.0)],
    "tiny": [("50g", .34), ("100g", .62), ("200g", 1.0)],
    "jar": [("250g", .58), ("500g", 1.0)],
    "tea": [("100g", .58), ("200g", 1.0)],
    "capsule": [("30 pcs", .58), ("60 pcs", 1.0)],
    "oil_small": [("100ml", .30), ("250ml", .62), ("500ml", 1.0)],
    "rice": [("1kg", .26), ("2kg", .48), ("5kg", 1.0)],
    "mango": [("5kg", .30), ("10kg", .56), ("20kg", 1.0)],
    "dates_big": [("500g", .22), ("1kg", .40), ("3kg", 1.0)],
    "saffron": [("1g", .26), ("2g", .48), ("5g", 1.0)],
    "shilajit": [("20g", .52), ("50g", 1.0)],
    "leaf": [("25g", .111), ("100g", .50), ("250g", 1.0)],
    "pack": [("1 pack", 1.0)],
    "single500": [("500g", 1.0)],
    "single1kg": [("1kg", 1.0)],
}

_BN = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")
def weight_bn(w: str) -> str:
    for suf, bn in ((" pack", " প্যাক"), (" pcs", " পিস"), ("kg", " কেজি"),
                    ("ml", " মিলি"), ("L", " লিটার"), ("g", " গ্রাম")):
        if w.endswith(suf):
            return w[: -len(suf)].translate(_BN) + bn
    return w.translate(_BN)

def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

CATALOG = {
"honey": [
 ("সুন্দরবন খলিশা মধু","Sundarban Khalisha Honey",1450,"honey-1","std"),
 ("লিচু ফুলের মধু","Litchi Blossom Honey",950,"honey-2","std"),
 ("সরিষা ফুলের মধু","Mustard Blossom Honey",750,"honey-1","std"),
 ("ধনিয়া ফুলের মধু","Coriander Blossom Honey",850,"honey-2","std"),
 ("কালোজিরা ফুলের মধু","Black Cumin Blossom Honey",1250,"honey-1","std"),
 ("বরই ফুলের মধু","Jujube Blossom Honey",1100,"honey-2","std"),
 ("সুন্দরবনের গরান মধু","Sundarban Goran Honey",1550,"honey-1","std"),
 ("পাহাড়ি বন্য মধু","Hill Forest Wild Honey",1650,"honey-2","std"),
 ("চাকের কাঁচা মধু","Raw Comb Honey",1350,"honey-1","std"),
 ("চাকসহ মধু","Honey with Comb",1750,"honey-2","single500"),
 ("কাঁচা অপরিশোধিত মধু","Raw Unfiltered Honey",1150,"honey-1","std"),
 ("তিল ফুলের মধু","Sesame Blossom Honey",880,"honey-2","std"),
 ("সূর্যমুখী ফুলের মধু","Sunflower Blossom Honey",820,"honey-1","std"),
 ("জাম ফুলের মধু","Jamun Blossom Honey",1200,"honey-2","std"),
 ("আমের মুকুলের মধু","Mango Blossom Honey",1050,"honey-1","std"),
 ("ইউক্যালিপটাস মধু","Eucalyptus Honey",980,"honey-2","std"),
 ("আদা মেশানো মধু","Ginger Infused Honey",690,"honey-1","jar"),
 ("রসুন মেশানো মধু","Garlic Infused Honey",720,"honey-2","jar"),
 ("বাদাম মেশানো মধু","Honey with Mixed Nuts",1490,"honey-1","jar"),
 ("কালোজিরা মেশানো মধু","Black Seed Honey Blend",990,"honey-2","jar"),
 ("প্রাকৃতিক মোম","Natural Beeswax",450,"honey-1","small"),
],
"functional-food": [
 ("চিয়া সিড","Chia Seeds",850,"chia","std"),
 ("কুইনোয়া","Quinoa",1100,"grain","std"),
 ("রোল্ড ওটস","Rolled Oats",650,"grain","std"),
 ("তিসি বীজ","Flax Seeds",550,"seeds","std"),
 ("সূর্যমুখী বীজ","Sunflower Seeds",780,"seeds","small"),
 ("কুমড়ার বীজ","Pumpkin Seeds",980,"seeds","small"),
 ("সাইলিয়াম হাস্ক","Psyllium Husk",720,"grain","small"),
 ("আপেল সাইডার ভিনেগার","Apple Cider Vinegar",680,"oil-2","liquid"),
 ("নারকেল চিনি","Coconut Sugar",590,"gur-2","std"),
 ("লাল চাল","Red Rice",950,"rice","rice"),
 ("কালো চাল","Black Rice",1250,"rice","std"),
 ("প্রোটিন শস্য মিশ্রণ","Protein Grain Mix",890,"protein","std"),
],
"super-food": [
 ("মরিঙ্গা পাতার গুঁড়া","Moringa Leaf Powder",640,"moringa","small"),
 ("স্পিরুলিনা গুঁড়া","Spirulina Powder",1450,"moringa","tiny"),
 ("অশ্বগন্ধা গুঁড়া","Ashwagandha Powder",780,"ashwagandha","small"),
 ("কালোজিরা","Black Seed",690,"black-seed","small"),
 ("খাঁটি হলুদ গুঁড়া","Pure Turmeric Powder",480,"turmeric","small"),
 ("শিলাজিৎ রেজিন","Shilajit Resin",2450,"shilajit","shilajit"),
 ("ইরানি জাফরান","Iranian Saffron",3950,"saffron","saffron"),
 ("মাচা গ্রিন টি","Matcha Green Tea",1650,"tea","tiny"),
 ("কোকো নিবস","Cacao Nibs",1350,"seeds","small"),
 ("মাকা গুঁড়া","Maca Powder",1550,"protein","tiny"),
 ("বিটরুট গুঁড়া","Beetroot Powder",720,"wellness","small"),
 ("গমের চারার গুঁড়া","Wheatgrass Powder",680,"moringa","small"),
],
"wellness": [
 ("তুলসী চা","Tulsi Tea",380,"tea","tea"),
 ("আদা হলুদ চা","Ginger Turmeric Tea",420,"tea","tea"),
 ("সন্ধ্যার হারবাল চা","Evening Herbal Tea",450,"wellness","tea"),
 ("লেবু ঘাস চা","Lemongrass Tea",360,"tea","tea"),
 ("ত্রিফলা গুঁড়া","Triphala Powder",520,"herbs","small"),
 ("আমলকী গুঁড়া","Amla Powder",480,"herbs","small"),
 ("গোলাপ পাপড়ি চা","Rose Petal Tea",560,"wellness","tea"),
 ("দারুচিনি চা","Cinnamon Tea",440,"tea","tea"),
],
"combo": [
 ("পরিবারের সকালের প্যাক","Family Morning Pack",1890,"combo","pack"),
 ("মধু ও বাদাম উপহার বাক্স","Honey and Nuts Gift Box",2450,"gift-box","pack"),
 ("রান্নাঘরের মৌলিক প্যাক","Kitchen Essentials Pack",1690,"combo","pack"),
 ("ওয়েলনেস শুরু প্যাক","Wellness Starter Pack",1990,"gift-box","pack"),
 ("উৎসবের উপহার ডালা","Festive Gift Hamper",3450,"gift-box","pack"),
],
"dates": [
 ("মেদজুল খেজুর","Medjool Dates",2850,"dates-1","dates_big"),
 ("আজওয়া খেজুর","Ajwa Dates",3200,"dates-2","std"),
 ("সুক্কারি খেজুর","Sukkari Dates",1450,"dates-1","std"),
],
"ghee": [
 ("খাঁটি গরুর ঘি","Pure Cow Ghee",1550,"ghee-1","std"),
 ("বিলোনা ঘি","Bilona Ghee",1850,"ghee-2","std"),
 ("দানাদার ঘি","Granular Ghee",1650,"ghee-1","std"),
 ("মহিষের ঘি","Buffalo Ghee",1450,"ghee-2","std"),
 ("হাতে তৈরি মাখন","Hand Churned Butter",950,"butter","jar"),
],
"gurr": [
 ("খেজুরের পাটালি গুড়","Date Palm Patali Gur",650,"gur-1","std"),
 ("ঝোলা গুড়","Liquid Date Gur",580,"gur-2","std"),
 ("আখের গুড়","Sugarcane Gur",380,"gur-1","std"),
 ("তালের গুড়","Palm Gur",720,"gur-2","std"),
 ("গুড়ের বাতাসা","Gur Batasha",320,"gur-1","small"),
],
"hakim": [
 ("হাকিমি হারবাল মিশ্রণ","Hakimi Herbal Blend",850,"hakim-herbal","jar"),
 ("ইসবগুলের ভুসি মিশ্রণ","Isabgol Blend",520,"hakim-herbal","small"),
 ("ঐতিহ্যবাহী হারবাল চূর্ণ","Traditional Herbal Churna",460,"herbs","small"),
 ("ঐতিহ্যবাহী মাজুন","Traditional Majun",1250,"hakim-herbal","single500"),
 ("কালোজিরা তেল ক্যাপসুল","Black Seed Oil Capsules",890,"black-seed","capsule"),
 ("ভেষজ মালিশ তেল","Herbal Massage Oil",640,"oil-2","oil_small"),
],
"herbs": [
 ("তেজপাতা","Bay Leaves",180,"herbs","leaf"),
 ("দারুচিনি","Cinnamon Sticks",780,"garam-masala","tiny"),
 ("সবুজ এলাচ","Green Cardamom",1850,"spices-2","tiny"),
 ("লবঙ্গ","Cloves",1450,"spices-2","tiny"),
 ("কালো গোলমরিচ","Black Pepper",980,"spices-2","tiny"),
 ("শুকনো আদা","Dried Ginger",620,"herbs","small"),
 ("যষ্টিমধু","Licorice Root",540,"herbs","small"),
],
"mango": [
 ("হিমসাগর আম","Himsagar Mango",3400,"mango","mango"),
 ("ল্যাংড়া আম","Langra Mango",3100,"mango","mango"),
 ("আম্রপালি আম","Amrapali Mango",2900,"mango","mango"),
 ("শুকনো আম","Dried Mango",1150,"mango-dried","small"),
],
"nuts": [
 ("কাঠবাদাম","Almonds",1450,"nuts","std"),
 ("কাজু বাদাম","Cashews",1550,"nuts","std"),
 ("আখরোট","Walnuts",1750,"nuts","std"),
 ("পেস্তা বাদাম","Pistachios",2450,"nuts","small"),
 ("মিশ্র বাদাম","Mixed Nuts",1650,"nuts","std"),
 ("সোনালি কিশমিশ","Golden Raisins",850,"dates-2","std"),
 ("ভাজা চিনাবাদাম","Roasted Peanuts",420,"nuts","std"),
],
"oil": [
 ("ঘানি ভাঙা সরিষার তেল","Cold Pressed Mustard Oil",420,"mustard-oil","liquid"),
 ("ভার্জিন নারকেল তেল","Virgin Coconut Oil",950,"oil-2","liquid"),
 ("তিলের তেল","Sesame Oil",780,"oil-2","liquid"),
 ("কালোজিরার তেল","Black Seed Oil",1850,"black-seed","oil_small"),
 ("এক্সট্রা ভার্জিন অলিভ অয়েল","Extra Virgin Olive Oil",1650,"oil-2","liquid"),
 ("চিনাবাদামের তেল","Peanut Oil",620,"mustard-oil","liquid"),
],
"others": [
 ("শুকনো লাল মরিচ","Dried Red Chilli",520,"chilli","small"),
 ("জিরা","Cumin Seeds",880,"cumin","small"),
 ("গরম মসলা","Garam Masala",720,"garam-masala","tiny"),
 ("ধনিয়া গুঁড়া","Coriander Powder",380,"spices-2","small"),
 ("ঢেঁকি ছাঁটা চাল","Hand Pounded Rice",850,"rice","rice"),
 ("চিঁড়া","Flattened Rice",260,"grain","std"),
 ("শুঁটকি মাছ","Dried Fish",1250,"dry-fish","small"),
 ("আমের আচার","Mango Pickle",480,"pickle-1","jar"),
 ("রসুনের আচার","Garlic Pickle",520,"pickle-2","jar"),
 ("হিমালয়ান গোলাপি লবণ","Himalayan Pink Salt",350,"grain","std"),
 ("নারকেল দুধের গুঁড়া","Coconut Milk Powder",680,"protein","small"),
],
}

# first N of each category are Popular -> 39 total (spec count)
POPULAR_N = {"honey":8,"functional-food":4,"super-food":4,"wellness":2,"combo":2,
             "dates":2,"ghee":3,"gurr":2,"hakim":1,"herbs":2,"mango":2,"nuts":3,
             "oil":2,"others":2}
BEST = ["Sundarban Khalisha Honey","Litchi Blossom Honey","Black Cumin Blossom Honey",
        "Pure Cow Ghee","Cold Pressed Mustard Oil","Chia Seeds","Moringa Leaf Powder",
        "Medjool Dates","Mixed Nuts","Date Palm Patali Gur","Family Morning Pack",
        "Pure Turmeric Powder"]
NEW = ["Matcha Green Tea","Cacao Nibs","Maca Powder","Beetroot Powder","Rose Petal Tea",
       "Festive Gift Hamper","Black Rice","Protein Grain Mix","Garlic Infused Honey",
       "Honey with Mixed Nuts","Dried Mango","Coconut Milk Powder","Wheatgrass Powder",
       "Black Seed Oil Capsules"]
OUT_OF_STOCK = ["Natural Beeswax","Langra Mango","Palm Gur","Spirulina Powder",
                "Dried Fish","Evening Herbal Tea","Buffalo Ghee","Licorice Root"]

CAT_NOTE = {
 "honey": ("মৌসুম অনুযায়ী সংগ্রহ করা, হালকা ছেঁকে বোতলজাত — কোনো চিনি বা সিরাপ মেশানো হয় না।",
           "Collected in season and lightly strained before bottling, with no added sugar or syrup."),
 "functional-food": ("প্রতিদিনের খাবারে সহজে যোগ করার মতো করে পরিষ্কার ও বাছাই করা।",
           "Cleaned and sorted so it drops easily into everyday meals."),
 "super-food": ("ছোট ব্যাচে গুঁড়া করা, যাতে গন্ধ ও রং তাজা থাকে।",
           "Milled in small batches so the colour and aroma stay fresh."),
 "wellness": ("ধীরে চুমুক দেওয়ার জন্য মিশ্রিত, কৃত্রিম গন্ধ ছাড়া।",
           "Blended for slow sipping, with no artificial flavouring."),
 "combo": ("এক বাক্সে গুছিয়ে দেওয়া, নিজের জন্য বা উপহারের জন্য তৈরি।",
           "Packed in one box, ready for your own kitchen or as a gift."),
 "dates": ("নরম ও পূর্ণ ফল বেছে নেওয়া, অতিরিক্ত চিনির প্রলেপ ছাড়া।",
           "Soft, plump fruit selected by hand, with no sugar coating."),
 "ghee": ("ধীর আঁচে তৈরি, দানাদার গঠন ও পরিচিত সুগন্ধসহ।",
           "Made slowly over low heat for a grainy texture and familiar aroma."),
 "gurr": ("শীতের রস থেকে জ্বাল দেওয়া, রাসায়নিক রং ছাড়া।",
           "Boiled down from winter sap with no chemical colour."),
 "hakim": ("ঐতিহ্যবাহী ইউনানি ধাঁচে তৈরি। এটি ওষুধ নয়; অসুস্থতায় চিকিৎসকের পরামর্শ নিন।",
           "Prepared in the traditional Unani style. This is not medicine; please see a doctor if you are unwell."),
 "herbs": ("পুরো মসলা হিসেবে রাখা, যাতে তেল ও গন্ধ বেশি দিন থাকে।",
           "Kept whole so the natural oils and aroma last longer."),
 "mango": ("গাছপাকা অবস্থায় পাড়া, কার্বাইড ছাড়া পাকানো। মৌসুমি পণ্য।",
           "Picked tree-mature and ripened without carbide. A seasonal product."),
 "nuts": ("ভাঙা ও পুরনো দানা বাদ দিয়ে বাছাই করা।",
           "Sorted to remove broken and stale kernels."),
 "oil": ("কম তাপে নিষ্কাশন করা, যাতে স্বাভাবিক ঝাঁজ ও গন্ধ থাকে।",
           "Extracted at low heat to keep its natural bite and aroma."),
 "others": ("বাংলাদেশি রান্নাঘরের পরিচিত স্বাদ, যত্নে প্যাক করা।",
           "A familiar flavour of the Bangladeshi kitchen, packed with care."),
}

def copy_for(cat, bn, en):
    note_bn, note_en = CAT_NOTE[cat]
    short_bn = f"{bn} — {note_bn}"
    short_en = f"{en} — {note_en}"
    desc_bn = (f"{bn}\n\n{note_bn} প্রতিটি ব্যাচ আমরা নিজেরা যাচাই করে তারপর প্যাক করি, "
               "আর প্যাকেটে ব্যাচ ও প্যাক করার তারিখ লিখে দিই।\n\n"
               "সংরক্ষণ: ঠান্ডা ও শুকনো জায়গায় রাখুন, ঢাকনা ভালো করে বন্ধ রাখুন। "
               "ভেজা চামচ ব্যবহার করবেন না।\n\n"
               "প্রকৃতি ছোট চাষি ও সংগ্রাহকদের কাছ থেকে সরাসরি কেনে, তাই মৌসুমভেদে রং ও স্বাদে "
               "সামান্য পার্থক্য হতে পারে — এটাই প্রাকৃতিক পণ্যের স্বাভাবিক চরিত্র।")
    desc_en = (f"{en}\n\n{note_en} We check every batch ourselves before packing, and print the "
               "batch and packing date on each pack.\n\n"
               "Storage: keep in a cool, dry place with the lid closed tight, and always use a dry spoon.\n\n"
               "Prakriti buys directly from small farmers and collectors, so colour and taste may vary "
               "slightly with the season — that is the natural character of a real product.")
    benefits = ["কোনো কৃত্রিম রং বা সংরক্ষক নয় | No artificial colour or preservative",
                "প্রতিটি ব্যাচ যাচাই করা | Every batch checked",
                "ছোট চাষির কাছ থেকে সরাসরি | Direct from small farmers",
                "৭ দিনের সহজ ফেরত | 7-day easy return"]
    return short_bn, short_en, desc_bn, desc_en, benefits
