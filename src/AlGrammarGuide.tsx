import type { Row } from './domain';
import { alGrammarEdition,alTheoryGroups,alTheorySteps,alTextbookSections } from './al-grammar-plan';
import { syllabusCell } from './syllabus-columns';
import { defaultSyllabusSort,type SyllabusSort } from './syllabus-sorting';
import './al-grammar-guide.css';

export function AlGrammarGuide({rows,config,onOpen,onSort,teacher}:{rows:Row[];config:Row;onOpen:(row:Row)=>void;onSort:(sort:SyllabusSort)=>void;teacher:boolean}){
 const topics=new Map(rows.filter(row=>row.alGrammarEdition===alGrammarEdition).map(row=>[row.alTextbookReference,row]));
 if(!topics.size)return null;
 const groups=alTheoryGroups.map(group=>({...group,steps:alTheorySteps.filter(step=>step.group===group.number&&topics.has(step.reference))})).filter(group=>group.steps.length);
 const unplaced=[...topics.values()].filter(row=>!syllabusCell(row,'custom-order',config).trim());
 const columns=Array.isArray(config.columns)?config.columns:undefined;
 const canSort=(id:string)=>!columns||columns.some((column:any)=>column.id===id&&column.visible);
 return <section className="al-grammar-guide" aria-label="A/L theory and textbook syllabus"><div className="weekly-section-heading"><div><span className="eyebrow">OUR A/L LEARNING ROUTE</span><h3>Theory class & textbook lesson order</h3><p>{alTextbookSections.length} supplied textbook sections · {groups.length} theory groups · one linked topic for each section</p></div><div className="actions"><button type="button" className="button small" disabled={!canSort('custom-order')} onClick={()=>onSort({...defaultSyllabusSort,column:'custom-order',thenColumn:canSort('custom-textbook')?'custom-textbook':''})}>Theory class order</button><button type="button" className="button small" disabled={!canSort('custom-textbook')} onClick={()=>onSort({...defaultSyllabusSort,column:'custom-textbook'})}>Textbook lesson order</button></div></div>
 <p className="form-note">Textbook references stay beside each topic. Revisited sections keep the same notes, recordings and quizzes. {teacher?'Edit a syllabus row to adjust its class position or coverage.':''}</p>
 <details><summary>View the {groups.length} theory teaching groups and their textbook references (supplied guide)</summary><div className="al-theory-groups">{groups.map(group=><section key={group.number}><h4>{group.number}. {group.title}</h4><ol>{group.steps.map(step=>{const topic=topics.get(step.reference)!;return <li key={step.position}><button type="button" className="text-link" onClick={()=>onOpen(topic)}><span>{/^\d+-\d+$/.test(step.reference)?step.reference:'Additional topic'}</span>{step.text}</button></li>;})}</ol></section>)}</div></details>
 {teacher&&unplaced.length>0&&<p className="form-note">{unplaced.length} textbook sections have no theory position in the supplied class list. They remain in the table with that position blank for you to set.</p>}
 </section>;
}
