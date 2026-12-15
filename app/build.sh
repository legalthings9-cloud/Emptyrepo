#!/bin/bash
set -eu
B=${BUILD_TOOLS:-/tmp/android-15}
J=${ANDROID_JAR:-/tmp/android-35/android.jar}
D=$(mktemp -d)
trap 'rm -rf "$D"' EXIT
mkdir "$D/classes"
"$B/aapt2" compile --dir res -o "$D/res.zip"
"$B/aapt2" link -I "$J" --java "$D" --manifest AndroidManifest.xml -A assets -o "$D/base.apk" "$D/res.zip"
java -jar "${ECJ:-/tmp/ecj.jar}" -1.8 -proc:none -bootclasspath "$J:$B/core-lambda-stubs.jar" -d "$D/classes" Main.java NvidiaCoachPolicy.java MealPhotoProvider.java FilterPolicy.java FilterRules.java FocusFilter.java AppGuard.java GuardPolicy.java StudyReminder.java StudyReader.java DailyUsage.java UsageReport.java FocusAlarm.java PaceWidget.java EveningReminder.java "$D/fit/pace/daily/R.java"
"$B/d8" --min-api 28 --lib "$J" --output "$D" "$D"/classes/fit/pace/daily/*.class
(cd "$D"; zip -q base.apk classes.dex)
"$B/zipalign" -f 4 "$D/base.apk" "$D/aligned.apk"
if [ "${PACE_UNSIGNED:-0}" = 1 ]; then
 cp "$D/aligned.apk" ../Pace.apk
 exit 0
fi
K=${KEYSTORE:-/tmp/pace.jks}
if [ "${PACE_REQUIRE_EXISTING_KEY:-0}" = 1 ] && [ ! -f "$K" ]; then
 printf '%s\n' 'Existing signing keystore unavailable.' >&2
 exit 1
fi
export PASS=${PASS:-$(cat /tmp/pace.pass)}
if [ ! -f "$K" ]; then keytool -genkeypair -alias pace -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Pace" -keystore "$K" -storepass:env PASS; fi
"$B/apksigner" sign --ks "$K" --ks-pass env:PASS --out ../Pace.apk "$D/aligned.apk"
"$B/apksigner" verify --verbose ../Pace.apk
