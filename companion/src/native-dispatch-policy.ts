export const shouldSerializeNativeCommand = (command: { type: string }): boolean =>
  command.type === 'presence.update' || command.type === 'presence.clear';
