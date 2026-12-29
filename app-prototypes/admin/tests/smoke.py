from browser import base, chromium, open_demo, sync_playwright
with sync_playwright() as pw:
    b=chromium(pw)
    for width,height in [(1440,1080),(390,844),(320,568)]:
        p=open_demo(b,width,height)
        for night in [False, True]:
            if night:
                p.locator('header [data-act=theme]').click()
            assert p.evaluate("document.documentElement.classList.contains('dark')")==night
            p.keyboard.press('/')
            p.locator('#lookup').fill('Hana')
            p.locator('#results button').first.click()
            assert p.locator('#dialog-title').inner_text()=='Manage user'
            p.keyboard.press('Escape')
            assert p.evaluate((base/'tests/flows.js').read_text())=='OK'
            if width<=1050:
                p.locator('header [data-act=menu]').click()
            p.locator('nav [data-act="go:users"]').click()
            with p.expect_download() as info:
                p.locator('[data-act=exportUsers]').click()
            assert len(info.value.path().read_text().splitlines())==25
            if width<=1050:
                p.locator('header [data-act=menu]').click()
            p.locator('nav [data-act="go:overview"]').click()
            assert not p.errors,p.errors
            print('Passed',width,'dark' if night else 'light',flush=True)
        p.close()
    b.close()
