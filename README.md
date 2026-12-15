# Pace Fitness 4.4

Open the 4.4 Standard APK on Android 9 or later with an updated Android System WebView. This is a privately signed build for sideloading. Android may ask you to allow installs from your download app.

## Food artwork and nutrition in 3.6

All 1,103 dishes have a compact AI-generated illustration bundled offline as a 192 × 192 WebP. This replaces the mixed web photos and missing-image placeholders. Browsing food art makes no network requests and uses no Gemini or NVIDIA API quota. AI art is a visual cue, not a portion or nutrition estimate.

Use Everyday staples in Food Library to find plain milk, whey, unsweetened juice, curd, oats, cooked rice, lentils, fruit and vegetables. The [food data index](FOOD-DATA-INDEX.md) records their portions, nutrient data and illustration files.

In Train, tap a day in the week strip or open Calendar. Start workout opens the session timer and exercise checklist. Tap an exercise to enter weight and reps, then mark it done when you’re ready to move on. Use Quick log to record an exercise or activity on the selected date. Use Workouts → Add custom workout to search the exercise picker. Open Progress to see the seven days ending on the selected date. Create exercise saves a new movement into the exercise library. Coach suggestions for new exercises use the existing review step. Swipe left or use the row’s actions button. Diary deletes require confirmation.

Original Pace source uses [Apache 2.0](LICENSE). See [third-party notices](THIRD-PARTY.md) for data, artwork and library terms.

## Coach access and diary lookup in 3.2

All five Coach record categories start enabled. The chat header shows how many are enabled and changes are saved on the device. The photo journal category gives the coach access to photos marked reviewable. Android permissions are managed separately.

Common food diary and activity questions, such as “What I ate today” or “How many steps yesterday?”, are answered from the local journal without a provider call. Topical follow-ups can reuse the prior date. For relevant AI requests, Pace can include a compact food or workout record when that category is enabled.

The coach can also propose moving or removing existing food entries and updating or removing logged sets. Pace validates the target and checks that the original entry is still the same before applying the reviewed change.

## Coach chat in 3.1

Open the Coach tab to continue a conversation using the provider selected in Settings. Take or upload a photo and preview it before sending. Pace keeps up to 60 messages on this device and includes recent text and proposals with the next request. Photo bytes are sent for the current request and its lookups. Chat history retains the attachment label. Use New chat to clear the local transcript.

The coach can search Pace's food and exercise catalogs by name or synonym. It can propose adding food, water, workout exercises, completed sets, study tasks and daily habits. It can also propose goals, Focus settings, workout plans, fixed diets and widgets. Review proposals before applying. Food portions and meals can be edited during review. The normal editors are also available for previous saved entries. Android permissions are managed by the user.

The chat's share controls let you include journal, Focus, health, calculator and photo records. The coach may make follow-up provider calls to fetch selected records or search the catalogs.

## Focus integration in 3.0

Open Focus → Focus widget to preview or pin a home-screen widget with today's completed study minutes, daily goal and the current timer phase's end time. The same preset is available in Settings → Home screen widgets. A widget with a Focus metric opens the Focus tab. The widget uses the saved timer schedule and asks Android to refresh at phase boundaries. Android or the launcher may delay a refresh.

Ask Pace Coach to design a study widget or propose a subject, session length, break length, number of rounds, daily goal, strict mode or finish alerts. Review and apply changes after your current session ends. The Focus coach shortcut selects the Focus sharing checkbox in the visible consent form. Uncheck it to keep the current settings and completed totals private for that request. A general coach request leaves this checkbox off.

## Health Connect auto-sync in 2.9

On Android 14 and later, Pace refreshes today's totals, yesterday's totals, and the selected date on launch or return to the app. While Pace stays open, it checks today and the selected date about every two minutes. Each date is throttled separately. Pace reads only the activity types already allowed in Health Connect. It requests no background health permissions.

Open Settings → Health Connect to see import status, sync manually, or turn off Auto-sync Health Connect. A first manual sync can request step access. Removing imported totals pauses auto-sync for that date until you sync it manually. Manual step corrections remain in place.

## NVIDIA NIM in 2.8

In Settings, choose NVIDIA NIM under AI provider. Open NVIDIA NIM settings, enter an NVIDIA API key, and save. Pace uses Nemotron 3.5 Super VL with thinking enabled for Coach requests. The AI form names the provider that receives the request. The meal estimate opens an editable serving review before the diary changes.

