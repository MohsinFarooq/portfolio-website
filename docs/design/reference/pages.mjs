import fs from 'fs';import {createRequire} from 'module';
const rq=createRequire(new URL('../../../package.json',import.meta.url));const si=rq('react-icons/si'),fa=rq('react-icons/fa6');
const {renderToStaticMarkup:rs}=rq('react-dom/server');const R=rq('react');
const [THREE_URL,SCENES_URL,PHOTO_URL]=process.argv.slice(2);
const H=fs.existsSync('heights.json')?JSON.parse(fs.readFileSync('heights.json')):{};
const THEMES=[
 {id:'glacier',sfx:'',name:'Glacier',ink:'#0A1113',raise:'#111C1F',line:'#2A3F44',field:'#5F7A7E',text:'#EDF2F0',mute:'#A5B8B8',main:'#8FE0D0',warm:'#FFB073',mid:'#4E8F8A',floor:'#22383D',ground:'#2c4a50',low:'#2D4A4F',plate:'#1A2C31',note:'Near-black pine with glacier green and apricot. Fresh and calm.'},
 {id:'brass',sfx:'Brass',name:'Brass',ink:'#0C0B0A',raise:'#191714',line:'#3A352D',field:'#7D7362',text:'#F3EFE7',mute:'#B8AFA0',main:'#E9BE6A',warm:'#E8835A',mid:'#9A8350',floor:'#37322A',ground:'#4a4438',low:'#4A4232',plate:'#26221C',note:'Warm black with brass gold and terracotta. Quiet and premium.'},
 {id:'midnight',sfx:'Midnight',name:'Midnight',ink:'#060A14',raise:'#0F1626',line:'#25324C',field:'#64779C',text:'#EEF2FA',mute:'#A3B1CC',main:'#9CC7FF',warm:'#FF9478',mid:'#5F88C6',floor:'#202D47',ground:'#2f4268',low:'#2A3D60',plate:'#17213A',note:'Midnight blue with ice blue and coral. Crisp and technical.'}];
