/* ===============================================================
   STEP 1: SETTINGS YOU CAN EASILY CHANGE
   =============================================================== */

// The 4 world clocks. "offset" is hours away from UTC
// (does not auto-adjust for daylight saving).
const WORLD_CLOCKS = [
  { flag:"🇬🇧", name:"London",    offset: 1  },
  { flag:"🇺🇸", name:"New York",  offset: -4 },
  { flag:"🇯🇵", name:"Tokyo",     offset: 9  },
  { flag:"🇦🇺", name:"Sydney",    offset: 10 }
];

// Real, published solar eclipse dates (used to mark "Surya Grahanam" on the calendar).
const SOLAR_ECLIPSES = [
  { date:"2026-02-17", label:"Annular Solar Eclipse (Surya Grahanam)" },
  { date:"2026-08-12", label:"Total Solar Eclipse (Surya Grahanam)"   }
];

function pad(n){ return n.toString().padStart(2,'0'); }
const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const DAYS_LONG  = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_LONG  = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTHS_CAPS  = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

/* ===============================================================
   STEP 2: CLOCK — updates every second
   =============================================================== */
function tickClock(){
  const now = new Date();
  const hh12 = pad(((now.getHours()+11)%12)+1);
  const mm = pad(now.getMinutes());
  const ss = pad(now.getSeconds());
  const mer = now.getHours() >= 12 ? 'PM' : 'AM';

  document.getElementById('hh').textContent = hh12;
  document.getElementById('mm').textContent = mm;
  document.getElementById('ss').textContent = ss;
  document.getElementById('mer').textContent = mer;
  document.getElementById('heroDate').textContent = `${DAYS_SHORT[now.getDay()]} ${now.getDate()} ${MONTHS_SHORT[now.getMonth()]}`;

  updateWorldClocks(now);
  updateSky(now);
}

/* ===============================================================
   STEP 3: WORLD CLOCKS PANEL — flip-clock style cards
   Each clock is a dark split-flap card: HH | MM with AM/PM
   tucked in the bottom-left corner, matching a real flip clock.
   =============================================================== */
function updateWorldClocks(now){
  const list = document.getElementById('worldClockList');
  list.innerHTML = '';
  const utcMillis = now.getTime() + now.getTimezoneOffset()*60000;
  WORLD_CLOCKS.forEach(c=>{
    const cityTime = new Date(utcMillis + c.offset*3600000);
    const hour24 = cityTime.getHours();
    const minute = cityTime.getMinutes();
    const hour12 = ((hour24+11)%12)+1;
    const meridiem = hour24 >= 12 ? 'PM' : 'AM';

    const item = document.createElement('div');
    item.className = 'wc-flip-item';
    item.innerHTML =
      `<div class="wc-flip-city"><span class="flag">${c.flag}</span><span>${c.name}</span></div>` +
      `<div class="flip-clock">` +
        `<div class="flip-half"><span class="flip-num">${pad(hour12)}</span></div>` +
        `<div class="flip-half"><span class="flip-num">${pad(minute)}</span></div>` +
        `<div class="flip-meridiem">${meridiem}</div>` +
      `</div>`;
    list.appendChild(item);
  });
}

/* ===============================================================
   STEP 4: SKY COLOR ENGINE — the sky changes with the real time
   =============================================================== */
