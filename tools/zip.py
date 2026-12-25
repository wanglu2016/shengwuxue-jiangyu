"""离线包：download/shengwuxue-jiangyu-site.zip。用法：python3 tools/zip.py"""
import re,zipfile
from pathlib import Path
R=Path(__file__).resolve().parents[1];O=R/'download'/'shengwuxue-jiangyu-site.zip';O.parent.mkdir(exist_ok=True);N='shengwuxue-jiangyu/'
NOTE='''生物学疆域图（离线版）

解压整个文件夹，双击 index.html 就能看，不用联网。
用最近两三年的 Chrome、Edge、Safari 或 Firefox 打开。
六页：年轮、生灵、深时、基因、推演、读图，从页头切换。
发现、说明由 AI（Claude）选写，没有逐条请专家核对，请当地图看，不要当教科书。

在线版：https://wanglu2016.github.io/shengwuxue-jiangyu/
源码与数据：https://github.com/wanglu2016/shengwuxue-jiangyu
'''
with zipfile.ZipFile(O,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in [*sorted(R.glob('*.html')),*sorted((R/'assets').rglob('*')),R/'LICENSE',R/'data'/'jianying.csv']:
        if f.is_file() and not f.name.startswith('preview'): z.write(f,N+str(f.relative_to(R)))
    z.writestr(N+'README.md','\n'.join(l for l in (R/'README.md').read_text('utf8').split('\n') if '](assets/preview' not in l))
    z.writestr(N+'使用说明.txt','\ufeff'+NOTE.replace('\n','\r\n'))
print(O.stat().st_size//1024,'KB')
