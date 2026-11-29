// Only single-axis dials with verified increments expose numeric recipe steps.
// Scale text also covers markings, rotations and micro-rings that a number cannot capture.
const breville = "Breville / Sage";
const delonghi = "De’Longhi";
const laSpecialistaGuide = "https://www.delonghi.com/it-it/faqs/How-do-I-change-the-strength-of-the-espresso-on-La-Specialista-range/a/575801";
const magnificaGuide = "https://www.delonghi.com/medias/ECAM29022B-313141?context=bWFzdGVyfGRhbV9tYW51YWxzfDcxMDU4MTR8YXBwbGljYXRpb24vcGRmfGFHRm1MMmd5WVM4M09UZ3hOekkzTVRnd016a3pOQzlGUTBGTk1qa3dNakpDTFRNeE16RTBNUXxmMDI2MGU0NzgxYWEwNzM4NTNkNmNjMWVjNjMxMGMwNzU2OWQ1YWIzYWQ4MDBjMjRhMjIyNzI0ZTNkMzAxNjc3";
const specialtyNote = "Adjust one click while the grinder is running.";
const dial = (id, brand, name, min, max, step, scale, source, notes) => ({
  id, brand, name, type: "stepped", scale, finer: "lower", min, max, step,
  unit: "setting", source, notes
});

function stepless(id, brand, name, scale, source, finer = "unknown", notes) {
  return { id, brand, name, type: "stepless", scale, finer, unit: "dial", source, notes };
}

const handChart = "https://1zpresso.coffee/grind-setting/";
function multiTurn(id, name, scale) {
  return {
    id, brand: "1Zpresso", name, type: "compound", finer: "lower", unit: "click",
    scale, source: handChart, notes: "Keep the full revolution count with the dial reading."
  };
}

