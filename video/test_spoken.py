#!/usr/bin/env python3
"""{표기|읽기} 자리 지정 읽기 점검: python3 test_spoken.py"""
import importlib.util
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.argv = ["x", "gemini-decision-2"]   # build.py 는 슬러그가 있어야 불러진다
for name in ("build", "podcast"):
    spec = importlib.util.spec_from_file_location(name, HERE / f"{name}.py")
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    assert m.spoken("{성적|성쩍} 표현과 시험 성적") == "성쩍 표현과 시험 성적", name       # 그 자리만 바뀐다
    assert m.spoken("{API|아피}와 API") == "아피와 에이피아이", name                       # 자리 지정이 pronounce.tsv 보다 먼저
    assert m.spoken("그대로 둔다 {a} {b|}") == "그대로 둔다 {a} {b|}", name               # 모양이 다르면 건드리지 않는다
print("ok")
