# 🎄 Merry Christmas, 祎祎｜梦幻粉白魔法星轨 3D 圣诞树

融合吉卜力/新海诚电影感 **粉紫→星空蓝渐变夜空、手绘多角星芒、多股平行流光丝线与串珠星尘尾迹** 的专属互动圣诞网页。

## 快速运行
```bash
npm install
npm run dev
```

## 1 分钟定制给祎祎的内容
所有文案、合照与音乐入口都集中在 `src/config/giftConfig.js`：
- **修改昵称与标题**：编辑 `recipientName`、`heroTitle`、`heroSubtitle`
- **修改 4 封火漆情书文案**：编辑 `letters` 数组
- **修改现实礼物文案（梳子、护发精油）**：编辑 `gifts` 数组
- **放进你们的真实合照**：
  1. 把图片放进 `public/photos/`（如 `01.jpg` ~ `08.jpg`）
  2. 在 `src/config/giftConfig.js` 的 `photos` 里把 `url` 填为 `'./photos/01.jpg'`
  3. 也可以直接在网页底部点 **「照片墙 → 上传我们的照片」** 实时预览
- **替换圣诞 MP3 原曲**：默认内置 Web Audio 经典圣诞八音盒串烧（《We Wish You a Merry Christmas》《Jingle Bells》《Silent Night》）；若想换 MP3，放到 `public/music/christmas.mp3` 并将 `customMusicUrl` 改为 `'./music/christmas.mp3'`。

## 打包发给女朋友
```bash
npm run build
```
生成的 `dist/` 目录可直接拖入 Vercel / Netlify / Cloudflare Pages 免费生成 HTTPS 链接发给祎祎（HTTPS 链接下手机和电脑均可直接开启摄像头手势交互）。
