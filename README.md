# 生物学疆域图

把生物学放到显微镜底下看，一页换一种镜检方法。两千五百年的发现，是一截染了色的树茎；七万个有化石的属，是一块偏光下的薄片；人的两万个基因，是一个荧光标记的细胞核。

**在线看：<https://wanglu2016.github.io/shengwuxue-jiangyu/>**　　[从图里读出来的十三件事](https://wanglu2016.github.io/shengwuxue-jiangyu/dutu.html)

![年轮：六百七十二个发现，染成一截树茎的横切面](assets/preview.jpg)

## 六页

| 页 | 镜检方法 | 看什么 |
| --- | --- | --- |
| [年轮](https://wanglu2016.github.io/shengwuxue-jiangyu/) | 明视野，番红与固绿双染 | 圈是年代，扇区是 22 门学科，672 个大孔是 672 个发现，孔越大，后来接在它上面的越多。15 个被推翻的说法，是堵死的导管 |
| [生灵](https://wanglu2016.github.io/shengwuxue-jiangyu/shengling.html) | 暗视野 | 地球上的生物分成 125 格，用四把尺子轮流量：重量、种数、论文、读过的基因组。换一把尺，换一个地球 |
| [深时](https://wanglu2016.github.io/shengwuxue-jiangyu/shenshi.html) | 偏光 | 71,254 个有化石记录的属，一属一粒晶体。活着的亮，灭绝了就消光。拖动六亿年 |
| [基因](https://wanglu2016.github.io/shengwuxue-jiangyu/jiyin.html) | 荧光 | 人的 20,561 个会做蛋白质的基因，按染色体各占一块疆域，面积是论文数，亮度是那一年有多红 |
| [推演](https://wanglu2016.github.io/shengwuxue-jiangyu/tuiyan.html) | 相差 | 十二条方程，自己动起来：斑纹、鸟群、黏菌修路、向日葵、捕食、混沌、漂变、镰刀细胞、鹰与鸽、岛屿、彷徨试验、神经放电 |
| [读图](https://wanglu2016.github.io/shengwuxue-jiangyu/dutu.html) | | 从上面几张图的数据里算出来的十三件事 |

![深时：六千八百万年前，亮着的五千五百个属](assets/preview-shenshi.jpg)

![基因：每条染色体各占一块疆域](assets/preview-jiyin.jpg)

![生灵：按种数](assets/preview-shengling.jpg)

![推演：图灵的斑纹](assets/preview-tuiyan.jpg)

## 怎么用

- **拖年份**，或按播放。滚轮、双指放大，拖动平移，点一格看说明。
- **年轮**可以换四种颜色：学科、材料（借了谁的身体来看）、种类、诺奖。“线索”里有十二条路，从一个发现走到今天。
- **生灵**可以只看动物，或者不算人；再按“每种几篇”“读过几成”上色。
- **深时**的“五次”，直接跳到五次大灭绝。
- **基因**可以换成“一样大”，看看有多少是暗的。
- **推演**里每一条都能拖滑块、点画面。
- 网址会记住你看到的地方，可以直接发给别人。

## 读出了什么

- 六十年代末，用狗做的论文占常用实验动物论文的 16%，如今 4%；小鼠涨到 60%。
- 昆虫占了有名字的种的一半，只分到 1.1% 的论文；小鼠一种两百万篇，甲虫十二种才一篇。
- 一半的论文挤在 505 个人类基因上，还有 2,021 个一篇也没有。1990 年以前就有人写过的基因只占 13%，拿走了 2020 年以来 39% 的论文。
- 二叠纪末，61% 的属没有过来；腕足动物丢了 84%，双壳贝丢了 54%。

算法在 [`tools/dutu.py`](tools/dutu.py)。

## 下载

- [离线版（zip）](https://github.com/wanglu2016/shengwuxue-jiangyu/raw/main/download/shengwuxue-jiangyu-site.zip)：解压后双击 `index.html`，不用联网。
- 数据表：[672 个发现](https://github.com/wanglu2016/shengwuxue-jiangyu/raw/main/data/cities.csv)，[71,254 个化石属](https://github.com/wanglu2016/shengwuxue-jiangyu/raw/main/data/huashi.csv)，[20,561 个基因](https://github.com/wanglu2016/shengwuxue-jiangyu/raw/main/data/jiyin.csv)，[125 类生物](https://github.com/wanglu2016/shengwuxue-jiangyu/raw/main/data/shengling.csv)。

## 用的时候请当心

- **“年轮”由 AI（Claude）选定、写说明、连线。** 通读过一遍，查证了其中一部分，没有逐条请专家核对，会有错，也一定有偏心。连线平均每个一条半，孔的大小只能当大势看。古代年份是约数。
- **各类生物、各纪、各基因的中文说明也是 AI 写的**，不能拿来看病。
- **PubMed 偏医学**，生态、农学、分类学收得少，草木和虫子的论文数偏低。
- **没有化石，就没有它。** 有壳有骨的留得下，软的留不下。“深时”里亮着的粒数，不等于当时真有多少属，离今天越近越虚高。
- **哪篇论文讲哪个基因，是 NCBI 登记的**，有漏有错；2005 年和 2022 年前后几条线一起急跌，多半是登记的办法和人手变了。
- **推演是教学用的小模型**，参数挑过，好让人看清楚，不能拿去预测。

## 数据来源与许可

| 内容 | 来源 | 许可 |
| --- | --- | --- |
| 已命名种数 | [生命目录](https://www.catalogueoflife.org/) 2026 基础版 | CC BY 4.0 |
| 藻类种数 | [AlgaeBase](https://www.algaebase.org/)（Guiry 2024，《藻类学报》） | 数字引用 |
| 生物量 | [Bar-On、Phillips、Milo 2018](https://www.pnas.org/doi/10.1073/pnas.1711842115)，《美国国家科学院院刊》 | 数字引用 |
| 化石属的首现、末现、归属 | [古生物学数据库](https://paleobiodb.org/)（Paleobiology Database） | CC BY 4.0 |
| 论文数、基因、基因组 | NCBI 的 [PubMed](https://pubmed.ncbi.nlm.nih.gov/)、[Gene](https://www.ncbi.nlm.nih.gov/gene)、[Datasets](https://www.ncbi.nlm.nih.gov/datasets/) | 美国政府公开数据 |
| 染色体带 | [UCSC 基因组浏览器](https://genome.ucsc.edu/) hg38 | 公开数据 |
| 剪影 | [PhyloPic](https://www.phylopic.org/)，127 幅，作者名单在 [`data/jianying.csv`](data/jianying.csv) | CC0 或公有领域 |
| 三角剖分 | [delaunator](https://github.com/mapbox/delaunator) | ISC |
| 字体 | [寒蝉圆体](https://github.com/Warren2060/ChillRound)、[思源黑体](https://github.com/notofonts/noto-cjk)、[EB Garamond](https://github.com/octaviopardo/EBGaramond12)，按用字裁剪；裁剪后的圆体改名 Yuan | SIL OFL 1.1 |

数据都在 2026 年 12 月 25 日取。

本仓库的代码用 MIT 许可；文字和自己整理的数据用 CC BY 4.0；上表各项照原来的许可。

## 目录

```
index.html  shengling.html  shenshi.html  jiyin.html  tuiyan.html  dutu.html
assets/          页面用的脚本、数据、字体、剪影
data/            底本：发现、生物、地质年代、基因说明，和算好的四张表
tools/           从取数到排版到打包的全部脚本，见 tools/README.md
download/        离线版
```

本地运行：双击 `index.html` 即可，或 `python3 -m http.server` 后打开 <http://localhost:8000>。

## 同一套的别的图

[数学](https://github.com/wanglu2016/shuxue-jiangyu)　[医学](https://github.com/wanglu2016/yixue-jiangyu)　[心理学](https://github.com/wanglu2016/xinlixue-jiangyu)　[社会学](https://github.com/wanglu2016/shehuixue-jiangyu)　[经济学](https://github.com/wanglu2016/jingjixue-jiangyu)　[哲学](https://github.com/wanglu2016/zhexue-jiangyu)　[历史学](https://github.com/wanglu2016/lishixue-jiangyu)　[文学](https://github.com/wanglu2016/wenxue-jiangyu)　[佛教](https://github.com/wanglu2016/fojiao-jiangyu)　[人类知识](https://github.com/wanglu2016/zhishi-jiangyu)
