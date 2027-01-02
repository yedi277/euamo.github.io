/* PatchPlayer 播放列表配置（可自行修改，改前备份；前 3 项为系统预留勿动） */
// 调试获取网易云歌曲/歌单 ID：在 light/api.js 开启调试模式后按 F12 看控制台
// 音源根地址：留空 "" 自动以站点根 / 读取（播放器套不套子文件夹都从根目录读 music/、老歌/、90/、fzl/）
// 跨域部署才填域名，如 "https://527733.xyz"；歌曲 url 写相对站点根路径，如 "music/xxx.mp3"、"老歌/xxx.mp3"
var MUSIC_BASE_URL = "";
// 省略字段默认：album="", source="netease", url_id/lyric_id/pic_id=id, pic="", url=""；完整 http(s):// 链接原样使用

var musicList = [
    // 系统预留（勿改）
    {
        name: "搜索结果",
        cover: " ",
        creatorName: " ",
        creatorAvatar: " ",
        item: []
    },
    {
        name: "正在播放",
        cover: " ",
        creatorName: " ",
        creatorAvatar: " ",
        item: []
    },
    {
        name: "播放历史",
        cover: "light/cover-history.png",
        creatorName: " ",
        creatorAvatar: " ",
        item: []
    },
    // 自定义列表

    // = 本地列表（56 首
    {
        name: "本地列表",
        cover: "https://p3.music.126.net/qg3MkYPvU8A22Aqg451-AQ==/109951165714848195.jpg?param=300y300",
        creatorName: " ",
        creatorAvatar: " ",
        item: [
        { id: "357462", name: "123木头人", artist: "黑Girl", pic_id: "", pic: "https://p3.music.126.net/qg3MkYPvU8A22Aqg451-AQ==/109951165714848195.jpg?param=300y300", url: "music/123木头人 -黑Girl.mp3" },
        { id: "1217823", name: "B What U Wanna B", artist: "Darin", source: "", pic_id: "109951165994365993", url: "music/B What U Wanna B-Darin.mp3" },
        { id: "31384245", name: "Boom Clap", artist: "Charli XCX", source: "", pic_id: "2895014116201169", url: "music/Boom Clap-Charli XCX.mp3" },
        { id: "4164331", name: "Bye Bye Bye", artist: "Lovestoned", source: "", pic_id: "1695446930044953", url: "music/Bye Bye Bye-Lovestoned.mp3" },
        { id: "16432803", name: "Chancenlos", artist: "Annett Louisan", pic_id: "694891348761475", url: "music/Chancenlos-Annett Louisan.mp3" },
        { id: "22494632", name: "Danke", artist: "LaFee", source: "", pic_id: "109951168041060065", url: "music/Danke-LaFee.mp3" },
        { id: "16432790", name: "Die DingeAnnett Louisan", artist: "Annett Louisan", source: "", pic_id: "597034813889354", url: "music/Die Dinge-Annett Louisan.mp3" },
        { id: "28256265", name: "Du fehlst mir so", artist: "Annett Louisan", source: "", pic_id: "109951165969123610", url: "music/Du fehlst mir so-Annett Louisan.mp3" },
        { id: "3880911", name: "Es Ist Ein Schnee Gefallen", artist: "Adaro", source: "", pic_id: "1699844976549492", url: "music/Es Ist Ein Schnee Gefallen-Adaro.mp3" },
        { id: "36990266", name: "Faded", artist: "Alan Walker", source: "", pic_id: "109951165976856263", url: "music/Faded-Alan Walker.mp3" },
        { id: "2700760", name: "Free To Be Me", artist: "Haroula Rose", source: "", pic_id: "109951164854956267", url: "music/Free To Be Me-Haroula Rose.mp3" },
        { id: "17635351", name: "Für immer", artist: "Eisblume", source: "", pic_id: "755364488290776", url: "music/Für immer-Eisblume.mp3" },
        { id: "2919622", name: "I Am You", artist: "Kim Taylor", source: "", pic_id: "109951163073357482", url: "music/I Am You-Kim Taylor.mp3" },
        { id: "3026583", name: "I Remember", artist: "MOCCA", source: "", pic_id: "109951163436732617", url: "music/I Remember-MOCCA.mp3" },
        { id: "26348081", name: "Morning", artist: "卫兰", source: "", pic_id: "109951163402005652", url: "music/Morning-卫兰.mp3" },
        { id: "22735051", name: "Oh!", artist: "少女时代", source: "", pic_id: "18502581673986786", url: "music/Oh!-少女时代.mp3" },
        { id: "18449193", name: "Say Hello", artist: "Rosie Thomas;Sufjan Stevens", source: "", pic_id: "109951166683572040", url: "music/Say Hello-Rosie Thomas;Sufjan Stevens.mp3" },
        { id: "20036333", name: "Schlaflied", artist: "Kate & Ben", source: "", pic_id: "2538772349663439", url: "music/Schlaflied-Kate & Ben.mp3" },
        { id: "468882985", name: "Shape of You", artist: "J.Fla", album: "Shape of You", source: "", pic_id: "109951163032775841", url: "music/Shape of You-J.Fla.mp3" },
        { id: "19292842", name: "Speak Now", artist: "Taylor Swift", source: "", pic_id: "109951166119330991", url: "music/Speak Now-Taylor Swift.mp3" },
        { id: "18836961", name: "Stay Here Forever", artist: "Jewel", source: "", pic_id: "19027048718874686", url: "music/Stay Here Forever-Jewel.mp3" },
        { id: "28593339", name: "Sunshine Girl", artist: "moumoon", album: "ICE CANDY", source: "", pic_id: "18591642115850247", url: "music/Sunshine Girl-moumoon.mp3" },
        { id: "2010944468", name: "Symphonie", artist: "Silbermond", source: "", pic_id: "109951168198554891", url: "music/Symphonie-Silbermond.mp3" },
        { id: "22294416", name: "The Girl With the Northern Soul CollectionClub 8", artist: "", source: "", pic_id: "109951167580317195", url: "music/The Girl With the Northern Soul Collection-Club 8.mp3" },
        { id: "32272264", name: "Wie geht glücklich", artist: "Sarah Connor", source: "", pic_id: "2910407280165696", url: "music/Wie geht glücklich-Sarah Connor.mp3" },
        { id: "3880988", name: "Wigen Wagen", artist: "Adaro", album: "Minnenspiel", source: "", pic_id: "109951166239927364", url: "music/Wigen Wagen-Adaro.mp3" },
        { id: "560399448", name: "极乐净土", artist: "", source: "", pic_id: "109951163295861375", url: "music/《极乐净土》官方中文版_哔哩哔哩 (゜-゜)つロ 干杯~-bilibili_2.mp3" },
        { id: "547901127", name: "阿刁", artist: "【祖娅纳惜·FRE】", source: "", pic_id: "109951163137882968", url: "music/【祖娅纳惜·FRE】阿刁_哔哩哔哩 (゜-゜)つロ 干杯~-bilibili.mp3" },
        { id: "229336", name: "一个像夏天一个像秋天", artist: "范玮琪", source: "", pic_id: "109951168750873662", url: "music/一个像夏天一个像秋天-范玮琪.mp3" },
        { id: "326990", name: "亲爱的,那不是爱情", artist: "张韶涵", source: "", pic_id: "109951167379860467", url: "music/亲爱的,那不是爱情-张韶涵.mp3" },
        { id: "394537", name: "低着头", artist: "自然卷", album: "C'est La Vie 2.5 资源回收", source: "", pic_id: "638816255750145", url: "music/低着头-自然卷.mp3" },
        { id: "368813", name: "初恋粉色系 ", artist: "南拳妈妈", source: "", pic_id: "109951163244870797", url: "music/初恋粉色系 -南拳妈妈.mp3" },
        { id: "254485", name: "勇气", artist: "梁静茹", source: "", pic_id: "109951163240604120", url: "music/勇气-梁静茹.mp3" },
        { id: "1409152181", name: "卓别林", artist: "龚芝怡", source: "", pic_id: "109951164544592419", url: "music/卓别林-龚芝怡.mp3" },
        { id: "92305", name: "单车恋人", artist: "后弦", source: "", pic_id: "666304046444415", url: "music/单车恋人-后弦.mp3" },
        { id: "326719", name: "喜欢", artist: "张悬", source: "", pic_id: "109951168632695603", url: "music/喜欢-张悬.mp3" },
        { id: "28949444", name: "喜欢你G.E.M.", artist: "邓紫棋", source: "", pic_id: "8896148580676276", url: "music/喜欢你-G.E.M.邓紫棋.mp3" },
        { id: "394653", name: "坐在巷口的那对男女", artist: "自然卷", source: "", pic_id: "78065325584894", url: "music/坐在巷口的那对男女-自然卷.mp3" },
        { id: "326738", name: "宝贝", artist: "张悬", source: "", pic_id: "109951167872578215", url: "music/宝贝-张悬.mp3" },
        { id: "421423806", name: "小半", artist: "陈粒", source: "", pic_id: "1371091013186741", url: "music/小半-陈粒.mp3" },
        { id: "254146", name: "小手拉大手", artist: "梁静茹", source: "", pic_id: "109951168144462962", url: "music/小手拉大手-梁静茹.mp3" },
        { id: "1381755293", name: "山楂树之恋", artist: "程佳佳", source: "", pic_id: "109951164260611202", url: "music/山楂树之恋-程佳佳.mp3" },
        { id: "553543175", name: "平凡之路", artist: "朴树", source: "", pic_id: "109951163252275728", url: "music/平凡之路-朴树.mp3" },
        { id: "461011", name: "恋愛サーキュレーション", artist: "花澤香菜", source: "", pic_id: "109951166198077552", url: "music/恋愛サーキュレーション-花澤香菜.mp3" },
        { id: "254059", name: "情歌", artist: "梁静茹", source: "", pic_id: "109951168163257789", url: "music/情歌-梁静茹.mp3" },
        { id: "409654891", name: "故梦", artist: "双笙", source: "", pic_id: "109951168638984216", url: "music/故梦-双笙.mp3" },
        { id: "165340", name: "有点甜", artist: "汪苏泷;By2", source: "", pic_id: "109951164176658680", url: "music/有点甜-汪苏泷;By2.mp3" },
        { id: "327736", name: "梁山伯与茱丽叶", artist: "卓文萱;曹格", source: "", pic_id: "109951163423040944", url: "music/梁山伯与茱丽叶-卓文萱;曹格.mp3" },
        { id: "1851295915", name: "爱久见人心", artist: "梁静茹", source: "", pic_id: "109951166753798796", url: "music/爱久见人心-梁静茹.mp3" },
        { id: "233926", name: "狠狠哭", artist: "郭采洁", source: "", pic_id: "109951164081870241", url: "music/狠狠哭-郭采洁.mp3" },
        { id: "413829859", name: "童话镇", artist: "陈一发儿", source: "", pic_id: "18345351510075909", url: "music/童话镇-陈一发儿.mp3" },
        { id: "2054719988", name: "说好了不见面", artist: "小贱（谭冰尧）", source: "", pic_id: "109951168489987234", url: "music/说好了不见面-小贱（谭冰尧）.mp3" },
        { id: "355992", name: "追梦赤子心", artist: "Gala", source: "", pic_id: "19061133579343591", url: "music/追梦赤子心-Gala.mp3" },
        { id: "454828887", name: "遇见", artist: "孙燕姿", source: "", pic_id: "17687843556430013", url: "music/遇见-孙燕姿.mp3" },
        { id: "327235", name: "遗失的美好", artist: "张韶涵", source: "", pic_id: "109951167440837785", url: "music/遗失的美好-张韶涵.mp3" },
        { id: "2a24dea6c74884195fe5b9732fd95ca8", name: "小幸运", artist: "金玟岐", album: "金玟岐翻唱作品集", source: "kugou", pic: "http://singerimg.kugou.com/uploadpic/softhead/400/20161226/20161226105135733.jpg" }
        ]
    },

    // = 老歌（53 首
    {
        name: "老歌",
        cover: "https://p3.music.126.net/0543F-ln2Apdiopez_jbsA==/109951163244853571.jpg?param=300y300",
        creatorName: " ",
        creatorAvatar: " ",
        item: [
        { id: "150361", name: "三国恋", artist: "Tank", album: "Fighting!生存之道", pic_id: "109951163244853571", pic: "https://p3.music.126.net/0543F-ln2Apdiopez_jbsA==/109951163244853571.jpg?param=300y300", url: "老歌/三国恋 - Tank.mp3" },
        { id: "69827", name: "太多", artist: "陈冠蒲", album: "就让你走", pic_id: "109951165293600860", url: "老歌/太多 - 陈冠蒲.mp3" },
        { id: "239942", name: "不要用我的爱来伤害我", artist: "韩晶", album: "不要用我的爱来伤害我", pic_id: "60473139533535", url: "老歌/不要用我的爱来伤害我 - 韩晶.mp3" },
        { id: "2061825547", name: "一直很安静（FarAty Bootleg）", artist: "FarAty", album: "阿桑", pic_id: "109951168720979969", url: "老歌/一直很安静 - 阿桑.mp3" },
        { id: "239188", name: "没那么简单", artist: "黄小琥", album: "简单/不简单", pic_id: "109951163695427333", url: "老歌/没那么简单 - 黄小琥.mp3" },
        { id: "178142", name: "擦肩而过", artist: "宇桐非", album: "为爱而声", pic_id: "109951164447827758", url: "老歌/擦肩而过 - 宇桐非.mp3" },
        { id: "176430", name: "爱上你是一个错", artist: "杨培安", album: "午夜两点半的我", pic_id: "109951168602506322", pic: "https://p3.music.126.net/_mMnOkzFFCdHzegUWrVwyQ==/109951168602506322.jpg?param=300y300", url: "老歌/爱上你是一个错 - 杨培安.mp3" },
        { id: "307081", name: "表白", artist: "萧亚轩", album: "1087", pic_id: "109951165623500611", url: "老歌/表白 - 萧亚轩.mp3" },
        { id: "85621", name: "第一次", artist: "光良", album: "第1次个人创作专辑", pic_id: "109951163287267754", pic: "https://p3.music.126.net/NlfftxU92TkoloqyecgwPw==/109951163287267754.jpg?param=300y300", url: "老歌/第一次 - 光良.mp3" },
        { id: "66525", name: "有没有人告诉你", artist: "陈楚生", album: "原来我一直都不孤单", pic_id: "53876069773370", url: "老歌/有没有人告诉你 - 陈楚生.mp3" },
        { id: "1476410303", name: "预谋", artist: "王琬茜", album: "一生一世一对一", pic_id: "109951165293167945", url: "老歌/预谋 - 许佳慧.mp3" },
        { id: "369173", name: "外滩十八号", artist: "男才女貌", album: "男才女貌", pic_id: "54975581401145", url: "老歌/外滩十八号 - 袁成杰、戚薇.mp3" },
        { id: "8ee2d830c68e9081c827ab3eb4cf952f", name: "老人与海", artist: "海鸣威", album: "Dance Dance Dance", source: "kugou", url: "老歌/老人与海 - 海鸣威、吴琼.mp3" },
        { id: "259a8c30da12364c588ca148e47ac135", name: "太早", artist: "刘允乐", album: "允乐", source: "kugou", url: "老歌/太早 - 刘允乐.mp3" },
        { id: "5257437", name: "当你孤单你会想起谁", artist: "张栋梁", album: "Forever Love 34首动人国语精选情歌", pic_id: "71468255823115", url: "老歌/当你孤单你会想起谁 - 张栋梁.mp3" },
        { id: "3e2057a44e12b065c19073a9ce30b2c9", name: "被伤过的心还可以爱谁", artist: "六哲", album: "被伤过的心还可以爱谁", source: "kugou", url: "老歌/被伤过的心还可以爱谁 - 六哲.mp3" },
        { id: "dfd5b81295325e474d0d3c979e172127", name: "生日礼物", artist: "江涛", album: "等到花没开", source: "kugou", url: "老歌/生日礼物 - 江涛.mp3" },
        { id: "20859cd14a9cbf023f4f100a714b2bd0", name: "花香", artist: "许绍洋", album: "薰衣草 电视剧原声带", source: "kugou", url: "老歌/花香 - 许绍洋.mp3" },
        { id: "a3d1859a44a77135960be8c0a32dc624", name: "蝴蝶泉边", artist: "黄雅莉", album: "崽崽", source: "kugou", url: "老歌/蝴蝶泉边(Live) - 黄雅莉.mp3" },
        { id: "ba4bf6853219717be2e1cbf3388aef86", name: "十一年", artist: "邱永传", album: "十一年", source: "kugou", url: "老歌/十一年 - 邱永传.mp3" },
        { id: "1472877668", name: "爱死了昨天 (live)", artist: "李慧珍", album: "流淌的歌声 第二季  第9期", pic_id: "109951165256207165", url: "老歌/爱死了昨天 - 李慧珍.mp3" },
        { id: "301464", name: "飞舞", artist: "王冰洋", album: "冰雪飞洋", pic_id: "31885837222351", url: "老歌/飞舞 - 王冰洋.mp3" },
        { id: "135362", name: "该死的温柔", artist: "马天宇", album: "自言自宇", pic_id: "109951165698169768", url: "老歌/该死的温柔 - 马天宇.mp3" },
        { id: "66525", name: "有没有人告诉你", artist: "陈楚生", album: "原来我一直都不孤单", pic_id: "53876069773370", pic: "https://p3.music.126.net/cuzFVNWVo3JwhWBITdSlfw==/53876069773370.jpg?param=300y300", url: "老歌/有没有人告诉你 - 陈楚生.mp3" },
        { id: "138793", name: "孤单北半球", artist: "欧得洋", album: "北半球有欧得洋", pic_id: "109951165422696727", url: "老歌/孤单北半球 - 欧得洋.mp3" },
        { id: "92305", name: "单车恋人", artist: "后弦", album: "9公主", pic_id: "666304046444415", url: "老歌/单车恋人 - 后弦.mp3" },
        { id: "2058621399", name: "别说我的眼泪你无所谓", artist: "东来东往", album: "别说我的眼泪你无所谓", pic_id: "109951168698042092", url: "老歌/别说我的眼泪你无所谓 - 东来东往.mp3" },
        { id: "360832", name: "杀破狼(Through The Fire Remix)", artist: "JS", album: "Somewhere", pic_id: "109951166117573535", url: "老歌/杀破狼 - JS.mp3" },
        { id: "c6cca2a224d7f6d75ed7ac5e1cdb22ec", name: "那么骄傲 (重遇版)", artist: "金海心", album: "那么骄傲 (重遇版)", source: "kugou", url: "老歌/那么骄傲(重遇版) - 金海心.mp3" },
        { id: "33431ba8c2fb438ed064ae5deeb2985f", name: "夏天的风", artist: "温岚", album: "温式效应", source: "kugou", url: "老歌/夏天的风 - 温岚.mp3" },
        { id: "16df15ce32dee918c64cc2a98327f4b9", name: "想太多", artist: "李玖哲", album: "想太多", source: "kugou", url: "老歌/想太多 - 李玖哲.mp3" },
        { id: "712eb54370ad2067081c72b5f74b4b2e", name: "死心塌地", artist: "夹子道", album: "死心塌地", source: "kugou", url: "老歌/死心塌地 - 夹子道.mp3" },
        { id: "8ace2d4510e26fbdc4736055c5ae4b03", name: "有一种爱叫做放手", artist: "阿木", album: "有一种爱叫做放手", source: "kugou", url: "老歌/有一种爱叫做放手 - 阿木.mp3" },
        { id: "7b76de855eb7d5af18abc31e13cad93b", name: "最后一次的温柔", artist: "兰雨", album: "最后一次的温柔", source: "kugou", url: "老歌/最后一次的温柔 - 兰雨.mp3" },
        { id: "66c760662799f3ab7a59d53cb7631cf0", name: "下辈子如果我还记得你", artist: "马郁", album: "恋人絮语", source: "kugou", url: "老歌/下辈子如果我还记得你 - 马郁.mp3" },
        { id: "d1c38d4557f5842a44492c1992c3a79b", name: "天使的翅膀", artist: "安琥", album: "天使的翅膀", source: "kugou", url: "老歌/天使的翅膀 - 安琥.mp3" },
        { id: "a49e9cf2a435138df8b4df55c149fc44", name: "分手在那个秋天", artist: "浩瀚", album: "很想问你是否爱过我", source: "kugou", url: "老歌/分手在那个秋天 - 浩瀚.mp3" },
        { id: "1d687296864d97f63a3729dff785295d", name: "心痛2009", artist: "欢子", album: "其实很寂寞", source: "kugou", url: "老歌/心痛2009 - 欢子.mp3" },
        { id: "c60817bf6672fc113764c9c08d971c4d", name: "等一分钟", artist: "徐誉滕", album: "滕.爱", source: "kugou", url: "老歌/等一分钟 - 徐誉滕.mp3" },
        { id: "1383381667", name: "犯错", artist: "顾峰", album: "犯错", pic_id: "109951164281883574", url: "老歌/犯错 - 顾峰、斯琴高丽.mp3" },
        { id: "5839b999eadfebe5fef286a00a3ee3d7", name: "求佛", artist: "誓言", album: "我的誓言", source: "kugou", url: "老歌/求佛 - 誓言.mp3" },
        { id: "506fd1f0fce8d0c0ee11ee272c1d9636", name: "秋天不回来", artist: "王强", album: "我们的主打歌", source: "kugou", url: "老歌/秋天不回来 - 王强.mp3" },
        { id: "fc2fbae20f74c10e3326e2f5dc823678", name: "你到底爱谁", artist: "刘嘉亮", album: "你到底爱谁（台湾版）", source: "kugou", url: "老歌/你到底爱谁 - 刘嘉亮.mp3" },
        { id: "a47947fdf6aaac2f86577362ab3c38f1", name: "今生最爱", artist: "王程明", album: "龙乐文化2月单曲", source: "kugou", url: "老歌/今生最爱 - 王程明.mp3" },
        { id: "780a8a5b22c5dcc484d7b8defc9d2f71", name: "做你的爱人", artist: "饶天亮", album: "做你的爱人", source: "kugou", url: "老歌/做你的爱人 - 饶天亮.mp3" },
        { id: "7944fc9a656c8bb2078d323300f701ac", name: "回来我的爱", artist: "阳一", album: "回来我的爱", source: "kugou", url: "老歌/回来我的爱 - 阳一.mp3" },
        { id: "50fecc8d5e39b12992cf56520de4aae2", name: "一个人的寂寞两个人的错", artist: "贺一航", album: "情伤", source: "kugou", url: "老歌/一个人的寂寞两个人的错 - 贺一航.mp3" },
        { id: "61bb8560d7fb979eb70ec5050990db95", name: "丁香花", artist: "唐磊", album: "丁香花", source: "kugou", url: "老歌/丁香花 - 唐磊.mp3" },
        { id: "2a38df2e6fd85ccbb84c006c16ec8adc", name: "那一夜", artist: "谢军", album: "那一夜", source: "kugou", url: "老歌/那一夜 - 谢军.mp3" },
        { id: "299470", name: "我不是黄蓉", artist: "王蓉", album: "我不是黄蓉", pic_id: "109951165625508031", url: "老歌/我不是黄蓉 - 王蓉.mp3" },
        { id: "cbe20c359509d697bf1a2f375553d5ce", name: "爱情错觉", artist: "王娅", album: "爱情错觉", source: "kugou", url: "老歌/爱情错觉 - 王娅.mp3" },
        { id: "ff73ad3464036b37feaf5d9d940fdf3f", name: "独角戏", artist: "许茹芸", album: "如果云知道", source: "kugou", url: "老歌/独角戏(Live) - 许茹芸.mp3" },
        { id: "cbd9a8cfaad5912915cec3fca5d3b8b9", name: "黄昏", artist: "传雄", album: "transfer", source: "kugou", url: "老歌/黄昏 - 周传雄.mp3" }
        ]
    },

    // = 90（64 首
    {
        name: "90",
        cover: "https://singerimg.kugou.com/uploadpic/softhead/400/20260324/20260324203006202058.jpg",
        creatorName: " ",
        creatorAvatar: " ",
        item: [
        { id: "2653714443", name: "晴天", artist: "周杰伦", album: "叶惠美", pic_id: "109951170413587092", url: "90/晴天.m4a" },
        { id: "167876", name: "有何不可", artist: "许嵩", album: "许嵩", pic_id: "109951172899966259", url: "90/有何不可.m4a" },
        { id: "1807891673", name: "死一样的痛过", artist: "XIKINIE", pic_id: "109951168492797397", lyric_id: "", url: "90/死一样的痛过.m4a" },
        { id: "299513", name: "流年", artist: "王菲", album: "王菲", pic_id: "109951169790166248", url: "90/流年.m4a" },
        { id: "f8c79adccb0d303dca03838f40c75ee6", name: "甜狗", artist: "小潘潘（潘柚彤）", album: "甜狗", source: "kugou", url: "90/甜狗.m4a" },
        { id: "93b5ac720e924da9e88f332d7b853731", name: "留不住的风", artist: "小阿枫", album: "留不住的风", source: "kugou", url: "90/留不住的风.m4a" },
        { id: "9df81c2a0a128c612a8c86c736495c20", name: "相思漫漫", artist: "魏新雨", album: "相思漫漫", source: "kugou", url: "90/相思漫漫.m4a" },
        { id: "04ffafeed8852066e7ae4865b8d5a3a8", name: "等你拥抱我", artist: "小蓝背心", album: "等你拥抱我", source: "kugou", url: "90/等你拥抱我.m4a" },
        { id: "e174ac8d62c260c126e8087825499220", name: "等春色的雪", artist: "阿禹ayy", album: "等春色的雪", source: "kugou", url: "90/等春色的雪.m4a" },
        { id: "5e72e7408ba5546a3bdf85815bf3b50d", name: "等着我回来", artist: "戴羽彤", album: "等着我回来", source: "kugou", url: "90/等着我回来.m4a" },
        { id: "1959667345", name: "给你一瓶魔法药水", artist: "告五人", album: "玫瑰凭证", pic_id: "109951169169063268", url: "90/给你一瓶魔法药水.m4a" },
        { id: "403012582", name: "Always", artist: "尹美莱", album: "태양의 후예 OST Part.1", pic_id: "109951168652284160", url: "90/Always.m4a" },
        { id: "1698391", name: "Beat_It", artist: "Michael Jackson", album: "HIStory: Past, Present and Future, Book I", pic_id: "109951165994661423", url: "90/Beat_It.m4a" },
        { id: "2011585688", name: "Gonna_Be_Alrigh", artist: "VIXX", pic_id: "109951173223730148", url: "90/Gonna_Be_Alrigh.m4a" },
        { id: "22262561", name: "How Do You Do!", artist: "Roxette", album: "Tourism", pic_id: "109951172847363969", url: "90/HowDoYouDo_.m4a" },
        { id: "0", name: "It_Is_Ok", artist: "Maxwell Rivera", source: "", url_id: "", pic_id: "", lyric_id: "", url: "90/It_Is_Ok.m4a" },
        { id: "450041045", name: "Lay_Low", artist: "Josh Turner", source: "", url_id: "", pic_id: "", lyric_id: "", url: "90/Lay_Low.m4a" },
        { id: "2008987400", name: "Oh_My", artist: "虞书欣", album: "Esther", pic_id: "109951168171119394", url: "90/Oh_My.m4a" },
        { id: "28639182", name: "Try", artist: "Colbie Caillat", pic_id: "109951166050067547", url: "90/Try.m4a" },
        { id: "1967407573", name: "万物起舞", artist: "梁倩雨", url_id: "2007326277", pic_id: "109951168152550954", lyric_id: "2007326277", url: "90/万物起舞.m4a" },
        { id: "1404885266", name: "下山", artist: "徐泽（要不要买菜）", pic_id: "109951164499744148", url: "90/下山.m4a" },
        { id: "1967771294", name: "不做情人", artist: "云汐", pic_id: "109951167725041110", url: "90/不做情人.m4a" },
        { id: "0", name: "不经意的风", artist: "玖柒（小桑）", url_id: "2013481271", pic_id: "109951168224819485", lyric_id: "2013481271", url: "90/不经意的风.m4a" },
        { id: "0", name: "不见孤山", artist: "橙翼", source: "kugou", url_id: "4a5ca00ee10b6b9bcf8a9db6ae634ddd", pic_id: "4a5ca00ee10b6b9bcf8a9db6ae634ddd", lyric_id: "4a5ca00ee10b6b9bcf8a9db6ae634ddd", url: "90/不见孤山.m4a" },
        { id: "156698", name: "与你到永久", artist: "伍佰 & China Blue", pic_id: "109951172477524514", url: "90/与你到永久.m4a" },
        { id: "6cbe23463a643b5de920e6db51c49d72", name: "与天齐", artist: "倪浩毅", source: "kugou", url: "90/与天齐.m4a" },
        { id: "b2a0d0283a6127d57350962564baf200", name: "云与海", artist: "阿YueYue", source: "kugou", url: "90/云与海.m4a" },
        { id: "05c9b451349872c078d6243f9837364d", name: "人世间", artist: "雷佳", source: "kugou", url: "90/人世间.m4a" },
        { id: "1915291185", name: "从前说", artist: "小阿七", pic_id: "109951166983050895", url: "90/从前说.m4a" },
        { id: "60251", name: "你就像个小孩", artist: "阿杜", pic_id: "109951163076917479", url: "90/你就像个小孩.m4a" },
        { id: "2013985811", name: "信念演绎", artist: "徐艺洋（徐杨）", pic_id: "109951168229340976", url: "90/信念演绎.m4a" },
        { id: "449818741", name: "光年之外", artist: "G.E.M.邓紫棋", pic_id: "18587244069235039", url: "90/光年之外.m4a" },
        { id: "2637490612", name: "化蝶恋花", artist: "南一", pic_id: "109951170051022872", url: "90/化蝶恋花.m4a" },
        { id: "163285", name: "午夜DJ", artist: "王绎龙", pic_id: "115448720922619", url: "90/午夜DJ.m4a" },
        { id: "2148822016", name: "半岛铁盒", artist: "周杰伦", pic_id: "109951169525621128", url: "90/半岛铁盒.m4a" },
        { id: "1877996649", name: "危险派对", artist: "王以太", pic_id: "109951170480087921", url: "90/危险派对.m4a" },
        { id: "2010823851", name: "同心向未来", artist: "单依纯", pic_id: "109951168196568053", url: "90/同心向未来.m4a" },
        { id: "e497b099126154e07879d7305df991d8", name: "后来我们的爱", artist: "陆杰awr", source: "kugou", url: "90/后来我们的爱.m4a" },
        { id: "d74845df9e5eb016bfc5fc86f639ca49", name: "听说你", artist: "于冬然", source: "kugou", url: "90/听说你.m4a" },
        { id: "69611", name: "哥只是个传说", artist: "陈旭", pic_id: "27487790706531", url: "90/哥只是个传说.m4a" },
        { id: "1372552573", name: "圈住你", artist: "一口甜", source: "", pic_id: "109951164156398679", url: "90/圈住你.m4a" },
        { id: "64392", name: "壮志在我胸", artist: "成龙", pic_id: "109951172002797487", url: "90/壮志在我胸.m4a" },
        { id: "2736586911", name: "多年以后的你还好吗", artist: "安儿陈", pic_id: "109951171872686683", url: "90/多年以后的你还好吗.m4a" },
        { id: "3396657990", name: "夜曲", artist: "周杰伦", pic_id: "109951173439900755", url: "90/夜曲.m4a" },
        { id: "2010282457", name: "大雪落下来", artist: "皮卡丘多多(尹子桐)", pic_id: "109951168189276388", url: "90/大雪落下来.m4a" },
        { id: "188647", name: "她来听我的演唱会", artist: "张学友", pic_id: "109951171993687237", url: "90/她来听我的演唱会.m4a" },
        { id: "2132193789", name: "寂寞烟火", artist: "蓝心羽", pic_id: "109951169385759820", url: "90/寂寞烟火.m4a" },
        { id: "2012396157", name: "对流", artist: "金志文", pic_id: "109951168213253893", url: "90/对流.m4a" },
        { id: "2127549c3c5a2cfc2c45e4a21cf6b3d0", name: "寻屿", artist: "阿YueYue", source: "kugou", url: "90/寻屿.m4a" },
        { id: "66823", name: "岁月如歌", artist: "陈奕迅", pic_id: "18956679974612526", url: "90/岁月如歌.m4a" },
        { id: "1410647903", name: "带我去找夜生活", artist: "告五人", pic_id: "109951164567402626", url: "90/带我去找夜生活.m4a" },
        { id: "492c538adcd18eabc70927b43ee57adf", name: "待雪", artist: "pro", source: "kugou", url: "90/待雪.m4a" },
        { id: "ad3743dc62672f8a294c7000c0c21ee3", name: "思念是一片海", artist: "穆哲熙", source: "kugou", url: "90/思念是一片海.m4a" },
        { id: "176999", name: "情非得已", artist: "庾澄庆", pic_id: "109951169040243386", url: "90/情非得已.m4a" },
        { id: "2628258266", name: "慢慢习惯", artist: "小桉Crazy", pic_id: "109951169970824812", url: "90/慢慢习惯.m4a" },
        { id: "0", name: "我们的爱", artist: "", source: "", url_id: "", pic_id: "", lyric_id: "", url: "90/我们的爱.m4a" },
        { id: "354593", name: "我喜欢你", artist: "F.I.R", pic_id: "109951167320242838", url: "90/我喜欢你.m4a" },
        { id: "5244822", name: "我愿意", artist: "王菲", pic_id: "109951163592976362", url: "90/我愿意.m4a" },
        { id: "78ab5e9f036966f019b9d7a3522418b8", name: "我的一切无人问起", artist: "陈雅森", source: "kugou", url: "90/我的一切无人问起.m4a" },
        { id: "34a80bc48c7263c614e11b378f23a23d", name: "我的眼泪你的战利品", artist: "于冬然", source: "kugou", url: "90/我的眼泪你的战利品.m4a" },
        { id: "b88485ea90ed1ed42e65f9eaa3391764", name: "摇篮谣", artist: "斯斯与帆", source: "kugou", url: "90/摇篮谣.m4a" },
        { id: "f3288bc3dfeffdbf432d5562566f628e", name: "早安隆回", artist: "袁树雄", source: "kugou", url: "90/早安隆回.m4a" },
        { id: "978b0165ccab743fa02f21f96955194f", name: "星火不燎原", artist: "郭昕雨芮", source: "kugou", url: "90/星火不燎原.m4a" },
        { id: "2012451003", name: "鲸与风", artist: "李斯丹妮", pic_id: "109951168213933838", url: "90/鲸与风.m4a" }
        ]
    },

    // = 非主流时代（70 首
    {
        name: "非主流时代",
        cover: "https://p2.music.126.net/j2a6HL6hMKwamDQmIVgCwg==/109951162933404679.jpg?param=300y300",
        creatorName: " ",
        creatorAvatar: " ",
        item: [
        { id: "26503707", name: "7년간의 사랑", artist: "金贤政", pic_id: "6644348766761626", url: "fzl/7년간의 사랑 - 金贤政.mp3" },
        { id: "1217823", name: "Be What You Wanna Be", artist: "Darin", pic_id: "109951165994365993", url: "fzl/Be What You Wanna Be - Darin.mp3" },
        { id: "542672671", name: "i miss you", artist: "青春美少女、罗百吉", pic_id: "109951162933404679", url: "fzl/i miss you - 青春美少女、罗百吉.mp3" },
        { id: "21274655", name: "Lonely", artist: "Nana", pic_id: "778454232476457", url: "fzl/Lonely - Nana.mp3" },
        { id: "26598816", name: "เจอกับตัวเอง...ถึงรู้", artist: "Nusara", pic_id: "1365593465697993", url: "fzl/เจอกับตัวเอง...ถึงรู้ - Sara Nusara Poongprasert" },
        { id: "33579324", name: "一个深爱的女孩", artist: "本兮", pic_id: "109951166361218466", url: "fzl/一个深爱的女孩 - 本兮.mp3" },
        { id: "26145112", name: "七秒钟的记忆", artist: "徐良、孙羽幽", pic_id: "109951172050975516", url: "fzl/七秒钟的记忆 - 徐良、孙羽幽.mp3" },
        { id: "306138", name: "三妻四妾", artist: "王媛渊", pic_id: "39582418616721", url: "fzl/三妻四妾 - 王媛渊.mp3" },
        { id: "366577", name: "不值得", artist: "梦飞船", pic_id: "109951169019415217", url: "fzl/不值得 - 梦飞船.mp3" },
        { id: "33941112", name: "不再联系", artist: "夏天Alex", pic_id: "2049489674204150", url: "fzl/不再联系 - 夏天Alex.mp3" },
        { id: "165361", name: "不分手的恋爱", artist: "汪苏泷", pic_id: "18537766044710327", url: "fzl/不分手的恋爱 - 汪苏泷.mp3" },
        { id: "139764", name: "不得不爱", artist: "潘玮柏、弦子", pic_id: "109951169280802195", url: "fzl/不得不爱 - 潘玮柏、弦子.mp3" },
        { id: "1482674779", name: "不见", artist: "诗藏旧梦深", pic_id: "109951165348042408", url: "fzl/不见 - 诗藏旧梦深.mp3" },
        { id: "2726674828", name: "会呼吸的鸭嘴兽", artist: "麦乐迪小子、元", pic_id: "109951171473382720", url: "fzl/会呼吸的鸭嘴兽 - 麦乐迪小子、元.mp3" },
        { id: "94284", name: "你怎么舍得我难过", artist: "黄品源", pic_id: "109951163025044992", url: "fzl/你怎么舍得我难过 - 黄品源.mp3" },
        { id: "167929", name: "你若成风", artist: "许嵩、莫诗旎", pic_id: "109951172188951978", url: "fzl/你若成风 - 许嵩、莫诗旎.mp3" },
        { id: "254485", name: "勇气", artist: "梁静茹", pic_id: "109951163240604120", url: "fzl/勇气 - 梁静茹.mp3" },
        { id: "1899407948", name: "北极星的眼泪", artist: "张栋梁", pic_id: "109951168142512570", url: "fzl/北极星的眼泪 - 张栋梁.mp3" },
        { id: "167744", name: "半城烟沙", artist: "许嵩", pic_id: "109951166118678136", url: "fzl/半城烟沙 - 许嵩.mp3" },
        { id: "174944", name: "后会无期 (Remix)", artist: "汪苏泷、徐良", pic_id: "109951172050962571", url: "fzl/后会无期 (Remix) - 汪苏泷、徐良.mp3" },
        { id: "174944", name: "后会无期", artist: "徐良、汪苏泷", pic_id: "109951172050962571", url: "fzl/后会无期 - 徐良、汪苏泷.mp3" },
        { id: "5249178", name: "吻得太逼真", artist: "张敬轩", pic_id: "109951163368468453", url: "fzl/吻得太逼真 - 张敬轩.mp3" },
        { id: "174962", name: "和平分手", artist: "徐良、Britneylee小暖", pic_id: "28587302323242", url: "fzl/和平分手 - 徐良、Britneylee小暖.mp3" },
        { id: "69611", name: "哥 只是个传说", artist: "陈旭", pic_id: "27487790706531", url: "fzl/哥 只是个传说 - 陈旭.mp3" },
        { id: "174956", name: "坏女孩", artist: "徐良、小凌", pic_id: "109951172050962571", url: "fzl/坏女孩 - 徐良、小凌.mp3" },
        { id: "165380", name: "埋葬冬天", artist: "汪苏泷、阿悄", pic_id: "109951165348042408", url: "fzl/埋葬冬天 - 汪苏泷、阿悄.mp3" },
        { id: "369173", name: "外滩十八号", artist: "男才女貌", pic_id: "54975581401145", url: "fzl/外滩十八号 - 男才女貌.mp3" },
        { id: "167873", name: "多余的解释", artist: "许嵩", pic_id: "109951172899966259", url: "fzl/多余的解释 - 许嵩.mp3" },
        { id: "60102", name: "天使的翅膀", artist: "安琥", pic_id: "109951166562831996", url: "fzl/天使的翅膀 - 安琥.mp3" },
        { id: "2716892264", name: "如果很痛那就放手吧", artist: "44Luv.、Miya、48000hz", pic_id: "109951171327968496", url: "fzl/如果很痛那就放手吧 - 44Luv.、Miya、48000hz.mp3" },
        { id: "174963", name: "客官不可以", artist: "徐良、小凌", pic_id: "28587302323242", url: "fzl/客官不可以 - 徐良、小凌.mp3" },
        { id: "165379", name: "小星星", artist: "汪苏泷", pic_id: "109951172128596445", url: "fzl/小星星 - 汪苏泷.mp3" },
        { id: "32897777", name: "年轮", artist: "汪苏泷", pic_id: "2899412164997218", url: "fzl/年轮 - 汪苏泷.mp3" },
        { id: "191660", name: "当你孤单你会想起谁", artist: "张栋梁", pic_id: "19110611602668709", url: "fzl/当你孤单你会想起谁 - 张栋梁.mp3" },
        { id: "2055215325", name: "怎么会", artist: "YKEY", pic_id: "109951168675543929", url: "fzl/怎么会 - YKEY.mp3" },
        { id: "0", name: "我们的纪念", artist: "李雅微", url_id: "37853789", pic_id: "3298534889073761", lyric_id: "37853789", url: "fzl/我们的纪念 - 李雅微.mp3" },
        { id: "297587", name: "我们都是好孩子", artist: "王筝", pic_id: "73667279078627", url: "fzl/我们都是好孩子 - 王筝.mp3" },
        { id: "27646693", name: "断桥残雪", artist: "许嵩", pic_id: "109951172188951978", url: "fzl/断桥残雪 - 许嵩.mp3" },
        { id: "209643", name: "日不落", artist: "蔡依林", pic_id: "109951163200168756", url: "fzl/日不落 - 蔡依林.mp3" },
        { id: "419827614", name: "月光", artist: "徐良、阿悄", pic_id: "109951164016069144", url: "fzl/月光 - 徐良、阿悄.mp3" },
        { id: "60394", name: "有一种爱叫做放手", artist: "阿木", pic_id: "109951163067908206", url: "fzl/有一种爱叫做放手 - 阿木.mp3" },
        { id: "167876", name: "有何不可", artist: "许嵩", pic_id: "109951172899966259", url: "fzl/有何不可 - 许嵩.mp3" },
        { id: "66525", name: "有没有人告诉你", artist: "陈楚生", pic_id: "53876069773370", url: "fzl/有没有人告诉你 - 陈楚生.mp3" },
        { id: "165340", name: "有点甜", artist: "汪苏泷、By2", pic_id: "109951164176658680", url: "fzl/有点甜 - 汪苏泷、By2.mp3" },
        { id: "394748", name: "棉花糖", artist: "至上励合", pic_id: "109951163077752483", url: "fzl/棉花糖 - 至上励合.mp3" },
        { id: "1807891673", name: "死一样的痛过（XIKINIE BOOTLEG）", artist: "XIKINIE", pic_id: "109951168492797397", url: "fzl/死一样的痛过（XIKINIE BOOTLEG） - XIKINIE.mp3" },
        { id: "167844", name: "灰色头像", artist: "许嵩", pic_id: "109951172202579057", url: "fzl/灰色头像 - 许嵩.mp3" },
        { id: "2715088071", name: "爱上瘾", artist: "Ausxlll海川、冰加一、玻璃心", pic_id: "109951171301340531", url: "fzl/爱上瘾 - Ausxlll海川、冰加一、玻璃心.mp3" },
        { id: "163635", name: "爱我就跟我走", artist: "王鹤铮", pic_id: "131941395351050", url: "fzl/爱我就跟我走 - 王鹤铮.mp3" },
        { id: "174960", name: "犯贱", artist: "徐良、阿悄", pic_id: "28587302323242", url: "fzl/犯贱 - 徐良、阿悄.mp3" },
        { id: "27646687", name: "玫瑰花的葬礼", artist: "许嵩", pic_id: "109951172188951978", url: "fzl/玫瑰花的葬礼 - 许嵩.mp3" },
        { id: "26599019", name: "秋天不回来", artist: "王强", pic_id: "109951163288670556", url: "fzl/秋天不回来 - 王强.mp3" },
        { id: "167827", name: "素颜", artist: "许嵩、何曼婷", pic_id: "109951169829246225", url: "fzl/素颜 - 许嵩、何曼婷.mp3" },
        { id: "174961", name: "红装", artist: "徐良、阿悄", pic_id: "28587302323242", url: "fzl/红装 - 徐良、阿悄.mp3" },
        { id: "2724465845", name: "要我怎么想", artist: "陈奕楠", pic_id: "109951171439406741", url: "fzl/要我怎么想 - 陈奕楠.mp3" },
        { id: "2725649828", name: "讨借口", artist: " 苏效音", pic_id: "109951171439406741", url: "fzl/讨借口 - 苏效音.mp3" },
        { id: "135394", name: "该死的温柔", artist: "马天宇", pic_id: "109951167482694502", url: "fzl/该死的温柔 - 马天宇.mp3" },
        { id: "2661929568", name: "说永远太遥远", artist: "诗藏旧梦深", pic_id: "109951170337361619", url: "fzl/说永远太遥远 - 诗藏旧梦深.mp3" },
        { id: "314773", name: "贝多芬的悲伤", artist: "萧风", pic_id: "104453604654317", url: "fzl/贝多芬的悲伤 - 萧风.mp3" },
        { id: "2644504495", name: "还没有听到", artist: "诗藏旧梦深", pic_id: "109951170132294979", url: "fzl/还没有听到 - 诗藏旧梦深.mp3" },
        { id: "353066", name: "迷人的危险", artist: "Flow", pic_id: "109951172341273360", url: "fzl/迷人的危险 - Dance Flow.mp3" },
        { id: "1890724195", name: "遥不可及", artist: "何雨溪", pic_id: "109951166567254649", url: "fzl/遥不可及 - 何雨溪.mp3" },
        { id: "92939", name: "那女孩对我说", artist: "黄义达", pic_id: "109951167283458273", url: "fzl/那女孩对我说 - 黄义达.mp3" },
        { id: "1816107082", name: "闹够了没有", artist: "孙灵乔", pic_id: "109951167629202216", url: "fzl/闹够了没有 - 孙灵乔.mp3" },
        { id: "411214279", name: "雅俗共赏", artist: "许嵩", pic_id: "3431575794705764", url: "fzl/雅俗共赏 - 许嵩.mp3" },
        { id: "2079378195", name: "非主流", artist: "康熙、MISTERK", pic_id: "109951168892771427", url: "fzl/非主流 - 康熙、MISTERK.mp3" },
        { id: "165347", name: "风度", artist: "汪苏泷", pic_id: "109951164176658680", url: "fzl/风度 - 汪苏泷.mp3" },
        { id: "5376679", name: "불꽃", artist: "코요태(KYT)", pic_id: "109951171367220068", url: "fzl/불꽃 - 코요태(KYT).mp3" },
        { id: "2060301521", name: "운명", artist: "Why", pic_id: "109951168709603549", url: "fzl/운명 - Why.mp3" },
        { id: "5400327", name: "죽을 만큼 아파서", artist: "MC 몽、Mellow", pic_id: "109951170230338269", url: "fzl/죽을 만큼 아파서 - MC 몽、Mellow.mp3" }
        ]
    },
    { id: 8246775932 }, // 实时热度榜
    { id: 6723173524 }, // 网络热歌榜
    { id: 9224510341 }, // 重回非主流时代热歌
    { id: 9098534619 }, // 当年火遍大街小巷‖90后青春非主流回忆杀
    { id: 8218650747 }, // 非主流 | 90后网络歌曲回忆杀 合集
    { id: 21845217 }, // KTV唛榜
    { id: 3061593465 }, // 深度睡眠专用音乐
    { id: 2829733864 }, // 睡眠伴侣
    { id: 26467411 }, // 那些你熟悉却又不知道名字的轻音乐
    { id: 8113289667 }, // 分手快乐
    { id: 7725920397 }, // 徒步必听
    { id: 6732051320 }, // 俄语榜
    { id: 2653868848 }, // 【德语】莱茵河畔之风拂过心田
    { id: 7489682204 } // BPM 160 | 节奏有点猛 注意安全哦！
];

// 归一化：补全默认字段并自动锚定站点根（不受套文件夹层影响；勿改）
(function normalizeMusicList() {
    var musicRoot = MUSIC_BASE_URL
        ? String(MUSIC_BASE_URL).replace(/\/+$/, '') + '/'
        : (typeof location !== 'undefined' ? location.origin + '/' : '/');
    function resolveUrl(url) {
        if (!url || /^https?:\/\//i.test(url)) return url || '';
        return musicRoot + String(url).replace(/^\/+/, '');
    }
    for (var i = 0; i < musicList.length; i++) {
        var pl = musicList[i];
        if (!Array.isArray(pl.item)) continue;
        for (var j = 0; j < pl.item.length; j++) {
            var m = pl.item[j];
            var full = {
                id: m.id,
                name: m.name,
                artist: m.artist,
                album: m.album || "",
                source: m.source === undefined ? "netease" : m.source,
                url_id: m.url_id === undefined ? m.id : m.url_id,
                pic_id: m.pic_id === undefined ? m.id : m.pic_id,
                lyric_id: m.lyric_id === undefined ? m.id : m.lyric_id,
                pic: m.pic || "",
                url: resolveUrl(m.url || "")
            };
            pl.item[j] = full;
        }
    }
})();