The NVIDIA key is kept for the current session unless Remember NVIDIA key is selected. That option stores it in a separate Android Keystore–encrypted preference. To switch back, choose Gemini and save. To remove the NVIDIA key, clear its field and save with Gemini selected. NVIDIA account access, quotas and any charges depend on your NVIDIA plan.

## Food and photos in 2.7

The offline library includes 102 new Western dishes with approximate generic nutrition and adjustable portions. Use the Collection filter to browse the additions. Nutrition varies with the recipe and serving.

Today → Scan meal and Food → Estimate offer Take photo and Upload photo. The camera button opens the device camera. The upload button opens Android’s image picker. The chosen photo is previewed locally before you tap Send to Gemini. The photo journal uses the same controls and saves locally.

If Gemini returns 404, open Settings → Gemini settings and tap Check available models with the same key you used. Choose a listed model, tap Use selected model, and save settings. The lookup lists models without sending journal data, photos or a generation request.

## Search and Gemini in 2.6

Search works locally. Try "gol gappa", "murgh makhani", "पनीर", "paneer palak", "DB bench" or "RDL". Exact names, alternate names, common spelling variants, word prefixes and some one-character mistakes are supported. Exercise search also matches muscle, equipment, difficulty and type. Filters still apply. The dictionary covers selected Hindi terms and English transliterations. Always check the actual result and serving before logging.

Open an item in the food or exercise library, expand My search names, add comma-separated nicknames and tap Save search names. To remove them, clear the field and save. These names stay in the on-device journal. They also work in recipe search, diary search, exercise suggestions and the set tracker.

Open Settings → Gemini settings. Name a key, paste it, choose Add key and repeat. Choose a default and Save settings. The optional Remember keys setting stores the list encrypted with Android Keystore on this device. Disabling it and saving removes the persistent copy. Without it keys last for the current app session. The old saved key is recognized as Main. The old default model migrates to gemini-3.1-flash-lite while custom choices stay unchanged. Tap Use 3.1 Flash-Lite to change a custom selection.

When several keys are present, the AI form lets you override the default for one request including its follow-up lookups. There is no automatic retry or key rotation. Multiple keys for the same Google project share quota and billing. Tests use dummy credentials and a simulated bridge. Actual account eligibility, device encryption and billing require on-device verification.

## Phone and tablet layouts in 2.5

The main activity and study reader request portrait and adjustResize. The main WebView now fills a container that handles the keyboard, display cutout and system bars on Android 15 and later. Focused fields scroll into view as the available height changes. Short forms and long dialogs adapt to the visual viewport. The bottom bar hides during keyboard resizing and returns when space is restored.

At 680 CSS pixels of available width, Today, Food, Train, the main Focus timer and More switch to two columns. Narrow windows keep a single column. Four original vector illustrations are bundled locally. Multi-window modes, some tablets and Android compatibility settings can override an orientation request.

For device testing, open Train → Exercise, add several rows and type into the bottom row. Check both numeric and text keyboards, then try a multiline note on Today. Dismiss the keyboard and verify that the bottom tabs return. Browser tests simulate reduced viewport height and do not exercise a physical Android input method.

## Motion in 2.4

The selected tab marker slides, pages enter in short stages, and dialogs ease in and out. Daily progress rings and macro bars interpolate from their previous values. Calendar selections, checked habits, workout sets and exercise history graphs respond to input. Screen changes and data saves do not wait on entrance animations.

Motion turns off when Android disables animators or WebView reports a reduced-motion preference. To check manually, turn on Remove animations in Android Accessibility, return to Pace, then open Today, Train and a workout. Restore the system setting and repeat. Menu names depend on the phone. No new permissions are needed.

## New in 2.3

