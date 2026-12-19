const firebaseConfig = {
  apiKey: "AIzaSyCro0Os-xhTCECXE390PPK_z3_ryEtu2Ds",
  authDomain: "facemark-ba1e7.firebaseapp.com",
  projectId: "facemark-ba1e7",
  storageBucket: "facemark-ba1e7.firebasestorage.app",
  messagingSenderId: "1058067429449",
  appId: "1:1058067429449:web:b5945108dcbc92c4636798"
};
firebase.initializeApp(firebaseConfig);
const db=firebase.firestore();
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('en-CA'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let students=[],att=[],modelsP=null;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('s');clearTimeout(toast.i);toast.i=setTimeout(()=>t.classList.remove('s'),2800)}
const av=s=>s.p?`<img class="av" src="${esc(s.p)}" alt="">`:`<span class="av">${esc((s.name||'?')[0].toUpperCase())}</span>`;
function listen(cb){
  db.collection('students').onSnapshot(s=>{students=s.docs.map(d=>d.data());cb()},e=>toast(e.message));
  db.collection('attendance').onSnapshot(s=>{att=s.docs.map(d=>d.data());cb()},()=>{});
}
function report(s){
  const from=s.ts?new Date(s.ts).toLocaleDateString('en-CA'):'';
  const days=[...new Set(att.map(a=>a.date))].filter(d=>d>=from).sort().reverse(),m={};
  att.filter(a=>a.roll===s.roll).forEach(a=>m[a.date]=a.time);
  const rows=days.map(d=>({d,t:m[d]||''})),pr=rows.filter(r=>r.t).length;
  return{rows,total:days.length,pr,ab:days.length-pr,p:days.length?Math.round(pr/days.length*100):0};
}
function dlCSV(name,rows){
  const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));l.download=name;l.click();
}
const U='https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
const loadModels=()=>modelsP||(modelsP=Promise.all([faceapi.nets.tinyFaceDetector.loadFromUri(U),faceapi.nets.faceLandmark68Net.loadFromUri(U),faceapi.nets.faceRecognitionNet.loadFromUri(U)]).catch(e=>{modelsP=null;throw e}));
const opt=(n,t)=>new faceapi.TinyFaceDetectorOptions({inputSize:n||224,scoreThreshold:t||.5});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
