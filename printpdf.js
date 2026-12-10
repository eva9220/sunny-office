// 手機／平板「列印」：iPhone Safari 常常叫不出列印視窗，所以改成做成 PDF，
// 再用「分享 → 列印」或「開啟 PDF → 列印」。電腦照舊用 window.print()。
(function(){
function ld(u){return new Promise(function(r,j){var s=document.createElement("script");s.src=u;s.onload=r;s.onerror=j;document.head.appendChild(s)})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
window.isTouchPrint=function(){try{return matchMedia("(pointer:coarse)").matches}catch(e){return false}};
function ready(bl,name,f){var old=document.getElementById("pdfok");if(old)old.remove();var u=URL.createObjectURL(bl),d=document.createElement("div");d.id="pdfok";
 d.style.cssText="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99999;background:#fff;border:3px solid #4d4a47;border-radius:20px;padding:16px 18px;width:min(360px,92vw);max-height:94vh;overflow:auto;text-align:center;font:16px/1.6 sans-serif;color:#4d4a47;box-shadow:0 8px 30px rgba(0,0,0,.3)";
 var bs="display:block;width:100%;margin:8px 0 0;border:0;border-radius:99px;padding:11px;font:inherit;font-size:16px;cursor:pointer;text-decoration:none;box-sizing:border-box";
 var can=!!(navigator.canShare&&navigator.canShare({files:[f]}));
 d.innerHTML='<b>✅ 列印用的 PDF 做好了</b><div style="font-size:13px;color:#8c857d;margin-top:2px">'+esc(name)+'</div>'+
  '<div style="font-size:13px;text-align:left;background:#fbf6ef;border-radius:10px;padding:8px 10px;margin-top:8px">按「📤 分享」→ 往下滑選「<b>列印</b>」<br>或按「📄 開啟 PDF」→ 右上角分享 →「<b>列印</b>」</div>'+
  (can?'<button id="pk1" style="'+bs+';background:#c98a2b;color:#fff;font-weight:700">📤 分享（選「列印」）</button>':'')+
  '<a id="pk2" href="'+u+'" target="_blank" rel="noopener" style="'+bs+';background:#f3e6c2;color:#4d4a47">📄 開啟 PDF</a>'+
  '<button id="pk3" style="'+bs+';background:#eee;color:#4d4a47">⬇️ 下載</button><button id="pk4" style="'+bs+';background:none;color:#8c857d">關閉</button>';
 document.body.appendChild(d);
 if(can)d.querySelector("#pk1").onclick=function(){navigator.share({files:[f]}).catch(function(){})};
 d.querySelector("#pk3").onclick=function(){var a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},1000)};
 d.querySelector("#pk4").onclick=function(){d.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}}
// o: el 要印的區塊（需有 id）、name 檔名、margin 頁邊（mm）、width 區塊寬度、cuts 每頁開頭的元素、rows 可以換頁的位置（例如 tr）、scale、prep(d) 複本額外調整、land 橫式
window.mkPdf=async function(o){
 if(!window.html2canvas)await ld("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
 if(!window.jspdf)await ld("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
 var m=o.margin||0,info={},fx=document.createElement("style");
 fx.textContent="body>iframe.html2canvas-container:not(#x){display:block!important}";document.head.appendChild(fx);
 try{
 var cv=await html2canvas(o.el,{scale:o.scale||2,backgroundColor:"#fff",windowWidth:o.ww||1200,scrollX:0,scrollY:0,foreignObjectRendering:!!o.fo,onclone:function(d){
  // 在複本裡套用列印樣式（畫面不會閃）
  d.querySelectorAll("style").forEach(function(s){s.textContent=s.textContent.replace(/@media\s+print\s*\{/g,"@media print,screen{")});
  d.querySelectorAll("input").forEach(function(x){if(x.type==="checkbox"||x.type==="radio"){if(x.checked)x.setAttribute("checked","");else x.removeAttribute("checked")}else x.setAttribute("value",x.value)});
  d.querySelectorAll("textarea").forEach(function(x){x.textContent=x.value});
  var root=d.getElementById(o.el.id);if(!root)return;if(o.width)root.style.width=o.width;if(o.css){var xs=d.createElement("style");xs.textContent=o.css;d.head.appendChild(xs)}if(o.prep)o.prep(d,root);
  var R=root.getBoundingClientRect();info.W=R.width;info.H=root.scrollHeight||R.height;
  info.st=o.cuts?[].map.call(root.querySelectorAll(o.cuts),function(e){return e.getBoundingClientRect().top-R.top}):[];
  info.rw=o.rows?[].map.call(root.querySelectorAll(o.rows),function(e){return e.getBoundingClientRect().bottom-R.top}):[];
  info.im=[].map.call(root.querySelectorAll("img"),function(im){var r=im.getBoundingClientRect();return r.width?[im.currentSrc||im.src,r.left-R.left,r.top-R.top,r.width,r.height]:null}).filter(Boolean)}});
 }finally{fx.remove()}
 var W=info.W||cv.width/(o.scale||2),k=cv.width/W;
 // Safari 在 foreignObject 模式會漏畫圖片，補畫上去
 try{var cx=cv.getContext("2d");cx.setTransform(1,0,0,1,0,0);for(var q=0;q<(info.im||[]).length;q++){var it=info.im[q],ig=await new Promise(function(r){var i=new Image();i.onload=function(){r(i)};i.onerror=function(){r(null)};i.src=it[0]});if(ig)cx.drawImage(ig,it[1]*k,it[2]*k,it[3]*k,it[4]*k)}}catch(x){}
 var L=!!o.land,cw=(L?297:210)-2*m,ch=(L?210:297)-2*m,PH=W*ch/cw,H=cv.height/k,st=(info.st&&info.st.length?info.st:[0]).slice().sort(function(a,b){return a-b}),rw=(info.rw||[]).slice().sort(function(a,b){return a-b}),S=[];
 if(st[0]>2)st.unshift(0);
 st.forEach(function(y,i){var end=i+1<st.length?st[i+1]:H;while(end-y>PH+1){var cut=0;rw.forEach(function(r){if(r>y+20&&r<=y+PH)cut=r});if(!cut)cut=y+PH;S.push([y,cut]);y=cut}if(end-y>2)S.push([y,end])});
 var P=new jspdf.jsPDF(L?"l":"p","mm","a4");
 S.forEach(function(s,i){var h=Math.min(Math.round((s[1]-s[0])*k),cv.height-Math.round(s[0]*k));if(h<1)return;var c=document.createElement("canvas");c.width=cv.width;c.height=h;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,h);g.drawImage(cv,0,Math.round(s[0]*k),cv.width,h,0,0,cv.width,h);
  if(i)P.addPage();P.addImage(c.toDataURL("image/jpeg",.9),"JPEG",m,m,cw,Math.min(ch,h/k*cw/W))});
 var bl=P.output("blob"),f=new File([bl],o.name,{type:"application/pdf"});ready(bl,o.name,f);return S.length};
})();
