from capture import chromium, open_demo, sync_playwright, prepare, display, screens

with sync_playwright() as pw:
    b=chromium(pw)
    p=open_demo(b)
    prepare(p)
    problems=[]
    for width,height in [(320,568),(390,844),(631,850),(820,850),(851,720),(1051,768),(1280,800),(1440,1080)]:
        p.set_viewport_size(dict(width=width,height=height))
        for night in [False,True]:
            for key in screens:
                issues=display(p,key,night)
                if issues:
                    problems.append((width,night,key,issues))
                    if not night: print(width,key,issues,flush=True)
        print('Checked',width,flush=True)
    assert not p.errors,p.errors
    assert not problems, len(problems)
    b.close()
