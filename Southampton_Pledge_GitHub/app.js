(() => {
  "use strict";
  const groups = window.PLEDGE_GROUPS;
  const byId = Object.fromEntries(groups.map(g => [g.id, g]));
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs = {}, value) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, val]) => node.setAttribute(key, val));
    if (value != null) node.textContent = value;
    return node;
  };
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value != null) node.textContent = value;
    return node;
  };
  const append = (parent, ...children) => { parent.append(...children); return parent; };
  const signed = groups.filter(g => g.signed === true).length;
  const total = groups.length, pending = total - signed, pct = Math.round(signed / total * 100);
  const pins = groups.flatMap(g => g.pins.map(p => ({ ...p, group: g })));
  const stats = {heroCount: signed, heroTotal: total, signedCount: signed+" signed", pendingCount: pending+" awaiting signature",
    wheelPercent: pct+"% signed", campusCount: pins.length+" campuses", filterAll: total, filterSigned: signed, filterPending: pending,
    statusLabel: signed===total ? "Collective complete" : signed ? "Signatures in progress" : "Awaiting signatures"};
  Object.entries(stats).forEach(([id, value]) => $(id).textContent = value);
  $("progressFill").style.width = pct+"%";
  document.querySelector(".mini-progress").setAttribute("aria-valuenow", signed);
  document.querySelector(".mini-progress").setAttribute("aria-valuemax", total);
  const missing = groups.filter(g => !g.logo).length;
  $("logoNotice").textContent = missing ? missing+" society "+(missing===1?"logo is":"logos are")+" represented by initials until official artwork is supplied." : "Each society is represented by its own emblem.";
  let selected = null, filter = "all";
  const date = s => {
    if (!s) return "Not yet recorded";
    const parsed = new Date(s+"T12:00:00");
    return Number.isNaN(parsed.getTime()) ? s : new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric"}).format(parsed);
  };
  const logo = (box,g) => {
    box.replaceChildren();
    if (!g.logo) {box.textContent=g.initials;return;}
    const img=el("img");img.src=g.logo;img.alt="";img.addEventListener("error",()=>{box.textContent=g.initials;},{once:true});box.append(img);
  };
  function select(id) {
    selected = byId[id]; if (!selected) return;
    document.querySelectorAll("[data-group]").forEach(n => n.classList.toggle("active",n.dataset.group === id));
    logo($("selectionIcon"),selected);
    $("selectionRegion").textContent=selected.region+" • "+(selected.signed?"Signed":"Awaiting signature");
    $("selectionName").textContent=selected.name;
    $("selectionDescription").textContent=selected.university+(selected.signed?" · "+date(selected.signedDate):" · Signature not yet recorded");
    $("selectionButton").disabled=false;
  }
  function openDetails() {
    if (!selected) { $("signatories").scrollIntoView({behavior:"smooth"}); return; }
    setFilter("all"); $("search").value=""; refresh();
    const detail=$("soc-"+selected.id);detail.open=true;
    detail.scrollIntoView({behavior:"smooth",block:"center"});detail.querySelector("summary").focus({preventScroll:true});
  }
  ["selectionButton","wheelDetail","mapDetail"].forEach(id=>$(id).addEventListener("click",openDetails));
  function interactive(node,g,label){
    node.setAttribute("role","button");node.setAttribute("tabindex","0");node.setAttribute("aria-label",label);
    node.dataset.group=g.id;node.append(svg("title",{},label));
    node.addEventListener("click",()=>select(g.id));
    node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(g.id);}});
  }
  const wheel=$("wheel"), defs=svg("defs");wheel.append(defs);
  const center=300,r=218,orbit=260;
  const point=(a,rad)=>[center+Math.cos(a)*rad,center+Math.sin(a)*rad];
  const wedge=(a,b)=>{const [x1,y1]=point(a,r),[x2,y2]=point(b,r);return "M 300 300 L "+x1+" "+y1+" A "+r+" "+r+" 0 0 1 "+x2+" "+y2+" Z";};
  wheel.append(svg("circle",{cx:center,cy:center,r:279,fill:"none",stroke:"#36535e","stroke-width":.7,"stroke-dasharray":"2 6"}));
  wheel.append(svg("circle",{cx:center,cy:center,r:r+6,fill:"none",stroke:"#526873","stroke-width":.7}));
  wheel.append(svg("circle",{cx:center,cy:center,r,fill:"#0c2835"}));
  wheel.append(svg("image",{href:"assets/bima-mark.svg",x:86,y:86,width:428,height:428,opacity:.20,"pointer-events":"none"}));
  groups.forEach((g,i)=>{
    const a=-Math.PI/2+i*2*Math.PI/total,b=a+2*Math.PI/total,mid=(a+b)/2,[x,y]=point(mid,orbit);
    const shape=wedge(a,b), seg=svg("g",{class:"wheel-segment"+(g.signed?" signed":"")});
    interactive(seg,g,g.name+" — "+g.university+" — "+(g.signed?"Signed":"Awaiting signature"));
    const clip=svg("clipPath",{id:"slice-"+i});clip.append(svg("path",{d:shape}));defs.append(clip);
    seg.append(svg("path",{d:shape,class:"slice",fill:g.signed?"#2e8e72":"#17354126",stroke:g.signed?"#87d7ae":"#78909b","stroke-width":g.signed?1.3:.65}));
    if(g.signed)seg.append(svg("image",{href:"assets/bima-mark.svg",x:86,y:86,width:428,height:428,"clip-path":"url(#slice-"+i+")",opacity:1,"pointer-events":"none"}));
    const [sx,sy]=point(mid,r+2),[ex,ey]=point(mid,orbit-24);
    seg.append(svg("line",{x1:sx,y1:sy,x2:ex,y2:ey,stroke:g.signed?"#85d7ae":"#657e87","stroke-width":1}));
    seg.append(svg("circle",{cx:x,cy:y,r:23.5,class:"badge-ring",fill:"#f3f0e6",stroke:g.signed?"#86e4a5":"#68818b","stroke-width":g.signed?3:1.3}));
    if(g.logo) {
      const badge=svg("clipPath",{id:"badge-"+i});badge.append(svg("circle",{cx:x,cy:y,r:21.5}));defs.append(badge);
      const image=svg("image",{href:g.logo,x:x-21.5,y:y-21.5,width:43,height:43,"clip-path":"url(#badge-"+i+")","pointer-events":"none"});
      image.addEventListener("error",()=>image.replaceWith(svg("text",{x,y,class:"wheel-text"},g.initials)),{once:true});seg.append(image);
    } else seg.append(svg("text",{x,y,class:"wheel-text","font-size":g.initials.length>5?7.5:9},g.initials));
    wheel.append(seg);
  });
  // UK geography uses a local, simplified Natural Earth dataset.
  const map=$("ukMap"), project=(lon,lat)=>[244+(lon+3.5)*37,32+(60.75-lat)*51.4];
  const pathFor=polys=>polys.map(poly=>poly.map(([lon,lat],i)=>{const [x,y]=project(lon,lat);return (i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)}).join(" ")+" Z").join(" ");
  [51,53,55,57,59].forEach(lat=>{const [,y]=project(0,lat);map.append(svg("line",{x1:30,y1:y,x2:470,y2:y,class:"map-gridline"}));});
  [-8,-5,-2,1].forEach(lon=>{const [x]=project(lon,55);map.append(svg("line",{x1:x,y1:35,x2:x,y2:565,class:"map-gridline"}));});
  Object.entries(window.UK_GEOMETRY).forEach(([name,polys])=>map.append(svg("path",{d:pathFor(polys),class:name==="Ireland"?"map-ireland":"map-coast","fill-rule":"evenodd"})));
  [["SCOTLAND",-4.4,57.5],["ENGLAND",-1.8,52.7],["WALES",-4.2,52.4],["N. IRELAND",-6.6,54.6]].forEach(([name,lon,lat])=>{const [x,y]=project(lon,lat);map.append(svg("text",{x,y,class:"country-label","text-anchor":"middle"},name));});
  const plot=pins.map(p=>{const [x,y]=project(p.lon,p.lat);return {...p,x,y,ox:x,oy:y};});
  // Disperse crowded campus markers while retaining a line to their true location.
  for(let it=0;it<50;it++){
    for(let i=0;i<plot.length;i++)for(let j=i+1;j<plot.length;j++){
      const a=plot[i],b=plot[j];let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
      if(d<.01){dx=1;dy=0;d=1;}
      if(d<17){const f=(17-d)*.28;a.x+=dx/d*f;a.y+=dy/d*f;b.x-=dx/d*f;b.y-=dy/d*f;}
    }
    plot.forEach(p=>{p.x+=(p.ox-p.x)*.035;p.y+=(p.oy-p.y)*.035;});
  }
  plot.forEach(p=>{
    const g=p.group,node=svg("g",{class:"pin"+(g.signed?" signed":"")});
    interactive(node,g,p.label+" — "+g.name+" — "+(g.signed?"Signed":"Awaiting signature"));
    if(Math.hypot(p.ox-p.x,p.oy-p.y)>3)node.append(svg("line",{x1:p.ox,y1:p.oy,x2:p.x,y2:p.y,class:"connector"}));
    node.append(svg("circle",{cx:p.x,cy:p.y,r:12,class:"hit"}));
    node.append(svg("circle",{cx:p.x,cy:p.y,r:5.6,class:"pin-core",fill:g.signed?"#7ee0a1":"#ec817b",stroke:"#112c39","stroke-width":1.7}));
    map.append(node);
  });
  function renderDirectory(){
    groups.forEach(g=>{
      const details=el("details","society");details.id="soc-"+g.id;details.dataset.id=g.id;
      const summary=el("summary"), icon=el("span","soc-logo");logo(icon,g);
      const identity=append(el("div","identity"),el("strong",null,g.name),el("small",null,g.university+" · "+g.region));
      const status=append(el("span","soc-status"+(g.signed?" signed":"")),el("span","mark",g.signed?"✓":"○"),el("span",null,g.signed?"Signed":"Awaiting"));
      append(summary,icon,identity,status,el("span","chev"));
      const content=el("div","soc-details"),grid=el("dl","detail-grid");
      [["Brother president",g.presidents?.brother],["Sister president",g.presidents?.sister],["Date signed",g.signedDate?date(g.signedDate):""],["Location signed",g.signedLocation]].forEach(([name,value])=>grid.append(append(el("div"),el("dt",null,name),el("dd",null,value||"Not yet recorded"))));
      const foot=el("div","detail-foot"),link=el("a",null,"Society source ↗");link.href=g.source;link.target="_blank";link.rel="noopener";
      append(foot,el("span",null,g.verification),link);append(content,grid,foot);append(details,summary,content);$("directoryList").append(details);
    });
  }
  function refresh(){
    const q=$("search").value.toLowerCase().trim();let shown=0;
    document.querySelectorAll(".society").forEach(node=>{
      const g=byId[node.dataset.id],matches=(filter==="all"||(filter==="signed"?g.signed:!g.signed))&&[g.name,g.university,g.region,g.initials].join(" ").toLowerCase().includes(q);
      node.hidden=!matches;if(matches)shown++;
    });
    $("emptyState").hidden=shown!==0;
  }
  function setFilter(f){filter=f;document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.filter===f));refresh();}
  renderDirectory();document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.filter)));
  $("search").addEventListener("input",refresh);
})();
