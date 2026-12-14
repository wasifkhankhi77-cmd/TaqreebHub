import { promises as fs } from 'fs';
import path from 'path';

export const runtime = 'nodejs';

const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

/** Serves images saved by /api/upload when Cloudinary is not configured. */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const name = params.name;
  if (!/^[\w.-]+$/.test(name) || name.includes('..')) return new Response('Not found', { status: 404 });
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (!MIME[ext]) return new Response('Not found', { status: 404 });
  try {
    const file = await fs.readFile(path.join(process.cwd(), 'uploads', name));
    return new Response(new Uint8Array(file), {
      headers: { 'Content-Type': MIME[ext], 'Cache-Control': 'public, max-age=31536000, immutable' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
