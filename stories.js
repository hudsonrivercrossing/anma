// The journal only selects authored scenes. No journal text, player identifier,
// role or score is given to the story renderer.
const scenesByEvent = [
  [
    /截获　/,
    [
      "隔墙有耳",
      "隔壁包厢都在等对方先开口。",
      "谁也没说真话。",
      "倒是我，听见了秘密。",
    ],
    [
      "Thin Walls",
      "Next door, both sides were bluffing.",
      "Neither gave a thing away.",
      "I heard the secret anyway.",
    ],
  ],
  [
    /你背叛，对方背叛/,
    ["保密协议", "我们约好保守秘密。", "我们做到了，", "只瞒住了彼此。"],
    [
      "Strictly Private",
      "We agreed to keep a secret.",
      "We did. From each other.",
      "Somebody else heard it.",
    ],
  ],
  [
    /你合作，对方背叛/,
    [
      "空信封",
      "我把线索推过桌面。",
      "对面也推来了信封。",
      "里面装着车厢里的空气。",
    ],
    [
      "Air Mail",
      "I slid my notes across the table.",
      "An envelope slid back.",
      "It was full of fresh air.",
    ],
  ],
  [
    /你背叛，对方合作/,
    ["礼尚往来", "对面递来诚意。", "我也递过去了。", "只是忘了往信封里装。"],
    [
      "Return Post",
      "They came bearing goodwill.",
      "I brought an envelope.",
      "I forgot the goodwill.",
    ],
  ],
  [
    /已盲换 /,
    [
      "衣帽间",
      "我把旧身份挂在衣帽间。",
      "取回外套的时候，",
      "连口袋里的车票都不认得我。",
    ],
    [
      "The Cloakroom",
      "I checked my old role with my coat.",
      "When I got it back, even the ticket",
      "in my pocket didn’t know me.",
    ],
  ],
  [
    /　保留 /,
    ["原地失踪", "面具还在桌上。", "身份没换。", "怀疑我的理由倒是多了。"],
    [
      "Still Here",
      "The Mask is still on the table.",
      "My role stayed the same.",
      "The looks I got didn’t.",
    ],
  ],
  [
    /你合作，对方合作.*【已知】/,
    [
      "似曾相识",
      "我们郑重地交换了秘密。",
      "翻开笔记，才发现",
      "这段我早就画过重点。",
    ],
    [
      "Déjà Vu",
      "We solemnly exchanged secrets.",
      "I opened my notebook.",
      "I’d already underlined that part.",
    ],
  ],
  [
    /你合作，对方合作/,
    [
      "隧道里的约定",
      "灯灭时，我们约好说真话。",
      "灯亮后，最可疑的事发生了。",
      "我们都守了约。",
    ],
    [
      "Through the Tunnel",
      "In the dark we promised honesty.",
      "Then came the suspicious part.",
      "We both kept our word.",
    ],
  ],
  [
    /抽到面具牌/,
    [
      "车窗倒影",
      "面具在车厢里露了面。",
      "我看了看玻璃里的倒影，",
      "把钢笔换成了铅笔。",
    ],
    [
      "Reflections",
      "A Mask appeared in the carriage.",
      "I looked at the window’s reflection",
      "and traded my pen for a pencil.",
    ],
  ],
  [
    /查验　P\d ≠/,
    [
      "排除法",
      "每划掉一个身份，",
      "我就离真相更近一点。",
      "橡皮擦显然有别的想法。",
    ],
    [
      "By Elimination",
      "Every role I crossed out",
      "brought me closer to the truth.",
      "My eraser had other plans.",
    ],
  ],
  [
    /查验　P\d 是/,
    [
      "对上暗号",
      "名单上的身份终于对上了。",
      "我若无其事地合上笔记。",
      "又忍不住看了一眼。",
    ],
    [
      "A Match",
      "A role on the list clicked.",
      "I casually closed my notebook.",
      "Then I peeked again.",
    ],
  ],
  [
    / 与 P\d 密谈/,
    ["小声点", "他们说话的声音很轻。", "我翻笔记的声音，", "好像有点太响了。"],
    [
      "Hush",
      "They whispered across the aisle.",
      "I turned a page in my notebook.",
      "It seemed a little loud.",
    ],
  ],
  [
    /你破案失败（只错一处）/,
    [
      "末班车",
      "我把五个身份写在纸上。",
      "列车到站的时候，",
      "才发现写错了一个。",
    ],
    [
      "Last Train",
      "I wrote five roles on a slip.",
      "As the train pulled in,",
      "I saw that one was wrong.",
    ],
  ],
  [
    /你破案失败(?!（)/,
    ["抢答", "我举手举得太快。", "话说到一半，", "才发现自己并不确定。"],
    [
      "Too Soon",
      "I raised my hand too fast.",
      "Halfway through my answer",
      "I realised I wasn’t sure.",
    ],
  ],
  [
    /截获　.*（又一条）/,
    [
      "隔墙有耳",
      "两个人交换了谎言。",
      "谁也没有得到答案。",
      "我却听见了两个身份。",
    ],
    [
      "Thin Walls",
      "Two people traded lies.",
      "Neither got an answer.",
      "I heard both of their roles.",
    ],
  ],
  [
    /^终　只差提交/,
    ["到站铃", "答案已经写好。", "我正要举手，", "到站铃先响了。"],
    [
      "The Bell",
      "I had the answer written down.",
      "I was raising my hand",
      "when the arrival bell rang.",
    ],
  ],
  [
    /^$/,
    ["夜车", "列车驶进夜色。", "车票上写着目的地，", "偏偏没写，谁值得相信。"],
    [
      "Night Service",
      "The train pulled into the night.",
      "My ticket named the destination.",
      "It did not say who to trust.",
    ],
  ],
];
// Rewrite the seat's own entries so authored scenes can match them. The
// markers never reach the card. Only the scene they select does.
function personalLog(log, seat, extra = {}) {
  const own = "　P" + (seat + 1) + " 破案失败";
  // The journal is newest first, and a leak is written straight after the
  // whisper that caused it. Two leaks only belong to one whisper when no
  // other whisper is announced between them.
  let streak = 0;
  const lines = log
    .slice()
    .reverse()
    .map((entry) => {
      if (/ 与 P\d 密谈/.test(entry)) streak = 0;
      if (entry.includes(own))
        return entry.replace(
          own,
          "　你破案失败" + (extra.offByOne ? "（只错一处）" : ""),
        );
      if (entry.includes("截获　"))
        return ++streak > 1 ? entry + "（又一条）" : entry;
      return entry;
    })
    .reverse();
  if (extra.oneLeft) lines.unshift("终　只差提交");
  return lines;
}
function storyOptions(log) {
  let choices = scenesByEvent
    .slice(0, -1)
    .filter(([pattern]) => log.some((entry) => pattern.test(entry)));
  const weight = ([re]) =>
    /你破案失败/.test(re.source)
      ? 7
      : /又一条/.test(re.source)
        ? 6
        : /只差提交/.test(re.source)
          ? 5.5
          : /截获/.test(re.source)
            ? 5
            : /盲换/.test(re.source)
              ? 4
              : /背叛/.test(re.source)
                ? 3
                : 1;
  if (choices.some(([re]) => /又一条/.test(re.source)))
    choices = choices.filter(([re]) => re.source !== "截获　");
  choices.sort((a, b) => weight(b) - weight(a));
  return choices.length ? choices : [scenesByEvent.at(-1)];
}
// One stamp per scene, in the order of scenesByEvent. Same grid and drawing
// language as the role emblems: solid shapes, cut-outs, one gap, stroked limbs.
// A story card shows its stamp, so each scene is something to collect.
const storyStamps = [
  // 隔墙有耳
  {
    solid: "",
    limbs:
      "M21 27C21 16 28 9 36 9C45 9 51 16 51 25C51 34 44 37 42 44C40 52 38 56 32 56C27 56 24 52 24 48M30 28C30 23 33 21 36 21C39 21 42 23 42 27C42 31 37 32 36 37",
    lw: 5.5,
  },
  // 保密协议
  {
    solid:
      "M16 30H48Q52 30 52 34V54Q52 58 48 58H16Q12 58 12 54V34Q12 30 16 30Z",
    cut: "M32 38a4.2 4.2 0 1 1 -.01 0ZM30 44H34V52H30Z",
    limbs: "M22 30V20C22 12 28 7 34 7C40 7 46 12 46 19",
    lw: 5.5,
  },
  // 空信封
  {
    solid: "M10 16H54Q58 16 58 20V46Q58 50 54 50H10Q6 50 6 46V20Q6 16 10 16Z",
    gap: "M8 19 32 37 56 19",
    gw: 3.4,
  },
  // 礼尚往来
  {
    solid: "M10 30H54V54Q54 58 50 58H14Q10 58 10 54ZM6 19H58V27H6Z",
    gap: "M32 19V58",
    gw: 4.5,
    limbs: "M32 19C25 5 12 10 21 19M32 19C39 5 52 10 43 19",
    lw: 4.5,
  },
  // 衣帽间
  {
    solid: "",
    limbs: "M32 23C32 18 38 18 38 13C38 8 32 6 28 10M32 23 7 46H57Z",
    lw: 5.5,
  },
  // 原地失踪
  {
    solid:
      "M6 21C16 17 24 19 32 24C40 19 48 17 58 21C60 34 54 45 44 45C38 45 35 39 32 39C29 39 26 45 20 45C10 45 4 34 6 21Z",
    cut: "M13 28Q20 23 27 30Q20 35 13 28ZM51 28Q44 23 37 30Q44 35 51 28Z",
  },
  // 似曾相识
  {
    solid:
      "M5 14C15 10 26 12 32 18C38 12 49 10 59 14V50C49 46 38 48 32 54C26 48 15 46 5 50Z",
    gap: "M32 19V53M13 23Q20 22 26 26M13 32Q20 31 26 35",
    gw: 3,
  },
  // 隧道里的约定
  {
    solid: "M7 57V30C7 16 18 6 32 6C46 6 57 16 57 30V57Z",
    cut: "M20 57V33C20 25 25 19 32 19C39 19 44 25 44 33V57Z",
    limbs: "M29 57 31 40M35 57 33 40",
    lw: 2.6,
  },
  // 车窗倒影
  {
    solid: "M12 9H52Q57 9 57 14V50Q57 55 52 55H12Q7 55 7 50V14Q7 9 12 9Z",
    cut: "M15 41 37 15H45L15 51ZM31 51 51 27V37L39 51Z",
  },
  // 排除法
  {
    solid: "M14 7H50Q57 7 57 14V50Q57 57 50 57H14Q7 57 7 50V14Q7 7 14 7Z",
    gap: "M21 21 43 43M43 21 21 43",
    gw: 5.5,
  },
  // 对上暗号
  {
    solid: "M32 6a26 26 0 1 1 -.01 0Z",
    gap: "M19 33 28 42 46 23",
    gw: 5.5,
  },
  // 小声点
  {
    solid:
      "M12 9H52Q58 9 58 15V39Q58 45 52 45H31L18 58V45H12Q6 45 6 39V15Q6 9 12 9Z",
    cut: "M19 23.5a3.6 3.6 0 1 1 -.01 0ZM32 23.5a3.6 3.6 0 1 1 -.01 0ZM45 23.5a3.6 3.6 0 1 1 -.01 0Z",
  },
  // 末班车
  {
    solid: "M32 6a26 26 0 1 1 -.01 0Z",
    gap: "M32 15V32L45 39",
    gw: 5,
  },
  // 抢答
  {
    solid:
      "M24 58V35L18 27C15.5 23.5 20 20 23 23.5L27 28V12C27 8 33 8 33 12V26H35V8C35 4 41 4 41 8V26H43V12C43 8 49 8 49 12V40C49 52 44 58 36 58Z",
  },
  // 隔墙有耳，两个身份
  {
    solid: "",
    limbs:
      "M27 27C27 16 34 9 42 9C51 9 57 16 57 25C57 34 50 37 48 44C46 52 44 56 38 56C33 56 30 52 30 48M36 28C36 23 39 21 42 21C45 21 48 23 48 27C48 31 43 32 42 37M9 18C4 26 4 36 9 44M17 23C14 28 14 34 17 39",
    lw: 5,
  },
  // 到站铃
  {
    solid:
      "M32 6C34 6 36 8 36 10C45 12 50 20 50 30V42L56 50H8L14 42V30C14 20 19 12 28 10C28 8 30 6 32 6ZM25 54H39C39 58 36 61 32 61C28 61 25 58 25 54Z",
  },
  // 夜车
  {
    solid: "M32 6a26 26 0 1 1 -.01 0Z",
    cut: "M43 3a23 23 0 1 1 -.01 0Z",
  },
];
// The home link to the album needs the scene list above.
if (typeof showAlbumLink === "function") showAlbumLink();