- Today shows four rings. The centre percentage is the average progress toward the current step, water, protein and study targets. Each contributes up to 25 percentage points. Tap the rows to open their tools. Pending sessions, unfinished workout drafts, due tasks and due revision cards appear in that order, one shortcut at a time.
- Today → New habit adds a daily check-in. Tap it to mark or undo a date. View week shows seven days ending on the selected day, with arrows for adjacent weeks. Tap a habit name to rename or remove it. Current targets apply to past dates. Missing today does not end a streak until midnight.
- Train → Repeat workout uses sets logged on an earlier date. Adjust each row, check off completed sets, and choose Save completed sets. The rest timer runs on screen for today's workout. Unfinished drafts are saved locally against their date. Open that date again to resume. Logging a repeat adds sets to the selected day and leaves scheduled session status unchanged.
- Train → Lift progress shows per-day maximum load, total reps or volume for the same exercise name. Select 6, 12 or 24 training dates. Tap a row for that date. Multiple sessions on a date are combined.
- Food → Copy a meal copies selected portions from earlier diary entries. Keep the original meal names or assign a single destination. This copies the nutrition values without linking the entries to a scheduled menu.
- All five tools work locally and require no new Android permissions. Preview screenshots use sample records only.

## Training calendar

Train opens on the selected journal date. Use the arrows to move between months or Today to return. Green marks workouts with sets, logged activities or a completed session. Blue indicates an explicitly planned session and orange marks a skipped one. Suggested routines do not mark the calendar.

Tap a date and choose + Exercise. Find a movement or type your own. Enter kilograms and reps for each set. Use 0 kg for bodyweight. Add set copies the last row. Use previous sets copies the last earlier date with that exercise. Tap Save exercise to add it. Tap a logged exercise to edit or remove its sets for that day. Volume sums weight times reps. Body weight opens the separate measurements log. Activity records duration and notes. Future dates are available for planning. The date is shared with the other journal pages.

## Standard reader update

Use Focus → Block → Block both in reader. Open YouTube web or Instagram web from that screen. Reader filters lets you choose each rule. Standard checks URL paths, including history changes, and hides common short-video links inside Pace. Redirects to different hosts can be refused. Sites may restrict playback or login, change layouts or show inline videos on regular pages. External apps and browsers are unaffected. Use Android Digital Wellbeing app timers or Focus mode for whole apps. Leave Play Protect enabled. The Standard APK does not register an Accessibility service. Only Standard is distributed for this update.

## Installation and data

The 4.4 Standard APK uses the same signing certificate and package ID as Pace Fitness 4.3 Standard. Install over 4.3 without uninstalling. The supplied APK uses fit.pace.study and a temporary test signing key. It can coexist with Pace 1.4 and starts with a separate journal. Keep 1.4 installed. Neither key nor any Gemini credentials are included. For a real update use the original signing key with app/build.sh and the existing fit.pace.daily package. Check the signing certificate before distribution. To make another side-by-side build set the build variables below, use a separate KEYSTORE and PASS, then run bash preview.sh from this directory. For the Standard edition run bash preview.sh standard. Use the same key for both editions.

## Which edition to install

Both editions replace Pace Fitness 2.1. Choose one and keep the app installed to preserve your data. The default APK includes optional experimental filtering across apps. Standard omits the Accessibility service. On Standard, website rules only apply within the Pace study reader. Standard keeps the regular time prompts, per-app limits, schedules and fitness features. Never disable Play Protect to install an update.

## Illustrated libraries in 2.1

Open Food → Food library. Search by name or dish group, save favourites, and choose a meal and quantity. Use grams for weighed food. Nutrition varies with recipes, cooking oil and serving size. Recipe search also includes these foods.

Of the 977 dishes, 886 use names and nutrient facts from the [Indian Nutrient Databank](https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-) (INDB.xlsx). Entries retain recipe codes. Pace excludes rows above 550 kcal or 40 g fat per 100 g as a rough screen. Where possible, approximate serving weights are inferred from energy per serving relative to energy per 100 g. A further 91 dishes use Pace estimates. These figures are for general tracking. The INDB repository provides no explicit reuse licence. Pace redistributes factual dish labels and nutrient values. The original workbook is separate.

Open Train → Exercise library. Search or filter by equipment, experience level, muscle and type. Choose Log sets, or tap + Workout on multiple exercises and review the list to schedule it. Open Illustrated exercise guides during a planned workout. The blue and orange areas indicate approximate primary and supporting muscles. Follow the written instructions for movement.

