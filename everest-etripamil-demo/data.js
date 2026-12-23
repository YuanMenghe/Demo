/* Desensitized demonstration data for Everest Medicines Etripamil (星必妥®) V4.1 prototype.
 * All doctor names, hospitals, publication IDs, and internal accounts are fictionalized demo data.
 */
window.DEMO_SEED = (function () {
  var ALL_PROVINCES = [
    "上海市", "江苏省", "浙江省", "安徽省",
    "湖北省", "湖南省", "河南省",
    "北京市", "广东省", "四川省", "重庆市", "福建省"
  ];

  var DEFAULT_REGION_GROUPS = [
    { id: "grp-east", name: "华东大区", source: "预置", provinces: ["上海市", "江苏省", "浙江省"] },
    { id: "grp-central", name: "华中大区", source: "预置", provinces: ["湖北省", "湖南省"] },
    { id: "grp-north", name: "华北大区", source: "预置", provinces: ["北京市"] },
    { id: "grp-south-west", name: "华南与西南区", source: "预置", provinces: ["广东省", "四川省"] }
  ];

  var EXPERTS = [
    {
      id: "doc-chen",
      name: "陈志远",
      province: "上海市",
      city: "上海市",
      hospital: "上海某三甲医院",
      department: "心内科",
      title: "副主任医师",
      tier: "key",
      isRisingStarCandidate: true,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [
        { text: "近 2 年论文产出占生涯总量超 50%，学术增速明显", refNum: 1 },
        { text: "与本院心内主任合著 4 篇一作后，首任通讯作者并任 ChiCTR 分中心 PI", refNum: 2 },
        { text: "近 1 年持续发布心律失常科普，新任省级学组青年委员", refNum: 3 }
      ],
      summary: {
        traits: [
          { text: "上海某三甲医院心内科副主任医师、省级医学会心电生理学组青年委员。近 2 年产出提速明显，角色从课题副手逐步转向共同通讯作者与分中心 PI。", cites: [1, 2, 3] }
        ],
        interests: [
          { text: "暂缓消融患者院外自我给药与复发管理，常在科普与专业问答中讨论居家应急处理流程。", cites: [1, 3] },
          { text: "急诊与心内科序贯用药衔接、胸痛中心分层流转效率。", cites: [4] }
        ],
        publications: [
          { text: "全时段 PubMed 收录 11 篇、中文核心摘要 4 篇、国际大会摘要 2 篇；近年围绕 PSVT 桥接管理与周明远主任合著 4 篇，与南京药剂科孙悦合作出院处方衔接评价 1 篇。", cites: [1, 5] },
          { text: "作为上海协作分中心 PI 参与多中心 PSVT 序贯管理观察研究，并与北京林建华主任共研 2 项多中心登记课题。", cites: [2, 6] }
        ],
        topics: ["暂缓消融患者院外管理", "急诊与心内序贯用药", "心悸患者早期筛查"]
      },
      references: [
        { num: 1, title: "阵发性室上性心动过速患者院外自我给药管理队列分析（PMID: 39812041 示意）", meta: "PubMed · 2026-08", url: "https://pubmed.ncbi.nlm.nih.gov/" },
        { num: 2, title: "中国多中心 PSVT 急诊与院外序贯管理观察研究（ChiCTR2600084112 示意）", meta: "ChiCTR · 2026-06", url: "https://www.chictr.org.cn/" },
        { num: 3, title: "新一届心电生理与起搏学组青年委员公示及公开科普主页（示意）", meta: "学会公示 · 2026-04", url: "https://example.org/society-notice" },
        { num: 4, title: "急诊胸痛中心室上速患者序贯转复流程优化登记（ChiCTR2500079308 示意）", meta: "ChiCTR · 2025-11", url: "https://www.chictr.org.cn/" },
        { num: 5, title: "室上速患者院内急救与出院带药处方衔接评价（中文药学期刊示意）", meta: "知网 / 万方 · 2025-12", url: "https://www.cnki.net/" },
        { num: 6, title: "鼻喷钙通道阻滞剂中国人群桥接与真实世界随访项目（示意）", meta: "NMPA / ChiCTR · 2026-05", url: "https://www.chictr.org.cn/" },
        { num: 7, title: "动态心电信号特征与室上速复发风险建模研究（PMID: 39104427 示意）", meta: "PubMed · 2025-04", url: "https://pubmed.ncbi.nlm.nih.gov/" }
      ],
      graph: {
        centerLabel: "陈志远",
        centerSub: "上海某三甲医院 · 心内科",
        peers: [
          { id: "peer-zhou", doctorId: "doc-zhou", name: "周明远", sub: "本院心内主任 · 通讯作者", edgeType: "solid", countLabel: "合著 4 篇", inPool: true, refNum: 1, detail: "2022–2026 年共合著 4 篇 PSVT 桥接管理论文，陈志远由一作过渡为共同通讯作者。" },
          { id: "peer-lin", doctorId: "doc-lin", name: "林建华", sub: "协作三甲 PI · 多中心牵头", edgeType: "dash", countLabel: "共研 2 项", inPool: true, refNum: 6, detail: "共同参与 2 项 NMPA / ChiCTR 多中心临床观察与桥接登记研究。" },
          { id: "peer-zhao", doctorId: "doc-zhao", name: "赵卫国", sub: "急诊科主任 · 序贯用药", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 4, detail: "合作急诊胸痛中心室上速序贯转复流程优化登记。" },
          { id: "peer-wu", doctorId: "doc-wu", name: "吴思琪", sub: "心律中心主治 · 研究骨干", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, refNum: 1, detail: "合著 2 篇暂缓消融患者门诊随访中文核心摘要。" },
          { id: "peer-sun", doctorId: "doc-sun", name: "孙悦", sub: "临床药师 · 处方评价", edgeType: "solid", countLabel: "合著 1 篇", inPool: true, refNum: 5, detail: "联合完成室上速出院带药处方衔接评价 1 篇。" },
          { id: "peer-ext-wang", doctorId: null, name: "王启明", sub: "外部科研院所 · 统计学者", edgeType: "solid", countLabel: "合著 1 篇", inPool: false, refNum: 7, detail: "名单外公开合作学者：联合发表动态心电特征与复发风险建模研究 1 篇。" }
        ]
      }
    },
    {
      id: "doc-zhou",
      name: "周明远",
      province: "上海市",
      city: "上海市",
      hospital: "上海某三甲医院",
      department: "心内科",
      title: "主任医师",
      tier: "key",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "资深科室带头人，中华医学会心电生理相关学组委员，长期牵头区域心律失常规范化诊疗与青年医师培养。", cites: [1] }
        ],
        interests: [
          { text: "导管消融围术期管理、房颤与室上速分级诊疗中心建设。", cites: [1] }
        ],
        publications: [
          { text: "全时段 PubMed 42 篇、中文核心 28 篇，主导 3 项多中心临床登记；与陈志远、吴思琪及北京林建华长期合作。", cites: [1, 2] }
        ],
        topics: ["导管消融围术期", "分级诊疗", "学术带头"]
      },
      references: [
        { num: 1, title: "PSVT 急诊留观与导管消融前桥接策略系列论文（示意）", meta: "PubMed · 2026-02", url: "https://pubmed.ncbi.nlm.nih.gov/" },
        { num: 2, title: "跨区域多中心心律失常登记联合牵头项目（示意）", meta: "ChiCTR · 2026-05", url: "https://www.chictr.org.cn/" }
      ],
      graph: {
        centerLabel: "周明远",
        centerSub: "上海某三甲医院 · 心内科",
        peers: [
          { id: "p-z-chen", doctorId: "doc-chen", name: "陈志远", sub: "本院心内副主任 · 副手", edgeType: "solid", countLabel: "合著 4 篇", inPool: true, refNum: 1, detail: "指导并合著 4 篇院外管理及桥接策略论文。" },
          { id: "p-z-lin", doctorId: "doc-lin", name: "林建华", sub: "北京协作专科 PI · 多中心牵头", edgeType: "dash", countLabel: "共研 3 项", inPool: true, refNum: 2, detail: "跨区域多中心心律失常登记联合牵头。" },
          { id: "p-z-wu", doctorId: "doc-wu", name: "吴思琪", sub: "心律中心主治 · 研究骨干", edgeType: "solid", countLabel: "合著 3 篇", inPool: true, refNum: 1, detail: "团队常规门诊随访数据分析合著。" }
        ]
      }
    },
    {
      id: "doc-zhao",
      name: "赵卫国",
      province: "上海市",
      city: "上海市",
      hospital: "上海某三甲医院",
      department: "急诊科",
      title: "主任医师",
      tier: "key",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "急诊科主任医师、急诊质控中心专家组成员，活跃于急诊胸痛中心流程优化。", cites: [1] }
        ],
        interests: [
          { text: "急诊室上速快速分诊、静脉转复前安全评估、压缩急诊留观时长与减少重复就诊。", cites: [1, 2] }
        ],
        publications: [
          { text: "累计发表急诊心律失常与胸痛管理论文 19 篇，登记 ChiCTR 课题 2 项，近 1 年在科室官号发布多条分级就诊科普简介。", cites: [1, 2] }
        ],
        topics: ["急诊快速分诊", "静脉转复衔接", "留观效率"]
      },
      references: [
        { num: 1, title: "急诊胸痛中心室上速序贯转复流程优化登记（ChiCTR2500079308 示意）", meta: "ChiCTR · 2025-11", url: "https://www.chictr.org.cn/" },
        { num: 2, title: "急诊科快速识别与处理 PSVT 院外复发患者队列（示意）", meta: "ChiCTR · 2026-09", url: "https://www.chictr.org.cn/" }
      ],
      graph: {
        centerLabel: "赵卫国",
        centerSub: "上海某三甲医院 · 急诊科",
        peers: [
          { id: "p-zh-chen", doctorId: "doc-chen", name: "陈志远", sub: "本院心内副主任 · 序贯协作", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 1, detail: "共同推进急诊序贯转复流程优化登记研究。" },
          { id: "p-zh-gao", doctorId: "doc-gao", name: "高翔", sub: "成都协作急诊 · 队列协作", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 2, detail: "多中心急诊快速识别队列协作单位。" }
        ]
      }
    },
    {
      id: "doc-wu",
      name: "吴思琪",
      province: "上海市",
      city: "上海市",
      hospital: "上海某三甲医院",
      department: "心内科",
      title: "主治医师",
      tier: "ordinary",
      isRisingStarCandidate: true,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [
        { text: "近 2 年学术产出占生涯 60%，增速突出（按学术与试验两类信号评估）", refNum: 1 },
        { text: "由辅助署名逐步转为中文核心第一作者，深度参与本院心律随访课题", refNum: 2 }
      ],
      summary: {
        traits: [
          { text: "心律中心青年主治医师，近 2 年发表增速快，是科室内随访队列的核心执行骨干。", cites: [1, 2] }
        ],
        interests: [
          { text: "年轻阵发性心悸患者急诊就诊路径与院外随访依从性管理。", cites: [1, 2] }
        ],
        publications: [
          { text: "PubMed 5 篇、中文核心 3 篇，参与 ChiCTR 课题 1 项，与周明远、陈志远多次合著。", cites: [1, 2] }
        ],
        topics: ["年轻心悸患者", "随访依从性"]
      },
      references: [
        { num: 1, title: "年轻人阵发性心悸急诊就诊路径回顾研究（PMID: 39680211 示意）", meta: "PubMed · 2026-07", url: "https://pubmed.ncbi.nlm.nih.gov/" },
        { num: 2, title: "心律中心门诊暂缓消融患者随访依从性调查（示意）", meta: "万方 / 知网 · 2025-09", url: "https://www.wanfangdata.com.cn/" }
      ],
      graph: {
        centerLabel: "吴思琪",
        centerSub: "上海某三甲医院 · 心内科",
        peers: [
          { id: "p-w-chen", doctorId: "doc-chen", name: "陈志远", sub: "本院心内副主任 · 合著作者", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, refNum: 2, detail: "合著 2 篇中文随访依从性摘要。" },
          { id: "p-w-zhou", doctorId: "doc-zhou", name: "周明远", sub: "本院心内主任 · 团队负责人", edgeType: "solid", countLabel: "合著 3 篇", inPool: true, refNum: 2, detail: "心律中心研究团队合著论文。" }
        ]
      }
    },
    {
      id: "doc-sun",
      name: "孙悦",
      province: "江苏省",
      city: "南京市",
      hospital: "南京某三甲医院",
      department: "药剂科",
      title: "副主任药师",
      tier: "key",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "三甲医院临床药剂科副主任药师，长期参与临采审核、合理用药与院外用药安全监测。", cites: [1, 2] }
        ],
        interests: [
          { text: "创新鼻喷剂处方合理性、药占比优化、随身急救药保管与患者用药教育。", cites: [1, 2] }
        ],
        publications: [
          { text: "中文核心 12 篇、PubMed 3 篇；与上海心内科陈志远合作室上速出院带药处方评价论文 1 篇。", cites: [1] }
        ],
        topics: ["合理用药", "处方衔接", "用药安全"]
      },
      references: [
        { num: 1, title: "室上速患者院内急救与出院带药处方衔接评价（示意）", meta: "知网 / 万方 · 2025-12", url: "https://www.cnki.net/" },
        { num: 2, title: "药事论坛：创新剂型临采审核与安全性监测（示意）", meta: "医院官号 · 2026-04", url: "https://example.org/pharmacy-talk" }
      ],
      graph: {
        centerLabel: "孙悦",
        centerSub: "南京某三甲医院 · 药剂科",
        peers: [
          { id: "p-s-chen", doctorId: "doc-chen", name: "陈志远", sub: "上海三甲心内 · 合作作者", edgeType: "solid", countLabel: "合著 1 篇", inPool: true, refNum: 1, detail: "合作室上速出院带药处方评价 1 篇。" }
        ]
      }
    },
    {
      id: "doc-xu",
      name: "徐文博",
      province: "浙江省",
      city: "杭州市",
      hospital: "杭州某三甲医院",
      department: "心内科",
      title: "主治医师",
      tier: "ordinary",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "杭州某三甲医院心内科主治医师，偏向基层转诊心悸鉴别与心电筛查工作。", cites: [1] }
        ],
        interests: [
          { text: "基层转诊患者早期识别、动态心电筛查与规范随访。", cites: [1] }
        ],
        publications: [
          { text: "中文摘要 4 篇、PubMed 1 篇；另有 1 篇早期论文因作者单位缺失标「待人工确认」，未自动计入关系图。", cites: [1] }
        ],
        topics: ["心悸鉴别", "心电图筛查"]
      },
      references: [
        { num: 1, title: "基层心悸患者心电图早期筛查回顾摘要（示意）", meta: "万方摘要 · 2025-07", url: "https://www.wanfangdata.com.cn/" }
      ],
      graph: { centerLabel: "徐文博", centerSub: "杭州某三甲医院 · 心内科", peers: [] }
    },
    {
      id: "doc-liu-wh",
      name: "刘明辉",
      province: "湖北省",
      city: "武汉市",
      hospital: "武汉某三甲医院",
      department: "心内科",
      title: "副主任医师",
      tier: "key",
      isRisingStarCandidate: true,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [
        { text: "近 2 年学术产出较前 3 年翻倍，聚焦心律失常院外管理", refNum: 1 },
        { text: "2026 年首次担任华中多中心登记研究分中心 PI", refNum: 1 },
        { text: "近 1 年在学会官号与科普平台持续活跃", refNum: 2 }
      ],
      summary: {
        traits: [
          { text: "武汉某三甲医院心内科副主任医师，2026 年首次担纲华中多中心登记分中心 PI，成长势头明显。", cites: [1, 2] }
        ],
        interests: [
          { text: "反复发作室上速居家处置、日间胸痛管理及区域急诊协同转诊。", cites: [1, 2] }
        ],
        publications: [
          { text: "PubMed 9 篇、中文核心 6 篇；与长沙急诊科唐慧开展华中急诊衔接研究 1 项。", cites: [1] }
        ],
        topics: ["华中多中心队列", "复发患者随访"]
      },
      references: [
        { num: 1, title: "华中多中心心律失常院外急诊衔接管理研究（ChiCTR2600081029 示意）", meta: "ChiCTR · 2026-05", url: "https://www.chictr.org.cn/" },
        { num: 2, title: "学会官号与公开科普主页动态（示意）", meta: "公开平台 · 2026-08", url: "https://example.org/society-notice" }
      ],
      graph: {
        centerLabel: "刘明辉",
        centerSub: "武汉某三甲医院 · 心内科",
        peers: [
          { id: "p-lw-tang", doctorId: "doc-tang-cs", name: "唐慧", sub: "长沙三甲急诊 · 协同 PI", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 1, detail: "华中区域心律失常院外急诊衔接合作研究。" }
        ]
      }
    },
    {
      id: "doc-tang-cs",
      name: "唐慧",
      province: "湖南省",
      city: "长沙市",
      hospital: "长沙某三甲医院",
      department: "急诊科",
      title: "主任医师",
      tier: "key",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "长沙某三甲医院急诊科主任医师，参与 2 项急诊共识编写，关注急诊高峰分流。", cites: [1] }
        ],
        interests: [
          { text: "老年心悸患者快速识别、急危重症床位周转及跨科室会诊规范。", cites: [1] }
        ],
        publications: [
          { text: "PubMed 14 篇，与武汉刘明辉合作华中区域院外急诊衔接研究 1 项。", cites: [1] }
        ],
        topics: ["急诊快速识别", "跨科室会诊"]
      },
      references: [
        { num: 1, title: "华中多中心心律失常院外急诊衔接管理研究（ChiCTR2600081029 示意）", meta: "ChiCTR · 2026-05", url: "https://www.chictr.org.cn/" }
      ],
      graph: {
        centerLabel: "唐慧",
        centerSub: "长沙某三甲医院 · 急诊科",
        peers: [
          { id: "p-t-liu", doctorId: "doc-liu-wh", name: "刘明辉", sub: "武汉三甲心内 · 协同 PI", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 1, detail: "华中区域急诊衔接合作研究。" }
        ]
      }
    },
    {
      id: "doc-lin",
      name: "林建华",
      province: "北京市",
      city: "北京市",
      hospital: "北京某心血管专科医院",
      department: "心内科",
      title: "主任医师",
      tier: "key",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "心律失常中心主任，长期参与国家心律失常质控指标讨论与全国多中心试验牵头。", cites: [1] }
        ],
        interests: [
          { text: "创新转复药物全国多中心临床研究、质控标准与真实世界证据建设。", cites: [1] }
        ],
        publications: [
          { text: "全时段 PubMed 56 篇、牵头全国多中心试验 4 项，与上海陈志远、周明远及北京马晓琳均有公开合作。", cites: [1] }
        ],
        topics: ["全国多中心研究", "心律失常质控"]
      },
      references: [
        { num: 1, title: "鼻喷钙通道阻滞剂中国人群桥接与真实世界随访项目（示意）", meta: "NMPA / ChiCTR · 2026-05", url: "https://www.chictr.org.cn/" }
      ],
      graph: {
        centerLabel: "林建华",
        centerSub: "北京某专科医院 · 心内科",
        peers: [
          { id: "p-l-chen", doctorId: "doc-chen", name: "陈志远", sub: "上海协作分中心 · 协作 PI", edgeType: "dash", countLabel: "共研 2 项", inPool: true, refNum: 1, detail: "鼻喷剂桥接与真实世界随访多中心合作。" },
          { id: "p-l-ma", doctorId: "doc-ma", name: "马晓琳", sub: "北京协作心内 · 合著作者", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, refNum: 1, detail: "合著北京区域多中心入组病例特征分析。" }
        ]
      }
    },
    {
      id: "doc-ma",
      name: "马晓琳",
      province: "北京市",
      city: "北京市",
      hospital: "北京某三甲医院",
      department: "心内科",
      title: "副主任医师",
      tier: "ordinary",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "北京某三甲医院心内科副主任医师，参与多中心患者随访与门诊评估工作。", cites: [1] }
        ],
        interests: [
          { text: "门诊复发风险评估、患者教育材料改进。", cites: [1] }
        ],
        publications: [
          { text: "PubMed 6 篇、中文核心 5 篇，与林建华主任合著论文 2 篇。", cites: [1] }
        ],
        topics: ["复发风险评估", "患教改进"]
      },
      references: [
        { num: 1, title: "北京区域多中心室上速入组病例特征分析（示意）", meta: "PubMed · 2025-10", url: "https://pubmed.ncbi.nlm.nih.gov/" }
      ],
      graph: {
        centerLabel: "马晓琳",
        centerSub: "北京某三甲医院 · 心内科",
        peers: [
          { id: "p-m-lin", doctorId: "doc-lin", name: "林建华", sub: "北京专科医院 · 牵头 PI", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, refNum: 1, detail: "北京区域病例特征论文合著。" }
        ]
      }
    },
    {
      id: "doc-he",
      name: "何敏",
      province: "广东省",
      city: "广州市",
      hospital: "广州某省人民医院",
      department: "医院管理",
      title: "副院长 / 心内科主任医师",
      tier: "key",
      isRisingStarCandidate: false,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [],
      summary: {
        traits: [
          { text: "省人民医院副院长兼心内科主任医师，侧重医院绩效考核与日间胸痛资源配置。", cites: [1] }
        ],
        interests: [
          { text: "药占比考核、合理用药、急诊周转效率与医联体协同转诊。", cites: [1] }
        ],
        publications: [
          { text: "发表心内及卫生管理论文 24 篇；与成都急诊高翔开展跨省日间转诊评价协作。", cites: [1] }
        ],
        topics: ["药占比与绩效", "日间胸痛周转", "医联体协同"]
      },
      references: [
        { num: 1, title: "合理用药与日间胸痛管理提质交流会纪要（示意）", meta: "医院官网报道 · 2026-03", url: "https://example.org/hospital-news" }
      ],
      graph: {
        centerLabel: "何敏",
        centerSub: "广州某省人民医院 · 管理",
        peers: [
          { id: "p-h-gao", doctorId: "doc-gao", name: "高翔", sub: "成都三甲急诊 · 协作 PI", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 1, detail: "跨省胸痛及室上速日间转诊评价协作。" }
        ]
      }
    },
    {
      id: "doc-gao",
      name: "高翔",
      province: "四川省",
      city: "成都市",
      hospital: "成都某三甲医院",
      department: "急诊科",
      title: "副主任医师",
      tier: "key",
      isRisingStarCandidate: true,
      lastMonthlySync: "2026-12-01",
      risingStarReasons: [
        { text: "近 2 年发表 4 篇急诊心律管理论文，增速居同院青年骨干前列", refNum: 1 },
        { text: "首任西南急诊协作队列分中心 PI", refNum: 1 },
        { text: "近 1 年持续在公开平台更新急诊心律科普视频简介", refNum: 2 }
      ],
      summary: {
        traits: [
          { text: "成都某三甲医院急诊科副主任医师，首任西南急诊队列分中心 PI，兼具学术增速与科普活跃度。", cites: [1, 2] }
        ],
        interests: [
          { text: "院外急发患者急诊分流、绿色通道流程评审与西南多中心队列建设。", cites: [1, 2] }
        ],
        publications: [
          { text: "PubMed 7 篇、中文核心 5 篇；与上海急诊赵卫国、广州何敏保持公开多中心合作。", cites: [1] }
        ],
        topics: ["急诊绿色通道", "西南多中心队列"]
      },
      references: [
        { num: 1, title: "急诊科快速识别与处理 PSVT 院外复发患者队列（ChiCTR2600085501 示意）", meta: "ChiCTR · 2026-09", url: "https://www.chictr.org.cn/" },
        { num: 2, title: "公开急诊心律科普短视频简介汇总（示意）", meta: "公开平台 · 2026-10", url: "https://example.org/er-video" }
      ],
      graph: {
        centerLabel: "高翔",
        centerSub: "成都某三甲医院 · 急诊科",
        peers: [
          { id: "p-g-zhao", doctorId: "doc-zhao", name: "赵卫国", sub: "上海三甲急诊 · 协作主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 1, detail: "急诊快速识别队列协作。" },
          { id: "p-g-he", doctorId: "doc-he", name: "何敏", sub: "广州省人民医院 · 管理协作", edgeType: "dash", countLabel: "共研 1 项", inPool: true, refNum: 1, detail: "日间转诊评价协作。" }
        ]
      }
    }
  ];

  // Strict 3-tier top-down account structure (NO self-registration)
  var DEFAULT_USERS = [
    { id: "u-admin", name: "系统管理员", contact: "admin@everest-demo.example", role: "admin", roleLabel: "企业管理员", orgLine: "direct", managerId: null, scope: { all: true, groupIds: [], provinces: [], cities: [], doctorIds: [] } },
    { id: "u-lm-east", name: "张华", contact: "zhanghua@everest-demo.example", role: "lm", roleLabel: "LM · 华东自营", orgLine: "direct", managerId: "u-admin", scope: { all: false, groupIds: ["grp-east"], provinces: [], cities: [], doctorIds: [] } },
    { id: "u-lm-central", name: "周岚", contact: "zhoulan@everest-demo.example", role: "lm", roleLabel: "LM · 华中自营", orgLine: "direct", managerId: "u-admin", scope: { all: false, groupIds: ["grp-central"], provinces: [], cities: [], doctorIds: [] } },
    { id: "u-lm-cso", name: "赵强", contact: "zhaoqiang@everest-demo.example", role: "lm", roleLabel: "LM · 华北 CSO", orgLine: "cso", managerId: "u-admin", scope: { all: false, groupIds: ["grp-north"], provinces: [], cities: [], doctorIds: [] } },
    { id: "u-rep-li", name: "李明", contact: "liming@everest-demo.example", role: "rep", roleLabel: "一线销售 · 自营", orgLine: "direct", managerId: "u-lm-east", scope: { all: false, groupIds: [], provinces: ["上海市"], cities: [], doctorIds: [] } },
    { id: "u-rep-wang", name: "王婷", contact: "wangting@everest-demo.example", role: "rep", roleLabel: "一线销售 · 自营", orgLine: "direct", managerId: "u-lm-east", scope: { all: false, groupIds: [], provinces: ["江苏省", "浙江省"], cities: [], doctorIds: [] } },
    { id: "u-rep-chen", name: "陈浩", contact: "chenhao@everest-demo.example", role: "rep", roleLabel: "一线销售 · 自营", orgLine: "direct", managerId: "u-lm-central", scope: { all: false, groupIds: ["grp-central"], provinces: [], cities: [], doctorIds: [] } },
    { id: "u-cso-liu", name: "刘洋", contact: "liuyang@everest-demo.example", role: "cso", roleLabel: "一线销售 · CSO", orgLine: "cso", managerId: "u-lm-cso", scope: { all: false, groupIds: ["grp-north"], provinces: [], cities: [], doctorIds: [] } },
    { id: "u-med", name: "陈医学", contact: "medical@everest-demo.example", role: "medical", roleLabel: "医学管理员", orgLine: "direct", managerId: "u-admin", scope: { all: true, groupIds: [], provinces: [], cities: [], doctorIds: [] } }
  ];

  var DEFAULT_FAQS = [
    {
      id: "faq-iv-seq",
      question: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？",
      keywords: ["急诊", "静脉", "转复", "没缓解", "序贯"],
      answer: "请依据中国核准说明书与急诊医生现场评估决定：首次 70 mg 给药后若 10 分钟内症状未缓解，可按说明追加 1 次 70 mg；若仍未转复需立即就医。急诊医生应结合生命体征、心电图及既往用药史评估是否启用静脉转复药物及观察间隔。",
      source: "星必妥® 中国核准说明书（2026-09 版）第 3、5 页",
      sourceUrl: "https://www.nmpa.gov.cn/",
      visibility: "all",
      layer3Title: "RAPID 全球 III 期公开背景",
      layer3Body: "RAPID 研究显示鼻喷依特帕米 30 分钟转复率高于安慰剂（公开摘要，不构成序贯给药推荐）；具体急诊用药顺序仍以说明书与临床判断为准。",
      layer3Url: "https://pubmed.ncbi.nlm.nih.gov/",
      updatedAt: "2026-12-01"
    },
    {
      id: "faq-pv-nasal",
      question: "患者喷药后出现鼻腔出血、短暂头晕等不良反应，该怎么回复？",
      keywords: ["出血", "头晕", "不良反应", "副作用", "低血压", "晕厥", "过敏"],
      answer: "先确认患者当前安全并建议由医生评估症状；请勿自行判断因果关系或给出停药/加量处方建议。同时须在规定时限内收集最小必要信息并转交云顶 PV（药物警戒）接口人登记上报。",
      source: "星必妥® 说明书安全性章节与云顶药物警戒上报流程（演示版）",
      sourceUrl: "https://www.nmpa.gov.cn/",
      visibility: "all",
      layer3Title: "RAPID 与 JX02002 公开安全性信息",
      layer3Body: "公开试验摘要报告常见不良事件多为给药部位轻度局部刺激（如鼻部不适、鼻出血倾向等），发生明显头晕或低血压信号时须及时医疗评估。",
      layer3Url: "https://www.chinadrugtrials.org.cn/",
      updatedAt: "2026-12-01"
    },
    {
      id: "faq-dosage",
      question: "星必妥® 的常规推荐剂量和二次给药间隔是多少？",
      keywords: ["剂量", "70mg", "70 mg", "间隔", "怎么喷", "用法"],
      answer: "每次单鼻孔喷雾给药，单次剂量 70 mg；若初次给药后 10 分钟室上速症状未缓解，可按说明书要求再次给予 70 mg。使用前须由处方医生完成指导与风险评估。",
      source: "星必妥® 中国核准说明书 第 2 页",
      sourceUrl: "https://www.nmpa.gov.cn/",
      visibility: "all",
      layer3Title: "中国桥接研究公开信息",
      layer3Body: "JX02002 中国桥接研究沿用与全球一致的按需给药探索思路；正式对外表述须以中国核准说明书为准。",
      layer3Url: "https://www.chinadrugtrials.org.cn/",
      updatedAt: "2026-11-28"
    },
    {
      id: "faq-med-only-rwe",
      question: "海外上市后安全性季度内部复核摘要有哪些重点观察指标？",
      keywords: ["海外", "季度复核", "上市后", "内部复核"],
      answer: "【仅医学内部口径】海外上市后监测重点跟踪重度低血压、晕厥与超说明书用药场景，季度复核后同步更新医学内部警示清单，不作为一线直接对外传播素材。",
      source: "医学内部安全季报（仅医学可见，演示示意）",
      sourceUrl: "https://www.chinadrugtrials.org.cn/",
      visibility: "medical_only",
      layer3Title: "公开试验安全性随访参考",
      layer3Body: "公开文献持续关注给药后短期血流动力学变化，具体口径仅供医学团队内部比对。",
      layer3Url: "https://pubmed.ncbi.nlm.nih.gov/",
      updatedAt: "2026-12-10"
    }
  ];

  var DEFAULT_UNCOVERED_GAPS = [
    {
      id: "gap-preg-1",
      question: "妊娠期阵发性室上性心动过速患者能否在发作时使用星必妥®？",
      count: 3,
      ownerIds: ["u-rep-li", "u-rep-wang"],
      lastSubmittedByName: "李明（一线销售 · 自营）",
      lastSubmittedAt: "2026-12-21 15:20",
      status: "待导出交企业内部审定"
    },
    {
      id: "gap-copd-1",
      question: "合并慢性阻塞性肺疾病（COPD）患者使用星必妥®的注意事项",
      count: 2,
      ownerIds: ["u-rep-chen"],
      lastSubmittedByName: "陈浩（一线销售 · 自营）",
      lastSubmittedAt: "2026-12-22 10:05",
      status: "待导出交企业内部审定"
    }
  ];

  var DEFAULT_ERROR_REPORTS = [
    {
      id: "err-seed-1",
      docId: "doc-xu",
      docName: "徐文博（杭州某三甲医院）",
      field: "发表或研究归属",
      detail: "2021 年早期论文作者单位缺失，现场确认系本院前身科室署名，导出后由内部核验。",
      submittedByName: "王婷（一线销售 · 自营）",
      submittedAt: "2026-12-20 10:15"
    }
  ];

  var DEFAULT_CHATS = [
    {
      id: "chat-seed-li-1",
      ownerId: "u-rep-li",
      title: "陈志远 · Rising Star 与关系网",
      createdAt: "2026-12-22 09:40",
      messages: [
        { role: "user", mode: "insight", text: "@陈志远（副主任医师 · 上海市 · 上海某三甲医院） 他是 Rising Star 吗？他的公开合作关系网络如何？", ts: "09:40" },
        { role: "assistant", kind: "insight", docId: "doc-chen", ts: "09:40" }
      ],
      coaching: [
        { id: "coach-seed-1", authorId: "u-lm-east", authorName: "张华（LM · 华东自营）", text: "拜访前优先看他近 2 年院外管理那 2 篇论文，结合核准资料沟通，勿在拜访中提新星标签。", ts: "2026-12-22 11:05" }
      ]
    },
    {
      id: "chat-seed-li-2",
      ownerId: "u-rep-li",
      title: "急诊静脉转复药序贯问题",
      createdAt: "2026-12-22 14:18",
      messages: [
        { role: "user", mode: "qa", text: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？", ts: "14:18" },
        { role: "assistant", kind: "qa", faqId: "faq-iv-seq", pvTriggered: false, uncovered: false, queryText: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？", ts: "14:18" }
      ],
      coaching: []
    },
    {
      id: "chat-seed-wang-1",
      ownerId: "u-rep-wang",
      title: "南京药剂科孙悦画像速览",
      createdAt: "2026-12-22 16:05",
      messages: [
        { role: "user", mode: "insight", text: "@孙悦（副主任药师 · 江苏省 · 南京某三甲医院） 她是 Rising Star 吗？关系网如何？", ts: "16:05" },
        { role: "assistant", kind: "insight", docId: "doc-sun", ts: "16:05" }
      ],
      coaching: []
    },
    {
      id: "chat-seed-cso-1",
      ownerId: "u-cso-liu",
      title: "北京林建华主任关系网络",
      createdAt: "2026-12-23 09:12",
      messages: [
        { role: "user", mode: "insight", text: "@林建华（主任医师 · 北京市 · 北京某心血管专科医院） 公开合作关系网络如何？", ts: "09:12" },
        { role: "assistant", kind: "insight", docId: "doc-lin", ts: "09:12" }
      ],
      coaching: []
    }
  ];

  var PRESET_PROMPTS = [
    {
      mode: "insight",
      tag: "专家洞察",
      label: "@陈志远 是 Rising Star 吗？关系网如何？",
      text: "@陈志远（副主任医师 · 上海市 · 上海某三甲医院） 他是 Rising Star 吗？他的公开合作关系网络如何？"
    },
    {
      mode: "qa",
      tag: "双区问答",
      label: "在家喷药没缓解，急诊能马上用静脉转复药吗？",
      text: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？"
    },
    {
      mode: "qa",
      tag: "PV 提醒",
      label: "喷药后鼻腔出血伴头晕怎么回复？",
      text: "医生反馈有位患者喷药后出现明显鼻腔出血伴短暂头晕，该怎么回复？"
    },
    {
      mode: "qa",
      tag: "缺口收集",
      label: "儿童青少年 PSVT 患者能否使用星必妥®？",
      text: "儿童青少年阵发性室上性心动过速患者能否在发作时使用星必妥®？"
    }
  ];

  return {
    ALL_PROVINCES: ALL_PROVINCES,
    DEFAULT_REGION_GROUPS: DEFAULT_REGION_GROUPS,
    EXPERTS: EXPERTS,
    DEFAULT_USERS: DEFAULT_USERS,
    DEFAULT_FAQS: DEFAULT_FAQS,
    DEFAULT_UNCOVERED_GAPS: DEFAULT_UNCOVERED_GAPS,
    DEFAULT_ERROR_REPORTS: DEFAULT_ERROR_REPORTS,
    DEFAULT_CHATS: DEFAULT_CHATS,
    PRESET_PROMPTS: PRESET_PROMPTS
  };
})();
