import { redirect } from 'next/navigation';

export default function LegacyCampaign() {
  redirect('/signup?course=course-frontend-web-1');
}
