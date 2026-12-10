(async function () {
  try {
    const response = await fetch(new URL('./lq-enhancements.js.gz.b64', import.meta.url), { cache: 'force-cache' });
    if (!response.ok) throw new Error('Pacote de ferramentas indisponível (' + response.status + ').');
    const encoded = (await response.text()).trim();
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const source = await new Response(stream).text();
    const moduleUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    try {
      await import(moduleUrl);
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }
  } catch (error) {
    console.error('[LQ System] Não foi possível carregar as ferramentas adicionais.', error);
  }
})();