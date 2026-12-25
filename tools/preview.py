"""预览图：先在仓库根目录起 python3 -m http.server 8123，再跑 python3 tools/preview.py。需要 playwright。"""
import os
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=[('preview','index.html',5000),('preview-shengling','shengling.html',5000),('preview-shenshi','shenshi.html#t=68',6000),('preview-jiyin','jiyin.html',6000),('preview-tuiyan','tuiyan.html',9000),('preview-dutu','dutu.html',1500)]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,u,t in P:
        g=b.new_page(viewport=dict(width=1440,height=900));g.goto('http://localhost:8123/'+u);g.wait_for_timeout(t);g.screenshot(path=f'{R}/assets/{n}.jpg',type='jpeg',quality=84);g.close();print(n,os.path.getsize(f'{R}/assets/{n}.jpg')//1024,'KB')
