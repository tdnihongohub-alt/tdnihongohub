import { useState } from 'react';
import { Check,Eye } from 'lucide-react';
import { festivalDesigns,heroArtwork } from './festival-designs';
import type { FestivalDesign } from './festival-designs';
import type { Festivity } from './festivity';
import { monthNames } from './season-theme';
import { FestivityContext } from './festivity-context';
import { FestiveHeader } from './FestiveDecorations';
import { Modal } from './ui';
import { publicNavigation } from './public-navigation';
import './festival-design-gallery.css';

export function FestivalDesignGallery({selected,mode,month,onChoose}:{selected:Festivity;mode:'manual'|'monthly';month:number;onChoose:(design:FestivalDesign)=>void}){
 const [preview,setPreview]=useState<FestivalDesign|null>(null);
 const action=mode==='monthly'?`Use for ${monthNames[month-1]}`:'Use this design';
 return <section className="festival-design-gallery" aria-labelledby="festival-design-gallery-title"><div className="festival-gallery-heading"><div><h3 id="festival-design-gallery-title">Twelve months. Twelve new scenes.</h3><p>Preview the woman, outfit and setting for every festival. {mode==='monthly'?`Choose artwork for ${monthNames[month-1]}, or keep each month’s suggested design.`:'Choose any festival to keep on the website until you change it.'}</p></div></div><div className="festival-design-grid">{festivalDesigns.map(design=><article className={selected===design.id?'festival-design-card selected':'festival-design-card'} key={design.id} data-design-card={design.id}><button type="button" className="festival-design-image" aria-label={'Preview '+design.title+' homepage design'} onClick={()=>setPreview(design)}><img src={design.thumbnail} alt={heroArtwork(design.id).alt} width="480" height="360" loading="lazy"/>{selected===design.id&&<span><Check size={14}/>Selected</span>}</button><div className="festival-design-card-copy"><span>{monthNames[design.month-1]}</span><h4>{design.title}</h4><p>{design.description}</p><div className="actions"><button type="button" className="button small" onClick={()=>setPreview(design)}><Eye size={14}/>Preview</button><button type="button" className="button small primary" onClick={()=>onChoose(design)}>{action}</button></div></div></article>)}</div><p className="form-note">Selecting a design prepares your changes. Save website theme to apply them.</p>{preview&&<Modal title={monthNames[preview.month-1]+' · '+preview.title+' preview'} onClose={()=>setPreview(null)}><div className="festival-full-preview"><FestivityContext.Provider value={preview.id}><div className="festival-preview-ribbon"><FestiveHeader/></div></FestivityContext.Provider><div className="festival-preview-scene"><img src={preview.image} alt={heroArtwork(preview.id).alt} width="1448" height="1086"/><div className="festival-preview-links" aria-hidden="true">{publicNavigation.map(item=><span key={item.to}>{item.label}</span>)}</div></div><div className="festival-preview-footer"><p>{preview.description}</p><button type="button" className="button primary" onClick={()=>{onChoose(preview);setPreview(null);}}>{action}</button></div></div></Modal>}</section>;
}
