import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { assignmentDeletionBlocker } from './assignment-deletion';
import { batchName, courseName } from './domain';
import type { Row } from './domain';
import { useApp } from './store';
import { Badge, Modal } from './ui';
import './lesson-deletion.css';

export function DeleteAssignmentButton({ assignment }: { assignment: Row }) {
 const { data, identity, save, deleteAssignment, notify } = useApp();
 const [open, setOpen] = useState(false);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 if (!identity?.teacher) return null;
 const current = data.assignments.find(a => a.id === assignment.id) || assignment;
 const blocker = assignmentDeletionBlocker(data, current);
 const kind = current.kind === 'form' ? 'quiz' : 'assignment';
 return <>
  <button type="button" className="button small lesson-delete-button" aria-label={`Delete ${kind}: ${current.title}`} onClick={() => { setError(''); setOpen(true); }}><Trash2 size={14}/>Delete</button>
  {open && <Modal title={`Delete this ${kind}?`} onClose={() => { if (!busy) setOpen(false); }}>
   <div className="form-body">
    <div className="lesson-delete-preview"><Badge>{current.published ? 'Published' : 'Draft'}</Badge><h3>{current.title}</h3><p>{courseName(data, current.courseId)} · {current.batchId ? batchName(data, current.batchId) : 'Course activity'}</p><small>Activity reference: {current.id}</small></div>
    <p>Deleting removes this activity from its lesson, module lists, and shared link. Other lessons and activities stay in place.</p>
    <p className="form-note">Student answers, marks, progress, and timed attempts must be preserved. An activity with those records cannot be deleted.</p>
    {blocker && <p className="notice-bar" role="status">{blocker}</p>}
    {error && <p className="error" role="alert">{error}</p>}
   </div>
   <div className="form-footer">
    <button className="button" type="button" disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
    {current.published && <button className="button" type="button" disabled={busy} onClick={async () => { setBusy(true); setError(''); try { await save('assignments', { ...current, published: false }); notify('Activity unpublished. Check student work before deleting it.'); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }}>Unpublish first</button>}
    <button className="button lesson-delete-button" type="button" disabled={busy || !!blocker} onClick={async () => { setBusy(true); setError(''); try { await deleteAssignment(current); notify(`${kind === 'quiz' ? 'Quiz' : 'Assignment'} deleted.`); setOpen(false); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }}>{busy ? 'Working…' : `Delete ${kind}`}</button>
   </div>
  </Modal>}
 </>;
}
