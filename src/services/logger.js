export const logger={info:(m,c)=>console.info('[siraj]',m,c||''),warn:(m,c)=>console.warn('[siraj]',m,c||''),error:(m,c)=>console.error('[siraj]',m,c||'')};
window.addEventListener('error',e=>logger.error('runtime',e.message));
window.addEventListener('unhandledrejection',e=>logger.error('promise',String(e.reason)));
