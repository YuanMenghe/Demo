/* Pure desensitized demonstration data for Everest Medicines Etripamil (星必妥®) V4.1 prototype.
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

  var SOURCES_MAP = {
    "src-chen-pm": {
      id: "src-chen-pm",
      type: "PubMed 论文",
      ref: "PMID: 39812041（脱敏示意）",
      title: "阵发性室上性心动过速患者院外自我给药管理队列分析",
      date: "2026-08",
      excerpt: "近 2 年该学者作为第一作者或通讯作者发表 6 篇心律失常相关论文，占生涯总发表量 54.5%（示意统计口径）。",
      url: "https://pubmed.ncbi.nlm.nih.gov/"
    },
    "src-chen-ct": {
      id: "src-chen-ct",
      type: "ChiCTR 登记",
      ref: "ChiCTR2600084112（脱敏示意）",
      title: "中国多中心 PSVT 急诊与院外序贯管理观察研究",
      date: "2026-06",
      excerpt: "陈志远医师担任该研究上海协作分中心 PI；此前与同院周明远主任合著 4 篇一作论文。",
      url: "https://www.chictr.org.cn/"
    },
    "src-chen-soc": {
      id: "src-chen-soc",
      type: "学会公示",
      ref: "省级医学会心电生理学组（2026 公示示意）",
      title: "新一届心电生理与起搏学组青年委员名单",
      date: "2026-04",
      excerpt: "公开公示显示新任省级学组青年委员，并近 1 年持续发布阵发性室上性心动过速科普图文。",
      url: "https://example.org/society-notice"
    },
    "src-paper-1": {
      id: "src-paper-1",
      type: "合作论文",
      ref: "PubMed 4 篇合著（脱敏示意）",
      title: "PSVT 急诊留观与导管消融前桥接策略系列论文（2022–2026）",
      date: "2026-02",
      excerpt: "目标医师与本院心内主任周明远合著 4 篇，角色从第一作者逐步转向共同通讯作者。",
      url: "https://pubmed.ncbi.nlm.nih.gov/"
    },
    "src-trial-lin": {
      id: "src-trial-lin",
      type: "试验共研",
      ref: "NMPA / ChiCTR 2 项多中心（脱敏示意）",
      title: "鼻喷钙通道阻滞剂中国人群桥接与真实世界随访项目",
      date: "2026-05",
      excerpt: "与北京协作专科医院林建华主任共研 2 项多中心临床登记项目。",
      url: "https://www.chictr.org.cn/"
    },
    "src-trial-zhao": {
      id: "src-trial-zhao",
      type: "试验共研",
      ref: "ChiCTR2500079308（脱敏示意）",
      title: "急诊胸痛中心室上速患者序贯转复流程优化登记",
      date: "2025-11",
      excerpt: "与同院急诊科赵卫国主任合作 1 项急诊序贯用药观察课题。",
      url: "https://www.chictr.org.cn/"
    },
    "src-paper-wu": {
      id: "src-paper-wu",
      type: "合作论文",
      ref: "万方 / 知网摘要 2 篇（脱敏示意）",
      title: "心律中心门诊暂缓消融患者随访依从性调查",
      date: "2025-09",
      excerpt: "与心律中心吴思琪主治医师合著 2 篇中文核心期刊摘要。",
      url: "https://www.wanfangdata.com.cn/"
    },
    "src-paper-sun": {
      id: "src-paper-sun",
      type: "合作论文",
      ref: "中文药学期刊 1 篇（脱敏示意）",
      title: "室上速患者院内急救与出院带药处方衔接评价",
      date: "2025-12",
      excerpt: "与南京某三甲医院临床药师孙悦合作 1 篇处方评价研究。",
      url: "https://www.cnki.net/"
    },
    "src-paper-ext": {
      id: "src-paper-ext",
      type: "名单外合作",
      ref: "PMID: 39104427（脱敏示意）",
      title: "动态心电信号特征与室上速复发风险建模研究",
      date: "2025-04",
      excerpt: "与名单外电生理统计学者王启明联合发表方法学论文 1 篇。",
      url: "https://pubmed.ncbi.nlm.nih.gov/"
    },
    "src-wu-pm": {
      id: "src-wu-pm",
      type: "PubMed 论文",
      ref: "PMID: 39680211（脱敏示意）",
      title: "年轻人阵发性心悸急诊就诊路径回顾研究",
      date: "2026-07",
      excerpt: "普通专家仅依据学术与试验两类信号评估：近 2 年发表占生涯总篇数 60%。",
      url: "https://pubmed.ncbi.nlm.nih.gov/"
    },
    "src-liu-ct": {
      id: "src-liu-ct",
      type: "ChiCTR 登记",
      ref: "ChiCTR2600081029（脱敏示意）",
      title: "华中多中心心律失常院外急诊衔接管理研究",
      date: "2026-05",
      excerpt: "刘明辉副主任医师首任分中心 PI，2025–2026 年论文产出较前 3 年翻倍。",
      url: "https://www.chictr.org.cn/"
    },
    "src-gao-ct": {
      id: "src-gao-ct",
      type: "ChiCTR 登记",
      ref: "ChiCTR2600085501（脱敏示意）",
      title: "急诊科快速识别与处理 PSVT 院外复发患者队列",
      date: "2026-09",
      excerpt: "高翔副主任医师担任多中心急诊分中心 PI，近 2 年持续发布急诊科普短视频。",
      url: "https://www.chictr.org.cn/"
    },
    "src-label-iv": {
      id: "src-label-iv",
      type: "核准说明书",
      ref: "星必妥® 中国核准说明书（2026-09 版）第 3、5 页",
      title: "用法用量、注意事项与联合用药说明",
      date: "2026-09",
      excerpt: "如首次 70 mg 给药后 10 分钟症状未缓解可按规定追加 1 次 70 mg；若仍未转复应及时就医。急诊医生结合生命体征与既往用药决定后续静脉治疗。",
      url: "https://www.nmpa.gov.cn/"
    },
    "src-rapid": {
      id: "src-rapid",
      type: "公开文献（仅学习）",
      ref: "Lancet 2023 · RAPID 全球 III 期公开摘要",
      title: "Etripamil nasal spray for rapid termination of PSVT (RAPID)",
      date: "2023-07",
      excerpt: "全球 III 期 RAPID 研究显示鼻喷依特帕米较安慰剂在 30 分钟内提高转复率，常见不良事件多为给药部位轻度局部刺激。本资料仅内部学习，勿直接对外转发或口述。",
      url: "https://pubmed.ncbi.nlm.nih.gov/"
    },
    "src-jx02002": {
      id: "src-jx02002",
      type: "公开文献（仅学习）",
      ref: "JX02002 中国桥接研究公开登记",
      title: "依特帕米鼻喷雾剂中国 PSVT 患者桥接与安全性公开信息",
      date: "2026-09",
      excerpt: "公开登记披露中国人群药效与安全性趋势与全球研究一致；具体临床决策请遵循中国核准说明书。",
      url: "https://www.chinadrugtrials.org.cn/"
    },
    "src-he-news": {
      id: "src-he-news",
      type: "公开报道",
      ref: "医院官网学科建设报道（2026-03 示意）",
      title: "合理用药与日间胸痛管理提质交流会纪要",
      date: "2026-03",
      excerpt: "公开讲话关注三甲医院药占比考核、院外慢病急发再就诊率与急诊资源周转效率。",
      url: "https://example.org/hospital-news"
    }
  };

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
        { text: "近 2 年论文产出占生涯总量超 50%，学术增速明显", sourceId: "src-chen-pm", sourceLabel: "PubMed 原文" },
        { text: "与本院心内主任合著 4 篇一作后，首任通讯作者并任 ChiCTR 分中心 PI", sourceId: "src-chen-ct", sourceLabel: "ChiCTR 登记" },
        { text: "近 1 年持续发布心律失常科普，新任省级学组青年委员", sourceId: "src-chen-soc", sourceLabel: "学会公示" }
      ],
      profile: {
        basic: "陈志远｜上海市 · 上海某三甲医院 · 心内科 · 副主任医师｜公开学会任职：省级医学会心电生理学组青年委员",
        academic: "全时段 PubMed 论文 11 篇、中文摘要 4 篇；ChiCTR 多中心分中心 PI 1 项；国际大会摘要 2 篇（按月增量更新）",
        social: "近 1 年微信公众号科普 9 篇、知乎专业回答 6 条，聚焦阵发性室上速识别与暂缓消融患者居家随访（不含评论与患者帖）",
        admin: "近期院内研讨公开提及关注胸痛中心急诊与门诊患者分层流转效率",
        relations: "1 度公开合作者 5 位（名单内）+ 1 位名单外统计学者，全部带完整单位自动核验",
        topics: ["暂缓消融患者院外自我管理", "急诊与心内序贯用药衔接", "心悸患者早期规范筛查"]
      },
      graph: {
        centerLabel: "陈志远",
        centerSub: "上海某三甲医院 · 心内科",
        peers: [
          { id: "peer-zhou", doctorId: "doc-zhou", name: "周明远", sub: "本院心内主任 · 通讯作者", edgeType: "solid", countLabel: "合著 4 篇", inPool: true, sourceId: "src-paper-1", detail: "2022–2026 年共合著 4 篇 PSVT 桥接管理论文，陈志远由一作过渡为共同通讯作者。" },
          { id: "peer-lin", doctorId: "doc-lin", name: "林建华", sub: "协作三甲 PI · 多中心牵头", edgeType: "dash", countLabel: "共研 2 项", inPool: true, sourceId: "src-trial-lin", detail: "共同参与 2 项 NMPA / ChiCTR 多中心临床观察与桥接登记研究。" },
          { id: "peer-zhao", doctorId: "doc-zhao", name: "赵卫国", sub: "急诊科主任 · 序贯用药", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-trial-zhao", detail: "合作急诊胸痛中心室上速序贯转复流程优化登记（ChiCTR2500079308）。" },
          { id: "peer-wu", doctorId: "doc-wu", name: "吴思琪", sub: "心律中心主治 · 研究骨干", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, sourceId: "src-paper-wu", detail: "合著 2 篇暂缓消融患者门诊随访中文核心摘要。" },
          { id: "peer-sun", doctorId: "doc-sun", name: "孙悦", sub: "临床药师 · 处方评价", edgeType: "solid", countLabel: "合著 1 篇", inPool: true, sourceId: "src-paper-sun", detail: "联合完成室上速出院带药处方衔接评价 1 篇。" },
          { id: "peer-ext-wang", doctorId: null, name: "王启明", sub: "外部科研院所 · 统计学者", edgeType: "solid", countLabel: "合著 1 篇", inPool: false, sourceId: "src-paper-ext", detail: "名单外公开合作学者：联合发表动态心电特征与复发风险建模研究 1 篇。" }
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
      profile: {
        basic: "周明远｜上海市 · 上海某三甲医院 · 心内科 · 主任医师｜公开学会任职：中华医学会心电生理相关学组委员",
        academic: "全时段 PubMed 论文 42 篇、中文核心 28 篇；主导多中心试验 3 项（持续定期更新）",
        social: "近 1 年公开学术直播简介与科室官号专访 5 次",
        admin: "科室学科建设报告关注房颤与室上速规范化诊疗中心建设",
        relations: "公开合作网络涵盖陈志远、吴思琪及多中心牵头专家林建华",
        topics: ["导管消融围术期管理", "心律失常分级诊疗", "学术带头与青年培养"]
      },
      graph: {
        centerLabel: "周明远",
        centerSub: "上海某三甲医院 · 心内科",
        peers: [
          { id: "p-z-chen", doctorId: "doc-chen", name: "陈志远", sub: "本院心内副主任 · 副手", edgeType: "solid", countLabel: "合著 4 篇", inPool: true, sourceId: "src-paper-1", detail: "指导并合著 4 篇院外管理及桥接策略论文。" },
          { id: "p-z-lin", doctorId: "doc-lin", name: "林建华", sub: "北京协作专科 PI", edgeType: "dash", countLabel: "共研 3 项", inPool: true, sourceId: "src-trial-lin", detail: "跨区域多中心心律失常登记联合牵头。" },
          { id: "p-z-wu", doctorId: "doc-wu", name: "吴思琪", sub: "心律中心主治", edgeType: "solid", countLabel: "合著 3 篇", inPool: true, sourceId: "src-paper-wu", detail: "团队常规门诊随访数据分析合著。" }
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
      profile: {
        basic: "赵卫国｜上海市 · 上海某三甲医院 · 急诊科 · 主任医师｜公开学会任职：急诊质控中心专家组成员",
        academic: "全时段急诊心律失常与胸痛管理论文 19 篇；ChiCTR 登记 2 项",
        social: "近 1 年科室官号科普短视频简介 8 条，聚焦心慌急诊分级就诊",
        admin: "公开报道强调压缩急诊留观时长与降低重复急诊占比",
        relations: "与心内科陈志远、成都高翔存在公开急诊序贯研究合作",
        topics: ["急诊室上速快速分诊", "静脉转复前安全评估", "院前急救与院内衔接"]
      },
      graph: {
        centerLabel: "赵卫国",
        centerSub: "上海某三甲医院 · 急诊科",
        peers: [
          { id: "p-zh-chen", doctorId: "doc-chen", name: "陈志远", sub: "本院心内副主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-trial-zhao", detail: "共同推进急诊序贯转复流程优化登记研究。" },
          { id: "p-zh-gao", doctorId: "doc-gao", name: "高翔", sub: "成都协作急诊副主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-gao-ct", detail: "多中心急诊快速识别队列协作单位。" }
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
        { text: "近 2 年学术产出占生涯 60%，增速突出（普通专家仅按前两类公开信号评估）", sourceId: "src-wu-pm", sourceLabel: "PubMed 原文" },
        { text: "由辅助署名逐步转为中文核心第一作者，深度参与本院心律随访课题", sourceId: "src-paper-wu", sourceLabel: "万方 / 知网摘要" }
      ],
      profile: {
        basic: "吴思琪｜上海市 · 上海某三甲医院 · 心内科（心律中心）· 主治医师｜普通专家（不做社媒与学会任职拉取）",
        academic: "全时段 PubMed 5 篇、中文核心 3 篇；参与 ChiCTR 课题 1 项",
        social: "普通专家分层：一期不拉取 PubMed 与试验库以外的社交平台内容",
        admin: "普通专家分层：一期不拉取管理报道字段",
        relations: "与周明远、陈志远存在公开论文合著关系",
        topics: ["年轻患者阵发性心悸随访", "院外依从性记录"]
      },
      graph: {
        centerLabel: "吴思琪",
        centerSub: "上海某三甲医院 · 心内科",
        peers: [
          { id: "p-w-chen", doctorId: "doc-chen", name: "陈志远", sub: "本院心内副主任", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, sourceId: "src-paper-wu", detail: "合著 2 篇中文随访依从性摘要。" },
          { id: "p-w-zhou", doctorId: "doc-zhou", name: "周明远", sub: "本院心内主任", edgeType: "solid", countLabel: "合著 3 篇", inPool: true, sourceId: "src-paper-wu", detail: "心律中心研究团队合著论文。" }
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
      profile: {
        basic: "孙悦｜江苏省 · 南京某三甲医院 · 药剂科 · 副主任药师｜重点专家",
        academic: "合理用药与处方评价中文核心 12 篇、PubMed 3 篇",
        social: "近 1 年医院官号科普 4 篇，主题集中在鼻喷剂正确使用方法与随身急救药保管",
        admin: "公开药事论坛发言聚焦药占比优化、临采审核流程与用药安全性监测",
        relations: "与上海心内科陈志远合作 1 篇出院带药处方评价论文",
        topics: ["创新剂型处方合理性", "药物警戒不良反应收集", "院外给药指导"]
      },
      graph: {
        centerLabel: "孙悦",
        centerSub: "南京某三甲医院 · 药剂科",
        peers: [
          { id: "p-s-chen", doctorId: "doc-chen", name: "陈志远", sub: "上海三甲心内副主任", edgeType: "solid", countLabel: "合著 1 篇", inPool: true, sourceId: "src-paper-sun", detail: "合作室上速出院带药处方评价 1 篇。" }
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
      profile: {
        basic: "徐文博｜浙江省 · 杭州市 · 杭州某三甲医院 · 心内科 · 主治医师｜普通专家",
        academic: "中文摘要 4 篇、PubMed 1 篇；另有 1 篇早期论文作者单位缺失，标「待人工确认」",
        social: "普通专家分层：一期不拉取社媒内容",
        admin: "普通专家分层：一期不拉取管理报道字段",
        relations: "1 条潜在合著记录因缺单位信息已标「待人工确认」，未自动计入关系图",
        topics: ["基层转诊心悸鉴别", "心电图筛查"]
      },
      graph: {
        centerLabel: "徐文博",
        centerSub: "杭州某三甲医院 · 心内科",
        peers: []
      }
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
        { text: "近 2 年学术产出较前 3 年翻倍，聚焦心律失常院外管理", sourceId: "src-liu-ct", sourceLabel: "ChiCTR 登记" },
        { text: "2026 年首次担任华中多中心登记研究分中心 PI", sourceId: "src-liu-ct", sourceLabel: "ChiCTR 登记" },
        { text: "近 1 年在学会官号与科普平台持续活跃", sourceId: "src-chen-soc", sourceLabel: "学会公示" }
      ],
      profile: {
        basic: "刘明辉｜湖北省 · 武汉市 · 武汉某三甲医院 · 心内科 · 副主任医师｜重点专家",
        academic: "PubMed 论文 9 篇、中文核心 6 篇；ChiCTR 分中心 PI 1 项",
        social: "近 1 年公众号科普 6 篇，讨论反复发作室上速的居家处置",
        admin: "参与科室慢病日间管理工作组公开交流",
        relations: "与长沙急诊科唐慧开展华中区域急诊协同研究 1 项",
        topics: ["华中多中心院外衔接", "复发患者随访管理"]
      },
      graph: {
        centerLabel: "刘明辉",
        centerSub: "武汉某三甲医院 · 心内科",
        peers: [
          { id: "p-lw-tang", doctorId: "doc-tang-cs", name: "唐慧", sub: "长沙三甲急诊主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-liu-ct", detail: "华中区域心律失常院外急诊衔接合作研究。" }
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
      profile: {
        basic: "唐慧｜湖南省 · 长沙市 · 长沙某三甲医院 · 急诊科 · 主任医师｜重点专家",
        academic: "PubMed 14 篇、急诊共识参与编写 2 项",
        social: "近 1 年短视频标题与简介 5 条，提醒老年心悸患者勿延误就医",
        admin: "关注急诊高峰分流与急危重症床位周转",
        relations: "与武汉刘明辉合作 1 项区域衔接课题",
        topics: ["急诊快速识别", "跨科室会诊规范"]
      },
      graph: {
        centerLabel: "唐慧",
        centerSub: "长沙某三甲医院 · 急诊科",
        peers: [
          { id: "p-t-liu", doctorId: "doc-liu-wh", name: "刘明辉", sub: "武汉三甲心内副主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-liu-ct", detail: "华中区域急诊衔接合作研究。" }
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
      profile: {
        basic: "林建华｜北京市 · 北京某心血管专科医院 · 心律失常中心主任｜重点专家",
        academic: "全时段 PubMed 56 篇、牵头全国多中心临床试验 4 项（含 NMPA 登记）",
        social: "近 1 年公开学术大会报告与专访 7 次",
        admin: "长期参与国家心律失常质控指标讨论",
        relations: "与上海周明远、陈志远及北京马晓琳均有公开合作",
        topics: ["创新转复药物全国多中心研究", "心律失常质控标准"]
      },
      graph: {
        centerLabel: "林建华",
        centerSub: "北京某专科医院 · 心内科",
        peers: [
          { id: "p-l-chen", doctorId: "doc-chen", name: "陈志远", sub: "上海协作分中心 PI", edgeType: "dash", countLabel: "共研 2 项", inPool: true, sourceId: "src-trial-lin", detail: "鼻喷剂桥接与真实世界随访多中心合作。" },
          { id: "p-l-ma", doctorId: "doc-ma", name: "马晓琳", sub: "北京协作心内副主任", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, sourceId: "src-trial-lin", detail: "合著北京区域多中心入组病例特征分析。" }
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
      profile: {
        basic: "马晓琳｜北京市 · 北京某三甲医院 · 心内科 · 副主任医师｜普通专家",
        academic: "PubMed 6 篇、中文核心 5 篇；参与北京多中心随访 1 项",
        social: "普通专家分层：一期不拉取社媒内容",
        admin: "普通专家分层：一期不拉取管理报道字段",
        relations: "与林建华合著论文 2 篇",
        topics: ["门诊复发风险评估", "患者教育材料改进"]
      },
      graph: {
        centerLabel: "马晓琳",
        centerSub: "北京某三甲医院 · 心内科",
        peers: [
          { id: "p-m-lin", doctorId: "doc-lin", name: "林建华", sub: "北京专科医院 PI", edgeType: "solid", countLabel: "合著 2 篇", inPool: true, sourceId: "src-trial-lin", detail: "北京区域病例特征论文合著。" }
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
      profile: {
        basic: "何敏｜广东省 · 广州市 · 广州某省人民医院 · 副院长 / 心内科主任医师｜重点专家",
        academic: "全时段心内及卫生管理论文 24 篇",
        social: "近 1 年公开学术论坛与院报报道 6 篇",
        admin: "公开报道聚焦绩效考核、合理用药、日间胸痛资源配置与医保合规",
        relations: "与华南多家协作中心保持学术会议共主席关系（不计入非合著边）",
        topics: ["药占比与绩效考核", "急诊资源周转效率", "区域医联体协同"]
      },
      graph: {
        centerLabel: "何敏",
        centerSub: "广州某省人民医院 · 管理",
        peers: [
          { id: "p-h-gao", doctorId: "doc-gao", name: "高翔", sub: "成都三甲急诊副主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-he-news", detail: "跨省胸痛及室上速日间转诊评价协作。" }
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
        { text: "近 2 年发表 4 篇急诊心律管理论文，增速居同院青年骨干前列", sourceId: "src-gao-ct", sourceLabel: "ChiCTR 登记" },
        { text: "首任西南急诊协作队列分中心 PI", sourceId: "src-gao-ct", sourceLabel: "ChiCTR 登记" },
        { text: "持续在公开平台更新急诊心律科普视频", sourceId: "src-gao-ct", sourceLabel: "平台简介" }
      ],
      profile: {
        basic: "高翔｜四川省 · 成都市 · 成都某三甲医院 · 急诊科 · 副主任医师｜重点专家",
        academic: "PubMed 7 篇、中文核心 5 篇；ChiCTR 分中心 PI 1 项",
        social: "近 1 年科普短视频简介 10 条（语音转写另议）",
        admin: "公开参与医院急诊绿色通道流程评审",
        relations: "与上海急诊赵卫国、广州何敏有公开多中心协作",
        topics: ["院外急发患者急诊分流", "西南多中心队列建设"]
      },
      graph: {
        centerLabel: "高翔",
        centerSub: "成都某三甲医院 · 急诊科",
        peers: [
          { id: "p-g-zhao", doctorId: "doc-zhao", name: "赵卫国", sub: "上海三甲急诊主任", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-gao-ct", detail: "急诊快速识别队列协作。" },
          { id: "p-g-he", doctorId: "doc-he", name: "何敏", sub: "广州省人民医院副院长", edgeType: "dash", countLabel: "共研 1 项", inPool: true, sourceId: "src-he-news", detail: "日间转诊评价协作。" }
        ]
      }
    }
  ];

  // Strict 3-tier top-down account structure (NO self-registration)
  var DEFAULT_USERS = [
    {
      id: "u-admin",
      name: "系统管理员",
      contact: "admin@everest-demo.example",
      role: "admin",
      roleLabel: "企业管理员",
      orgLine: "direct",
      managerId: null,
      scope: { all: true, groupIds: [], provinces: [], cities: [], doctorIds: [] }
    },
    {
      id: "u-lm-east",
      name: "张华",
      contact: "zhanghua@everest-demo.example",
      role: "lm",
      roleLabel: "LM · 华东自营",
      orgLine: "direct",
      managerId: "u-admin",
      scope: { all: false, groupIds: ["grp-east"], provinces: [], cities: [], doctorIds: [] }
    },
    {
      id: "u-lm-central",
      name: "周岚",
      contact: "zhoulan@everest-demo.example",
      role: "lm",
      roleLabel: "LM · 华中自营",
      orgLine: "direct",
      managerId: "u-admin",
      scope: { all: false, groupIds: ["grp-central"], provinces: [], cities: [], doctorIds: [] }
    },
    {
      id: "u-lm-cso",
      name: "赵强",
      contact: "zhaoqiang@everest-demo.example",
      role: "lm",
      roleLabel: "LM · 华北 CSO",
      orgLine: "cso",
      managerId: "u-admin",
      scope: { all: false, groupIds: ["grp-north"], provinces: [], cities: [], doctorIds: [] }
    },
    {
      id: "u-rep-li",
      name: "李明",
      contact: "liming@everest-demo.example",
      role: "rep",
      roleLabel: "一线销售 · 自营",
      orgLine: "direct",
      managerId: "u-lm-east",
      scope: { all: false, groupIds: [], provinces: ["上海市"], cities: [], doctorIds: [] }
    },
    {
      id: "u-rep-wang",
      name: "王婷",
      contact: "wangting@everest-demo.example",
      role: "rep",
      roleLabel: "一线销售 · 自营",
      orgLine: "direct",
      managerId: "u-lm-east",
      scope: { all: false, groupIds: [], provinces: ["江苏省", "浙江省"], cities: [], doctorIds: [] }
    },
    {
      id: "u-rep-chen",
      name: "陈浩",
      contact: "chenhao@everest-demo.example",
      role: "rep",
      roleLabel: "一线销售 · 自营",
      orgLine: "direct",
      managerId: "u-lm-central",
      scope: { all: false, groupIds: ["grp-central"], provinces: [], cities: [], doctorIds: [] }
    },
    {
      id: "u-cso-liu",
      name: "刘洋",
      contact: "liuyang@everest-demo.example",
      role: "cso",
      roleLabel: "一线销售 · CSO",
      orgLine: "cso",
      managerId: "u-lm-cso",
      scope: { all: false, groupIds: ["grp-north"], provinces: [], cities: [], doctorIds: [] }
    },
    {
      id: "u-med",
      name: "陈医学",
      contact: "medical@everest-demo.example",
      role: "medical",
      roleLabel: "医学管理员",
      orgLine: "direct",
      managerId: "u-admin",
      scope: { all: true, groupIds: [], provinces: [], cities: [], doctorIds: [] }
    }
  ];

  var DEFAULT_FAQS = [
    {
      id: "faq-iv-seq",
      question: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？",
      keywords: ["急诊", "静脉", "转复", "没缓解", "序贯"],
      answer: "请依据中国核准说明书与急诊医生现场评估决定：首次 70 mg 给药后若 10 分钟内症状未缓解，可按说明追加 1 次 70 mg；若仍未转复需立即就医。急诊医生应结合生命体征、心电图及既往用药史评估是否启用静脉转复药物及观察间隔。",
      source: "星必妥® 中国核准说明书（2026-09 核准版）第 3、5 页",
      sourceId: "src-label-iv",
      visibility: "all",
      layer3Title: "RAPID 全球 III 期公开背景",
      layer3Body: "RAPID 研究显示鼻喷依特帕米 30 分钟转复率高于安慰剂（公开摘要，不构成序贯给药推荐）；具体急诊用药顺序仍以说明书与临床判断为准。",
      layer3SourceId: "src-rapid",
      updatedAt: "2026-12-01"
    },
    {
      id: "faq-pv-nasal",
      question: "患者喷药后出现鼻腔出血、短暂头晕等不良反应，该怎么回复？",
      keywords: ["出血", "头晕", "不良反应", "副作用", "低血压", "晕厥", "过敏"],
      answer: "先确认患者当前安全并建议由医生评估症状；请勿自行判断因果关系或给出停药/加量处方建议。同时须在规定时限内收集最小必要信息并转交云顶 PV（药物警戒）接口人登记上报。",
      source: "星必妥® 说明书安全性章节与云顶药物警戒上报流程（演示版）",
      sourceId: "src-label-iv",
      visibility: "all",
      layer3Title: "RAPID 与 JX02002 公开安全性信息",
      layer3Body: "公开试验摘要报告常见不良事件多为给药部位轻度局部刺激（如鼻部不适、鼻出血倾向等），发生明显头晕或低血压信号时须及时医疗评估。",
      layer3SourceId: "src-jx02002",
      updatedAt: "2026-12-01"
    },
    {
      id: "faq-dosage",
      question: "星必妥® 的常规推荐剂量和二次给药间隔是多少？",
      keywords: ["剂量", "70mg", "70 mg", "间隔", "怎么喷", "用法"],
      answer: "每次单鼻孔喷雾给药，单次剂量 70 mg；若初次给药后 10 分钟室上速症状未缓解，可按说明书要求再次给予 70 mg。使用前须由处方医生完成指导与风险评估。",
      source: "星必妥® 中国核准说明书 第 2 页",
      sourceId: "src-label-iv",
      visibility: "all",
      layer3Title: "中国桥接研究公开信息",
      layer3Body: "JX02002 中国桥接研究沿用与全球一致的按需给药探索思路；正式对外表述须以中国核准说明书为准。",
      layer3SourceId: "src-jx02002",
      updatedAt: "2026-11-28"
    },
    {
      id: "faq-med-only-rwe",
      question: "海外上市后安全性季度内部复核摘要有哪些重点观察指标？",
      keywords: ["海外", "季度复核", "上市后", "内部复核"],
      answer: "【仅医学内部口径】海外上市后监测重点跟踪重度低血压、晕厥与超说明书用药场景，季度复核后同步更新医学内部警示清单，不作为一线直接对外传播素材。",
      source: "医学内部安全季报（仅医学可见，演示示意）",
      sourceId: "src-jx02002",
      visibility: "medical_only",
      layer3Title: "公开试验安全性随访参考",
      layer3Body: "公开文献持续关注给药后短期血流动力学变化，具体口径仅供医学团队内部比对。",
      layer3SourceId: "src-rapid",
      updatedAt: "2026-12-10"
    }
  ];

  var DEFAULT_PENDING_FAQS = [
    {
      id: "pend-preg-1",
      question: "妊娠期阵发性室上性心动过速患者能否在发作时使用星必妥®？",
      submittedBy: "u-rep-li",
      submittedByName: "李明（上海自营）",
      submittedAt: "2026-12-21 15:20",
      status: "pending"
    }
  ];

  var DEFAULT_ERROR_REPORTS = [
    {
      id: "err-seed-1",
      docId: "doc-xu",
      docName: "徐文博（杭州某三甲医院）",
      field: "学术论文或试验归属",
      detail: "2021 年早期论文作者单位缺失，现场确认系本院前身科室署名，请医学运营人工核验。",
      submittedByName: "王婷（江浙自营）",
      submittedAt: "2026-12-20 10:15",
      status: "待处理"
    }
  ];

  var DEFAULT_CHATS = [
    {
      id: "chat-seed-li-1",
      ownerId: "u-rep-li",
      title: "陈志远 · Rising Star 与关系网",
      createdAt: "2026-12-22 09:40",
      messages: [
        {
          role: "user",
          mode: "insight",
          text: "上海某三甲医院心内科陈志远副主任医师，他是 Rising Star 吗？他的公开合作关系网络如何？",
          ts: "09:40"
        },
        {
          role: "assistant",
          kind: "insight",
          docId: "doc-chen",
          text: "已完成 500 人专家库与公开关系库检索。",
          ts: "09:40"
        }
      ],
      coaching: [
        {
          id: "coach-seed-1",
          authorId: "u-lm-east",
          authorName: "张华（LM）",
          text: "拜访前优先看他近 2 年院外管理那 2 篇论文，结合核准资料沟通，勿在拜访中提新星标签。",
          ts: "2026-12-22 11:05"
        }
      ]
    },
    {
      id: "chat-seed-li-2",
      ownerId: "u-rep-li",
      title: "急诊静脉转复药序贯问题",
      createdAt: "2026-12-22 14:18",
      messages: [
        {
          role: "user",
          mode: "qa",
          text: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？",
          ts: "14:18"
        },
        {
          role: "assistant",
          kind: "qa",
          faqId: "faq-iv-seq",
          pvTriggered: false,
          uncovered: false,
          queryText: "在家喷了星必妥®没缓解，到急诊还能马上用静脉转复药吗？",
          ts: "14:18"
        }
      ],
      coaching: []
    },
    {
      id: "chat-seed-wang-1",
      ownerId: "u-rep-wang",
      title: "南京药剂科孙悦画像速览",
      createdAt: "2026-12-22 16:05",
      messages: [
        {
          role: "user",
          mode: "insight",
          text: "南京某三甲医院药剂科孙悦副主任药师，她是 Rising Star 吗？关系网如何？",
          ts: "16:05"
        },
        {
          role: "assistant",
          kind: "insight",
          docId: "doc-sun",
          text: "已完成 500 人专家库与公开关系库检索。",
          ts: "16:05"
        }
      ],
      coaching: []
    },
    {
      id: "chat-seed-cso-1",
      ownerId: "u-cso-liu",
      title: "北京林建华主任关系网络",
      createdAt: "2026-12-23 09:12",
      messages: [
        {
          role: "user",
          mode: "insight",
          text: "北京某心血管专科医院林建华主任的公开合作关系网络如何？",
          ts: "09:12"
        },
        {
          role: "assistant",
          kind: "insight",
          docId: "doc-lin",
          text: "已完成 500 人专家库与公开关系库检索。",
          ts: "09:12"
        }
      ],
      coaching: []
    }
  ];

  var PRESET_PROMPTS = [
    {
      mode: "insight",
      tag: "专家洞察",
      label: "陈志远是 Rising Star 吗？公开关系如何？",
      text: "上海某三甲医院心内科陈志远副主任医师，他是 Rising Star 吗？他的公开合作关系网络如何？"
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
      tag: "未覆盖回流",
      label: "合并慢阻肺（COPD）有本土真实世界数据吗？",
      text: "星必妥®在合并慢性阻塞性肺疾病（COPD）的 PSVT 患者中有没有本土真实世界数据？"
    }
  ];

  return {
    ALL_PROVINCES: ALL_PROVINCES,
    DEFAULT_REGION_GROUPS: DEFAULT_REGION_GROUPS,
    SOURCES_MAP: SOURCES_MAP,
    EXPERTS: EXPERTS,
    DEFAULT_USERS: DEFAULT_USERS,
    DEFAULT_FAQS: DEFAULT_FAQS,
    DEFAULT_PENDING_FAQS: DEFAULT_PENDING_FAQS,
    DEFAULT_ERROR_REPORTS: DEFAULT_ERROR_REPORTS,
    DEFAULT_CHATS: DEFAULT_CHATS,
    PRESET_PROMPTS: PRESET_PROMPTS
  };
})();
