# AutoSeller Data Models Documentation

本文档描述 AutoSeller 系统的数据模型设计，用于指导数据库迁移。

## 概述

系统包含以下核心数据模型：

1. **Customer** - 客户信息
2. **Product** - 产品信息
3. **Strategy** - 销售策略
4. **Conversation** - 对话记录
5. **Persona** - AI人设配置
6. **Settings** - 系统设置

---

## 1. Customer (客户)

### 主表: `customers`

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY, AUTOINCREMENT |
| name | VARCHAR(100) | 客户姓名 | NOT NULL |
| age | INTEGER | 年龄 | NULLABLE |
| gender | VARCHAR(10) | 性别 | ENUM: male, female, other |
| occupation | VARCHAR(100) | 职业 | NULLABLE |
| company | VARCHAR(200) | 公司 | NULLABLE |
| temperature | VARCHAR(10) | 温度指标 | ENUM: hot, warm, cold |
| emotion | VARCHAR(20) | 情绪状态 | ENUM: positive, neutral, negative, frustrated |
| vibe_summary | TEXT | AI生成的客户画像 | NULLABLE |
| avatar_url | VARCHAR(500) | 头像URL | NULLABLE |
| deal_value | DECIMAL(12,2) | 交易价值 | DEFAULT 0 |
| close_probability | INTEGER | 成交概率(0-100) | DEFAULT 0 |
| created_at | DATETIME | 创建时间 | DEFAULT NOW |
| updated_at | DATETIME | 更新时间 | DEFAULT NOW |

### 子表: `customer_preferences`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| customer_id | INTEGER | 外键 -> customers.id |
| preference | VARCHAR(100) | 偏好项 |

### 子表: `customer_sensitive_points`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| customer_id | INTEGER | 外键 -> customers.id |
| point | VARCHAR(200) | 敏感点 |

### 子表: `customer_history`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| customer_id | INTEGER | 外键 -> customers.id |
| date | DATETIME | 事件日期 |
| event_type | VARCHAR(50) | 事件类型: cold_call, demo, email, follow_up |
| description | TEXT | 事件描述 |
| outcome | VARCHAR(50) | 结果: interested, objection, no_answer, hung_up, pending, opened |
| notes | TEXT | 备注 |

### 关联表: `customer_products`

| 字段 | 类型 | 描述 |
|------|------|------|
| customer_id | INTEGER | 外键 -> customers.id |
| product_id | INTEGER | 外键 -> products.id |

---

## 2. Product (产品)

### 主表: `products`

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY, AUTOINCREMENT |
| name | VARCHAR(200) | 产品名称 | NOT NULL |
| description | TEXT | 产品描述 | NULLABLE |
| price | DECIMAL(10,2) | 当前价格 | NOT NULL |
| original_price | DECIMAL(10,2) | 原价 | NULLABLE |
| revenue | DECIMAL(12,2) | 累计收入 | DEFAULT 0 |
| reach_out_count | INTEGER | 触达次数 | DEFAULT 0 |
| turn_rate | INTEGER | 转化率(%) | DEFAULT 0 |
| trend | VARCHAR(10) | 趋势 | ENUM: up, down, stable |
| status | VARCHAR(20) | 状态 | ENUM: good, warning, critical |
| category | VARCHAR(100) | 分类 | NULLABLE |
| stock | INTEGER | 库存 | NULLABLE |
| image_url | VARCHAR(500) | 图片URL | NULLABLE |
| created_at | DATETIME | 创建时间 | DEFAULT NOW |
| updated_at | DATETIME | 更新时间 | DEFAULT NOW |

### 子表: `product_pain_points`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| product_id | INTEGER | 外键 -> products.id |
| pain_point | VARCHAR(200) | 痛点描述 |

### 子表: `product_vibe_scripts`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| product_id | INTEGER | 外键 -> products.id |
| vibe_type | VARCHAR(50) | 风格类型: energetic, professional, empathetic |
| script | TEXT | 话术内容 |
| energy_level | VARCHAR(50) | 能量级别 |

### 子表: `product_rag_triggers`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| product_id | INTEGER | 外键 -> products.id |
| keywords | TEXT | 触发关键词(JSON数组) |
| frequency | VARCHAR(20) | 频率: high, medium, low |
| response | TEXT | 响应话术 |

