import json
import os
import subprocess
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCREENSHOT_DIR = os.path.join(ROOT_DIR, 'screenshots')
CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
PREVIEW_PORT = 4173
BASE_URL = f'http://127.0.0.1:{PREVIEW_PORT}'


def wait_for_server(url, timeout=15.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(0.25)
    raise RuntimeError(f'Preview server did not respond at {url}')


def inspect_dom(page):
    return page.evaluate("""() => {
        const wrapper = document.querySelector('.page-wrapper');
        const filterBar = document.querySelector('.filter-bar');
        const gallery = document.querySelector('.gallery');
        const cards = Array.from(document.querySelectorAll('.race-card'));
        const badges = Array.from(document.querySelectorAll('.badge'));
        const registerBtn = document.querySelector('.register-btn');

        const wStyle = getComputedStyle(wrapper);
        const fStyle = getComputedStyle(filterBar);
        const gStyle = getComputedStyle(gallery);
        const rStyle = getComputedStyle(registerBtn);

        const filterRect = filterBar.getBoundingClientRect();
        const btnRect = registerBtn.getBoundingClientRect();
        const galleryRect = gallery.getBoundingClientRect();

        const btnCenterX = Math.round(btnRect.left + btnRect.width / 2);
        const btnCenterY = Math.round(btnRect.top + btnRect.height / 2);
        const topElAtBtn = document.elementFromPoint(btnCenterX, btnCenterY);

        const filterCenterX = Math.round(filterRect.left + filterRect.width / 2);
        const filterCenterY = Math.round(Math.max(2, filterRect.top + filterRect.height / 2));
        const topElAtFilter = document.elementFromPoint(filterCenterX, filterCenterY);

        // Check ancestors of registerBtn and filterBar for unintended transforms/filters/contain
        const ancestorIssues = [];
        let cur = registerBtn.parentElement;
        while (cur && cur !== document.documentElement) {
            const st = getComputedStyle(cur);
            if (
                st.transform !== 'none' ||
                st.filter !== 'none' ||
                st.perspective !== 'none' ||
                st.backdropFilter !== 'none' ||
                (st.contain && st.contain !== 'none')
            ) {
                ancestorIssues.push({
                    tag: cur.tagName,
                    cls: cur.className,
                    transform: st.transform,
                    filter: st.filter,
                    perspective: st.perspective,
                    backdropFilter: st.backdropFilter,
                    contain: st.contain,
                });
            }
            cur = cur.parentElement;
        }

        const badgeChecks = badges.map((badge, idx) => {
            const card = cards[idx];
            const bRect = badge.getBoundingClientRect();
            const cRect = card.getBoundingClientRect();
            const bStyle = getComputedStyle(badge);
            const cStyle = getComputedStyle(card);
            return {
                index: idx,
                cardPosition: cStyle.position,
                cardWidth: cStyle.width,
                cardPadding: cStyle.padding,
                badgePosition: bStyle.position,
                badgeTop: bStyle.top,
                badgeRight: bStyle.right,
                offsetParentClass: badge.offsetParent ? badge.offsetParent.className : null,
                offsetParentIsOwnCard: badge.offsetParent === card,
                insideOwnCard: (
                    bRect.top >= cRect.top &&
                    bRect.bottom <= cRect.bottom &&
                    bRect.left >= cRect.left &&
                    bRect.right <= cRect.right
                ),
                bRectTop: Math.round(bRect.top),
                bRectRight: Math.round(bRect.right),
            };
        });

        return {
            scrollY: Math.round(window.scrollY),
            innerWidth: window.innerWidth,
            innerHeight: window.innerHeight,
            docScrollWidth: document.documentElement.scrollWidth,
            horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
            wrapperOverflow: wStyle.overflow,
            filterPosition: fStyle.position,
            filterTop: fStyle.top,
            filterZIndex: fStyle.zIndex,
            filterRectTop: Math.round(filterRect.top),
            filterRectBottom: Math.round(filterRect.bottom),
            topElAtFilterClass: topElAtFilter ? topElAtFilter.className : null,
            filterOnTop: topElAtFilter ? filterBar.contains(topElAtFilter) : false,
            galleryPosition: gStyle.position,
            galleryZIndex: gStyle.zIndex,
            galleryRectTop: Math.round(galleryRect.top),
            galleryRectBottom: Math.round(galleryRect.bottom),
            registerPosition: rStyle.position,
            registerBottom: rStyle.bottom,
            registerRight: rStyle.right,
            registerZIndex: rStyle.zIndex,
            btnRectBottom: Math.round(btnRect.bottom),
            btnRectRight: Math.round(btnRect.right),
            btnOnTop: topElAtBtn === registerBtn || registerBtn.contains(topElAtBtn),
            topElAtBtnClass: topElAtBtn ? topElAtBtn.className : null,
            ancestorIssues,
            cardCount: cards.length,
            badgeChecks,
        };
    }""")


def main():
    os.makedirs(SCREENSHOT_DIR, exist_ok=True)
    server = subprocess.Popen(
        ['npm', 'run', 'preview', '--', '--host', '127.0.0.1', '--port', str(PREVIEW_PORT)],
        cwd=ROOT_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )

    results = {'consoleErrors': [], 'pageErrors': [], 'checks': {}}
    try:
        wait_for_server(BASE_URL)
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)
            context = browser.new_context(viewport={'width': 1280, 'height': 800}, device_scale_factor=2)
            page = context.new_page()

            page.on('console', lambda msg: results['consoleErrors'].append(msg.text) if msg.type == 'error' else None)
            page.on('pageerror', lambda exc: results['pageErrors'].append(str(exc)))

            page.goto(BASE_URL, wait_until='networkidle')
            page.wait_for_timeout(300)

            # 1. Desktop initial state (Corrected CSS)
            initial_desktop = inspect_dom(page)
            assert initial_desktop['wrapperOverflow'] == 'visible', initial_desktop
            assert initial_desktop['filterPosition'] == 'sticky'
            assert initial_desktop['filterTop'] == '0px'
            assert initial_desktop['filterZIndex'] == '15'
            assert initial_desktop['galleryPosition'] == 'relative'
            assert initial_desktop['galleryZIndex'] == '10'
            assert initial_desktop['registerPosition'] == 'fixed'
            assert initial_desktop['registerZIndex'] == '20'
            assert initial_desktop['horizontalOverflow'] is False
            assert initial_desktop['ancestorIssues'] == []
            assert initial_desktop['cardCount'] == 12
            assert all(b['offsetParentIsOwnCard'] and b['insideOwnCard'] for b in initial_desktop['badgeChecks']), initial_desktop['badgeChecks']
            results['checks']['desktopInitial'] = {
                'wrapperOverflow': initial_desktop['wrapperOverflow'],
                'filter': f"{initial_desktop['filterPosition']} top:{initial_desktop['filterTop']} z:{initial_desktop['filterZIndex']}",
                'cardPosition': initial_desktop['badgeChecks'][0]['cardPosition'],
                'badgesAnchoredToOwnCard': all(b['offsetParentIsOwnCard'] for b in initial_desktop['badgeChecks']),
                'register': f"{initial_desktop['registerPosition']} z:{initial_desktop['registerZIndex']}",
                'horizontalOverflow': initial_desktop['horizontalOverflow'],
            }

            # Capture full complete page screenshot
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '01-complete-raceday-page.png'), full_page=True)

            # 2. Desktop scrolled into gallery (sticky filter + fixed CTA above gallery)
            page.evaluate("window.scrollTo({ top: 760, behavior: 'instant' })")
            page.wait_for_timeout(250)
            scrolled_desktop = inspect_dom(page)
            assert scrolled_desktop['filterRectTop'] == 0, f"Expected sticky top=0, got {scrolled_desktop['filterRectTop']}"
            assert scrolled_desktop['filterOnTop'] is True, f"Sticky filter covered by {scrolled_desktop['topElAtFilterClass']}"
            assert scrolled_desktop['btnOnTop'] is True, f"Register btn covered by {scrolled_desktop['topElAtBtnClass']}"
            assert scrolled_desktop['btnRectBottom'] == 780, scrolled_desktop['btnRectBottom']
            assert scrolled_desktop['btnRectRight'] == 1260, scrolled_desktop['btnRectRight']
            results['checks']['desktopScrolled'] = {
                'scrollY': scrolled_desktop['scrollY'],
                'filterRectTop': scrolled_desktop['filterRectTop'],
                'filterOnTop': scrolled_desktop['filterOnTop'],
                'btnOnTop': scrolled_desktop['btnOnTop'],
                'btnRectBottom': scrolled_desktop['btnRectBottom'],
                'btnRectRight': scrolled_desktop['btnRectRight'],
            }
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '02-sticky-filter-scrolling.png'))

            # Scroll slightly further to show cards + badges + fixed Register Now button clearly over gallery
            page.evaluate("window.scrollTo({ top: 1020, behavior: 'instant' })")
            page.wait_for_timeout(200)
            scrolled_gallery = inspect_dom(page)
            assert scrolled_gallery['filterRectTop'] == 0
            assert scrolled_gallery['btnOnTop'] is True
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '04-fixed-register-button.png'))

            # Capture clean view of race cards showing individual badges anchored cleanly
            page.evaluate("window.scrollTo({ top: 430, behavior: 'instant' })")
            page.wait_for_timeout(200)
            page.screenshot(
                path=os.path.join(SCREENSHOT_DIR, '03-card-badges-corrected.png'),
            )

            # 3. Scroll to Side-by-Side Comparison & Live Inspector section
            page.locator('#bug-demo').scroll_into_view_if_needed()
            page.wait_for_timeout(250)
            page.locator('.mini-compare-block').scroll_into_view_if_needed()
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '07-original-vs-corrected-comparison.png'))

            # 4. Toggle Original Bug Demo mode & verify ALL 4 bugs reproduce genuinely
            page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
            page.wait_for_timeout(150)
            page.get_by_role('button', name='Original Bug Demo', exact=True).click()
            page.wait_for_timeout(250)

            buggy_top = inspect_dom(page)
            assert buggy_top['wrapperOverflow'] == 'hidden'
            assert buggy_top['filterPosition'] == 'sticky'
            assert buggy_top['filterTop'] == 'auto'
            assert buggy_top['filterZIndex'] == 'auto'
            assert all(b['cardPosition'] == 'static' for b in buggy_top['badgeChecks'])
            assert all(b['offsetParentClass'] == 'gallery' for b in buggy_top['badgeChecks']), buggy_top['badgeChecks']
            assert buggy_top['registerZIndex'] == '5'

            # Scroll down into gallery in Original Bug Demo mode
            page.evaluate("window.scrollTo({ top: 920, behavior: 'instant' })")
            page.wait_for_timeout(250)
            buggy_scrolled = inspect_dom(page)
            assert buggy_scrolled['filterRectTop'] < 0, f"Expected filter scrolled off screen, got {buggy_scrolled['filterRectTop']}"
            assert buggy_scrolled['btnOnTop'] is False, f"Expected register-btn hidden behind gallery, got onTop={buggy_scrolled['btnOnTop']} topEl={buggy_scrolled['topElAtBtnClass']}"
            results['checks']['originalBugMode'] = {
                'wrapperOverflow': buggy_scrolled['wrapperOverflow'],
                'filterTop': buggy_scrolled['filterTop'],
                'filterScrolledOffScreenTop': buggy_scrolled['filterRectTop'],
                'cardPosition': buggy_scrolled['badgeChecks'][0]['cardPosition'],
                'badgeOffsetParent': buggy_scrolled['badgeChecks'][0]['offsetParentClass'],
                'registerZIndex': buggy_scrolled['registerZIndex'],
                'registerBtnHiddenBehind': buggy_scrolled['topElAtBtnClass'],
            }
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '06-original-bug-demo-live.png'))

            # Also scroll to bottom edge of gallery where Register Now is visibly clipped behind .gallery
            bottom_edge_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.bottom - (window.innerHeight - 44));
            }""")
            page.evaluate(f"window.scrollTo({{ top: {bottom_edge_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '06b-original-bug-cta-occluded.png'))

            # Switch back to Corrected CSS
            page.get_by_role('button', name='Corrected CSS', exact=True).click()
            page.wait_for_timeout(200)

            # 5. Interactive Filter & Modal tests
            page.evaluate("window.scrollTo({ top: 500, behavior: 'instant' })")
            page.get_by_label('Filter by distance').select_option('21.1 KM')
            assert page.locator('.race-card').count() == 4
            page.get_by_label('Filter by location').select_option('Mumbai')
            assert page.locator('.race-card').count() == 1
            page.get_by_role('button', name='Reset').click()
            assert page.locator('.race-card').count() == 12

            # Empty filter state test
            page.get_by_label('Filter by distance').select_option('42.2 KM')
            page.get_by_label('Filter by location').select_option('Alibaug')
            assert page.locator('.gallery-empty').is_visible()
            page.get_by_role('button', name='Show All Races').click()
            assert page.locator('.race-card').count() == 12

            # Register modal test
            page.locator('.register-btn').click()
            assert page.get_by_role('dialog').is_visible()
            page.get_by_placeholder('e.g., Aarav Sharma').fill('Vinit Surve')
            page.get_by_placeholder('aarav@example.com').fill('vinit@example.com')
            page.get_by_role('button', name='Confirm Registration').click()
            assert page.locator('.modal-confirmation').is_visible()
            page.get_by_role('button', name='Done').click()
            assert page.get_by_role('dialog').count() == 0
            results['checks']['interactions'] = 'filters + empty-state + registration modal passed'

            # 6. Tablet viewport (768x1024)
            page.set_viewport_size({'width': 768, 'height': 1024})
            page.evaluate("window.scrollTo({ top: 820, behavior: 'instant' })")
            page.wait_for_timeout(250)
            tablet_state = inspect_dom(page)
            assert tablet_state['horizontalOverflow'] is False, tablet_state
            assert tablet_state['filterRectTop'] == 0, tablet_state
            assert tablet_state['btnOnTop'] is True, tablet_state
            assert all(b['offsetParentIsOwnCard'] and b['insideOwnCard'] for b in tablet_state['badgeChecks'])
            results['checks']['tablet768'] = {
                'horizontalOverflow': tablet_state['horizontalOverflow'],
                'filterRectTop': tablet_state['filterRectTop'],
                'btnOnTop': tablet_state['btnOnTop'],
                'allBadgesValid': True,
            }
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '08-tablet-layout.png'))

            # 7. Mobile viewport (375x812)
            page.set_viewport_size({'width': 375, 'height': 812})
            page.evaluate("window.scrollTo({ top: 1450, behavior: 'instant' })")
            page.wait_for_timeout(250)
            mobile_state = inspect_dom(page)
            assert mobile_state['horizontalOverflow'] is False, f"Mobile overflow: {mobile_state['docScrollWidth']}"
            assert mobile_state['filterRectTop'] == 0, mobile_state
            assert mobile_state['btnOnTop'] is True, mobile_state
            assert all(b['offsetParentIsOwnCard'] and b['insideOwnCard'] for b in mobile_state['badgeChecks'])
            results['checks']['mobile375'] = {
                'horizontalOverflow': mobile_state['horizontalOverflow'],
                'docScrollWidth': mobile_state['docScrollWidth'],
                'filterRectTop': mobile_state['filterRectTop'],
                'btnOnTop': mobile_state['btnOnTop'],
                'allBadgesValid': True,
            }
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '05-mobile-responsive-layout.png'))

            # 8. Wide Desktop (1440x900) check
            page.set_viewport_size({'width': 1440, 'height': 900})
            page.evaluate("window.scrollTo({ top: 780, behavior: 'instant' })")
            page.wait_for_timeout(200)
            wide_state = inspect_dom(page)
            assert wide_state['horizontalOverflow'] is False
            assert wide_state['filterRectTop'] == 0
            assert wide_state['btnOnTop'] is True
            results['checks']['desktop1440'] = {
                'horizontalOverflow': wide_state['horizontalOverflow'],
                'filterRectTop': wide_state['filterRectTop'],
                'btnOnTop': wide_state['btnOnTop'],
            }

            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=5)

    assert len(results['consoleErrors']) == 0, f"Console errors: {results['consoleErrors']}"
    assert len(results['pageErrors']) == 0, f"Page errors: {results['pageErrors']}"
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    main()