const ic=(C,s=20)=>rs(R.createElement(C,{size:s,'aria-hidden':'true',focusable:'false',style:{flex:'none'}}));
const pathsOf=C=>{const m=rs(R.createElement(C));const vb=/viewBox="([\d. -]+)"/.exec(m)[1].split(' ').map(Number);return{v:Math.max(vb[2],vb[3]),p:[...m.matchAll(/<path[^>]*? d="([^"]+)"/g)].map(x=>x[1])}};
const SOC=[['LinkedIn','https://www.linkedin.com/in/mohsin-farooq-352a98215/',fa.FaLinkedinIn],['GitHub','https://github.com/MohsinFarooq',si.SiGithub],['LeetCode','https://leetcode.com/u/mohsin08/',si.SiLeetcode]];
const NAV=[['Projects','Projects'],['Stack','Stack'],['Experience','Experience'],['Contact','Contact']];
const CV='https://drive.google.com/file/d/1UcS1mwbRrosguUhIJiLzM7YW_XEgXlrZ/view';
const MARK='M10 49 22 17 32 37 42 17 54 49';
export const markSvg=(bg,fg,r=15)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="M"><rect width="64" height="64" rx="${r}" fill="${bg}"/><path d="${MARK}" fill="none" stroke="${fg}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const QUOTES=[['I’ve collaborated with Mohsin on several web applications, where he showcased expertise in Angular, SCSS, TypeScript, and Nx, delivering well-structured, maintainable code. His thoughtful approach to design, scalability, and user experience is commendable. While his strengths lie in front-end development, his familiarity with Java, Maven, and Jenkins enables him to support back-end and DevOps tasks when needed. Mohsin’s flexibility, communication skills, and positive attitude make him an invaluable team player.','Manfred Mayer','Software Engineer, Founder at Pragtex GmbH'],['I have had the pleasure of working with Mohsin on several software development projects, and he consistently impressed me with his programming skills and innovative approach. Mohsin’s curiosity and eagerness to learn are evident in every task he undertakes, and he always brings a unique perspective to problem-solving. His ability to think outside the box and deliver results efficiently sets him apart as a programmer. Mohsin is a valuable team member and an asset to any project he joins.','Sameer Bhat','Full Stack Developer, Founder at Cyberspark']];
const PROJ=[{a:'pitch',o:'trophy',alt:'a trophy',n:'Sports Management System',t:['Angular','NestJS','Prisma','MySQL'],d:'One place to run a sports season: register players, plan the schedule and keep track of every event.',g:'https://github.com/MohsinFarooq/asc-sports-manager'},
{a:'weather',o:'weather',alt:'a sun behind a rain cloud',n:'Weatherly360',t:['JavaScript','OpenWeather API','PWA','Cypress'],d:'A lightweight weather app with real-time conditions and forecasts. It installs like an app and keeps working offline.',l:'https://weatherly360.vercel.app/',g:'https://github.com/MohsinFarooq/Weather-App'},
{a:'qr',o:'qrtile',alt:'a QR code tile being scanned',n:'WebQR Generator',t:['JavaScript','qrcode.js','HTML5'],d:'Paste a link or any text and get a QR code instantly. It runs entirely in the browser, so nothing is sent to a server.',l:'https://webqrgenerator.netlify.app/',g:'https://github.com/MohsinFarooq/webqr-generator'}];
const ICONS=[['soft','IconsSoft','1. Soft 3D'],['glass','IconsGlass','2. Glass'],['line','IconsLine','3. Line-drawn 3D'],['low','IconsLowPoly','4. Low-poly'],['dots','IconsParticles','5. Particles']];
const LAYERS=[['Frontend',[['Angular','SiAngular'],['TypeScript','SiTypescript'],['RxJS','SiReactivex'],['JavaScript','SiJavascript'],['HTML','SiHtml5'],['CSS','SiCss3'],['Sass','SiSass'],['Tailwind CSS','SiTailwindcss'],['Bootstrap','SiBootstrap']]],['Backend',[['Java','FaJava'],['Spring Boot','SiSpringboot'],['NestJS','SiNestjs'],['MySQL','FaDatabase'],['Prisma','SiPrisma']]],['DevOps and testing',[['Nx','SiNx'],['Docker','SiDocker'],['Jenkins','SiJenkins'],['GitLab CI/CD','SiGitlab'],['Cypress','SiCypress'],['Jest','SiJest']]],['Tools',[['Git','SiGit'],['GitHub','SiGithub'],['GitLab','SiGitlab'],['Jira','SiJira']]]];
const STOPS=[[0,'2020','Started my degree'],[0.4,'Sep 2022','Joined Cyberspark as an intern'],[0.56,'Dec 2022','Became a Frontend Engineer'],[0.74,'2023','Graduated'],[1,'Today','Building enterprise apps']];

function site(t){
const {ink:INK,raise:RAISE,line:LINE,text:TEXT,mute:MUTE,main:MAIN,warm:WARM}=t,S=t.sfx,F=f=>f+S+'.dc.html';
const HEAD='font-weight: 600; letter-spacing: -0.035em; line-height: 1.05; margin: 0; text-wrap: balance;';
const H1=HEAD+' font-size: clamp(42px, 5.4vw, 78px);',H2=HEAD+' letter-spacing: -0.025em; line-height: 1.12; font-size: clamp(28px, 2.8vw, 40px);',H3='margin: 0; font-weight: 600; letter-spacing: -0.015em; line-height: 1.25; font-size: 22px;';
const PAD='padding-left: clamp(20px, 6vw, 88px); padding-right: clamp(20px, 6vw, 88px);';
const btn=(p,x='')=>`display: inline-flex; align-items: center; justify-content: center; gap: 10px; box-sizing: border-box; min-height: 48px; padding: 0 22px; border-radius: 12px; font-weight: 600; font-size: 16px; white-space: nowrap; text-decoration: none; font-family: inherit; cursor: pointer; border: 1px solid ${p?MAIN:LINE}; background: ${p?MAIN:RAISE}; color: ${p?INK:TEXT}; ${x}`;
const mark=(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true" style="display: block"><rect width="64" height="64" rx="15" fill="${MAIN}"></rect><path d="${MARK}" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
const bars=(d)=>`<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${d}"></path></svg>`;
const header=(cur)=>`<header style="position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding-top: 22px; padding-bottom: 22px; pointer-events: none; ${PAD}">
<a href="${F('Main')}" aria-label="Mohsin Farooq, home"${cur==='Home'?' aria-current="page"':''} style="display: block; border-radius: 13px; pointer-events: auto">${mark(48)}</a>
<nav class="wide" aria-label="Main" style="align-items: center; gap: 4px; pointer-events: auto">
${NAV.map(([f,n])=>`<a href="${F(f)}"${n===cur?' aria-current="page"':''} style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; text-decoration: none; font-size: 16px; font-weight: 500; color: ${n===cur?MAIN:TEXT}; background: ${n===cur?RAISE:'transparent'}">${n}</a>`).join('\n')}
</nav>
<div class="wide" style="align-items: center; gap: 8px; pointer-events: auto">${SOC.map(([n,u,C])=>`<a href="${u}" aria-label="${n}" title="${n}" style="${btn(0,'width: 46px; min-height: 46px; padding: 0;')}">${ic(C,19)}</a>`).join('')}</div>
<button class="slim" onClick="{{ toggle }}" aria-expanded="{{ open }}" aria-label="{{ menuLabel }}" style="${btn(0,'width: 48px; padding: 0; pointer-events: auto;')}"><sc-if value="{{ closed }}" hint-placeholder-val="{{ true }}">${bars('M4 7h16M4 12h16M4 17h16')}</sc-if><sc-if value="{{ open }}" hint-placeholder-val="{{ false }}">${bars('M6 6l12 12M18 6L6 18')}</sc-if></button>
</header>
<sc-if value="{{ open }}" hint-placeholder-val="{{ false }}"><nav class="slim" aria-label="Menu" style="flex-direction: column; position: absolute; left: 0; top: 92px; width: 100%; min-height: calc(100vh - 92px); box-sizing: border-box; z-index: 6; padding: 8px clamp(20px, 6vw, 88px) 32px; background: ${INK}">
${[['Main','Home'],...NAV].map(([f,n])=>`<a href="${F(f)}"${n===cur?' aria-current="page"':''} style="${HEAD} font-size: 32px; padding: 12px 0; text-decoration: none; color: ${n===cur?MAIN:TEXT}">${n}</a>`).join('\n')}
<div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px">${SOC.map(([n,u,C])=>`<a href="${u}" style="${btn(0,'padding: 0 18px;')}">${ic(C,19)}${n}</a>`).join('')}</div></nav></sc-if>`;
const footer=(soc=true)=>`<footer style="margin-top: 8px; border-top: 1px solid ${LINE}; padding-top: 24px; padding-bottom: 24px; ${PAD} display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px; font-size: 16px; color: ${MUTE}"><span>© 2026 Mohsin Farooq</span>${soc?`<div class="slim" style="flex-wrap: wrap; gap: 10px">${SOC.map(([n,u,C])=>`<a href="${u}" style="${btn(0,'padding: 0 16px;')}">${ic(C,18)}${n}</a>`).join('')}</div>`:''}</footer>`;
const cv=(ref,label,style)=>`<canvas ref="{{ ${ref} }}" role="img" aria-label="${label}" style="display: block; width: 100%; height: 100%; ${style||''}"></canvas>`;
const pal=JSON.stringify(Object.fromEntries(['ink','main','warm','raise','mid','floor','ground','low','plate'].map(k=>[k,t[k]]).concat([['paper',t.text]])));
const shell=(title,w,h,body,logic)=>`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
<script src="${THREE_URL}"></script>
<script src="${SCENES_URL}"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&amp;display=swap" rel="stylesheet">
<style>
body{margin:0;background:${INK}}
::selection{background:${MAIN};color:${INK}}
a{color:${MAIN};text-underline-offset:4px}a:hover{color:${WARM}}
a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:3px solid ${WARM};outline-offset:3px}
.wide{display:flex}.slim{display:none!important}
@media(max-width:1060px){.wide{display:none!important}.slim{display:flex!important}}
@media(max-width:1060px){.hero{min-height:0!important}.intro{padding-top:360px!important;padding-bottom:48px;max-width:none!important}.land{opacity:.22!important}.lift{margin-top:0!important}}
@media(max-width:600px){.intro{padding-top:316px!important}.long{display:none!important}.stop{padding-left:0!important;font-size:15px!important}}
</style>
</helmet>
<div style="position: relative; background: ${INK}; color: ${TEXT}; font-family: 'Instrument Sans', Arial, sans-serif; font-size: 18px; line-height: 1.6; overflow: hidden">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { open: false, pick: 0, stop: ${STOPS.length-1} };
    this.els = {}; this.live = {}; this.refs3d = {};
  }
  hold(name) { return this.refs3d[name] || (this.refs3d[name] = (el) => { if (el) this.els[name] = el; }); }
  scenes() { return {}; }
  componentDidMount() {
    const go = () => {
      if (this.gone) return;
      if (!window.THREE || !window.PortfolioScenes) { this.wait = setTimeout(go, 60); return; }
      window.PortfolioScenes.use(${pal});
      const s = this.scenes(window.PortfolioScenes);
      for (const k in s) if (this.els[k] && !this.live[k]) this.live[k] = s[k](this.els[k]);
    };
    go();
  }
  componentWillUnmount() { this.gone = true; clearTimeout(this.wait); for (const k in this.live) this.live[k].dispose(); }
  base() { return { open: this.state.open, closed: !this.state.open, badgeShow: this.state.open ? 'hidden' : 'visible', menuLabel: this.state.open ? 'Close menu' : 'Open menu', toggle: () => this.setState({ open: !this.state.open }) }; }
${logic}
}
</script>
</body>
</html>
`;
const scenes=(o,extra='',refs=[])=>`  scenes(P) { return { ${Object.entries(o).map(([k,v])=>`${k}: (c) => ${v}`).join(', ')} }; }
  renderVals() { return { ...this.base(), ${[...Object.keys(o),...refs].map(k=>`${k}: this.hold('${k}')`).join(', ')}${extra} }; }`;
const title=(h,p,m=56)=>`<section style="padding-top: clamp(32px, 4.5vw, 68px); padding-bottom: clamp(24px, 3vw, 44px); ${PAD}"><h1 style="${H1}">${h}</h1><p style="margin: 20px 0 0; max-width: ${m}ch; font-size: clamp(18px, 1.45vw, 21px); color: ${MUTE}">${p}</p></section>`;
const split=`display: flex; flex-wrap: wrap; gap: 56px clamp(48px, 6vw, 96px);`;

const home=`${header('Home')}
<div style="position: absolute; left: 0; top: 0; width: 100%; height: 1100px; z-index: 4; pointer-events: none; visibility: {{ badgeShow }}">${cv('badge','Lanyard badge with Mohsin’s photo, name and title')}<div ref="{{ grip }}" role="button" tabindex="0" aria-label="Turn the badge over" style="position: absolute; left: 0; top: 0; pointer-events: auto; cursor: grab; touch-action: none; border-radius: 18px"></div></div>
<section class="hero" style="position: relative; min-height: 690px; margin-top: -92px; padding-top: 92px; box-sizing: border-box">
<div class="land" style="position: absolute; left: 0; right: 0; bottom: -40px; height: 440px; opacity: 0.5">${cv('land','Contour-line mountains')}</div>
<div class="intro" style="position: relative; padding-top: clamp(40px, 6vw, 88px); max-width: 780px; ${PAD}">
<h1 style="${H1}">Hello! I’m Mohsin.</h1>
<p style="margin: 24px 0 0; max-width: 48ch; font-size: clamp(19px, 1.55vw, 22px); line-height: 1.55">I’m a software developer with 4+ years of experience creating seamless, responsive interfaces. I like taking an idea from a rough sketch to something polished, tested and easy to use, with care for every detail along the way.</p>
<a href="${CV}" style="${btn(1,'margin-top: 32px; min-height: 52px; padding: 0 26px;')}">${ic(fa.FaDownload,17)}Download CV</a>
</div></section>
<section style="position: relative; ${PAD} padding-top: clamp(40px, 4vw, 64px); padding-bottom: clamp(48px, 5vw, 80px); ${split}">
<div style="flex: 1 1 320px; min-width: 0"><h2 style="${H2}">How I work</h2><div style="margin-top: 24px">
${[['Problem solver','I bring a fresh perspective and enjoy finding better ways to do things.'],['Adaptable','I settle quickly into fast-changing environments and learn from every new challenge.'],['Self-motivated','I keep improving my skills, learn independently and aim for excellence in every project.']].map(([a,b])=>`<div style="border-top: 1px solid ${LINE}; min-height: 134px; box-sizing: border-box; padding: 20px 0; display: flex; flex-direction: column; justify-content: center"><h3 style="${H3}">${a}</h3><p style="margin: 6px 0 0; color: ${MUTE}; max-width: 46ch">${b}</p></div>`).join('')}</div></div>
<div style="flex: 1 1 320px; min-width: 0"><h2 style="${H2}">Away from the keyboard</h2><div style="margin-top: 24px">
${[['football','Football','I’m passionate about the game.','A football'],['book','Reading','I’m a dedicated reader.','An open book'],['pen','Writing','It’s my creative outlet.','A pen writing a line']].map(([k,a,b,alt])=>`<div style="border-top: 1px solid ${LINE}; min-height: 134px; box-sizing: border-box; padding: 4px 0; display: flex; align-items: center; gap: 22px"><div style="flex: none; width: 142px; height: 126px">${cv(k,alt)}</div><div><h3 style="${H3}">${a}</h3><p style="margin: 6px 0 0; color: ${MUTE}">${b}</p></div></div>`).join('')}</div></div>
</section>
<section style="${PAD} padding-top: clamp(40px, 4vw, 64px); padding-bottom: clamp(56px, 6vw, 88px)">
<h2 style="${H2}">Kind words from people I’ve worked with</h2>
<div style="${split} margin-top: clamp(28px, 3vw, 44px)">
${QUOTES.map(([q,n,r],i)=>`<figure style="flex: 1 1 320px; margin: 0"><figcaption style="display: flex; align-items: center; gap: 20px"><span style="flex: none; width: 108px; height: 108px; border-radius: 26px; overflow: hidden; background: ${RAISE}">${cv('a'+i,'Illustrated avatar for '+n)}</span><span style="line-height: 1.4"><strong style="font-size: 22px; font-weight: 600; letter-spacing: -0.015em">${n}</strong><br><span style="color: ${MUTE}; font-size: 16px">${r}</span></span></figcaption><blockquote style="margin: 24px 0 0; max-width: 60ch; font-size: 19px; line-height: 1.65; text-wrap: pretty">“${q}”</blockquote></figure>`).join('\n')}
</div></section>
${footer()}`;
const homeL=scenes({land:'P.terrain(c)',badge:`P.badge(c, { photo: '${PHOTO_URL}', handle: this.els.grip })`,football:"P.object(c, { art: 'football', style: 'soft' })",book:"P.object(c, { art: 'book', style: 'soft' })",pen:"P.object(c, { art: 'pen', style: 'soft' })",a0:`P.avatar(c, { style: 'swept', hair: '#8A7461', top: '${t.mid}' })`,a1:`P.avatar(c, { style: 'crop', hair: '#20282B', top: '${WARM}', phase: 2 })`},'',['grip']);

const projects=`${header('Projects')}
${title('Things I’ve built','A full-stack platform for running sports seasons and two everyday browser tools.')}
${PROJ.map(p=>`<section style="${PAD}"><div style="border-top: 1px solid ${LINE}; display: flex; flex-wrap: wrap; align-items: center; gap: 16px 72px; padding-top: 36px; padding-bottom: 44px">
<div style="flex: 1 1 300px; min-width: 0; height: clamp(320px, 29vw, 420px)">${cv(p.a,p.n+' shown as '+p.alt)}</div>
<div style="flex: 1 1 300px; min-width: 0"><h2 style="${H2}">${p.n}</h2><p style="margin: 16px 0 0; max-width: 46ch; font-size: 19px">${p.d}</p><p style="margin: 14px 0 0; font-size: 16px; color: ${MUTE}">${p.t.join(', ')}</p>
<div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px">${p.l?`<a href="${p.l}" style="${btn(1)}">Open live site</a>`:''}<a href="${p.g}" style="${btn(0)}">${ic(si.SiGithub,19)}View code</a></div></div>
</div></section>`).join('\n')}
${footer()}`;
const projL=scenes(Object.fromEntries(PROJ.map(p=>[p.a,`P.object(c, { art: '${p.o}', style: 'soft' })`])));

const iconPages=t.id==='glacier'?ICONS.map(([st,f,ti])=>[f,ti,projects,scenes(Object.fromEntries(PROJ.map(p=>[p.a,`P.object(c, { art: '${p.o}', style: '${st}' })`])))]):[];
const cols=[MAIN,WARM,TEXT,t.mid];
const stack=`${header('Stack')}
${title('What I build with','The languages, frameworks and tools I use, from the interface through to deployment.')}
<section style="${PAD} padding-bottom: clamp(48px, 5vw, 80px); display: flex; flex-wrap: wrap; align-items: center; gap: 24px 56px">
<div style="flex: 1 1 320px; min-width: 0; position: relative; z-index: 1">${LAYERS.map(([n,it],i)=>`<div style="border-top: 1px solid ${LINE}; padding: 12px 0 22px"><h2 style="margin: 0"><button onClick="{{ go${i} }}" aria-pressed="{{ on${i} }}" style="display: flex; align-items: center; gap: 14px; width: 100%; min-height: 52px; border: 0; padding: 0; background: transparent; color: {{ ink${i} }}; font-family: inherit; ${H3} text-align: left; cursor: pointer"><span aria-hidden="true" style="width: {{ bar${i} }}; height: 12px; border-radius: 4px; background: ${cols[i]}; transition: width .3s cubic-bezier(.2,.8,.2,1)"></span>${n}</button></h2>
<ul style="display: flex; flex-wrap: wrap; gap: 10px 26px; margin: 6px 0 0; padding: 0; list-style: none">${it.map(([a,k])=>`<li style="display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 17px"><span style="color: ${MUTE}; display: flex">${ic(si[k]||fa[k],20)}</span>${a}</li>`).join('')}</ul></div>`).join('\n')}</div>
<div style="flex: 1.25 1 330px; min-width: 0; position: relative; height: clamp(440px, 48vw, 660px)">${cv('deck','The four parts of the stack as a deck of cards','touch-action: pan-y; position: absolute; left: calc(-1 * clamp(20px, 6vw, 88px)); top: calc(-40px - clamp(0px, 20vw - 100px, 150px)); width: calc(100% + 2 * clamp(20px, 6vw, 88px)); height: calc(100% + 80px + clamp(0px, 20vw - 100px, 150px));')}</div>
</section>
${footer()}`;
const stackL=scenes({deck:`P.deck(c, { start: this.state.pick, layers: ${JSON.stringify(LAYERS.map(([n,it])=>({name:n,items:it.map(([a,k])=>({n:a,...pathsOf(si[k]||fa[k])}))})))}, onPick: (i) => this.setState({ pick: i }) })`},', '+LAYERS.map((_,i)=>`on${i}: this.state.pick === ${i}, ink${i}: this.state.pick === ${i} ? '${MAIN}' : '${TEXT}', bar${i}: this.state.pick === ${i} ? '44px' : '22px', go${i}: () => { if (this.live.deck) this.live.deck.select(${i}); this.setState({ pick: ${i} }); }`).join(', '));

const row=(a,b,d)=>`<div style="border-top: 1px solid ${LINE}; padding: 28px 0 34px; display: flex; flex-wrap: wrap; gap: 12px 64px"><div style="flex: 1 1 280px"><h3 style="${H3}">${a}</h3><p style="margin: 6px 0 0; color: ${MUTE}">${b}</p></div><div style="flex: 2 1 320px">${d}</div></div>`;
const exp=`${header('Experience')}
${title('My journey so far','From a computer applications degree in Srinagar to building software for enterprise teams.',44)}
<div class="lift" style="position: relative; height: clamp(300px, 34vw, 480px); margin-top: -70px">${cv('trail','A trail climbing a mountain, with a stop for each step of the journey')}
<div data-mark style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, calc(-100% - 22px)); width: max-content; max-width: 168px; box-sizing: border-box; padding: 8px 14px; border-radius: 12px; background: ${RAISE}; border: 1px solid ${LINE}; font-size: 15px; line-height: 1.3; text-align: center; pointer-events: none"><strong style="font-weight: 600; color: ${WARM}">{{ when }}</strong><br>{{ what }}</div></div>
<div role="group" aria-label="Steps of the journey" style="position: relative; ${PAD} display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0">
${STOPS.map(([,w,x],i)=>`<button class="stop" onClick="{{ to${i} }}" aria-pressed="{{ at${i} }}" style="min-height: 48px; border: 0; border-top: 3px solid {{ edge${i} }}; background: transparent; color: {{ tone${i} }}; font-family: inherit; text-align: left; vertical-align: top; padding: 14px 14px 14px 0; font-size: 17px; line-height: 1.35; cursor: pointer; display: flex; flex-direction: column; gap: 2px"><strong style="font-weight: 600">${w}</strong><span class="long" style="font-size: 16px">${x}</span></button>`).join('\n')}
</div>
<section style="${PAD} padding-top: clamp(48px, 5vw, 76px)"><h2 style="${H2} margin-bottom: 26px">Experience</h2>
${row('Frontend Engineer','Cyberspark<br>Dec 2022 – Present',`<p style="margin: 0 0 12px; max-width: 60ch">Enterprise Angular apps for incident management, device monitoring, and fleet and asset administration.</p><ul style="margin: 0; padding-left: 20px; max-width: 62ch">${['Architected a real-time device monitoring and asset management console in an Nx monorepo.','Built data-heavy grids with sorting, filtering, pagination and inline editing.','Cut load times on high-volume telemetry screens with better change detection, lazy loading and virtualization.','Maintain a shared component library to WCAG 2 AA, tested with Jest and Cypress.','Built a GitLab and Jenkins pipeline that only builds the libraries and apps a change affects.','Delivered German and French versions, led code reviews and mentored junior developers.'].map(x=>`<li style="padding: 5px 0">${x}</li>`).join('')}</ul>`)}
${row('Frontend Engineer, intern','Cyberspark<br>Sep – Nov 2022','<p style="margin: 0; max-width: 60ch">Fixed UI and functional bugs, wrote Jest unit tests, and worked with Nx and REST API integrations.</p>')}
</section>
<section style="${PAD} padding-top: clamp(32px, 3vw, 48px); padding-bottom: 32px"><h2 style="${H2} margin-bottom: 26px">Education</h2>
${row('Bachelor of Computer Applications','Cluster University Srinagar<br>2020 – 2023','<p style="margin: 0; max-width: 60ch">CGPA 8.24. Data structures and algorithms, databases and web development.</p>')}
${row('Certifications','Courses alongside work and study',`<ul style="margin: 0; padding: 0; list-style: none">${[['Angular Developer Certification','micro1'],['The Modern Angular Bootcamp','Udemy'],['HTML, CSS and JavaScript for Web Developers','Coursera']].map(([a,b])=>`<li style="padding: 0 0 10px">${a} <span style="color: ${MUTE}">(${b})</span></li>`).join('')}</ul>`)}
</section>
${footer()}`;
const expL=scenes({trail:`P.terrain(c, { trail: true, stops: ${JSON.stringify(STOPS.map(s=>s[0]))}, start: this.state.stop, onPick: (i) => this.setState({ stop: i }) })`},`, when: ${JSON.stringify(STOPS.map(s=>s[1]))}[this.state.stop], what: ${JSON.stringify(STOPS.map(s=>s[2]))}[this.state.stop], `+STOPS.map((_,i)=>`at${i}: this.state.stop === ${i}, edge${i}: this.state.stop >= ${i} ? '${WARM}' : '${LINE}', tone${i}: this.state.stop === ${i} ? '${TEXT}' : '${MUTE}', to${i}: () => { if (this.live.trail) this.live.trail.select(${i}); this.setState({ stop: ${i} }); }`).join(', '));

const inp=`width: 100%; box-sizing: border-box; display: block; margin-top: 6px; min-height: 54px; padding: 13px 16px; border: 1px solid ${t.field}; border-radius: 12px; background: ${RAISE}; color: ${TEXT}; font-family: inherit; font-size: 17px`;
const contact=`${header('Contact')}
${title('Let’s talk','Whether it’s a role, a project or just a question, I’d be glad to hear from you.')}
<section style="${PAD} padding-top: 12px; padding-bottom: clamp(48px, 5vw, 80px); display: flex; flex-wrap: wrap; gap: 48px 88px">
<form onSubmit="{{ send }}" style="flex: 1.1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
<div style="display: flex; flex-wrap: wrap; gap: 20px"><label style="flex: 1 1 200px; font-weight: 500; font-size: 16px">Name<input name="user_name" autocomplete="name" required style="${inp}"></label><label style="flex: 1 1 200px; font-weight: 500; font-size: 16px">Email<input type="email" name="user_email" autocomplete="email" required style="${inp}"></label></div>
<label style="font-weight: 500; font-size: 16px">Message<textarea name="message" rows="8" required style="${inp}; resize: vertical"></textarea></label>
<button type="submit" style="${btn(1,'min-height: 54px; align-self: flex-start; padding: 0 28px;')}">{{ sendLabel }}</button></form>
<div style="flex: 1 1 300px; min-width: 0"><div style="height: 380px; margin-top: -40px">${cv('mail','An envelope with a new-message badge')}</div>
<ul style="list-style: none; margin: 0; padding: 0">${[['mohsinfarooq.ca@gmail.com','mailto:mohsinfarooq.ca@gmail.com',fa.FaEnvelope],...SOC].map(([n,u,C])=>`<li style="border-top: 1px solid ${LINE}"><a href="${u}" style="display: flex; align-items: center; gap: 16px; min-height: 54px; color: ${TEXT}; text-decoration: none; font-size: 18px; font-weight: 500"><span style="color: ${MAIN}; display: flex">${ic(C,20)}</span>${n}</a></li>`).join('')}</ul></div>
</section>
${footer(false)}`;
const contactL=scenes({mail:"P.object(c, { art: 'mail', style: 'soft' })"},", sendLabel: this.state.sent ? 'Mockup only, nothing sent' : 'Send message', send: (e) => { e.preventDefault(); this.setState({ sent: true }); }");

const sw=(c,n,u,fg)=>`<div style="flex: 1 1 150px; background: ${c}; color: ${fg}; border: 1px solid ${LINE}; border-radius: 16px; padding: 84px 18px 16px; font-size: 15px; line-height: 1.4"><strong style="font-size: 18px; font-weight: 600">${n}</strong><br>${c}<br>${u}</div>`;
const style=`<div style="padding: 72px 88px"><h1 style="${H1}">${t.name}</h1><p style="margin: 18px 0 40px; max-width: 62ch; font-size: 20px; color: ${MUTE}">${t.note}</p>
<div style="display: flex; flex-wrap: wrap; gap: 14px">${sw(INK,'Background','Every page',TEXT)}${sw(RAISE,'Raised','Buttons, fields',TEXT)}${sw(MAIN,'Main accent','Actions, links',INK)}${sw(WARM,'Second accent','Highlights',INK)}${sw(TEXT,'Text','Headings, body',INK)}${sw(MUTE,'Quiet text','Supporting text',INK)}</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 72px; margin-top: 56px"><div><p style="${H1} font-size: 60px">Instrument Sans</p><p style="margin: 18px 0 0; max-width: 48ch">Semibold 600 for headings, regular 400 for reading at 18px. One typeface covers the whole site.</p></div>
<div><h2 style="${H3}">Home icon, favicon and app icon</h2><div style="display: flex; align-items: flex-end; gap: 28px; margin-top: 18px">${[112,64,48,32,16].map(s=>mark(s)).join('')}</div></div></div></div>`;
return {iconPages,S,defs:{Main:['Home',home,homeL],Projects:['Projects',projects,projL],Stack:['Stack',stack,stackL],Experience:['Experience',exp,expL],Contact:['Contact',contact,contactL]},style,shell};
}
fs.rmSync('project',{recursive:true,force:true});fs.mkdirSync('project');
const boards={},order=[],notes={};
for(const t of THEMES){const {S,defs,style,shell,iconPages}=site(t);let x=0,px=0;
 const put=(f,ti,x,y,w,b,l,int=true)=>{const k=f+S,h=H[f]||1000;fs.writeFileSync('project/'+k+'.dc.html',shell(ti,w,h,b,l));boards[k+'.dc.html']={x,y,w,h,title:ti,page:t.id,expand:'fill',...(int?{is_interactive:true}:{})};order.push(k+'.dc.html')};
 for(const [f,[ti,b,l]] of Object.entries(defs)){put(f,ti,x,0,1440,b,l);x+=1520}
 const Y=Math.max(...Object.keys(defs).map(f=>H[f]||1000))+420;
 for(const [f,[ti,b,l]] of Object.entries(defs)){put('Phone'+(f==='Main'?'Home':f),ti+' on a phone',px,Y,390,b,l);px+=470}
 put('Style',t.name+' palette',px+80,Y,1440,style,'  renderVals() { return this.base(); }',false);
 notes['desk-'+t.id]={x:0,y:-260,text:t.name+': desktop',kind:'title1',maxW:3000,page:t.id};notes['phone-'+t.id]={x:0,y:Y-260,text:t.name+': phone',kind:'title1',maxW:2300,page:t.id};
}
{const {iconPages,shell}=site(THEMES[0]);iconPages.forEach(([f,ti,b,l],i)=>{const h=H.Projects;fs.writeFileSync('project/'+f+'.dc.html',shell('Projects: '+ti.slice(3),1440,h,b,l));boards[f+'.dc.html']={x:i*1520,y:0,w:1440,h,title:ti,page:'icons',expand:'fill',is_interactive:true};order.push(f+'.dc.html')});notes['icons-title']={x:0,y:-260,text:'Projects page in five icon styles',kind:'title1',maxW:4400,page:'icons'};}
fs.writeFileSync('project/canvas.json',JSON.stringify({v:3,createdOnFiles:{v:1,at:'2026-12-24T13:52:16.232Z'},title:'Portfolio redesign snapshot',launch:{view:'canvas',page:'glacier'},pages:[{id:'glacier',name:'Final design'},{id:'icons',name:'Not used: icon styles'},{id:'brass',name:'Not used: Brass'},{id:'midnight',name:'Not used: Midnight'}],boards,order,notes,designSystems:[]}));
fs.mkdirSync('logo',{recursive:true});for(const t of THEMES)fs.writeFileSync(`logo/mark-${t.id}.svg`,markSvg(t.main,t.ink));
