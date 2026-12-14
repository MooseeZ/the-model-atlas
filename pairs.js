"use strict";

globalThis.CELESTIAL_PAIRS = (() => {
  const source = (label, url) => ({label, url});
  const account = (value, detail) => ({value, detail});
  const pair = (targetId, targetName, targetGroup, eyebrow, headline, summary, accounts, sources) =>
    ({targetId, targetName, targetGroup, eyebrow, headline, summary, accounts, sources});

  const runway = source("Runway API 计费", "https://docs.dev.runwayml.com/guides/pricing/");
  const runwayInputs = source("Runway API 输入限制", "https://docs.dev.runwayml.com/assets/inputs/");
  const timing = source("四模型同题样本", "https://www.teapawt.org/berryxia/article/2130252233153622321");
  const visual = source("Vision Index · GPT-6.3 Astra", "https://visionindex.ai/models/gpt-6-3-astra/");
  const carbon = source("Vision Index · Gemini 4 Carbon", "https://visionindex.ai/models/gemini-4-carbon/");
  const live = source("MOSS 同传接口", "https://platform.moss.cn/docs/reference/moss-live/");
  const seedAudio = source("Seed Audio 接口", "https://docs.volcengine.com/docs/ark/seed-audio-1-5?lang=zh");

  return {
    "seedance-2-5": pair("happywan", "HappyWan", "video",
      "镜头长度 · 文生视频", "24 秒成片，\n要生成几秒？",
      "用 FrameDNA 的 7 镜分镜估算，4 镜各需 3 秒。按 Runway API 约 720p 档逐镜生成一次后剪齐，只计生成费。",
      [account("28 秒 · $8.40", "4 个短镜都按 4 秒起算，最后各剪掉 1 秒。"),
       account("24 秒 · $2.40", "可按原分镜生成，合计 24 秒。")],
      [runway, runwayInputs]),

    "kling-4": pair("happywan", "HappyWan", "video",
      "时序控制 · 公开样本", "切得准，\n动作也准吗？",
      "同一组 720p 样本分别检查硬切、铃响和落彩带的时间。每个模型每题只有一条，数值为平均绝对误差。",
      [account("硬切偏差 0.020 秒", "同一组的事件偏差为 0.760 秒。"),
       account("事件偏差 0.043 秒", "同一组的硬切偏差为 0.060 秒。")],
      [timing]),

    "happywan": pair("seedance-2-5", "Seedance 2.5", "video",
      "参考视频 · 生成预算", "参考片多一秒，\n账单怎么变？",
      "在 Runway API 固定生成 5 秒 720p。把参考视频从 4 秒增到 5 秒，观察单次生成费的变化。",
      [account("$0.90 → $1.00", "参考视频按实际输入时长另计。"),
       account("$2.10 → $2.25", "这档的参考视频费用也随输入秒数增加。")],
      [runway, runwayInputs]),

    "magi-2": pair("seedance-2-5", "Seedance 2.5", "video",
      "首帧图生 · 偏好评测", "同一首帧，\n偏好仅差一分",
      "Artificial Analysis 带声图生视频榜使用匿名配对。两个偏好分的不确定区间重叠。",
      [account("1157 ± 13", "MAGI-2 正式版，平台列示 7,096 个样本。"),
       account("1156 ± 12", "Seedance 2.5 Dreamina 标识，平台列示 8,654 个样本。")],
      [source("Artificial Analysis 首帧图生视频榜", "https://artificialanalysis.ai/video/leaderboard/image-to-video/"),
       source("评测方法", "https://artificialanalysis.ai/methodology/video")]),

    "gpt-image-sunburst": pair("gpt-image-flare", "GPT Image 2.6 Flare", "image",
      "文生图 · 盲测偏好", "试稿和定稿，\n值得分档吗？",
      "采用 2026-12-13 调研快照，两款均为 max 档。文生图分差比改图更明显。",
      [account("文生图 1266 ± 13", "指令改图 1211 ± 13。"),
       account("文生图 1228 ± 11", "指令改图 1207 ± 12。")],
      [source("Artificial Analysis 文生图榜", "https://artificialanalysis.ai/image/leaderboard/text-to-image/"),
       source("Artificial Analysis 指令改图榜", "https://artificialanalysis.ai/image/leaderboard/editing/")]),

    "nano-banana-3": pair("nano-banana-2", "Nano Banana 2", "image",
      "模板迁移 · 局部编辑", "旧版模板，\n能只改一角吗？",
      "两代对照取自官方接口文档。价格为调研快照的标准 API 单张 1K 输出费用。",
      [account("指定硬蒙版", "用二值 PNG 限定改动区域。1K 输出 $0.0336。"),
       account("沿用已审模板", "保留现用版式与尺寸路径。1K 输出 $0.067。")],
      [source("Nano Banana 3 模型文档", "https://ai.google.dev/gemini-api/docs/models/gemini-nano-banana-3"),
       source("Nano Banana 2 模型文档", "https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image"),
       source("Google 接口定价", "https://ai.google.dev/gemini-api/docs/pricing#gemini-nano-banana-3")]),

    "seedream-5-5": pair("nano-banana-3", "Nano Banana 3", "image",
      "批量改图 · 生成预算", "参考图越多，\n谁的账更划算？",
      "按 2026-12-13 调研记录的 Runway Dev 价格，比较同渠道 1K 方图。金额仅包含生成。",
      [account("单张 $0.02", "纯文字出 1 张。参考 3 张再出 4 张时共 $0.18。"),
       account("四张 $0.16", "参考 3 张再出 4 张。纯文字出 1 张时为 $0.04。")],
      [runway]),

    "moss-image": pair("nano-banana-3", "Nano Banana 3", "image",
      "校园海报 · 改活动日期", "同一个日期，\n两种改法",
      "手里若有原始设计文件，可以直接改文字层。只有排版要求或一张旧位图时，模型的入口就有区别。",
      [account("从版式重建", "用布局 JSON 给活动日期和其他文字确定位置。"),
       account("从旧图局部改", "用硬蒙版限制修改范围，再检查原二维码。")],
      [source("MOSS-Image 官方说明", "https://www.moss.cn/models/moss-image"),
       source("Google 图像接口与硬蒙版", "https://ai.google.dev/gemini-api/docs/image-generation#hard-mask-editing")]),

    "gpt-63-astra": pair("gemini-4-carbon", "Gemini 4 Carbon", "agent",
      "长片定位 · 公开样本", "长片里的细节，\n两种读取路径",
      "取 Vision Index 的 LVBench 长片子集。两者均覆盖 60/60 道题，输入形式有差别。",
      [account("61.7% · 逐帧读取", "GPT-6.3 Astra 使用 JPEG 画面，采样 1 fps。"),
       account("66.7% · 原视频", "Gemini 4 Carbon 输入原视频，采样 1 fps。")],
      [visual, carbon]),

    "gemini-4-carbon": pair("gpt-63-astra", "GPT-6.3 Astra", "agent",
      "路过镜头 · 复核取证", "先听完整片，\n再追一个切点",
      "长片查找和短促切点的复核，对输入和抽帧的需求不同。",
      [account("音画联合读", "短片可结合声音与画面，遇到一闪而过的切点局部提高采样。"),
       account("定向回看片段", "用 video_read 复核争议区段，记录实际读取范围。")],
      [source("Gemini 视频指南", "https://aistudio.google.com/docs/video-understanding"),
       source("Astra 视频读取", "https://developers.openai.com/api/docs/guides/tools-video-understanding")]),

    "claude-opus-55": pair("gpt-61-sol", "GPT-6.1 Sol", "agent",
      "剧本落地 · FrontierVideo", "同一个剧本，\n两套制作系统",
      "数据来自 FrontierVideo 表 2。比较单位包含模型、代理框架和制作工具。",
      [account("75.3 · 剧本落地", "Claude Opus 5.5 + Claude Code，运动合成 26.4。"),
       account("71.7 · 剧本落地", "GPT-6.1 Sol + Codex，运动合成 21.7。")],
      [source("FrontierVideo 论文", "https://arxiv.org/html/2611.39988v1")]),

    "moss-vl": pair("nex-n26", "Nex N2.6", "agent",
      "视频拆镜 · 工具调用", "一个看懂镜头，\n一个调动工具",
      "两款的公开接口适合分在同一条创作流程的不同步骤。",
      [account("按镜头做视觉问答", "视频可通过 file_id 或 URL 传入，音轨需要另外分析。"),
       account("按指令调用函数", "用可公开访问的视频 URL 理解上下文，由客户端执行函数。")],
      [source("MOSS-VL 文档", "https://platform.moss.cn/docs/reference/responses"),
       source("Nex 文档", "https://platform.moss.cn/docs/models/nex-n2.6/")]),

    "moss-live": pair("seed-audio-15", "Seed Audio 1.5", "audio",
      "跨语种 · 同传与翻配", "人还在讲话，\n还是片已经录好？",
      "现场交流要即时听到译音，视频翻配要交付可以继续后期的声轨。",
      [account("边说边译", "接实时麦克风，流式输出字幕和译音。"),
       account("录完再配", "给已录好的源视频替换目标语声轨，保留画面。")],
      [live, seedAudio]),

    "seed-audio-15": pair("eleven-dubbing-v2", "Eleven Dubbing v2", "audio",
      "采访翻配 · 时序与声纹", "说得像，\n也要卡得准",
      "Familiar Labs 的对照中，说话时段重合和声纹相似使用不同样本子集，来源含商业利益。",
      [account("0.8639 · 时段重合", "WavLM 声纹相似度为 0.8270。"),
       account("0.8518 · 声纹相似", "说话时段重合为 0.8451。")],
      [source("Familiar Labs 对照", "https://www.thefamiliarlab.com/guides/seedaudio-dubbing-review")]),

    "moss-transcribe": pair("doubao-asr-2", "豆包 ASR 2.0", "audio",
      "多人录音 · 说话人归属", "谁在说话，\n也要看覆盖率",
      "MS-Bench 含重叠发言。错误率只统计各系统有可评分结果的子集。",
      [account("10.96% · 分离错误率", "MOSS Pro 的可评分音频时长占比为 82.2%。"),
       account("39.52% · 分离错误率", "可评分音频时长占比为 96.1%。")],
      [source("MS-Bench 公开评测", "https://github.com/ASLP-lab/MS-Bench")])
  };
})();
