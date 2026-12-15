from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 a=b.new_page(viewport={'width':320,'height':844})
 errors=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 a.on('dialog',lambda d:(print(d.message),d.accept()))
 a.route("https://pace.invalid/**", lambda r:r.fulfill(path="app/assets/"+urlsplit(r.request.url).path.lstrip("/")))
 a.goto("https://pace.invalid/index.html")
 a.wait_for_timeout(300)
 print(errors)
 a.set_default_timeout(1500)
 def click(t):
  target=a.get_by_text(t,exact=True).last
  target.evaluate("""el=>{if(document.querySelector('nav')&&el.closest('main')&&el.getBoundingClientRect().bottom>document.querySelector('nav').getBoundingClientRect().top)el.scrollIntoView({block:'center'})}""")
  target.click()
 def js(s):return a.evaluate(s)
 # Food shortcuts use synthetic journal data.
 js("""window.menuDay=shift(today(),-1); db.days[menuDay]={food:[
  {name:'Dal · 150 g',meal:'Dinner',kcal:240,p:15,c:30,f:6}],logs:[],water:0};go(1)""")
 a.locator('main button[onclick="addFood()"]').click()
 assert a.get_by_role('heading',name='Recent foods').is_visible()
 click('Repeat last meal')
 assert a.locator('.mealPick input').is_checked()
 assert '15P' in a.locator('.mealPick').inner_text()
 click('Copy selected')
 assert js("D().food.length===1 && D().food[0].p===15")
 click('Undo')
 assert js("D().food.length===0")
 a.locator('main button[onclick="addFood()"]').click()
 click('Repeat last meal')
 click('Copy selected')
 a.locator('main button[onclick="addFood()"]').click()
 click('Repeat last meal')
 js("window.confirm = message => { window.duplicateWarning=message; return false }")
 click('Copy selected')
 assert js("D().food.length===1 && duplicateWarning.includes('already logged')")
 js("closeSheet();openLibrary('dish');window.firstFoodRow=document.querySelector('#libList .actionRow')")
 click('Show more')
 assert js("firstFoodRow===document.querySelector('#libList .actionRow') && document.querySelectorAll('#libList .actionRow').length===40")
 # Interruption must return a finger-following row to its starting position.
 js("""window.swipeRow=firstFoodRow;
 window.swipeEvent=(type,x,y)=>swipeRow.querySelector('.actionFront button').dispatchEvent(
  new PointerEvent(type,{bubbles:true,isPrimary:true,pointerId:11,button:0,clientX:x,clientY:y}));
 swipeEvent('pointerdown',240,30);swipeEvent('pointermove',170,35)""")
 a.wait_for_function("swipeRow.classList.contains('actionsDragging')")
 assert js("parseFloat(swipeRow.style.getPropertyValue('--row-shift'))===-70")
 js("swipeEvent('pointercancel',170,35)")
 assert js("!swipeRow.classList.contains('actionsDragging') && !swipeRow.classList.contains('actionsOpen')")
 js("swipeEvent('pointerdown',240,30);swipeEvent('pointermove',225,95);swipeEvent('pointerup',225,95)")
 assert js("!swipeRow.classList.contains('actionsDragging') && !swipeRow.classList.contains('actionsOpen')")
 # Keep a long list connected and inaccessible while viewing a scrolled row.
 js("library.limit=120;filterLibrary(true)")
 middle=a.locator('#libList .catalogItem').nth(32)
 middle.scroll_into_view_if_needed()
 long_scroll=js('dlg.scrollTop')
 middle.click()
 assert a.locator('.dishHero').is_visible()
 assert js("document.querySelector('#libList').closest('.parkedSheet').inert")
 assert not a.get_by_role('searchbox',name='Search').count()
 js("backPage();if(document.querySelector('.dishHero'))backPage()")
 a.wait_for_function("!document.querySelector('.dishHero')")
 assert abs(js('dlg.scrollTop')-long_scroll)<4
 assert middle.evaluate('el=>el===document.activeElement')
 a.fill('#libSearch','dosa')
 item=a.locator('#libList .catalogItem').first
 item.scroll_into_view_if_needed()
 before=js("window.openedFoodRow=document.querySelector('#libList .catalogItem');dlg.scrollTop")
 item.click()
 assert a.locator('.dishHero').is_visible()
 js("backPage();if(document.querySelector('.dishHero'))backPage()")
 a.wait_for_function("!document.querySelector('.dishHero') && !!document.querySelector('#libList')")
 assert abs(js('dlg.scrollTop')-before)<4
 assert js("openedFoodRow===document.querySelector('#libList .catalogItem')")
 a.emulate_media(reduced_motion='reduce')
 item.click()
 assert a.locator('.dishHero').is_visible()
 js('backPage()')
 assert a.locator('#libList').is_visible()
 item.click()
 click('Add to diary')
 assert js("D().food.length===2")
 click('Undo')
 assert js("D().food.length===1")
 assert js("document.documentElement.scrollWidth<=320")
 # Workout history suggests the last set; a new set leaves the earlier one intact.
 js("""closeSheet(); db.days[menuDay].sets=[{name:'Pushups',kg:2.5,reps:14}];
 D().plan={name:'Test workout',min:20,type:'Strength',moves:['Pushups']};go(2)""")
 click('My routines')
 assert a.get_by_role('heading',name='My routines').is_visible()
 click('Add custom workout')
 a.fill('#activity','Saved for later')
 a.fill('#workoutSearch','Pushups')
 a.locator('#workoutChoices input').first.check()
 assert not a.get_by_role('button',name='Schedule workout').count()
 click('Save to My workouts')
 assert a.get_by_role('heading',name='My routines').is_visible()
 assert js("D().plan.name==='Test workout' && workoutIds().some(id=>templateAt(id).name==='Saved for later')")
 js("closeSheet()")
 click('Workout details')
 assert a.locator('.workoutDetailHero').is_visible()
 js('backPage()')
 assert not a.locator('dialog').is_visible()
 click('Start workout')
 click('Resume workout')
 assert a.locator('.workoutSetForm input[name=reps]').input_value()=='14'
 assert a.locator('.workoutSetForm input[name=kg]').input_value()=='2.5'
 a.locator('.workoutSetForm input[name=reps]').fill('12')
 click('Log set')
 assert js("D().sets[0].reps===12 && get(menuDay).sets[0].reps===14")
 # Keep conversations separate and restore their history after reload.
 js("""go(8);db.coachChat=[{role:'user',text:'An earlier conversation'}];render()""")
 click('New chat')
 assert not a.get_by_text('An earlier conversation',exact=True).count()
 a.reload()
 js('go(8)')
 click('History')
 a.get_by_role('button',name='An earlier conversation',exact=False).click()
 assert a.locator('.chatBubble').inner_text().endswith('An earlier conversation')
 click('Attach photo')
 with a.expect_file_chooser() as chooser:
  click('Upload photo')
 assert chooser.value.element.get_attribute('id')=='chatUpload'
 click('Attach photo')
 with a.expect_file_chooser() as chooser:
  click('Take photo')
 assert chooser.value.element.get_attribute('capture')=='environment'
 js("window.confirm = message => {window.clearWarning=message;return false}")
 click('History')
 click('Clear current chat')
 assert js("coachMessages().length===1 && clearWarning.includes('Clear this chat')")
 js("""window.confirm = () => true""")
 click('Clear current chat')
 assert js('coachMessages().length===0')
 js("""db.coachRecordAccess=Object.fromEntries(coachRecordChoices.map(([key])=>[key,false]));render()""")
 assert '0 of 5' in a.locator('#coachAccessSummary').inner_text()
 # Scroll up while streaming and check that a new chunk keeps the reading position.
 js("""db.coachChat=Array.from({length:24},(_,i)=>({role:'coach',text:'Older message '+i}));
 pending={chat:true,id:'synthetic',kind:'coach',rawStream:'',results:[]};render();$('#chatHistory').scrollTop=14;
 aiStreamChunk(JSON.stringify({id:'synthetic',value:'{"text":"Live words'}));""")
 assert a.locator('.coachLiveText').inner_text()=='Live words'
 assert js("$('#chatHistory').scrollTop===14")
 js("""pending=null;render()""")
 for message in ["I have an Indian diet. How can my carbs be less? Can I eat egg whites?",
                 "I am 16. Review yesterday’s diet, macros, steps and activity. How can I lose fat?",
                 "Show my food diary for yesterday and help me eat better"]:
  assert js("!diaryNavigation("+repr(message)+")")
 assert js("diaryNavigation('Show my food diary for yesterday')===shift(today(),-1)")
 # Exercise both native bridge entry points with synthetic streaming chunks.
 js("""resetCoachChat([]); window.hotfixCalls=[];
 window.Phone={askNvidiaStream:(...args)=>hotfixCalls.push(['NIM',...args]),
 askStream:(...args)=>hotfixCalls.push(['Gemini',...args])};
 nvidiaKey='nvapi-synthetic'; sessionKey='synthetic';
 D().food=[{name:'Synthetic dal',meal:'Lunch',kcal:260,p:13,c:32,f:8}];render()""")
 for provider,bridge in [('NVIDIA NIM','NIM'),('Gemini','Gemini')]:
  js(f"db.aiProvider={provider!r};render()")
  for question,shared in [('What do i do about my calories',True),
                          ('And what about protein?',True),
                          ('What do i do about my calories',False),
                          ('Any advice on my daily calorie intake?',False),
                          ('How should I manage my calories?',True)]:
   a.locator('#coachAccessSummary').click()
   a.locator('#readLogs').set_checked(shared)
   a.fill('#chatText',question)
   click('Send')
   assert js(f"pending && hotfixCalls.at(-1)[0]==={bridge!r} && hotfixCalls.at(-1)[1]===pending.id")
   assert js("pending.results.some(r=>r.panel==='food')") == shared, (provider,question,js("({day,today:today(),access:pending.access})"))
   assert js("hotfixCalls.at(-1).some(value=>typeof value==='string' && value.includes('Synthetic dal'))") == shared
   js("""aiStreamChunk(JSON.stringify({id:pending.id,value:'{"nutritionSources":[],"text":"Start with regular meals'}))""")
   assert a.locator('.coachLiveText').inner_text()=='Start with regular meals'
   ending=' and adjust based on your needs.'
   if shared:ending+=' Your Synthetic dal is part of the logged total.'
   a.evaluate("""ending=>{
    aiStreamChunk(JSON.stringify({id:pending.id,value:ending+'" }'}))
    aiStreamDone(JSON.stringify({id:pending.id,value:pending.rawStream}))
   }""",ending)
   assert 'adjust based on your needs' in a.locator('.coachBubble').last.inner_text()
   if shared:
    assert a.locator('.coachBubble').last.get_by_role('button',name='Open food diary').is_visible()
    assert 'Typical estimate' not in a.locator('.coachBubble').last.inner_text()
    assert js("coachMessages().at(-1).sources.some(s=>s.startsWith('Food diary'))")
  a.fill('#chatText','Can you help with dinner?')
  click('Send')
  js("""aiStreamFailure(JSON.stringify({id:pending.id,value:"Provider unavailable."}))""")
  assert 'To retry' in a.locator('.coachBubble').last.inner_text()
  assert a.locator('#chatText').input_value()=='Can you help with dinner?'
  # A tool request for unshared data returns an error and the model still finishes.
  a.locator('#coachAccessSummary').click()
  a.uncheck('#readLogs')
  a.fill('#chatText','How much did I eat? What would help next?')
  click('Send')
  js("""aiStreamDone(JSON.stringify({id:pending.id,value:JSON.stringify({read:[{panel:'food'}]})}))""")
  a.wait_for_function("pending.results.some(r=>r.error==='Panel unavailable')")
  assert js("!hotfixCalls.at(-1).some(value=>typeof value==='string' && value.includes('Synthetic dal'))")
  js("""aiStreamDone(JSON.stringify({id:pending.id,value:JSON.stringify({text:'I can offer general guidance while the log is unavailable.'})}))""")
  assert 'general guidance' in a.locator('.coachBubble').last.inner_text()
  assert 'Panel unavailable' in a.locator('.coachBubble').last.inner_text()
 # Revoking record sharing also discards the in-flight reply and prevents more lookups.
 a.locator('#coachAccessSummary').click()
 a.check('#readLogs')
 a.fill('#chatText','What do i do about my calories')
 click('Send')
 a.locator('#coachAccessSummary').click()
 a.uncheck('#readLogs')
 assert js("pending.discard && !document.querySelector('#readLogs').checked")
 js("aiStreamDone(JSON.stringify({id:pending.id,value:JSON.stringify({text:'Discard this synthetic reply.'})}))")
 assert a.get_by_text('Discard this synthetic reply.').count()==0
 js("window.beforeNav=hotfixCalls.length")
 a.fill('#chatText','Open food diary')
 click('Send')
 assert js("page===1 && hotfixCalls.length===beforeNav")
 js("go(8);nvidiaKey='';sessionKey=''")
 a.fill('#chatText','Can you help me with my calories?')
 click('Send')
 assert a.get_by_text('Check your AI settings, then tap Send to retry.',exact=False).is_visible()
 assert a.locator('#chatText').input_value()=='Can you help me with my calories?'
 assert not errors,errors
 print('320px Food repeat, duplicate protection and Undo; reversible card navigation; Train resume and prefill; Coach history and attachments, scroll and mixed routing passed')
 b.close()
