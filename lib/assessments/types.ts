export type ChoiceQuestion = { id: string; type: 'choice'; prompt: string; options: { id: string; label: string }[]; explanation?: string };
export type BuilderQuestion = { id: string; type: 'builder'; prompt: string; template: string; fields: { id: string; label: string; kind: 'text' | 'select'; options?: string[] }[]; explanation?: string };
export type AssessmentQuestion = ChoiceQuestion | BuilderQuestion;
export type Assessment = { id: string; lessonId: string; title: string; version: number; questions: AssessmentQuestion[]; passRequired: number; attempts: number; passed: boolean };
export type AssessmentResult = { score: number; total: number; passed: boolean; results: { id: string; correct: boolean; explanation: string }[] };
export type AssessmentDefinition = { id: string; course_id: string; lesson_id: string; version: number; title: string; questions: AssessmentQuestion[]; answer_key: Record<string, string | Record<string, string>>; pass_required: number; is_published: boolean; is_free: boolean; free_until: string | null };

// Render user input as text inside a trusted template, never as executable markup.
export function buildPreview(template: string, values: Record<string, string>) {
  const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
  const markup = template.replace(/\{\{([a-zA-Z0-9_-]+)\}\}/g, (_, key) => escape(typeof values[key] === 'string' ? values[key] : ''));
  return '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'"><style>body{font:18px/1.6 system-ui;margin:20px;color:#17274b;overflow-wrap:anywhere}a{pointer-events:none;color:#00177d}img{max-width:100%}</style></head><body>' + markup + '</body></html>';
}
