import { createFileRoute, notFound } from '@tanstack/react-router';
import { BusinessSite } from '@/components/business-site';
import { defaultBusiness, businessHead } from '@/lib/businesses';
export const Route = createFileRoute('/')({
  loader: () => { if (!defaultBusiness) throw notFound(); return defaultBusiness; },
  head: ({ loaderData }) => businessHead(loaderData),
  component: Index,
});
function Index() { return <BusinessSite business={Route.useLoaderData()}/>; }
