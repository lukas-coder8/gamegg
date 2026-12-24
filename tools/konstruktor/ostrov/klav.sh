#!/bin/bash
cd "$(dirname "$0")/../../.."
PT=8161 timeout 570 python3 tools/konstruktor/tyurma/klavishi.py "$1" "$2" > /tmp/k1 2>&1 &
PT=8162 timeout 570 python3 tools/konstruktor/tyurma/klavishi.py "$3" "$4" > /tmp/k2 2>&1 &
wait; cat /tmp/k1 /tmp/k2
