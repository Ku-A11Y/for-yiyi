/**
 * ============================================================
 * 🎄 祎祎专属 · 梦幻粉白圣诞树 配置文件（库鑫定制版）
 * ------------------------------------------------------------
 * 所有昵称、10 张精选照片、4 封真诚情书与 4 份礼盒文案均集中于此
 * ============================================================
 */

export const GIFT_CONFIG = {
  // 收礼人与送礼人（12.23 为认识第 225 天，12.24 平安夜明晚送出当天为第 226 天）
  recipientName: '祎祎',
  senderName: '库鑫',
  daysKnown: 226,
  heroTitle: 'Merry Christmas',
  heroSubtitle: '点击树间照片、情书与礼盒 · 拖动旋转欣赏',
  openingTitle: '为你点亮一棵圣诞树',
  openingSubtitle: '轻点任意处开始 · 建议打开声音',
  openingTag: 'To 祎祎 · From 库鑫',
  storyMerrySub: '认识你的第 226 天 · 平安夜快乐，祎祎',

  // 留空默认使用内置「圣诞经典八音盒串烧」，加载快且零断链风险
  customMusicUrl: '',

  // 9 张专属精选照片（按用户 1~9 命名精准定制标题与走心配文）
  photos: [
    {
      id: 'photo-1',
      url: './photos/01.jpg',
      title: '生病休息中的你',
      date: 'NO. 01',
      caption: '不舒服的时候就乖乖闭眼多睡一会儿，什么事都先放一边，我会一直守着你慢慢好起来。',
      palette: ['#ffd1e8', '#89a8f5', '#fff2cc'],
      motif: 'lanterns',
    },
    {
      id: 'photo-2',
      url: './photos/02.jpg',
      title: '鼻尖上的小痘痘',
      date: 'NO. 02',
      caption: '连鼻尖冒出的这颗小痘痘都很可爱，不过还是希望它早点乖乖消掉，别打扰祎祎的好心情。',
      palette: ['#ffb8dc', '#5f7ee6', '#ffe9c6'],
      motif: 'sunset',
    },
    {
      id: 'photo-3',
      url: './photos/03.jpg',
      title: '浓妆惊艳的祎祎',
      date: 'NO. 03',
      caption: '平时清清淡淡已经很好看了，偶尔化个浓妆靠在毛绒领子里，还是会被你一秒惊艳到。',
      palette: ['#f9c2e0', '#3d58b8', '#fff0b3'],
      motif: 'snowtown',
    },
    {
      id: 'photo-4',
      url: './photos/04.jpg',
      title: '自己动手剪的刘海',
      date: 'NO. 04',
      caption: '哈哈，自己上手剪的刘海其实一点也不翻车，反而多了一点呆萌可爱的味道，怎么看都顺眼。',
      palette: ['#ffc7e2', '#708be8', '#fff5d6'],
      motif: 'cocoa',
    },
    {
      id: 'photo-5',
      url: './photos/05.jpg',
      title: '阳光下的祎祎',
      date: 'NO. 05',
      caption: '那天阳光刚好落在发梢和衣肩上，你轻轻往旁边看了一眼，那一刻连风都跟着温柔起来。',
      palette: ['#f8d0eb', '#4d6cd6', '#ffffff'],
      motif: 'snowfall',
    },
    {
      id: 'photo-6',
      url: './photos/06.jpg',
      title: '出发去做社区任务',
      date: 'NO. 06',
      caption: '认真去做社区任务前还不忘元气满满地比个耶，做什么都很认真的祎祎，真的很闪闪发光。',
      palette: ['#ffbddc', '#697be0', '#ffecc2'],
      motif: 'starlight',
    },
    {
      id: 'photo-7',
      url: './photos/07.jpg',
      title: '加班后的新发型微笑',
      date: 'NO. 07',
      caption: '加了那么久的班明明已经很累了，还是强打起精神给我看你的新卷发。新发型很好看，但更心疼辛苦的你，以后累了就靠过来歇歇。',
      palette: ['#f5b8df', '#2d4ba6', '#ffefba'],
      motif: 'fireworks',
    },
    {
      id: 'photo-8',
      url: './photos/08.jpg',
      title: '可爱满分的瞬间',
      date: 'NO. 08',
      caption: '实在想不出什么华丽的词，翻到这张托着脸笑起来的照片，脑子里就只剩下“可爱可爱”四个字。',
      palette: ['#ffcde6', '#4667cc', '#fff3cf'],
      motif: 'couple',
    },
    {
      id: 'photo-9',
      url: './photos/09.jpg',
      title: '新手机 · 美美回重庆逛街',
      date: '2026 · 12 · 24',
      caption: '换了新手机果然清晰得像开了高光，美美地回重庆逛街去吧——想买的衣服、想吃的日料，往后每一趟我都陪你。',
      palette: ['#f8c4e4', '#5b72d4', '#fff0c8'],
      motif: 'starlight',
    },
  ],

  // 4 封玫瑰金火漆情书信封（真诚克制日常温柔 · 库鑫写给祎祎）
  letters: [
    {
      id: 'letter-1',
      tag: 'LETTER 01 · 第 226 天',
      title: '致认识第 226 天的祎祎',
      salutation: '祎祎：',
      paragraphs: [
        '算了一下，到今天刚好是我们认识的第 226 天。',
        '平时嘴上没那么会说漂亮话，所以偷偷做了这棵粉白圣诞树送你。树上挂着我一直珍藏的几张照片，树底也藏了给你的两份小礼物。',
        '226 天不算太长，但足够让我确定，有你在身边的日子，确实比以前开心太多了。',
      ],
      signature: '库鑫',
      date: '认识你的第 226 天',
    },
    {
      id: 'letter-2',
      tag: 'LETTER 02 · 日常烟火',
      title: '喜欢和你虚度的时光',
      salutation: '祎祎：',
      paragraphs: [
        '其实我很喜欢一起打两把英雄联盟，顺风一起笑、逆风互相兜底，哪怕战绩偶尔不太好看，跟你玩也永远是最放松的事。',
        '希望明年圣诞可以陪你慢慢逛街，看你挑到喜欢的东西时眼睛亮起来的样子；逛累了就去吃顿日料，只要你喜欢，我都陪你慢慢吃。',
      ],
      signature: '随时等你开黑的库鑫',
      date: 'Daily Notes',
    },
    {
      id: 'letter-3',
      tag: 'LETTER 03 · 树底惊喜',
      title: '藏在礼盒里的两份小心意',
      salutation: '祎祎：',
      paragraphs: [
        '树底的丝绒礼盒里，藏着两份现实里准备寄给你的小礼物——一把温柔的气垫梳，和一本崭新的新年日历。',
        '气垫梳是希望早晚梳头的时候，能替我好好照顾你的长发，顺便梳走一整天的小疲惫；新年日历是想陪你一页页翻过即将到来的 2027，把以后一起逛的街、吃的日料、赢下的每一局游戏，全都记在里面。',
      ],
      signature: '库鑫',
      date: 'Christmas Gift',
    },
    {
      id: 'letter-4',
      tag: 'LETTER 04 · 下一个四季',
      title: '祝你顺遂，也祝我们',
      salutation: '祎祎：',
      paragraphs: [
        '新的一年很快就要来了，希望你少一点烦恼、多一点开心，喜欢的衣服都能买到，想吃的日料随时能吃上，每天都能睡个安稳觉。',
        '以后不管忙不忙、天冷不冷，你回头的时候我都会在。圣诞快乐，往后还有好多好多个圣诞，我们慢慢走。',
      ],
      signature: '一直偏爱你的库鑫',
      date: '2026.12.24',
    },
  ],

  // 树底 4 份礼盒与 3D 小模型配置（现实礼物 ① 气垫梳 + 现实礼物 ② 新年日历）
  gifts: [
    {
      id: 'gift-comb',
      modelType: 'comb', // 专属 3D 迷你模型：樱花粉珠光气垫梳
      badge: '现实圣诞礼 ① · 正在奔向你',
      name: '柔光樱花气垫梳',
      subtitle: 'Silky Pink Cushion Brush',
      description:
        '希望这把轻柔的小梳子，早晚都能替我好好打理你的长发，把一整天的小累和小情绪都顺顺当当梳走。',
      tip: '实物礼物已为你准备好，圣诞拆箱见',
      accentColor: '#ffb7d5',
    },
    {
      id: 'gift-calendar',
      modelType: 'calendar', // 专属 3D 迷你模型：2027 粉金台式新年日历
      badge: '现实圣诞礼 ② · 正在奔向你',
      name: '2027 专属新年日历',
      subtitle: 'New Year Desk Calendar · 2027',
      description:
        '一页一页翻过去，都是崭新的日子。希望 2027 年的三百六十五天，里面的开心瞬间和纪念日，都能有我陪你一起填满。',
      tip: '和气垫梳一起正在奔向你，明年继续多多指教',
      accentColor: '#f6c778',
    },
    {
      id: 'gift-date',
      modelType: 'box-pink',
      badge: '圣诞专属彩蛋礼盒',
      name: '随时召唤库鑫通票',
      subtitle: 'Chat · Late Night · ARAM Duo',
      description:
        '凭此券可随时召唤库鑫：陪你聊天、熬夜、外加无限次英雄联盟大乱斗保驾护航。',
      tip: '有效期：永远有效，随时兑现',
      accentColor: '#ff9ec8',
    },
    {
      id: 'gift-star',
      modelType: 'box-gold',
      badge: '圣诞星空祝福礼盒',
      name: '第 226 天的星光纪念',
      subtitle: 'Day 226 · Starlight Keepsake',
      description:
        '把今晚这棵圣诞树和漫天雪光都留给你，愿祎祎往后每一天都自在顺遂，想要的美好都会如期而至。',
      tip: '点击底栏「星河绽放」，九帧回忆会在夜空里缓缓展开',
      accentColor: '#ffe3a8',
    },
  ],
};
