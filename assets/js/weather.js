/* SP Weather — live data via Open-Meteo (free, no key), fetched in the visitor's browser.
   NEVER invents a temperature: if the fetch fails, the page shows an error, not fake weather. */
(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
function $all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
var unit = localStorage.getItem("spw-unit") || "c";
var myDistrict = localStorage.getItem("spw-district") || "";
var codes = {0:"পরিষ্কার আকাশ",1:"প্রধানত পরিষ্কার",2:"আংশিক মেঘলা",3:"মেঘলা",45:"কুয়াশা",48:"তুষার কুয়াশা",51:"হালকা গুঁড়ি বৃষ্টি",53:"গুঁড়ি বৃষ্টি",55:"ভারী গুঁড়ি বৃষ্টি",61:"হালকা বৃষ্টি",63:"বৃষ্টি",65:"ভারী বৃষ্টি",66:"হালকা বরফ-বৃষ্টি",67:"বরফ-বৃষ্টি",71:"হালকা তুষার",73:"তুষার",75:"ভারী তুষার",77:"তুষারকণা",80:"হালকা ঝড়ো বৃষ্টি",81:"ঝড়ো বৃষ্টি",82:"প্রবল ঝড়ো বৃষ্টি",85:"হালকা তুষার ঝড়",86:"তুষার ঝড়",95:"বজ্রঝড়",96:"বজ্রঝড় ও শিলা",99:"বজ্রঝড় ও ভারী শিলা"};
function fmtT(c){ if(c==null) return "—"; return unit==="f" ? Math.round(c*9/5+32)+"°F" : Math.round(c)+"°C"; }
function toggleUnit(){ unit = unit==="c" ? "f" : "c"; localStorage.setItem("spw-unit", unit); document.querySelectorAll("[data-unit-btn]").forEach(function(b){ b.textContent = unit==="c" ? "°C / °F" : "°F / °C"; }); loadAll(); }
function toggleDark(){ document.body.classList.toggle("dark"); localStorage.setItem("spw-dark", document.body.classList.contains("dark")?"1":"0"); }
if(localStorage.getItem("spw-dark")==="1") document.body.classList.add("dark");
function fetchWx(lat, lon){
  var u = "https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover"+
    "&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Asia%2FDhaka&forecast_days=16";
  return fetch(u).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); });
}
function renderInto(el, d){
  var c = d.current || {};
  var cond = codes[c.weather_code] || "আবহাওয়া তথ্য";
  var html = '<p class="temp">'+fmtT(c.temperature_2m)+'</p><p><strong>'+cond+'</strong> · অনুভূত হয় '+fmtT(c.apparent_temperature)+
    ' · সর্বোচ্চ '+fmtT((d.daily||{}).temperature_2m_max && d.daily.temperature_2m_max[0])+' / সর্বনিম্ন '+fmtT(d.daily && d.daily.temperature_2m_min && d.daily.temperature_2m_min[0])+
    ' · বৃষ্টির সম্ভাবনা '+(c.precipitation_probability==null?"—":c.precipitation_probability+"%")+'</p>'+
    '<p style="font-size:13px;color:#5b6b82">সূর্যোদয় '+(d.daily&&d.daily.sunrise?d.daily.sunrise[0].slice(11):"—")+' · সূর্যাস্ত '+(d.daily&&d.daily.sunset?d.daily.sunset[0].slice(11):"—")+
    ' · আপডেট: '+(c.time||"").replace("T"," ")+' (ঢাকা সময়) · উৎস: Open-Meteo</p>';
  var det = el.parentElement ? el.parentElement.querySelector("[data-details]") : null;
  if(det){
    det.innerHTML =
      '<div class="detail"><div class="v">'+(c.relative_humidity_2m==null?"—":c.relative_humidity_2m+"%")+'</div><div class="l">আর্দ্রতা</div></div>'+
      '<div class="detail"><div class="v">'+(c.wind_speed_10m==null?"—":Math.round(c.wind_speed_10m)+" km/h")+'</div><div class="l">বাতাসের গতি · দিক '+(c.wind_direction_10m==null?"—":Math.round(c.wind_direction_10m)+"°")+'</div></div>'+
      '<div class="detail"><div class="v">'+(c.precipitation_probability==null?"—":c.precipitation_probability+"%")+'</div><div class="l">বৃষ্টির সম্ভাবনা</div></div>'+
      '<div class="detail"><div class="v">'+(c.cloud_cover==null?"—":c.cloud_cover+"%")+'</div><div class="l">মেঘের পরিমাণ</div></div>'+
      '<div class="detail"><div class="v">'+(c.surface_pressure==null?"—":Math.round(c.surface_pressure)+" hPa")+'</div><div class="l">বায়ুচাপ</div></div>'+
      '<div class="detail"><div class="v">'+fmtT(c.apparent_temperature)+'</div><div class="l">অনুভূত তাপমাত্রা</div></div>';
  }
  var hr = el.parentElement ? el.parentElement.querySelector("[data-hourly]") : null;
  if(hr && d.hourly && d.hourly.time){
    var out=""; var now = d.current.time.slice(0,13);
    var start = d.hourly.time.findIndex(function(t){ return t.slice(0,13)>=now; }); if(start<0) start=0;
    for(var i=start;i<Math.min(start+24, d.hourly.time.length);i++){
      out += '<div class="h"><div>'+d.hourly.time[i].slice(11,16)+'</div><div style="font-weight:800">'+fmtT(d.hourly.temperature_2m[i])+'</div><div style="font-size:12px">'+(codes[d.hourly.weather_code[i]]||"")+'</div><div style="font-size:12px">🌧 '+(d.hourly.precipitation_probability?d.hourly.precipitation_probability[i]:"—")+'%</div></div>';
    }
    hr.innerHTML = out;
  }
  var dy = el.parentElement ? el.parentElement.querySelector("[data-daily]") : null;
  if(dy && d.daily && d.daily.time){
    var days = parseInt(el.getAttribute("data-days")||"7",10);
    var rows="";
    for(var j=0;j<Math.min(days, d.daily.time.length);j++){
      var dt = new Date(d.daily.time[j]+"T12:00:00");
      rows += "<tr><td>"+d.daily.time[j]+" ("+["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"][dt.getDay()]+")</td><td>"+(codes[d.daily.weather_code[j]]||"—")+"</td><td>"+fmtT(d.daily.temperature_2m_max[j])+" / "+fmtT(d.daily.temperature_2m_min[j])+"</td><td>"+(d.daily.precipitation_probability_max?d.daily.precipitation_probability_max[j]+"%":"—")+"</td></tr>";
    }
    dy.innerHTML = rows;
  }
  el.innerHTML = html;
}
function cacheKey(lat, lon){ return "spw-wx-"+lat+","+lon; }
function readCache(lat, lon, maxAgeMs){
  try{
    var raw = localStorage.getItem(cacheKey(lat, lon)); if(!raw) return null;
    var c = JSON.parse(raw);
    if(Date.now() - c.t < (maxAgeMs==null ? 30*60*1000 : maxAgeMs)) return c.d; // 30 min cache, per district
  }catch(e){}
  return null;
}
function readStale(lat, lon){
  try{
    var raw = localStorage.getItem(cacheKey(lat, lon)); if(!raw) return null;
    return JSON.parse(raw);
  }catch(e){ return null; }
}
function writeCache(lat, lon, d){
  try{ localStorage.setItem(cacheKey(lat, lon), JSON.stringify({t: Date.now(), d: d})); }catch(e){}
}
function loadOne(el, lat, lon, attempt){
  attempt = attempt || 1;
  var cached = readCache(lat, lon);
  if(cached){ renderInto(el, cached); return; }
  el.innerHTML = "<p>লাইভ আবহাওয়া লোড হচ্ছে…" + (attempt>1 ? " (আবার চেষ্টা "+attempt+"/৩)" : "") + "</p>";
  fetchWx(lat, lon).then(function(d){ writeCache(lat, lon, d); renderInto(el, d); })
  .catch(function(){
    if(attempt < 3){
      setTimeout(function(){ loadOne(el, lat, lon, attempt+1); }, 2500);
    } else {
      var stale = readStale(lat, lon);
      if(stale && stale.d){
        renderInto(el, stale.d);
        var when = new Date(stale.t);
        var note = document.createElement("p");
        note.className = "error";
        note.textContent = "সতর্কতা: এটি সর্বশেষ সংরক্ষিত তথ্য (" + when.toLocaleString("bn-BD") + ") — লাইভ তথ্য এখন আনা যায়নি, তাই পুরোনো তথ্য দেখানো হচ্ছে।";
        el.appendChild(note);
        return;
      }
      el.innerHTML = '<p class="error">লাইভ আবহাওয়ার তথ্য এখন লোড করা যায়নি।</p><p>অনুগ্রহ করে পেজটি রিফ্রেশ করুন, অথবা অফিসিয়াল উৎস দেখুন: <a href="https://bmd.gov.bd/" target="_blank" rel="noopener">বাংলাদেশ আবহাওয়া অধিদপ্তর (bmd.gov.bd)</a>। এই সাইটে ভুয়া তাপমাত্রা দেখানো হয় না।</p><p><button type="button" onclick="window.location.reload()">আবার চেষ্টা করুন</button></p>';
    }
  });
}
function loadAll(){
  $all("[data-live]").forEach(function(el){
    loadOne(el, el.getAttribute("data-lat"), el.getAttribute("data-lon"), 1);
  });
}
document.addEventListener("DOMContentLoaded", function(){
  var mb = $("#menuBtn"); if(mb) mb.addEventListener("click", function(){ var n=$("#mainNav"); if(n) n.style.display = n.style.display==="none" ? "" : "none"; });
  $all("[data-unit-btn]").forEach(function(b){ b.addEventListener("click", toggleUnit); });
  $all("[data-dark-btn]").forEach(function(b){ b.addEventListener("click", toggleDark); });
  var s = $("#districtSearch"); if(s) s.addEventListener("input", function(){
    var q = s.value.trim().toLowerCase();
    $all("[data-district-row]").forEach(function(r){ r.style.display = (!q || r.textContent.toLowerCase().indexOf(q)>-1) ? "" : "none"; });
  });
  var ds = $("#myDistrict"); if(ds && myDistrict) ds.value = myDistrict;
  if(ds) ds.addEventListener("change", function(){ localStorage.setItem("spw-district", ds.value); if(ds.value) window.location.href = "/districts/"+ds.value+"/"; });
  loadAll();
});
})();