export const grinders = [
  dial("breville-barista-express", breville, "Barista Express BES870 (built-in)", 1, 16, 1,
    "1–16 on the side dial", "https://assets.breville.com/BES870/BES870_ANZ_IB_R23_LR.pdf"),
  dial("breville-barista-express-impress", breville, "Barista Express Impress BES876 (built-in)", 1, 25, 1,
    "1–25 on the side dial", "https://assets.breville.com/BES876/BES876_USCM_IB_F26_LR.pdf"),
  dial("breville-barista-pro", breville, "Barista Pro BES878 (built-in)", 1, 30, 1,
    "1–30 on the display", "https://www.breville.com/content/dam/breville/us/en/assets/miscellaneous/instruction-manual/espresso/BES878-instruction-manual.pdf"),
  dial("breville-barista-touch", breville, "Barista Touch BES880 (built-in)", 1, 30, 1,
    "1–30 on the side dial", "https://www.breville.com/content/dam/breville/us/en/assets/miscellaneous/instruction-manual/espresso/BES880-instruction-manual.pdf"),
  {
    id: "breville-barista-touch-impress", brand: breville, name: "Barista Touch Impress BES881 (built-in)",
    type: "stepped", finer: "lower", unit: "setting", scale: "Numbered side dial; 1 is finest",
    source: "https://assets.breville.com/BES881/BES881_USCM_IB_J26_LR.pdf",
    notes: "Use the range shown on your machine. Breville lists 30 settings on its product page and 25 in its US manual."
  },
  dial("breville-oracle", breville, "Oracle BES980 (built-in)", 1, 45, 1,
    "1–45 grind size", "https://www.breville.com/content/dam/breville/us/assets/miscellaneous/instruction-manual/espresso/BES980-instruction-manual.pdf"),
  dial("breville-oracle-touch", breville, "Oracle Touch BES990 (built-in)", 1, 45, 1,
    "1–45 grind size", "https://www.breville.com/content/dam/sage/eu/en/assets/miscellaneous/instruction-manual/espresso/BES990-instruction-manual.pdf"),
  dial("breville-smart-grinder-pro", breville, "Smart Grinder Pro BCG820", 1, 60, 1,
    "1–60 on the display", "https://www.breville.com/content/dam/breville/us/assets/miscellaneous/instruction-manual/coffee-grinders/BCG820-instruction-manual.pdf",
    "Record the displayed grind size. Leave the upper burr setting fixed between shots."),
  dial("delonghi-la-specialista-arte", delonghi, "La Specialista Arte / Arte Evo EC9155 / EC9255 (built-in)", 1, 8, 1,
    "1–8 on the hopper dial", laSpecialistaGuide, specialtyNote),
  dial("delonghi-la-specialista-ec9335", delonghi, "La Specialista EC9335 (built-in)", 1, 6, 1,
    "1–6 on the hopper dial", laSpecialistaGuide, specialtyNote),
  dial("delonghi-la-specialista-prestigio", delonghi, "La Specialista Prestigio EC9355 (built-in)", 1, 8, 1,
    "1–8 on the hopper dial", "https://www.delonghi.com/en-us/s/EC9355.M", specialtyNote),
  dial("delonghi-la-specialista-maestro-ec9885", delonghi, "La Specialista Maestro EC9885 (built-in)", 1, 15, 1,
    "1–15 on the hopper dial", "https://www.delonghi.com/en-gb/p/la-specialista-maestro-la-specialista-maestro-manual-coffee-maker-ec9885.m/EC9885.M.html", specialtyNote),
  dial("delonghi-magnifica-evo", delonghi, "Magnifica Evo ECAM290 (built-in)", 1, 7, 0.5,
    "1–7 with half steps (13 positions)", magnificaGuide,
    "Move one click while grinding. Taste after at least two more coffees."),
  dial("delonghi-magnifica-s", delonghi, "Magnifica S ECAM22.110 (built-in)", 1, 7, 0.5,
    "1–7 with half steps (13 positions)", "https://dls.delonghigroup.com/files/docs/5/A1-57132C7759.pdf",
    "Turn one click while grinding. Brew at least two coffees before deciding on another change."),
  dial("philips-3200", "Philips", "2200 / 3200 / 5400 EP2220 / EP3241 / EP5447 (built-in)", 1, 12, 1,
    "12 grind levels, lower is finer", "https://www.documents.philips.com/assets/20211101/10e617ccc71847b2a435add300aad1d4.pdf",
    "Press and turn one notch while grinding. Taste after two to three drinks. Philips advises waiting through the first 100–150 cups before changing the factory setting."),
  {
    id: "jura-e8-eb", brand: "JURA", name: "E8 EB / SB (built-in)", type: "generic", finer: "unknown",
    scale: "Grind selector beneath the cover", unit: "selector",
    source: "https://us.jura.com/-/media/global/pdf/manuals-global/home/E-Line-2020/E8-EB-SB/download_manual_E8_EB_SB.pdf",
    notes: "Open the selector cover and move the switch while the grinder is running."
  },
  dial("ninja-luxe-cafe-premier", "Ninja", "Luxe Café Premier ES601 (built-in)", 1, 25, 1,
    "1–25 on the grind display", "https://support.ninjakitchen.co.uk/hc/en-gb/article_attachments/15724277509660",
    "Log the current setting. Barista Assist shows its suggested setting separately."),

  dial("baratza-encore-esp", "Baratza", "Encore ESP", 1, 40, 1,
    "1–20 espresso · 21–40 filter", "https://www.baratza.com/en-us/product/encoretm-esp-zcg495",
    "The espresso half of the collar has smaller adjustments."),
  dial("baratza-encore", "Baratza", "Encore (original)", 1, 40, 1,
    "1–40 on the hopper", "https://assets.breville.com/ZCG485/manual-encore-en-v4-3-120122.pdf",
    "Turn the hopper with the motor running."),
  stepless("baratza-encore-esp-pro", "Baratza", "Encore ESP Pro", "Stepless collar · espresso markings 0–40",
    "https://www.baratza.com/en-us/blog/product-guides/stepped-vs-stepless", "lower"),
  dial("baratza-sette-30", "Baratza", "Sette 30", 1, 31, 1,
    "1–31 on the adjustment ring", "https://assets.breville.com/ZCG1130/manual-sette30-en-v3.pdf",
    "Turn the ring with the motor running."),
  {
    id: "baratza-sette-270", brand: "Baratza", name: "Sette 270 / 270Wi", type: "compound",
    finer: "lower", scale: "1–31 macro + A–I stepless micro ring", unit: "micro ring",
    source: "https://assets.breville.com/ZCG1270/manual-sette270-v2.1-en.pdf",
    notes: "Keep the number fixed. With the motor running, nudge the lower ring toward A for finer or I for coarser."
  },
  {
    id: "baratza-vario-plus", brand: "Baratza", name: "Vario+ / Vario W+", type: "compound",
    finer: "lower", scale: "Numbered macro lever + lettered micro lever", unit: "micro lever",
    source: "https://assets.breville.com/ZCG887/manual-varioplus-en-v1-6_082123.pdf",
    notes: "Keep the number fixed. Move the micro lever up one click for finer or down for coarser. Run the motor when adjusting finer with beans in the hopper."
  },
  dial("fellow-opus", "Fellow", "Opus 1", 1, 11, 0.25, "Outer ring 1–11 in quarter steps",
    "https://help.fellowproducts.com/hc/en-us/articles/12697812844315-What-does-the-Opus-1-inner-adjustment-ring-do-and-how-do-I-use-it",
    "Keep the blue inner ring in its current position."),
  stepless("fellow-opus-2", "Fellow", "Opus 2", "Stepless external adjustment ring",
    "https://help.fellowproducts.com/hc/en-us/articles/48922628360731-What-s-new-with-Opus-2"),
  stepless("df54", "MiiCoffee / Turin", "DF54", "Stepless numbered collar",
    "https://miicoffee.shop/products/miicoffee-df54-single-dose-coffee-grinder"),
  stepless("df64-gen-1", "MiiCoffee / Turin", "DF64 (original Gen 1)", "Stepless upper collar",
    "https://support.clivecoffee.com/en/articles/16426035-df64-single-dose-user-manual", "unknown",
    "Turn the collar clockwise for finer or counterclockwise for coarser."),
  stepless("df64-gen-2", "MiiCoffee / Turin", "DF64 Gen 2", "Stepless numbered collar",
    "https://dfgrinders.com/products/df64-coffee-grinder"),
  stepless("eureka-mignon-specialita", "Eureka", "Mignon Specialità", "Stepless micrometric knob",
    "https://www.eureka.co.it/en/products/eureka%2B1920/prosumer%2Bgrinders/1/20/"),
  stepless("eureka-mignon-manuale", "Eureka", "Mignon Manuale", "Stepless micrometric knob",
    "https://www.eureka.co.it/en/products/eureka%2B1920/prosumer%2Bgrinders/evolution%2Brange/27/"),
  stepless("eureka-mignon-silenzio-55", "Eureka", "Mignon Silenzio 55", "Stepless micrometric knob",
    "https://www.eureka.co.it/en/products/eureka%2B1920/mignon%2Bgrinders/silent%2Brange/19/"),
  stepless("eureka-mignon-libra", "Eureka", "Mignon Libra", "Stepless micrometric knob",
    "https://www.eureka.co.it/en/products/eureka%2B1920/prosumer%2Bgrinders/gbw%2Brange/117/"),
  stepless("eureka-mignon-zero", "Eureka", "Mignon Zero (original)", "Stepless micrometric knob",
    "https://www.eureka.co.it/en/products/eureka%2B1920/mignon%2Bgrinders/zero%2Brange/74/"),
  stepless("niche-zero", "Niche", "Zero", "Stepless numbered funnel",
    "https://www.nichecoffee.co.uk/blogs/exploring-coffee/how-to-dial-in-your-niche-zero", "lower",
    "Turn the funnel. Keep the calibration ring in place."),
  stepless("niche-duo", "Niche", "Duo", "Stepless funnel with interchangeable burr sets",
    "https://www.nichecoffee.co.uk/products/niche-duo"),
  stepless("mahlkoenig-x54", "Mahlkönig", "X54 Allround", "Stepless dial with 35 reference marks",
    "https://www.mahlkoenig.com/blogs/news/discover-the-brand-new-x54-allround-home-grinder"),
  stepless("timemore-sculptor", "Timemore", "Sculptor 064S / 078S (original)", "Stepless front dial",
    "https://www.timemore.com/pages/sculptor-related-faq"),
  stepless("timemore-sculptor-064s-ii", "Timemore", "Sculptor 064S Gen II", "Stepless collar with a top indicator",
    "https://www.timemore.com/blogs/read-our-blog/sculptor-064s-gen-ii"),
  {
    id: "mazzer-philos", brand: "Mazzer", name: "Philos (stepped mode)", type: "stepped",
    finer: "lower", unit: "notch", scale: "Rear dial · 6 µm burr travel per notch",
    source: "https://www.mazzer.com/en/blocchi-prodotto/faq-philos/",
    notes: "Use one detent. Higher numbers are coarser. If the detents have been removed, select stepless mode."
  },
  stepless("mazzer-philos-stepless", "Mazzer", "Philos (stepless mode)", "Rear dial with detents disabled",
    "https://www.mazzer.com/en/blocchi-prodotto/faq-philos/", "lower"),
  stepless("zerno-z1", "Zerno", "Z1", "Stepless front dial marked in microns",
    "https://zerno.co/products/zerno-z1", "lower"),
  stepless("option-o-p64", "Option-O", "LAGOM P64", "Stepless grind collar",
    "https://www.option-o.com/lagom-p64", "unknown", "Keep the speed dial fixed while changing grind size."),
  stepless("option-o-casa", "Option-O", "LAGOM Casa", "Stepless adjustment with marked positions",
    "https://www.option-o.com/lagom-casa"),
  {
    id: "weber-eg-1", brand: "Weber Workshops", name: "EG-1", type: "stepped",
    finer: "unknown", unit: "click", scale: "Stepped grind collar · 5 µm per click",
    source: "https://weberworkshops.com/products/eg-1",
    notes: "Keep the RPM setting fixed and move the grind collar one click."
  },

  multiTurn("1zpresso-j-ultra", "J-Ultra", "100 clicks per turn · 10 per number · 8 µm burr travel per click"),
  multiTurn("1zpresso-j-max", "J-Max S", "90 clicks per turn · 10 per number · 8.8 µm burr travel per click"),
  multiTurn("1zpresso-jx-pro", "JX-Pro S", "40 clicks per turn · 4 per number · 12.5 µm burr travel per click"),
  multiTurn("1zpresso-k-ultra", "K-Ultra", "100 clicks per turn · 10 per number · 20 µm burr travel per click"),
  multiTurn("1zpresso-k", "K-Plus / K-Pro / K-Max", "90 clicks per turn · 10 per number · 22 µm burr travel per click"),
  multiTurn("1zpresso-x", "X-Pro S / X-Ultra", "60 clicks per turn · 10 per number · 12.5 µm burr travel per click"),
  {
    id: "kingrinder-k6", brand: "KINGrinder", name: "K4 / K6", type: "stepped", finer: "lower",
    unit: "click", scale: "60 clicks per turn · count outward from your own zero",
    source: "https://www.kingrinder.com/exterior-adjustment",
    notes: "On the outer ring, clockwise is finer. The printed zero may differ from mechanical zero."
  },
  {
    id: "kingrinder-k2", brand: "KINGrinder", name: "K2", type: "stepped", finer: "lower",
    unit: "click", scale: "40 clicks per turn · count outward from your own zero",
    source: "https://www.kingrinder.com/interior-adjustment",
    notes: "Log the click count as you open the inner dial."
  },
  {
    id: "comandante-c40", brand: "Comandante", name: "C40 MK4 (standard axle)", type: "stepped",
    finer: "lower", unit: "click", scale: "Standard axle · clicks from zero",
    source: "https://comandantegrinder.com/pages/faq",
    notes: "From click zero, open the burr and count clicks. Choose the Red Clix profile if that axle is fitted."
  },
  {
    id: "comandante-c40-red-clix", brand: "Comandante", name: "C40 MK4 (Red Clix axle)", type: "stepped",
    finer: "lower", unit: "click", scale: "Red Clix axle · two clicks per standard click",
    source: "https://www.comandantegrinder.com/downloads/c40_manual_EN.pdf",
    notes: "Log the click count on your fitted Red Clix axle."
  },
  {
    id: "timemore-c3-esp", brand: "Timemore", name: "Chestnut C3 ESP / ESP Pro", type: "compound",
    finer: "lower", unit: "click", scale: "30 clicks per turn on the espresso dial",
    source: "https://www.timemore.com/collections/coffee-grinder-manual/products/c3-series",
    notes: "Record the full rotations and remaining clicks."
  },
  {
    id: "timemore-c5-esp-pro", brand: "Timemore", name: "Chestnut C5 ESP Pro", type: "compound",
    finer: "lower", unit: "click", scale: "50 clicks per turn · 10 numbered marks",
    source: "https://www.timemore.com/products/timemore-manual-coffee-grinder-chestnut-c5-series",
    notes: "Record rotations as well as the marked position. The finest usable setting is four clicks."
  }
];