const skyKeyframes = [
  { h:0,  sky:['#050817','#0d1330','#182552','#243a72'], sun:0,   moon:1,   stars:1,   ray:0,    dim:0.42, sunTop:70, sunLeft:80, cB:0.55 },
  { h:5,  sky:['#0c1330','#1b2550','#3a3f74','#6a5e88'], sun:0,   moon:0.6, stars:0.6, ray:0.05, dim:0.32, sunTop:92, sunLeft:14, cB:0.6  },
  { h:6.2,sky:['#2a2c55','#7a5b7a','#e2896f','#ffd0a0'], sun:0.9, moon:0,   stars:0,   ray:0.35, dim:0.12, sunTop:82, sunLeft:14, cB:0.9  },
  { h:8,  sky:['#2f8fdc','#63b6ea','#a9dcf6','#eef7ff'], sun:1,   moon:0,   stars:0,   ray:0.5,  dim:0.02, sunTop:46, sunLeft:22, cB:1    },
  { h:12, sky:['#2f8fe0','#66c1f3','#bfe6fb','#fdf7e6'], sun:1,   moon:0,   stars:0,   ray:0.55, dim:0,    sunTop:14, sunLeft:50, cB:1.05 },
  { h:15, sky:['#3a95e3','#77c3ef','#c9e8f7','#fdf1da'], sun:1,   moon:0,   stars:0,   ray:0.5,  dim:0.02, sunTop:30, sunLeft:74, cB:1    },
  { h:17.3,sky:['#3f4f8f','#c06a6a','#f0a15c','#ffdca0'],sun:1,   moon:0,   stars:0,   ray:0.45, dim:0.14, sunTop:78, sunLeft:86, cB:0.92 },
  { h:18.7,sky:['#241a3d','#6a3f63','#c96a5e','#ffb27a'],sun:0.85,moon:0.15,stars:0.15,ray:0.25, dim:0.28, sunTop:92, sunLeft:88, cB:0.7  },
  { h:19.5,sky:['#111333','#241f4c','#4c3d70','#7d5f7f'],sun:0.1, moon:0.6, stars:0.55,ray:0.05, dim:0.36, sunTop:98, sunLeft:88, cB:0.6  },
  { h:21, sky:['#080b22','#111a3c','#1e2e5c','#33427c'], sun:0,   moon:1,   stars:0.9, ray:0,    dim:0.4,  sunTop:100,sunLeft:80, cB:0.55 },
  { h:24, sky:['#050817','#0d1330','#182552','#243a72'], sun:0,   moon:1,   stars:1,   ray:0,    dim:0.42, sunTop:70, sunLeft:80, cB:0.55 }
];
const dayparts = [
  {h:0,label:'Night'},{h:5,label:'Dawn'},{h:6.2,label:'Sunrise'},{h:8,label:'Morning'},
  {h:12,label:'Midday'},{h:15,label:'Afternoon'},{h:17.3,label:'Sunset'},{h:18.7,label:'Dusk'},
  {h:19.5,label:'Dusk'},{h:21,label:'Night'},{h:24,label:'Night'}
];
function lerp(a,b,t){ return a+(b-a)*t; }
function lerpHex(c1,c2,t){
  const p1=[1,3,5].map(i=>parseInt(c1.slice(i,i+2),16));
  const p2=[1,3,5].map(i=>parseInt(c2.slice(i,i+2),16));
  const p=p1.map((v,i)=>Math.round(lerp(v,p2[i],t)));
  return '#'+p.map(v=>v.toString(16).padStart(2,'0')).join('');
}
function updateSky(now){
  const hour = now.getHours() + now.getMinutes()/60 + now.getSeconds()/3600;
  let a=skyKeyframes[0], b=skyKeyframes[skyKeyframes.length-1];
  for(let i=0;i<skyKeyframes.length-1;i++){
    if(hour>=skyKeyframes[i].h && hour<=skyKeyframes[i+1].h){ a=skyKeyframes[i]; b=skyKeyframes[i+1]; break; }
  }
  const t = (hour-a.h)/(b.h-a.h || 1);
  const root = document.documentElement.style;
  root.setProperty('--sky-a', lerpHex(a.sky[0],b.sky[0],t));
  root.setProperty('--sky-b', lerpHex(a.sky[1],b.sky[1],t));
  root.setProperty('--sky-c', lerpHex(a.sky[2],b.sky[2],t));
  root.setProperty('--sky-d', lerpHex(a.sky[3],b.sky[3],t));
  root.setProperty('--sun-opacity', lerp(a.sun,b.sun,t));
  root.setProperty('--moon-opacity', lerp(a.moon,b.moon,t));
  root.setProperty('--stars-opacity', lerp(a.stars,b.stars,t));
  root.setProperty('--ray-opacity', lerp(a.ray,b.ray,t));
  root.setProperty('--ambient-dim', lerp(a.dim,b.dim,t));
  root.setProperty('--sun-top', lerp(a.sunTop,b.sunTop,t)+'%');
  root.setProperty('--sun-left', lerp(a.sunLeft,b.sunLeft,t)+'%');
  root.setProperty('--cloud-brightness', lerp(a.cB,b.cB,t));

  let part='Night';
  for(let i=0;i<dayparts.length-1;i++){ if(hour>=dayparts[i].h && hour<dayparts[i+1].h){ part=dayparts[i].label; break; } }
  document.getElementById('daypartTag').textContent = part;
}

