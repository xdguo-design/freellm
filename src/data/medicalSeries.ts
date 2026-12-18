import type { BriefItem } from '../data/portalData';

export interface MedicalSemanticArticle {
  id: string;
  part: string;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  htmlPath: string;
  canonicalUrl: string;
  duration: string;
  publishedAt: string;
  interactiveHighlights: string[];
  summary: string;
  points: string[];
  tags: string[];
}

export const MEDICAL_SEMANTIC_ARTICLES: MedicalSemanticArticle[] = [
  {
    id: 'med-01-static-rdf',
    part: '科普篇 01',
    code: 'MED-01',
    title: '告别“盲人摸象”：用静态 RDF 三元组给医院立一本机器能读的临床规矩书',
    shortTitle: '静态 RDF 临床字典：给医院立一本机器能懂的规矩书',
    subtitle: '为什么临床规则总像各部门手里的“大象零件”？用 RDF 三元组统一表达医疗概念与禁忌规则。',
    htmlPath: '/assets/aistudio/___01____RDF______________________255ea540.html',
    canonicalUrl:
      'https://freellm.top/assets/aistudio/___01____RDF______________________255ea540.html',
    duration: '6 分钟 · 含交互图解',
    publishedAt: '2026-12-17',
    interactiveHighlights: ['RDF 三元组交互图', 'HIS 孤岛字段对照', '规则可读性演示'],
    summary:
      '解析医院信息科常见的语义孤岛问题：不同科室系统与大模型各执一词。通过静态 RDF（主语-谓语-宾语）三元组，将药品成分、禁忌症与临床规则沉淀为机器可验证的静态临床字典。',
    points: [
      '传统关系表字段名（如 DRG_CD / ITEM_NAME）面向存储而非语义，大模型直接猜字段极易张冠李戴。',
      '用 RDF 三元组建立标准 URI（如 :Ceftriaxone :belongsToClass :BetaLactamAntibiotic），把医学常识变成确定性图谱。',
      '静态 RDF 字典负责“写清楚标准概念与上下位继承”，为后续同义词消歧与运行态拦截打下基础。',
      '全文内置交互式临床三元组对照与规则图解，可直接点击查看跨系统语义对齐过程。',
    ],
    tags: ['医疗本体', '静态 RDF', '临床字典', '语义工程'],
  },
  {
    id: 'med-02-synonym-disambiguation',
    part: '科普篇 02',
    code: 'MED-02',
    title: '从“听懂病房黑话”到“死守安全底线”：一次住院医嘱的运行态语义工程',
    shortTitle: '同义词匹配与语义消歧：医生说“护胃药”和“罗氏芬”，AI 怎么不猜错？',
    subtitle: '面对病房口语简写、商品名与多义词，如何通过同义词词表与上下文消歧精准落到标准药品实体。',
    htmlPath: '/assets/aistudio/___02____________________________AI_______dc8a1a13.html',
    canonicalUrl:
      'https://freellm.top/assets/aistudio/___02____________________________AI_______dc8a1a13.html',
    duration: '7 分钟 · 含消歧演练',
    publishedAt: '2026-12-17',
    interactiveHighlights: ['病房黑话消歧演示', 'SKOS 同义词映射', '模糊输入纠偏模拟'],
    summary:
      '真实病房里医生常说“护胃药”“罗氏芬”“泰能”等别名或泛称。本文通过交互演示展示如何结合 SKOS 同义词标签与临床上下文消歧，将模糊自然语言安全映射为唯一标准药品 URI。',
    points: [
      '同一临床口语在不同病区可能指向不同剂型或成分，“听懂但不能猜”是医疗 AI 的核心边界。',
      '通过 skos:altLabel / hiddenLabel 建立商品名、俗称、缩写与通用名（INN）的多层索引。',
      '遇到高歧义表达时（如泛称“护胃药”包含 PPI 与 H2 拮抗剂），系统主动收敛候选并要求确认，而非擅自拍板。',
      '内置“病房黑话 → 标准药品实体”交互演练卡片，直观观察置信度与消歧路由过程。',
    ],
    tags: ['同义词消歧', 'SKOS', '临床黑话', '医嘱解析'],
  },
  {
    id: 'med-03-runtime-ontology',
    part: '科普篇 03',
    code: 'MED-03',
    title: '运行态本体与统一语义层：住院开药前如何自动拦住高危禁忌',
    shortTitle: '运行态本体与统一语义层：死字典怎么连上实时病历和检验单？',
    subtitle: '光有静态字典不够！把患者实时 eGFR 肾功能指标、过敏史与配伍禁忌绑定到运行态语义层。',
    htmlPath: '/assets/aistudio/___03_______________________________2b4d1ef4.html',
    canonicalUrl:
      'https://freellm.top/assets/aistudio/___03_______________________________2b4d1ef4.html',
    duration: '8 分钟 · 含拦截模拟',
    publishedAt: '2026-12-17',
    interactiveHighlights: ['eGFR 阈值联动拦截', '实时检验单语义化', 'SHACL 禁忌门禁'],
    summary:
      '静态知识图谱只有接入患者实时电子病历（EMR）与 LIS 检验指标才具备临床防守力。本文拆解运行态本体（Runtime Ontology）如何将死字典与动态检验单融合，在开药前毫秒级拦截高危禁忌。',
    points: [
      '静态本体描述“药品 A 与肾功能不全相关”，运行态本体则绑定此刻患者的实测肌酐、eGFR 与过敏记录。',
      '统一语义层屏蔽 HIS/LIS 异构表结构，让推理引擎只针对统一医学语义实体做判断。',
      '借助 SHACL / 确定性规则引擎，将“禁止给青霉素过敏患者开β-内酰胺类”落为硬拦截而非概率提醒。',
      '页面提供多组住院病例与检验单交互场景，可亲自触发不同阈值下的安全拦截演练。',
    ],
    tags: ['运行态本体', '统一语义层', 'SHACL 拦截', '临床决策支持'],
  },
  {
    id: 'med-04-agent-closed-loop',
    part: '科普篇 04',
    code: 'MED-04',
    title: '为什么不能让大模型直接改医院数据库？——一次住院医嘱的完整语义工程',
    shortTitle: 'Agent 安全操作闭环：大模型当“大脑”，确定性程序当“双手”',
    subtitle: '大模型只负责意图规划与草稿生成，真正落库必须经过权限校验、双人复核与确定性事务工具。',
    htmlPath: '/assets/aistudio/___04_Agent____________________________5634a539.html',
    canonicalUrl:
      'https://freellm.top/assets/aistudio/___04_Agent____________________________5634a539.html',
    duration: '8 分钟 · 含闭环沙盒',
    publishedAt: '2026-12-17',
    interactiveHighlights: ['大脑 vs 双手架构', 'HIS 写操作沙盒', '临床审计全链路'],
    summary:
      '作为四部曲压轴篇，系统阐明医疗 Agent 为什么严禁直接执行模型生成的 SQL/写入请求，而必须构建“LLM 语义解析 → 本体预校验 → 确定性工具执行 → 医生签核审计”的安全操作闭环。',
    points: [
      '大语言模型本质上是概率生成器，哪怕 99.9% 准确，剩下 0.1% 直接写入医嘱库也是不可接受的临床风险。',
      '架构铁律：大模型只输出结构化 Action Intent（动作意图），确定性程序负责参数校验、禁忌复查与数据库事务。',
      '所有写前校验、高危拦截与医生最终确认均进入不可篡改审计日志，满足医疗质量追溯要求。',
      '内置完整四步闭环交互演示，串联前 3 篇的静态 RDF、同义词消歧与运行态本体拦截。',
    ],
    tags: ['Agent 安全闭环', '确定性工具', '医疗 AI 架构', '写前护栏'],
  },
];

export function medicalArticleToBrief(article: MedicalSemanticArticle): BriefItem {
  return {
    id: article.id,
    code: article.code,
    cat: `${article.part} · 语义工程交互科普`,
    meta: `${article.duration} · ${article.publishedAt}`,
    title: article.title,
    summary: article.summary,
    points: article.points,
    url: article.htmlPath,
  };
}
