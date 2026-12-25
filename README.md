# まる、いってくる。

赤いまるが72秒間、いちども途切れずに姿を変えつづけるモーショングラフィックスです。10の場面それぞれに、AIへの頼み方が付いています。

https://sorafjah.github.io/graphics/

- 映像はブラウザがその場で描いています（動画ファイルではありません）。曲と効果音も計算で作りました（`tools/music.py`）。
- 書体は Zen Maru Gothic（SIL Open Font License、`font/OFL.txt`）です。

# 線は、息をする。（sen/）

64本の線だけが、一度も切れずに、平行線、円、多角形、糸かけ、七宝、花、くらげへと変わっていく90秒の映像です。白黒とカラーを選べます。

https://sorafjah.github.io/graphics/sen/

- 音は `tools/music_sen.py` で計算して作りました。書体は Zen Kaku Gothic New（SIL Open Font License、`sen/font/OFL.txt`）です。

# さわると、おどる。（sawaru/）

指でさわると、動き・音・色・形・背景が変わるモーショングラフィックスです。ことば、かたち、すみながし、げん、ぷに、ひかり、はえる、タイルの8つの世界があり、おまかせでは順に移り変わります。何が変わるかは設定で選べます。

https://sorafjah.github.io/graphics/sawaru/

- 絵も音もブラウザがその場で作っています。世界ごとの処理は `sawaru/worlds/`、音は `sawaru/sound.js`、指の入力と設定は `sawaru/app.js` です。
- 書体は Dela Gothic One と BIZ UDPGothic（SIL Open Font License、`sawaru/font/`）です。
