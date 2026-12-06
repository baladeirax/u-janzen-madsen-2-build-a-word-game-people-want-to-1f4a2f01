// Blend Lab word list: 40 real portmanteaus, each with its ingredient
// words, the fused blend, a one-line clue, and a difficulty tier.
// Every entry is a genuine blend (two or three words fused into one),
// not a compound word and not a brand name.
export const WORDS = [
  // ---- easy ----
  { parts: ["smoke", "fog"], blend: "smog", clue: "a grey haze hanging over a city", tier: "easy" },
  { parts: ["breakfast", "lunch"], blend: "brunch", clue: "a late-morning meal", tier: "easy" },
  { parts: ["motor", "hotel"], blend: "motel", clue: "a roadside inn for drivers", tier: "easy" },
  { parts: ["web", "log"], blend: "blog", clue: "an online journal", tier: "easy" },
  { parts: ["spoon", "fork"], blend: "spork", clue: "a fork and a spoon in one tool", tier: "easy" },
  { parts: ["chill", "relax"], blend: "chillax", clue: "to calm down, totally", tier: "easy" },
  { parts: ["guess", "estimate"], blend: "guesstimate", clue: "a rough, educated guess", tier: "easy" },
  { parts: ["friend", "enemy"], blend: "frenemy", clue: "a friend who acts like a rival", tier: "easy" },
  { parts: ["stay", "vacation"], blend: "staycation", clue: "a holiday spent at home", tier: "easy" },
  { parts: ["work", "alcoholic"], blend: "workaholic", clue: "someone addicted to their job", tier: "easy" },
  { parts: ["camera", "recorder"], blend: "camcorder", clue: "a video camera that records", tier: "easy" },
  { parts: ["gigantic", "enormous"], blend: "ginormous", clue: "extremely, enormously huge", tier: "easy" },
  { parts: ["squirm", "wiggle"], blend: "squiggle", clue: "a wavy, wriggly line", tier: "easy" },
  { parts: ["emotion", "icon"], blend: "emoticon", clue: "a smiley made of punctuation", tier: "easy" },
  { parts: ["pix", "element"], blend: "pixel", clue: "the tiniest dot on a screen", tier: "easy" },
  // ---- medium ----
  { parts: ["mock", "documentary"], blend: "mockumentary", clue: "a fake documentary played for laughs", tier: "medium" },
  { parts: ["advertisement", "editorial"], blend: "advertorial", clue: "an ad dressed up as an article", tier: "medium" },
  { parts: ["information", "commercial"], blend: "infomercial", clue: "a long TV ad that also teaches", tier: "medium" },
  { parts: ["biology", "electronic"], blend: "bionic", clue: "a body part replaced by a machine", tier: "medium" },
  { parts: ["electric", "execute"], blend: "electrocute", clue: "to shock someone with a current", tier: "medium" },
  { parts: ["travel", "catalogue"], blend: "travelogue", clue: "a film or book about a journey", tier: "medium" },
  { parts: ["web", "seminar"], blend: "webinar", clue: "a seminar held on the internet", tier: "medium" },
  { parts: ["net", "etiquette"], blend: "netiquette", clue: "good manners online", tier: "medium" },
  { parts: ["malicious", "software"], blend: "malware", clue: "software that harms your computer", tier: "medium" },
  { parts: ["pod", "broadcast"], blend: "podcast", clue: "a radio show you download", tier: "medium" },
  { parts: ["video", "blog"], blend: "vlog", clue: "a diary filmed on video", tier: "medium" },
  { parts: ["glamorous", "camping"], blend: "glamping", clue: "camping, but with luxury", tier: "medium" },
  { parts: ["frozen", "yogurt"], blend: "froyo", clue: "a frozen yogurt treat", tier: "medium" },
  { parts: ["bro", "romance"], blend: "bromance", clue: "a very close male friendship", tier: "medium" },
  { parts: ["costume", "play"], blend: "cosplay", clue: "dressing up as a character", tier: "medium" },
  // ---- hard ----
  { parts: ["fantastic", "fabulous"], blend: "fantabulous", clue: "wonderfully fabulous", tier: "hard" },
  { parts: ["chocolate", "alcoholic"], blend: "chocoholic", clue: "someone who craves chocolate", tier: "hard" },
  { parts: ["shop", "alcoholic"], blend: "shopaholic", clue: "someone who cannot stop shopping", tier: "hard" },
  { parts: ["turkey", "duck", "chicken"], blend: "turducken", clue: "three birds roasted in one", tier: "hard" },
  { parts: ["photo", "bomb"], blend: "photobomb", clue: "ruining a photo by popping into it", tier: "hard" },
  { parts: ["documentary", "soap"], blend: "docusoap", clue: "real life turned into TV drama", tier: "hard" },
  { parts: ["drama", "comedy"], blend: "dramedy", clue: "a show both funny and serious", tier: "hard" },
  { parts: ["rock", "documentary"], blend: "rockumentary", clue: "a film about a rock band", tier: "hard" },
  { parts: ["zebra", "horse"], blend: "zorse", clue: "a zebra-horse hybrid", tier: "hard" },
  { parts: ["lion", "tiger"], blend: "liger", clue: "a lion-tiger hybrid", tier: "hard" },
];

/** The 10 rounds of one game: rounds 1-3 easy, 4-7 medium, 8-10 hard,
 *  drawn from each tier with the seeded shuffle. */
export function pickRounds(shuffle) {
  const byTier = (tier) => WORDS.filter((w) => w.tier === tier);
  const easy = shuffle(byTier("easy")).slice(0, 3);
  const medium = shuffle(byTier("medium")).slice(0, 4);
  const hard = shuffle(byTier("hard")).slice(0, 3);
  return [...easy, ...medium, ...hard];
}
