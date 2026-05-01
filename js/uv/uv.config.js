/*global Ultraviolet*/
self.__uv$config = {
    prefix: '/js/uv/service/',
    bare: 'http://35.188.166.22/bare/',
    encodeUrl: Ultraviolet.codec.xor.encode,
    decodeUrl: Ultraviolet.codec.xor.decode,
    handler: '/js/uv/uv.handler.js',
    client: '/js/uv/uv.client.js',
    bundle: '/js/uv/uv.bundle.js',
    config: '/js/uv/uv.config.js',
    sw: '/js/uv/uv.sw.js',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) YukiBrowser/145.0',
};
