globalThis.CELESTIAL_MODELS = [
  {
    "id": "seedance-2-5",
    "name": "Seedance 2.5",
    "group": "video",
    "brightness": 1,
    "description": "把角色、参考运镜和原声放进同一条镜头。先决定哪些元素必须留下，再给模型发挥空间。",
    "planets": [
      {
        "label": "运镜参考",
        "kind": "strength",
        "title": "用参考镜头把机位说清",
        "body": "一张商品图确定主体，一段参考片解释相机怎么动。需要借用声画节奏时，再加音频参考。把参考的职责写清，能减少误把旧场景一起搬进来的风险。",
        "source": {
          "label": "Seedance 2.5 发布说明",
          "url": "https://seed.bytedance.com/zh/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5"
        }
      },
      {
        "label": "结构偏差",
        "kind": "limit",
        "title": "机位跟上了，瓶盖却脱开了",
        "body": "第三方案例中的环绕镜头保住了瓶身。另一组开盖样例却让铰链盖离开了瓶子。手指接触、铰链和包装文字值得逐帧核对。",
        "source": {
          "label": "Renoise 参考视频案例",
          "url": "https://renoise.ai/zh-CN/blog/happywan-review"
        }
      },
      {
        "label": "返工预算",
        "kind": "workflow",
        "title": "七个镜头可以按镜返工",
        "body": "按调研时的 Runway 720p 报价，把 24 秒分成七镜分别生成，估算首轮 8.40 美元。只重做第三镜约加 1.20 美元，后期另计。",
        "source": {
          "label": "Runway API 计费",
          "url": "https://docs.dev.runwayml.com/guides/pricing/"
        }
      }
    ],
    "comparison": {
      "title": "把 24 秒成片拆成 7 镜，实际生成几秒",
      "body": "从 FrameDNA 已有分镜取 4、3、3、3、4、4、3 秒。以 Runway API 为预算口径，逐镜纯文生一次后修剪。档位约为 720p，H3 系列为 768p。仅列生成支出，Gen-4.5 的音轨另处理。",
      "headers": [
        "方案",
        "最低生成时长",
        "生成费（美元）"
      ],
      "rows": [
        [
          "Kling 4.0 Flash",
          "24 秒",
          "2.30"
        ],
        [
          "HappyWan",
          "24 秒",
          "2.40"
        ],
        [
          "Runway Gen-4.5",
          "24 秒",
          "2.88"
        ],
        [
          "Grok Imagine Video 1.5",
          "24 秒",
          "3.84"
        ],
        [
          "Seedance 2.5",
          "28 秒",
          "8.40"
        ],
        [
          "Veo 3.1（有声）",
          "28 秒",
          "11.20"
        ],
        [
          "MiniMax H3",
          "35 秒",
          "3.50"
        ]
      ],
      "sources": [
        {
          "label": "Runway API 计费",
          "url": "https://docs.dev.runwayml.com/guides/pricing/"
        },
        {
          "label": "Runway API 输入限制",
          "url": "https://docs.dev.runwayml.com/assets/inputs/"
        }
      ]
    }
  },
  {
    "id": "kling-4",
    "name": "Kling 4.0",
    "group": "video",
    "brightness": 0.93,
    "description": "用首尾帧和中段关键帧给动作路径，适合已经确定画面构图的镜头。",
    "planets": [
      {
        "label": "中段关键帧",
        "kind": "strength",
        "title": "把动作中间那一下画出来",
        "body": "Runway 入口最多接收 8 张中段关键帧，可与首尾帧一起约束动作。角色翻转的临界姿势可以直接给图。",
        "source": {
          "label": "Runway API 输入限制",
          "url": "https://docs.dev.runwayml.com/assets/inputs/"
        }
      },
      {
        "label": "单镜连续",
        "kind": "limit",
        "title": "角色留住了，镜头还是跳了",
        "body": "公开案例用三张图换环境，大体保留了人物外观，却在约第 5 秒自行切镜。人物一致性和镜头连续性应分别验收。",
        "source": {
          "label": "ChatCut 八组镜头",
          "url": "https://chatcut.io/blog/kling-4-0-review"
        }
      },
      {
        "label": "时间线",
        "kind": "workflow",
        "title": "用剪辑控制关键卡点",
        "body": "同一外部样本中，硬切点误差很小，归零和铃响仍整体延后。精确倒计时可直接在时间线叠数字和音效。",
        "source": {
          "label": "四模型同题样本",
          "url": "https://www.teapawt.org/berryxia/article/2130252233153622321"
        }
      }
    ],
    "comparison": {
      "title": "剪辑卡点与事件卡点",
      "body": "同一组公开样本的两道题，我们按作者公布的时间码复算平均绝对误差。剪辑题要求 3 秒与 6 秒硬切。事件题要求 2 秒归零和铃响、2.5 秒出现彩带。每模型每题一条。MAGI-2 为 1080p，另外三款为 720p。",
      "headers": [
        "模型",
        "硬切点平均误差",
        "事件点平均误差"
      ],
      "rows": [
        [
          "Seedance 2.5",
          "0.395 秒",
          "0.657 秒"
        ],
        [
          "Kling 4.0",
          "0.020 秒",
          "0.760 秒"
        ],
        [
          "HappyWan",
          "0.060 秒",
          "0.043 秒"
        ],
        [
          "MAGI-2",
          "0.260 秒",
          "0.067 秒"
        ]
      ],
      "sources": [
        {
          "label": "四模型同题样本",
          "url": "https://www.teapawt.org/berryxia/article/2130252233153622321"
        }
      ]
    }
  },
  {
    "id": "happywan",
    "name": "HappyWan",
    "group": "video",
    "brightness": 0.89,
    "description": "已有参考片时，先说清借的是动作、人物外观还是声音。",
    "planets": [
      {
        "label": "动作参考",
        "kind": "strength",
        "title": "有视频参考时表现更有竞争力",
        "body": "同一外部站点的配对对照中，视频输入胜率为 75.6%，文字输入为 46.3%。数据反映该组样题，可以据此安排候选顺序。",
        "source": {
          "label": "Renoise 分输入横评",
          "url": "https://renoise.ai/blog/happywan-benchmark"
        }
      },
      {
        "label": "连续切点",
        "kind": "limit",
        "title": "配乐保住了，后续切点仍会漏",
        "body": "120 BPM 的两条样本保留了较多原鼓点，但完成前几个切点后停住。提交音乐镜头时，单独检查切点数量、偏差和底轨。",
        "source": {
          "label": "四模型同题样本",
          "url": "https://www.teapawt.org/berryxia/article/2130252233153622321"
        }
      },
      {
        "label": "精确选段",
        "kind": "workflow",
        "title": "剪出需要借的三秒",
        "body": "先选中参考片里三秒的拉远动作，再明确只复用运镜。原人物、场景和旁白可在新任务中分别处理。",
        "source": {
          "label": "百炼使用说明",
          "url": "https://help.aliyun.com/zh/model-studio/happywan-guide"
        }
      }
    ],
    "comparison": {
      "title": "参考片加一秒，报价差多少",
      "body": "按 Runway API 的同渠道报价复算，固定生成 5 秒 720p。表中依次为无参考、4 秒参考和 5 秒参考的单次报价。未计税费、失败、返工或后期。",
      "headers": [
        "模型",
        "单次报价（美元）",
        "接入条件"
      ],
      "rows": [
        [
          "Seedance 2.5",
          "1.50 / 2.10 / 2.25",
          "逐秒计入参考视频费用"
        ],
        [
          "Seedance 2.5 Flash",
          "1.00 / 1.40 / 1.50",
          "720p。标准版草稿增强不适用"
        ],
        [
          "Kling 4.0",
          "0.79 / 0.94 / 0.94",
          "参考短于输出时按输出时长起算"
        ],
        [
          "Kling 4.0 Flash",
          "0.47 / 0.63 / 0.63",
          "720p。关键帧模式仅支持首帧"
        ],
        [
          "HappyWan",
          "0.50 / 0.90 / 1.00",
          "参考按实际输入时长另计"
        ]
      ],
      "sources": [
        {
          "label": "Runway API 计费",
          "url": "https://docs.dev.runwayml.com/guides/pricing/"
        },
        {
          "label": "Runway API 输入限制",
          "url": "https://docs.dev.runwayml.com/assets/inputs/"
        }
      ]
    }
  },
  {
    "id": "magi-2",
    "name": "MAGI-2",
    "group": "video",
    "brightness": 0.94,
    "description": "绕过遮挡、升降、后撤，适合拿复杂路径和一镜到底来做选型。",
    "planets": [
      {
        "label": "一镜到底",
        "kind": "strength",
        "title": "从跟拍到后撤接在一镜",
        "body": "第三方转述卡兹克的样例用约 14 秒完成跟拍、环绕、俯拍和后撤。同事在同提示词的样片中盲选了 MAGI-2。",
        "source": {
          "label": "卡兹克实测案例转述",
          "url": "https://yovid.ai/zh/blog/magi-2-review"
        }
      },
      {
        "label": "空间几何",
        "kind": "limit",
        "title": "楼梯间仍会失真",
        "body": "纸飞机穿越楼梯间的测试中，尝试的模型都没把楼梯结构做对。可在验收清单里加入楼层连接、窗柱顺序和遮挡再现。",
        "source": {
          "label": "卡兹克实测案例转述",
          "url": "https://yovid.ai/zh/blog/magi-2-review"
        }
      },
      {
        "label": "建筑白模",
        "kind": "workflow",
        "title": "先用白模锚定真实空间",
        "body": "先在 Rhino 确定机位与几何，再交给模型试不同氛围。对照相机路径、固定物、遮挡和到达点。",
        "source": {
          "label": "Sand.ai 运镜提示指南",
          "url": "https://sand.ai/resource/magi-2-prompt-guide/"
        }
      }
    ],
    "comparison": {
      "title": "同一首帧之后，观众更偏好哪一版",
      "body": "Artificial Analysis 图生视频带音频榜公开快照，匿名配对的偏好结果。两位首帧候选仅差 1 分且区间重叠。分项能力、输出档位与实际可接渠道仍需另看。",
      "headers": [
        "版本",
        "偏好 Elo（95% 区间半宽）",
        "平台列示样本数"
      ],
      "rows": [
        [
          "MAGI-2 正式版",
          "1157 ±13",
          "7,096"
        ],
        [
          "Seedance 2.5（Dreamina）",
          "1156 ±12",
          "8,654"
        ],
        [
          "Kling 4.0",
          "1136 ±14",
          "4,871"
        ],
        [
          "MiniMax H3（768p）",
          "1133 ±12",
          "8,605"
        ],
        [
          "Seedance 2.5 Flash（720p）",
          "1125 ±14",
          "4,620"
        ],
        [
          "H3 Max（fal）",
          "1113 ±12",
          "8,707"
        ],
        [
          "Grok Imagine Video 1.5",
          "1044 ±12",
          "8,784"
        ],
        [
          "Veo 3.1 标准版",
          "950 ±13",
          "6,883"
        ]
      ],
      "sources": [
        {
          "label": "Artificial Analysis 首帧图生视频榜",
          "url": "https://artificialanalysis.ai/video/leaderboard/image-to-video/"
        },
        {
          "label": "独立评测方法",
          "url": "https://artificialanalysis.ai/methodology/video"
        }
      ]
    }
  },
  {
    "id": "mova",
    "name": "MOVA",
    "group": "video",
    "brightness": 0.74,
    "description": "模思的开放音画模型，可在同一次生成中观察动作、声音时机和口型。",
    "planets": [
      {
        "label": "音画同出",
        "kind": "strength",
        "title": "用一句口播查三件事",
        "body": "可从文本或图文联合输入生成音视频。试做一个短口播，分别看字幕原意、口型和音效落点。",
        "source": {
          "label": "模思 MOVA 模型介绍",
          "url": "https://www.moss.cn/models/mova"
        }
      },
      {
        "label": "复杂对白",
        "kind": "limit",
        "title": "多人抢话需要另想办法",
        "body": "论文列出重叠对白、快速轮换说话人、复杂音乐和长序列算力限制。访谈可以将对白单独分轨，最后与画面合成。",
        "source": {
          "label": "MOVA 论文",
          "url": "https://arxiv.org/html/2602.08794v1"
        }
      },
      {
        "label": "本地部署",
        "kind": "workflow",
        "title": "按实际采用的镜头计成本",
        "body": "开放权重可用于自行托管。记录显存、推理步数、等待时间和重试轮数，再把费用分到最后采用的镜头。",
        "source": {
          "label": "OpenMOSS 项目仓库",
          "url": "https://github.com/OpenMOSS/MOVA"
        }
      }
    ]
  },
  {
    "id": "gpt-image-sunburst",
    "name": "GPT Image 2.6 Sunburst",
    "group": "image",
    "brightness": 0.98,
    "description": "用丰富材质和光线制作主视觉，适合需要仔细调整主体与环境关系的画面。",
    "planets": [
      {
        "label": "材质光线",
        "kind": "strength",
        "title": "先看主体表面和光照",
        "body": "适合尝试商品近景、材质丰富的场景和多图合成。本次调研记录的 AA 文生图 Sunburst max 总体偏好为 1266 ± 13。",
        "source": {
          "label": "Artificial Analysis · 文生图偏好榜",
          "url": "https://artificialanalysis.ai/image/leaderboard/text-to-image/"
        }
      },
      {
        "label": "新增元素",
        "kind": "limit",
        "title": "画面容易多出配角",
        "body": "公开同题里，模型为咖啡海报加了餐具和桌布，也曾把手部特写扩大到含脸。定稿前说清景别和能否新增道具。",
        "source": {
          "label": "Image2 · 两档同题与圈选换色样例",
          "url": "https://image-2.net/zh-cn/blog/gpt-image-2-6-flare-vs-sunburst/"
        }
      },
      {
        "label": "商品锁定",
        "kind": "workflow",
        "title": "瓶身留住后要验光",
        "body": "换黄昏背景的样例保住了瓶身和水珠，但受光仍像在棚内。分别检查主体几何、包装文字、材质、环境光和投影。",
        "source": {
          "label": "创作者对照 · 同提示的 28 次生成与编辑",
          "url": "https://www.reddit.com/r/generativeAI/comments/1xpu988/gpt_image_26_flare_vs_sunburst_same_prompts_28/"
        }
      }
    ],
    "comparison": {
      "title": "试稿用 Flare，定稿要换 Sunburst 吗？",
      "body": "偏好数值来自 2026-12-13 调研快照的 AA 同任务榜，档位均为 max。耗时来自另一位创作者的 2K 默认设置记录，含等待时间。",
      "headers": [
        "指标",
        "Flare",
        "Sunburst"
      ],
      "rows": [
        [
          "文生图 Elo",
          "1228 ± 11",
          "1266 ± 13"
        ],
        [
          "改图 Elo",
          "1207 ± 12",
          "1211 ± 13"
        ],
        [
          "创作者文生图耗时",
          "约 15–20 秒",
          "约 24–47 秒"
        ],
        [
          "同题商品换景",
          "瓶身保留，个别背景山体移动",
          "瓶身保留，黄昏光下仍像棚拍"
        ]
      ],
      "sources": [
        {
          "label": "Artificial Analysis · 文生图偏好榜",
          "url": "https://artificialanalysis.ai/image/leaderboard/text-to-image/"
        },
        {
          "label": "Artificial Analysis · 指令改图偏好榜",
          "url": "https://artificialanalysis.ai/image/leaderboard/editing/"
        },
        {
          "label": "创作者对照 · 同提示的 28 次生成与编辑",
          "url": "https://www.reddit.com/r/generativeAI/comments/1xpu988/gpt_image_26_flare_vs_sunburst_same_prompts_28/"
        }
      ]
    }
  },
  {
    "id": "nano-banana-3",
    "name": "Nano Banana 3",
    "group": "image",
    "brightness": 0.96,
    "description": "把已定稿的图继续改，把可复用对象拆出来。",
    "planets": [
      {
        "label": "局部编辑",
        "kind": "strength",
        "title": "用硬蒙版保住选区之外",
        "body": "二值 PNG 硬蒙版能限制重绘范围。改日期、换单件衣物或调一个道具时，可以先圈选区，再对照改前改后。",
        "source": {
          "label": "Google · 图像接口与硬蒙版",
          "url": "https://ai.google.dev/gemini-api/docs/image-generation#hard-mask-editing"
        }
      },
      {
        "label": "误删背景",
        "kind": "limit",
        "title": "清理路人时摊车也可能消失",
        "body": "创作者在菜单题里改对了五项价格。另一张喷泉广场用普通提示清人群时也删掉了摊车。目标对象和非目标区域需要分别复核。",
        "source": {
          "label": "创作者案例 · 改菜单价格与喷泉广场擦除",
          "url": "https://thespinozajournal.com/blogs/nano-banana-3-prompts"
        }
      },
      {
        "label": "透明与分层",
        "kind": "workflow",
        "title": "透明底、拆层和文字各有用处",
        "body": "卡兹克实测了拆层、遮挡补全和透明通道。品牌海报可用透明层保存对象，频繁改动的标题仍可维护为真实文本。",
        "source": {
          "label": "数字生命卡兹克 · Nano Banana 3 原文",
          "url": "https://xie.infoq.cn/article/7d87d9381be6f3db7eb405742"
        }
      }
    ],
    "comparison": {
      "title": "新旧模板迁移时，3 代多了什么？",
      "body": "同看官方接口。价格是所查日期的标准 API 费用，仅计算单张 1K 图像输出，不含参考、搜索和思考。",
      "headers": [
        "任务条件",
        "Nano Banana 3",
        "Nano Banana 2"
      ],
      "rows": [
        [
          "维护旧样式",
          "先拿一张模板核对字体与版式",
          "保留已经确认过的旧模板"
        ],
        [
          "局部像素保护",
          "支持二值 PNG 硬蒙版",
          "未核到同规格硬蒙版"
        ],
        [
          "可复用资产",
          "可输出透明图、栅格层和含文字对象的 SVG",
          "保留小尺寸与多比例等已有路径"
        ],
        [
          "单张 1K 输出",
          "$0.0336",
          "$0.067"
        ]
      ],
      "sources": [
        {
          "label": "Google · Nano Banana 3 模型文档",
          "url": "https://ai.google.dev/gemini-api/docs/models/gemini-nano-banana-3"
        },
        {
          "label": "Google · Nano Banana 2 模型文档",
          "url": "https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image"
        },
        {
          "label": "Google · 接口定价",
          "url": "https://ai.google.dev/gemini-api/docs/pricing#gemini-nano-banana-3"
        }
      ]
    }
  },
  {
    "id": "seedream-5-5",
    "name": "Seedream 5.5",
    "group": "image",
    "brightness": 0.9,
    "description": "从旧海报提取底图和元素，重建可反复使用的模板。",
    "planets": [
      {
        "label": "旧物料拆层",
        "kind": "strength",
        "title": "让旧海报可以继续排版",
        "body": "Layers 接收一张图并输出底图及透明图层。规整文字可识别出 OCR 行框和角度，适合重建经常改期的物料。",
        "source": {
          "label": "火山方舟 · Seedream 5.5 接口说明",
          "url": "https://console.volcengine.com/ark/region%3Acn-beijing/docs/seedream-5-5"
        }
      },
      {
        "label": "跨层细节",
        "kind": "limit",
        "title": "光晕和阴影容易连在一起",
        "body": "五张图的拆层样例中，扁平图形相对好拆，薄雾与阴影较难分离，局部窗框曾变色。艺术字可以暂时保留原层。",
        "source": {
          "label": "XinYu · 五张图的拆层样例",
          "url": "https://xinyuai.app/en/news/seedream-5-5-layer-split-measured"
        }
      },
      {
        "label": "版本校验",
        "kind": "workflow",
        "title": "每一轮都和原图对照",
        "body": "厂商展示了连续改图。实际项目可以保留原图和确认稿，每轮只改指定对象并验证需要保护的区域。",
        "source": {
          "label": "字节 Seed · Seedream 5.5 发布说明",
          "url": "https://seed.bytedance.com/zh/blog/more-realistic-images-more-stable-editing-across-100-rounds-introducing-seedream-5-5?view_from=content_recommend"
        }
      }
    ],
    "comparison": {
      "title": "加了参考图，哪家更划算？",
      "body": "按 2026-12-13 调研记录的 Runway Dev 价格计算 1K 方图。两种任务都以接口支持对应请求为前提，按美元计，仅含生成费用。",
      "headers": [
        "同一请求条件",
        "Seedream 5.5",
        "Nano Banana 3"
      ],
      "rows": [
        [
          "纯文本出 1 张",
          "$0.02",
          "$0.04"
        ],
        [
          "参考 1 张出 1 张",
          "$0.03",
          "$0.04"
        ],
        [
          "参考 3 张出 4 张",
          "$0.18",
          "$0.16"
        ]
      ],
      "sources": [
        {
          "label": "Runway Dev · 图像调用定价",
          "url": "https://docs.dev.runwayml.com/guides/pricing/"
        }
      ]
    }
  },
  {
    "id": "moss-image",
    "name": "MOSS-Image",
    "group": "image",
    "brightness": 0.82,
    "description": "让创作者先确定标题和物件的位置，再填入要生成的画面。",
    "planets": [
      {
        "label": "布局输入",
        "kind": "strength",
        "title": "先定画面里的位置",
        "body": "Base 和 SFT 都支持布局 JSON，可表达对象框、文字框和换行。可以先摆好中文海报的信息层级。",
        "source": {
          "label": "模思智能 · MOSS-Image",
          "url": "https://www.moss.cn/models/moss-image"
        }
      },
      {
        "label": "文字准确",
        "kind": "limit",
        "title": "字符覆盖后还要验日期",
        "body": "论文中的 96.3 是六组 OCR 文字覆盖召回率均值。月份和日期对调后也可能覆盖相同字符。关键日期可以保留可编辑文字层。",
        "source": {
          "label": "MOSS-Image 论文 · 长文字与布局实验",
          "url": "https://arxiv.org/html/2610.23374v1"
        }
      },
      {
        "label": "海报流程",
        "kind": "workflow",
        "title": "把临时改动留在文字层",
        "body": "让 Agent 提案和配图，活动名、日期、二维码保留为可编辑元素。修现有照片时，换用支持图片输入的专用编辑工具。",
        "source": {
          "label": "模思智能 · MOSS-Image",
          "url": "https://www.moss.cn/models/moss-image"
        }
      }
    ],
    "comparison": {
      "title": "改校园海报日期，先看手里有什么",
      "body": "比较两家官方文档公开的处理路径。已有可编辑日期字段时，直接在文字层修改。",
      "headers": [
        "已知素材",
        "MOSS-Image",
        "Nano Banana 3"
      ],
      "rows": [
        [
          "只有活动信息与排版要求",
          "用布局 JSON 指定文字框与物体位置",
          "结合文字、图像参考探索构图"
        ],
        [
          "只有一张旧位图",
          "需外部工具复用原图并编辑日期",
          "确需在像素上修改时，可用硬蒙版限定范围"
        ],
        [
          "交付前核对",
          "标题、专名、换行和日期",
          "新旧日期、保护区及二维码"
        ]
      ],
      "sources": [
        {
          "label": "模思智能 · MOSS-Image",
          "url": "https://www.moss.cn/models/moss-image"
        },
        {
          "label": "Google · 图像接口与硬蒙版",
          "url": "https://ai.google.dev/gemini-api/docs/image-generation#hard-mask-editing"
        },
        {
          "label": "创作者案例 · 改菜单价格与喷泉广场擦除",
          "url": "https://thespinozajournal.com/blogs/nano-banana-3-prompts"
        }
      ]
    }
  },
  {
    "id": "gpt-63-astra",
    "name": "GPT-6.3 Astra",
    "group": "agent",
    "brightness": 1,
    "description": "按时间追查一段视频里发生过什么，把关键画面留给用户复核。",
    "planets": [
      {
        "label": "时间定位",
        "kind": "strength",
        "title": "直接回看被争议的片段",
        "body": "视频读取工具可按请求读取画面、声音或元数据。切点存在争议时，界面可以呈现用于判断的证据片段。",
        "source": {
          "label": "视频理解指南",
          "url": "https://developers.openai.com/api/docs/guides/tools-video-understanding"
        }
      },
      {
        "label": "采样缺口",
        "kind": "limit",
        "title": "动作可能经过两帧之间",
        "body": "官方网球示例里，落地时刻可能处在两帧的间隔。将估计写成范围，再附上支持它的证据帧。",
        "source": {
          "label": "视频读取示例",
          "url": "https://developers.openai.com/api/docs/guides/tools-video-understanding"
        }
      },
      {
        "label": "参数校验",
        "kind": "workflow",
        "title": "让结构化指令先过检",
        "body": "可以让模型输出镜头编号、时间区间、预期变化和费用上限。应用核对素材与审批状态后再执行。",
        "source": {
          "label": "结构化输出",
          "url": "https://developers.openai.com/api/docs/guides/structured-outputs"
        }
      }
    ],
    "comparison": {
      "title": "找一段出现过的话或动作",
      "body": "Vision Index 公开任务的输入配置不同。表中两列可作为阅读公开样例的入口，模型能力还会受平台采样、听觉输入和问题措辞影响。",
      "headers": [
        "版本与输入",
        "Video-MME v2 无字幕子集",
        "LVBench 长片子集"
      ],
      "rows": [
        [
          "GPT-6.3 Astra · JPEG 1 fps",
          "38.2%，覆盖 34/34",
          "61.7%，60/60"
        ],
        [
          "Gemini 4 Carbon · 原视频 1 fps",
          "44.1%，覆盖 32/34",
          "66.7%，60/60"
        ],
        [
          "Claude Opus 5.5 · JPEG 1 fps",
          "17.6%，覆盖 34/34",
          "40.0%，60/60"
        ]
      ],
      "sources": [
        {
          "label": "Astra 样本",
          "url": "https://visionindex.ai/models/gpt-6-3-astra/"
        },
        {
          "label": "Carbon 样本",
          "url": "https://visionindex.ai/models/gemini-4-carbon/"
        },
        {
          "label": "Opus 样本",
          "url": "https://visionindex.ai/models/claude-opus-5-5/"
        }
      ]
    }
  },
  {
    "id": "gemini-4-carbon",
    "name": "Gemini 4 Carbon",
    "group": "agent",
    "brightness": 0.96,
    "description": "画面和声音一起读，再把看见的动作、构图和剪辑关系写成分镜。",
    "planets": [
      {
        "label": "音画阅读",
        "kind": "strength",
        "title": "先听到事件，再找画面",
        "body": "静态视频理解适合短片，也可按需查长片区间。可以先根据声音定位，再确认画面是否发生切换。",
        "source": {
          "label": "Gemini 视频指南",
          "url": "https://aistudio.google.com/docs/video-understanding"
        }
      },
      {
        "label": "快速闪切",
        "kind": "limit",
        "title": "低采样率可能漏一拍",
        "body": "静态模式默认 1 fps，转瞬闪过的字或画面可能没有被采到。长片保留概览质量，疑点放进短窗口细查。",
        "source": {
          "label": "Gemini 视频指南",
          "url": "https://aistudio.google.com/docs/video-understanding"
        }
      },
      {
        "label": "分两轮读片",
        "kind": "workflow",
        "title": "先整理段落，再复查切点",
        "body": "将第一次阅读拆成事件概览，对关键片段提高精度。输出时间码和理由，给创作者留回看入口。",
        "source": {
          "label": "Carbon 模型说明",
          "url": "https://aistudio.google.com/docs/models/gemini-4-carbon"
        }
      }
    ],
    "comparison": {
      "title": "短片分析与长片定向回看",
      "body": "三种输入路径会改变可获得的视听证据。Gemini 栏用 Carbon 的规格。卡兹克的多模型协作用的是 Gemini 4 Neon，可参考他的分工方式。",
      "headers": [
        "方案",
        "适合先做",
        "要补的证据"
      ],
      "rows": [
        [
          "Gemini 4 Carbon",
          "短片联合读音画，或长片查发言",
          "短促切点要局部提采样"
        ],
        [
          "GPT-6.3 Astra",
          "用 video_read 复核争议区段",
          "记录实际读取范围"
        ],
        [
          "MOSS-VL-1.0 · 公有云",
          "独立给一个镜头做视觉问答",
          "另传转写或使用音频分析"
        ]
      ],
      "sources": [
        {
          "label": "Gemini 视频指南",
          "url": "https://aistudio.google.com/docs/video-understanding"
        },
        {
          "label": "Astra 视频读取",
          "url": "https://developers.openai.com/api/docs/guides/tools-video-understanding"
        },
        {
          "label": "MOSS-VL 接口",
          "url": "https://platform.moss.cn/docs/reference/responses"
        },
        {
          "label": "卡兹克原文",
          "url": "https://mp.weixin.qq.com/s/gwj0xLNHPfToQnQJN7IkMA"
        }
      ]
    }
  },
  {
    "id": "claude-opus-55",
    "name": "Claude Opus 5.5",
    "group": "agent",
    "brightness": 0.94,
    "description": "把零散审片意见整理成可执行修改清单，适合在生成前组织和验收。",
    "planets": [
      {
        "label": "反馈整理",
        "kind": "strength",
        "title": "先锁定要改的镜头",
        "body": "支持结构化输出。可以把「第三镜删一句旁白，封面保留」整理成按镜头编号的计划。",
        "source": {
          "label": "结构化输出",
          "url": "https://platform.claude.com/docs/en/build-with-claude/structured-outputs"
        }
      },
      {
        "label": "视频准备",
        "kind": "limit",
        "title": "先抽帧和转写",
        "body": "公开 Messages 接口的视觉输入为静态图像。分析视频可把抽帧时间码与对白转写交给模型处理。",
        "source": {
          "label": "视觉输入文档",
          "url": "https://platform.claude.com/docs/en/build-with-claude/vision"
        }
      },
      {
        "label": "独立验收",
        "kind": "workflow",
        "title": "再看成片有无误改",
        "body": "输出预览后检查主体、运动和切点。只改某一镜时，回看片头片尾等承诺保留的片段。",
        "source": {
          "label": "FrontierVideo 样例",
          "url": "https://arxiv.org/html/2611.39988v1"
        }
      }
    ],
    "comparison": {
      "title": "给定剧本后，把镜头做出来",
      "body": "FrontierVideo 表 2 比较完整系统，包含代理框架和制作工具。GPT 栏是 6.1 Sol，与当前星图的 6.3 Astra 版本不同。",
      "headers": [
        "完整系统",
        "给定剧本落地",
        "运动合成"
      ],
      "rows": [
        [
          "Claude Opus 5.5 + Claude Code",
          "75.3",
          "26.4"
        ],
        [
          "GPT-6.1 Sol + Codex",
          "71.7",
          "21.7"
        ],
        [
          "DeepSeek V4.1 Flash + Claude Code",
          "63.9",
          "13.3"
        ]
      ],
      "sources": [
        {
          "label": "FrontierVideo 论文",
          "url": "https://arxiv.org/html/2611.39988v1"
        }
      ]
    }
  },
  {
    "id": "moss-vl",
    "name": "MOSS-VL 1.0",
    "group": "agent",
    "brightness": 0.87,
    "description": "把画面里可观察的主体、事件和文字写成带证据的分镜笔记。",
    "planets": [
      {
        "label": "画面理解",
        "kind": "strength",
        "title": "定位人物、固定物和动作",
        "body": "适合视频理解、OCR 和图像问答。读建筑漫游片时，可以要求列出地标、经过顺序与前后遮挡。",
        "source": {
          "label": "MOSS-VL 模型介绍",
          "url": "https://www.moss.cn/models/moss-vl"
        }
      },
      {
        "label": "输入限制",
        "kind": "limit",
        "title": "图像、视频和声音分开处理",
        "body": "公开 Responses 入口要求分请求发送图片或视频。标示的视频上限为 200 MB，音轨需要单独处理。",
        "source": {
          "label": "Responses 参考",
          "url": "https://platform.moss.cn/docs/reference/responses"
        }
      },
      {
        "label": "运镜复核",
        "kind": "workflow",
        "title": "咖啡杯变小之后再判断",
        "body": "先记杯子在画面中变小，再比较前景和背景的相对位移，判断是相机真实后退还是画面缩放。",
        "source": {
          "label": "CameraBench 论文",
          "url": "https://arxiv.org/abs/2504.15376"
        }
      }
    ],
    "comparison": {
      "title": "理解素材和调工具如何分工",
      "body": "MOSS-VL 和 Nex 可以参与同一条方案，公开接口形态各有要求。此表讨论可设计的工作流。",
      "headers": [
        "候选",
        "输入与动作",
        "交给应用的职责"
      ],
      "rows": [
        [
          "MOSS-VL 1.0",
          "视觉问答，视频支持 file_id 或 URL",
          "拆镜头，补声音证据"
        ],
        [
          "Nex N2.6 · Chat Completions",
          "处理公开可访问视频 URL，支持客户端函数调用",
          "检查目标镜头、工具范围与确认状态"
        ],
        [
          "Gemini 4 Carbon",
          "音视频联合读取，函数调用",
          "结合时间码核对抽帧与权限"
        ]
      ],
      "sources": [
        {
          "label": "MOSS-VL 文档",
          "url": "https://platform.moss.cn/docs/reference/responses"
        },
        {
          "label": "Nex 文档",
          "url": "https://platform.moss.cn/docs/models/nex-n2.6/"
        },
        {
          "label": "Carbon 模型文档",
          "url": "https://aistudio.google.com/docs/models/gemini-4-carbon"
        }
      ]
    }
  },
  {
    "id": "moss-live",
    "name": "MOSS-Live 1.1",
    "group": "audio",
    "brightness": 0.98,
    "description": "实时接收讲话并流式输出原文、译文和译音。",
    "planets": [
      {
        "label": "流式同传",
        "kind": "strength",
        "title": "边讲话边看到译文",
        "body": "官方同传接口支持单向及指定语言双向互译，可流式返回原文、译文和译音，包含中文、英语、葡语和意大利语。",
        "source": {
          "label": "同传接口",
          "url": "https://platform.moss.cn/docs/reference/moss-live/"
        }
      },
      {
        "label": "多人音轨",
        "kind": "limit",
        "title": "多人场景先分说话人",
        "body": "同传 API 每条连接接收一个说话人。会议里要提前规划分轨输入和译音路由。本轮公开资料未核到具名终端上线该接口。",
        "source": {
          "label": "官方产品及案例",
          "url": "https://www.moss.cn/models/moss-live"
        }
      },
      {
        "label": "实时审片",
        "kind": "workflow",
        "title": "口述修改后先复述范围",
        "body": "创作者说把第三镜的英文缩短，界面确认镜头和范围后生成候选。中途改成第四镜时，把晚到的结果归入历史候选。",
        "source": {
          "label": "实时交互架构",
          "url": "https://www.moss.cn/models/moss-live"
        }
      }
    ],
    "comparison": {
      "title": "跨语种交流与视频翻配",
      "body": "从现场和后期两种使用时机判断。现场要让两边听得懂，后期要做可修改的成片音轨。",
      "headers": [
        "工具",
        "输入",
        "交付及限制"
      ],
      "rows": [
        [
          "MOSS-Live 1.1",
          "实时麦克风音频",
          "流式原文、译文及译音，多人每人一条连接"
        ],
        [
          "Seed Audio 1.5 · 视频译配",
          "录好的中文或英文源视频",
          "替换目标语声轨，保留原画面"
        ],
        [
          "Eleven Dubbing v2 Alpha",
          "录好的多语素材",
          "识别说话人、保留背景，API 逐句重做需核对账户权限"
        ]
      ],
      "sources": [
        {
          "label": "MOSS 同传文档",
          "url": "https://platform.moss.cn/docs/reference/moss-live/"
        },
        {
          "label": "Seed Audio 接口",
          "url": "https://docs.volcengine.com/docs/ark/seed-audio-1-5?lang=zh"
        },
        {
          "label": "Eleven Dubbing 文档",
          "url": "https://elevenlabs.io/docs/overview/capabilities/dubbing"
        }
      ]
    }
  },
  {
    "id": "seed-audio-15",
    "name": "Seed Audio 1.5",
    "group": "audio",
    "brightness": 0.96,
    "description": "给已有视频换语言、配声音，或从混音中分离可继续编辑的轨道。",
    "planets": [
      {
        "label": "事后译配",
        "kind": "strength",
        "title": "用审过的字幕配新声音",
        "body": "可以按目标语言字幕做翻配，并保留画面。还可按镜头生成声音，或从已有混音中分轨。",
        "source": {
          "label": "火山方舟能力与参数",
          "url": "https://docs.volcengine.com/docs/ark/seed-audio-1-5?lang=zh"
        }
      },
      {
        "label": "口型残留",
        "kind": "limit",
        "title": "声音贴了，嘴形还要看",
        "body": "卡兹克团队的样片里，英语译音保留了语气和节奏，嘴形需要另外处理。复杂分轨的样片也出现鸟鸣漏到动作音效轨的情况。",
        "source": {
          "label": "卡兹克团队体验",
          "url": "https://ainrk.com/article/article-31806"
        }
      },
      {
        "label": "葡语采访",
        "kind": "workflow",
        "title": "先审译再逐句配音",
        "body": "公开方舟规格列出中、英源语和巴葡目标语。原始采访若为巴葡，可先转写、审译，再按句生成旁白并标注重叠发言。",
        "source": {
          "label": "方舟视频翻配规格",
          "url": "https://docs.volcengine.com/docs/ark/seed-audio-1-5?lang=zh"
        }
      }
    ],
    "comparison": {
      "title": "同一段采访怎么降低返工",
      "body": "第三方 Familiar Labs 测量含商业利益。说话人相似度和说话时间重合率采用不同样本子集，两列分别反映声纹与节奏。",
      "headers": [
        "对照版本",
        "说话时间交并比 · 51 段",
        "WavLM 声纹相似度 · 41 段"
      ],
      "rows": [
        [
          "Seed Audio 1.5",
          "0.8639",
          "0.8270"
        ],
        [
          "Eleven Dubbing v2",
          "0.8451",
          "0.8518"
        ]
      ],
      "sources": [
        {
          "label": "Familiar Labs 对照",
          "url": "https://www.thefamiliarlab.com/guides/seedaudio-dubbing-review"
        }
      ]
    }
  },
  {
    "id": "moss-transcribe",
    "name": "MOSS Transcribe",
    "group": "audio",
    "brightness": 0.87,
    "description": "把采访和会议录音整理成带说话人及时间的字幕草稿。",
    "planets": [
      {
        "label": "说话人分离",
        "kind": "strength",
        "title": "知道谁在什么时候说话",
        "body": "Pro 返回内容、时间区间和说话人编号。MS-Bench 可评分样本中的说话人分离错误率为 10.96%。",
        "source": {
          "label": "MS-Bench",
          "url": "https://github.com/ASLP-lab/MS-Bench"
        }
      },
      {
        "label": "评分覆盖",
        "kind": "limit",
        "title": "被排除的片段也要看",
        "body": "公开对照的 Pro 版本只有 82.2% 的音频时长可评分，部分因格式异常或 API 拒绝等被排除。比较错误率时也比较覆盖。",
        "source": {
          "label": "排除项说明",
          "url": "https://github.com/ASLP-lab/MS-Bench/blob/main/docs/unit-accounting.md"
        }
      },
      {
        "label": "字幕断行",
        "kind": "workflow",
        "title": "先保存完整活动名",
        "body": "先校订人名、展名及其译法，再按语速和画幅断行。说话人编号交给编辑者与实际身份核对。",
        "source": {
          "label": "模型与覆盖语种",
          "url": "https://huggingface.co/OpenMOSS-Team/MOSS-Transcribe-Diarize"
        }
      }
    ],
    "comparison": {
      "title": "多人录音怎么读转写指标",
      "body": "MS-Bench 覆盖中英等语言，含重叠发言。错误率统计于各系统可评分子集，各子集覆盖不同。",
      "headers": [
        "系统",
        "说话人分离错误率",
        "可评分音频时长"
      ],
      "rows": [
        [
          "MOSS Pro",
          "10.96%",
          "82.2%"
        ],
        [
          "MOSS 0.9B",
          "12.74%",
          "100%"
        ],
        [
          "豆包 ASR 2.0",
          "39.52%",
          "96.1%"
        ]
      ],
      "sources": [
        {
          "label": "MS-Bench 公开评测",
          "url": "https://github.com/ASLP-lab/MS-Bench"
        }
      ]
    }
  }
];
