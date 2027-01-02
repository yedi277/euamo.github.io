/* PatchPlayer 内置数据快照（推荐歌单 / 歌单分类）
 * 仅在接口不可用或 file:// 直接打开时兜底展示；由 index.html 在 assets/app.js 之前引入。
 * 变量：PP_RECOMMEND_PLAYLISTS（本周最热）、PP_CATALOG_SNAPSHOT（歌单分类与列表）。
 */
/* ===================== 内置数据快照（file:// 直接打开时零请求展示） ===================== */
/* 本周最热音乐（项目首页 /personalized 推荐歌单内置快照，file:// 打开时零请求展示） */
var PP_RECOMMEND_PLAYLISTS = [
    {
        "id": 14068942964,
        "name": "oiia猫 - 猫梗/猫圈热曲大赏",
        "picUrl": "https://p3.music.126.net/m30TrfFiKGKU9J0GfO7Ojg==/109951171972062999.jpg",
        "playCount": 38836,
        "copywriter": ""
    },
    {
        "id": 14049111929,
        "name": "【低音】哈曼卡顿专属歌曲",
        "picUrl": "https://p3.music.126.net/B6f09Sc_USGgEOhfiIk5qw==/109951172037537772.jpg",
        "playCount": 1133694,
        "copywriter": ""
    },
    {
        "id": 14049111712,
        "name": "那些听不腻的民谣",
        "picUrl": "https://p4.music.126.net/xHS-KOR1iqxr72UJPYC6OQ==/109951171972206388.jpg",
        "playCount": 178637,
        "copywriter": ""
    },
    {
        "id": 14068522269,
        "name": "经典粤语|不是老歌好听了，而是都有故事了",
        "picUrl": "https://p4.music.126.net/GvpNc1vvoVJP-bOcEwc-Yw==/109951171972177570.jpg",
        "playCount": 30436,
        "copywriter": ""
    },
    {
        "id": 14063254342,
        "name": "爱一个人先爱她多变的天气",
        "picUrl": "https://p3.music.126.net/G22O1KZPZO9Urqc1BtJ9SA==/109951171972102040.jpg",
        "playCount": 1431119,
        "copywriter": ""
    },
    {
        "id": 14060893968,
        "name": "华语|开车路上必听经典歌曲",
        "picUrl": "https://p3.music.126.net/GeJ0rhwjdj9cGKfXdgNHqA==/109951171972190230.jpg",
        "playCount": 341832,
        "copywriter": ""
    },
    {
        "id": 8457651555,
        "name": "R&B·沉沦于蓝色梦乡 慵懒吐出夕阳",
        "picUrl": "https://p3.music.126.net/ZbusI83eht-TVtT6mY2mXw==/109951171971992404.jpg",
        "playCount": 1022042,
        "copywriter": ""
    },
    {
        "id": 9164024690,
        "name": "如果你也喜欢华晨宇",
        "picUrl": "https://p4.music.126.net/XUvIWipPR41G1SfVbLtAPA==/109951171971988275.jpg",
        "playCount": 35471,
        "copywriter": ""
    },
    {
        "id": 14068942822,
        "name": "【节奏控】独辟蹊径，勇攀高峰",
        "picUrl": "https://p3.music.126.net/Zm0z1EuQEZcFskfG8DcJpw==/109951171972202048.jpg",
        "playCount": 20225,
        "copywriter": ""
    },
    {
        "id": 10131445202,
        "name": "深度学习绝配：考前自习必备BGM",
        "picUrl": "https://p3.music.126.net/jSC4XCBPIl76AF9pGdxKww==/109951173295921024.jpg",
        "playCount": 126158,
        "copywriter": ""
    },
    {
        "id": 14060654164,
        "name": "黑怕/HipHop歌单（更新中）",
        "picUrl": "https://p4.music.126.net/FiKDFrTUrR8_8-vp5KCOvA==/109951171972046812.jpg",
        "playCount": 21658,
        "copywriter": ""
    },
    {
        "id": 14060780451,
        "name": "滚石唱片 | 传统唱片带来90年代的辉煌乐坛",
        "picUrl": "https://p4.music.126.net/d6rPfaWcRBlupVFMNdYrXw==/109951171972166261.jpg",
        "playCount": 76631,
        "copywriter": ""
    },
    {
        "id": 10085361140,
        "name": "步行回家的二十分钟全靠歌放松",
        "picUrl": "https://p3.music.126.net/HyIJgWEe9QDGsl-c343tbg==/109951174460763372.jpg",
        "playCount": 5210011,
        "copywriter": ""
    },
    {
        "id": 7487855040,
        "name": "键盘声此起彼伏，耳机藏着我的松弛",
        "picUrl": "https://p3.music.126.net/mvZKzEhuyJfNRRA555ECWA==/109951174399300088.jpg",
        "playCount": 739565,
        "copywriter": ""
    },
    {
        "id": 5019223500,
        "name": "百听不厌的歌曲集，moda nahxilar",
        "picUrl": "https://p3.music.126.net/PgKxJZFqxHlLgnOshi1hUw==/109951172522214123.jpg",
        "playCount": 1596688,
        "copywriter": ""
    },
    {
        "id": 8076193745,
        "name": "你不听DJ，你也不懂我的心",
        "picUrl": "https://p4.music.126.net/sYlHAP4VSewlWVeimJ4CPA==/109951168248719153.jpg",
        "playCount": 719332,
        "copywriter": ""
    },
    {
        "id": 6829713162,
        "name": "最好听的歌曲精选",
        "picUrl": "https://p3.music.126.net/HQ5BkMPSqVBgCzV29YSyqQ==/109951170621905659.jpg",
        "playCount": 2129375,
        "copywriter": ""
    },
    {
        "id": 8042818875,
        "name": "蛋仔派对---巅峰高玩必听音乐（持续更新）",
        "picUrl": "https://p4.music.126.net/mPoRcHFTR63sZOSKShaYAw==/109951168314514262.jpg",
        "playCount": 695993,
        "copywriter": ""
    }
];

