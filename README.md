# Nanocode38's Blog

一个基于纯 HTML/CSS/JavaScript 构建的个人博客网站，采用现代毛玻璃（Glassmorphism）设计风格。

## 特性

- **毛玻璃 UI** — 全站 `backdrop-filter` 玻璃态设计，半透明卡片与边框
- **动态背景** — 渐变浮动光球 + 网格叠加层动画
- **丰富动效** — 打字机标题、数字滚动、卡片交错入场、滚动渐显、阅读进度条
- **Markdown 支持** — 文章使用 Markdown 编写，支持代码高亮、表格、引用等
- **分类系统** — 基于目录结构的多级分类，支持嵌套
- **标签云** — 自动聚合文章标签
- **搜索功能** — 客户端实时搜索过滤
- **响应式布局** — 适配桌面与移动端
- **零依赖部署** — 无需服务器，双击 `index.html` 即可本地查看，可直接部署到 GitHub Pages

## 快速开始

###  prerequisites

- Python 3.8+
- 推荐安装依赖以获得最佳 Markdown 渲染效果：

```bash
pip install markdown PyYAML
```

> 不安装依赖也可以运行，构建脚本会使用内置的基础转换器（功能有限）。

### 构建

```bash
python build.py
```

构建脚本会扫描 `Blog/` 目录下的所有 Markdown 文件，生成 `posts-data.js`。

### 本地查看

直接双击 `index.html` 在浏览器中打开即可。

### 开发服务器（可选）

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080`。

## 写博客

在 `Blog/` 目录下创建 `.md` 文件即可添加新文章。

### 文件命名

文件名格式为 `日期-标题.md`，例如：

```
2026-07-20-hello-world.md
```

### Front Matter

每篇文章支持 YAML front matter：

```markdown
---
title: "文章标题"
date: 2026-07-20
tags: [标签1, 标签2, 标签3]
summary: "文章摘要，显示在列表页"
---

正文内容（Markdown 格式）
```

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 否 | 文章标题，默认从文件名提取 |
| `date` | 否 | 发布日期，默认从文件名提取 |
| `tags` | 否 | 标签列表，用于标签云和筛选 |
| `summary` | 否 | 文章摘要，默认取第一段文字 |

### 分类

在 `Blog/` 下创建子目录即为分类，目录名即分类名，支持多级嵌套：

```
Blog/
├── tech/                  → 分类: tech
│   ├── article.md
│   └── web/               → 分类: tech/web
│       └── article.md
└── life/                  → 分类: life
    └── article.md
```

## 部署到 GitHub Pages

1. 在 GitHub 创建仓库并推送本项目
2. 进入仓库 **Settings → Pages**
3. Source 选择 **Deploy from a branch**，分支选择 `main`，目录选择 `/ (root)`
4. 保存后等待部署完成

每次更新文章后：

```bash
python build.py
git add .
git commit -m "update blog"
git push
```

GitHub Pages 会自动重新部署。

## 项目结构

```
├── index.html          # 主页面
├── style.css           # 样式文件（毛玻璃效果 + 动效）
├── app.js              # 前端逻辑（路由、渲染、搜索）
├── build.py            # 构建脚本（扫描 Markdown → 生成数据）
├── posts-data.js       # [自动生成] 文章数据
├── Data/               # 静态资源（头像等）
│   └── Avatar.jpg
└── Blog/               # 博客文章目录
    ├── *.md            # 文章（Markdown）
    └── <category>/     # 分类子目录
```

## 技术栈

- **HTML5** + **CSS3**（Glassmorphism、Grid、Flexbox、Animations）
- **Vanilla JavaScript**（无框架依赖）
- [marked.js](https://github.com/markedjs/marked) — Markdown 渲染（CDN）
- [highlight.js](https://highlightjs.org/) — 代码语法高亮（CDN）
- **Python** — 构建脚本

## 许可证

[MIT License](LICENSE)
