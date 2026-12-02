import TrackOrder from "@/components/TrackOrder";

export default async function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const sp = await searchParams;
  return <TrackOrder initialCode={sp.code ?? ""} />;
}
