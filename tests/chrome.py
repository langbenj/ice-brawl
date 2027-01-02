"""Starts Chromium for the tests, in software by default so that results are the same everywhere. GPU=1 uses the graphics card, much quicker, and
goes back to software by itself if there is none. In WSL the card also needs /usr/lib/wsl/lib in LD_LIBRARY_PATH, GALLIUM_DRIVER=d3d12 and MESA_D3D12_DEFAULT_ADAPTER_NAME."""
import os
def launch(p):
    if os.environ.get('GPU')=='1':
        try:
            b=p.chromium.launch(args=['--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page()
            r=g.evaluate("()=>{const c=document.createElement('canvas').getContext('webgl2');if(!c)return'';const e=c.getExtension('WEBGL_debug_renderer_info');return e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):''}");g.close()
            if r and not any(k in r for k in('SwiftShader','llvmpipe','softpipe')):return b
            b.close()
        except Exception as e:print('no graphics card:',str(e)[:80])
    return p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
