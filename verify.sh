#!/bin/bash
set -eu
cd "$(dirname "$0")"
D=$(mktemp -d)
java -jar "${ECJ:-/tmp/ecj-3.39.0.jar}" -1.8 -proc:none -d "$D" app/{DailyUsage,GuardPolicy,FilterPolicy,NvidiaCoachPolicy}.java GuardPolicyTest.java FilterPolicyTest.java NvidiaCoachPolicyTest.java
java -ea -cp "$D" fit.pace.daily.GuardPolicyTest
java -ea -cp "$D" fit.pace.daily.FilterPolicyTest
java -ea -cp "$D" fit.pace.daily.NvidiaCoachPolicyTest
python -u check.py
