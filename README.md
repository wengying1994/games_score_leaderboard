# 多游戏积分榜

一个基于 Docker 部署的 Web 应用，用于管理多种游戏的玩家积分。

## 功能特性

- **玩家管理** - 增删改查玩家信息
- **游戏管理** - 添加游戏项目，支持自定义颜色
- **积分配置** - 为玩家配置游戏积分（需密码保护）
- **积分榜** - 按时间范围（今日/本月/全部）查看各游戏积分排名
- **导入导出** - 全量数据导入导出（需密码保护）
- **操作日志** - 记录所有操作历史

## 界面预览

- 深色主题设计，现代卡片式 UI
- 响应式布局，适配 PC 与移动端
- 圆角、阴影等现代视觉元素

## 快速启动

### 方式一：Docker Compose（推荐）

```bash
docker-compose up -d
```

访问 http://localhost:5000

### 方式二：本地运行

```bash
pip install -r requirements.txt
python app.py
```

## 密码说明

以下操作需要输入密码验证：

- 添加/编辑/删除玩家
- 添加/编辑/删除游戏
- 配置积分
- 导入数据

**默认密码：`210522#`**

## 数据存储

所有数据存储在 `./data/data.json`，容器重启后数据不会丢失。

## 项目结构

```
.
├── app.py              # Flask 后端 API
├── requirements.txt    # Python 依赖
├── Dockerfile          # Docker 镜像配置
├── docker-compose.yml  # Docker Compose 配置
├── README.md           # 项目文档
└── static/            # 前端静态文件
    ├── index.html      # 主页面
    ├── styles.css      # 样式表
    └── app.js          # 前端逻辑
```

## API 接口

| 方法 | 路径 | 说明 | 需密码 |
|------|------|------|--------|
| GET | /api/players | 获取玩家列表 | 否 |
| POST | /api/players | 添加玩家 | 是 |
| PUT | /api/players/{id} | 更新玩家 | 是 |
| DELETE | /api/players/{id} | 删除玩家 | 是 |
| GET | /api/games | 获取游戏列表 | 否 |
| POST | /api/games | 添加游戏 | 是 |
| PUT | /api/games/{id} | 更新游戏 | 是 |
| DELETE | /api/games/{id} | 删除游戏 | 是 |
| GET | /api/scores | 获取积分记录 | 否 |
| POST | /api/scores | 添加积分变动 | 是 |
| GET | /api/scores/by-game/{game_id} | 按游戏获取积分 | 否 |
| GET | /api/logs | 获取操作日志 | 否 |
| GET | /api/export | 导出所有数据 | 否 |
| POST | /api/import | 导入数据 | 是 |

## 技术栈

- **后端**：Python Flask
- **前端**：原生 HTML/CSS/JavaScript
- **存储**：JSON 文件
- **部署**：Docker