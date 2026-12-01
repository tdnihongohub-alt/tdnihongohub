import type { Data, Row } from './domain';

export function assignmentDeletionBlocker(data: Data, assignment: Row): string | null {
 if (assignment.published) return 'Unpublish this activity before deleting it. This closes student access and its shared link.';
 if (assignment.practiceSeriesId || data.practiceSeries.some(series => series.assignmentId === assignment.id)) return 'This activity belongs to a repeating timetable task. Remove or change that task before deleting it.';
 if (data.submissions.some(submission => submission.assignmentId === assignment.id) || data.submissionVersions.some(version => version.assignmentId === assignment.id)) return 'Student answers or marks are linked to this activity. Keep it as a draft to preserve their work.';
 if (data.taskProgress.some(progress => progress.recordId === assignment.id)) return 'Student progress is linked to this activity. Keep it as a draft to preserve that record.';
 return null;
}
