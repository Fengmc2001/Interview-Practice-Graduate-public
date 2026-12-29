"use strict";
const $ = id => document.getElementById(id);
const copy = {
  ja: {
    title:"面接の練習帳", themes:"テーマ", all:"すべて", study:"大学院", methods:"技術面接", team:"チーム開発",
    speak:"質問を聞く", pair:"英訳を見る", hide:"訳を閉じる", follow:"もう一歩踏み込んだ質問", hint:"答え方のヒントと例", fiction:"架空の回答例",
    label:"1 分で話してみる", guide:"時間は目安です。録音は別に開始できます。", start:"開始", pause:"一時停止", resume:"再開", reset:"リセット",
    record:"録音を始める", stop:"録音を止める", waiting:"マイクを確認中", erase:"録音を消す",
    privacy:"録音は最長 2 分。このページでのみ再生でき、別の問題に移ると消えます。",
    prev:"← 前へ", random:"ランダム", next:"次の質問 →", foot:"練習用に作成した質問です。実際の面接記録は含みません。",
    blocked:"マイクを使用できません。ブラウザの権限を確認するか、録音なしで練習してください。",
    none:"この環境では録音できません。タイマーと質問はそのまま使えます。",
    quiet:"読み上げを利用できません。端末の音声設定をご確認ください。", end:"1 分経ちました。続けて話しても大丈夫です。", first:"最初の質問へ",
    audio:"録音した回答", recorded:"録音を再生してみましょう。録り直す前に、今の録音を消してください。"
  },
  en: {
    title:"Interview practice", themes:"Topic", all:"All", study:"Grad school", methods:"Technical", team:"Teamwork",
    speak:"Listen", pair:"Show Japanese", hide:"Hide translation", follow:"Follow-up question", hint:"Hint and sample answer", fiction:"Fictional example",
    label:"Try a one-minute answer", guide:"Take longer if you need to. The recorder runs separately.", start:"Start", pause:"Pause", resume:"Resume", reset:"Reset",
    record:"Record answer", stop:"Stop recording", waiting:"Checking microphone", erase:"Delete recording",
    privacy:"Up to two minutes. Audio stays on this page and clears when you change questions.",
    prev:"← Back", random:"Shuffle", next:"Next →", foot:"Original practice prompts and fictional examples. No interview transcripts.",
    blocked:"The microphone is unavailable. Check browser permissions or practice without recording.",
    none:"Recording is unavailable in this browser. You can still use the questions and timer.",
    quiet:"This voice is unavailable. Check your device’s speech settings.", end:"One minute is up. You can keep talking.", first:"Start over",
    audio:"Recorded answer", recorded:"Play back your answer. Delete the clip before recording a new one."
  }
};
let lang = new URLSearchParams(location.search).get("lang")==="en" ? "en" : "ja";
const t = key => copy[lang][key];
let group = "all", deck = questions, index = 0;
let left = 60000, deadline = 0, tick = null;
let session = 0, capture = null, requesting = false, clip = "", timeout;
const playable = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
const say = key => { $("notice").textContent = key ? t(key) : ""; };

