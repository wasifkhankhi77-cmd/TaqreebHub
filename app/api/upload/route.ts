import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fail, handleError, ok, requireUser } from '@/lib/api';

export const runtime = 'nodejs';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };

/**
 * POST /api/upload (multipart, field "file").
 * Uses Cloudinary when CLOUDINARY_* env vars are set, otherwise stores the file in ./uploads
 * and serves it through /api/uploads/[name].
 */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) return fail('No file received', 400);
    const ext = TYPES[file.type];
    if (!ext) return fail('Only JPG, PNG, WebP or GIF images are allowed', 415);
    if (file.size > MAX_BYTES) return fail('Image must be 5 MB or smaller', 413);
    const buf = Buffer.from(await file.arrayBuffer());

    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
    if (cloud && key && secret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = 'taqreebhub';
      const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
      const fd = new FormData();
      fd.append('file', new Blob([buf], { type: file.type }), `upload.${ext}`);
      fd.append('api_key', key);
      fd.append('timestamp', String(timestamp));
      fd.append('folder', folder);
      fd.append('signature', signature);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd });
      const json = (await res.json()) as { secure_url?: string; error?: { message: string } };
      if (!res.ok || !json.secure_url) return fail(json.error?.message || 'Cloudinary upload failed', 502);
      return ok({ url: json.secure_url }, 201);
    }

    const dir = path.join(process.cwd(), 'uploads');
    await fs.mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${ext}`;
    await fs.writeFile(path.join(dir, name), buf);
    return ok({ url: `/api/uploads/${name}` }, 201);
  } catch (e) {
    return handleError(e);
  }
}
