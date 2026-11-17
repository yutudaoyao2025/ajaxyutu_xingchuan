/**
 * 成长数据：技术栈分组、时间线、文章推荐
 * v6.0：技能区去掉熟练度自评，只按方向分组陈列技术栈（用户要求）
 * v6.1：双语字段用 Localized
 */
import type { Localized } from "@/lib/i18n/config";

export type SkillGroup = { name: Localized; skills: string[] };

export const skillGroups: SkillGroup[] = [
  {
    name: { zh: "前端", en: "Frontend" },
    skills: ["React / Next.js", "TypeScript", "Tailwind CSS", "Vue / UniApp"],
  },
  {
    name: { zh: "后端", en: "Backend" },
    skills: ["Java / Spring Boot", "MySQL", "RESTful API design"],
  },
  {
    name: { zh: "工程化", en: "Engineering" },
    skills: ["Git / GitHub", "Vite / build tuning", "Figma / design handoff"],
  },
  {
    name: { zh: "计算机基础", en: "CS fundamentals" },
    skills: ["Data structures & algorithms", "Operating systems", "Computer networks"],
  },
];

export type TimelineItem = {
  date: string;
  title: Localized;
  description: Localized;
  tag: Localized;
};

export const timeline: TimelineItem[] = [
  {
    date: "2025.09",
    title: { zh: "入学江西水利电力大学", en: "Enrolled at JXUWRE" },
    description: {
      zh: "数据科学与大数据技术专业，从前端与 uniCloud 开始接触工程开发。",
      en: "Data Science & Big Data Technology major; first touched engineering through frontend and uniCloud.",
    },
    tag: { zh: "起点", en: "Origin" },
  },
  {
    date: "2025.10",
    title: { zh: "加入 IB 信息协同实验室", en: "Joined the IB Lab" },
    description: {
      zh: "进入智慧水利江西省重点实验室，从前端学起，第一次经历完整的工程化协作。",
      en: "Entered the Smart Water Conservancy Key Lab of Jiangxi; started from frontend and first experienced full engineering collaboration.",
    },
    tag: { zh: "成长", en: "Growth" },
  },
  {
    date: "2026.09",
    title: { zh: "转入计科，转向全栈", en: "Transferred to CS, pivoted to full-stack" },
    description: {
      zh: "大二转入计算机科学与技术专业，从前端转向全栈开发，担任实验室 25 级负责人；立志精通 Java，目标直接就业。",
      en: "Transferred to Computer Science as a sophomore and pivoted from frontend to full-stack; now leading the lab's class-of-2025 cohort. Aiming for Java mastery and direct employment.",
    },
    tag: { zh: "方向", en: "Direction" },
  },
  {
    date: "2026.09.30",
    title: { zh: "构建「星川」", en: "Building XingChuan" },
    description: {
      zh: "用 Next.js 16 重构个人博客，沉淀设计系统与工程化方法论，维护中。",
      en: "Rebuilt the personal blog on Next.js 16, distilling a design system and engineering methodology. Ongoing.",
    },
    tag: { zh: "进行中", en: "Ongoing" },
  },
];

/**
 * 诗词推荐（关于页 READING 区，v6.1 取代原「最近在做」）
 *
 * 每条含标题、作者、正文（按句分行）与创作背景，点击后在屏幕中央弹窗展示。
 * 原文依据人民网党史频道（dangshi.people.com.cn / politics.people.com.cn）
 * 校核，保留通行标点与断句。
 *
 * v7.0：lines 改为 Localized<string[]>，中文保留原作，英文提供译句，
 *       保证双语站点切换语言时弹窗内容同步。
 */
export type ReadingItem = {
  title: Localized;
  author: Localized;
  /** 创作年份（等宽标注） */
  year: string;
  /** 正文，一行一句 */
  lines: { zh: string[]; en: string[] };
  /** 创作背景 */
  background: Localized;
};

