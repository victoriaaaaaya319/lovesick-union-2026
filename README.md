# 癡情工會年度回顧

像限時動態一樣一頁一頁播的年度回顧：淺粉到桃紅的背景，加上一圈一圈往外擴散的桃紅色愛心，配色跟心理測驗同一組。以手機直式為主，電腦上會維持直式置中。

純靜態網頁（HTML + CSS + JS），不需要後端，可以直接放上 GitHub Pages。

## 檔案說明

| 檔案 | 用途 |
|---|---|
| `recap-data.js` | **數字都在這裡改**（工友人數、癡心情報每一期的數字） |
| `index.html` | 每一頁的文字（標題、小字） |
| `style.css` / `app.js` | 樣式、換頁與動畫，一般不用動 |
| `images/news-期數.webp` | 癡心情報封面 |

## 怎麼換成自己的內容

1. **工友人數**：改 `recap-data.js` 的 `members`。合計、百分比、「每 10 位有幾位」都會自動算。
2. **癡心情報排行榜**：`issues` 每一期的 `opens`（開信人數）和 `rate`（開信率），數字來自試算表「社群各管道數據(榨汁表)」的「02 每周更新│edm-數據」分頁。排行榜照 `opens` 自動排，還沒有數字的期數寫 `null` 就不會進榜；要列前幾名改 `top`。
3. **精選留言**：改 `comments`，照順序一組一組排成頁面。一期的留言寫 `no`（期數）、`img`（橫幅圖）、`intro`（說明）、`list`（留言，可以標名字和小字註解）；一頁最多 3 則，字太多會自動分頁。留言之間想插一句過場的話，加一行 `{ say: "文字" }`；小心得總數那頁是 `stat`，「回饋最多的一期」那頁是 `best`。寫法範例在檔案裡。
4. **發布篇數**：改 `published`。
5. **新增一期或補封面**：封面圖放進 `images/`，在 `issues` 那一期加上 `img`。有封面的期數才會出現在封面牆；排行榜上沒有封面的期數會先放一顆愛心。
6. **改了標題或情報名稱**：大字用的字型只收了檔案裡出現過的字，出現新字要重跑一次字型（見下面）。

## 操作方式

- 點畫面右邊：下一頁；點左邊：上一頁
- 按住畫面：暫停
- 電腦可以用鍵盤左右鍵
- 每一頁停留幾秒：`index.html` 裡各頁的 `data-dur`（毫秒）

## 背景音樂

音樂檔是 `media/bgm.mp3`（128kbps，循環播放）。要換音樂就用同樣的檔名蓋掉，再把 `index.html` 裡 `media/bgm.mp3?v=1` 的數字加一。瀏覽器規定要先點一下才能出聲，所以是從封面點進去才開始播；右上角的喇叭按鈕可以關掉。音量在 `app.js` 的 `bgm.volume`。

## 重做字型

需要 `pip install fonttools brotli`，在這個資料夾執行：

```
python tools/make-fonts.py <NotoSansMonoCJKtc-Regular.otf 的路徑> <NotoSansCJKtc-Black.otf 的路徑> <NotoSansCJKtc-Bold.otf 的路徑> <GenSenRounded2-H.ttc 的路徑>
```

## 發佈到 GitHub Pages

1. 在 GitHub 建一個新的 repository（設為 Public）
2. 把這個資料夾裡的所有檔案上傳到 repository 根目錄
3. 進入 repository 的 **Settings → Pages**
4. Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save
5. 等 1～2 分鐘，網址會是 `https://你的帳號.github.io/repository名稱/`

## 本機預覽

在這個資料夾執行：

```
python -m http.server 8769
```

然後開 http://localhost:8769
