# DocXRouter

> **A Unified Document Image Intelligence Platform**
> 统一的文档智能解析平台 · 一个入口，路由多个文档解析模型

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](#license)
[![Python](https://img.shields.io/badge/python-3.10%2B-blue.svg)](#quick-start)
[![Models](https://img.shields.io/badge/models-PaddleOCR--VL%20%7C%20MiniCPM--OCR%20%7C%20GLM--OCR-green.svg)](#supported-models)

把一份 PDF、扫描件或随手拍的照片交给 `/v1/parse`，由网关选择最合适的文档解析引擎，返回统一的 `page / block / span` 结构，再按需投影为 Markdown、JSON、LaTeX 或 HTML。

**你不对接模型，你对接一个接口。模型的迭代、切换和兜底，交给 Router。**

---

## 为什么需要 DocXRouter

文档解析模型正在快速迭代，但落到业务系统里，真正卡住的往往不是精度，而是接入成本：

| 痛点 | 具体表现 |
| --- | --- |
| **各有所长，没有全能冠军** | 表格与版面、手写与真实拍摄、中文票据与印章，不同引擎的优势区间并不重叠 |
| **接口各异** | 每家 SDK、鉴权、入参、返回结构都不一样，接第二个引擎几乎等于重写一遍 |
| **结果不统一** | 有的是纯文本，有的是 HTML 表格，有的是自定义 JSON，下游要做大量归一化 |
| **切换与回退成本高** | 换模型要改业务代码；线上超时、限流、效果不稳时缺少兜底路径 |

DocXRouter 把这件事收敛成一层：**统一端点、统一文档模型、可插拔引擎、可配置路由**。图片与 PDF 走同一套解析流程，换引擎只改一个参数。[^1]

---

## 核心特性

- **单一端点** —— `POST /v1/parse` 接住 JPG / PNG / BMP / PDF，无需为不同格式编写适配器
- **多引擎路由** —— 支持 `auto`、`accuracy-first`、`cost-first`、`fallback` 四种策略，按模型名或策略选择引擎
- **统一文档模型** —— 所有引擎结果归一到 `page / block / span`，带版面坐标与阅读顺序
- **按需投影** —— 同一份结果可输出 Markdown（知识库入库）、JSON（程序化调用）、LaTeX（学术排版）或 HTML
- **复杂元素还原** —— 复杂表格、多层表头与合并单元格、行内与独立公式、化学方程式、图表、印章，按语义还原结构，而不只是"认字"[^1]
- **可插拔引擎** —— 新增模型只需实现一个适配器，业务侧零改动
- **失败回退与质量校验** —— 引擎异常自动切换；可接入结果判别模型对输出打分，实现多模型择优与人工复核分流[^2]

---

## 架构

![DocXRouter 多模型路由架构](./assets/arch.png)


---

## 支持模型

| 引擎 | 出品 | 规模 | 擅长 | 典型场景 |
| --- | --- | --- | --- | --- |
| **PaddleOCR-VL** | 百度飞桨 | 0.9B 紧凑 VLM | 版面分析与阅读顺序、复杂表格、公式、多语言（109 种）、几何矫正 | 财报、学术论文、多语种与古籍、批量文档数字化 |
| **MiniCPM-OCR** | 面壁智能 / OpenBMB | 1.3B | 真实拍摄退化场景（扫描、拍照、弯曲、倾斜、翻拍）、手写体、端侧高效推理 | 票据、合同、病历、私有化与端侧部署 |
| **GLM-OCR** | 智谱 AI | 0.9B | 中文版式与复杂结构、复杂表格、印章、代码文档、关键信息抽取 | 单证、票据、手写表单、RAG 入库 |
| **More** | — | — | 持续接入中 | — |

> 选型口径为各模型官方公开定位，非排名。模型版本迭代较快，请以各家最新文档为准。
>
> 公开基准参考（截至 2026-12）：PaddleOCR-VL 在 OmniDocBench v1.6 报告 97.44，并强调多语言与长尾场景；MiniCPM-OCR 1.0 在 Real5-OmniDocBench 报告 93.68，主打真实拍摄鲁棒性与吞吐效率；GLM-OCR 在 OmniDocBench v1.5 报告 94.6，主攻中文与业务场景。三者评测口径与版本不同，不宜直接横向比较分数。[^3][^4][^5]


---

## 输出格式

| 格式 | 适合 | 说明 |
| --- | --- | --- |
| **Markdown** | 知识库入库、RAG 切分、人工阅读 | 保留标题层级与阅读顺序 |
| **JSON** | 业务系统、字段抽取、程序化调用 | 完整 `page / block / span` + 版面坐标 |
| **LaTeX** | 论文写作、公式复用 | 公式与化学方程式保留可编译表达 |
| **HTML** | 复杂表格还原、前端预览 | 合并单元格与多层表头结构化输出 |

---

## 适用场景

- **金融**：发票、银行流水、合同、研报批量结构化
- **教育**：试卷、讲义、板书公式识别与题库构建
- **企业**：档案数字化、跨页表格合并、知识库沉淀
- **AI 应用**：为 RAG / Agent 提供高质量文档底座
- **政务与医疗**：数据不出域的本地化解析，配合质量评分控制复核成本

---

## Roadmap

- [x] 统一 `/v1/parse` 端点与统一文档模型
- [x] 接入 PaddleOCR-VL、MiniCPM-OCR、GLM-OCR
- [x] Markdown / JSON / LaTeX / HTML 多格式投影
- [ ] 更多文档解析引擎持续接入
- [ ] 质量判别模型接入，实现多模型择优与人工复核分流
- [ ] 批量异步解析、跨页标题层级与续表合并
- [ ] 可视化评测台：同一文档多引擎结果对照
- [ ] 路由策略可观测：命中率、耗时、置信度看板

---

## 参考与致谢

感谢各模型团队的开源与开放工作：

- PaddleOCR-VL — [PaddlePaddle/PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) · [ModelScope](https://modelscope.cn/models/PaddlePaddle/PaddleOCR-VL)
- MiniCPM-OCR — [OpenBMB](https://github.com/OpenBMB) · 面壁智能
- GLM-OCR — [智谱 AI 开放文档](https://docs.bigmodel.cn/cn/guide/models/vlm/glm-ocr)
- DocXRouter 统一端点与统一文档模型设计 — [VeloDoc 文档智能](https://mp.weixin.qq.com/)

[^1]: DocxRouter 公开介绍：一个 `/v1/parse` 接口调度 OCR 大模型，结果归一到统一文档模型，输出 Markdown / JSON / LaTeX。
[^2]: MiniCPM-OCR Jev 为 OCR 解析结果判别模型，可适配在任意 OCR 之后，输出质量评分并支持多模型择优。
[^3]: PaddleOCR-VL：0.9B 紧凑视觉语言模型，支持 109 种语言，擅长文本、表格、公式与图表识别；1.8 版强化版面矫正与长尾场景。
[^4]: MiniCPM-OCR 1.0：1.3B，Real5-OmniDocBench 93.68，DSpark 解码加速，面向真实拍摄退化场景与端侧部署。
[^5]: GLM-OCR：0.9B，CogViT 视觉编码器，OmniDocBench v1.5 94.6，擅长复杂表格、手写体、印章与信息抽取。

---

## Contributing

欢迎提交新引擎适配器、Bad Case、路由策略与评测脚本。提交前请：

1. 在 `tests/fixtures/` 补充对应文档样例（注意脱敏）
2. 为新引擎补齐归一化到 `page / block / span` 的映射
3. 运行 `pytest` 与 `ruff check`

## License

Apache 2.0。各引擎权重与 SDK 遵循其各自的开源协议。
