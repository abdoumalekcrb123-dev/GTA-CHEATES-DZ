import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
 apiKey:"AIzaSyCwPRwaXzKpZQUyvsGwXcu71UjbuVLDiTM",
 authDomain:"nexplaying-b3ef5.firebaseapp.com",
 projectId:"nexplaying-b3ef5",
 storageBucket:"nexplaying-b3ef5.firebasestorage.app",
 messagingSenderId:"1089423551591",
 appId:"1:1089423551591:web:2410d42b5e25c5a61f38c2",
 measurementId:"G-7WK9H7FZ35"
};
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
let stopList=null, editingId=null;
function message(id,msg,ok=false){$(id).textContent=msg;$(id).style.color=ok?"#77d69a":"#ff7777";}
onAuthStateChanged(auth,user=>{
 $("loginPanel").hidden=!!user;$("dashboard").hidden=!user;
 if(user){$("userLabel").textContent=user.email||"مالك الموقع";loadAdminList();}
 else if(stopList){stopList();stopList=null;}
});
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();message("loginMessage","جاري تسجيل الدخول...");
 try{await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);message("loginMessage","تم الدخول بنجاح",true);}
 catch(err){message("loginMessage","تعذر الدخول: تحقق من الحساب وكلمة المرور وإعدادات Firebase.");console.error(err);}
});
$("logoutBtn").addEventListener("click",()=>signOut(auth));
$("codeForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!auth.currentUser)return;
 message("saveMessage","جاري الحفظ...");
 try{
  const payload={
   title:$("title").value.trim(),game:$("game").value,device:$("device").value,
   category:$("category").value,code:$("code").value.trim(),note:$("note").value.trim(),
   published:$("published").checked,updatedAt:serverTimestamp()
  };
  if(editingId){await updateDoc(doc(db,"gtaCheats",editingId),payload);editingId=null;$("codeForm").querySelector('button[type="submit"]').textContent="حفظ الكود";}
  else{await addDoc(collection(db,"gtaCheats"),{...payload,createdAt:serverTimestamp(),createdBy:auth.currentUser.uid});}
  $("codeForm").reset();$("published").checked=true;message("saveMessage","تم حفظ الكود. سيظهر للزوار تلقائياً إذا كان منشوراً.",true);
 }catch(err){console.error(err);message("saveMessage","فشل الحفظ. تأكد من نشر قواعد Firestore وأن حسابك مخوّل.");}
});
function loadAdminList(){
 if(stopList)stopList();
 const q=query(collection(db,"gtaCheats"),orderBy("createdAt","desc"));
 stopList=onSnapshot(q,snap=>{
  $("adminCount").textContent=`${snap.size} كود`;
  $("adminList").innerHTML=snap.docs.map(d=>{
   const x=d.data();return `<div class="admin-item"><div><b>${safe(x.title||"بدون عنوان")}</b><small>${safe(x.game||"")} • ${safe(x.device||"")} • ${x.published?"منشور":"مسودة"}</small></div><div class="item-actions"><button data-edit="${d.id}">تعديل</button><button data-toggle="${d.id}" data-published="${x.published?"1":"0"}">${x.published?"إخفاء":"نشر"}</button><button data-delete="${d.id}">حذف</button></div></div>`;
  }).join("")||'<p class="muted">لا توجد أكواد مضافة بعد.</p>';
 },err=>{console.error(err);message("saveMessage","لا يمكن قراءة القائمة. تحقق من قواعد Firestore.");});
}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("adminList").addEventListener("click",async e=>{
 if(!auth.currentUser)return;
 const edit=e.target.closest("[data-edit]");
 const toggle=e.target.closest("[data-toggle]");
 const del=e.target.closest("[data-delete]");
 try{
  if(edit){
   const snap=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
   const {getDoc}=snap;const ref=doc(db,"gtaCheats",edit.dataset.edit);const record=await getDoc(ref);
   if(!record.exists())return;
   const x=record.data();editingId=edit.dataset.edit;
   $("title").value=x.title||"";$("game").value=x.game||"GTA V";$("device").value=x.device||"PlayStation";
   $("category").value=x.category||"health";$("code").value=x.code||"";$("note").value=x.note||"";
   $("published").checked=!!x.published;$("codeForm").querySelector('button[type="submit"]').textContent="حفظ التعديلات";
   $("codeForm").scrollIntoView({behavior:"smooth",block:"start"});message("saveMessage","تعديل الكود المحدد.");
  } else if(toggle){
   await updateDoc(doc(db,"gtaCheats",toggle.dataset.toggle),{published:toggle.dataset.published!=="1",updatedAt:serverTimestamp()});
   message("saveMessage","تم تحديث حالة النشر.",true);
  } else if(del){
   if(!confirm("هل تريد حذف هذا الكود نهائياً؟"))return;
   await deleteDoc(doc(db,"gtaCheats",del.dataset.delete));message("saveMessage","تم حذف الكود.",true);
  }
 }catch(err){console.error(err);message("saveMessage","تعذر تنفيذ العملية. تحقق من الصلاحيات.");}
});