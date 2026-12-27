# 竖屏小游戏合集

三款游戏都可以用手机浏览器直接玩，最高纪录保存在本机。

| 在线试玩 | 玩法 |
| --- | --- |
| [瞪眼食 · 一筷子吃穷老板](https://mashirokurisu.github.io/payday-hook/stew/) | 三文钱下三筷。食材浮起来时下筷，粉条闪光时能带起两块。 |
| [别让老板发现我摸鱼](https://mashirokurisu.github.io/payday-hook/slacker/) | 单击切换工作和摸鱼，躲过周一到周五的巡查。留神老板折返！ |
| [打工人捞金记](https://mashirokurisu.github.io/payday-hook/) | 瞄准工资袋和年终奖，在下班前攒够房租。 |

## 打工人捞金记 v0.3

一款竖屏像素风抓钩游戏。盯住工资袋、项目奖金和年终奖，在下班前攒够房租。老板的大饼一分钱不值，临时需求还会倒扣 300 元。

单击画面或按空格出钩，第一钩开始计时。按 P 暂停、I 查看图鉴、M 切换音效。达标后可以提前下班，也可以继续挑战最高分。

| 关卡 | 目标 | 初始时间 | 初始钩数 |
| --- | ---: | ---: | ---: |
| 房租保卫战 | 3000 | 30 秒 | 不限 |
| 还清账单 | 3800 | 28 秒 | 11 |
| 奶茶自由 | 4200 | 26 秒 | 10 |
| 离职基金 | 4500 | 24 秒 | 9 |
| 提前退休 | 5000 | 22 秒 | 8 |

## 本地运行与发布

每款游戏独立放在 `projects/` 下，使用原生 Canvas 2D。用 Node.js 18 或更高版本运行对应命令，即可在仓库根目录生成可离线打开的单文件 HTML。构建无需安装依赖。

```sh
node tools/stew-preview.cjs
node tools/slacker-preview.cjs
node tools/payday-preview.cjs
```

GitHub Pages 从 `main` 分支的 `docs/` 发布。捞金记保留原有根地址，运行 `node tools/payday-preview.cjs` 会同步生成 `docs/index.html`。

更新瞪眼食或摸鱼时，运行 `node tools/pages.cjs stew` 或 `node tools/pages.cjs slacker`，再将源码与对应的 `docs/` 子目录一起提交。图片和音效以独立文件部署。根目录的离线版不需要提交。
