import type { SyllabusColumn } from './syllabus-columns';
import { defaultSyllabusSort,sortableSyllabusColumns,type SyllabusSort } from './syllabus-sorting';
import './syllabus-sorting.css';

export function SyllabusSorting({columns,sort,onChange,teacher}:{columns:SyllabusColumn[];sort:SyllabusSort;onChange:(next:SyllabusSort)=>void;teacher:boolean}){
 const options=sortableSyllabusColumns(columns),isDefault=JSON.stringify(sort)===JSON.stringify(defaultSyllabusSort);
 return <section className="syllabus-sorting" aria-label="Syllabus sorting"><div className="syllabus-sort-controls">
  <label className="form-field">Sort by<select aria-label="Sort syllabus by column" value={sort.column} onChange={e=>onChange({...sort,column:e.target.value,thenColumn:sort.thenColumn===e.target.value||e.target.value==='__teaching__'?'':sort.thenColumn})}><option value="__teaching__">Saved teaching order</option>{options.map(column=><option key={column.id} value={column.id}>{column.label}</option>)}</select></label>
  <label className="form-field">Order<select aria-label="Syllabus sort direction" value={sort.direction} onChange={e=>onChange({...sort,direction:e.target.value as 'asc'|'desc'})}><option value="asc">Ascending · A–Z / 1–9</option><option value="desc">Descending · Z–A / 9–1</option></select></label>
  <label className="form-field">Then by (optional)<select aria-label="Second syllabus sort column" value={sort.thenColumn} disabled={sort.column==='__teaching__'} onChange={e=>onChange({...sort,thenColumn:e.target.value})}><option value="">No second column</option>{options.filter(column=>column.id!==sort.column).map(column=><option key={column.id} value={column.id}>{column.label}</option>)}</select></label>
  <label className="form-field">Second order<select aria-label="Second syllabus sort direction" value={sort.thenDirection} disabled={!sort.thenColumn} onChange={e=>onChange({...sort,thenDirection:e.target.value as 'asc'|'desc'})}><option value="asc">Ascending</option><option value="desc">Descending</option></select></label>
  <button type="button" className="button small" disabled={isDefault} onClick={()=>onChange({...defaultSyllabusSort})}>Reset to teaching order</button>
 </div><small>Click a column heading to sort it. Empty cells stay last. Your view is remembered on this device.{teacher?' Use Arrange order to review and save a sorted order for the class.':''}</small></section>;
}
