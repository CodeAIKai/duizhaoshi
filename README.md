# 对照室 · COUNTERPOINT

为知乎黑客松 S3「AI × 知识与探索」制作的观点决策工作台。使用同一批知乎与高校公开资料，对照不同观点的适用条件。用户切换一项条件，就能看到建议、行动和引用怎样改变。

[在线体验对照室](https://codeaikai.github.io/duizhaoshi/)

- [课业变紧，建议随之改变](https://codeaikai.github.io/duizhaoshi/?trial=busy)
- [课业压力保持，带教变动后建议仍成立](https://codeaikai.github.io/duizhaoshi/?case=lab&time=busy&trial=unclear)
- [湾区到岗频率对照与时间试算](https://codeaikai.github.io/duizhaoshi/?case=bay-commute&trial=weekday-onsite)
- [课表和带教都没确定，先核实哪项](https://codeaikai.github.io/duizhaoshi/?check=time,mentor)

## 运行

需要 Node.js 20 或更新版本。在项目目录运行以下命令即可打开完整内置工作台。

```bash
npm start
```

浏览器访问 [http://127.0.0.1:8787](http://127.0.0.1:8787)。默认包含科研入门、学习装备、湾区实习三组议题、12 条来源、条件预览、并排对照及湾区通勤试算。

启用实时解读时，在运行服务的终端通过隐藏输入设置 DeepSeek 凭证。

```bash
read -rsp 'DeepSeek API key: ' DEEPSEEK_API_KEY
export DEEPSEEK_API_KEY
npm start
```

实时探索新问题需要服务器获得知乎开放平台授权。`GET /api/status` 返回运行能力。内置工作台覆盖 24 种条件组合和对应的 DeepSeek 解读。静态部署提供完整条件实验、内置议题查找与知乎原文入口。服务获得相应授权后，探索入口提供实时站内检索。

`dist/` 可独立作为静态站点托管。动态服务入口是 `server.mjs`。接入反向代理时，可用 `APP_ORIGIN` 填写评审入口的实际 HTTPS origin，`HOST` 和 `PORT` 可配置监听地址。另提供 `worker.mjs` 和 `wrangler.jsonc` 作为托管 Worker 的入口与静态资源配置。部署时将各服务凭证通过主机的环境变量或密钥设置注入。

## 自审复现

```bash
npm test
python test/browser_smoke.py
COUNTERPOINT_TEST_URL=http://127.0.0.1:8787 python test/decision_browser.py
```

浏览器验收使用运行中的演示服务与安装了 Chromium 的 Python Playwright 环境。两个脚本默认将截图写入 `test/output/`。可通过 `COUNTERPOINT_TEST_URL` 指向其他部署。实时验证使用当前服务已配置的 DeepSeek。

## 资料

- [知乎黑客松 S3 赛事指南](https://hackathon-s3.event.zhihu.com/)
- [知乎官方开发者 Skill](https://developer-cdn.zhihu.com/zhihu-cli/releases/stable/skill/zhihu-cli-skill.zip)
- [DeepSeek API](https://api-docs.deepseek.com/)
- [中文标题字体 SIL 开源许可](dist/assets/title-font-license.txt)