/* ===============================================================
   STEP 5: STARS
   =============================================================== */
const starsEl = document.getElementById('stars');
for(let i=0;i<180;i++){
  const s = document.createElement('div');
  s.className='star';
  const size = (Math.random()*2 + 0.6).toFixed(1);
  s.style.width = size+'px'; s.style.height = size+'px';
  s.style.left = (Math.random()*100)+'%'; s.style.top = (Math.random()*68)+'%';
  s.style.setProperty('--tw-min', (Math.random()*0.3).toFixed(2));
  s.style.setProperty('--tw-max', (0.6+Math.random()*0.4).toFixed(2));
  s.style.animationDuration = (2 + Math.random()*4).toFixed(1)+'s';
  s.style.animationDelay = (Math.random()*5).toFixed(1)+'s';
  starsEl.appendChild(s);
}

/* ===============================================================
   STEP 6: REALISTIC, VOLUMETRIC CLOUDS
   ------------------------------------------------------------
   Each cloud is a random cluster of soft, irregular, ROTATED
   ELLIPSES (not perfect circles), so no two clouds ever look
   alike. Puffs higher in the cluster are painted lighter (as if
   lit from above) and puffs lower down are painted cooler/dimmer,
   which gives each cloud a believable sense of volume. A separate,
   heavily-blurred "shadow" ellipse sits underneath every cluster
   to ground it in space. Three depth layers (back / mid / front)
   create atmospheric parallax, each with its own speed, blur,
   and opacity.
   =============================================================== */
const cloudsEl = document.getElementById('clouds');
let cloudUid = 0;

function buildCloudSVG(uid, tone, puffCount, blurAmount){
  const bright = tone === 'light';
  const colorTop    = bright ? 'rgba(255,255,255,1)'    : 'rgba(228,232,240,0.98)';
  const colorMiddle = bright ? 'rgba(255,255,255,0.92)' : 'rgba(202,209,225,0.9)';
  const colorBottom = bright ? 'rgba(196,206,226,0.5)'  : 'rgba(132,144,170,0.5)';
  const shadowColor = bright ? 'rgba(150,163,190,0.32)' : 'rgba(90,100,126,0.38)';

  // A soft, heavily-blurred ellipse sitting beneath the puffs — gives the
  // whole cloud a sense of weight/volume instead of looking paper-flat.
  const groundShadow = `<ellipse cx="115" cy="80" rx="92" ry="20" fill="${shadowColor}"/>`;

  // Scatter puffCount irregular, independently-rotated ellipses. Puffs
  // positioned higher in the cluster are painted lighter (catching more
  // light from above); lower puffs are painted cooler/dimmer.
  let puffs = '';
  for(let i=0; i<puffCount; i++){
    const cx  = 28 + Math.random()*164;
    const cy  = 38 + Math.random()*48;
    const rx  = 18 + Math.random()*30;
    const ry  = 13 + Math.random()*20;
    const rot = (Math.random()*36 - 18).toFixed(1);
    const fill = cy < 55 ? colorTop : (cy < 72 ? colorMiddle : colorBottom);
    puffs += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${fill}" transform="rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
  }

  return `
  <svg width="220" height="110" viewBox="0 0 220 110" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="sf${uid}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="${blurAmount}"/>
      </filter>
      <filter id="sfShadow${uid}" x="-90%" y="-90%" width="280%" height="280%">
        <feGaussianBlur stdDeviation="${(blurAmount*1.9).toFixed(1)}"/>
      </filter>
    </defs>
    <g filter="url(#sfShadow${uid})">${groundShadow}</g>
    <g filter="url(#sf${uid})">${puffs}</g>
  </svg>`;
}

