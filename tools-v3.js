window.setupMadar=function({client,projectURL,publishableKey,timeoutFetch,preload,msg}){
const by=id=>document.getElementById(id);
function make(tag,text,cls){let x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x}
function btn(text,fn,cls){let x=make('button',text,cls);x.type='button';x.onclick=fn;return x}
const dlg=make('dialog'),heading=make('h2'),content=make('div'),dialogTop=make('div',null,'row');
dlg.id='toolDialog';dialogTop.append(heading,btn('بستن ×',()=>dlg.close()));dlg.append(dialogTop,content);document.body.append(dlg);dlg.onclose=()=>content.replaceChildren();
function openTool(t){heading.textContent=t;content.replaceChildren();if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
let themeButton=btn('',()=>{let light=!document.documentElement.classList.contains('light');applyTheme(light);try{localStorage.setItem('madarMode',light?'light':'dark')}catch{}});
function applyTheme(light){document.documentElement.classList.toggle('light',light);themeButton.textContent=light?'☾ تیره':'☀ روشن';document.querySelector('meta[name=theme-color]').content=light?'#f4f6fb':'#191c36'}
applyTheme(document.documentElement.classList.contains('light'));
let install=btn('نصب و آفلاین',()=>{
 openTool('نصب مدار');
 content.append(make('p',matchMedia('(display-mode:standalone)').matches?'برنامه در حالت مستقل باز شده.':'در Chrome از منوی مرورگر «Install app» و در Safari آیفون از Share و سپس Add to Home Screen استفاده کن.'));
 if(window.installEvent)content.append(btn('نصب روی دستگاه',async e=>{await window.installEvent.prompt();window.installEvent=null;e.target.remove()},'primary'));
 const status=make('p','در حال بررسی ذخیرهٔ درس‌ها…');content.append(status,make('p','بدون اینترنت از صفحهٔ ورود، مطالعهٔ آفلاین رو انتخاب کن. تمرین‌ها، فلش‌کارت و ترمینال در دسترس‌اند. تغییرات این حالت موقتی‌اند و وارد حساب نمی‌شن. لینک‌های بیرونی اینترنت می‌خوان.'));
 if(!navigator.serviceWorker)status.textContent='مرورگر از ذخیرهٔ آفلاین پشتیبانی نمی‌کنه.';
 else {let timer=setTimeout(()=>status.textContent='دانلود کامل نشده. با اتصال اینترنت صفحه رو دوباره باز کن.',10000);navigator.serviceWorker.ready.then(async()=>{clearTimeout(timer);const cache=await caches.open('madar-v3-01');status.textContent=(await cache.keys()).length===12?'✓ درس‌ها برای مطالعهٔ آفلاین آماده‌اند.':'ذخیرهٔ آفلاین هنوز کامل نیست.'}).catch(()=>status.textContent='دریافت فایل‌ها ناموفق بود.')}
});
const tray=make('div',null,'toolTray');tray.append(themeButton,install);by('statusText').before(tray);
function passwordDialog(action){
 const reset=action==='reset',issue=action==='issue';openTool(reset?'بازیابی رمز عبور':issue?'دریافت کد بازیابی':'تغییر رمز عبور');
 const form=make('form'),msg=make('p');msg.setAttribute('role','status');
 function field(label,type,auto){let wrap=make('label',label),x=make('input');x.type=type;x.dir='ltr';x.required=true;x.autocomplete=auto;wrap.append(x);form.append(wrap);return x}
 content.append(make('p',reset?'کدی که قبلاً در بخش حساب گرفتی فقط یک بار کار می‌کنه. بدون کد یا دسترسی به حساب، بازیابی خودکار ممکن نیست.':issue?'کد برای یک سال و یک بار معتبره. صدور کد تازه، کد قبلی رو باطل می‌کنه. کد رو در مدیر رمز نگه دار.':'بعد از تغییر رمز، کد بازیابی قبلی باطل می‌شه. یک کد جدید بگیر.'));
 let name=reset?field('نام کاربری','text','username'):null,old=field(reset?'کد بازیابی':'رمز فعلی','password',reset?'off':'current-password'),next=issue?null:field('رمز جدید، حداقل ۱۲ کاراکتر','password','new-password'),confirm=issue?null:field('تکرار رمز جدید','password','new-password');
 const submit=make('button',issue?'ساخت کد بازیابی':'ثبت رمز جدید','primary');submit.type='submit';form.append(submit,msg);content.append(form);
 form.onsubmit=async e=>{
 e.preventDefault();if(!issue&&(next.value!==confirm.value||next.value.length<12||new TextEncoder().encode(next.value).length>72)){msg.textContent='دو رمز باید یکسان و بین ۱۲ کاراکتر و ۷۲ بایت باشن.';return}
 submit.disabled=true;msg.textContent='در حال بررسی…';
 try{
 let session=reset?null:(await client.auth.getSession()).data.session;
 let username=reset?name.value.trim().toLowerCase():session.user.email.split('@')[0];
 let headers={apikey:publishableKey,'Content-Type':'application/json'};if(session)headers.Authorization='Bearer '+session.access_token;
 const r=await timeoutFetch(projectURL+'/functions/v1/madar-recovery',{method:'POST',headers,body:JSON.stringify({action,username,current:reset?undefined:old.value,code:reset?old.value.trim().toLowerCase():undefined,password:next?.value})},18000);
 if(!r.ok){msg.textContent=r.status>=500?'سرویس پاسخ نداد. وضعیت ورود رو بررسی کن.':'اطلاعات تأیید نشد. نام، رمز یا اعتبار کد رو بررسی کن.';return}
 let json=await r.json();form.reset();if(!dlg.open||!form.isConnected)return;
 form.replaceChildren(make('p',issue?'این کد فقط همین بار نمایش داده می‌شه.':'رمز تغییر کرد. برای ورود بعدی از رمز جدید استفاده کن.'));
 if(issue){let out=make('textarea');out.dir='ltr';out.readOnly=true;out.value=json.code;form.append(out,btn('کپی کد',async ev=>{try{await navigator.clipboard.writeText(out.value);ev.target.textContent='کپی شد'}catch{out.select()}}))}
 if(action==='change'){await client.auth.signOut({scope:'local'});form.append(btn('ورود مجدد',()=>location.reload(),'primary'));dlg.onclose=()=>location.reload()}
 if(reset)by('accountEmail').value=username;
 }catch{msg.textContent='اتصال ناموفق بود. وضعیت حساب رو بررسی کن.'}finally{submit.disabled=false}
 }
}
tray.append(btn('رمزم رو فراموش کردم',()=>passwordDialog('reset')));
const offline=btn('مطالعهٔ آفلاین',async()=>{
 if(!by('account')||by('account').querySelector('fieldset').disabled)return;
 offline.disabled=true;let lessons=await preload();if(!lessons){msg.textContent='برای اولین بار باید با اینترنت درس‌ها رو دریافت کنی.';offline.disabled=false;return}
 window.readOnlyStudy=true;window.initialProgress=undefined;window.queueProgress=()=>by('saved').textContent='موقت • بدون ذخیره';by('exitAccount').textContent='بازگشت به ورود';by('exitAccount').onclick=()=>location.reload();
 const notice=make('p','مطالعهٔ آفلاین • تغییرات این جلسه موقتی‌اند و با بستن صفحه از بین می‌رن.','offlineNotice');document.querySelector('main').prepend(notice);
 document.querySelector('button[onclick*="backup.showModal"]').hidden=true;
 launch(lessons)
});
tray.append(offline);
function launch(lessons){
 const script=document.createElement('script');script.textContent=lessons+'\n;'+by('courseSource').textContent;
 document.body.append(script);by('account').remove();document.documentElement.classList.remove('locked');
 const strip=make('div',null,'toolTray');strip.append(btn('فلش‌کارت',flashcards),btn('ترمینال لینوکس',terminal),themeButton,install);
 if(!window.readOnlyStudy)strip.append(btn('رمز و بازیابی',()=>{openTool('امنیت حساب');content.append(make('p','پیش از فراموشی رمز، یک کد بازیابی بگیر و جدا از مرورگر نگه دار.'),btn('دریافت کد بازیابی',()=>passwordDialog('issue'),'primary'),btn('تغییر رمز',()=>passwordDialog('change')))}));
 document.querySelector('.learnPanel').after(strip);
}
function flashcards(){
 openTool('فلش‌کارت اصطلاحات');
 const terms=Object.keys(book).filter(k=>Array.isArray(book[k])&&book[k][0]),toolbar=make('div',null,'toolTray'),search=make('input'),filter=make('select'),card=make('div',null,'flipCard'),nav=make('div',null,'toolTray');
 search.placeholder='جست‌وجوی اصطلاح…';search.setAttribute('aria-label','جست‌وجوی فلش‌کارت');filter.setAttribute('aria-label','انتخاب دسته');
 for(let s of ['همه','جدید','تمرین بیشتر','بلدم'])filter.add(new Option(s,s));toolbar.append(search,filter);content.append(toolbar,card,nav);
 let deck=[],i=0;if(!state.cards||typeof state.cards!=='object'||Array.isArray(state.cards))state.cards={};
 function build(){let q=search.value.trim().toLowerCase();deck=terms.filter(t=>(t+' '+book[t].join(' ')).toLowerCase().includes(q)&&(!filter.selectedIndex||(state.cards[t]||'جدید')===filter.value));i=0;draw()}
 function draw(){card.replaceChildren();nav.replaceChildren();if(!deck.length){card.textContent='کارتی در این دسته پیدا نشد.';return}
 const term=deck[i];card.append(make('small',f(i+1)+' از '+f(deck.length)+' • '+(state.cards[term]==='بلدم'?'بلدم':state.cards[term]==='تمرین بیشتر'?'تمرین بیشتر':'جدید')),make('h2',term));
 card.append(btn('دیدن معنی و مثال',e=>{e.target.remove();card.append(make('p',book[term][0]),make('p',book[term][1]||'','muted'));for(const verdict of ['تمرین بیشتر','بلدم'])card.append(btn(verdict,()=>{state.cards[term]=verdict;save();if(filter.selectedIndex&&filter.value!==verdict)deck.splice(i,1);else i++;i=i%(deck.length||1);draw()},verdict==='بلدم'?'primary':''))},'primary'));
 nav.append(btn('قبلی',()=>{i=(i+deck.length-1)%deck.length;draw()}),btn('تصادفی',()=>{i=Math.floor(Math.random()*deck.length);draw()}),btn('بعدی',()=>{i=(i+1)%deck.length;draw()}))}
 search.oninput=filter.onchange=build;build()
}
function terminal(){
 openTool('ترمینال تمرینی لینوکس');
 const screen=make('pre'),form=make('form'),input=make('input'),examples=make('div',null,'toolTray');
 screen.className='screen';screen.dir=input.dir='ltr';input.placeholder='help';input.autocomplete='off';input.maxLength=250;input.required=true;
 form.append(input,btn('اجرا',()=>form.requestSubmit()));content.append(make('p','محیط مجازی و موقت است. هیچ دستوری روی دستگاه اجرا نمی‌شود. تمرین کن که خطاهای فایل گزارش را پیدا کنی.'),screen,form,examples);
 let cwd='/home/student',files=new Map([['/',null],['/home',null],[cwd,null],['/tmp',null],['/var',null],['/var/log',null],['/var/log/app.log','INFO start\nERROR timeout\nINFO ready\nERROR database'],[cwd+'/hello.txt','Welcome to Madar']]),history=[],pos=0;
 function path(s){let parts=[];for(let x of (s.startsWith('/')?s:cwd+'/'+s).split('/'))if(x==='..')parts.pop();else if(x&&x!=='.')parts.push(x);return '/'+parts.join('/')}
 function read(x){if(typeof files.get(path(x))!=='string')throw Error('Not a file: '+x);return files.get(path(x))}
 function write(x,v){let p=path(x);if(files.get(p)===null||files.get(p.slice(0,p.lastIndexOf('/'))||'/')!==null||files.size>200||v?.length>5000)throw Error('Invalid path or size');files.set(p,v)}
 function run(cmd,stdin){
 let [c,...a]=cmd.trim().split(/\s+/),x=a[0],y=a[1],p=path(x||'.');
 switch(c){
 case 'help':return 'pwd • ls [path] • cd [path] • whoami • mkdir • touch • cp • mv • rm • echo text > file • cat • grep word file • wc -l • history • clear';
 case 'pwd':return cwd;case 'whoami':return 'student';case 'history':return history.join('\n');case 'clear':screen.textContent='';return '';
 case 'ls':if(files.get(p)!==null)throw Error('Not a directory');return [...files.keys()].filter(k=>k!==p&&(k.slice(0,k.lastIndexOf('/'))||'/')===p).map(k=>k.split('/').pop()+(files.get(k)===null?'/':'')).join('  ');
 case 'cd':if(!x||x==='~')p='/home/student';if(files.get(p)!==null)throw Error('Not a directory');cwd=p;return '';
 case 'echo':{let j=a.indexOf('>');if(j<0)return a.join(' ');if(!a[j+1])throw Error('Missing filename');write(a[j+1],a.slice(0,j).join(' '));return ''}
 case 'wc':{let t=y?read(y):x&&x!=='-l'?read(x):stdin;return String(t?t.split('\n').length:0)}
 default:if(!x)throw Error('Try help');
 if(c==='cat')return read(x);if(c==='grep')return (y?read(y):stdin).split('\n').filter(l=>l.includes(x)).join('\n');
 if(c==='mkdir'&&!files.has(p))write(x,null);else if(c==='touch'){if(!files.has(p))write(x,'')}else if(c==='rm'){read(x);files.delete(p)}else if(['cp','mv'].includes(c)&&y&&p!==path(y)){write(y,read(x));if(c==='mv')files.delete(p)}else throw Error('Try help');return ''
 }}
 form.onsubmit=e=>{e.preventDefault();let line=input.value.trim();if(!line)return;input.value='';history.push(line);pos=history.length;screen.textContent+='\n'+cwd+' $ '+line+'\n';try{screen.textContent+=line.split('|').reduce((s,c)=>run(c,s),'')}catch(err){screen.textContent+=err.message}screen.textContent=screen.textContent.slice(-12000);screen.scrollTop=screen.scrollHeight;input.focus()};
 input.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pos=Math.min(history.length,Math.max(0,pos+(e.key==='ArrowUp'?-1:1)));input.value=history[pos]||''}};
 for(let s of ['help','ls','cat hello.txt','grep ERROR /var/log/app.log | wc -l'])examples.append(btn(s,()=>{input.value=s;form.requestSubmit()}));screen.textContent='student@madar:~ $ help';input.focus()
}
return launch
}