### 子表: `product_competitors`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| product_id | INTEGER | 外键 -> products.id |
| name | VARCHAR(100) | 竞品名称 |
| price | DECIMAL(10,2) | 竞品价格 |
| strengths | TEXT | 优势(JSON数组) |
| weaknesses | TEXT | 劣势(JSON数组) |

---

## 3. Strategy (策略)

### 主表: `strategies`

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY, AUTOINCREMENT |
| name | VARCHAR(200) | 策略名称 | NOT NULL |
| description | TEXT | 策略描述 | NULLABLE |
| total_sell | DECIMAL(12,2) | 总销售额 | DEFAULT 0 |
| total_cost | DECIMAL(12,2) | 总成本 | DEFAULT 0 |
| reach_out_count | INTEGER | 触达次数 | DEFAULT 0 |
| turn_rate | INTEGER | 转化率(%) | DEFAULT 0 |
| health | INTEGER | 健康度(0-100) | DEFAULT 50 |
| automation_level | VARCHAR(5) | 自动化级别 | ENUM: L2, L3, L4 |
| voice_type | VARCHAR(50) | 语音类型 | NULLABLE |
| tone | VARCHAR(50) | 语气风格 | NULLABLE |
| persona_name | VARCHAR(100) | 人设名称 | NULLABLE |
| is_active | BOOLEAN | 是否激活 | DEFAULT TRUE |
| created_at | DATETIME | 创建时间 | DEFAULT NOW |
| updated_at | DATETIME | 更新时间 | DEFAULT NOW |

### 子表: `strategy_decision_nodes`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | VARCHAR(50) | 节点ID |
| strategy_id | INTEGER | 外键 -> strategies.id |
| node_type | VARCHAR(20) | 节点类型: opening, question, script, closing |
| text | TEXT | 节点文本 |
| vibe_tags | TEXT | 风格标签(JSON数组) |
| duration_hint | VARCHAR(50) | 时长提示 |
| conditions | TEXT | 条件配置(JSON) |

### 子表: `strategy_ab_tests`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| strategy_id | INTEGER | 外键 -> strategies.id |
| variant_a_name | VARCHAR(100) | A变体名称 |
| variant_a_description | TEXT | A变体描述 |
| variant_a_conversion_rate | DECIMAL(5,2) | A变体转化率 |
| variant_a_response_rate | DECIMAL(5,2) | A变体响应率 |
| variant_a_avg_call_duration | VARCHAR(20) | A变体平均通话时长 |
| variant_a_is_winner | BOOLEAN | A变体是否胜出 |
| variant_b_name | VARCHAR(100) | B变体名称 |
| variant_b_description | TEXT | B变体描述 |
| variant_b_conversion_rate | DECIMAL(5,2) | B变体转化率 |
| variant_b_response_rate | DECIMAL(5,2) | B变体响应率 |
| variant_b_avg_call_duration | VARCHAR(20) | B变体平均通话时长 |
| variant_b_is_winner | BOOLEAN | B变体是否胜出 |
| confidence | INTEGER | 置信度(%) |
| started_at | DATETIME | 开始时间 |

### 子表: `strategy_target_profiles`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| strategy_id | INTEGER | 外键 -> strategies.id |
| name | VARCHAR(100) | 目标人群名称 |
| icon | VARCHAR(10) | 图标(emoji) |

### 关联表: `strategy_products`

| 字段 | 类型 | 描述 |
|------|------|------|
| strategy_id | INTEGER | 外键 -> strategies.id |
| product_id | INTEGER | 外键 -> products.id |

---

## 4. Conversation (对话)

### 主表: `conversations`

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY, AUTOINCREMENT |
| customer_id | INTEGER | 客户ID | 外键 -> customers.id |
| strategy_id | INTEGER | 策略ID | 外键 -> strategies.id, NULLABLE |
| stage | VARCHAR(20) | 阶段 | ENUM: preparation, ongoing, analyze |
| current_phase | VARCHAR(20) | 当前阶段 | ENUM: opening, discovery, presentation, objection, closing |
| duration_seconds | INTEGER | 通话时长(秒) | DEFAULT 0 |
| started_at | DATETIME | 开始时间 | NULLABLE |
| ended_at | DATETIME | 结束时间 | NULLABLE |
| created_at | DATETIME | 创建时间 | DEFAULT NOW |

