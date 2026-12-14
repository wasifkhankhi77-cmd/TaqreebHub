import { notFound, redirect } from 'next/navigation';
import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import { getSessionUser } from '@/lib/auth';
import { HallForm } from '@/components/forms/HallForm';
import { serialize } from '@/lib/utils';

/** Server component: loads a hall, enforces ownership, renders the edit form. */
export async function EditHallLoader({ id, redirectTo }: { id: string; redirectTo: string }) {
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const user = await getSessionUser();
  if (!user) redirect('/login');
  await connectDB();
  const hall = await Hall.findById(id).lean();
  if (!hall) notFound();
  if (user.role === 'admin' && String(hall.ownerId) !== user.id) redirect(redirectTo);
  const data = serialize({
    _id: String(hall._id),
    name: hall.name,
    description: hall.description,
    images: hall.images,
    address: hall.address,
    city: hall.city,
    capacityMin: hall.capacityMin,
    capacityMax: hall.capacityMax,
    basePrice: hall.basePrice,
    facilities: hall.facilities,
    eventTypes: hall.eventTypes,
    isActive: hall.isActive,
  });
  return <HallForm hall={data} redirectTo={redirectTo} />;
}
