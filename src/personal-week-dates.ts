import type { Row } from './domain';

/** An individual's saved week wins over the class guide, including an intentionally empty plan. */
export function personalWeekDates(own:Row|undefined,template:Row|undefined,cached:any,week:string):Record<string,string>{
 const local=cached&&(!cached.week||cached.week===week)?cached:null;
 const localDates=local?.taskDates||local;
 const newer=Date.parse(local?.updatedAt||'1970-01-01')>Date.parse(own?.updatedAt||'1970-01-01');
 const dates=newer?localDates:own?.taskDates||localDates||(template?.published?template.taskDates:null)||{};
 return Object.fromEntries(Object.entries(dates||{}).filter((entry):entry is [string,string]=>typeof entry[1]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(entry[1])));
}
