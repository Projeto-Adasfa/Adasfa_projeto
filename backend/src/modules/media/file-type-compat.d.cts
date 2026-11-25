export function fromBuffer(
  buffer: Uint8Array,
): Promise<{ ext: string; mime: string } | undefined>;
