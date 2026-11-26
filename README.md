# 上海枫鸟建筑室内设计有限公司（FND-ART DESIGN）官方网站

极简美术馆纯白风、响应式单页静态网站（原生 HTML5 + CSS3 + JavaScript，零构建依赖，可直接部署至 Vercel）。

> **提示**：除公司正式名称「上海枫鸟建筑室内设计有限公司 / FND-ART DESIGN」外，当前所有占位文案、项目数据、团队成员、联系方式与图片均标有 **`示例`**，方便您按全文检索快速替换。

---

## 目录结构

```text
fnd-art-design/
├── index.html          # 单页主体结构、灯箱弹窗与联系表单
├── styles/main.css     # 极简美术馆视觉规范与电脑/平板/手机响应式样式
├── scripts/main.js     # 动态渲染作品集、分类筛选、灯箱切换与表单“已收到”交互
├── data/projects.json  # 作品集数据（分类、面积、地点、年份、说明文字）
├── assets/
│   ├── work/           # 作品大图与封面目录（work-01.svg ~ work-08.svg）
│   └── team/           # 团队成员头像目录（member-01.svg ~ member-03.svg）
├── vercel.json         # Vercel 静态部署配置
└── README.md           # 本说明文档
```

---

## 如何替换您的真实作品图片与文字

1. **替换作品图片**：
   - 将您的实景照片（推荐 `.jpg` 或 `.webp`，横向大图建议宽度 `1600px+`）放入 `assets/work/` 目录。
2. **修改作品文字与图片路径**：
   - 打开 `data/projects.json`，编辑每个项目的 `title`、`category`、`year`、`location`、`area`、`client`、`scope`、`cover`、`summary`、`description` 和 `highlights`，并删除 `（示例）` 标记即可。
   - 分类筛选栏（`categories`）支持按需增删，页面会自动重新计算数量并渲染。
3. **替换公司简介、服务、团队与联系方式**：
   - 直接在 `index.html` 中搜索 **`示例`**，逐项替换为您的真实简介、服务内容、团队成员头像（`assets/team/`）与联系信息。
4. **本地预览**：
   - 由于页面通过 `fetch('./data/projects.json')` 读取 JSON 数据，请通过本地静态服务器预览（例如在项目根目录运行 `npx serve .`），不要直接双击 `index.html` 以 `file://` 方式打开。
