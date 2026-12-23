# LUMIQ Products

独立的三语产品目录，来自官网产品页版本 `91a6b21`。默认打开日文，包含 7 款产品和 4 款 Friends 配件。仅产品目录、详情、配件和语言切换可跳转。页首其他栏目、页尾非产品条目、联系和 VIP 入口仅展示文字。产品详情里的问答可正常展开。此目录只含产品前端，管理后台位于相邻的 admin 目录。邮件报名和购物车提交保持停用。

## 运行

前后台联动部署请使用[仓库根目录的部署手册](../../README.md)。若仅预览内建产品目录，请在当前目录使用 Node.js 24 执行 `npm ci` 和 `npm run dev`。独立预览不读取后台发布内容。

- 日本語 `/ja/products`
- 繁體中文 `/zh-hant/products`
- English `/en/products`

## 维护

页面内容位于 `components/product-catalog/copy`，默认素材映射在 `components/product-catalog/media.json`。在 `public/product-assets` 放入同编号的文件后重新构建即可覆盖默认素材，如 `PRD-01.webp`。同编号只保留一种格式。
视频区沿用设计稿的播放图标与占位文案。没有视频文件时不加载播放器。以后在 public/product-assets 放入下表中的文件并重新部署即可启用，也可用同名 webm 文件。

| 产品 | 文件 |
| --- | --- |
| Tablet | TAB-V01.mp4 |
| Ola | OLA-V01.mp4 |
| OlaGo | OGO-V01.mp4 |
| Orb | ORB-V01.mp4 |
| Band | BND-V01.mp4 |
| Toy | TOY-V01.mp4 |
| Print | PRT-V01.mp4 |

library 下名称以 concept-、hd- 或 studio- 开头的图片含 AI 生成或重绘内容，产品细节、屏幕文字等以品牌方最终素材为准。Friends 配件入口为 /ja/products/friends，替换语言前缀可切换到其他语言。