/* 首页-歌单内置快照（file:// 直接打开时展示默认分类，http 下动态刷新并支持分类切换） */
var PP_CATALOG_SNAPSHOT = {
    "cats": [
        "每日推荐",
        "综艺",
        "流行",
        "怀旧",
        "清晨",
        "华语",
        "影视原声",
        "摇滚",
        "夜晚",
        "清新",
        "欧美",
        "ACG",
        "民谣",
        "学习",
        "浪漫",
        "儿童",
        "日语",
        "工作",
        "校园",
        "电子",
        "韩语",
        "游戏",
        "午休",
        "粤语",
        "伤感",
        "舞曲",
        "治愈",
        "下午茶",
        "说唱",
        "70后",
        "地铁",
        "轻音乐",
        "放松",
        "80后",
        "驾车",
        "爵士",
        "孤独",
        "90后",
        "乡村",
        "感动",
        "运动",
        "网络歌曲",
        "旅行",
        "兴奋",
        "R&B/Soul",
        "KTV",
        "古典",
        "快乐",
        "经典",
        "散步",
        "翻唱",
        "民族",
        "酒吧",
        "安静",
        "英伦",
        "思念",
        "吉他",
        "金属",
        "钢琴",
        "朋克",
        "器乐",
        "蓝调",
        "榜单",
        "雷鬼",
        "00后",
        "世界音乐",
        "拉丁",
        "New Age",
        "古风",
        "后摇",
        "Bossa Nova"
    ],
    "defaultCat": "每日推荐",
    "playlists": [
        {
            "id": 18559002730,
            "name": "小狗妹你到底还藏了多少好歌！许飞生日快乐",
            "picUrl": "https://p4.music.126.net/EP_x99MPhcsM3X0ywzGTDA==/109951174264417810.jpg",
            "playCount": 181665
        },
        {
            "id": 18512323217,
            "name": "欧美R&B | 随节奏缓缓沦陷旋律",
            "picUrl": "https://p3.music.126.net/lZBFki7ZDNRiHt67nzGiGg==/109951174149851224.jpg",
            "playCount": 20284
        },
        {
            "id": 18107455612,
            "name": "纯治愈音乐（含文字和灵感手书）",
            "picUrl": "https://p3.music.126.net/trER4n6vM5N7mHwS7daq3Q==/109951173486644862.jpg",
            "playCount": 41591
        },
        {
            "id": 18596011806,
            "name": "打游戏必备｜超燃沉浸式节奏Bgm",
            "picUrl": "https://p4.music.126.net/7qaziLr8I2wBFh6n2Wt4Ig==/109951174357557863.jpg",
            "playCount": 4064
        },
        {
            "id": 18480969427,
            "name": "秋日逃离 | 藏在街头的 Lo-fi 咖啡馆",
            "picUrl": "https://p3.music.126.net/GAfMpmsPAdZq-53WS6GqpA==/109951174100331187.jpg",
            "playCount": 44543
        },
        {
            "id": 18553058060,
            "name": "嘴上不在意，心里却画地为牢｜秋冬系慢歌",
            "picUrl": "https://p4.music.126.net/oG5IdfSzOqRaPO50YM9IQQ==/109951174225677359.jpg",
            "playCount": 240095
        },
        {
            "id": 18465420858,
            "name": "【vlog 剪辑】元气清晨/可爱/治愈/好心情",
            "picUrl": "https://p3.music.126.net/0zx5N3t6vOZ4ITBnu1vfmg==/109951174074069858.jpg",
            "playCount": 4736
        },
        {
            "id": 18633067465,
            "name": "CatSon ｜华语新女音乐人！2026大爆发！",
            "picUrl": "https://p4.music.126.net/6_2DTXbgcw10WDQ_oYuG-g==/109951174354822228.jpg",
            "playCount": 11439
        },
        {
            "id": 18584283362,
            "name": "【PHONK】强劲鼓点｜耳机里的听觉盛宴",
            "picUrl": "https://p3.music.126.net/kCM20QfQudVBWW45ZnBI_w==/109951174264957813.jpg",
            "playCount": 2774
        },
        {
            "id": 26467411,
            "name": "那些你熟悉却又不知道名字的轻音乐",
            "picUrl": "https://p3.music.126.net/8fQ9jzTJnMweLNm7VoyPSw==/6623458045881301.jpg",
            "playCount": 126605696
        },
        {
            "id": 18572463860,
            "name": "我们都没有错只是吹熄了承诺【忧郁】",
            "picUrl": "https://p3.music.126.net/LDXMbZKkix6unCJz_wbLow==/109951174245548157.jpg",
            "playCount": 12913
        },
        {
            "id": 18505644975,
            "name": "超燃节奏Phonk | 精神氮泵游戏 猛攻小曲",
            "picUrl": "https://p4.music.126.net/YiH7M-Hg17b1p3YHzTXagQ==/109951174139397727.jpg",
            "playCount": 43443
        },
        {
            "id": 18516805934,
            "name": "无尽夏｜一场明亮而恍惚的幻梦",
            "picUrl": "https://p3.music.126.net/9QYB1fbKtWA9WwZWNS8Qow==/109951174157605901.jpg",
            "playCount": 25753
        },
        {
            "id": 14371239826,
            "name": "Mili专属歌单(建议随机播放)",
            "picUrl": "https://p4.music.126.net/S9EB9WYtPbQjvyUvRWj0Pg==/109951172608481760.jpg",
            "playCount": 45245
        },
        {
            "id": 18610714444,
            "name": "Y2K欧美｜那年我们都在偷偷背英文歌词",
            "picUrl": "https://p4.music.126.net/Hzbb9wwLjTr6y93Ojv3zLg==/109951174306150798.jpg",
            "playCount": 30251
        },
        {
            "id": 18610886601,
            "name": "今晚不准提前散场｜霓虹Disco",
            "picUrl": "https://p4.music.126.net/dyoB0DZXTYxa2HZi4qJ19A==/109951174306423577.jpg",
            "playCount": 16815
        },
        {
            "id": 18536104228,
            "name": "劲歌夜狂热：踩在光影上的节拍",
            "picUrl": "https://p4.music.126.net/i-y4mIjbIimHLEV_9fSohw==/109951174190454658.jpg",
            "playCount": 14358
        },
        {
            "id": 18656659578,
            "name": "伤感沦陷｜总要跟握不住的东西说再见",
            "picUrl": "https://p4.music.126.net/KqxIqaKx3CB886td8TM2MQ==/109951174380139649.jpg",
            "playCount": 31267
        },
        {
            "id": 18455389310,
            "name": "连麻swimming | 用独特声线唱出破碎的情绪",
            "picUrl": "https://p3.music.126.net/u6frmV7ZsnF53Odw1LBB0A==/109951174081277182.jpg",
            "playCount": 159405
        },
        {
            "id": 17766041290,
            "name": "「鸣潮」优质游戏内外音乐人声",
            "picUrl": "https://p4.music.126.net/OejlLFuZNisQounjCCiwkg==/109951174385902146.jpg",
            "playCount": 10822
        },
        {
            "id": 17867540093,
            "name": "轻音乐/我生命里那磅礴的绿 终成哗然的春",
            "picUrl": "https://p4.music.126.net/Lc27gYzv2eaVlMJlYVoM0w==/109951172975407197.jpg",
            "playCount": 146881
        },
        {
            "id": 18315260077,
            "name": "韩系R&B——窗外的雨痕像你心里的泪",
            "picUrl": "https://p3.music.126.net/yHV3J-oYwolXhHVjTLT0kg==/109951174112654224.jpg",
            "playCount": 22741
        },
        {
            "id": 18496132856,
            "name": "Funk 飙车系列 | 请把驾驶座让给我",
            "picUrl": "https://p3.music.126.net/W8jE6rR3mjYXZrHw5MFxwA==/109951174124637897.jpg",
            "playCount": 16370
        },
        {
            "id": 18377920059,
            "name": "雨送斜影 我和影子对坐沉默",
            "picUrl": "https://p3.music.126.net/Zb7-Q7dtRbMc_h3BRHlxaA==/109951173933410393.jpg",
            "playCount": 39247
        },
        {
            "id": 14343553499,
            "name": "看小说/写小说可听纯音乐",
            "picUrl": "https://p3.music.126.net/7TKSUgDY87mtPUBCp7MFmw==/109951172607642948.jpg",
            "playCount": 441158
        },
        {
            "id": 17941198854,
            "name": "「蓝调」-蓝是永不褪色的诗",
            "picUrl": "https://p3.music.126.net/_Xp-3B55IKj1RfkxnsTVEQ==/109951174261778165.jpg",
            "playCount": 52834
        },
        {
            "id": 18352717083,
            "name": "低保真Lo-Fi｜我想回家睡觉做个长梦.",
            "picUrl": "https://p3.music.126.net/LREO9lGKltLH2i52FG8aRQ==/109951173892087518.jpg",
            "playCount": 29772
        },
        {
            "id": 18588355378,
            "name": "经典老歌｜回忆杀 陪伴90后青春的流行歌曲",
            "picUrl": "https://p4.music.126.net/tFPgeGvY4UhZWDg773bwfA==/109951174270681923.jpg",
            "playCount": 23556
        },
        {
            "id": 17919701802,
            "name": "情绪压缩包-ヰ（异）世界情绪（更新中",
            "picUrl": "https://p4.music.126.net/w-9DHQuM970xyGhQ_rXkgg==/109951173692453831.jpg",
            "playCount": 9570
        },
        {
            "id": 18434993996,
            "name": "『国风纯音』松风入弦，于古韵里静听山河",
            "picUrl": "https://p4.music.126.net/sGPS75sPmObnRu60R0-w-w==/109951174042251433.jpg",
            "playCount": 16202
        },
        {
            "id": 18310703163,
            "name": "纯音乐：治愈and“致郁”",
            "picUrl": "https://p3.music.126.net/JzeAl94t5mRChGuKmTVK8A==/109951174042059544.jpg",
            "playCount": 151841
        },
        {
            "id": 18695179216,
            "name": "增强磁场高能量显化好运歌单",
            "picUrl": "https://p4.music.126.net/03bfcHi6Bl2CK7msdBx8AQ==/109951172035865953.jpg",
            "playCount": 8041
        },
        {
            "id": 18469437677,
            "name": "『车载电音』驾驶慎入| 症状超速",
            "picUrl": "https://p3.music.126.net/TlYdp7I3GdOPEZnLtIN0uQ==/109951174232816883.jpg",
            "playCount": 14644
        },
        {
            "id": 18552643542,
            "name": "Phonk/Funk专属 | 深浩室律动·氛围深潜",
            "picUrl": "https://p3.music.126.net/wiTBKjXr1f-q3oke66rthg==/109951174214613497.jpg",
            "playCount": 6126
        },
        {
            "id": 7641135213,
            "name": "燃向『写作业/刷题/运动』可以听的歌曲",
            "picUrl": "https://p3.music.126.net/8HTf_JVE_Bw8AMS_-Wt1yw==/109951172467391583.jpg",
            "playCount": 236315
        },
        {
            "id": 18668184280,
            "name": "欧美电台 诉说人间浪漫私语",
            "picUrl": "https://p4.music.126.net/H8Sicw836TuetjIJyMS6-A==/109951174402141865.jpg",
            "playCount": 11410
        },
        {
            "id": 18216702624,
            "name": "古早韩流狂欢｜上古KPOP蹦迪曲",
            "picUrl": "https://p3.music.126.net/m0E-0idZaLWLdeL9DGB5FQ==/109951173692980138.jpg",
            "playCount": 175378
        },
        {
            "id": 18621225518,
            "name": "重低音| 强节奏嗨翻你的每个细胞【Phonk】",
            "picUrl": "https://p4.music.126.net/32vdmA5Sq804Wt3Pr8I8Yw==/109951174323534686.jpg",
            "playCount": 2443
        },
        {
            "id": 17382597107,
            "name": "中文痛苦说唱天才SASIOVERLXRD的滚烫挣扎",
            "picUrl": "https://p4.music.126.net/Vlig8PrvN5bLbnlLyCx6lw==/109951172559858014.jpg",
            "playCount": 379565
        },
        {
            "id": 18455395141,
            "name": "Top Barry 全收录 | 从街头发迹的少年腔调",
            "picUrl": "https://p4.music.126.net/EfGliWGb4sxcgKDx8XI3PQ==/109951174064446890.jpg",
            "playCount": 34069
        },
        {
            "id": 17399268201,
            "name": "戴上耳机『用日系旋律|逃离这个世界吧~』",
            "picUrl": "https://p3.music.126.net/WzK1DGOjKRphxROW9JAOJw==/109951172761610964.jpg",
            "playCount": 55035
        },
        {
            "id": 17488607911,
            "name": "二游歌曲收录【米哈游】【鸣潮】【舟】...",
            "picUrl": "https://p3.music.126.net/OawuM0WZuPf26HCBCkz1tg==/109951173831998516.jpg",
            "playCount": 23884
        }
    ]
};;
