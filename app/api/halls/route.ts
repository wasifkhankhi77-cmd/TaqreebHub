import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import { hallSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody, requireUser } from '@/lib/api';
import { parseHallSearch, searchHalls } from '@/lib/queries';
import { slugify } from '@/lib/utils';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';

/** GET /api/halls : public search. `?mine=1` returns the signed-in admin's halls (all halls for super admin). */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const idsParam = url.searchParams.get('ids');
    if (idsParam) {
      // Used by the compare page: fresh data for up to 3 hall ids
      const ids = idsParam.split(',').filter((i) => /^[a-f\d]{24}$/i.test(i)).slice(0, 3);
      await connectDB();
      const halls = await Hall.find({ _id: { $in: ids }, isActive: true }).lean();
      return ok({ items: halls, total: halls.length, page: 1, limit: 3, pages: 1 });
    }
    const sp = Object.fromEntries(url.searchParams.entries());
    const params = parseHallSearch(sp);
    if (url.searchParams.get('mine') === '1') {
      const user = await getSessionUser();
      if (!user || user.role === 'user') return fail('Not allowed', 403);
      params.includeInactive = true;
      if (user.role === 'admin') params.ownerId = user.id;
      params.limit = Math.min(100, Number(sp.limit) || 50);
    }
    const result = await searchHalls(params);
    return ok(result);
  } catch (e) {
    return handleError(e);
  }
}

/** POST /api/halls : admin / super-admin create a hall. */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, hallSchema);
    if ('error' in body) return body.error;
    await connectDB();

    let slug = slugify(`${body.data.name} ${body.data.city}`);
    if (await Hall.exists({ slug })) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

    const hall = await Hall.create({ ...body.data, slug, ownerId: auth.user.id });
    return ok(hall.toObject(), 201);
  } catch (e) {
    return handleError(e);
  }
}
