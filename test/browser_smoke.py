"""Browser acceptance for the two condition-led editorial scenarios."""
from pathlib import Path
import json
import os
import time

from playwright.sync_api import expect, sync_playwright

BASE_URL = os.getenv("COUNTERPOINT_TEST_URL", "http://127.0.0.1:8787")
ARTIFACTS = Path(os.getenv("COUNTERPOINT_TEST_ARTIFACTS", "test/output"))
ARTIFACTS.mkdir(parents=True, exist_ok=True)

START = "先试做，再决定是否进组"
BUSY = "先稳住课程，暂缓固定进组"
checks = {}


def attach_errors(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    return errors


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    desktop = browser.new_page(viewport={"width": 1440, "height": 1000}, locale="zh-CN")
    errors = attach_errors(desktop)
    started = time.perf_counter()
    response = desktop.goto(BASE_URL, wait_until="networkidle")
    assert response.status == 200
    expect(desktop.locator("#topic-title")).to_have_text("大一要尽早进实验室吗？")
    expect(desktop.locator("#verdict-title")).to_have_text(START)
    expect(desktop.locator("#sources .source-card")).to_have_count(5)
    assert desktop.locator("#sources .source-card .pill").filter(has_text="倾向暂缓").first.is_visible()
    checks["initial_workbench"] = round(time.perf_counter() - started, 2)
    desktop.screenshot(path=ARTIFACTS / "桌面-首页.png", animations="disabled")

    desktop.get_by_role("button", name="对照这组分歧").click()
    expect(desktop.locator("#compare[open] .source-card")).to_have_count(2)
    expect(desktop.locator("#compare[open] .source-fit")).to_have_count(2)
    desktop.keyboard.press("Escape")
    checks["one_click_comparison"] = True

    default_citations = desktop.locator("#verdict-citations a").evaluate_all("(els) => els.map(a => a.getAttribute('href'))")
    desktop.get_by_role("radio", name="课程已经吃紧").check()
    expect(desktop.locator("#verdict-title")).to_have_text(BUSY)
    expect(desktop.locator("#change")).to_contain_text(START)
    expect(desktop.locator("#change")).to_contain_text(BUSY)
    changed_citations = desktop.locator("#verdict-citations a").evaluate_all("(els) => els.map(a => a.getAttribute('href'))")
    assert not set(default_citations).intersection(changed_citations)
    shared_scenario = desktop.url
    assert "time=busy" in shared_scenario
    replay = browser.new_page()
    replay.goto(shared_scenario)
    expect(replay.locator("#verdict-title")).to_have_text(BUSY)
    replay.locator("#verdict-citations a").first.click()
    replay.get_by_role("radio", name="每周有固定空档").check()
    roomy_address = replay.url
    assert roomy_address.endswith(changed_citations[0])
    replay.go_back()
    expect(replay).to_have_url(shared_scenario)
    expect(replay.locator("#verdict-title")).to_have_text(BUSY)
    replay.go_forward()
    expect(replay).to_have_url(roomy_address)
    expect(replay.locator("#verdict-title")).to_have_text(START)
    replay.get_by_role("button", name="湾区实习", exact=True).click()
    bay_address = replay.url
    assert "case=bay-commute" in bay_address and "#source-" not in bay_address
    replay.go_back()
    expect(replay).to_have_url(shared_scenario)
    expect(replay.locator("#verdict-title")).to_have_text(BUSY)
    replay.go_forward()
    expect(replay).to_have_url(bay_address)
    expect(replay.locator("#topic-title")).to_have_text("广州上学，深圳实习该每天通勤吗？")
    replay.close()
    checks["shared_scenario"] = True
    for href in changed_citations:
        assert desktop.locator(href).locator("a.source-link").get_attribute("href").startswith("https://")
    desktop.locator("#verdict-citations a").first.click()
    assert desktop.url.endswith(changed_citations[0])
    desktop.evaluate("window.scrollTo(0, 0)")
    desktop.screenshot(path=ARTIFACTS / "桌面-条件改变.png", animations="disabled")
    checks["one_condition_change"] = {"before": START, "after": BUSY, "sources_before": default_citations, "sources_after": changed_citations}

    desktop.locator('[data-pin="lab-wang"]').click()
    desktop.locator('[data-pin="lab-coursework"]').click()
    expect(desktop.locator("#compare-count")).to_have_text("2/2")
    desktop.locator("#compare-open").click()
    expect(desktop.locator("#compare[open] .source-card")).to_have_count(2)
    desktop.screenshot(path=ARTIFACTS / "桌面-并排对照.png", animations="disabled")
    desktop.keyboard.press("Escape")
    expect(desktop.locator("#compare")).not_to_be_visible()
    expect(desktop.locator("#compare-open")).to_be_focused()
    desktop.locator("#reset").click()
    expect(desktop.locator("#verdict-title")).to_have_text(START)
    checks["comparison_and_reset"] = True

    desktop.get_by_role("button", name="学习装备", exact=True).click()
    expect(desktop.locator("#topic-title")).to_have_text("大学需要买平板做笔记吗？")
    expect(desktop.locator("#verdict-title")).to_have_text("高频手写的人，可以把平板列入预算")
    desktop.locator("#preset").click()
    expect(desktop.locator("#verdict-title")).to_have_text("先把交作业的电脑配齐")
    expect(desktop.locator("#compare-count")).to_have_text("0/2")
    checks["second_topic"] = True

    desktop.route("**/api/status", lambda route: route.fulfill(json={"deepseek": False, "zhihu": False}))
    desktop.reload(wait_until="networkidle")
    rejected_posts = []
    desktop.route("**/api/analyze", lambda route: (rejected_posts.append(route.request.method), route.abort()))
    desktop.locator("#ai-button").focus()
    desktop.keyboard.press("Enter")
    expect(desktop.locator("#ai-title")).to_be_focused()
    expect(desktop.locator("#ai-mode")).to_have_text("DeepSeek 已保存")
    expect(desktop.locator("#ai-body .cite").first).to_be_visible()
    desktop.keyboard.press("Tab")
    expect(desktop.locator("#ai-body .cite").first).to_be_focused()
    desktop.get_by_role("radio", name="有电脑可完成作业").check()
    desktop.locator("#ai-button").click()
    expect(desktop.locator("#ai-mode")).to_have_text("DeepSeek 已保存")
    expect(desktop.locator("#ai-body .cite").first).to_be_visible()
    desktop.locator("#ai-panel").scroll_into_view_if_needed()
    desktop.screenshot(path=ARTIFACTS / "桌面-解读.png", animations="disabled")
    desktop.locator("#search-open").click()
    expect(desktop.locator("#query")).to_be_focused()
    desktop.locator("#query").fill("大学要不要参加科研竞赛？")
    desktop.get_by_role("button", name="查找议题").click()
    expect(desktop.get_by_role("link", name="在知乎中搜索此问题")).to_be_visible()
    desktop.locator("#query").fill("平板")
    expect(desktop.get_by_role("link", name="在知乎中搜索此问题")).not_to_be_visible()
    desktop.locator("#query").press("Enter")
    expect(desktop.get_by_role("button", name="打开相关议题 · 学习装备")).to_be_visible()
    desktop.locator("#query").fill("大学要不要参加科研竞赛？")
    desktop.get_by_role("button", name="查找议题").click()
    desktop.get_by_role("button", name="打开相关议题 · 科研入门").click()
    expect(desktop.locator("#topic-title")).to_have_text("大一要尽早进实验室吗？")
    assert not rejected_posts
    desktop.unroute("**/api/analyze")
    desktop.unroute("**/api/status")
    checks["static_reports_and_search"] = True

    status_response = desktop.request.get(BASE_URL + "/api/status")
    if status_response.ok and status_response.json()["deepseek"]:
        desktop.get_by_role("button", name="科研入门", exact=True).click()
        desktop.locator("#ai-button").click()
        expect(desktop.locator("#ai-mode")).to_have_text("DeepSeek 实时", timeout=28_000)
        expect(desktop.locator("#ai-body .cite").first).to_be_visible()
        desktop.locator("#ai-panel").scroll_into_view_if_needed()
        desktop.screenshot(path=ARTIFACTS / "桌面-实时解读.png", animations="disabled")
        checks["live_deepseek_browser"] = True

    mobile = browser.new_page(
        viewport={"width": 390, "height": 844},
        locale="zh-CN",
        is_mobile=True,
        has_touch=True,
        device_scale_factor=1,
    )
    mobile_errors = attach_errors(mobile)
    mobile.goto(BASE_URL, wait_until="networkidle")
    mobile.screenshot(path=ARTIFACTS / "手机-首页.png", animations="disabled")
    assert mobile.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    mobile.get_by_role("radio", name="课程已经吃紧").tap()
    expect(mobile.locator("#verdict-title")).to_have_text(BUSY)
    expect(mobile.locator("#mobile-feedback")).to_be_in_viewport()
    expect(mobile.locator("#mobile-feedback")).to_contain_text(BUSY)
    mobile.screenshot(path=ARTIFACTS / "手机-就地反馈.png", animations="disabled")
    mobile.locator("#mobile-feedback").tap()
    expect(mobile.locator("#verdict-title")).to_be_focused()
    expect(mobile.locator("#verdict-title")).to_be_in_viewport()
    mobile.screenshot(path=ARTIFACTS / "手机-条件改变.png", animations="disabled")
    mobile.locator('[data-pin="lab-wang"]').tap()
    mobile.locator('[data-pin="lab-coursework"]').tap()
    expect(mobile.locator(".inline-compare:visible")).to_be_in_viewport()
    mobile.locator(".inline-compare:visible").tap()
    expect(mobile.locator("#compare[open] .source-card")).to_have_count(2)
    mobile.set_viewport_size({"width": 390, "height": 550})
    compare_body = mobile.locator("#compare .compare-body")
    assert compare_body.evaluate("el => { el.scrollTop = el.scrollHeight; return el.scrollTop }") > 0
    mobile.keyboard.press("Escape")
    mobile.locator(".inline-compare:visible").tap()
    assert compare_body.evaluate("el => el.scrollTop") == 0
    checks["mobile_condition_change"] = True
    checks["mobile_inline_comparison"] = True
    checks["reopened_comparison_starts_at_top"] = True

    narrow = browser.new_page(viewport={"width": 320, "height": 800})
    narrow.goto(BASE_URL, wait_until="networkidle")
    assert narrow.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    focused_radio = narrow.get_by_role("radio", name="每周有固定空档")
    focused_radio.focus()
    narrow.keyboard.press("ArrowRight")
    expect(narrow.locator("#verdict-title")).to_have_text(BUSY)
    checks["320px_and_keyboard"] = True

    assert not errors and not mobile_errors, {"desktop": errors, "mobile": mobile_errors}
    checks["browser_errors"] = 0
    browser.close()

(ARTIFACTS / "browser-results.json").write_text(json.dumps(checks, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(checks, ensure_ascii=False, indent=2))
