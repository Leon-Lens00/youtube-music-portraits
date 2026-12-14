export const shouldEnableDiscordPortalCropper = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.origin === 'https://discord.com'
      && /^\/developers\/applications\/[^/]+\/rich-presence(?:\/|$)/i.test(parsed.pathname);
  } catch {
    return false;
  }
};
