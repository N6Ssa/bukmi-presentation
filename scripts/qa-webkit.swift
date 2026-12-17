// macOS browser smoke test. Usage: swift qa-webkit.swift URL WIDTH HEIGHT PNG [tests|hero|glyphs|try|zine|forms|forms-end|reduced]
import AppKit
import WebKit
let args=CommandLine.arguments
let baseURL=URL(string:args[1])!
let w=Double(args[2])!,h=Double(args[3])!,out=args[4],step=args.count>5 ? args[5] : "hero"
let app=NSApplication.shared;app.setActivationPolicy(.prohibited)
let config=WKWebViewConfiguration()
if step == "reduced" {config.userContentController.addUserScript(WKUserScript(source:"const originalMatchMedia=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:true,media:q,addEventListener(){},removeEventListener(){}}:originalMatchMedia(q);",injectionTime:.atDocumentStart,forMainFrameOnly:true))}
config.userContentController.addUserScript(WKUserScript(source:"window.qaErrors=[];addEventListener('error',e=>qaErrors.push(e.message));",injectionTime:.atDocumentStart,forMainFrameOnly:true))
let web=WKWebView(frame:NSRect(x:0,y:0,width:w,height:h),configuration:config)
let window=NSWindow(contentRect:web.frame,styleMask:[.borderless],backing:.buffered,defer:false);window.contentView=web;window.makeKeyAndOrderFront(nil)
class Delegate:NSObject,WKNavigationDelegate{
 func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!){

  DispatchQueue.main.asyncAfter(deadline:.now()+3){
   let js="""
   (()=>{
   const results={step:'\(step)',width:innerWidth,height:innerHeight,errors:qaErrors,overflow:document.documentElement.scrollWidth>innerWidth};
   results.alphabets=[...document.querySelectorAll('#glyphs .alphabet')].map(e=>e.textContent);results.count=results.alphabets.join('').length;
   results.headings=[...document.querySelectorAll('h2')].filter(e=>e.getBoundingClientRect().width).map(e=>[e.textContent,getComputedStyle(e).fontFamily]);
   results.loaded=document.body.dataset.loaded;results.fonts=[...document.fonts].map(f=>[f.family,f.status]);results.heroFont=getComputedStyle(document.querySelector('h1')).font;results.heroWidth=document.querySelector('h1').getBoundingClientRect().width;
   if('\(step)'==='tests'){
     const click=s=>document.querySelector(s).click();
     const samples=document.querySelector('#specimens');
     const panel=samples.querySelector('.specimens-panel');
     const start=samples.getBoundingClientRect().top+scrollY;
     const span=samples.offsetHeight-panel.offsetHeight;
     const words=['ЮГ','ЖИВО','ШУМ','БУМ','JOY','FOX','JUICY'];
     const go=position=>{
       scrollTo({top:position,behavior:'instant'});
       dispatchEvent(new Event('scroll'));
     };
     results.samples=[];
     for(const i of [0,1,2,3,4,5,6,5,4,3,2,1,0,6]){
       go(start+span*(i+.5)/words.length);
       const selected=samples.querySelector('figure[data-position=current]');
       if(!selected || selected.textContent!==words[i] || samples.querySelector('.is-current').textContent!==words[i])throw new Error('Wrong word at '+i);
       if(Math.abs(panel.getBoundingClientRect().top)>1)throw new Error('Specimen screen moved while scrolling');
       results.samples.push(selected.textContent);
     }
     go(start+span+120);
     if(panel.getBoundingClientRect().top>-110)throw new Error('Specimens did not release before tester');
     go(0);
     const t=document.querySelector('#type-text');t.value='ЛЕТО ЁЖ ABC xyz 012';t.dispatchEvent(new Event('input',{bubbles:true}));
     const sz=document.querySelector('#type-size');sz.value=120;sz.dispatchEvent(new Event('input'));
     const tr=document.querySelector('#type-tracking');tr.value=.075;tr.dispatchEvent(new Event('input'));
     const col=document.querySelector('#type-color');col.value='#800019';col.dispatchEvent(new Event('input'));
     click('[data-align=right]');click('[data-background=\"#9cc1e7\"]');
     results.tester={text:t.value,size:t.style.fontSize,tracking:t.style.letterSpacing,color:getComputedStyle(t).color,align:t.style.textAlign,bg:document.querySelector('#type-surface').style.backgroundColor,transform:getComputedStyle(t).textTransform};
     click('#type-reset');results.reset={text:t.value,size:t.style.fontSize,tracking:t.style.letterSpacing,align:t.style.textAlign};
     click('[data-zine-page=\"1\"]');results.zine={open:document.querySelector('#zine-dialog').open,title:document.querySelector('#zine-title').textContent,src:document.querySelector('#zine-large').getAttribute('src')};document.querySelector('#zine-dialog').close();
   }
   if('\(step)'==='forms'){const s=document.querySelector('#type-story');scrollTo({top:s.offsetTop+document.querySelector('#forms').offsetTop+(s.offsetHeight-innerHeight)*.205,behavior:'instant'});dispatchEvent(new Event('scroll'));}
   else if('\(step)'==='forms-end'){const s=document.querySelector('#type-story');scrollTo({top:document.querySelector('#forms').offsetTop+(s.offsetHeight-innerHeight)*.998,behavior:'instant'});dispatchEvent(new Event('scroll'));}
   else if('\(step)'==='reduced'){document.querySelector('#forms').scrollIntoView({behavior:'instant'});results.static=document.querySelector('#type-story').classList.contains('is-static')&&[...document.querySelectorAll('#specimens figure')].every(f=>getComputedStyle(f).opacity==='1'&&getComputedStyle(f).position==='static');}
   else if(!['hero','tests'].includes('\(step)'))document.querySelector('#\(step)').scrollIntoView({behavior:'instant'});
   if(results.overflow||results.errors.length||results.count!==69)throw new Error('Layout or script failure: '+JSON.stringify(results));
   if('\(step)'==='tests'&&(results.alphabets.length!==3||results.alphabets[0].length!==33||results.alphabets[1].length!==26||results.alphabets[2].length!==10||results.tester.size!=='120px'||results.tester.tracking!=='0.075em'||results.tester.align!=='right'||results.tester.color!=='rgb(128, 0, 25)'||results.tester.bg!=='rgb(156, 193, 231)'||results.reset.text!=='ЛЕТО ЁЖ ABC xyz 012'||!results.zine.open||!results.zine.src.endsWith('-2.jpg')))throw new Error('Interaction regression: '+JSON.stringify(results));
   if('\(step)'==='reduced'&&!results.static)throw new Error('Reduced motion must be static');
   return JSON.stringify(results);
   })();
   """
   web.evaluateJavaScript(js){result,error in
    print(result ?? "no result");if let error=error{print("JS ERROR",error);exit(1)}
    DispatchQueue.main.asyncAfter(deadline:.now()+1){
     let conf=WKSnapshotConfiguration();conf.rect=web.bounds;conf.snapshotWidth=NSNumber(value:min(w,800))
     web.takeSnapshot(with:conf){image,error in
      if let image=image,let tiff=image.tiffRepresentation,let rep=NSBitmapImageRep(data:tiff),let png=rep.representation(using:.png,properties:[:]){try? png.write(to:URL(fileURLWithPath:out));print("snapshot",out)}
      if let error=error{print(error)}
      app.terminate(nil)
     }
    }
   }
  }
 }
}
let delegate=Delegate();web.navigationDelegate=delegate
web.load(URLRequest(url:baseURL))
DispatchQueue.main.asyncAfter(deadline:.now()+25){print("TIMEOUT");exit(1)}
app.run()
