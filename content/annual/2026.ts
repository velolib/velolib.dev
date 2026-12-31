import type { AnnualEdition } from "@/lib/annual/types"

import { valorant } from "./2026.valorant"

// The hand-written half of Vol. 2026. Re-run the snapshot after editing
// manualWatches, jellyfinAliases, notWatched or projects:
//   bun scripts/annual/snapshot.ts 2026
export const edition: AnnualEdition = {
  year: 2026,

  // Only titles released in 2026 qualify: first seasons or movies, not later seasons.
  picks: {
    Gem: {
      slug: "cosmic-princess-kaguya",
      blurb:
        "Uniquely breathtaking and made with incredible amounts of love. I thoroughly enjoyed every song, every concert, and every single scene just by the animation alone. Kaguya and Iroha's relationship is just as believably beautiful. It was also my first GL, and I really liked that part. Some of the original songs have become staples of my playlist.",
      igBlurb:
        "Uniquely breathtaking and made with incredible amounts of love. I thoroughly enjoyed every song, every concert, and every single scene. It was also my first GL.",
      runnersUp: ["you-and-i-are-polar-opposites", "project-hail-mary"],
    },
    Mid: {
      slug: "journal-with-witch",
      blurb:
        "There's nothing about Journal with Witch that screams \"this has to be an anime\". The routine yet moody art style, while good in its own right, serves as the perfect vehicle to deliver incredibly profound stories about people, their lives, growing up, and the struggle within themselves. It's a slow burn from start to finish that is simply about the daily lives of people.",
      igBlurb:
        "It's like a portrayal of real life, where you only really remember the interesting moments, even if the boring moments are what really move your life.",
      runnersUp: [
        "the-klutzy-class-monitor-and-the-girl-with-the-short-skirt",
        "botan-kamiina-fully-blossoms-when-drunk",
      ],
    },
    Slop: {
      slug: "even-the-student-council-has-its-holes",
      blurb:
        "Somehow, the best animation out of any 2026 anime I've watched, including opening and credits sequences, is found in Nama-anaru. Every single scene is sprinkled with its tasteful art style, while also doing just the right amount of work so as not to inflate the budget. Oh, and the stories of the characters are also fun, I guess.",
      igBlurb:
        "Somehow, the best animation out of any 2026 anime I've watched. Oh, and the stories of the characters are also fun, I guess.",
      runnersUp: ["the-laid-off-cheat-granting-mage-enjoys-a-second-lease-on-life"],
    },
  },

  projects: [
    {
      slug: "radial",
      name: "Radial",
      kind: "Minecraft Mod",
      pitch: "A simple and opinionated Minecraft radial menu mod for Fabric.",
      href: "https://modrinth.com/mod/radial",
      image: "/images/projects/radial-logo.webp",
      repos: ["velolib/radial"],
      modrinth: "radial",
    },
    {
      slug: "playfront",
      name: "playfront",
      kind: "Minecraft Mod",
      pitch: "Your tunes, right on your screen. A lightweight, plug-and-play media overlay for Minecraft.",
      href: "https://modrinth.com/mod/playfront",
      image: "/images/projects/playfront-logo.webp",
      repos: ["velolib/playfront"],
      modrinth: "playfront",
    },
    {
      slug: "vinth",
      name: "vinth",
      kind: "CLI Tool",
      pitch: "Minecraft mod manager written in Go that tracks modrinth mods using a lockfile.",
      href: "https://github.com/velolib/vinth",
      image: "/images/projects/vinth.webp",
      repos: ["velolib/vinth"],
    },
    {
      slug: "ppitsz",
      name: "PPIT Shenzhen",
      kind: "Website",
      pitch: "Website for PPIT Shenzhen.",
      href: "https://github.com/ppitsz",
      repos: ["ppitsz/ppitsz-next", "ppitsz/ppitshenzhen20262027"],
    },
    {
      slug: "velolib-dev",
      name: "velolib.dev",
      kind: "Website",
      pitch: "My personal website.",
      href: "https://velolib.dev",
      repos: ["velolib/velolib.dev"],
    },
    {
      slug: "frieren-ai",
      name: "frieren-ai",
      kind: "Competition",
      pitch: "My entry for LKS Artificial Intelligence.",
      href: "https://github.com/velolib/frieren-ai",
      repos: ["velolib/frieren-ai", "velolib/frieren-api"],
    },
  ],

  // Runtimes for reviewed watches that Jellyfin never played.
  // The snapshot report lists any that are missing.
  manualWatches: [
    { slug: "spider-man-brand-new-day", day: "2026-08-04", minutes: 145 },
    { slug: "dune-part-one", day: "2026-12-16", minutes: 155 },
    { slug: "avengers-doomsday", day: "2026-12-17", minutes: 150 },
    { slug: "ray-gunn", day: "2026-12-22", minutes: 120 },
  ],

  jellyfinAliases: {},
  notWatched: ["Agents of the Four Seasons: Dance of Spring", "La La Land"],

  // One still per month. Re-grab after editing episode or at:
  //   bun scripts/annual/plates.ts 2026
  plates: [
    {
      month: 1,
      slug: "bocchi-the-rock",
      episode: "S01E12",
      at: "1:27",
      caption: "Life-changing cinema",
    },
    {
      month: 2,
      slug: "insomniacs-after-school",
      episode: "S01E13",
      at: "8:47",
      caption: "Simply breathtaking",
    },
    {
      month: 3,
      slug: "makeine-too-many-losing-heroines",
      episode: "S01E01",
      at: "20:57",
      caption: "Sets the modern standard",
    },
    {
      month: 4,
      slug: "the-tatami-galaxy",
      episode: "S01E10",
      at: "11:22",
      caption: "Criminally unique",
    },
    {
      month: 5,
      slug: "orb-on-the-movements-of-the-earth",
      episode: "S01E02",
      at: "8:07",
      caption: "Generational classic",
    },
    {
      month: 6,
      slug: "the-klutzy-class-monitor-and-the-girl-with-the-short-skirt",
      episode: "S01E12",
      at: "16:00",
      caption: "2026's dark horse",
    },
    {
      month: 7,
      slug: "86-eighty-six",
      episode: "S01E11",
      at: "10:47",
      caption: "Will leave you speechless",
    },
    {
      month: 8,
      slug: "lycoris-recoil",
      episode: "S01E13",
      at: "20:25",
      caption: "Irresistibly fun",
    },
    {
      month: 9,
      slug: "saekano-how-to-raise-a-boring-girlfriend",
      episode: "S01E01",
      at: "0:48",
      caption: "Definitely a classic",
    },
    {
      month: 10,
      slug: "lanterns",
      episode: "S01E08",
      at: "19:56",
      caption: "Surprisingly engaging",
    },
    {
      month: 11,
      slug: "look-back-live-action",
      credit: "Official still",
      caption: "Completely beautiful",
    },
    {
      month: 12,
      slug: "even-the-student-council-has-its-holes",
      credit: "Trailer still",
      caption: "Don't judge me",
    },
  ],

  // Captions are the user's own words, from each review's Soundtrack section.
  // Re-grab a frame with plates.ts after editing episode or at.
  themes: [
    {
      kind: "OP",
      slug: "you-and-i-are-polar-opposites",
      song: "メガネを外して",
      artist: "noa",
      track: "1bf8JWS76QZLRRsGeVfWF9",
      episode: "S01E02",
      at: "4:16.5",
      caption: "Simply a masterpiece",
    },
    {
      kind: "OP",
      slug: "even-the-student-council-has-its-holes",
      song: "風の中は走るっきゃないっ！",
      artist: "Sangatsu no Phantasia",
      track: "4fK5Y2ExgkIIurCMwt688I",
      // Episode 7 on: earlier episodes have a different, simpler opening and ending.
      episode: "S01E07",
      at: "1:08.7",
      caption: "Unique, distinct, fun",
    },
    {
      kind: "OP",
      slug: "botan-kamiina-fully-blossoms-when-drunk",
      song: "芽吹くとき",
      artist: "yonige",
      track: "5B5sSaCM7BjL729CNMWNw5",
      episode: "S01E02",
      // Just before the credits come up over it.
      at: "1:41.85",
      caption: "Eye and ear candy",
    },
    {
      kind: "ED",
      slug: "even-the-student-council-has-its-holes",
      song: "ぴ",
      artist: "NANAOAKARI",
      track: "4MW6Ub6yhcptOm4rK8h9aH",
      episode: "S01E07",
      at: "22:10.2",
      caption: "An all-time contender",
    },
    {
      kind: "ED",
      slug: "you-and-i-are-polar-opposites",
      song: "Pure (feat. Eriko Hashimoto)",
      artist: "PAS TASTA",
      track: "0qI9slgq5TJxNnkPFZcryt",
      episode: "S01E02",
      at: "23:20.4",
      caption: "Incredibly charming",
    },
    {
      kind: "ED",
      slug: "the-ramparts-of-ice",
      song: "逆様",
      artist: "POLKADOT STINGRAY",
      track: "3hETmWK6G4wLMRCADo6hXn",
      episode: "S01E03",
      at: "22:47.6",
      caption: "Incredibly catchy and fun",
    },
  ],

  // Release dates checked on 31 Dec 2026. The ones that aren't out yet go first.
  watchlist: [
    { anilist: 197620, title: "Sekiro: No Defeat", out: "January" },
    { anilist: 216624, title: "SSS-Class Revival Hunter", out: "January" },
    { anilist: 186822, title: "The Guy She Was Interested In Wasn't a Guy at All", out: "January" },
    { anilist: 185657, title: "Skip and Loafer Season 2", out: "April" },
    { anilist: 209939, title: "Frieren: Beyond Journey's End Season 3", out: "October" },
    { anilist: 199793, title: "Witch Watch Season 2", out: "October" },
    { anilist: 153518, title: "Delicious in Dungeon", out: "S2 in October" },
    { anilist: 140960, title: "Spy x Family", out: "S4 in October" },
    { anilist: 204738, title: "RuriDragon", out: "Fall" },
    { anilist: 181641, title: "Alya Sometimes Hides Her Feelings in Russian Season 2", out: "2027" },
    { anilist: 219282, title: "Bocchi the Rock! Hoshi no Ashiato", out: "2027" },
    { anilist: 221222, title: "Window between us", out: "2027" },
    { anilist: 161645, title: "The Apothecary Diaries" },
    { anilist: 113415, title: "Jujutsu Kaisen" },
    { anilist: 21507, title: "Mob Psycho 100" },
    { anilist: 120377, title: "Cyberpunk: Edgerunners" },
    { anilist: 198188, title: "Tatsuki Fujimoto 17-26" },
    { anilist: 196187, title: "Smoking Behind the Supermarket with You" },
  ],

  // Copied by hand from tracker.gg; see 2026.valorant.ts.
  valorant,
  // English names for the Audio card: the official or published title when there is
  // one, otherwise a translation, or a romanization when that reads better.
  musicNames: {
    結束バンド: "Kessoku Band",
    "アーリャ（CV：上坂すみれ）": "Alya (CV: Sumire Uesaka)",
    "八奈見杏菜（CV: 遠野ひかる）": "Anna Yanami (CV: Hikaru Tono)",
    "小鞠知花（CV: 寺澤百花）": "Chika Komari (CV: Momoka Terasawa)",
    "スピラ・スピカ": "Spira Spica",
    あかせあかり: "Akari Akase",
    フレンズ: "Friends",
    星座になれたら: "If I Could Be a Constellation",
    カラカラ: "Karakara",
    忘れてやらない: "Never Forget",
    なにが悪い: "What Is Wrong With",
    "転がる岩、君に朝が降る": "Rock'n Roll, Morning Light Falls on You",
    センチメンタルクライシス: "Sentimental Crisis",
    アオとキラメキ: "Blue and Sparkle",
    恋ノ行方: "Where Love Is",
    約束: "Promise",
    ムリムリ進化論: "Muri Muri Shinkaron",
    ウィークエンドロール: "Weekend Roll",
    猫じゃらし: "Nekojarashi",
    明日も: "Tomorrow Too",
    ぴ: "Pi",
    メガネを外して: "Lose the Frames",
    "風の中は走るっきゃないっ！": "Gotta Run in the Wind!",
    芽吹くとき: "When It Buds",
    逆様: "Upside Down",
  },
  // Prism instance folders → names on the card. Both GTNH packs count as one.
  instanceNames: {
    "GTNH 2.8.4": "GT New Horizons",
    "GT_New_Horizons_2.9.0_Java_17-26": "GT New Horizons",
  },
  // Public page: no photo here shows a friend's face up close. Location data is stripped.
  irl: [
    {
      day: "2026-04-30",
      title: "Beasiswa Garuda",
      image: "/images/annual/2026/irl/04-30.webp",
    },
    {
      day: "2026-08-31",
      title: "Moved to Shenzhen",
      image: "/images/annual/2026/irl/08-31.webp",
    },
    {
      day: "2026-10-08",
      title: "Went hiking",
      image: "/images/annual/2026/irl/10-08.webp",
    },
    {
      day: "2026-10-18",
      title: "Valorant Champions, Shanghai",
      image: "/images/annual/2026/irl/10-18.webp",
    },
    {
      day: "2026-11-15",
      title: "Went to the beach",
      image: "/images/annual/2026/irl/11-15.webp",
    },
    {
      day: "2026-11-29",
      title: "PPIT Shenzhen emergency",
      image: "/images/annual/2026/irl/11-29.webp",
    },
  ],
}
