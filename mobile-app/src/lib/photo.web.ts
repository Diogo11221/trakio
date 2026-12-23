/**
 * Browsers hand out a `blob:` address that dies when the app closes, so a saved
 * photo would come back broken. Shrink it and keep the image itself — small,
 * because everything shares the ~5 MB of localStorage.
 */
export async function keepPhoto(uri: string, maxSide = 800): Promise<string> {
  if (!uri.startsWith('blob:')) return uri;
  try {
    const image = new Image();
    image.src = uri;
    await image.decode();
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) return uri;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const kept = canvas.toDataURL('image/jpeg', 0.7);
    URL.revokeObjectURL(uri);
    return kept;
  } catch {
    // Unreadable format — still shows until the app is closed.
    return uri;
  }
}