export const readingList: ReadingItem[] = [
  {
    title: { zh: "忆秦娥 · 娄山关", en: "Qinyuan Yuan · Loushan Pass" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1935",
    lines: {
      zh: [
        "西风烈，长空雁叫霜晨月。",
        "霜晨月，马蹄声碎，喇叭声咽。",
        "雄关漫道真如铁，而今迈步从头越。",
        "从头越，苍山如海，残阳如血。",
      ],
      en: [
        "The west wind fierce, wild geese cry under the frosty dawn moon.",
        "Frosty dawn moon — hoofbeats scattered, bugles choked.",
        "The strong pass stands like iron, yet we cross it from the start again.",
        "Crossing again: green hills like a sea, the setting sun like blood.",
      ],
    },
    background: {
      zh: "1935 年 2 月，红军攻克娄山关后所作。遵义会议确立转折，词中「从头越」既是翻越雄关，也是革命道路重新出发的写照。",
      en: "Written in February 1935 after the Red Army took Loushan Pass. Following the Zunyi Conference, 'crossing from the start again' describes both the mountain pass and a new beginning on the revolutionary road.",
    },
  },
  {
    title: { zh: "七律 · 人民解放军占领南京", en: "Qi Lü · The PLA Captures Nanjing" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1949",
    lines: {
      zh: [
        "钟山风雨起苍黄，百万雄师过大江。",
        "虎踞龙盘今胜昔，天翻地覆慨而慷。",
        "宜将剩勇追穷寇，不可沽名学霸王。",
        "天若有情天亦老，人间正道是沧桑。",
      ],
      en: [
        "Storm and rain rise over Bell Mountain, a million warriors cross the Great River.",
        "Tiger-crouched, dragon-coiled, today surpasses of old; heaven and earth overturned, stirring and grand.",
        "Use remaining courage to pursue the cornered foe; do not bargain for fame like the Conqueror.",
        "Were heaven sentient, it too would grow old — the way of the world is change.",
      ],
    },
    background: {
      zh: "1949 年 4 月渡江战役解放南京后所作。末联「人间正道是沧桑」以哲思收束，被视为全诗的点睛之笔。",
      en: "Written after the Crossing the Yangtze Campaign liberated Nanjing in April 1949. The couplet on 'the way of the world is change' closes the poem with philosophical weight.",
    },
  },
  {
    title: { zh: "浪淘沙 · 北戴河", en: "Langtaosha · Beidaihe" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1954",
    lines: {
      zh: [
        "大雨落幽燕，白浪沧海，秦皇岛外打鱼船。",
        "一片汪洋都不见，知向谁边？",
        "往事越千年，魏武挥鞭，东临碣石有遗篇。",
        "萧瑟秋风今又是，换了人间。",
      ],
      en: [
        "Heavy rain falls on Youyan, white waves on the sea, fishing boats off Qinhuangdao.",
        "Lost in the boundless ocean — where have they gone?",
        "A thousand years back the Wei emperor whipped his horse east to Jieshi, leaving a song behind.",
        "The autumn wind is bleak again — but the world has changed.",
      ],
    },
    background: {
      zh: "1954 年夏作于北戴河。由眼前海景追怀曹操《观沧海》，以「换了人间」作结，对比古今、气象阔大。",
      en: "Written in the summer of 1954 at Beidaihe. Gazing at the sea, the poet recalls Cao Cao's 'Viewing the Ocean' and closes with 'the world has changed' — a vast contrast between past and present.",
    },
  },
  {
    title: { zh: "到韶山", en: "At Shaoshan" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1959",
    lines: {
      zh: [
        "别梦依稀咒逝川，故园三十二年前。",
        "红旗卷起农奴戟，黑手高悬霸主鞭。",
        "为有牺牲多壮志，敢教日月换新天。",
        "喜看稻菽千重浪，遍地英雄下夕烟。",
      ],
      en: [
        "Parting dreams dim — I curse the fleeting years, my old home thirty-two years ago.",
        "Red flags raised the serfs' halberds, dark hands hung the tyrant's whip high.",
        "Because of sacrifice, loftier resolve — daring to make sun and moon change the sky.",
        "Glad to see grain waves a thousand layers deep, heroes everywhere descending through evening mist.",
      ],
    },
    background: {
      zh: "1959 年 6 月重返韶山，阔别三十二年后写下。尾联以丰收景象收束，「敢教日月换新天」流传最广。",
      en: "Written in June 1959 on a return to Shaoshan after thirty-two years. The final couplet closes on a harvest scene; 'daring to make sun and moon change the sky' is the best-known line.",
    },
  },
  {
    title: { zh: "卜算子 · 咏梅", en: "Busuanzi · Ode to the Plum Blossom" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1961",
    lines: {
      zh: [
        "风雨送春归，飞雪迎春到。",
        "已是悬崖百丈冰，犹有花枝俏。",
        "俏也不争春，只把春来报。",
        "待到山花烂漫时，她在丛中笑。",
      ],
      en: [
        "Wind and rain see spring off, flying snow ushers spring in.",
        "Already a hundred feet of ice on the cliff, yet a flowering branch blooms sweet.",
        "Sweet, it does not compete for spring — it only heralds spring's arrival.",
        "When mountain flowers blaze in full, she smiles among them.",
      ],
    },
    background: {
      zh: "1961 年 12 月作，反用陆游同调咏梅意境。写梅花报春而不争春，格调昂扬豁达。",
      en: "Written in December 1961, reversing the mood of Lu You's poem on the same tune. The plum heralds spring without competing for it — buoyant and magnanimous in tone.",
    },
  },
  {
    title: { zh: "满江红 · 和郭沫若同志", en: "Man Jiang Hong · Reply to Comrade Guo Moruo" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1963",
    lines: {
      zh: [
        "小小寰球，有几个苍蝇碰壁。",
        "嗡嗡叫，几声凄厉，几声抽泣。",
        "蚂蚁缘槐夸大国，蚍蜉撼树谈何易。",
        "正西风落叶下长安，飞鸣镝。",
        "多少事，从来急；天地转，光阴迫。",
        "一万年太久，只争朝夕。",
        "四海翻腾云水怒，五洲震荡风雷激。",
        "要扫除一切害人虫，全无敌。",
      ],
      en: [
        "On this small globe, a few flies knock against the wall.",
        "Buzzing — now shrill, now sobbing.",
        "Ants on a locust-tree boast a great realm; a mayfly shaking a tree — how easy is that?",
        "As west wind strips leaves over Chang'an, the whistling arrow flies.",
        "So many things, always urgent; heaven and earth turn, time presses.",
        "Ten thousand years is too long — seize the day, seize the hour.",
        "Four seas churn in the fury of cloud and water; five continents shake with storm and thunder.",
        "Sweep away every pest — and there is no foe we cannot defeat.",
      ],
    },
    background: {
      zh: "1963 年 1 月作，和郭沫若《满江红》。“一万年太久，只争朝夕”成为传诵名句，也是全词昂扬节奏的高点。",
      en: "Written in January 1963 in reply to Guo Moruo's 'Man Jiang Hong'. 'Ten thousand years is too long — seize the day' became the most quoted line and the rhythmic high point of the poem.",
    },
  },
  {
    title: { zh: "清平乐 · 六盘山", en: "Qingping Yue · Mount Liupan" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1935",
    lines: {
      zh: [
        "天高云淡，望断南飞雁。",
        "不到长城非好汉，屈指行程二万。",
        "六盘山上高峰，红旗漫卷西风。",
        "今日长缨在手，何时缚住苍龙？",
      ],
      en: [
        "The sky high, the clouds thin, I gaze till the southbound geese vanish.",
        "Who has never been to the Great Wall is not a true man — counting on my fingers, twenty thousand li traveled.",
        "High on Mount Liupan, red flags roll freely in the west wind.",
        "Today the long cord is in our hands — when shall we bind the Azure Dragon?",
      ],
    },
    background: {
      zh: "1935 年 10 月，红军翻越六盘山、长征将尽时所作。「不到长城非好汉」出自此词。",
      en: "Written in October 1935 as the Red Army crossed Mount Liupan near the end of the Long March. 'Who has never been to the Great Wall is not a true man' comes from this poem.",
    },
  },
  {
    title: { zh: "清平乐 · 会昌", en: "Qingping Yue · Huichang" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1934",
    lines: {
      zh: [
        "东方欲晓，莫道君行早。",
        "踏遍青山人未老，风景这边独好。",
        "会昌城外高峰，颠连直接东溟。",
        "战士指看南粤，更加郁郁葱葱。",
      ],
      en: [
        "Dawn approaches the east — do not say you set out too early.",
        "Treading all the green hills, a man is not old; the scenery here is finest of all.",
        "The high peak outside Huichang, ridge on ridge reaching the eastern sea.",
        "Soldiers point toward southern Guangdong — even richer in verdant green.",
      ],
    },
    background: {
      zh: "1934 年夏作于会昌，是长征出发前在中央苏区的最后一首词。「踏遍青山人未老，风景这边独好」广为传诵。",
      en: "Written in the summer of 1934 at Huichang, the last poem from the Central Soviet before the Long March. 'Treading all the green hills, a man is not old' is widely recited.",
    },
  },
  {
    title: { zh: "十六字令三首", en: "Shiliuzi Ling · Three Poems" },
    author: { zh: "毛泽东", en: "Mao Zedong" },
    year: "1934—1935",
    lines: {
      zh: [
        "山，快马加鞭未下鞍。惊回首，离天三尺三。",
        "山，倒海翻江卷巨澜。奔腾急，万马战犹酣。",
        "山，刺破青天锷未残。天欲堕，赖以拄其间。",
      ],
      en: [
        "Mountains! Whipping the swift horse, I never leave the saddle. Startled, I look back — three feet three from heaven.",
        "Mountains! Toppling seas, overturning rivers, rolling huge waves. Rushing on — ten thousand horses still in the thick of battle.",
        "Mountains! Piercing the blue sky, their edges unblunted. Were heaven to fall, on them it would rest.",
      ],
    },
    background: {
      zh: "长征途中所作三首小令，以「山」为题，写行军之险与红军之志。三联层层递进，末首以擎天之柱作结。",
      en: "Three short lyrics written during the Long March. Each takes 'mountains' as its subject, moving from the peril of the march to the soldiers' resolve; the last ends on mountains as pillars holding up the sky.",
    },
  },
];
