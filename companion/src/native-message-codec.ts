const HEADER_BYTES = 4;

export const encodeNativeMessage = (message: unknown): Buffer => {
  const payload = Buffer.from(JSON.stringify(message), 'utf8');
  const frame = Buffer.allocUnsafe(HEADER_BYTES + payload.length);

  frame.writeUInt32LE(payload.length, 0);
  payload.copy(frame, HEADER_BYTES);

  return frame;
};

export const decodeNativeMessage = <T = unknown>(frame: Buffer): T => {
  if (frame.length < HEADER_BYTES) {
    throw new Error('Incomplete native message');
  }

  const payloadLength = frame.readUInt32LE(0);
  const expectedLength = HEADER_BYTES + payloadLength;

  if (frame.length < expectedLength) {
    throw new Error('Incomplete native message');
  }

  return JSON.parse(frame.subarray(HEADER_BYTES, expectedLength).toString('utf8')) as T;
};