function makeCloud(layer){
  // "back" = distant/hazy/slow · "mid" = mid-depth · "front" = nearest/crisp/fast
  let scale, top, duration, opacity, blurAmount;
  if(layer === 'back'){
    scale = 0.3 + Math.random()*0.5;  top = Math.random()*40;
    duration = 110 + Math.random()*90; opacity = 0.22 + Math.random()*0.22; blurAmount = 5.5 + Math.random()*3;
  } else if(layer === 'mid'){
    scale = 0.55 + Math.random()*0.7; top = 15 + Math.random()*40;
    duration = 70 + Math.random()*60;  opacity = 0.4 + Math.random()*0.3;  blurAmount = 3.2 + Math.random()*2;
  } else {
    scale = 0.8 + Math.random()*1.1;  top = 25 + Math.random()*50;
    duration = 42 + Math.random()*55;  opacity = 0.6 + Math.random()*0.35; blurAmount = 1.8 + Math.random()*1.8;
  }
  const delay = -Math.random()*duration;
  const puffCount = 8 + Math.floor(Math.random()*7); // 8–14 puffs per cloud
  const tone = Math.random() < 0.72 ? 'light' : 'shadow';

  const wrap = document.createElement('div');
  wrap.className = 'cloud-in';
  wrap.style.top = top + '%';
  wrap.style.left = '0';
  wrap.style.width = (220*scale) + 'px';
  wrap.style.animationDuration = duration + 's';
  wrap.style.animationDelay = delay + 's';
  wrap.style.zIndex = Math.round(top) + (layer==='back'?0:layer==='mid'?30:60);

  const body = document.createElement('div');
  body.className = 'cloud-body';
  body.style.opacity = opacity.toFixed(2);
  body.style.animationDuration = (5+Math.random()*6) + 's';
  body.style.animationDelay = (-Math.random()*6) + 's';
  body.innerHTML = buildCloudSVG(cloudUid++, tone, puffCount, blurAmount.toFixed(1));
  body.querySelector('svg').setAttribute('width', 220*scale);
  body.querySelector('svg').setAttribute('height', 110*scale);

  wrap.appendChild(body);
  cloudsEl.appendChild(wrap);
}
for(let i=0;i<10;i++) makeCloud('back');
for(let i=0;i<8;i++)  makeCloud('mid');
for(let i=0;i<7;i++)  makeCloud('front');

/* ===============================================================
   STEP 7: MOON PHASE MATH (also powers the Telugu calendar)
   =============================================================== */
const SYNODIC = 29.530588853;
const NEW_MOON_EPOCH = Date.UTC(2000,0,6,18,14,0);
const MASA_NAMES = ['Chaitra','Vaisakha','Jyeshta','Ashadha','Sravana','Bhadrapada','Aswayuja','Kartika','Margasira','Pushya','Magha','Phalguna'];
const TITHI_SHUKLA = ['Padyami','Vidiya','Tadiya','Chavithi','Panchami','Shashti','Saptami','Ashtami','Navami','Dashami','Ekadasi','Dwadasi','Trayodasi','Chaturdasi','Pournami'];
const TITHI_KRISHNA = ['Padyami','Vidiya','Tadiya','Chavithi','Panchami','Shashti','Saptami','Ashtami','Navami','Dashami','Ekadasi','Dwadasi','Trayodasi','Chaturdasi','Amavasya'];

