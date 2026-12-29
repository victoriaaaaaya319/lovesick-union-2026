"""把原始字型瘦身成網頁用的 woff2（跟心理測驗同一套做法）。

原始字型一個就 10 幾 MB，手機會載很久，所以只留：
  - 英數與常用標點
  - Big5 常用字（約 5400 字，涵蓋絕大部分繁中文字）
  - 回顧檔案裡實際出現的每一個字（就算是罕用字也會收進來）
標題字型只收回顧檔案裡出現的字（所以改了標題、情報名稱要重跑）。

用法（需要 pip install fonttools brotli）：
  python tools/make-fonts.py <內文字型.otf> <標題字型.otf> <提示字型.otf> <綠色標題字型.ttc>
  內文：NotoSansMonoCJKtc-Regular.otf
  標題：NotoSansCJKtc-Black.otf（思源黑體 Black）
  提示：NotoSansCJKtc-Bold.otf（思源黑體 Bold，操作提示那層遮罩用；改了提示的字要重跑）
  綠色標題：GenSenRounded2-H.ttc（源泉圓體 H，螢光綠的大標題和大數字用；檔案裡有四套，取第一套 TW）

改了文字、出現罕用字顯示成別的字體時，重跑一次即可。
"""
import pathlib
import sys

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent


def file_chars():
    chars = set(chr(c) for c in range(0x20, 0x7F))
    for name in ["recap-data.js", "index.html", "app.js"]:
        chars |= set((ROOT / name).read_text(encoding="utf-8"))
    return chars


def charset():
    chars = file_chars()
    chars |= set("，。、；：？！「」『』（）《》〈〉…—～・♥✓→←⬇　")
    # Big5 常用字區（A440–C67E）
    for hi in range(0xA4, 0xC7):
        for lo in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
            try:
                chars |= set(bytes([hi, lo]).decode("big5"))
            except UnicodeDecodeError:
                pass
    return "".join(sorted(c for c in chars if c.isprintable()))


def make(src, out, text, number=0):
    opts = subset.Options()
    opts.font_number = number  # .ttc 一個檔案裡有好幾套字，指定用第幾套
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    out.parent.mkdir(exist_ok=True)
    subset.save_font(font, str(out), opts)
    print(f"{out.relative_to(ROOT)}: {out.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    body_src, title_src = sys.argv[1], sys.argv[2]
    guide_src = sys.argv[3] if len(sys.argv) > 3 else None
    neon_src = sys.argv[4] if len(sys.argv) > 4 else None
    text = charset()
    print(f"收錄 {len(text)} 個字")
    make(body_src, ROOT / "fonts" / "body.woff2", text)
    # 標題字型只用在大字和數字，只收檔案裡出現的字就好
    used = "".join(sorted(c for c in file_chars() if c.isprintable()))
    make(title_src, ROOT / "fonts" / "title.woff2", used)
    # 綠色標題字型也只收檔案裡出現的字
    if neon_src:
        make(neon_src, ROOT / "fonts" / "neon.woff2", used)
    # 操作提示的字都寫在 index.html，只收那個檔案裡出現的字
    if guide_src:
        html = set(chr(c) for c in range(0x20, 0x7F)) | set((ROOT / "index.html").read_text(encoding="utf-8"))
        make(guide_src, ROOT / "fonts" / "guide.woff2", "".join(sorted(c for c in html if c.isprintable())))
