// DeepSeek responses for the reviewed public-data scenarios.
export const SAVED_REPORTS = [
  {
    "caseId": "lab",
    "conditions": {
      "time": "room",
      "mentor": "guided",
      "goal": "explore"
    },
    "report": {
      "title": "先试做再决定是否进组",
      "summary": "你每周有固定空档、有人带且有入门任务，目标是探索兴趣，适合先短时跟做再决定。正式入组年级和带教安排需向目标课题组核实。",
      "claims": [
        {
          "text": "想探索科研且有人带时，可先向任课老师了解研究日常，从检索和阅读文献入手，再判断是否适合。",
          "sourceIds": [
            "lab-wang"
          ]
        },
        {
          "text": "有固定空档且任务明确时，可先跟做一个小任务并约定反馈节点，把长期投入留到体验之后再承诺。",
          "sourceIds": [
            "lab-wang",
            "lab-ustc"
          ]
        },
        {
          "text": "有学生观察到部分理工科同学大一起在导师指导下参与课题，但机会因学校和院系而异，需自行确认。",
          "sourceIds": [
            "lab-sz"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课业尚未稳住或空档不稳定，可先用一到两学期适应并打好核心技能，再考虑进组。",
        "sourceIds": [
          "lab-cuhk",
          "lab-coursework"
        ]
      },
      "nextSteps": [
        "约一次组会，问清入门任务、带教人和时间要求",
        "向目标课题组确认正式入组的年级限制",
        "先试行数周，再按反馈决定是否长期投入"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "room",
      "mentor": "guided",
      "goal": "result"
    },
    "report": {
      "title": "大一进组：先定里程碑再投入",
      "summary": "每周有固定空档、有人带且有入门任务时，可小步试行；但想尽快出成果，需先确认课题节奏与贡献，不能把进组等同于成果。",
      "claims": [
        {
          "text": "有固定空档且有人带、有入门任务时，可先做文献检索与阅读等入门工作，再评估是否加码。",
          "sourceIds": [
            "lab-wang",
            "lab-ustc"
          ]
        },
        {
          "text": "部分理工科学生大一起在导师指导下参与课题，但这是个别学校观察，需核实本院系机会。",
          "sourceIds": [
            "lab-sz"
          ]
        },
        {
          "text": "若目标是成果，应先问清任务、可投入时间和带教责任，再约定首个可检查任务。",
          "sourceIds": [
            "lab-ustc",
            "lab-wang"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课业未稳或时间分配不清，先适应一到两学期、打好核心技能，再进组更稳妥。",
        "sourceIds": [
          "lab-cuhk",
          "lab-coursework"
        ]
      },
      "nextSteps": [
        "向任课老师或辅导员了解本院系进组要求与时间",
        "与带教者约定首个可检查任务及继续投入的条件"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "room",
      "mentor": "unclear",
      "goal": "explore"
    },
    "report": {
      "title": "先问清入门任务，再决定",
      "summary": "你每周有固定空档、想试试科研兴趣，但带教和任务不清楚。证据支持先接触课题组并问清入门安排；是否正式加入、投入多久，应结合课业适应和院系要求再定。",
      "claims": [
        {
          "text": "适用探索兴趣：可先向任课老师等了解研究日常，从检索和阅读文献入手，不必急于正式入组。",
          "sourceIds": [
            "lab-wang"
          ]
        },
        {
          "text": "若所在院系有低年级参与机会，大一在导师指导下接触课题可行；但这是个别学校观察，需核实本院系安排。",
          "sourceIds": [
            "lab-sz"
          ]
        },
        {
          "text": "带教不明时，面谈应问清按课程基础、兴趣和时间分配的任务，以及由谁带教；有实验室建议大二上再正式加入。",
          "sourceIds": [
            "lab-ustc"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课业尚未稳住或时间分配不清，可先用一到两学期适应并打好核心技能，再决定是否进组。",
        "sourceIds": [
          "lab-cuhk",
          "lab-coursework"
        ]
      },
      "nextSteps": [
        "约谈一位任课老师，问课题组是否接收大一学生。",
        "向目标实验室确认第一个月任务、答疑人和复盘频率。",
        "先试读文献或旁听组会，再评估是否正式加入。"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "room",
      "mentor": "unclear",
      "goal": "result"
    },
    "report": {
      "title": "先问清入门任务，再决定",
      "summary": "你每周有固定空档，但带教和任务不明，且希望尽快出成果。证据支持先接触课题组、问清第一个月做什么，同时用一到两个学期稳住课业；是否大一正式进组，各实验室差别很大，需核实。",
      "claims": [
        {
          "text": "有固定空档时，可先向任课老师了解研究日常，从检索和读文献入手试探兴趣，不必立即承诺长期入组。",
          "sourceIds": [
            "lab-wang"
          ]
        },
        {
          "text": "带教和任务不清时，面谈应问第一个月做什么、谁负责答疑、多久复盘；有实验室按基础、兴趣和时间定任务并由研究生带教。",
          "sourceIds": [
            "lab-ustc"
          ]
        },
        {
          "text": "若目标是尽快出成果，需注意有作者强调课程成绩和排名，建议先学好专业课再为成果做长期准备。",
          "sourceIds": [
            "lab-coursework"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课业尚未稳住，有教师建议先用一到两个学期适应大学、打好核心技能，再确认时间分配；这不等于否定进组，而是调整时机。",
        "sourceIds": [
          "lab-cuhk"
        ]
      },
      "nextSteps": [
        "约一位任课老师或目标实验室老师，问清入门任务与带教安排。",
        "核实本院系对大一进组的时间要求和课程门槛。",
        "用一学期试行旁听组会或读文献，再评估是否正式加入。"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "busy",
      "mentor": "guided",
      "goal": "explore"
    },
    "report": {
      "title": "课程吃紧时先旁听再定进组",
      "summary": "你课程已吃紧，但想先试试科研兴趣，且组内有入门任务和带教。证据更支持先了解研究日常、旁听组会，把固定进组留到课表调整后再定；固定投入时长和本院系入组要求仍需核实。",
      "claims": [
        {
          "text": "课程吃紧时，可先向老师了解研究内容，从检索和读文献入手，不必马上固定进组。",
          "sourceIds": [
            "lab-wang"
          ]
        },
        {
          "text": "有带教和入门任务时，先问清任务、可投入时间与谁负责带教，再判断能否持续。",
          "sourceIds": [
            "lab-ustc"
          ]
        },
        {
          "text": "若只想试试是否喜欢科研，旁听组会或做入门任务可先验证兴趣，再谈长期承诺。",
          "sourceIds": [
            "lab-wang",
            "lab-sz"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课业尚未稳住，有教师建议先适应一到两学期、打好核心技能，再确认时间分配。",
        "sourceIds": [
          "lab-cuhk",
          "lab-coursework"
        ]
      },
      "nextSteps": [
        "约一次组会旁听，观察研究日常。",
        "向带教者问清平时和赶进度时的投入。",
        "核对本院系对大一进组的要求。"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "busy",
      "mentor": "guided",
      "goal": "result"
    },
    "report": {
      "title": "课程吃紧时先旁听再定进组",
      "summary": "你课程已吃紧、希望尽快出成果，但证据更支持先适应课业、确认投入与带教，再决定是否固定进组；旁听可低风险了解日常。",
      "claims": [
        {
          "text": "课程吃紧时，有教师建议先用一到两学期适应大学、打好核心技能，再确认能否分配好课程与科研时间。",
          "sourceIds": [
            "lab-cuhk"
          ]
        },
        {
          "text": "若有人带且有入门任务，可先问清任务、可投入时间和带教安排；有实验室按课程基础与时间定任务，由研究生带教。",
          "sourceIds": [
            "lab-ustc",
            "lab-wang"
          ]
        },
        {
          "text": "想尽快出成果时，有本科亲历者强调课程成绩和排名仍重要，建议先学好专业课再做长期准备。",
          "sourceIds": [
            "lab-coursework"
          ]
        }
      ],
      "counterpoint": {
        "text": "若你所在院系确有低年级参与空间，且课业经调整后能稳定投入，提前进组也可能可行；这需核实本院系机会与要求。",
        "sourceIds": [
          "lab-sz",
          "lab-ustc"
        ]
      },
      "nextSteps": [
        "约一次组会旁听，观察日常投入与带教方式",
        "向老师或学长问清入门任务和每周时间要求",
        "按本院系规定核对低年级进组与成果周期"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "busy",
      "mentor": "unclear",
      "goal": "explore"
    },
    "report": {
      "title": "课程吃紧时先旁听再定进组",
      "summary": "你课程已吃紧、带教任务不明，只想先试试是否喜欢科研。证据更支持先适应课业、用旁听和文献阅读探索兴趣，把固定进组留到课表调整后再定。",
      "claims": [
        {
          "text": "课程吃紧时，有教师建议先用一到两个学期适应大学、打好核心技能，再确认能否分配好课程与科研时间。",
          "sourceIds": [
            "lab-cuhk"
          ]
        },
        {
          "text": "带教和任务不清楚时，可先问清按课程基础、兴趣、可投入时间和项目定任务，以及由谁带教。",
          "sourceIds": [
            "lab-ustc"
          ]
        },
        {
          "text": "只想试试兴趣，可先向任课老师了解研究内容，从检索和阅读文献入手，不必立刻固定进组。",
          "sourceIds": [
            "lab-wang"
          ]
        }
      ],
      "counterpoint": {
        "text": "若你所在院系确有低年级在导师指导下参与课题的空间，提前接触也可行，但需先核实本院系机会。",
        "sourceIds": [
          "lab-sz"
        ]
      },
      "nextSteps": [
        "约一次组会旁听，观察日常投入",
        "向老师问清带教方式与每周任务量",
        "先读一篇组内文献，判断兴趣"
      ]
    }
  },
  {
    "caseId": "lab",
    "conditions": {
      "time": "busy",
      "mentor": "unclear",
      "goal": "result"
    },
    "report": {
      "title": "课程吃紧时先旁听再定",
      "summary": "你课程已吃紧、带教任务不清、又希望尽快出成果。证据更支持先适应课业、弄清研究日常，再决定是否固定进组；旁听可作为低承诺的试探，但能否持续投入仍需核实。",
      "claims": [
        {
          "text": "课程吃紧时，有教师建议先用一到两学期适应大学、打好核心技能，再确认能否在课程与科研间分配时间。",
          "sourceIds": [
            "lab-cuhk"
          ]
        },
        {
          "text": "带教和任务不清时，可先向老师了解研究内容，从检索和阅读文献入手，而非立即固定进组。",
          "sourceIds": [
            "lab-wang"
          ]
        },
        {
          "text": "希望尽快出成果时，有本科亲历者提醒申请仍看课程成绩和排名，主张先学好专业课再做长期准备。",
          "sourceIds": [
            "lab-coursework"
          ]
        },
        {
          "text": "若想试探，可先旁听组会；有实验室按课程基础、兴趣和可投入时间定任务，并由研究生带教。",
          "sourceIds": [
            "lab-ustc"
          ]
        }
      ],
      "counterpoint": {
        "text": "若你所在院系确有低年级进组机会且课业可调，提前接触科研也可行；但这只是个别学校观察，需核实本院系安排。",
        "sourceIds": [
          "lab-sz"
        ]
      },
      "nextSteps": [
        "约一次组会旁听，观察研究日常与带教方式",
        "面谈时问清平时和赶进度时的投入要求",
        "核对本院系低年级进组与成果产出的实际规定"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "has-computer",
      "workload": "annotate",
      "habit": "frequent"
    },
    "report": {
      "title": "有电脑且常手写，可考虑平板",
      "summary": "你已有电脑，且每周多次手写批注课件，平板更适合作为辅助笔记设备；但它是否必要仍取决于实际使用频率和课程软件要求。",
      "claims": [
        {
          "text": "已有电脑且经常手写、整理材料时，平板加手写笔可作辅助笔记工具，提升整理归档便利。",
          "sourceIds": [
            "tablet-notes"
          ]
        },
        {
          "text": "若你每周多次批注课件、手写公式或查资料，平板更可能成为常用第二设备，而非闲置。",
          "sourceIds": [
            "tablet-test"
          ]
        },
        {
          "text": "平板可辅助读课件，但涉及桌面软件作业时仍以电脑为主，购买前应核对课程要求。",
          "sourceIds": [
            "tablet-desktop"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课程要求特定桌面软件，或你实际手写频率低于预期，平板可能非必需，电脑仍应优先。",
        "sourceIds": [
          "tablet-desktop",
          "tablet-test"
        ]
      },
      "nextSteps": [
        "记录两周课堂手写与批注频率，核实是否持续高频。",
        "查本专业课程大纲，确认是否有平板无法完成的软件作业。"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "has-computer",
      "workload": "annotate",
      "habit": "untested"
    },
    "report": {
      "title": "有电脑时平板先试用再决定",
      "summary": "你已有电脑可完成作业，这学期以手写、看课件和批注为主，但手写批注尚未形成工作流。证据更支持把平板当作辅助设备，先验证使用频率，再决定是否购买。",
      "claims": [
        {
          "text": "已有电脑时，平板更适合作为辅助读课件和批注的第二设备，而非替代电脑；购买前应核对课程软件要求。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "若你经常手写并需要整理归档材料，平板加手写笔可能让笔记整理更方便；这来自使用心得，不是普遍结论。",
          "sourceIds": [
            "tablet-notes"
          ]
        },
        {
          "text": "手写批注尚未形成工作流时，先记录两周真实课堂需求；只有批注课件、手写公式等需求反复出现，平板才更可能常用。",
          "sourceIds": [
            "tablet-test"
          ]
        }
      ],
      "counterpoint": {
        "text": "若两周记录显示你很少手写批注，或课程依赖桌面软件，平板可能闲置或无法满足作业要求，此时不必购买。",
        "sourceIds": [
          "tablet-desktop",
          "tablet-test"
        ]
      },
      "nextSteps": [
        "记录两周课堂中手写批注和看课件的实际次数",
        "核对本专业课程是否要求桌面软件",
        "试用平板手写批注一次并评估整理效率"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "has-computer",
      "workload": "desktop-work",
      "habit": "frequent"
    },
    "report": {
      "title": "有电脑且常手写时的平板建议",
      "summary": "你已有电脑、主要写报告或跑桌面软件，且每周多次手写批注。证据支持把平板当辅助笔记工具，而非替代电脑；是否值得买取决于手写需求是否持续。",
      "claims": [
        {
          "text": "已有电脑且常手写批注时，平板加手写笔可作笔记整理辅助，适合需归档材料的学生。",
          "sourceIds": [
            "tablet-notes"
          ]
        },
        {
          "text": "主要写报告或运行桌面软件时，平板可辅助读课件，但替代电脑前须核对课程软件要求。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "手写习惯明确者，可先记录两周真实课堂需求，反复出现批注或查资料再考虑购买。",
          "sourceIds": [
            "tablet-test"
          ]
        }
      ],
      "counterpoint": {
        "text": "若手写批注需求只是偶尔出现，或课程软件必须用电脑，平板可能非必要，优先用现有电脑。",
        "sourceIds": [
          "tablet-desktop",
          "tablet-test"
        ]
      },
      "nextSteps": [
        "记录两周课堂手写批注和查资料次数",
        "核对本专业课程是否要求特定桌面软件"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "has-computer",
      "workload": "desktop-work",
      "habit": "untested"
    },
    "report": {
      "title": "有电脑且桌面作业优先，先别买",
      "summary": "你已有电脑、常写报告或运行桌面软件，且手写批注尚未形成习惯；证据更支持把平板当辅助工具，而非必需品。先验证手写需求是否反复出现。",
      "claims": [
        {
          "text": "已有电脑且主要做桌面作业时，平板更适合辅助读课件，替代电脑前需核对课程软件要求。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "手写批注尚未形成工作流时，可先记录两周真实课堂需求，看批注、公式或查资料是否反复出现。",
          "sourceIds": [
            "tablet-test"
          ]
        },
        {
          "text": "若你经常手写并需整理归档，平板加手写笔可能让笔记整理更方便，但这是使用心得，不是普遍结论。",
          "sourceIds": [
            "tablet-notes"
          ]
        }
      ],
      "counterpoint": {
        "text": "若两周记录显示你频繁需要批注课件或手写公式，平板作为第二设备的价值会上升；否则优先用现有电脑。",
        "sourceIds": [
          "tablet-test",
          "tablet-notes"
        ]
      },
      "nextSteps": [
        "记录两周课堂中需手写批注或查资料的次数",
        "核对本专业课程是否要求平板专用软件"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "no-computer",
      "workload": "annotate",
      "habit": "frequent"
    },
    "report": {
      "title": "无电脑时平板先别当主力",
      "summary": "你暂时没有电脑，但每周多次手写批注、看课件，平板适合做笔记辅助；不过课程若需桌面软件，仍应先确认电脑要求，再决定是否买平板。",
      "claims": [
        {
          "text": "你已明确每周多次手写批注，平板加手写笔适合常写笔记、整理归档的场景。",
          "sourceIds": [
            "tablet-notes"
          ]
        },
        {
          "text": "你暂时没有电脑，而平板替代电脑前要核对课程软件要求；办公、考试类桌面软件可能仍需电脑。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "你手写习惯明确，可先记录两周课堂需求，验证批注、公式和查资料是否反复出现。",
          "sourceIds": [
            "tablet-test"
          ]
        }
      ],
      "counterpoint": {
        "text": "若本专业课程要求安装桌面软件或参加机考，平板可能不够用，应优先解决电脑。",
        "sourceIds": [
          "tablet-desktop"
        ]
      },
      "nextSteps": [
        "查本学期课程大纲的软件与考试要求",
        "记录两周手写批注和查资料的频次",
        "向学长确认专业是否必须用电脑"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "no-computer",
      "workload": "annotate",
      "habit": "untested"
    },
    "report": {
      "title": "无电脑时先别急买平板",
      "summary": "你暂时没有电脑，这学期以手写、看课件和批注为主，且手写批注尚未形成工作流。证据提示平板适合辅助读课件和整理笔记，但替代电脑前需核对课程软件要求；是否常用还需用实际频率验证。",
      "claims": [
        {
          "text": "你暂时没有电脑时，平板可辅助读课件，但替代电脑前要核对本专业课程是否要求桌面软件。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "你常手写、看课件并批注时，平板加手写笔可能方便整理归档，但该结论来自个人使用心得，非普遍事实。",
          "sourceIds": [
            "tablet-notes"
          ]
        },
        {
          "text": "你尚未形成手写批注工作流，可先记录两周真实课堂需求，看批注、手写公式或查资料是否反复出现。",
          "sourceIds": [
            "tablet-test"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课程明确要求桌面软件或考试环境依赖电脑，应优先解决电脑，平板只能作辅助。",
        "sourceIds": [
          "tablet-desktop"
        ]
      },
      "nextSteps": [
        "查本学期课程大纲的软件与设备要求",
        "记录两周课堂手写批注的实际频率",
        "向学长确认专业常用软件是否需电脑"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "no-computer",
      "workload": "desktop-work",
      "habit": "frequent"
    },
    "report": {
      "title": "无电脑且需桌面软件时先配电脑",
      "summary": "你暂时没有电脑，这学期又常写报告或运行桌面软件，同时已有每周多次手写批注的习惯。证据更支持先确认课程对桌面软件的要求，再决定平板是否作为辅助设备。",
      "claims": [
        {
          "text": "适用无电脑且常做桌面软件作业的情况：平板可辅助读课件，但替代电脑前须核对课程软件要求。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "适用已常手写批注的情况：平板加手写笔适合笔记整理归档，但该结论来自个人使用心得。",
          "sourceIds": [
            "tablet-notes"
          ]
        }
      ],
      "counterpoint": {
        "text": "若课程明确不要求桌面软件，且你主要需要批注课件和整理资料，平板的辅助价值可能上升；仍需先核实课程要求。",
        "sourceIds": [
          "tablet-desktop",
          "tablet-notes"
        ]
      },
      "nextSteps": [
        "查本学期课程大纲的软件与设备要求",
        "列出必须用电脑完成的任务清单",
        "向任课教师或学长确认推荐设备"
      ]
    }
  },
  {
    "caseId": "tablet",
    "conditions": {
      "computer": "no-computer",
      "workload": "desktop-work",
      "habit": "untested"
    },
    "report": {
      "title": "无电脑且需桌面软件时先不买平板",
      "summary": "你暂时没有电脑，这学期又主要写报告或运行桌面软件，平板难以替代电脑；手写批注习惯尚未形成，也缺少购买平板的直接理由。",
      "claims": [
        {
          "text": "没有电脑且课程需要桌面软件时，应优先核对专业和课程要求，平板只能辅助读课件，不能直接当作电脑替代。",
          "sourceIds": [
            "tablet-desktop"
          ]
        },
        {
          "text": "手写批注尚未形成工作流时，平板是否常用还不确定；可先记录两周真实课堂需求，再判断是否需要。",
          "sourceIds": [
            "tablet-test"
          ]
        }
      ],
      "counterpoint": {
        "text": "若你经常手写笔记、需要整理归档材料，平板加手写笔可能更方便；但这篇只是个人使用体验，不能当作普遍结论。",
        "sourceIds": [
          "tablet-notes"
        ]
      },
      "nextSteps": [
        "查本专业课程对桌面软件和电脑的具体要求",
        "记录两周课堂中手写批注和查资料的实际频率"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "limited-onsite",
      "route": "tested-route",
      "timing": "steady-finish"
    },
    "report": {
      "title": "保留广州宿舍，先试一周按需往返",
      "summary": "你每周到岗一两天、已按到岗时段走过路线、多数能准时走，这组条件与“先试一周按需往返”较匹配；但证据只覆盖南沙到深圳机场等个别地点，广深全程耗时仍须实测。",
      "claims": [
        {
          "text": "每周只到岗一两天且多数能准时走时，跨城往返的负担可能可控；广珠例子可作比较，但广深路线仍须另测。",
          "sourceIds": [
            "bay-schedule"
          ]
        },
        {
          "text": "若宿舍和工位恰在南沙与深圳机场这类接驳方便的两端，跨城通勤可能顺路；换到其他校区或片区就要重新实测。",
          "sourceIds": [
            "bay-nansha"
          ]
        },
        {
          "text": "已按到岗时段走过路线且觉得可接受，可作为试行依据；但单次体验不等于每天重复后的长期感受。",
          "sourceIds": [
            "bay-nansha",
            "bay-schedule"
          ]
        }
      ],
      "counterpoint": {
        "text": "若到岗变成每周多日、结束时间不稳定，或两端接驳变差，每天全程往返可能耗时过多，届时工作日住深圳更值得考虑。",
        "sourceIds": [
          "bay-stay",
          "bay-schedule"
        ]
      },
      "nextSteps": [
        "按编辑建议试一周，记录每次回宿舍时间和次日课表。",
        "若考虑住深圳，先向同事打听短住房源并实地看房。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "limited-onsite",
      "route": "tested-route",
      "timing": "variable-finish"
    },
    "report": {
      "title": "广深通勤先定返程边界",
      "summary": "每周只到岗一两天、路线已按时段走过，跨城通勤有试行基础；但结束时间常临时调整，返程末段接驳和离岗约定是主要未知条件。",
      "claims": [
        {
          "text": "每周到岗一两天且路线已实测可接受时，可先短时试行跨城通勤，不必立即决定长期住深圳。",
          "sourceIds": [
            "bay-nansha",
            "bay-schedule"
          ]
        },
        {
          "text": "结束时间常临时调整时，应把较晚下班后的完整返程和末段接驳作为试行前提，而非只按顺利时段判断。",
          "sourceIds": [
            "bay-stay",
            "bay-schedule"
          ]
        },
        {
          "text": "若试行后每天全程耗时过多，工作日住深圳、周末回广州是可比较的替代方案，但需核实短住房源。",
          "sourceIds": [
            "bay-stay",
            "bay-intern-room"
          ]
        }
      ],
      "counterpoint": {
        "text": "南沙到深圳机场的便利例子只对应特定两端位置；宿舍或工位在其他片区时，不能据此推断通勤可行。",
        "sourceIds": [
          "bay-nansha"
        ]
      },
      "nextSteps": [
        "按较晚下班时间实测一次完整返程，含到站后接驳。",
        "向带教确认能否提前约定离岗时间。",
        "向同事打听短期住宿和公司接驳选项。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "limited-onsite",
      "route": "route-unknown",
      "timing": "steady-finish"
    },
    "report": {
      "title": "广深通勤先实测再决定",
      "summary": "每周到岗一两天且多数能准时走，跨城通勤有讨论空间；但只查车程未试接驳，editorialRoute建议先按真实到岗时段试走。是否每天通勤取决于实测总耗时和短住成本。",
      "claims": [
        {
          "text": "每周仅一两天到岗且能准时离岗时，跨城通勤值得先试行；有答主以广珠为例，把到岗天数和准时下班列为关键条件。",
          "sourceIds": [
            "bay-schedule"
          ]
        },
        {
          "text": "只查车程不足以判断，进站前换乘和到站后接驳都要计入；有答主按假设路线估算后认为每天往返耗时过多。",
          "sourceIds": [
            "bay-stay"
          ]
        },
        {
          "text": "两端具体位置会明显改变通勤感受；南沙到深圳机场被认为方便，但换校区或工位需重新实测。",
          "sourceIds": [
            "bay-nansha"
          ]
        }
      ],
      "counterpoint": {
        "text": "若实测总耗时过长或离岗常不准时，工作日住深圳、周末回广州可能更省路；该结论来自假设路线估算，需按自己班次核实。",
        "sourceIds": [
          "bay-stay",
          "bay-schedule"
        ]
      },
      "nextSteps": [
        "按真实到岗时段试走一次，记录接驳、候车、乘车耗时。",
        "用当天班次核对进站和末班时间，勿以周末结果代替。",
        "向团队同事打听短期住宿和公司接驳选项。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "limited-onsite",
      "route": "route-unknown",
      "timing": "variable-finish"
    },
    "report": {
      "title": "广深通勤先试一次再定",
      "summary": "每周到岗一两天时，跨城通勤有讨论空间，但宿舍到工位的接驳尚未实测，且离岗时间常临时调整；建议先核实完整往返耗时与可约定的离岗时间，再决定是否每天通勤。",
      "claims": [
        {
          "text": "每周仅到岗一两天时，可参考广珠案例：到岗天数少、准时下班的人更能承受跨城通勤；但广深路线须另测。",
          "sourceIds": [
            "bay-schedule"
          ]
        },
        {
          "text": "南沙到深圳机场被答主认为接驳合适，说明两端具体位置会改变通勤感受；你的宿舍与工位不同，不能直接套用。",
          "sourceIds": [
            "bay-nansha"
          ]
        },
        {
          "text": "有答主把换乘与到站接驳计入后，认为每天全程往返耗时过多，倾向工作日住深圳；这对应未试接驳、结束时间不定的情形。",
          "sourceIds": [
            "bay-stay"
          ]
        }
      ],
      "counterpoint": {
        "text": "若实测完整往返可接受，且能提前约定离岗时间，到岗日往返仍可考虑。若到岗频率增加或晚间接驳不稳，可比较短住。",
        "sourceIds": [
          "bay-stay",
          "bay-intern-room"
        ]
      },
      "nextSteps": [
        "按较晚下班时间实测一次宿舍到工位的完整往返，含末段接驳。",
        "向带教确认能否提前约定离岗时间，并记录临时调整频率。",
        "向团队同事打听短期住宿与公司接驳选项，作为备选。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "weekday-onsite",
      "route": "tested-route",
      "timing": "steady-finish"
    },
    "report": {
      "title": "跨城通勤前先算总耗时",
      "summary": "你工作日基本到岗、路线已实测可接受、多数能准时走，但证据只支持先量化一周总耗时，再与深圳短住对照；广深具体耗时和短住费用仍待核实。",
      "claims": [
        {
          "text": "你已按到岗时段实测路线且可接受，说明通勤感受有依据；但该证据只对应南沙到深圳机场，换校区或工位需重测。",
          "sourceIds": [
            "bay-nansha"
          ]
        },
        {
          "text": "工作日基本到岗时，有答主按假设路线估算每天全程耗时过多，倾向工作日住深圳；这是估算，非你的实测。",
          "sourceIds": [
            "bay-stay"
          ]
        },
        {
          "text": "多数能准时走可降低晚间通勤风险，但广珠案例不能直接套用到广深，仍需按你的班次核实。",
          "sourceIds": [
            "bay-schedule"
          ]
        }
      ],
      "counterpoint": {
        "text": "若一周到岗天数少或能准时离岗，每天通勤的负担可能下降；但短住房源、费用和接驳需另行打听核实。",
        "sourceIds": [
          "bay-schedule",
          "bay-intern-room"
        ]
      },
      "nextSteps": [
        "列出每周到岗天数与实测往返总耗时。",
        "询问深圳短住点费用及到工位时间。",
        "把需回广州上课的天数计入短住方案。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "weekday-onsite",
      "route": "tested-route",
      "timing": "variable-finish"
    },
    "report": {
      "title": "工作日通勤还是短住",
      "summary": "你工作日基本到岗、路线已实测可接受，但结束时间常临时调整；证据更支持把工作日短住深圳与每日通勤并列比较，而非直接认定每天往返。",
      "claims": [
        {
          "text": "工作日基本到岗且结束时间常变时，有答主按假设路线估算每日往返耗时过多，倾向工作日住深圳、周末回广州；该估算未针对你的两端位置。",
          "sourceIds": [
            "bay-stay"
          ]
        },
        {
          "text": "路线已按到岗时段实测可接受，说明每日通勤并非不可行；但该实测未覆盖临时晚结束后的返程。",
          "sourceIds": [
            "bay-nansha"
          ]
        },
        {
          "text": "有答主建议先看往返频率和离岗是否准时；你的到岗频率高、结束时间常变，正属需重点核实的条件。",
          "sourceIds": [
            "bay-schedule"
          ]
        },
        {
          "text": "找短期住处需向同事打听并实地看房，公司接驳也应计入；这是个人早年体验，现有房源与费用待核实。",
          "sourceIds": [
            "bay-intern-room"
          ]
        }
      ],
      "counterpoint": {
        "text": "若实际到岗天数少于预期，或临时调整后仍能较早离岗，每日通勤的负担会下降；广珠例子不能直接套用到广深。",
        "sourceIds": [
          "bay-schedule",
          "bay-nansha"
        ]
      },
      "nextSteps": [
        "请带教给出一周大致结束时段，记录晚于预期的天数。",
        "问同事公司附近可试住几天的选择及接驳。",
        "把需回广州上课或组会的往返计入一周安排。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "weekday-onsite",
      "route": "route-unknown",
      "timing": "steady-finish"
    },
    "report": {
      "title": "广深每日通勤先实测再定",
      "summary": "工作日基本到岗、多数能准时走，但只查过车程未试接驳。证据显示两端接驳和班次决定体验，建议先按真实到岗时段试走一次，再决定每天通勤还是工作日住深圳。",
      "claims": [
        {
          "text": "工作日基本到岗时，有答主把进站换乘和到站接驳计入，认为每天全程往返耗时过多，倾向工作日住深圳、周末回广州。",
          "sourceIds": [
            "bay-stay"
          ]
        },
        {
          "text": "南沙到深圳机场这组地点被认为两端接驳合适、跨城可行；换到其他校区或工位需重新实测。",
          "sourceIds": [
            "bay-nansha"
          ]
        },
        {
          "text": "多数能准时走可减少晚归风险，但广珠例子只说明到岗天数少、作息准时的情况，广深路线仍须另测。",
          "sourceIds": [
            "bay-schedule"
          ]
        },
        {
          "text": "若考虑工作日短住，有作者提醒短期房源需向同事打听并实地看房，公司接驳也要核实。",
          "sourceIds": [
            "bay-intern-room"
          ]
        }
      ],
      "counterpoint": {
        "text": "若实测发现接驳顺畅、总耗时可控，每天通勤未必不可行；反之若接驳耗时大或班次不匹配，住深圳更稳妥。",
        "sourceIds": [
          "bay-nansha",
          "bay-stay"
        ]
      },
      "nextSteps": [
        "按工作日准点到岗时段试走一趟，记录接驳、候车、乘车耗时。",
        "用当天班次核对进站和末班时间，确认能否准时返程。",
        "向团队同事打听短期住宿和公司接驳的实际选项。"
      ]
    }
  },
  {
    "caseId": "bay-commute",
    "conditions": {
      "attend": "weekday-onsite",
      "route": "route-unknown",
      "timing": "variable-finish"
    },
    "report": {
      "title": "工作日到岗时先比较深圳短住",
      "summary": "你工作日基本到岗、结束时间常变，且只查过车程未试接驳，每天广深往返的可行性尚未验证。证据更支持先比较工作日短住与实测通勤，而非直接承诺每天走。",
      "claims": [
        {
          "text": "工作日基本到岗且结束时间常变时，有答主按假设路线估算，每天全程往返耗时过多，倾向工作日住深圳、周末回广州；该估算未含你的实际接驳。",
          "sourceIds": [
            "bay-stay"
          ]
        },
        {
          "text": "只查车程不足以判断通勤感受；有答主指出两端具体位置会改变体验，其南沙到深圳机场的例子不能直接套用到你的宿舍和工位。",
          "sourceIds": [
            "bay-nansha"
          ]
        },
        {
          "text": "在深圳短住需先核实房源和公司接驳；有作者回顾南山实习找房时，短期房源要多打听并实地看房。",
          "sourceIds": [
            "bay-intern-room"
          ]
        }
      ],
      "counterpoint": {
        "text": "若实测接驳顺畅、到岗天数少且能准时离岗，跨城通勤可能可行；但广珠例子不能替代广深实测，你的临时调整仍是变数。",
        "sourceIds": [
          "bay-schedule",
          "bay-nansha"
        ]
      },
      "nextSteps": [
        "按实际起终点完整走一遍早晚接驳并记录耗时",
        "请带教给出一周大致结束时段",
        "问同事或公司有无可试住几天的短住选择"
      ]
    }
  }
];
