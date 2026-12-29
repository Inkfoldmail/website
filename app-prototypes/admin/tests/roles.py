"""Exercise both personas, including requests that cannot be made from visible controls."""
from browser import chromium, open_demo, sync_playwright

def role_checks(p,night):
    p.set_default_timeout(20000)
    p.evaluate("""night=>{delegated=null;data=defaults();scopeId=0;dark=night;navigate('admins')}""",night)
    def click(command):
        p.locator(f'[data-act="{command}"]:visible').first.click()
    def save():
        p.locator('dialog [type=submit]').click()
    def download(command):
        with p.expect_download() as result:
            click(command)
        return result.value.path().read_text()
    def go(section):
        p.evaluate("name=>act('go:'+name)",section)
        assert p.evaluate('view')==section

    # Grant a member rights on their own domain and remove the grant.
    click('grant')
    p.select_option('[name=grantDomain]','2')
    assert 'inkfold.example' not in p.locator('[name=member]').inner_text()
    p.select_option('[name=member]','3')
    save()
    assert p.evaluate("userBy(3).role==='Admin' && userBy(3).domain===2")
    click('preview:3')
    assert p.evaluate("currentAdmin().id===3 && data.domains.length===1")
    click('exitPreview')
    click('unassign:3')
    save()
    assert p.evaluate("userBy(3).role==='Member' && !enterDomain(3,true)")

    # Keep a copy of unrelated records to verify the preview merge.
    p.evaluate("""()=>{
      window.otherDomain=()=>JSON.stringify([data.users.filter(u=>u.domain===1),data.queue.filter(u=>u.domain===1),
       recordsFor(1),data.sessions,data.policies,data.forwarding.filter(r=>[61,63].includes(r.id))])
      window.beforeOther=otherDomain()
    }""")
    click('preview:7')
    assert p.evaluate("currentAdmin().id===7 && delegated.domain===2 && data.users.length===6")
    assert p.locator('#scopeId, [data-act="go:settings"], [data-act="go:admins"]').count()==0
    p.keyboard.press('/')
    p.fill('#lookup','Sofia')
    assert p.locator('#results button').count()==0
    p.keyboard.press('Escape')
    assert p.evaluate("""()=>{
      const before=JSON.stringify(data)
      for(const cmd of ['go:admins','go:settings','go:health','go:security','go:storage','go:domains',
       'dns:1','record:12','user:2','status:2','status:7','grant','unassign:7','preview:5',
       'retry:4812','discard:4807','policy:mfa','revoke:2','allQueues','reset']){
        act(cmd)
        if(dialog.open||view!=='overview'||delegated.domain!==2)throw Error(cmd)
      }
      setScope(1)
      history.pushState(null,'','#settings')
      dispatchEvent(new PopStateEvent('popstate'))
      if(view!=='overview'||scopeId!==2)throw Error('history or filter changed scope')
      const foreign=(command,fields={})=>{
        const form=document.createElement('form')
        form.dataset.form=command
        for(const [name,value] of Object.entries(fields)){
         const el=document.createElement('input')
         el.name=name;el.value=value;form.append(el)
        }
        submit(form)
      }
      for(const command of ['removeDomain:1','removeRecord:10','status:5','status:7','policy:tls',
       'reset','drop:4812','release:4807','unassign:7','grant','cleanup'])foreign(command)
      const f={limit:35,domain:2,local:'newuser',name:'Test'}
      foreign('user:0',{...f,role:'Admin'})
      foreign('user:0',{...f,domain:1})
      foreign('user:7',f)
      foreign('user:2',f)
      navigate('aliases')
      foreign('route:0',{local:'cross',domain:2,target:2})
      foreign('route:0',{local:'cross',domain:1,target:3})
      navigate('forwarding')
      foreign('route:0',{source:3,destination:'outside@external.example',approve:'on'})
      foreign('route:0',{source:7,destination:'leo@northwind.example'})
      return before===JSON.stringify(data)
    }""")
    go('users')
    csv=download('exportUsers')
    assert len(csv.splitlines())==7 and 'inkfold.example' not in csv
    click('user:7')
    assert not p.locator('dialog form').count()
    click('close')
    click('newUser')
    assert p.locator('dialog [name=role]').count()==0
    assert p.locator('dialog [name=domain] option').count()==1
    p.fill('dialog [name=name]','Northwind Member')
    p.fill('dialog [name=local]','newmember')
    save()
    go('queue')
    click('message:4809')
    click('retry:4809')
    go('delivery')
    csv=download('downloadMail')
    assert 'IMF-4809' in csv and 'IMF-4812' not in csv
    go('log')
    csv=download('exportLog')
    assert 'newmember@northwind.example' in csv and 'claire@northwind.example' in csv
    assert 'inkfold.example' not in csv
    click('exitPreview')
    assert p.evaluate("""()=>otherDomain()===beforeOther &&
      data.users.some(u=>u.local==='newmember'&&u.role==='Member'&&u.domain===2)&&
      !data.queue.some(r=>r.id===4809)&&data.delivery[0].id===4809""")
    click('preview:5')
    assert p.evaluate("data.users.every(u=>u.domain===1)&&data.log.every(e=>e[4]===1)&&!userBy(7)")
    go('users')
    click('user:1')
    assert not p.locator('dialog form').count()
    click('close')
    go('forwarding')
    assert 'vault.example' not in p.locator('main').inner_text()
    click('exitPreview')
    click('unassign:5')
    save()
    assert p.evaluate("!data.sessions.some(s=>s.user===5)&&!mayPreview(userBy(5))")
    # Fixed domain-only build has no callback or owner navigation.
    assert p.evaluate("""()=>{
       const ok=enterDomain(7,false)
       navigate('overview')
       act('exitPreview')
       return ok&&!delegated.merge&&delegated.domain===2&&!document.querySelector('[data-act=exitPreview]')
    }""")
    assert not p.errors,p.errors

with sync_playwright() as pw:
    b=chromium(pw)
    for w,h in [(1440,960),(390,844)]:
        p=open_demo(b,w,h)
        for night in [False,True]:
            role_checks(p,night)
            print('Access checks passed',w,'dark' if night else 'light',flush=True)
        p.close()
    b.close()
