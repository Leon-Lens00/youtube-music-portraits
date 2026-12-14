const LOCAL_STORAGE_QUOTA_BYTES = 10_000_000;

export const storageHealth = (bytesInUse: number) => {
  const ratio = bytesInUse / LOCAL_STORAGE_QUOTA_BYTES;
  const level = ratio >= 0.9 ? 'danger' : ratio >= 0.75 ? 'warning' : 'healthy';
  return {
    bytesInUse,
    quotaBytes: LOCAL_STORAGE_QUOTA_BYTES,
    ratio,
    level,
  } as const;
};
