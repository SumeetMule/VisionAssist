import {useEffect,useRef,useState} from 'react';
import {Eye,Camera,CameraOff,Upload,Volume2,VolumeX,Activity,Settings,ShieldCheck,Wifi,WifiOff,Menu,Play,ScanEye} from 'lucide-react';
import {health,detect} from './api';
const copy={
en:{tag:'ENVIRONMENTAL INTELLIGENCE',title:'Your surroundings, understood.',sub:'Useful environmental information, delivered with less noise.',dashboard:'Dashboard',insights:'Insights',settings:'Settings',live:'Live assistance',start:'Start camera',stop:'Stop camera',upload:'Analyse an image or video',analyse:'Analyse image',choose:'Choose media',detections:'Detections',alerts:'Priority alerts',privacy:'Images are processed for this request and are not stored by this starter.',safety:'Experimental assistive information only. Not a navigation or collision-avoidance system.',focus:'Focus',awareness:'Awareness',explore:'Explore',language:'Spoken language'},
hi:{tag:'पर्यावरणीय जानकारी',title:'अपने आसपास की दुनिया को बेहतर समझें।',sub:'कम व्यवधान के साथ उपयोगी पर्यावरणीय जानकारी।',dashboard:'डैशबोर्ड',insights:'जानकारी',settings:'सेटिंग्स',live:'लाइव सहायता',start:'कैमरा शुरू करें',stop:'कैमरा बंद करें',upload:'छवि या वीडियो का विश्लेषण',analyse:'छवि का विश्लेषण',choose:'मीडिया चुनें',detections:'पहचान',alerts:'प्राथमिक सूचनाएँ',privacy:'इस स्टार्टर में छवियाँ सहेजी नहीं जातीं।',safety:'यह प्रयोगात्मक सहायक सूचना उपकरण है, नेविगेशन या टक्कर-रोक प्रणाली नहीं।',focus:'फोकस',awareness:'जागरूकता',explore:'विस्तार',language:'बोली जाने वाली भाषा'},
ta:{tag:'சுற்றுப்புற நுண்ணறிவு',title:'உங்கள் சுற்றுப்புறத்தை நன்றாகப் புரிந்துகொள்ளுங்கள்.',sub:'குறைந்த இடையூறுடன் பயனுள்ள தகவல்.',dashboard:'முகப்பு',insights:'பார்வைகள்',settings:'அமைப்புகள்',live:'நேரடி உதவி',start:'கேமராவைத் தொடங்கு',stop:'கேமராவை நிறுத்து',upload:'படம் அல்லது வீடியோ பகுப்பாய்வு',analyse:'படத்தை பகுப்பாய்வு செய்',choose:'ஊடகத்தைத் தேர்ந்தெடு',detections:'கண்டறிதல்கள்',alerts:'முக்கிய அறிவிப்புகள்',privacy:'இந்த தொடக்க வடிவில் படங்கள் சேமிக்கப்படாது.',safety:'இது பரிசோதனை உதவித் தகவல் கருவி; வழிசெலுத்தல் அல்லது மோதல் தடுப்பு அமைப்பு அல்ல.',focus:'கவனம்',awareness:'விழிப்புணர்வு',explore:'விரிவாக',language:'பேசும் மொழ'}
};
export default function App(){
 const [lang,L]=useState('en'),[page,P]=useState('dashboard'),[mode,M]=useState('awareness'),[online,O]=useState(false),[streaming,S]=useState(false),[file,F]=useState(null),[preview,V]=useState(''),[busy,B]=useState(false),[data,D]=useState(null),[err,E]=useState(''),[voice,Q]=useState(true);
 const [imageDimensions,setImageDimensions]=useState({width:0,height:0});const [liveDimensions,setLiveDimensions]=useState({width:0,height:0});const video=useRef(null),stream=useRef(null),timer=useRef(null),busyRef=useRef(false);const c=copy[lang];
 useEffect(()=>{health().then(()=>O(true)).catch(()=>O(false));const id=setInterval(()=>health().then(()=>O(true)).catch(()=>O(false)),30000);return()=>clearInterval(id)},[]);
 useEffect(()=>{if(!file){V('');return}const u=URL.createObjectURL(file);V(u);return()=>URL.revokeObjectURL(u)},[file]);
 async function run(f,ep){if(!f||busyRef.current)return;busyRef.current=true;B(true);E('');try{const r=await detect(f,ep);D(r);const msg=(r.alerts||[]).map(a=>a.message).join('. ');if(msg&&voice&&window.speechSynthesis){window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(msg);utter.lang=lang==='hi'?'hi-IN':lang==='ta'?'ta-IN':'en-IN';window.speechSynthesis.speak(utter)}}catch(e){E(e.response?.data?.detail||'Analysis failed. Check API and model configuration.')}finally{B(false);busyRef.current=false}}
 async function start(){try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});stream.current=s;video.current.srcObject=s;await video.current.play();S(true);timer.current=setInterval(()=>{if(!video.current||busyRef.current||video.current.readyState<2)return;const cv=document.createElement('canvas');cv.width=video.current.videoWidth;cv.height=video.current.videoHeight;cv.getContext('2d').drawImage(video.current,0,0);cv.toBlob(b=>b&&run(new File([b],'frame.jpg',{type:'image/jpeg'}),'/api/v1/detect/frame'),'image/jpeg',.76)},2500)}catch{E('Camera permission unavailable. Use HTTPS and allow camera access.')}}
 function stop(){clearInterval(timer.current);stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;S(false)}
 useEffect(()=>()=>stop(),[]);
 const nav=[['dashboard',c.dashboard,Eye],['insights',c.insights,Activity],['settings',c.settings,Settings]];
 return <div className="shell"><aside className="side"><div className="brand"><div className="logo"><Eye/></div><div><b>VisionAssist</b><small>SEE THE WORLD DIFFERENTLY</small></div></div><div className="cap">WORKSPACE</div>{nav.map(([id,name,Icon])=><button className={'nav '+(page===id?'active':'')} onClick={()=>P(id)} key={id}><Icon size={18}/>{name}</button>)}<div className="push"/><div className="privacy"><ShieldCheck/><b>Privacy by design</b><p>{c.privacy}</p></div><small className="foot">PROTOTYPE V1.0 · YOLOv8</small></aside>
 <main><header><button className="mobile" onClick={()=>document.querySelector('.side').classList.toggle('show')}><Menu/></button><span>VisionAssist　/　{nav.find(n=>n[0]===page)?.[1]}</span><div className="right"><span className={'connection '+(online?'ok':'')}>{online?<Wifi size={14}/>:<WifiOff size={14}/>} {online?'API connected':'API unavailable'}</span><select value={lang} onChange={e=>L(e.target.value)} aria-label={c.language}><option value="en">EN</option><option value="hi">हिंदी</option><option value="ta">தமிழ்</option></select></div></header>
 <div className="content">{page==='dashboard'?<>
 <div className="intro"><div><label><ScanEye size={14}/>{c.tag}</label><h1>{c.title}</h1><p>{c.sub}</p></div><div className="status"><i/> {online?'Service connected':'Waiting for API'}</div></div>
 <section className="mode"><div><small>PERSONALIZED EXPERIENCE</small><b>Choose assistance mode</b></div><div className="modes">{['focus','awareness','explore'].map(x=><button className={mode===x?'chosen':''} onClick={()=>M(x)}>{c[x]}</button>)}</div></section>
 <div className="grid"><div className="col"><section className="card camera"><div className="cardhead"><div><small>LIVE ENVIRONMENT</small><h2>{c.live}</h2></div><span className="pill"><i/> {streaming?'CAMERA ACTIVE':'STANDBY'}</span></div><div className="stage"><video ref={video} autoPlay muted playsInline onLoadedMetadata={()=>setLiveDimensions({width:video.current.videoWidth,height:video.current.videoHeight})}/>
{streaming && liveDimensions.width > 0 && data?.detections?.length > 0 && (
<svg className="live-detection-overlay"
viewBox={`0 0 ${liveDimensions.width} ${liveDimensions.height}`}
preserveAspectRatio="xMidYMid slice">
{data.detections.map((d,index)=>{
const [x1,y1,x2,y2] = d.box;
return <g key={index}>
<rect x={x1} y={y1} width={x2-x1} height={y2-y1}
fill="none" stroke="#20d6ad"
strokeWidth={Math.max(liveDimensions.width/350,2)}/>
<text x={x1} y={Math.max(y1-8,18)}
fill="white" fontSize={Math.max(liveDimensions.width/55,14)}
fontWeight="bold" stroke="#087c6c" strokeWidth="3" paintOrder="stroke">
{d.class_name} {(d.confidence*100).toFixed(0)}%
</text>
</g>;
})}
</svg>
)}{!streaming&&<div className="placeholder"><div className="camicon"><Camera size={30}/></div><b>See what matters</b><span>Start camera for periodic frame analysis.</span></div>}</div><div className="controls">{!streaming?<button className="primary" onClick={start}><Camera size={16}/>{c.start}</button>:<button className="danger" onClick={stop}><CameraOff size={16}/>{c.stop}</button>}<span>Camera-relative position only; no distance estimation.</span></div></section>
 <section className="card"><small>ALTERNATIVE INPUT</small><h2>{c.upload}</h2><div className="upload"><input type="file" accept="image/*,video/mp4,video/webm" onChange={e=>{F(e.target.files?.[0]||null);D(null);E('')}}/><label htmlFor="pick"><Upload size={17}/>{c.choose}</label><input id="pick" type="file" accept="image/*,video/mp4,video/webm" onChange={e=>{F(e.target.files?.[0]||null);D(null);E('')}}/><span>{file?.name||'JPG · PNG · WEBP · MP4 · WEBM'}</span></div>{preview && file?.type.startsWith('image/') && (
<div className="preview-wrap">
<img className="preview" src={preview} alt="Selected preview"
onLoad={(e) => setImageDimensions({width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})}/>
{imageDimensions.width > 0 && data?.detections?.length > 0 && (
<svg className="detection-overlay"
viewBox={`0 0 ${imageDimensions.width} ${imageDimensions.height}`}
preserveAspectRatio="xMidYMid meet">
{data.detections.map((d,index) => {
const [x1,y1,x2,y2] = d.box;
return <g key={index}>
<rect x={x1} y={y1} width={x2-x1} height={y2-y1}
fill="none" stroke="#20d6ad"
strokeWidth={Math.max(imageDimensions.width/350,2)}/>
<text x={x1} y={Math.max(y1-8,18)}
fill="white" fontSize={Math.max(imageDimensions.width/55,14)}
fontWeight="bold" stroke="#087c6c" strokeWidth="3" paintOrder="stroke">
{d.class_name} {(d.confidence*100).toFixed(0)}%
</text>
</g>;
})}
</svg>
)}
</div>
)}{preview&&file?.type.startsWith('video/')&&<video className="preview" src={preview} controls/>}{file&&<button className="primary" disabled={busy} onClick={()=>run(file,file.type.startsWith('video/')?'/api/v1/detect/video':'/api/v1/detect/image')}>{busy?'Analysing…':c.analyse}</button>}{err&&<p className="error" role="alert">{err}</p>}</section></div>
 <div className="col"><section className="card"><small>LIVE SYSTEM</small><h2>Assistance overview</h2><div className="stats"><div><b>{data?.detections?.length??'—'}</b><span>{c.detections}</span></div><div><b>{data?.alerts?.length??'—'}</b><span>{c.alerts}</span></div><div><b>{data?.processing_time_ms?Math.round(data.processing_time_ms)+'ms':'—'}</b><span>Inference time</span></div></div></section><section className="card"><small>INTELLIGENT FEEDBACK</small><h2>Priority alerts</h2>{data?.alerts?.length?data.alerts.map(a=><div className={'alert '+a.priority}><b>{a.priority}</b><p>{a.message}</p></div>):<p className="muted">Alerts appear after a successful model inference.</p>}</section><section className="card"><small>MODEL OUTPUT</small><h2>{c.detections}</h2>{data?.detections?.length?data.detections.map(d=><div className="det"><b>{d.class_name}</b><span>{d.position}</span><strong>{Math.round(d.confidence*100)}%</strong></div>):<p className="muted">No detections to display yet.</p>}{data?.note&&<p className="muted">{data.note}</p>}</section><div className="safety">{c.safety}</div></div></div>
 </>:page==='insights'?<section className="card"><label>PERFORMANCE & INSIGHTS</label><h1>Understand model behaviour.</h1><p>Use held-out test data to report precision, recall, mAP, FPS and alert repetition. A single prediction is not model accuracy.</p><div className="stats"><div><b>{data?.processing_time_ms??'—'}</b><span>Last inference ms</span></div><div><b>{data?.detections?.length??'—'}</b><span>Last detections</span></div><div><b>{data?.alerts?.length??'—'}</b><span>Alerts</span></div></div></section>:<section className="card settings"><label>PERSONALIZATION</label><h1>Make assistance feel right.</h1><div className="setting"><div><b>{c.language}</b><p>Interface and speech language. Device voices must be installed.</p></div><select value={lang} onChange={e=>L(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="ta">தமிழ்</option></select></div><div className="setting"><div><b>Voice feedback</b><p>Speak generated alerts through the browser.</p></div><button className="soft" onClick={()=>{Q(!voice);if(voice)window.speechSynthesis?.cancel()}}>{voice?<Volume2/>:<VolumeX/>}{voice?'Enabled':'Muted'}</button></div><div className="setting"><div><b>Assistance mode</b><p>Choose the amount of information presented.</p></div><div className="modes">{['focus','awareness','explore'].map(x=><button className={mode===x?'chosen':''} onClick={()=>M(x)}>{c[x]}</button>)}</div></div><div className="safety"><ShieldCheck/>{c.safety}</div></section>}</div><footer>VISIONASSIST · ACCESSIBILITY TECHNOLOGY PROTOTYPE <span>Privacy-first processing</span></footer></main></div>
}
