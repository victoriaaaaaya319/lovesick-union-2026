/* ============================================================
   癡情工會年度回顧：數字都在這裡改
   改完存檔、重新整理網頁就會更新（合計、百分比、排行榜會自動算）
   ============================================================ */
const RECAP = {
  year: 2026,

  /* 結尾的續約按鈕：label 是按鈕上的字，url 是點了要開的連結（跟心理測驗的升級按鈕同一個）
     url 留空就不會出現這顆按鈕 */
  renew: { label: "立即升級 2027 真金工友", url: "https://s.no8.io/link/channels/RBE3uqEn3g" },

  /* 第一章：工友人數
     total  = 目前會員數
     joined = 今年加入的人數 */
  members: {
    gold:   { total: 276,  joined: 102 },   // 真金
    silver: { total: 3587, joined: 1389 },  // 白銀
  },

  /* 第二章：癡心情報 */
  news: {
    // 今年總共發布了幾篇
    published: 25,

    /* 精選留言：照順序一組一組排成頁面，插在結尾前面。有兩種寫法：
       (1) 一期的留言 { no, img, intro, list }
           no    是哪一期（標題會自動從下面的 issues 帶出來）
           img   這一期的橫幅圖（有圖就每一頁都放圖，沒有就顯示期數和標題）
           intro 留言上面那句說明（可以不寫）
           list  留言，一則一行，照原文貼上；要換行就寫 \n
                 只有內容就寫 "文字"；要標名字或加小字註解就寫 { name: "名字", text: "內容", note: "小字" }
           一頁最多 3 則，字太多會自動分到下一頁；畫面比較矮的手機會自動把字縮小一點
       (2) 過場的一句話 { say: "文字" }，會自己佔一頁；要換行就寫 \n
       (3) 一個大數字 { stat: { lead: 上面那句, num: 數字, unit: 下面那句, parts: [{ label: 名稱, num: 數字, unit: 單位 }] } }
       (4) 主打某一期 { best: { lead: 上面那句, no: 期數, img: 橫幅圖, count: 數字, unit: 單位, note: 最下面那句 } }
       留言是模擬的時候把 commentsMock 改成 true，畫面右上會出現「模擬留言」 */
    commentsMock: false,
    comments: [
      {
        stat: {
          lead: "今年 7 月到 12 月\n我們總共收到",
          num: 96,
          unit: "則小心得 💜",
          parts: [
            { label: "電子報《癡心情報》", num: 87, unit: "則" },
            { label: "podcast《這聲好啊！》", num: 9, unit: "則" },
          ],
        },
      },
      { best: { lead: "回饋最多的一期是", no: 14, img: "images/banner-14.webp", count: 7, unit: "則", note: "以下節錄幾則工友的分享" } },
      {
        no: 15,
        img: "images/banner-15.webp",
        intro: "大家跟我們分享了各種有趣的熱炒小吃",
        list: [
          "必點炒海瓜子、薑絲大腸、三杯雞、金沙蝦球、蔥爆牛肉.....但最愛的還是和朋友相處的氛圍",
          "肯定要吃炒山蘇或水蓮的啊！有山有水，雙齊全！",
          "酒後心聲 熱炒 還有看到 我最愛的 金沙中卷 懂吃",
        ],
      },
      {
        no: 11,
        img: "images/banner-11.webp",
        intro: "我們請大家分享，自己喜歡的「台灣的海」的歌",
        list: [
          "當然就是台語經典歌曲「海波浪」啦！！！\n國語的話就是經典童謠「捕魚歌」！！！",
          "伍佰 海上的島",
          "海海人生",
        ],
      },
      {
        no: 14,
        img: "images/banner-14.webp",
        list: [
          // 瑩瑩那則太長，先收起來了；原文留在電腦裡的「文案整理.md」（那個檔案不會上傳）
          { name: "奇奇", text: "明天就要上到十樓去水源劇場看樓上的好人，看完之後下樓的我肯定也變得不一樣了😍" },
          { name: "Mao", text: "一直都很喜歡看排練場的花絮，感覺有種在知道台上的光鮮，也能窺得背後的那些辛苦及各個小故事……歡迎多發排練場日常～" },
          { name: "YHY", text: "可以看到排練劇的生活細節，大概是一種偷看的感覺？生活感和距離感是微妙的並存。" },
        ],
      },
      {
        no: 12,
        img: "images/banner-12.webp",
        list: [
          { name: "家家", text: "我很喜歡文中講到的，「誰決定你是這樣的人？」，是你、是他/她或是自己，每個人的想法不同，所呈現的就有所不同，是戲，是夢，也是一種生活" },
          { name: "奇奇", text: "很喜歡將「如夢幻泡影」和劇場連結的說法，劇場也是演員、導演、編劇、燈光、服裝、音樂、行政以及觀眾等等因緣聚合而成才能成就一齣戲，然後一夜過後因緣離散即滅的存在，但一齣好戲是會留在觀眾的心裡❤️" },
          { name: "阿杯", text: "如夢幻泡影 是看見它如何形成 存在是在當下那一刻" },
        ],
      },
    ],

    // 排行榜數字是模擬的時候寫 true，畫面右上會出現「模擬數據」
    mock: false,
    // 排行榜要列出前幾名（照 opens 開信人數排）
    top: 5,

    /* 每一期一行：
       no 期數、title 標題、opens 已開封人數、rate 開信率（%）、img 封面（沒有就不寫）
       數字來源：試算表「社群各管道數據(榨汁表)」的「02 每周更新│edm-數據」分頁，2026/12/30 讀取
       - 還沒有數字的期數 opens 寫 null，不會進排行榜
       - 有封面的期數才會出現在封面牆
       - 8-1「中元節日期勘誤」是更正信，沒有列進來 */
    issues: [
      { no: 1,  title: "不再專注的年代，我還不想被離心力甩出去。", opens: 765,  rate: 31.55 },
      { no: 2,  title: "「派對聚會不敗的古早味，家裡零食櫃溯源。」", opens: 762,  rate: 30.61 },
      { no: 3,  title: "「那已經是小小的我們眼中的百貨公司。」",   opens: 378,  rate: 14.54 },
      { no: 4,  title: "生日",                                     opens: 547,  rate: 21.23 },
      { no: 5,  title: "當攝影的手拿起奶瓶【癡情的人：許原】",     opens: 747,  rate: 28.37 },
      { no: 6,  title: "到家前注意腳下",                           opens: 335,  rate: 12.67 },
      { no: 7,  title: "茶山國小",                                 opens: 435,  rate: 16.48 },
      { no: 8,  title: "中元節",                                   opens: 517,  rate: 19.60 },
      { no: 9,  title: "種一株街邊的風采",                         opens: 789,  rate: 29.94 },
      { no: 10, title: "市場疊放陳列生活的滋味",                   opens: 831,  rate: 31.54 },
      { no: 11, title: "搧海風",                                   opens: 816,  rate: 31.10 },
      { no: 12, title: "一夜如夢",                                 opens: 823,  rate: 30.48, img: "images/news-12.webp" },
      { no: 13, title: "排練場的階段性儀式",                       opens: 833,  rate: 30.91, img: "images/news-13.webp" },
      { no: 14, title: "排練場的樓上樓下",                         opens: 818,  rate: 30.71, img: "images/news-14.webp" },
      { no: 15, title: "遲到罰三杯",                               opens: 923,  rate: 32.79, img: "images/news-15.webp" },
      { no: 16, title: "癡情工會與你實體見面！",                   opens: 1060, rate: 35.65 },
      { no: 17, title: "活在噪音的世界裡",                         opens: 961,  rate: 32.50 },
      { no: 18, title: "十分鐘的夕陽魔法",                         opens: 930,  rate: 30.09 },
      { no: 19, title: "誰在劇場？誰是公眾？",                     opens: 930,  rate: 30.09 },
      { no: 20, title: "青春不等人 那我跑給它追",                  opens: 1145, rate: 37.10, img: "images/news-20.webp" },
      { no: 21, title: "分隔島上的客廳",                           opens: 1107, rate: 36.13, img: "images/news-21.webp" },
      { no: 22, title: "回看那些眾人的身影",                       opens: 1016, rate: 33.25 },
      { no: 23, title: "記憶中有一個小公園",                       opens: 938,  rate: 30.77, img: "images/news-23.webp" },
      { no: 24, title: "行動探知課：在那些行動背面",               opens: null, rate: null,  img: "images/news-24.webp" },
      { no: 25, title: "12月25日的兩種名字",                       opens: null, rate: null,  img: "images/news-25.webp" },
    ],
  },
};
