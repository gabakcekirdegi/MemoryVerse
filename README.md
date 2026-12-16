# MemoryVerse 1.0 — English vocabulary through places

**PICO Android · 1.0 RC1**  |  [Download the compressed test APK](https://raw.githubusercontent.com/gabakcekirdegi/MemoryVerse/main/MemoryVerse-1.0.apk.xz)  |  [Licensing](LICENSE.md)  |  [AI workflow](AI-WORKFLOW.md)  |  [Test results](evidence/results.txt)

## Install the Android test candidate

Extract `MemoryVerse-1.0.apk.xz` once with 7-Zip or run the following Python 3 command in the download directory. It verifies the extracted APK before saving. The app requires an ARM64 PICO runtime with Android API 35. Official PICO runtime testing is pending.

```shell
python -c "import hashlib,lzma,pathlib; p=pathlib.Path('MemoryVerse-1.0.apk.xz'); b=lzma.decompress(p.read_bytes()); hashlib.sha256(b).hexdigest()=='df42657d1d3d9f24127c45722a276529045f341e4f87d8019124f30b61717385' or exit('Incorrect APK digest'); p.with_suffix('').write_bytes(b)"
```

With one authorized target connected, run `adb install -r MemoryVerse-1.0.apk`. See the checks below.

## Browser companion

![MemoryVerse Study room in the WebGL companion](room0.png)

Open index.html in a WebGL 2 browser. No build, credentials or network required for the base exercise. Choose Study, Kitchen or Camp. Each room has six anchors. Select an object to see associated English words and Turkish meanings. Start a round. Locate the object for each English cue, then choose the Turkish meaning. A miss at either stage returns the item to the end of the queue. A correct retry completes the item without erasing the first error. Switching rooms or exiting discards the unfinished queue but keeps graded answers. TR/EN changes instructions, not the learning direction.

## Try the memory challenge
Choose the lamp, rotate or enlarge it and read its three words. Select Swap and choose a new position. Return to the same room to check the change. In Blind 5 the six positions stay visible while the objects disappear. Recover the location before translating. Focus 5 prioritizes estimated forgetting and past mistakes. Aided answers and retries are due in three hours when graded on a due card. Only unaided first successes on due cards earn XP, up to three per word. Badges unlock at 5, 20 and 50 distinct independent words.

## PICO Android build and test
Use Android Studio with JDK 17, SDK 35, Build Tools 35.0.0 and PICO Spatial Plugin. Open android as the project, then run gradlew.bat :app:assembleDebug from android on Windows. On Linux use ./gradlew :app:assembleDebug. Build output is app/build/outputs/apk/debug/app-debug.apk. Target PICO OS 6, ARM64, API 35. This is a debug build. No signing secrets are included.
1. Android Studio Settings > Languages & Frameworks > PICO Spatial Tools. Install the OS 6 emulator. Add a device under PICO > Device and launch it.
2. Select the running emulator and Run the app. Or use adb install -r MemoryVerse-1.0.apk if only that device is connected. An existing build signed with a different key may prevent updating. Do not erase existing progress without backing it up.
3. Verify all six models per room render, fit their bounds and accept pointer input. Switch rooms and language. Check lamp, light and switch map to the same anchor. Select one wrong location and one wrong meaning for different items, finish the Study round and expect 15/17. Restart. Confirm the next due count is zero for this room before the first interval elapses.
4. Capture actual emulator footage only after these checks. Browser images are for development. Android uses native PICO SpatialModelView with six anchored objects per room, not the desktop scenery. Voice depends on Android English TTS availability. The APK uses authored hints and a local recall estimator. Generative clues are optional in the web companion only.

## Optional web tutor
Use Python 3.10+ and a local Ollama server with qwen2.5:3b installed or set MV_MODEL to another installed model. Run python tutor.py and visit http://127.0.0.1:8732. Click AI clue during a location question. The tutor uses the word, its translation, the anchor and UI language. Generated tips do not affect scoring. No remote service, account or user history is needed. On failure the page shows an authored visual cue. Asking for a hint removes first-try credit. Alternatively install llama-cpp-python 0.3.38 and set MV_GGUF to a local Qwen2.5-0.5B-Instruct Q4_K_M GGUF before starting tutor.py. Run benchmark_ai.py separately to measure raw English responses. Model weights are excluded.

## Development
- pack.py embeds the 18 models, deck, engine.js and game.js from the project folder. Run python pack.py after changes. Regenerate assets optionally with python models.py (trimesh, numpy). engine.js was bundled using three@0.170.0 and esbuild: npx esbuild engine-entry.js --bundle --minify --outfile=engine.js.
- Browser tests: install Python playwright, run python -m playwright install chromium then python test.py. CHROME optionally specifies an existing executable. Tests produce room0.png through room2.png.
- JVM: javac -d out android/app/src/main/java/dev/gabak/memory/Review.java Stress.java then java -ea -cp out Stress.
- Integrity: npm install gltf-validator then node validate.cjs. Run python verify.py PATH_TO_APK with trimesh installed and local port 8732 free.
- The practice interval uses elapsed 24-hour units, not calendar days. Data is device-local. Browser private mode and file storage policies may prevent persistence. No sync between app and browser.

## Credits
PICO SpatialUI sample under Apache 2.0, https://github.com/Pico-Developer/PICO-Spatial-SDK-Sample-SpatialUI. Launcher, manifest, Gradle and application adapted to dev.gabak.memory. Replaced sample screens and resources. See android/LICENSE.txt and android/Apache-2.0.txt. SpatialModelView reference: https://github.com/Pico-Developer/PICO-Spatial-SDK-Sample-WelcomeSpace. Three.js r170 MIT, see THREE-LICENSE.txt. Model geometry created procedurally for this prototype.


## Release checks
Official PICO runtime validation pending. On Windows with adb available and one target attached, run .\PICO-Test.ps1 -Install from the extracted package. The script checks the bundled APK hash, installs with data retention and checks for a process after ten seconds. Omit -Install for an existing build. PowerShell checks have not run in this Linux environment. Verify all steps above, audio unavailable behavior, readable controls in both languages, suspend/resume, and persistence after relaunch. Report emulator version and any visual defects.

For numerical parity compile Parity.java alongside Stress.java. In bash run java -cp out Parity > events.txt then node parity.cjs events.txt. Recorded checks live under evidence. Browser screenshots show only the web companion.

See LICENSE.md for rights and third-party attributions.
