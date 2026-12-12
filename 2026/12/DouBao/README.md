# 无掌浮灵 · Palmless Wisp

> **Theme / 主题：** No Hand（无手）
> **Entry title / 参赛名称：** 无掌浮灵 · Palmless Wisp
> A handless-wisp real-time physics puzzler. 一款"没有手"的实时物理推撞解谜游戏。

---

## 1. 生成模型版本 / Model Version

| 项目 / Item | 内容 / Value |
| --- | --- |
| 生成模型 / Generating model | Doubao Work Agent（豆包办公智能体） |
| 当前模型版本 / Current model version | `DOUBAO_VERSION=PE`（会话沙箱环境未暴露更细的内部构建号；no finer internal build id was exposed in the session sandbox） |
| 生成日期 / Generated on | 2026-12-12 |
| 运行方式 / Runtime | 纯前端 HTML5 + Canvas 2D + 原生 JavaScript，无任何依赖 / Vanilla HTML5, Canvas 2D, plain JavaScript, zero dependencies |

> 评分时如需登记模型，请以上表 `DOUBAO_VERSION=PE` 为准。
> For jam scoring, record the model as listed in the table above.

---

## 2. 运行方法 / How to Run

无需构建、无需安装依赖 / No build step, no dependencies.

**方式一：直接打开 / Open directly**
双击 `index.html`，用现代浏览器（Chrome / Edge / Firefox / Safari）打开即可。

**方式二：本地静态服务器 / Local static server**
```bash
cd palmless-wisp
python3 -m http.server 8080
# 浏览器访问 / open http://localhost:8080
```

---

## 3. 操作 / Controls

| 操作 / Action | 按键 / Key |
| --- | --- |
| 移动（推进）/ Move (thrust) | `W` `A` `S` `D` 或 / or 方向键 `← ↑ ↓ →` |
| 灵压脉冲（范围推开）/ Aura pulse (radial shove) | `Shift` 或 / or `Space` |
| 重开本关 / Restart level | `R` |
| 切换语言 / Switch language | 右上角按钮 / button in the top-right |

语言选择会写入 `localStorage`，刷新后保留。
The language choice is persisted in `localStorage`.

---

## 4. 玩法与核心机制 / Gameplay & Core Mechanics

玩家是一团**没有双手、也没有抓取光标的浮灵**。游戏中**不存在拾取、提拉、拖拽**这类"用手"的交互；所有作用于物体的方式只有两种：

- **身体顶撞 / Body push**：靠动量碰撞把木箱、重柜、铜球挤到目标位置。
- **灵压脉冲 / Aura pulse**：以自身为中心释放一圈震荡波，在远处把轻物推开；有冷却时间。

The player is a **handless wisp with no grab cursor**. There is no pick-up, lift, or drag. Objects are affected in only two ways: momentum-based body shoving, and a cooldown radial aura pulse.

### 解谜要素 / Puzzle elements

| 要素 / Element | 说明 / Description |
| --- | --- |
| 木箱 Crate | 可被身体推动，也可被脉冲推开 / Movable by body contact and pulse |
| 重柜 Heavy crate | 质量大，脉冲几乎推不动，只能靠身体持续顶撞 / Very heavy; pulse barely moves it, needs sustained body pressure |
| 铜球 Ball | 可滚动，弹性较高 / Rolls with higher restitution |
| 踏板 Plate | 需要物体压在上面，对应门才会开启 / Opens its linked gate when an object rests on it |
| 凹槽 Socket | 铜球停入其中即判定完成 / Ball settles inside to open its linked gate |
| 拨杆 Lever | 顶撞一次切换一次开关状态 / Bump once to toggle its state |
| 尖刺 Spikes | 碰到即重置本关 / Touching resets the level |
| 出口 Exit portal | 解除门前机关后抵达即通关 / Reach it after opening the gates |

### 三关 / Three levels

1. **浮推 / Body Push** — 把木箱推上踏板，打开闸门抵达出口。
2. **铜球归位 / Brass Ball** — 绕过尖刺，把铜球滚入凹槽。
3. **重柜与拨杆 / Heavy & Lever** — 同时处理重柜踏板与拨杆两道闸门。

---

## 5. 双语支持 / Bilingual Support

- 简体中文（默认 / default）
- English

所有标题、按钮、关卡名、提示与操作说明均内置两套文案；点击右上角按钮即时切换，无需刷新。
Every title, button, level name, hint and control label ships in both languages; switch instantly via the top-right button.

---

## 6. 设计说明与新颖性 / Design Notes & Originality

- **主题落地 / Theme translation**："No Hand" 不是皮肤包装，而是规则约束——玩家被明确剥夺"抓取"这一最常见的解谜交互，只能用身体与气场做功。
- **玩法取向 / Genre**：实时动量物理（real-time momentum physics）推撞解谜，而非回合制网格搬运；物体有速度、摩擦、反弹与质量差异。
- **差异化机制 / Distinctive mechanics**：
  - 轻物可被远程脉冲推开，重物只能贴身持续顶撞，形成"距离 vs 质量"的抉择；
  - 拨杆为单向冲撞切换，不设可握持的开关把手；
  - 铜球带弹性与滚动惯性，需要控制冲撞力度。
- **原创声明 / Originality**：关卡布局、机关组合与上述机制为本项目本次设计；未照搬任何现有游戏的具体关卡或操作流程。大分类（解谜 / 物理）不受限制。

---

## 7. 文件结构 / File Structure

```
palmless-wisp/
├── index.html   # 游戏全部代码（HTML/CSS/JS 内联）/ full game, self-contained
└── README.md    # 本说明 / this file
```

## 8. 已知限制 / Known Limitations

- 仅支持键盘操作，未做触屏虚拟按键；
- 音频为预留位，当前版本不含音效；
- 关卡进度不做云端存档，刷新后从第一关开始。

> （注：部分内容由豆包 AI 生成）
