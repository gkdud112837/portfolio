# Windows 파일 이름에 ':' 를 못 써서 캐시 이름만 바꿔 실행 (원본 프로젝트는 그대로)
import sys, os
os.chdir(sys.argv[1]); sys.path.insert(0, sys.argv[1])
import sources.data_sources as ds
orig = ds._cached
def safe(name, *a, **k): return orig(name.replace(':', '_'), *a, **k)
ds._cached = safe
import server
for m in list(sys.modules.values()):
    if getattr(m, '_cached', None) is orig: m._cached = safe
import uvicorn
uvicorn.run(server.app, host='127.0.0.1', port=8000)
