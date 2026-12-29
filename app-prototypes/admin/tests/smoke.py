from browser import base, chromium, open_demo, sync_playwright
with sync_playwright() as pw:
    b=chromium(pw)
    for width,height in [(1440,1080),(390,844),(320,568)]:
        p=open_demo(b,width,height)
        p.set_default_timeout(20000)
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
            def navigate(section):
                if width<=1050:
                    p.locator('header [data-act=menu]').click()
                p.locator(f'nav [data-act="go:{section}"]').click()
            navigate('delivery')
            p.select_option('#scopeId','2')
            p.locator('#mailQuery').fill('IMF-4803')
            with p.expect_download() as log:
                p.locator('[data-act=downloadMail]').click()
            rows=log.value.path().read_text().splitlines()
            assert len(rows)==2 and 'IMF-4803' in rows[1] and 'northwind.example' in rows[1]
            p.select_option('#scopeId','0')
            navigate('overview')
            assert not p.errors,p.errors
            print('Passed',width,'dark' if night else 'light',flush=True)
        p.close()
    p=open_demo(b)
    p.clock.install()
    p.evaluate("navigate('health');act('autoHealth')")
    p.clock.fast_forward(15100)
    assert p.evaluate('data.sample')==1
    p.evaluate("act('autoHealth')")
    p.clock.fast_forward(16000)
    assert p.evaluate('data.sample')==1
    assert not p.errors, p.errors
    print('Health timer passed')
    b.close()
