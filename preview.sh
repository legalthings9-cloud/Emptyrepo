#!/bin/bash
set -eu
cd "$(dirname "$0")"
work=$(mktemp -d)
cp -R app "$work/"
cd "$work/app"
suffix=""
if [ "${1:-full}" = standard ]; then
  suffix="-Standard"
  sed -i '/^<service android:name=".FocusFilter"/,/^<\/service>/d' AndroidManifest.xml
  mv res/xml/filter.xml "$work/filter.xml"
  mv res/values/filter.xml "$work/notice.xml"
  echo 'package fit.pace.daily; final class FocusFilter { static final boolean AVAILABLE=false,running=false; }' > FocusFilter.java
fi
sed -i 's/fit\.pace\.daily/fit.pace.study/g;s/android:label="Pace"/android:label="Pace Fitness"/' AndroidManifest.xml *.java
sed -i 's|fit/pace/daily|fit/pace/study|g' build.sh
bash build.sh
cp ../Pace.apk "$OLDPWD/Pace-Fitness-4.3${suffix}.apk"
