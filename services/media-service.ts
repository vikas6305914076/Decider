import { assertSupabaseConfigured, supabase } from '@/services/supabase';

const POLL_IMAGE_BUCKET = 'poll-images';

function inferFileExtension(uri: string) {
  const cleanUri = uri.split('?')[0] ?? uri;
  const match = cleanUri.match(/\.([a-zA-Z0-9]+)$/);
  return match?.[1]?.toLowerCase() ?? 'jpg';
}

function inferContentType(extension: string) {
  switch (extension) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'heic':
      return 'image/heic';
    default:
      return 'image/jpeg';
  }
}

async function uriToArrayBuffer(uri: string) {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(`Failed to read image from device URI: ${response.status}`);
  }

  if (typeof response.arrayBuffer === 'function') {
    return await response.arrayBuffer();
  }

  const blob = await response.blob();

  return await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to convert image blob to ArrayBuffer.'));
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
        return;
      }

      reject(new Error('Image reader did not return an ArrayBuffer.'));
    };
    reader.readAsArrayBuffer(blob);
  });
}

export async function uploadPollOptionImage(userId: string, option: 'A' | 'B', uri: string) {
  assertSupabaseConfigured();

  const extension = inferFileExtension(uri);
  const path = `${userId}/${Date.now()}-${option}.${extension}`;
  const fileData = await uriToArrayBuffer(uri);
  const contentType = inferContentType(extension);

  const { error } = await supabase.storage.from(POLL_IMAGE_BUCKET).upload(path, fileData, {
    cacheControl: '3600',
    contentType,
    upsert: false,
  });

  if (error) {
    console.error('[media-service] uploadPollOptionImage failed', { option, path, error });
    throw error;
  }

  const { data } = supabase.storage.from(POLL_IMAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
