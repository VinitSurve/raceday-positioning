import json
import os
import subprocess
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
    # Remove any stale comparison screenshot replaced by the refactored layout
    old_compare = os.path.join(SCREENSHOT_DIR, '07-original-vs-corrected-comparison.png')
    if os.path.exists(old_compare):
        os.remove(old_compare)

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
            page.wait_for_timeout(250)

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
            assert initial_desktop['cardCount'] == 6
            assert all(b['offsetParentIsOwnCard'] and b['insideOwnCard'] for b in initial_desktop['badgeChecks']), initial_desktop['badgeChecks']
            results['checks']['desktopInitial'] = {
                'wrapperOverflow': initial_desktop['wrapperOverflow'],
                'filter': f"{initial_desktop['filterPosition']} top:{initial_desktop['filterTop']} z:{initial_desktop['filterZIndex']}",
                'cardCount': initial_desktop['cardCount'],
                'cardPosition': initial_desktop['badgeChecks'][0]['cardPosition'],
                'badgesAnchoredToOwnCard': True,
                'register': f"{initial_desktop['registerPosition']} z:{initial_desktop['registerZIndex']}",
                'horizontalOverflow': initial_desktop['horizontalOverflow'],
            }

            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '01-complete-raceday-page.png'), full_page=True)

            # 2. Desktop scrolled so filter bar sticks at top: 0 and Row 1 passes beneath it
            scroll_gallery_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.top - 10);
            }""")
            page.evaluate(f"window.scrollTo({{ top: {scroll_gallery_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
            scrolled_desktop = inspect_dom(page)
            assert scrolled_desktop['filterRectTop'] == 0, scrolled_desktop
            assert scrolled_desktop['filterOnTop'] is True, scrolled_desktop
            assert scrolled_desktop['btnOnTop'] is True, scrolled_desktop
            assert scrolled_desktop['btnRectBottom'] == 780
            assert scrolled_desktop['btnRectRight'] == 1260
            results['checks']['desktopScrolled'] = {
                'scrollY': scrolled_desktop['scrollY'],
                'filterRectTop': scrolled_desktop['filterRectTop'],
                'filterOnTop': scrolled_desktop['filterOnTop'],
                'btnOnTop': scrolled_desktop['btnOnTop'],
            }
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '02-sticky-filter-scrolling.png'))

            # Card badges view (frame section heading + all 6 card badges unclipped)
            page.evaluate("window.scrollTo({ top: 340, behavior: 'instant' })")
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '03-card-badges-corrected.png'))

            # Fixed Register Now button floating over lower gallery row
            btn_over_gallery_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.bottom - window.innerHeight + 10);
            }""")
            page.evaluate(f"window.scrollTo({{ top: {btn_over_gallery_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
            fixed_btn_check = inspect_dom(page)
            assert fixed_btn_check['filterRectTop'] == 0, fixed_btn_check
            assert fixed_btn_check['btnOnTop'] is True, fixed_btn_check
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '04-fixed-register-button.png'))

            # 3. Bug Breakdown + Preserved vs Corrected CSS view
            page.locator('.css-diff-panel').scroll_into_view_if_needed()
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '07-original-vs-corrected-code-diff.png'))

            # 4. Original Bug Demo Mode
            page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
            page.wait_for_timeout(150)
            page.get_by_role('button', name='Original Bug Demo', exact=True).click()
            page.wait_for_timeout(200)

            buggy_top = inspect_dom(page)
            assert buggy_top['wrapperOverflow'] == 'hidden'
            assert buggy_top['filterPosition'] == 'sticky'
            assert buggy_top['filterTop'] == 'auto'
            assert buggy_top['filterZIndex'] == 'auto'
            assert all(b['cardPosition'] == 'static' for b in buggy_top['badgeChecks'])
            assert all(b['offsetParentClass'] == 'gallery' for b in buggy_top['badgeChecks'])
            assert buggy_top['registerZIndex'] == '5'

            # Scroll into gallery so filter is off-screen and gallery occludes Register Now
            buggy_scroll_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.top - 40);
            }""")
            page.evaluate(f"window.scrollTo({{ top: {buggy_scroll_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
            buggy_scrolled = inspect_dom(page)
            assert buggy_scrolled['filterRectTop'] < 0, buggy_scrolled
            assert buggy_scrolled['btnOnTop'] is False, buggy_scrolled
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

            # Scroll to bottom edge of gallery where Register Now is visibly clipped behind .gallery
            bottom_edge_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.bottom - (window.innerHeight - 44));
            }""")
            page.evaluate(f"window.scrollTo({{ top: {bottom_edge_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SCREENSHOT_DIR, '06b-original-bug-cta-occluded.png'))

            # Switch back to Corrected CSS
            page.get_by_role('button', name='Corrected CSS', exact=True).click()
            page.wait_for_timeout(150)

            # 5. Simple Distance Filter Check
            page.evaluate("window.scrollTo({ top: 300, behavior: 'instant' })")
            page.get_by_label('Filter by distance').select_option('21.1 KM')
            assert page.locator('.race-card').count() == 2
            page.get_by_role('button', name='Reset').click()
            assert page.locator('.race-card').count() == 6
            results['checks']['filterInteraction'] = 'distance filter 6 -> 2 -> 6 passed'

            # 6. Tablet viewport (768x1024)
            page.set_viewport_size({'width': 768, 'height': 1024})
            tablet_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.top - 76);
            }""")
            page.evaluate(f"window.scrollTo({{ top: {tablet_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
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
            mobile_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.top - 80);
            }""")
            page.evaluate(f"window.scrollTo({{ top: {mobile_y}, behavior: 'instant' }})")
            page.wait_for_timeout(200)
            mobile_state = inspect_dom(page)
            assert mobile_state['horizontalOverflow'] is False, mobile_state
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

            # 8. Wide Desktop (1440x900)
            page.set_viewport_size({'width': 1440, 'height': 900})
            wide_y = page.evaluate("""() => {
                const g = document.querySelector('.gallery').getBoundingClientRect();
                return Math.round(window.scrollY + g.top - 72);
            }""")
            page.evaluate(f"window.scrollTo({{ top: {wide_y}, behavior: 'instant' }})")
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
