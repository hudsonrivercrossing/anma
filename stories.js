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
