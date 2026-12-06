"""Static-browser acceptance for the single-condition experiment and its evidence."""

import json
import os
from pathlib import Path
from time import perf_counter

from playwright.sync_api import expect, sync_playwright

URL = os.getenv('COUNTERPOINT_TEST_URL', 'http://127.0.0.1:8791')
OUTPUT = Path(os.getenv('COUNTERPOINT_TEST_ARTIFACTS', 'test/output'))
OUTPUT.mkdir(parents=True, exist_ok=True)
LAB_START = '先试做，再决定是否进组'
LAB_BUSY = '先稳住课程，暂缓固定进组'


def opened_trial(page):
    return page.get_by_role('dialog', name='只改一项，建议会变吗？')


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    context = browser.new_context(
        viewport={'width': 1440, 'height': 1000},
        locale='zh-CN',
        permissions=['clipboard-read', 'clipboard-write'],
    )
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='networkidle')
    start_url = page.url
    trigger = page.get_by_role('button', name='试改一项', exact=True)
    expect(trigger).to_be_in_viewport()
    page.screenshot(path=OUTPUT / '第3版-桌面首页.png', animations='disabled')

    started = perf_counter()
    trigger.click()
    trial = opened_trial(page)
    expect(trial.locator('.trial-outcome h3').first).to_have_text(LAB_START)
    expect(trial.locator('.trial-outcome h3').last).to_have_text(LAB_BUSY)
    expect(trial.locator('.trial-fixed')).to_contain_text('有人带，有入门任务')
    expect(trial.locator('.trial-fixed')).not_to_contain_text('每周有固定空档')
    expect(trial.locator('.evidence-added a')).to_have_count(2)
    expect(trial.locator('.evidence-retired .trial-reference')).to_have_count(2)
    reprint = trial.get_by_role('link', name='高校转载：本科生怎么才能做科研呢？', include_hidden=True)
    expect(reprint).to_have_attribute('href', 'https://www.muhn.edu.cn/ecmd/info/1027/24675.htm')
    expect(trial.locator('.evidence-added .trial-reference-meta').first).to_contain_text('高校访谈 · 数据科学学院')
    trial.locator('.evidence-added summary').first.click()
    expect(trial.locator('.evidence-added .trial-excerpt').first).to_be_visible()
    expect(trial.locator('.evidence-added .source-author').first).to_contain_text('港中大')
    trial.locator('.evidence-added summary').first.click()
    trial.get_by_text('看 DeepSeek 如何解释这次比较', exact=True).click()
    expect(trial.locator('.trial-ai-side')).to_have_count(2)
    expect(trial.locator('.trial-ai-side .source-link').first).to_be_visible()
    trial.get_by_text('看 DeepSeek 如何解释这次比较', exact=True).click()
    assert page.url == start_url
    expect(page.locator('#verdict-title')).to_have_text(LAB_START)
    time_to_comparison = round((perf_counter() - started) * 1000)
    page.screenshot(path=OUTPUT / '第3版-条件实验.png', animations='disabled')

    trial.get_by_role('button', name='复制对照摘要').click()
    expect(trial.get_by_role('status')).to_have_text('已复制')
    clipboard = page.evaluate('() => navigator.clipboard.readText()')
    assert LAB_START in clipboard and LAB_BUSY in clipboard and '?case=lab&time=busy' in clipboard
    assert 'zhihu.com' in clipboard and '改变前依据' in clipboard and '改变后依据' in clipboard
    assert '保持不变：有人带，有入门任务' in clipboard
    assert clipboard.count('复现改变') == 2
    replay_address = next(line.removeprefix('打开本次对照：') for line in clipboard.splitlines()
                          if line.startswith('打开本次对照：'))
    replay = context.new_page()
    replay.goto(replay_address, wait_until='domcontentloaded')
    expect(opened_trial(replay).locator('.trial-outcome h3')).to_have_text([LAB_START, LAB_BUSY])
    expect(opened_trial(replay).locator('.evidence-added a')).to_have_count(2)
    expect(replay.locator('#verdict-title')).to_have_text(LAB_START)
    replay.keyboard.press('Escape')
    expect(replay.locator('#trial-open')).to_be_focused()
    assert replay.url == replay_address
    replay.goto(start_url + '?case=lab&time=busy&trial=unclear', wait_until='domcontentloaded')
    expect(opened_trial(replay).locator('.trial-status')).to_have_text('建议保持')
    expect(opened_trial(replay).locator('.trial-outcome h3')).to_have_text([LAB_BUSY, LAB_BUSY])
    expect(opened_trial(replay).locator('.evidence-retained .trial-reference')).to_have_count(2)
    opened_trial(replay).get_by_role('button', name='应用这组条件').click()
    assert 'trial=' not in replay.url and 'mentor=unclear' in replay.url
    replay.goto(start_url + '?case=tablet&trial=busy', wait_until='domcontentloaded')
    expect(opened_trial(replay)).not_to_be_visible()
    assert 'trial=' not in replay.url
    replay.close()

    trial.get_by_role('button', name='应用这组条件').click()
    expect(page.locator('#verdict-title')).to_have_text(LAB_BUSY)
    expect(page.get_by_role('radio', name='课程已经吃紧')).to_be_checked()
    assert 'time=busy' in page.url
    page.get_by_role('button', name='并排看这次变化').click()
    review = page.get_by_role('dialog', name='建议、行动和引用怎么变了？')
    expect(review.locator('.trial-outcome h3').first).to_have_text(LAB_START)
    expect(review.get_by_role('button', name='应用这组条件')).not_to_be_visible()
    page.keyboard.press('Escape')
    expect(page.get_by_role('button', name='并排看这次变化')).to_be_focused()

    trigger.click()
    trial = opened_trial(page)
    trial.get_by_role('button', name='带教和任务还不清楚 建议保持').click()
    expect(trial.locator('.trial-status')).to_have_text('建议保持')
    expect(trial.locator('.trial-outcome h3')).to_have_text([LAB_BUSY, LAB_BUSY])
    expect(trial.locator('.evidence-added')).to_have_count(0)
    expect(trial.locator('.evidence-retired')).to_have_count(0)
    expect(trial.locator('.evidence-retained a')).to_have_count(2)
    expect(trial.locator('.trial-reason')).to_contain_text('课程已经吃紧')
    page.screenshot(path=OUTPUT / '第3版-建议保持.png', animations='disabled')
    trial.get_by_role('button', name='应用这组条件').click()
    expect(page.get_by_role('radio', name='带教和任务还不清楚')).to_be_checked()
    expect(page.locator('#verdict-title')).to_have_text(LAB_BUSY)

    page.get_by_role('button', name='湾区实习', exact=True).click()
    expect(page.locator('#verdict-title')).to_have_text('保留广州宿舍，先试一周按需往返')
    trigger.click()
    trial = opened_trial(page)
    expect(trial.locator('.trial-outcome h3').last).to_have_text('算一周总耗时，再和深圳短住对照')
    expect(trial.locator('.evidence-added a')).to_have_count(2)
    for link in trial.locator('.evidence-added a').all():
        assert link.get_attribute('href').startswith('https://www.zhihu.com/en/answer/')
    page.screenshot(path=OUTPUT / '第3版-湾区案例.png', animations='disabled')
    trial_calculator = trial.get_by_role('button', name='用我的通勤时间试算')
    trial_calculator.click()
    commute = page.get_by_role('dialog', name='一周有多少时间在路上？')
    expect(commute.locator('#commute-output')).not_to_be_visible()
    commute.get_by_role('button', name='试一组示例').click()
    expect(commute.locator('#commute-sample-status')).to_contain_text('示例')
    expect(commute.locator('#commute-summary')).to_contain_text('广深往返方案每周少花 1 小时')
    commute.get_by_role('spinbutton', name='每周到岗天数').fill('5')
    expect(commute.locator('#commute-summary')).to_contain_text('短住方案每周少花 6 小时 40 分钟')
    page.screenshot(path=OUTPUT / '第3版-通勤比较.png', animations='disabled')
    commute.get_by_role('button', name='清空数据').click()
    expect(commute.locator('#commute-output')).not_to_be_visible()
    page.keyboard.press('Escape')
    expect(trial_calculator).to_be_focused()
    page.keyboard.press('Escape')
    expect(trigger).to_be_focused()
    assert not errors, errors

    mobile = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
    mobile.goto(URL, wait_until='networkidle')
    mobile_trigger = mobile.get_by_role('button', name='试改一项', exact=True)
    expect(mobile_trigger).to_be_in_viewport()
    mobile_trigger.tap()
    mobile_trial = opened_trial(mobile)
    expect(mobile_trial.locator('.trial-outcome h3').last).to_have_text(LAB_BUSY)
    assert mobile_trial.evaluate('(element) => element.scrollWidth === element.clientWidth')
    expect(mobile_trial.locator('#trial-apply')).to_be_in_viewport(ratio=1)
    expect(mobile_trial.locator('#trial-copy')).to_be_in_viewport(ratio=1)
    mobile.screenshot(path=OUTPUT / '第3版-手机条件实验.png', animations='disabled')
    mobile_trial.get_by_role('button', name='应用这组条件').tap()
    expect(mobile.locator('#verdict-title')).to_have_text(LAB_BUSY)

    compact = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True, has_touch=True)
    compact.goto(URL, wait_until='networkidle')
    compact.locator('#trial-open').tap()
    opened_trial(compact).locator('.evidence-added summary').first.tap()
    compact.get_by_text('看 DeepSeek 如何解释这次比较', exact=True).tap()
    expect(compact.locator('.trial-ai-side')).to_have_count(2)
    expect(compact.locator('#trial-apply')).to_be_in_viewport(ratio=1)
    expect(compact.locator('#trial-copy')).to_be_in_viewport(ratio=1)
    close = compact.get_by_role('button', name='关闭条件实验')
    expect(close).to_be_in_viewport()
    close.tap()
    expect(compact.locator('#trial')).not_to_be_visible()
    compact.goto(start_url + '?case=bay-commute&trial=weekday-onsite', wait_until='networkidle')
    compact.evaluate('document.fonts.ready')
    for title in opened_trial(compact).locator('.trial-outcome h3').all():
        expect(title).to_be_in_viewport(ratio=1)

    mobile.evaluate('''() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => new Promise((_resolve, reject) => {
          window.rejectTrialCopy = () => reject(new Error('Clipboard unavailable'));
        }) }
      });
    }''')
    mobile_trigger.tap()
    mobile_trial.locator('#trial-copy').tap()
    mobile_trial.locator('.trial-option[aria-pressed="false"]').first.tap()
    mobile.evaluate('window.rejectTrialCopy()')
    expect(mobile_trial.locator('#trial-copy-status')).to_have_text('')
    expect(mobile_trial.locator('#trial-copy-text')).not_to_be_visible()
    expect(mobile_trial.locator('.trial-option[aria-pressed="true"]')).to_be_focused()

    mobile_trial.locator('#trial-copy').tap()
    mobile.evaluate('window.rejectTrialCopy()')
    expect(mobile_trial.locator('#trial-copy-status')).to_have_text('可选中摘要复制')
    manual_summary = mobile_trial.locator('#trial-copy-text')
    expect(manual_summary).to_be_focused()
    expect(manual_summary).to_be_in_viewport(ratio=1)
    assert manual_summary.evaluate('field => field.selectionStart === 0 && field.selectionEnd === field.value.length')
    browser.close()

print(json.dumps({
    'first_click_to_side_by_side_ms': time_to_comparison,
    'preview_keeps_current_conditions': True,
    'changed_route_has_added_and_retired_evidence': True,
    'resistant_route_keeps_citations': True,
    'share_copies_original_sources_and_both_scenarios': True,
    'single_link_replays_changed_and_unchanged_advice': True,
    'bay_area_case': True,
    'commute_time_comparison_and_reset': True,
    'mobile_first_view_trigger': True,
    'mobile_actions_visible_before_and_after_scrolling': True,
    'compact_viewport_keeps_close_visible': True,
    'stale_clipboard_rejection_cannot_steal_focus': True,
    'manual_summary_focus_and_selection': True,
    'browser_errors': 0,
}, ensure_ascii=False, indent=2))
