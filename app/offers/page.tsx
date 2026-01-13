


type Props = {
  params: Promise<{ id: string }>;
};

export default async function OfferDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <div style={{ padding: 24 }}>
      <h1>Offer Detail</h1>
      <p>ID: {id}</p>
    </div>
  );
  
}