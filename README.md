# 省市三级联动与 GDP 数据展示系统

这是一个基于原生 JavaScript 和 Tailwind CSS v4 开发的现代化前端演示项目。项目实现了中国省、市、区县三级行政区划的联动选择，并能根据选择的区县动态加载和展示真实的 GDP 发展数据。

## ✨ 项目特色

- **三级联动选择**：支持省、市、区县的级联选择，交互流畅。
- **真实数据支持**：内置北京、上海、广东、浙江等 26 个省级行政区的真实行政区划数据。
- **按需加载**：采用数据分片策略，按需加载省份详情数据，优化首屏性能。
- **现代化 UI**：使用 Tailwind CSS v4 构建，包含玻璃拟态效果、平滑动画和响应式设计。
- **数据可视化**：直观展示近 4 年 GDP 数据及同比增长趋势（↑/↓）。
- **容器化部署**：提供完整的 Docker 和 Docker Compose 配置，支持一键部署。

## 📂 项目目录结构

```text
.
├── .husky/                 # Git 钩子
│   └── pre-commit          # 提交前: 自动执行构建校验
├── public/                 # 静态资源目录
│   ├── data/               # 分省份的详细数据文件 (按需加载)
│   ├── data.json           # 原始完整数据源
│   ├── provinces.json      # 省份列表索引文件
│   └── vite.svg
├── src/                    # 源代码目录
│   ├── main.js             # 核心业务逻辑 (数据获取、联动处理、UI渲染)
│   └── style.css           # 样式文件 (Tailwind CSS v4 配置)
├── .gitignore              # Git 忽略规则
├── Dockerfile              # Docker 镜像构建文件
├── docker-compose.yml      # Docker Compose 编排文件
├── index.html              # 应用入口 HTML
├── package.json            # 项目依赖与脚本
└── vite.config.js          # Vite 构建配置
```

## 🚀 项目部署与运行

### 方式一：本地开发运行

确保您的环境中已安装 Node.js (v18+)。

1. **安装依赖**

   ```bash
   npm install
   ```

2. **启动开发服务器**

   ```bash
   npm run dev
   ```

   启动后访问终端输出的本地地址（通常为 `http://localhost:5173`）。

3. **构建生产版本**

   ```bash
   npm run build
   ```

### 方式二：Docker 容器化部署 (推荐)

确保您的环境中已安装 Docker 和 Docker Compose。

1. **一键启动服务**

   ```bash
   docker compose up -d --build
   ```

2. **访问应用**

   在浏览器中访问 `http://localhost:3000` 即可使用。

3. **停止服务**

   ```bash
   docker compose down
   ```

## 🛠️ 技术栈

- **构建工具**: Vite 7
- **样式框架**: Tailwind CSS v4
- **编程语言**: Vanilla JavaScript (ES Modules)
- **Git 钩子**: Husky
- **部署环境**: Nginx (Alpine Linux)

## 🔧 提交前自动校验

项目通过 Husky 在 `git commit` 前自动执行 `npm run build`，构建失败则阻止提交，确保入库代码始终可以通过 Vite 构建。

## 📝 数据说明

项目演示数据来源于公开统计信息。

- `public/provinces.json` 包含所有支持的省份列表。
- `public/data/[code].json` 包含特定省份下的市、区结构及 GDP 数据。