function moonAgeDays(date){
  let age = ((date.getTime()-NEW_MOON_EPOCH)/86400000) % SYNODIC;
  if(age<0) age += SYNODIC;
  return age;
}
function tithiInfo(date){
  const age = moonAgeDays(date);
  let tithiNum = Math.floor(age/SYNODIC*30)+1;
  if(tithiNum>30) tithiNum=30;
  const isShukla = tithiNum<=15;
  const idx = (isShukla ? tithiNum : tithiNum-15)-1;
  const tithiName = isShukla ? TITHI_SHUKLA[idx] : TITHI_KRISHNA[idx];
  return { paksha:isShukla?'Shukla Paksha':'Krishna Paksha', tithiName, isFullMoon:tithiNum===15, isNewMoon:tithiNum===30, age };
}
function nearestNewMoon(date){
  const diffDays = (date.getTime()-NEW_MOON_EPOCH)/86400000;
  const k = Math.round(diffDays/SYNODIC);
  return new Date(NEW_MOON_EPOCH + k*SYNODIC*86400000);
}
function masaName(date){
  const year = date.getUTCFullYear();
  let anchor = nearestNewMoon(new Date(Date.UTC(year,2,20)));
  if(date.getTime() < anchor.getTime()) anchor = nearestNewMoon(new Date(Date.UTC(year-1,2,20)));
  let idx = Math.floor((date.getTime()-anchor.getTime())/86400000/SYNODIC);
  idx = Math.max(0, Math.min(11, idx));
  return MASA_NAMES[idx];
}
function moonPhaseLabel(age){
  const illum = (1-Math.cos(2*Math.PI*age/SYNODIC))/2; // 0 = new moon, 1 = full moon
  let label, icon;
  if(age<1.5){label='New Moon';icon='🌑';}
  else if(age<6.4){label='Waxing Crescent';icon='🌒';}
  else if(age<8.4){label='First Quarter';icon='🌓';}
  else if(age<13.8){label='Waxing Gibbous';icon='🌔';}
  else if(age<15.8){label='Full Moon';icon='🌕';}
  else if(age<21.2){label='Waning Gibbous';icon='🌖';}
  else if(age<23.2){label='Last Quarter';icon='🌗';}
  else {label='Waning Crescent';icon='🌘';}
  return { label, icon, illum, waxing: age < SYNODIC/2 };
}

// Draws the correct crescent / gibbous / full / new shape on the sky moon.
function paintSkyMoon(age){
  const mp = moonPhaseLabel(age);
  const shadow = document.getElementById('moonShadow');
  const dir = mp.waxing ? 1 : -1;
  shadow.style.transform = `translateX(${dir * mp.illum * 100}%)`;
  document.documentElement.style.setProperty('--moon-halo-strength', (0.12 + mp.illum*0.35).toFixed(2));
}

const todayUTC = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 12));
const todayTithi = tithiInfo(todayUTC);
paintSkyMoon(todayTithi.age);
document.getElementById('calMasam').textContent = masaName(todayUTC) + ' Masam';
document.getElementById('calSub').textContent = `${todayTithi.paksha} · ${todayTithi.tithiName} — approximate, based on lunar phase`;

/* ===============================================================
   STEP 8: DAILY WEATHER (demo data — swap dailyWeather() for a
   real weather API call if you have one)
   =============================================================== */
const CONDITIONS = [
  {name:'Sunny',icon:'☀️'},{name:'Partly Cloudy',icon:'⛅'},{name:'Cloudy',icon:'☁️'},
  {name:'Light Rain',icon:'🌦️'},{name:'Rain',icon:'🌧️'},{name:'Thunderstorm',icon:'⛈️'},{name:'Misty',icon:'🌫️'}
];
function seededRandom(seedText){
  let h = 0;
  for(let i=0;i<seedText.length;i++){ h = (Math.imul(31,h) + seedText.charCodeAt(i)) | 0; }
  return function(){
    h = Math.imul(h ^ (h>>>15), 1 | h);
    h ^= h + Math.imul(h ^ (h>>>7), 61 | h);
    return ((h ^ (h>>>14)) >>> 0) / 4294967296;
  };
}
function dailyWeather(date){
  const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
  const rnd = seededRandom(key);
  const dayOfYear = Math.floor((date - new Date(Date.UTC(date.getUTCFullYear(),0,0))) / 86400000);
  const seasonal = Math.sin((dayOfYear/365)*2*Math.PI - 1.3) * 3;
  const base = 27 + seasonal;
  const tempMax = Math.round(base + rnd()*5);
  const tempMin = Math.round(tempMax - 5 - rnd()*3);
  const cond = CONDITIONS[Math.floor(rnd()*CONDITIONS.length)];
  const humidity = Math.round(55 + rnd()*35);
  const windSpeed = Math.round(8 + rnd()*22);
  const sunriseMin = 358 + Math.round((rnd()-0.5)*6);
  const sunsetMin  = 1127 + Math.round((rnd()-0.5)*6);
  return {
    tempMax, tempMin, cond, humidity, windSpeed,
    sunrise: minutesToClock(sunriseMin),
    sunset: minutesToClock(sunsetMin),
    sunriseMin, sunsetMin
  };
}
function minutesToClock(mins){
  let h = Math.floor(mins/60), m = mins%60;
  const mer = h>=12 ? 'PM' : 'AM';
  let hh = h%12; if(hh===0) hh = 12;
  return `${pad(hh)}:${pad(m)} ${mer}`;
}
function eclipseOnDate(date){
  const key = `${date.getUTCFullYear()}-${pad(date.getUTCMonth()+1)}-${pad(date.getUTCDate())}`;
  return SOLAR_ECLIPSES.find(e => e.date === key) || null;
}

