import { SearchableSelect,SearchableNativeSelect } from './SearchableSelect';
import { useEffect,useState } from 'react';
import type { Data,Row } from './domain';
import { linkedResourceSection,resourceSectionKey,resourceSections,sectionResourceOptions } from './section-resources';
import type { ResourceKind } from './section-resources';

export function SectionResourcePicker({data,current,kind,value,onChange,label,defaults=[{value:'',label:'This lesson'}]}:{data:Data;current:Row;kind:ResourceKind;value:string;onChange:(value:string)=>void;label:string;defaults?:{value:string;label:string}[]}){
 const [section,setSection]=useState(()=>linkedResourceSection(data,current,kind,value));
 const currentSection=resourceSectionKey(current);
 useEffect(()=>setSection(linkedResourceSection(data,current,kind,value)),[current.courseId,current.batchId,currentSection]);
 const groups=resourceSections(data,current);const options=sectionResourceOptions(data,current,kind,section,value);
 return <div className="form-field section-resource-picker"><label className="form-field">Week / category / topic for {label.toLowerCase()}<SearchableNativeSelect label="Week / category / topic" aria-label={'Section for '+label} value={section} disabled={!current.courseId} onChange={e=>{setSection(e.target.value);onChange(defaults[0]?.value||'');}}>{groups.map(g=><option value={g.key} key={g.key}>{g.label}</option>)}</SearchableNativeSelect></label><label className="form-field">{label}<SearchableSelect label={label} searchable aria-label={label} value={value} disabled={!current.courseId} onChange={e=>onChange(e.target.value)} options={[...defaults,...options]}/></label><small>Only related resources in the selected section are listed. Choose another section above when needed.</small></div>;
}
