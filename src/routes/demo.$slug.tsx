import { createFileRoute, notFound } from '@tanstack/react-router';
import { BusinessSite } from '@/components/business-site';
import { getBusiness, businessHead } from '@/lib/businesses';
export const Route = createFileRoute('/demo/$slug')({
  loader: ({params}) => { const b = getBusiness(params.slug); if (!b) throw notFound(); return b; },
  head: ({loaderData}) => businessHead(loaderData),
  component: BusinessPage,
});
function BusinessPage() { return <BusinessSite business={Route.useLoaderData()}/>; }
