(() => {
  const w = window.WEDDING;
  const $ = (id) => document.getElementById(id);
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  document.title = `${w.groom} & ${w.bride} — Wedding Invitation`;
  $('heroPhoto').src = w.heroPhoto;
  $('music').src = w.music;
  setText('brideName', w.bride); setText('groomName', w.groom);
  setText('sigBride', w.bride); setText('sigGroom', w.groom);
  setText('message', w.message); setText('weekday', w.weekday.toUpperCase());
  setText('dateNumber', new Date(w.date).toLocaleDateString('en', {day:'2-digit',timeZone:'Asia/Kolkata'}));
  const date = new Date(w.date);
  setText('dateMonth', date.toLocaleDateString('en', {month:'long',timeZone:'Asia/Kolkata'}).toUpperCase());
  setText('timeText', w.time); setText('timeText', w.time);
  setText('venueName', w.venue); setText('venueDate', `${w.weekday}, ${w.dateLabel}`); setText('venueTime', w.time);
  setText('footerBride', w.bride); setText('footerGroom', w.groom);
  $('mapButton').href = w.mapUrl;
  $('ringsPhoto').src = w.ringsPhoto;
  $('blessings').innerHTML = w.blessing.map((line) => `<span>${line}</span>`).join('');
  $('photoGrid').innerHTML = w.gallery.map((src, i) => {
    const captions = ['A little joy', 'Our favourite day', 'In your arms', 'Side by side', 'The beginning'];
    return `<figure class="reveal"><img src="${src}" alt="Anjana and Vishnu — ${captions[i % captions.length]}" loading="lazy"><figcaption>${captions[i % captions.length]}</figcaption></figure>`;
  }).join('');

  // The invitation opens with a soft cover movement, then brings the first story section into view.
  $('openInvite').addEventListener('click', () => {
    $('cover').classList.add('opened');
    setTimeout(() => $('invitation').scrollIntoView({behavior:'smooth'}), 280);
    const audio = $('music');
    audio.play().then(() => $('musicToggle').classList.add('playing')).catch(() => {});
  });

  const audio = $('music');
  $('musicToggle').addEventListener('click', async () => {
    if (audio.paused) {
      try { await audio.play(); $('musicToggle').classList.add('playing'); $('musicToggle').setAttribute('aria-label','Pause wedding music'); }
      catch (_) { $('musicToggle').setAttribute('aria-label','Music could not be played'); }
    } else { audio.pause(); $('musicToggle').classList.remove('playing'); $('musicToggle').setAttribute('aria-label','Play wedding music'); }
  });

  // Reveal elements as they enter the viewport.
  const observer = new IntersectionObserver((entries) => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), {threshold:.12});
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Scratch canvas: clear pixels under the finger and reveal once enough is uncovered.
  const canvas = $('scratchCanvas'), ctx = canvas.getContext('2d', {willReadFrequently:true});
  const card = $('scratchCard'); let scratching = false, revealed = false, checkedAt = 0;
  function paintVeil() {
    const dpr = Math.min(devicePixelRatio || 1, 2), box = card.getBoundingClientRect();
    canvas.width = Math.round(box.width*dpr); canvas.height = Math.round(box.height*dpr);
    canvas.style.width = `${box.width}px`; canvas.style.height = `${box.height}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const grad = ctx.createLinearGradient(0,0,box.width,box.height);
    grad.addColorStop(0,'#b5965e'); grad.addColorStop(.45,'#ddc58e'); grad.addColorStop(.72,'#b28d53'); grad.addColorStop(1,'#d2b574');
    ctx.globalCompositeOperation='source-over'; ctx.fillStyle=grad; ctx.fillRect(0,0,box.width,box.height);
    ctx.strokeStyle='rgba(255,247,218,.48)'; ctx.lineWidth=1;
    for(let y=12;y<box.height;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(box.width,y);ctx.stroke();}
    ctx.fillStyle='rgba(255,255,255,.12)';ctx.font='italic 22px Georgia';ctx.textAlign='center';ctx.fillText('A day to remember',box.width/2,box.height*.27);
    ctx.globalCompositeOperation='destination-out';
  }
  paintVeil(); addEventListener('resize', paintVeil);
  function scratchPoint(e) {
    const r=canvas.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
    ctx.beginPath();ctx.arc(x,y,24,0,Math.PI*2);ctx.fill();
    const now=performance.now(); if(now-checkedAt>180){checkedAt=now;checkReveal();}
  }
  function checkReveal(){
    if(revealed)return;
    const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0;
    for(let i=3;i<data.length;i+=32)if(data[i]<30)clear++;
    if(clear/(data.length/32)>.43) revealDate();
  }
  function revealDate(){
    revealed=true;canvas.style.transition='opacity .5s';canvas.style.opacity='0';$('scratchHint').style.opacity='0';
    setTimeout(()=>canvas.style.display='none',550); burstPetals();
  }
  function pointerDown(e){scratching=true;canvas.setPointerCapture?.(e.pointerId);scratchPoint(e);}
  canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',e=>{if(scratching)scratchPoint(e);});
  canvas.addEventListener('pointerup',()=>{scratching=false;checkReveal();});canvas.addEventListener('pointercancel',()=>scratching=false);
  function burstPetals(){
    const root=$('petals'); const symbols=['✿','❀','✧','❁'];
    for(let i=0;i<26;i++){const p=document.createElement('span');p.className='petal';p.textContent=symbols[i%symbols.length];
      p.style.setProperty('--dx',`${Math.cos(i*2.4)*(75+Math.random()*130)}px`);p.style.setProperty('--dy',`${Math.sin(i*2.4)*(70+Math.random()*130)}px`);p.style.setProperty('--rot',`${Math.random()*360}deg`);p.style.animationDelay=`${Math.random()*.24}s`;root.append(p);setTimeout(()=>p.remove(),2300);}
  }

  const target = new Date(w.date).getTime();
  function countdown(){
    let diff=Math.max(0,target-Date.now()); const day=Math.floor(diff/86400000);diff%=86400000;
    const hour=Math.floor(diff/3600000);diff%=3600000;const minute=Math.floor(diff/60000);const second=Math.floor((diff%60000)/1000);
    setText('days',String(day).padStart(2,'0'));setText('hours',String(hour).padStart(2,'0'));setText('minutes',String(minute).padStart(2,'0'));setText('seconds',String(second).padStart(2,'0'));
  }
  countdown();setInterval(countdown,1000);
  $('shareButton').addEventListener('click',async()=>{
    const shareData={title:`${w.groom} & ${w.bride} — Wedding Invitation`,text:`Join us for the wedding of ${w.groom} & ${w.bride} on ${w.dateLabel} at ${w.venue}.` ,url:location.href};
    try{if(navigator.share)await navigator.share(shareData);else{await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);$('shareButton').innerHTML='INVITATION LINK COPIED <span>✓</span>';}}
    catch(_){ }
  });
})();