/* ===============================================================
   STEP 9: UPDATE "DAY DETAILS" + SUN ARC (called on load and
   every time a calendar date is clicked)
   =============================================================== */
const capsuleRow = document.getElementById('capsuleRow');
function updateDetailPanel(date, isToday){
  capsuleRow.classList.add('panel-anim');
  setTimeout(()=>{
    const w = dailyWeather(date);
    const ti = tithiInfo(date);
    const mp = moonPhaseLabel(ti.age);

    document.getElementById('capSunrise').textContent = w.sunrise;
    document.getElementById('capSunset').textContent = w.sunset;
    document.getElementById('capMoon').textContent = mp.label;
    document.getElementById('capMoonIcon').textContent = mp.icon;
    document.getElementById('capCond').textContent = w.cond.name;
    document.getElementById('capCondIcon').textContent = w.cond.icon;
    document.getElementById('capHigh').textContent = w.tempMax + '°C';
    document.getElementById('capLow').textContent = w.tempMin + '°C';

    document.getElementById('arcSunrise').textContent = w.sunrise;
    document.getElementById('arcSunset').textContent = w.sunset;
    const daylightMin = w.sunsetMin - w.sunriseMin;
    document.getElementById('arcDaylight').textContent = `${Math.floor(daylightMin/60)}h ${daylightMin%60}m of daylight`;
    positionSunMarker(w.sunriseMin, w.sunsetMin, isToday);

    document.getElementById('detailPanelSub').textContent = isToday
      ? 'Today · tap any date below to preview it'
      : `${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()}`;

    if(isToday){
      document.getElementById('heroTemp').textContent = w.tempMax + '°C';
      document.getElementById('heroCondition').textContent = w.cond.name;
      document.getElementById('stripFeels').textContent = (w.tempMax-3) + '°C';
      document.getElementById('stripHumidity').textContent = w.humidity + '%';
      document.getElementById('stripWind').textContent = w.windSpeed + ' km/h';
    }
    capsuleRow.classList.remove('panel-anim');
  }, 200);
}

// Moves the little glowing dot along the sunrise-to-sunset arc.
function positionSunMarker(sunriseMin, sunsetMin, isToday){
  const marker = document.getElementById('sunArcMarker');
  if(!isToday){ marker.style.opacity = '0.35'; }
  else { marker.style.opacity = '1'; }
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();
  let t = (nowMin - sunriseMin) / (sunsetMin - sunriseMin);
  t = Math.max(0, Math.min(1, t));
  const cx = 150, cy = 90, r = 85;
  const angleDeg = 180 - 180*t;
  const angleRad = angleDeg * Math.PI/180;
  const x = cx + r*Math.cos(angleRad);
  const y = cy - r*Math.sin(angleRad);
  marker.setAttribute('cx', x.toFixed(1));
  marker.setAttribute('cy', y.toFixed(1));
}

