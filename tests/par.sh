#!/usr/bin/env bash
# 同时跑几份测试：bash tests/par.sh '命令 {}' 1 2  把 {} 换成后面每个值，各跑一份；全部跑完才结束，有一份失败就算失败；单份最多 15 分钟，卡住时也能看到停在哪一项
cmd=$1; shift; dir=$(mktemp -d); bad=0; pids=()
for v in "$@"; do timeout -k 10 900 bash -c "${cmd//\{\}/$v}" >"$dir/$v" 2>&1 & pids+=($!); done
i=0; for v in "$@"; do
  wait "${pids[$i]}"; code=$?; i=$((i + 1))
  echo "===== ${cmd//\{\}/$v}（退出码 $code）"; cat "$dir/$v"
  [ $code = 0 ] || bad=1
done
exit $bad
