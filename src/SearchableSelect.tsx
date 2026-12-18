import { Children,isValidElement,useState } from 'react';
import type { ReactNode,SelectHTMLAttributes } from 'react';
import './searchable-select.css';
export type SearchOption={value:string;label:string;searchText?:string};
export function SearchableSelect({options,label,searchable,searchPlaceholder,searchLabel,...props}:Omit<SelectHTMLAttributes<HTMLSelectElement>,'children'> & {options:SearchOption[];label:string;searchable?:boolean;searchPlaceholder?:string;searchLabel?:string}){
 const [search,setSearch]=useState('');
 const query=search.normalize('NFKC').trim().toLocaleLowerCase();
 const matches=(option:SearchOption)=>!query||`${option.label} ${option.value} ${option.searchText||''}`.normalize('NFKC').toLocaleLowerCase().includes(query);
 const visible=options.filter(o=>!o.value||matches(o)||String(props.value??'')===o.value);
 return <div className="searchable-select">{(searchable||options.length>7)&&<input aria-label={searchLabel||'Search '+label} type="search" placeholder={searchPlaceholder||'Search '+label.toLowerCase()+'…'} value={search} disabled={props.disabled} onChange={e=>setSearch(e.target.value)}/>}<select {...props} aria-label={props['aria-label']||label}>{visible.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select>{query&&!options.some(o=>o.value&&matches(o))&&<small role="status">No matching choices. Your current selection is kept.</small>}</div>;
}
export function SearchableNativeSelect({children,label,...props}:SelectHTMLAttributes<HTMLSelectElement>&{label:string;children:ReactNode}){
 const contentText=(children:ReactNode):string=>Children.toArray(children).map(child=>typeof child==='string'||typeof child==='number'?String(child):isValidElement<{children?:ReactNode}>(child)?contentText(child.props.children):'').join('');
 const options=Children.toArray(children).flatMap(child=>isValidElement<{value?:string;children?:ReactNode}>(child)?[{value:String(child.props.value??child.props.children??''),label:contentText(child.props.children)}]:[]);
 return <SearchableSelect {...props} label={label} options={options}/>;
}