updateDetailPanel(todayUTC, true);

/* ===============================================================
   STEP 10: BUILD THE 7-DAY FORECAST
   =============================================================== */
const forecastEl = document.getElementById('forecast');
for(let i=0;i<7;i++){
  const d = new Date(todayUTC.getTime() + i*86400000);
  const w = dailyWeather(d);
  const card = document.createElement('div');
  card.className = 'fcard glass';
  const label = i===0 ? 'Today' : DAYS_SHORT[d.getUTCDay()];
  card.innerHTML = `<div class="day">${label}</div><div class="icon">${w.cond.icon}</div><div class="temp">${w.tempMax}° <span class="lo">${w.tempMin}°</span></div>`;
  forecastEl.appendChild(card);
}

/* ===============================================================
   STEP 11: BUILD THE MONTHLY CALENDAR
   =============================================================== */
const now = new Date();
const year = now.getFullYear(), month = now.getMonth();
document.getElementById('calMonth').textContent = `${MONTHS_LONG[month]} ${year}`;

const calGrid = document.getElementById('calGrid');
['S','M','T','W','T','F','S'].forEach(d=>{
  const el = document.createElement('div');
  el.className = 'cal-dow';
  el.textContent = d;
  calGrid.appendChild(el);
});

const firstDow = new Date(year,month,1).getDay();
const daysInMonth = new Date(year,month+1,0).getDate();
const todayDate = now.getDate();
for(let i=0;i<firstDow;i++){
  const el = document.createElement('div');
  el.className = 'cal-day muted';
  calGrid.appendChild(el);
}

let selectedCell = null;
for(let d=1; d<=daysInMonth; d++){
  const dateObj = new Date(Date.UTC(year,month,d,12));
  const ti = tithiInfo(dateObj);
  const mp = moonPhaseLabel(ti.age);
  const w = dailyWeather(dateObj);
  const eclipse = eclipseOnDate(dateObj);
  const isToday = d === todayDate;

  const cell = document.createElement('div');
  let classes = 'cal-day';
  if(isToday) classes += ' today';
  if(eclipse) classes += ' eclipse';
  cell.className = classes;

  let tooltip = `${ti.paksha} · ${ti.tithiName}`;
  if(eclipse) tooltip += ` · ${eclipse.label}`;
  cell.setAttribute('data-tip', tooltip);

  let moonTag = '';
  if(ti.isFullMoon) moonTag = '🌕';
  else if(ti.isNewMoon) moonTag = '🌑';
  else if(mp.label === 'First Quarter') moonTag = '🌓';
  else if(mp.label === 'Last Quarter') moonTag = '🌗';

  cell.innerHTML =
    `<span class="cdate">${d}</span><span class="cicon">${w.cond.icon}</span><span class="ctemp">${w.tempMax}°</span>` +
    (moonTag ? `<span class="moon-tag">${moonTag}</span>` : '') +
    (eclipse ? `<span class="eclipse-tag">🔴</span>` : '');

  cell.addEventListener('click', (e)=>{
    if(selectedCell) selectedCell.classList.remove('selected');
    cell.classList.add('selected');
    selectedCell = cell;

    const rect = cell.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height) * 1.8;
    ripple.style.width = size+'px'; ripple.style.height = size+'px';
    ripple.style.left = (e.clientX - rect.left)+'px';
    ripple.style.top = (e.clientY - rect.top)+'px';
    cell.appendChild(ripple);
    ripple.addEventListener('animationend', ()=> ripple.remove());

    updateDetailPanel(dateObj, isToday);
  });

  calGrid.appendChild(cell);
}

/* ===============================================================
   STEP 12: CITY SEARCH (updates the label — plug in a real
   weather API call here if you have one)
   =============================================================== */
document.getElementById('citySearch').addEventListener('keydown', (e)=>{
  if(e.key === 'Enter' && e.target.value.trim()){
    document.getElementById('heroLocationText').textContent = e.target.value.trim();
  }
});

/* ===============================================================
   STEP 13: START EVERYTHING
   =============================================================== */
tickClock();
setInterval(tickClock, 1000);