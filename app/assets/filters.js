function filters(){
 return {sites:[],when:'always',from:'21:00',to:'07:00',...JSON.parse(window.Phone?.filters?.()||localStorage.filters||'{}')}
}
function storeFilters(changes){
 const f={...filters(),...changes}
 for(const k of ['available','active','running','scheduled'])delete f[k]
 if(window.Phone?.saveFilters)Phone.saveFilters(JSON.stringify(f))
 else localStorage.filters=JSON.stringify(f)
 commit('Rules saved')
}
function featureRow(icon,name,note,action){
 return btn('<span class="symbol">'+I(icon)+'</span><span class="fill"><span>'+esc(name)+'</span><br><small>'+esc(note)+'</small></span>'+I('chevron-right'),action,'item full left')
}
function blockShortcut(){
 const s=guardInfo()
 return btn(I('alarm-clock')+'<span class="fill">Block distractions<br><small>'+esc(s.enabled?s.selected.length+' apps selected':'App limits, Shorts & sites')+'</small></span>'+I('chevron-right'),'deskTab=4;render();scrollTo(0,0)','card full left')
}
function blockDesk(){
 const f=filters(),s=guardInfo(),mode=f.when==='focus'?'Focus & strict hours':f.when==='off'?'Off':'Always'
 const video=[f.lectures?'YouTube app':f.shorts?'Shorts':'',f.reels?'Reels':''].filter(Boolean).join(' + ')
 const requested=f.when!=='off'&&(video||f.sites.length)
 const enabled=f.available&&f.running
 const status=!f.available?'Reader only':f.when==='off'?'Filtering off':!requested?'No filters selected':!enabled?'Needs setup':f.active?'Filtering now':'Ready for focus'
 return '<section class="card">'+featureRow('alarm-clock','Distraction apps',s.enabled?s.selected.length+' apps · '+s.left+' emergency passes left':'Set up time prompts','guardSheet()')+
 featureRow('moon','Strict schedule',f.schedule?f.from+' – '+f.to+(f.weekdays?' · Weekdays':' · Daily'):'Set recurring quiet hours','scheduleFilters()')+'</section>'+
 head(f.available?'Shorts & websites':'Study reader',mode,'filterMode()')+
 '<section class="card">'+(f.available?featureRow('play','YouTube & Instagram',video||'Choose which feeds to block','chooseFeeds()'):readerControls(f))+
 featureRow('bookmark','Website rules',f.sites.length?(f.only?'Allow only ':'Block ')+f.sites.length+' sites':'Add domains or choose a list','webRules()')+
 featureRow('book-open','Study library',listFor('sites').length+' saved sites and lectures','resourcesSheet()')+'</section>'+
 '<section class="card stack"><h3>'+status+'</h3>'+
 (f.available?btn(enabled?'Manage filter access':'Set up Android filtering','filterAccess()',requested&&!enabled?'primary':'soft'):'')+'<small>'+(f.available?'Android filtering is experimental. It depends on visible player controls and address bars in Chrome, Brave, Edge, Firefox and Samsung Internet.':'This edition applies site rules in the Pace reader. Filtering other apps requires the full edition.')+'</small></section>'
}
function readerControls(f){
 const active=f.active&&f.shorts&&f.reels
 return '<div class="stack"><h3>Shorts & Reels</h3><small>Inside Pace only. Open the websites here to filter short-video links. The separate apps stay unchanged. Some videos may still appear in feeds.</small>'+
 (active?'<b>Both link filters active</b>':btn('Block both in reader','enableReaderFeeds()','primary'))+
 featureRow('play','Reader filters',[(f.shorts?'Shorts':''),(f.reels?'Reels':'')].filter(Boolean).join(' + ')||'Choose feeds','readerOptions()')+
 '<div class="grid">'+btn('YouTube web','readerWeb(true)','soft')+btn('Instagram web','readerWeb(false)','soft')+'</div></div>'
}
function enableReaderFeeds(){
 const f=filters()
 if(f.when!=='always'&&!confirm('Switch video and website rules to Always?'))return
 storeFilters({shorts:true,reels:true,lectures:false,when:'always'})
}
function readerOptions(){
 const f=filters()
 sheet('Reader filters',toggle('shorts','Block YouTube Shorts',f.shorts)+toggle('reels','Block Instagram Reels',f.reels)+
 '<small>Uses the timing shown beside Study reader. Only links opened inside Pace are checked.</small>'+
 btn('Save reader filters','storeFilters({shorts:$("#shorts").checked,reels:$("#reels").checked,lectures:false})','primary'))
}
function readerWeb(youtube){
 const url=youtube?'https://m.youtube.com/':'https://www.instagram.com/'
 if(!window.Phone?.studyReader)return toast('Open on Android')
 if(Phone.readerBlocked(url))return alert('Your website rules block this site. Check Website rules first.')
 Phone.studyReader(url,'')
}
function filterAccess(){
 sheet('Android filtering','<p>For selected rules, Android Accessibility lets Pace inspect player identifiers in YouTube and Instagram and read the visible address in supported browsers. It goes back or home when a rule matches.</p><small>Android grants broad screen access. Pace checks these elements on your phone and does not save browsing history or send it to a server. You can disable the service anytime.</small><p>In Accessibility, choose <b>Pace · Shorts and websites</b>. If your phone restricts the service, use the study reader instead.</p>'+
 btn('Open Accessibility','closeSheet();Phone.openFilterSettings()','primary')+btn('Keep using reader only','closeSheet()','soft'))
}
function filterMode(){
 const modes=['Always','During focus & strict hours','Off']
 sheet('When to filter',select('filterMode','Short videos & sites',modes,modes[['always','focus','off'].indexOf(filters().when)])+'<small>App time limits have a separate on/off control in Distraction apps.</small>'+
 btn('Save timing','storeFilters({when:["always","focus","off"][$("#filterMode").selectedIndex]})','primary'))
}
function chooseFeeds(){
 const f=filters(),a=['Allow YouTube','Block Shorts','Saved lectures only']
 sheet('Video filters',select('youtube','YouTube app',a,a[f.lectures?2:f.shorts?1:0])+toggle('reels','Block Instagram Reels',f.reels)+
 '<small>Saved lectures only closes the YouTube app. Open saved watch links from Study library. Some videos do not allow embedded playback. Detection in external apps requires Android filtering and may miss some feeds.</small>'+
 btn('Save video rules','saveFeeds()','primary'))
}
function saveFeeds(){
 const mode=$('#youtube').selectedIndex
 storeFilters({lectures:mode===2,shorts:mode>0,reels:$('#reels').checked})
}
function webRules(){
 const f=filters()
 sheet('Website rules',select('webMode','List type',['Block these sites','Allow only these sites'],f.only?'Allow only these sites':'Block these sites')+
 '<label>Domains, one per line<textarea rows="6" id="domains" placeholder="example.com">'+esc(f.sites.join('\n'))+'</textarea></label>'+
 '<div class="grid">'+btn('+ Social sites',"addSites('instagram.com facebook.com reddit.com x.com tiktok.com snapchat.com')",'soft')+btn('+ Streaming',"addSites('netflix.com twitch.tv primevideo.com disneyplus.com')",'soft')+'</div>'+
 '<small>Includes subdomains. An empty list turns off website limits. The Pace reader checks these rules locally. Other supported browsers require Android filtering.</small>'+
 btn('Save site rules','saveSites()','primary'))
}
function addSites(raw){
 if($('#webMode').selectedIndex===1&&!confirm('Allow these sites in your study list?'))return
 $('#domains').value=[...new Set((val('domains')+' '+raw).trim().split(/\s+/))].join('\n')
}
function domainList(text){
 return [...new Set(text.split(/[\s,]+/).filter(Boolean).map(raw=>{
  const url=new URL(raw.includes('://')?raw:'https://'+raw)
  const host=url.hostname.toLowerCase().replace(/^www\./,'').replace(/\.$/,'')
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password||!host.includes('.')||!/^[a-z0-9.-]+$/.test(host)||host.includes('..'))throw Error('Check the domain '+raw)
  return host
 }))]
}
function saveSites(){
 try{
  const sites=domainList(val('domains'))
  if(sites.length>300)return alert('Use up to 300 sites.')
  storeFilters({sites,only:sites.length>0&&$('#webMode').selectedIndex===1})
 }catch(e){alert('Use valid website addresses such as example.com.')}
}
function scheduleFilters(){
 const f=filters()
 sheet('Strict schedule',select('frequency','Repeat',['Off','Every day','Weekdays'],!f.schedule?'Off':f.weekdays?'Weekdays':'Every day')+
 '<div class="grid">'+input('blockStart','From',f.from,'time')+input('blockEnd','Until',f.to,'time')+'</div>'+
 '<small>Overnight schedules use the starting day. During these hours, selected distractions require an emergency pass if time prompts are on. Video and site rules set to focus hours also apply.</small>'+
 btn('Save schedule','saveSchedule()','primary'))
}
function saveSchedule(){
 const from=val('blockStart'),to=val('blockEnd'),mode=$('#frequency').selectedIndex
 if(mode&&(!from||!to||from===to))return alert('Choose different start and end times.')
 storeFilters({from,to,schedule:mode>0,weekdays:mode===2})
}
