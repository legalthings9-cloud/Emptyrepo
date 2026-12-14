// USDA FoodData Central SR Legacy. Per 100 g: kcal, protein, carbs, fat and fibre.
const stapleFoods = {
  PS001: {fdc: "171265", dish: ["PS001", "Plain whole milk (3.25%)", 61.0, 3.15, 4.8, 3.25, "cup", 244, 0.0]},
  PS002: {fdc: "171267", dish: ["PS002", "Plain reduced-fat milk (2%)", 50.0, 3.3, 4.8, 1.98, "cup", 244, 0.0]},
  PS003: {fdc: "170872", dish: ["PS003", "Plain low-fat milk (1%)", 42.0, 3.37, 4.99, 0.97, "cup", 244, 0.0]},
  PS004: {fdc: "171269", dish: ["PS004", "Plain skim milk (nonfat)", 34.0, 3.37, 4.96, 0.08, "cup", 245, 0.0]},
  PS005: {fdc: "173177", dish: ["PS005", "Whey protein powder (isolate)", 359.0, 58.14, 29.07, 1.16, "scoop", 30, 0.0]},
  PS006: {fdc: "169098", dish: ["PS006", "Orange juice (100%, unsweetened)", 45.0, 0.7, 10.4, 0.2, "cup", 248, 0.2]},
  PS007: {fdc: "173933", dish: ["PS007", "Apple juice (100%, unsweetened)", 46.0, 0.1, 11.3, 0.13, "cup", 248, 0.2]},
  PS008: {fdc: "169947", dish: ["PS008", "Pineapple juice (100%, unsweetened)", 53.0, 0.36, 12.87, 0.12, "cup", 250, 0.2]},
  PS009: {fdc: "171284", dish: ["PS009", "Plain whole milk yogurt (curd, dahi)", 61.0, 3.47, 4.66, 3.25, "small bowl", 170, 0.0]},
  PS010: {fdc: "170886", dish: ["PS010", "Plain low-fat yogurt (curd, dahi)", 63.0, 5.25, 7.04, 1.55, "small bowl", 170, 0.0]},
  PS011: {fdc: "173904", dish: ["PS011", "Rolled oats (dry)", 379.0, 13.15, 67.7, 6.52, "½ cup", 40, 10.1]},
  PS012: {fdc: "169704", dish: ["PS012", "Brown rice (cooked)", 123.0, 2.74, 25.58, 0.97, "cup", 202, 1.6]},
  PS013: {fdc: "172421", dish: ["PS013", "Plain lentils (boiled, no added salt)", 116.0, 9.02, 20.13, 0.38, "½ cup", 99, 7.9]},
  PS014: {fdc: "173944", dish: ["PS014", "Banana (raw)", 89.0, 1.09, 22.84, 0.33, "medium banana", 118, 2.6]},
  PS015: {fdc: "171688", dish: ["PS015", "Apple with skin (raw)", 52.0, 0.26, 13.81, 0.17, "medium apple", 182, 2.4]},
  PS016: {fdc: "169097", dish: ["PS016", "Orange (raw)", 47.0, 0.94, 11.75, 0.12, "medium orange", 131, 2.4]},
  PS017: {fdc: "170393", dish: ["PS017", "Carrot (raw)", 41.0, 0.93, 9.58, 0.24, "medium carrot", 61, 2.8]},
  PS018: {fdc: "169967", dish: ["PS018", "Broccoli (boiled, drained)", 35.0, 2.38, 7.18, 0.41, "½ cup", 78, 3.3]},
  PS019: {fdc: "168462", dish: ["PS019", "Spinach (raw)", 23.0, 2.86, 3.63, 0.39, "cup", 30, 2.2]},
  PS020: {fdc: "168409", dish: ["PS020", "Cucumber with peel (raw)", 15.0, 0.65, 3.63, 0.11, "½ cup sliced", 52, 0.5]},
  PS021: {fdc: "170457", dish: ["PS021", "Tomato (raw)", 18.0, 0.88, 3.89, 0.2, "medium tomato", 123, 1.2]},
  PS022: {fdc: "170420", dish: ["PS022", "Green peas (boiled, drained)", 84.0, 5.36, 15.63, 0.22, "½ cup", 80, 5.5]},
  PS023: {fdc: "173757", dish: ["PS023", "Chickpeas (boiled, no added salt)", 164.0, 8.86, 27.42, 2.59, "½ cup", 82, 7.6]},
  ASC056: {fdc: "173424", dish: ["ASC056", "Boiled egg (Ubla anda)", 155, 12.58, 1.12, 10.61, "large egg", 50, 0]},
  ASC113: {fdc: "169757", dish: ["ASC113", "Boiled rice (Uble chawal)", 130, 2.69, 28.17, 0.28, "cup", 158, 0.4]},
  PS024: {fdc: "170894", dish: ["PS024", "Plain Greek yogurt (nonfat)", 59.0, 10.19, 3.6, 0.39, "small bowl", 170, 0.0]},
};

const stapleFoodIds = new Set([...Object.keys(stapleFoods), "ASC151", "P35"]);
for (const {dish} of Object.values(stapleFoods)) {
 const existing = dishes.findIndex(row => row[0] === dish[0]);
 if (existing < 0) dishes.push([...dish]);
 else dishes[existing] = [...dish];
}

const fdcUrl = id => "https://fdc.nal.usda.gov/food-details/" + id + "/nutrients";


const stapleAliases = Object.freeze({
 "Boiled egg (Ubla anda)": ["hard boiled egg","boiled eggs","plain egg","egg"],
 "Boiled rice (Uble chawal)": ["cooked white rice","plain white rice","white rice","steamed rice"],
 "Washed moong dal (Dhuli moong ki dal)": ["moong dal","plain moong dal","yellow moong dal"],
 "Plain whole milk (3.25%)": ["milk","plain milk","whole milk","full fat milk","plain cow milk"],
 "Plain reduced-fat milk (2%)": ["2 milk","2 percent milk","reduced fat milk"],
 "Plain low-fat milk (1%)": ["1 milk","1 percent milk","low fat milk"],
 "Plain skim milk (nonfat)": ["skimmed milk","fat free milk","0 milk","nonfat milk"],
 "Plain whole milk yogurt (curd, dahi)": ["plain yogurt","plain curd","plain dahi","whole milk yogurt"],
 "Whey protein powder (isolate)": ["whey","whey isolate","protein powder"],
 "Rolled oats (dry)": ["oats","dry oats","plain oats"]
});