function paintClock(){
  const seconds = Math.ceil(left/1000);
  $("clock").textContent = [Math.floor(seconds/60), seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
  document.querySelector("progress").value = left/1000;
  $("start").textContent = t(tick!==null ? "pause" : (left>0&&left<60000 ? "resume" : "start"));
}
function stopClock(){
  if(tick!==null) left = Math.max(0,deadline-performance.now());
  clearInterval(tick);
  tick = null;
  paintClock();
}
function reset(){stopClock(); left=60000; paintClock(); say("");}
$("reset").onclick=reset;
$("start").onclick=()=>{
  if(tick!==null){stopClock();return;}
  say("");
  if(!left) left=60000;
  deadline=performance.now()+left;
  tick=setInterval(()=>{
    left=Math.max(0,deadline-performance.now());
    if(!left){stopClock();say("end");}
    paintClock();
  },100);
  paintClock();
};

function micUI(){
  $("record").textContent=t(requesting?"waiting":capture?"stop":"record");
  $("record").classList.toggle("active",!!capture);
  $("record").disabled=requesting||!playable||!!clip;
  $("privacy").textContent=t(playable?"privacy":"none");
  $("erase").hidden=$("player").hidden=!clip;
  $("player").setAttribute("aria-label",t("audio"));
  $("speak").disabled=!!capture||requesting;
}
function closeStream(stream){stream?.getTracks().forEach(track=>track.stop());}
function stopRecording(){
  clearTimeout(timeout);
  if(capture && capture.state!=="inactive") capture.stop();
  closeStream(capture?.stream);
}
function erase(){
  ++session;
  stopRecording();
  requesting=false;
  capture=null;
  $("player").pause();
  $("player").removeAttribute("src");
  $("player").load();
  if(clip) URL.revokeObjectURL(clip);
  clip="";
  micUI();
  say("");
}
$("erase").onclick=erase;
$("record").onclick=async()=>{
  if(capture){stopRecording();return;}
  if(!playable||requesting||clip)return;
  const token=++session;
  let stream;
  requesting=true;
  say("");
  window.speechSynthesis?.cancel();
  micUI();
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(token!==session){closeStream(stream);return;}
    const recorder=new MediaRecorder(stream);
    const chunks=[];
    recorder.ondataavailable=e=>{if(token===session&&e.data.size)chunks.push(e.data);};
    recorder.onerror=()=>{if(token===session){erase();say("blocked");}};
    recorder.onstop=()=>{
      closeStream(stream);
      if(token!==session)return;
      clearTimeout(timeout);
      capture=null;
      if(chunks.length){
        clip=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||chunks[0].type}));
        $("player").src=clip;
        say("recorded");
      }else{say("blocked");}
      micUI();
    };
    recorder.start();
    capture=recorder;
    timeout=setTimeout(stopRecording,120000);
  }catch{
    closeStream(stream);
    if(token===session)say("blocked");
  }finally{
    if(token===session){requesting=false;micUI();}
  }
};
$("speak").onclick=()=>{
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){say("quiet");return;}
  say("");
  speechSynthesis.cancel();
  const text=new SpeechSynthesisUtterance(deck[index][lang][0]);
  text.lang=lang==="ja"?"ja-JP":"en-US";
  text.rate=.93;
  text.onerror=e=>{if(!["interrupted","canceled"].includes(e.error))say("quiet");};
  speechSynthesis.speak(text);
};
function control(label,current,fn){
  const b=document.createElement("button");
  b.type="button";
  b.textContent=label;
  b.setAttribute("aria-current",String(current));
  b.onclick=fn;
  return b;
}
function render(){
  const q=deck[index], alt=lang==="ja"?"en":"ja";
  document.documentElement.lang=lang;
  document.title=t("title");
  document.querySelectorAll("[data-k]").forEach(node=>node.textContent=t(node.dataset.k));
  $("lang").textContent=lang==="ja"?"English":"日本語";
  $("lang").lang=alt;
  $("tabs").setAttribute("aria-label",t("themes"));
  $("tabs").replaceChildren(...["all","study","methods","team"].map(g=>control(t(g),group===g,()=>{
    if(g===group)return;
    group=g;
    deck=g==="all"?questions:questions.filter(item=>item.group===g);
    move(0,true);
    $("tabs").querySelector('[aria-current="true"]').focus();
  })));
  $("progress").textContent=(index+1)+" / "+deck.length;
  $("number").textContent="Q "+String(index+1).padStart(2,"0")+" / "+String(deck.length).padStart(2,"0");
  $("theme").textContent=t(q.group);
  ["question","second","tip","answer"].forEach((id,i)=>$(id).textContent=q[lang][i]);
  $("other").textContent=q[alt][0];
  $("other").lang=alt;
  $("pair").textContent=t($("other").hidden?"pair":"hide");
  $("pair").setAttribute("aria-expanded",String(!$("other").hidden));
  $("prev").disabled=index===0;
  $("next").textContent=t(index===deck.length-1?"first":"next");
  $("index").replaceChildren(...deck.map((item,i)=>{
    const b=control(String(i+1),index===i,()=>{if(index!==i){move(i);$("index").children[i].focus({preventScroll:true});}});
    b.title=item[lang][0];
    b.setAttribute("aria-label",(i+1)+". "+b.title);
    return b;
  }));
  paintClock();micUI();
}
function move(i,filter=false){
  window.speechSynthesis?.cancel();
  erase();reset();
  index=i;
  $("hint").open=$("follow").open=false;
  $("other").hidden=true;
  render();
  if(!filter&&$("page").getBoundingClientRect().top<0)$("page").scrollIntoView({block:"start"});
}
$("lang").onclick=()=>{
  window.speechSynthesis?.cancel();
  lang=lang==="ja"?"en":"ja";
  const url=new URL(location.href);
  url.searchParams.set("lang",lang);
  if(location.protocol!=="file:") history.replaceState(null,"",url);
  say("");render();
};
$("pair").onclick=()=>{
  $("other").hidden=!$("other").hidden;
  $("pair").textContent=t($("other").hidden?"pair":"hide");
  $("pair").setAttribute("aria-expanded",String(!$("other").hidden));
};
$("prev").onclick=()=>{if(index>0)move(index-1);};
$("next").onclick=()=>move((index+1)%deck.length);
$("random").onclick=()=>move((index+1+Math.floor(Math.random()*(deck.length-1)))%deck.length);
window.addEventListener("pagehide",()=>{erase();stopClock();window.speechSynthesis?.cancel();});
render();
