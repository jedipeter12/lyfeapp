# L—35 device evidence

Validated on 2026-11-29. The Android emulator was Lyfe_API_35, running a self-contained release APK built from this branch with the development Supabase configuration. The iOS simulator was iPhone 16 Pro on iOS 18.6, running the branch in Expo Go.

| Scenario | Result | Evidence |
| --- | --- | --- |
| Android, signed out, online | Sign-in screen loaded with no offline notice. | Observed in emulator. |
| Android, signed out, Wi-Fi and mobile data disabled | Offline notice appeared above the sign-in form. | [Screenshot](evidence/l35-android-offline-auth.png). |
| Android, connectivity restored | Offline notice cleared. | [Screenshot](evidence/l35-android-reconnected-auth.png). |
| iOS, authenticated, online | Home loaded module preferences and empty overview sections. | [Screenshot](evidence/l35-ios-online-home.png). |

The Android release build had no authenticated session. The iOS simulator could load the app online, but the available simulator controls did not reliably switch its network state while retaining the session. Therefore, device checks of cached reads, rejected writes with retained drafts, and reconnect recovery inside Home, Tasks, Pets, and Vehicles remain open. Automated tests cover those behaviors; they do not replace the pending device checks. Use a disposable authenticated development account for the remaining flows, and check for an existing record before retrying a write whose response was interrupted.
