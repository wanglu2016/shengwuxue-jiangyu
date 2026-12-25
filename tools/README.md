# 怎样从头做一遍

**1 取数。** 2026 年 12 月 25 日取的一份，已经存在本仓库的八个 `raw-*` 分支上，可以直接用。想取新的，就在 GitHub 上手动运行“取数”工作流（`.github/workflows/qushu.yml`），八个脚本在 `tools/qushu/`，结果会盖掉原来的分支。把它们克隆到同一个目录下，目录名去掉 `raw-`，下面叫它 `<raw>`。

```
for k in taxa taxa2 genes loc pbdb clades phylopic pic; do
  git clone --depth 1 -b raw-$k https://github.com/wanglu2016/shengwuxue-jiangyu <raw>/$k; done
```

| 脚本 | 取什么 | 从哪里 |
| --- | --- | --- |
| `taxa.py` `taxa2.py` | 各类生物的种数、论文数、基因组数；十一种实验动物的逐年论文数 | 生命目录、PubMed、NCBI Datasets |
| `genes.py` `loc.py` | 每个基因每年的论文、位置、带位 | NCBI Gene、PubMed、UCSC |
| `pbdb.py` `clades.py` | 化石属的首现、末现、归属；按演化支的名单 | 古生物学数据库 |
| `phylopic.py` `pic.py` | 剪影（只取 CC0 与公有领域） | PhyloPic |

**2 排版。** 需要 Python 3（numpy、scipy、pandas、cairosvg、Pillow）和 Node。

```
python3 tools/parse.py                      # data/cities/*.txt → 校验 → cities.json、cities.csv
python3 tools/nianlun.py                    # 年轮：排导管、长木头 → assets/d-nianlun.js
python3 tools/dizhi.py                      # 地质年代 → assets/d-dizhi.js
python3 tools/shenshi.py <raw>/pbdb/out     # 深时：给七万个属各找一粒的位置 → assets/d-shenshi.js、data/huashi.csv
python3 tools/shengling.py <raw>            # 生灵：四把尺、剪影拼图 → assets/d-shengling.js、assets/sil.webp
python3 tools/jiyin.py <raw>                # 基因：两张排好的疆域 → assets/d-jiyin.js、data/jiyin.csv
python3 tools/dutu.py <raw>                 # 读图：十三条发现，数字和图现算 → tools/pages/dutu.html
python3 tools/shell.py                      # tools/pages/*.html 套上页头 → 根目录的六个网页
python3 tools/fonts.py <圆体.ttf> <EBGaramond-Italic.ttf> <思源黑体 SubsetOTF/SC 目录>
python3 tools/preview.py                    # 预览图
python3 tools/zip.py                        # 离线包
```

`tools/atlas.js` 和 `assets/atlas.js` 是同一份：带权的沃罗诺伊图，迭代到每格面积和数字对上。

想改内容，改 `data/` 里的文本：`cities/*.txt` 一行一个发现，写成 `名称|年份|人物|种类（见、理、法、争、错）|材料|承|驳|说明|诺奖年`，“承”和“驳”填别的发现的名称，用英文逗号隔开；改完从 `parse.py` 跑起。
