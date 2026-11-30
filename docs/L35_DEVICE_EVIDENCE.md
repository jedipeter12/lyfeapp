# L—35 device evidence

Validated on 2026-11-29. The Android emulator was Lyfe_API_35, running a self-contained release APK built from this branch. Signed-in checks used a disposable account and synthetic records in an isolated local Supabase stack. The iOS simulator was iPhone 16 Pro on iOS 18.6, running the branch in Expo Go.

| Scenario | Result | Evidence |
| --- | --- | --- |
| Android, signed out, online | Sign-in screen loaded with no offline notice. | Observed in emulator. |
| Android, signed out, Wi-Fi and mobile data disabled | Offline notice appeared above the sign-in form. | [Screenshot](evidence/l35-android-offline-auth.png). |
| Android, connectivity restored | Offline notice cleared. | [Screenshot](evidence/l35-android-reconnected-auth.png). |
| iOS, authenticated, online | Home loaded module preferences and empty overview sections. | [Screenshot](evidence/l35-ios-online-home.png). |
| Android, authenticated, online | Home, Tasks, Pets, and Vehicles loaded the synthetic records. | Observed in emulator before disconnecting. |
| Android, authenticated, offline reads | All four screens showed the offline notice and kept previously loaded data visible. | [Tasks](evidence/l35-android-tasks-offline.png), [Pets](evidence/l35-android-pets-offline.png), [Vehicles](evidence/l35-android-vehicles-offline.png), [Home](evidence/l35-android-home-write-rejected.png). |
| Android, authenticated, offline writes | Home preference change and synthetic Task, Pet, and Vehicle saves were rejected with a connection error. The preference and form drafts remained on screen. The rejected synthetic records were absent from the local database. | [Home](evidence/l35-android-home-write-rejected.png), [Task](evidence/l35-android-task-write-rejected.png), [Pet](evidence/l35-android-pet-write-rejected.png), [Vehicle](evidence/l35-android-vehicle-write-rejected.png). |
| Android, authenticated, reconnect | The notice and offline write error cleared. Home refreshed a task changed on the server during disconnection; the Tasks view also showed updated linked Pet and Vehicle names. Retrying the rejected Home preference change online saved successfully. | [Recovered Home](evidence/l35-android-home-reconnected.png), [successful retry](evidence/l35-android-home-retry.png). |

The local test stack was kept separate from the hosted development project. iOS offline behavior remains unverified because the available simulator controls did not reliably switch its network state while retaining the session. A write already sent when a connection drops may have reached the server even if its response failed; check for an existing record before retrying such a write.
