# 灯塔最后一班

**LIGHTHOUSE-01229** · 太空射击 · 中等难度 · 原生 Canvas

拦截菱翼无人机，放过双环救生舱。60 秒拿到 1500 分即成功。开火前看一眼准线，出现「让行」就松手。冷却时也可以横移。

![第 1 波中的救生舱预警](evidence/yield.png)

## 运行

保留目录结构，在仓库根目录运行下列命令。无需编译、安装包、账号或外网。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

在 Chromium 打开 此服务的 `/reference/` 页面。方向键或 A、D 横移，空格开火，P 或 Esc 暂停和继续，R 重开。触屏按住左右键之一，另一指按开火。离开窗口会暂停。关闭服务按 Ctrl+C。

## 验证

- 在根目录运行 `node tests/engine.cjs`。建议 Node.js 22 或更新版本，仅用内置模块。七组断言正常时退出码为 0。固定回放先得 300 分再误击，最终 150 分。自动通关测试只生成方向与开火输入，不改变游戏状态。
- 打开此服务的 `/tests/browser.html` 浏览器断言页面，点击运行并保持前台。页面在独立框架中模拟键盘、检查四档布局、暂停和重开。末行 ALL PASS 表示通过。点击「运行一分钟通关测试」可用模拟按键完整游玩一局并检查成功结算，得分随浏览器调度略有不同。双指和切走标签按 rubric.csv 另行实测。移动截图来自 Chromium 模拟视口。
- 控制台中调用 `readBeacon()` 可读取当前步数、得分、弹数、按键和模式的副本。瞄准提示只预判当前位置立即单发与已有目标的第一次接触，横移、后续生成或已有弹丸可能改变结果。
- 文件校验在根目录运行 `shasum -a 256 -c SHA256SUMS` 或 `sha256sum -c SHA256SUMS`。清单覆盖除自身以外的交付文件。运行 `python3 tests/package.py` 核对必需文件、评分表和截图尺寸。原始记录见 [验收日志](evidence/checks.txt)。

## 需求与材料对应

|交付要求|入口|
|---|---|
|原始需求与输入|[两轮委托](brief.md)、[配色稿](inputs/palette.md)、inputs 下三份 SVG、[分波表](inputs/scenario.js)、[回放](inputs/trajectory.json)|
|可运行成品|reference 下 index.html、styles.css、game.js 管理界面与固定时钟，engine.js 处理仿真，view.js 负责绘制|
|逐项验收|[评分清单](rubric.csv) 以 brief 条号定位，tests 为可执行检查，evidence 为浏览器截图|
|来源与权利|[来源、AI 辅助及使用授权](SOURCES.md)|
|单题标识与完整性|LIGHTHOUSE-01229、[文件指纹](SHA256SUMS)|

单独出题时提供 brief.md 和 inputs/ 即可。评分规则、测试和参考实现留给评测方。
