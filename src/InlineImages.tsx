import { useRef,useState } from 'react';
import type { ReactNode } from 'react';
import { ImagePlus,Trash2 } from 'lucide-react';
import { uid } from './domain';
import { Modal } from './ui';
import { clipboardImageFiles,imageAccept,prepareInlineImage,validInlineSource,validateInlineImages } from './inline-images';
import type { InlineImage } from './inline-images';
import './inline-images.css';

export function InlineImages({images}:{images?:InlineImage[]}){const [expanded,setExpanded]=useState<InlineImage|null>(null);return <><div className="inline-learning-images">{(images||[]).filter(image=>validInlineSource(image.src)).map(image=><figure key={image.id}><button type="button" className="inline-image-enlarge" onClick={()=>setExpanded(image)} aria-label={'Enlarge image: '+(image.alt||'Lesson image')}><img src={image.src} alt={image.alt||'Lesson image'} loading="lazy"/></button>{image.alt&&<figcaption>{image.alt}</figcaption>}</figure>)}</div>{expanded&&<Modal title={expanded.alt||'Lesson image'} onClose={()=>setExpanded(null)}><div className="inline-expanded-image"><img src={expanded.src} alt={expanded.alt||'Lesson image'}/></div></Modal>}</>;}

export function InlineImageEditor({images=[],onChange,children,disabled=false,onBusy,label='Images'}:{images?:InlineImage[];onChange:(images:InlineImage[])=>void;children?:ReactNode;disabled?:boolean;onBusy?:(busy:boolean)=>void;label?:string}){
 const input=useRef<HTMLInputElement>(null),processing=useRef(false);const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function add(files:File[]){if(!files.length||disabled||processing.current)return;setError('');processing.current=true;setBusy(true);onBusy?.(true);try{
  if(images.length+files.length>6)throw Error('Add up to 6 images to one question or note.');
  const next=[...images];for(const file of files)next.push(await prepareInlineImage(file,uid('IMG-')));validateInlineImages(next);onChange(next);
 }catch(error){setError((error as Error).message);}finally{processing.current=false;setBusy(false);onBusy?.(false);}}
 return <div className="inline-image-editor" onPaste={e=>{const files=clipboardImageFiles(e.clipboardData);if(files.length){e.preventDefault();void add(files);}}} onDragOver={e=>{if(Array.from(e.dataTransfer.types).includes('Files'))e.preventDefault();}} onDrop={e=>{if(e.dataTransfer.files.length){e.preventDefault();void add(Array.from(e.dataTransfer.files));}}}>
  {children}<div className="inline-image-tools"><button type="button" className="button small" disabled={disabled||busy||images.length>=6} onClick={()=>input.current?.click()}><ImagePlus size={16}/>{busy?'Preparing image…':'Add / paste images'}</button><span>{label} · Paste with Ctrl+V in the text box, drop a picture here, or choose from your device.</span><input ref={input} type="file" hidden multiple accept={imageAccept} aria-label={'Choose '+label.toLowerCase()} onChange={e=>{void add(Array.from(e.target.files||[]));e.target.value='';}}/></div>
  <div className="inline-image-previews">{images.map((image,index)=><figure key={image.id}><img src={validInlineSource(image.src)?image.src:undefined} alt={image.alt||`Image ${index+1}`}/><label className="form-field">Image description<input maxLength={160} value={image.alt} disabled={disabled||busy} onChange={e=>onChange(images.map(item=>item.id===image.id?{...item,alt:e.target.value}:item))}/></label><button type="button" className="text-link" disabled={disabled||busy} onClick={()=>onChange(images.filter(item=>item.id!==image.id))}><Trash2 size={14}/>Remove image</button></figure>)}</div>
  {error&&<p className="error" role="alert">{error}</p>}
 </div>;
}
