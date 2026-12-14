#!/bin/bash
set -eu
cd "$(dirname "$0")"
D=$(mktemp -d)
java -jar "${ECJ:-/tmp/ecj-3.39.0.jar}" -1.8 -proc:none -d "$D" app/{DailyUsage,GuardPolicy,FilterPolicy}.java GuardPolicyTest.java FilterPolicyTest.java
java -ea -cp "$D" fit.pace.daily.GuardPolicyTest
java -ea -cp "$D" fit.pace.daily.FilterPolicyTest
python -u check.py
