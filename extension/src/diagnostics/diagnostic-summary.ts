import type { NativeDiagnostic } from '@music-portraits/contracts';

export const diagnosticSummary = (diagnostic: NativeDiagnostic): string => {
  if (diagnostic.publisherMode === 'discord' && diagnostic.discordReady === false) {
    return `El companion está instalado, pero Discord no respondió${diagnostic.error ? `: ${diagnostic.error}` : '.'}`;
  }
  if (diagnostic.status === 'connected' && diagnostic.publisherMode === 'discord') {
    return 'Discord conectado y listo para publicar.';
  }
  if (diagnostic.status === 'connected' && diagnostic.publisherMode === 'preview') {
    return 'Native Messaging funciona, pero falta configurar el Application ID de Discord.';
  }
  if (diagnostic.error?.toLowerCase().includes('native messaging host')) {
    return 'Native Messaging no encuentra el companion. Registralo y reiniciá el navegador.';
  }
  if (diagnostic.status === 'connecting') return 'Comprobando el companion local…';
  if (diagnostic.status === 'error') return diagnostic.error ?? 'No se pudo conectar con Discord.';
  return 'El companion todavía no está conectado.';
};