The 901 guides include 887 entries adapted from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (see app/assets/Exercises.txt, photos excluded) plus 14 yoga poses. Anatomy paths come from [react-native-body-highlighter](https://www.npmjs.com/package/react-native-body-highlighter) 3.2.0 under MIT (app/assets/Anatomy.txt). All data and illustrations are bundled offline.

## Focus → Block

- **YouTube & Instagram** lets you select Block Shorts, Saved lectures only, and Reels filtering. Save your rules and choose Set up Android filtering. Read the disclosure before enabling Pace · Shorts and websites in Android Accessibility. You can turn it off there at any time.
- **Website rules** lets you block entered domains including their subdomains, or allow only listed sites. An empty list turns website rules off. Include youtube.com when allowing saved lectures. Pace checks main document URLs in the study reader. Embedded third-party content can still load. There is no system VPN, DNS filter or adult-site classification service.
- **Timing** defaults to Always. Tap the timing link to select During focus & strict hours or Off. Under Strict schedule choose an overnight or daytime period, every day or weekdays. This makes selected distraction apps emergency-only during that period if time prompts are running. End time is exclusive. Overnight periods use the starting weekday.
- **Study library** opens direct lecture links and saved HTTPS pages. Saved lectures only closes the external YouTube app while the rule is active. It is not channel verification. Some videos cannot play in an embedded player.
- **Privacy and limits**. Accessibility permits access to screen content. The service is scoped to YouTube, Instagram, Chrome, Brave, Edge, Firefox and Samsung Internet. It inspects player view IDs and visible address bar text on the phone. It does not store URLs it observes or send them to a server. It performs Back or Home on a match. This is a best-effort intervention after a screen opens. App layout changes, hidden address bars and restricted windows can prevent detection or cause a false match. These behaviors need real phone testing. Android may restrict sideloaded Accessibility services.
- **Study groups** use a local leaderboard with manual entries. You can review your own weekly minutes and use Android's share menu. There is no online account or live competition service.

## Fitness in 2.0

- **Food** → Plan meals. Choose a food preference, preview four meals, swap dishes, then save a repeating menu. Match my calorie goal scales all portions proportionally and does not guarantee a protein target. Review estimated nutrition, serving sizes, allergies and dietary restrictions. Recipes calculates per-serving macros from ingredient grams and batch yield. Log servings from Recipes or Log food.
- **Train** → Program. Choose home or gym, goal, sessions, duration and date. Existing plans, started and completed days, and logged sets are protected. Log sets, load and reps, run a rest timer, and review personal records. Log workout duration separately or finish the planned session.
- **More** → Weekly review. Review your training volume, nutrition, water and study summary. Review and edit before sending with the Android share sheet. Measurements & photos shows changes from the previous logged values. Compare two existing journal pictures side by side. My challenge tracks a personal goal for 7–30 days.
- Pulse and HRV are manual journal fields. No FITTR account connection, paid coaching service, clinical consultations, hardware integration, lab booking, or live social network is provided.

## Daily limits in 1.9

Limits apply separately to each app with time prompts enabled. Pace estimates foreground time since local midnight, including earlier visits before setup. The popup shows the remaining allowance and caps each visit at that amount. At zero, only Go home and any remaining emergency passes work. Emergency passes last five minutes even if the daily limit is exhausted. Each allowance resets at the next local midnight.

Android may count time with the prompt visible as foreground time. Pace reads recent usage events locally, including the previous day to recognize sessions spanning midnight. Estimates depend on Android reporting and can lag behind real use. Check Focus → Insights → Read today’s app usage to review usage against your limits. Existing report-only goals do not turn on blocking automatically.

## Distraction apps in 1.9

1. Open Focus → Block → Distraction apps → Choose apps & daily limits. Select distractions, enter whole minutes (1–1440) for each app and save. Leave a field blank to use prompts without a daily limit. Avoid selecting critical services or apps you rely on in an emergency. Pace excludes itself, Android settings, launchers and the default dialer.
2. Follow the setup buttons. Android Usage access identifies the foreground app. Display over other apps lets Pace show its time prompt. On the Android settings list choose Pace Fitness, then return to Pace. These permissions are optional for the fitness journal and study timer.
3. Tap Turn on time prompts while Pace is visible. Monitor status in Focus. Android can show a foreground service notification with a Stop action. Stop time prompts is also available in Pace.
4. Open a selected app. Pick 2, 5, 10 or 15 minutes. A normal pass ends on an observed app switch or timeout. Choose Go home to exit. Five-minute emergency passes are per app and run on elapsed time. Three are shared across all apps per local calendar day. Counts survive service and app restarts. Active passes end if the service stops.
5. Choose 15, 30 or 60 minutes under Strict mode, or start a strict study session. With prompts on, either lock suppresses regular time choices and selection edits until both expire. Emergency passes still work. Strict mode is voluntary and the service can always be stopped.

Only enable the service if you want prompts. It polls recent Android usage events locally about once a second with the screen on. It does not read other apps’ screen content. Polling can increase battery use. Android can delay events, stop the service or prevent overlays on protected screens. Switching rapidly, split-screen use, work profiles and manufacturer battery controls can affect detection. After a reboot, force stop or update, check status and restart prompts if needed. The time prompts work independently of the optional Accessibility service.

## Focus

**Timer** — Customize a subject, daily goal, one to eight rounds, breaks and optional end alert. Multiple rounds run automatically, including while Pace is closed. Single-round breaks start manually. Elapsed rounds count toward study history even if you leave Pace unattended. Strict mode hides early stop for the set and locks resource editing. Android may delay notifications or cancel the end alert on restart. Ambience offers local synthesized sounds and four themes. Background audio depends on Android WebView.

**Plan** — Schedule a daily or weekday reminder, set an exam date, estimate study hours, add tasks, and start a single round from a task. Mark tasks done manually. Review cards use intervals of 1, 3, 7, 14 and 30 days after successful recall. Again sends the card to the end of today's queue. Distraction notes stay in Pace.

**Insights** — Review the last seven days by subject, your streak and daily goal. Log screen time manually, or choose Read today’s app usage to opt into Android Usage access. When requested, Pace reads foreground and screen events since local midnight. App times, visits and unlocks are approximate, especially with split screen, missing events, the launcher and lock screens. App names may appear as package IDs. Reports remain in memory and saved app goals stay local. Review the total before saving it in Trends. Android settings let you revoke Usage access. Android Digital Wellbeing handles system limits. App goals in Pace are evaluated when you open a report.

**Tools** — Save HTTPS study resources and direct YouTube watch links. The Android study reader loads websites in a separate WebView without the Pace bridge. It restricts main-page navigation to the selected host or embed. Third-party embeds, player recommendations and redirects may affect the experience. Websites and YouTube receive ordinary network requests when opened. Some lectures disallow embedding. Avoid entering sensitive information. Filtering other apps is separate and only offered by the full edition. Pace does not prevent uninstalling the app. Group scores are manual entries on one phone and reset weekly on Monday. More → Tools includes calculators for study workload, lecture time and target grades alongside the fitness calculators.

## Verification

Run bash verify.sh with ECJ set to the Java compiler jar for both policy suites and the browser tests. Run javac -d /tmp/guardtests app/DailyUsage.java app/GuardPolicy.java GuardPolicyTest.java and java -ea -cp /tmp/guardtests fit.pace.daily.GuardPolicyTest to verify duration enforcement, expiry, strict mode and daily reset. On a phone, test setup, switching between two selected apps, expiration, strict mode, all three passes and the disabled fourth attempt, Go home, permission revocation and stopping the service. The suite simulates native callbacks. Android installation, app usage accuracy, Digital Wellbeing availability, study browser playback, background audio and reminder delivery still need device testing. Keep Play Protect enabled. If installation fails, capture the exact warning and Android version.

## First run

1. Open the settings gear and personalize the example daily goals. Choose Firm or Gentle accountability. The app checks yesterday's explicitly scheduled workout and lets you review an unresolved commitment. The starter rotation is illustrative.
2. For Gemini, use a fresh Google AI Studio key restricted to the Gemini API. Enter it under Settings. It stays in memory for this session unless you enable Remember key in Settings. This uses Android Keystore encryption. The default model is gemini-3.1-flash-lite. If unavailable, enter a compatible model ID for your project. Google quotas and charges may apply.
3. For activity sync on Android 14+, first enable writing to Health Connect in your fitness app. Open Pace settings, Health Connect, Sync Health Connect. Grant steps access. Choose Request all four activity metrics if you want the additional totals. Partial grants are respected. Sync again for each date you want to refresh. Pace reads shared steps, active calories, distance and exercise time. No background sync or write-back.
4. Tap the calendar to choose a date. Use Food for servings, Train for the workout library and logs, More → Weekly plan for a rolling seven-day schedule, and More → Trends for the previous week. Meal scans use a photo selected from the device. Review all estimates and check allergens.

## Privacy and testing

App data uses local WebView storage. Clearing app storage or uninstalling removes the journal. Google receives AI requests only when submitted. Meal estimation uses the typed description and optional photo. Standard planning and review requests include goals, date, nutrient totals and workout minutes from the app's own activity log. Coach requests have separate controls for health data, journal lookups and photo access. No key or signing credentials are bundled in the source.

The UI tests exercise local flows in headless Chromium with mock Gemini and activity results. The Android runtime, Health Connect permissions and live Google calls need device validation.

## Rebuild

Use Linux x86-64 with Java 21, zip, Android build tools 35.0.0, Android platform 35 and Eclipse ECJ 3.39.0. Set BUILD_TOOLS to the extracted build tools directory, ANDROID_JAR to the platform android.jar and ECJ to the compiler jar. Set KEYSTORE to a private path and PASS to a new strong signing password. From app run bash build.sh. It generates a signing key if missing. Keep your key for updates. Never uninstall Pace 1.4 to work around a signing error. Use the separate preview package instead.

Run python check.py from this directory with Python Playwright and /usr/bin/chromium installed. The local UI uses Lucide icons and Barlow Condensed. Their licenses are in app/assets.

## Coach actions in 1.1

Install over 1.0 to keep your journal. Open Coach on Today. Ask for a goal, a specific step count correction, workouts, a fixed menu or a combination. For example, “Set my goal to 9,000 steps. Build a 25-minute bodyweight session today and a fixed vegetarian menu with portions.” Use Revise to adjust the proposal before Apply changes. Follow-ups include the previous proposal. In-progress and completed workouts are protected.

The step count correction affects Pace only. Clear it in Activity to use Health Connect again. For a recurring menu use Food → Fixed diet. Review allergies, portions and calorie estimates. Mark eaten adds a meal to the diary once. Stop repeating ends the schedule from the chosen date. Use diary as diet repeats an existing day without Gemini.

## Photo journal and coach tools in 1.2

Install over 1.1. Use Today → Photos to save an image from the device picker. Pace keeps a resized JPEG in local IndexedDB. All photos shows saved dates and categories. Tap a photo to edit, delete or ask about it directly. Meal photos can also be sent for a nutrition estimate. Saving a photo alone never sends it to Gemini.

Open Pace coach to ask questions across dates. The coach can request up to three rounds of read-only lookups, six queries per round with up to 31 days per date range. These use structured Gemini responses, local panel readers and follow-up requests, which can consume additional quota. Each response lists the lookups used. User review is still required for changes.

Goals and the request are sent to Gemini. Diary and training access is selected by default and includes recorded activity notes, meal details, plans, library entries and trends. Health and private check-in access is off by default, as is photo access. Enable both the review option on a saved image and photo access for the request for automatic review. Gemini can read eligible captions and select up to three images. The undated photo index lists the latest 100 eligible entries. Sending a particular photo directly shares that photo regardless of its review option. Follow-ups include prior answer text and proposed edits. Never put secrets in captions or journal fields.

Tests use local sample images and simulated structured model replies. Live Gemini, WebView storage, device image selection and Health Connect require on-device validation.

## Home screen and evening reminders in 1.3

Choose Home screen widgets in Settings. Pace offers Today, Activity, Training and Hydration presets. Ask the coach for a custom title, metric combination and blue, lime or dark palette, then preview and add it. Each pinned widget has its own configuration. Launchers that do not support pin requests can add the default Pace Today widget from their widget picker.

Enable Evening reminder in Settings and allow Android notifications. The default is 11 p.m. in the device time zone. The check covers explicitly scheduled workouts and unlogged meals on the fixed plan. It skips completed or skipped workouts and sends at most one notification per day. The check uses local data and an inexact Android alarm, so Android may delay it. Device validation is still needed for launcher pinning and delivery.

## Calculators in 1.4

More → Tools includes BMR and maintenance calories, macro targets, BMI and waist-to-height ratio, U.S. Navy body-fat and lean-mass estimates, one-rep max and training loads, pace and speed, and heart-rate zones. Each calculator runs offline and displays its method. Body measurements use kilograms and centimeters. Strength and pace support unit choices.

Save results to reuse inputs and review prior calculations. From BMR and maintenance, open the macro calculator with the maintenance estimate prefilled. Review and apply macro targets to update the food diary and dashboard. **Discuss with coach** attaches the selected calculation, with a checkbox to remove it. For other coach messages, enable **Saved calculator inputs and results** to allow read-only lookup of saved calculations.
