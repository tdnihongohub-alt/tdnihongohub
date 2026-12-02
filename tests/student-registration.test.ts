import { describe, expect, it } from 'vitest';
import { registrationBatches, registrationComplete,registrationCourses, validateRegistration } from '../src/student-registration';

const details = {displayName:' Student Name ',phone:'077 123 4567',age:18,preferredBatch:'27/A/L'};
describe('student registration', () => {
  it('offers published active teaching courses, including courses awaiting their first module, excluding starter records',()=>{
    const courses=[{id:'al',title:'A/L Japanese',active:true,published:true},{id:'al27',title:'2027 A/L Squad',active:true,published:true},{id:'al28',title:'2028 A/L Squad',active:true,published:true},{id:'draft',title:'Future course',active:true,published:false},{id:'retired',title:'Old squad',active:false,published:true}];
    const modules=[{courseId:'al',active:true},{courseId:'al27',active:true},{courseId:'al28',active:true},{courseId:'retired',active:true}];
    expect(registrationCourses(courses,modules).map(c=>c.id)).toEqual(['al27','al28']);
    expect(registrationCourses(courses,[{courseId:'al27',active:false}]).map(c=>c.id)).toEqual(['al27','al28']);
    expect(registrationCourses(courses,modules,true).map(c=>c.id)).toEqual(['al27','al28']);
    expect(registrationCourses(courses.filter(c=>['al','n4','n5','free'].includes(c.id)),[],true)).toEqual([]);
  });
  it('accepts each offered batch and normalizes contact details', () => {
    const batches=[{id:'current',name:'Teacher-created 2027 batch',active:true},{id:'closed',name:'Old batch',active:false}];
    expect(registrationBatches(batches).map(b=>b.id)).toEqual(['current']);
    expect(validateRegistration({...details,preferredBatch:'Teacher-created 2027 batch',preferredBatchId:'current'})).toEqual({...details,displayName:'Student Name',phone:'0771234567',preferredBatch:'Teacher-created 2027 batch',preferredBatchId:'current'});
  });
  it('requires all four details', () => {
    for (const invalid of [{displayName:''},{phone:'hello'},{age:0},{age:18.5},{preferredBatch:''}]) expect(() => validateRegistration({...details,...invalid})).toThrow();
  });
  it('asks legacy accounts to complete their details without changing their records', () => {
    expect(registrationComplete()).toBe(false);
    expect(registrationComplete({id:'old',displayName:'Old Student',email:'test@example.com',phone:''})).toBe(false);
    expect(registrationComplete({id:'new',...details,registrationCompleted:true})).toBe(true);
    expect(registrationComplete({id:'new',...details,city:'Kandy',candidateType:'school',school:'Test School',registrationCompleted:true})).toBe(true);
    expect(registrationComplete({id:'incomplete',...details,age:0,registrationCompleted:true})).toBe(false);
  });
});
