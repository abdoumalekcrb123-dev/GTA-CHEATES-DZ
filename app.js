import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, query, where, onSnapshot, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCwPRwaXzKpZQUyvsGwXcu71UjbuVLDiTM",
  authDomain: "nexplaying-b3ef5.firebaseapp.com",
  projectId: "nexplaying-b3ef5",
  storageBucket: "nexplaying-b3ef5.firebasestorage.app",
  messagingSenderId: "1089423551591",
  appId: "1:1089423551591:web:2410d42b5e25c5a61f38c2",
  measurementId: "G-7WK9H7FZ35"
};

// قاعدة مستقلة داخل مشروع Firebase الموجود: collection = gtaCheats
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const starterCodes = [
 {id:"gtav-health-ps",game:"GTA V",device:"PlayStation",category:"health",title:"الصحة والدرع",code:"RIGHT, X, RIGHT, LEFT, RIGHT, R1, RIGHT, LEFT, X, TRIANGLE",note:"PS3 / PS4 / PS5 — أثناء اللعب"},
 {id:"gtav-health-xbox",game:"GTA V",device:"Xbox",category:"health",title:"الصحة والدرع",code:"RIGHT, A, RIGHT, LEFT, RIGHT, RB, RIGHT, LEFT, A, Y",note:"Xbox 360 / One / Series"},
 {id:"gtav-health-pc",game:"GTA V",device:"PC",category:"health",title:"الصحة والدرع",code:"TURTLE",note:"اكتب الكلمة أثناء اللعب أو استعمل هاتف اللعبة"},
 {id:"gtav-weapons-pc",game:"GTA V",device:"PC",category:"weapons",title:"أسلحة وذخيرة",code:"TOOLUP",note:"PC — كلمة الغش داخل اللعبة"},
 {id:"gtav-wanted-pc",game:"GTA V",device:"PC",category:"world",title:"خفض مستوى المطاردة",code:"LAWYERUP",note:"PC — ينقص مستوى النجوم"},
 {id:"gtaiv-health-phone",game:"GTA IV",device:"PlayStation",category:"health",title:"صحة ودرع وذخيرة",code:"482-555-0100",note:"أدخل الرقم في هاتف الشخصية داخل اللعبة"},
 {id:"gtasa-health-pc",game:"GTA San Andreas",device:"PC",category:"health",title:"صحة ودرع ومال",code:"HESOYAM",note:"PC — قد يؤثر استعمال الأكواد على التقدم/التقييم"},
 {id:"gtavc-health-pc",game:"GTA Vice City",device:"PC",category:"health",title:"استعادة الصحة",code:"ASPIRINE",note:"PC — أدخل الكلمة أثناء اللعب"},
 {id:"gta3-health-pc",game:"GTA III",device:"PC",category:"health",title:"استعادة الصحة",code:"GESUNDHEIT",note:"PC — أدخل الكلمة أثناء اللعب"}
];

let codes = [];
let selectedGame = "all";
const $ = id => document.getElementById(id);
const categoryNames = {health:"الصحة والدرع",weapons:"الأسلحة",vehicles:"المركبات",world:"العالم والشرطة"};
$("year").textContent = new Date().getFullYear();

function showToast(message) {
 const t=$("toast"); t.textContent=message; t.classList.add("show");
 setTimeout(()=>t.classList.remove("show"),2100);
}
function escapeHTML(s="") { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function render() {
 const term=$("searchInput").value.trim().toLowerCase();
 const device=$("deviceFilter").value, category=$("categoryFilter").value;
 const filtered=codes.filter(c=>{
  const gameOK=selectedGame==="all" || (selectedGame==="other" ? !["GTA V","GTA IV","GTA San Andreas","GTA Vice City","GTA III","GTA VI"].includes(c.game) : c.game===selectedGame);
  const deviceOK=device==="all" || c.device===device;
  const catOK=category==="all" || c.category===category;
  const text=[c.title,c.game,c.code,c.note,c.device,categoryNames[c.category]].join(" ").toLowerCase();
  return gameOK&&deviceOK&&catOK&&text.includes(term);
 });
 $("codeCount").textContent=codes.length;
 $("resultsText").textContent=`عرض ${filtered.length} من ${codes.length} كود`;
 $("emptyState").hidden=filtered.length!==0;
 $("codeList").innerHTML=filtered.map(c=>`
  <article class="code-card">
   <div class="code-top"><div><div class="code-title">${escapeHTML(c.title)}</div><div class="code-game">${escapeHTML(c.game)}</div></div></div>
   <div class="tags"><span class="tag">${escapeHTML(c.device)}</span><span class="tag">${escapeHTML(categoryNames[c.category]||"متنوع")}</span></div>
   <div class="code-value">${escapeHTML(c.code)}</div>
   <div class="code-bottom"><span class="code-note">${escapeHTML(c.note||"")}</span><button class="copy-btn" data-copy="${escapeHTML(c.code)}">نسخ الكود</button></div>
  </article>`).join("");
}
$("gameGrid").addEventListener("click",e=>{
 const tile=e.target.closest("[data-game]"); if(!tile)return;
 selectedGame=tile.dataset.game;
 document.querySelectorAll(".game-tile").forEach(x=>x.classList.toggle("active",x===tile));
 render();
});
["searchInput","deviceFilter","categoryFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
$("resetBtn").addEventListener("click",()=>{$("searchInput").value="";$("deviceFilter").value="all";$("categoryFilter").value="all";selectedGame="all";document.querySelectorAll(".game-tile").forEach(x=>x.classList.toggle("active",x.dataset.game==="all"));render();});
$("codeList").addEventListener("click",async e=>{
 const btn=e.target.closest("[data-copy]");if(!btn)return;
 try{await navigator.clipboard.writeText(btn.dataset.copy);showToast("تم نسخ الكود ✓");}
 catch{showToast("انسخ الكود يدوياً من المربع");}
});
$("menuBtn").addEventListener("click",()=>$("mobileNav").classList.toggle("open"));

// تحميل مباشر من Firestore: أي كود منشور جديد يظهر للزوار تلقائياً.
try {
 const q=query(collection(db,"gtaCheats"),where("published","==",true),orderBy("createdAt","desc"));
 onSnapshot(q,snapshot=>{
  const remote=snapshot.docs.map(d=>({id:d.id,...d.data()}));
  // الأكواد الأولية تبقى كمرجع، وأي نسخة منشورة بنفس المعرّف تستبدلها.
  const map=new Map(starterCodes.map(c=>[c.id,c]));
  remote.forEach(c=>map.set(c.id,c));
  codes=[...map.values()];
  $("connectionNote").textContent="متصل بقاعدة البيانات — الأكواد المنشورة تتحدث تلقائياً.";
  render();
 },error=>{
  console.error(error);
  codes=starterCodes;
  $("connectionNote").textContent="تعذر الاتصال بقاعدة البيانات حالياً؛ نعرض الأكواد الأساسية. تحقق من إعدادات Firestore وقواعد الحماية.";
  render();
 });
} catch(e) {
 console.error(e); codes=starterCodes; render();
 $("connectionNote").textContent="الأكواد الأساسية ظاهرة. أكمل إعداد Firebase لتفعيل التحديث المباشر.";
}