### 子表: `conversation_messages`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| conversation_id | INTEGER | 外键 -> conversations.id |
| role | VARCHAR(20) | 角色: agent, customer |
| content | TEXT | 消息内容 |
| emotion_detected | VARCHAR(50) | 检测到的情绪 |
| is_highlighted | BOOLEAN | 是否高亮 |
| timestamp | DATETIME | 时间戳 |

### 子表: `conversation_checklists`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| conversation_id | INTEGER | 外键 -> conversations.id |
| text | VARCHAR(200) | 检查项文本 |
| is_completed | BOOLEAN | 是否完成 |

### 子表: `conversation_score_cards`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| conversation_id | INTEGER | 外键 -> conversations.id |
| category | VARCHAR(50) | 类别 |
| score | INTEGER | 分数 |
| label | VARCHAR(100) | 标签 |
| icon | VARCHAR(50) | 图标 |
| color | VARCHAR(20) | 颜色 |

### 子表: `conversation_critical_moments`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| conversation_id | INTEGER | 外键 -> conversations.id |
| timestamp | VARCHAR(10) | 时间点 |
| event_type | VARCHAR(50) | 事件类型 |
| quote | TEXT | 引用文本 |
| description | TEXT | 描述 |
| severity | VARCHAR(20) | 严重程度: low, medium, high |

### 子表: `conversation_ai_suggestions`

| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键 |
| conversation_id | INTEGER | 外键 -> conversations.id |
| title | VARCHAR(200) | 建议标题 |
| description | TEXT | 建议描述 |
| icon | VARCHAR(50) | 图标 |
| action_type | VARCHAR(50) | 操作类型 |

### 关联表: `conversation_products`

| 字段 | 类型 | 描述 |
|------|------|------|
| conversation_id | INTEGER | 外键 -> conversations.id |
| product_id | INTEGER | 外键 -> products.id |

---

## 5. Persona (AI人设)

### 主表: `personas`

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | VARCHAR(50) | 人设ID | PRIMARY KEY |
| icon | VARCHAR(10) | 图标(emoji) | NOT NULL |
| name | VARCHAR(100) | 人设名称 | NOT NULL |
| description | VARCHAR(200) | 简短描述 | NOT NULL |
| preview | TEXT | 预览话术 | NOT NULL |
| is_active | BOOLEAN | 是否激活 | DEFAULT TRUE |
| created_at | DATETIME | 创建时间 | DEFAULT NOW |

---

## 6. Settings (系统设置)

### 主表: `settings`

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| key | VARCHAR(100) | 设置键 | UNIQUE, NOT NULL |
| value | TEXT | 设置值(JSON) | NOT NULL |
| updated_at | DATETIME | 更新时间 | DEFAULT NOW |

---

## 数据关系图

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  customers  │◄──────│ customer_   │       │  products   │
│             │       │ products    │──────►│             │
└─────────────┘       └─────────────┘       └─────────────┘
      │                                            │
      │                                            │
      ▼                                            ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│conversation │◄──────│conversation_│──────►│ strategies  │
│      s      │       │ products    │       │             │
└─────────────┘       └─────────────┘       └─────────────┘
                                                   │
                                                   ▼
                                            ┌─────────────┐
                                            │ strategy_   │
                                            │ products    │
                                            └─────────────┘
```

---

## 初始数据

系统将预置以下初始数据：

- **5个客户**: Michael Chen, Sarah Jenkins, David Ross, Emily Clark, James Wilson
- **3个产品**: Smart Watch X, Pro Headphones, Care+ Plan
- **3个策略**: Inbound Lead Nurturing V1, Aggressive Growth, Q4 High-End Bundle
- **4个人设**: Professional Consultant, Friend & Neighbor, Patient Mentor, Efficiency Expert
- **1个示例对话**: James Wilson 的通话记录

---

## 技术选型

- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: SQLAlchemy 2.0
- **迁移工具**: Alembic
