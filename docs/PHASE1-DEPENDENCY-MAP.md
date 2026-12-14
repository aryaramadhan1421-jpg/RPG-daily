# SYSTEM RPG — Peta kode & dependensi Phase 1

Dihasilkan dari parser Acorn 8.15.0 pada snapshot Phase 1. Ini indeks statis, bukan call graph/scope analysis lengkap. Referensi identifier dapat termasuk properti, deklarasi atau penggunaan lokal; handler dinamis, template, native dan inline perlu audit manual. Path relatif ke assets.

## Urutan script eksternal pada index.html

1. `core/appearance.js?v=r344`
2. `ui/dialog-viewer.js?v=r340c`
3. `core/feature-preferences.js?v=8.9`
4. `modules/quest-quality.js?v=r346`
5. `storage/history.js?v=performance1`
6. `modules/treasury-calculator.js?v=r344`
7. `core/runtime-guards.js?v=r3502`
8. `content/knowledge-library.js?v=r343`
9. `content/vocabulary.js?v=r343`
10. `content/kana-word-readings.js?v=r355`
11. `core/navigation.js?v=r355`
12. `core/rendering.js?v=r343`
13. `core/startup.js?v=r343`
14. `core/state.js?v=r344`
15. `engines/health.js?v=r343`
16. `engines/progression.js?v=r343`
17. `engines/rewards.js?v=r343`
18. `engines/streak.js?v=r343`
19. `locales/application.js?v=r343`
20. `modules/archive.js?v=r343`
21. `modules/hunter-academy.js?v=r355`
22. `modules/hunter-status.js?v=r346`
23. `modules/pdf-reader.js?v=r359`
24. `modules/quest-board.js?v=r346`
25. `modules/settings.js?v=r343`
26. `modules/shop.js?v=r345`
27. `modules/treasury.js?v=r344`
28. `modules/tutorial.js?v=r351`
29. `services/audio.js?v=r3503`
30. `services/dungeon.js?v=r3502`
31. `services/fingerprint.js?v=r343`
32. `services/reminders.js?v=r343`
33. `storage/persistence.js?v=r343`
34. `app.js?v=r344`
35. `content/boss-lore.js?v=daily-lore2`
36. `modules/dynamic-combat.js?v=r355`
37. `modules/weekly-boss.js?v=r3512`
38. `modules/chronicle.js?v=r346`
39. `modules/motivation.js?v=r340c`
40. `modules/growth.js?v=r340c-fidelity-4-evolution`
41. `ui/sanctuary-room.js?v=performance1`
42. `ui/music-and-reports.js?v=r346`
43. `ui/writing-tools.js?v=lofi2`
44. `modules/journal.js`
45. `modules/treasury-dashboard.js?v=r340c`
46. `content/kanji.js?v=9.0`
47. `modules/academy-library.js?v=r355`
48. `modules/kana-training.js?v=r355`
49. `modules/kana-word-training.js?v=r355`
50. `modules/academy-gateway.js?v=r352`
51. `modules/productivity.js?v=r358-r3503`
52. `modules/hunter-discipline.js?v=r360.4`
53. `modules/habit-analytics.js?v=r340c`
54. `ui/personal-system.js?v=r3502`
55. `ui/shared-surfaces.js?v=r358`
56. `ui/navigation.js?v=r359`
57. `ui/hunter-evolution.js?v=r359`
58. `ui/settings-navigation.js?v=r340c`

## Inventaris file non-vendor

| File | Baris | Baris >240 char | gameState | saveState | Native identifiers |
|---|---:|---:|---|---|---|
| `app.js` | 3980 | 28 | ya | ya | AndroidBridge |
| `content/boss-lore.js` | 553 | 199 | — | — | — |
| `content/kana-word-readings.js` | 2 | 1 | — | — | — |
| `content/kanji.js` | 47 | 2 | — | — | — |
| `content/knowledge-library.js` | 43 | 17 | — | — | — |
| `content/vocabulary.js` | 3 | 2 | — | — | — |
| `core/appearance.js` | 15 | 2 | — | — | — |
| `core/feature-preferences.js` | 28 | 4 | — | — | — |
| `core/navigation.js` | 50 | 0 | — | — | — |
| `core/rendering.js` | 23 | 0 | ya | — | — |
| `core/runtime-guards.js` | 247 | 2 | ya | — | — |
| `core/startup.js` | 16 | 0 | — | — | — |
| `core/state.js` | 465 | 13 | ya | — | — |
| `engines/health.js` | 73 | 0 | ya | — | — |
| `engines/progression.js` | 207 | 0 | ya | — | — |
| `engines/rewards.js` | 169 | 2 | ya | ya | — |
| `engines/streak.js` | 35 | 1 | ya | — | — |
| `locales/application.js` | 1118 | 9 | ya | ya | AndroidBridge |
| `locales/legacy-dictionary.js` | 743 | 6 | — | — | — |
| `modules/academy-gateway.js` | 9 | 6 | — | — | — |
| `modules/academy-library.js` | 1175 | 20 | ya | ya | AndroidBridge |
| `modules/archive.js` | 218 | 31 | ya | ya | AndroidBridge |
| `modules/chronicle.js` | 256 | 5 | ya | ya | — |
| `modules/dynamic-combat.js` | 96 | 28 | ya | ya | — |
| `modules/growth.js` | 192 | 20 | ya | ya | — |
| `modules/habit-analytics.js` | 44 | 13 | ya | — | — |
| `modules/hunter-academy.js` | 587 | 6 | — | — | — |
| `modules/hunter-discipline.js` | 1132 | 46 | — | — | DisciplineNative |
| `modules/hunter-status.js` | 561 | 13 | ya | ya | — |
| `modules/journal.js` | 116 | 28 | ya | ya | AndroidBridge |
| `modules/kana-training.js` | 36 | 15 | ya | ya | AndroidBridge |
| `modules/kana-word-training.js` | 52 | 19 | ya | ya | AndroidBridge |
| `modules/motivation.js` | 80 | 7 | ya | — | — |
| `modules/pdf-reader.js` | 662 | 32 | ya | ya | — |
| `modules/productivity.js` | 1241 | 37 | ya | ya | AndroidBridge, DisciplineNative |
| `modules/quest-board.js` | 966 | 9 | ya | ya | AndroidBridge |
| `modules/quest-quality.js` | 123 | 5 | ya | ya | — |
| `modules/settings.js` | 92 | 4 | ya | ya | — |
| `modules/shop.js` | 620 | 7 | ya | ya | — |
| `modules/treasury-calculator.js` | 58 | 21 | — | — | — |
| `modules/treasury-dashboard.js` | 39 | 19 | ya | ya | AndroidBridge |
| `modules/treasury.js` | 382 | 1 | ya | ya | — |
| `modules/tutorial.js` | 1174 | 14 | ya | ya | AndroidBridge |
| `modules/weekly-boss.js` | 1394 | 91 | ya | ya | — |
| `services/audio.js` | 947 | 9 | ya | ya | AndroidBridge |
| `services/dungeon.js` | 445 | 16 | ya | ya | AndroidBridge, DisciplineNative |
| `services/fingerprint.js` | 233 | 3 | ya | — | AndroidBridge |
| `services/reminders.js` | 378 | 4 | ya | ya | AndroidBridge |
| `storage/history.js` | 57 | 4 | — | — | AndroidBridge |
| `storage/persistence.js` | 240 | 0 | ya | ya | AndroidBridge |
| `ui/dialog-viewer.js` | 49 | 10 | — | — | — |
| `ui/hunter-evolution.js` | 52 | 15 | ya | ya | — |
| `ui/music-and-reports.js` | 211 | 69 | ya | ya | AndroidBridge |
| `ui/navigation.js` | 435 | 3 | — | — | — |
| `ui/personal-system.js` | 78 | 33 | — | — | AndroidBridge |
| `ui/sanctuary-room.js` | 25 | 7 | — | — | — |
| `ui/settings-navigation.js` | 12 | 6 | — | — | — |
| `ui/shared-surfaces.js` | 161 | 7 | ya | ya | — |
| `ui/writing-tools.js` | 27 | 16 | — | — | — |

## Indeks deklarasi fungsi top-level

Fungsi dalam IIFE, arrow function, object method, dan handler runtime tidak termasuk. Jangan menganggap nama fungsi di bawah bebas dipindahkan.

### `app.js`

`getAllQuotesPool`, `recordActivityHistory`, `pickContextualOracleIndex`, `renderOracle`, `nextOracleQuote`, `claimDailyOracle`, `openAddQuoteModal`, `handleAddCustomQuote`, `showPendingDailyReport`, `acknowledgeDailyReport`, `checkRealDayRollover`, `syncCommittedQuestWidgets`, `queueCommittedQuestWidgets`, `progressionHealText`, `v6UiLang`, `v6Text`, `updateStreakThreshold`, `syncArmoryExpirations`, `formatRemainingRelicTime`, `getEquippedRelics`, `getRelicPassiveBonuses`, `statusLocale`, `statusText`, `updateStatusLocaleNodes`, `getDiscountedShopCost`, `ensureRpgExtendedState`, `assignPenaltyQuestOnDeath`, `advancePenaltyQuestProgress`, `getDailyComboBonus`, `getPenaltyQuestBannerHtml`, `renderPenaltyQuestBanner`, `renderDailyComboBadge`, `takeDamage`, `equipmentRow`, `renderEquipmentShop`, `shopSearchText`, `shopSearchMatches`, `openTitlesModal`, `selectActiveTitle`, `cycleActiveTitle`, `openEditNameModal`, `savePlayerName`, `openResetModal`, `confirmResetData`, `spawnFloatingReward`, `playDeathCinematic`, `showSystemModal`, `openHunterHealthGuide`, `closeHunterHealthGuide`, `updateHunterHealthGuideLanguage`, `r337Theme`, `syncAppearanceFontControls`, `commitAppearanceFont`, `firstAlertPermissionPending`, `requestInitialExactAlarm`, `offerAndroidAlertSettings`, `requestFirstNotificationPermission`, `resumeAfterAlertPermissions`, `v6RefreshEntryLabels`, `localizeQuickAccessLabels`

### `content/knowledge-library.js`

`createArchiveContent`

### `core/navigation.js`

`switchTab`, `openModal`, `closeModal`, `escapeHtml`

### `core/rendering.js`

`renderAll`

### `core/startup.js`

`bootSystemRPG`

### `core/state.js`

`inferQuestTimeSlot`, `initDemoHistory`, `formatDateKey`, `parseDateKey`, `historyDateLocale`, `formatReadableDate`, `getCurrentGameDateKey`, `r344TitleName`, `r344TitleReq`, `r344TitleBuff`

### `engines/health.js`

`evaluateDailyTier`, `getAttributePassives`, `syncPlayerMaxHp`, `getHpCondition`

### `engines/progression.js`

`getRequiredXP`, `dailyHunterProgressionFactor`, `dailyStatProgressionFactor`, `deathGoldLoss`, `getTodayDailyXpEarned`, `getAverageStatLevel`, `getPlayerRank`, `getActiveTitleObj`, `legacyStatXP`, `balancedStatXP`, `statCurveVersion`, `getRequiredStatXP`, `statTotal`, `convertLegacyStatTotal`, `currentRankIndex`, `ensureProgressionBalance`, `activateBalancedStats`, `statXpForUndo`, `getQuestStatXpGain`, `getStatTierInfo`

### `engines/rewards.js`

`addRewards`, `revokeRewards`

### `engines/streak.js`

`getStreakMultiplier`, `getStreakThresholdPct`, `getStreakThresholdRatio`, `v97ShiftDate`, `v97FreezeWeek`, `v97FreezePurchaseCount`, `v97FreezeBought`, `v97FreezeRestock`, `v97FreezeLog`, `v97CanUseFreeze`

### `locales/application.js`

`installApplicationLocalization`

### `modules/archive.js`

`updateV6ArchiveHud`, `openV6ArchiveSettings`, `toggleV6ArchiveAudio`, `createKnowledgeArchive`

### `modules/hunter-academy.js`

`buildDefaultFlashcardDeck`, `r355cExpandJapaneseDeck`, `loadFlashcardState`, `saveFlashcardState`, `applyFlashcardLanguage`, `switchDungeonSubMode`, `r348StartFlashSession`, `setFlashcardDeck`, `shuffleFlashcardIds`, `ensureFlashcardScheduling`, `r353DueOrder`, `refreshDueFlashcardQueue`, `getFilteredActiveQueueIds`, `getCurrentActiveFlashcard`, `flipFlashcard`, `rateCurrentFlashcard`, `restartFlashcardSessionQueue`, `handleFlashcardSearchChange`, `handleFlashcardFilterChange`, `renderFlashcardUI`, `toggleFlashcardRomajiField`, `openFlashcardModal`, `saveFlashcardForm`, `confirmResetFlashcards`

### `modules/hunter-status.js`

`openRankRoadmapModal`, `renderStatus`, `setRadarChartMode`, `getLast7DaysStatActivity`, `updateRadarChart`, `renderAnalyticsMetrics`, `renderPlayerPortrait`, `openAvatarModal`, `selectCyberAvatar`, `handleAvatarFileUpload`, `renderHistory`, `handleDateChange`, `selectHistoryDate`, `resetToTodayDate`, `toggleShowAllLogs`

### `modules/pdf-reader.js`

`r357ClearNeighbors`, `r357PrepareNeighbors`, `r357ShowNeighbor`, `grimoireDropCanvas`, `grimoireClearWarm`, `grimoirePixelBudget`, `grimoireCanvasPlan`, `grimoireStartRaster`, `grimoireWarmNext`, `grimoireTakeWarm`, `grimoireStopSlide`, `grimoireMotionAllowed`, `grimoireSwapCanvas`, `grimoireTextHint`, `grimoireCancelText`, `grimoireClearSelection`, `grimoireSelectedText`, `grimoireSyncSelection`, `grimoireCopySelection`, `grimoireSaveQuote`, `grimoireBoundScale`, `grimoirePageGeometry`, `grimoireAnchor`, `grimoireRestoreAnchor`, `grimoireEndPreview`, `grimoireRenderText`, `initGrimoireGestures`, `grimoireEngineMessage`, `grimoireDocumentOptions`, `ensureGrimoireEngine`, `ensureGrimoireBookmarks`, `renderGrimoireBookmarks`, `deleteGrimoireBookmark`, `grimoireStatus`, `grimoireSetOpeningStatus`, `grimoireClearOpeningStatus`, `grimoireDB`, `grimoireTransaction`, `grimoireRead`, `grimoireSaveBook`, `grimoireSavePosition`, `grimoireFileKey`, `grimoireBackupMeta`, `grimoireBackupValidate`, `grimoireCaptureBackup`, `grimoireRestoreBackup`, `grimoireCover`, `grimoireUpdateMeta`, `r357SeedBook`, `renderGrimoireRecent`, `grimoireObserveCovers`, `grimoireFillCovers`, `grimoireShowControls`, `grimoireReaderSync`, `grimoireToggleMark`, `removeGrimoireRecent`, `openGrimoireRecent`, `cacheGrimoireFile`, `openGrimoireWorkspace`, `closeGrimoireReader`, `handleGrimoirePdfUpload`, `loadGrimoireFile`, `grimoireCanvasScale`, `renderGrimoirePage`, `grimoireSyncPageControl`, `jumpGrimoirePage`, `changeGrimoirePage`, `zoomGrimoire`, `grimoireFitFor`, `grimoireFit`, `fitGrimoireWidth`

### `modules/quest-board.js`

`setTimeSlotFilter`, `setQuestStatusFilter`, `normalizeQuestSearch`, `localizeQuestSearch`, `handleQuestSearch`, `clearQuestSearch`, `getQuestActiveDays`, `isQuestActiveOnDate`, `syncQuestDaySelection`, `toggleDayChip`, `applyDayPreset`, `readSelectedDays`, `setQuestDayFilter`, `openEditQuestModal`, `saveEditedQuest`, `questOrderVisibleIds`, `reorderQuestsWithoutMixingCompletion`, `questSortClearTimer`, `questSortStart`, `questSortMove`, `questSortReposition`, `questSortAutoScroll`, `questSortFinish`, `questSortAbort`, `questSortGroup`, `orderQuestsForDisplay`, `isDefaultHabitTitle`, `isLocalizedQuestTitle`, `qualityQuestLabel`, `qualityQuestFilters`, `renderQuests`, `equipmentText`, `equipmentSlot`, `restoreDefaultHabits`, `toggleQuestForm`, `setQuestFilter`, `toggleQuestCountInputs`, `adjustQuestCount`, `promptSetQuestCount`, `handleAddQuest`, `questMutation`, `questCanChange`, `questCanUndo`, `toggleQuest`, `applyQuestToggle`, `deleteQuest`

### `modules/settings.js`

`syncThemeChips`, `v94ApplyTheme`, `v94SetAppearance`, `setAppTheme`, `v94SetMode`, `openFontSettingsModal`, `closeFontSettingsModal`, `applySavedFontSettings`, `setAppFontScale`, `setAppFontFamily`, `v94Localize`, `v941Saved`, `v941SyncPreview`, `v941Message`, `v941ResetPreview`, `v941Choose`, `v941ChooseMode`, `v941Commit`, `v941Localize`

### `modules/shop.js`

`renderArmory`, `equipmentCommit`, `buyArmoryRelic`, `toggleEquipRelic`, `toggleShopForm`, `handleShopSearch`, `clearShopSearch`, `v97Duration`, `v97RefreshFreezeClock`, `isFixedSurvivalItem`, `enforceFixedSurvivalItems`, `openEditShopModal`, `saveEditedShopItem`, `v6ShopDescription`, `renderShop`, `handleAddShopItem`, `recordRedeemHistory`, `renderRedeemHistory`, `deleteRedeemRecord`, `clearRedeemHistory`, `scrollToRedeemHistory`, `buyShopItem`, `deleteShopItem`, `openMysteryGacha`

### `modules/treasury.js`

`toggleTreasuryCategoryFilter`, `tTreasury`, `ensureTreasuryState`, `treasuryUi`, `getTreasuryCurrency`, `setTreasuryCurrency`, `formatTreasuryAmountTyping`, `parseTreasuryAmountInput`, `handleTreasuryAmountInput`, `bindTreasurySeparatorKeys`, `formatRupiah`, `updateTreasuryCategoryOptions`, `calcInput`, `calcBackspace`, `calcClear`, `calcEquals`, `applyCalcToNominal`, `handleAddTreasuryTx`, `setTreasuryPeriodMode`, `getOffsetGameDateKey`, `setQuickTxDate`, `updateQuickTxDateButtons`, `initTreasuryDefaults`, `renderTreasury`, `renderTreasuryAutoInsights`

### `modules/tutorial.js`

`installTutorial`

### `services/audio.js`

`updateAudioIcon`, `toggleAudio`, `v91LofiLimit`, `v91LofiReset`, `v94FadeEnabled`, `v94SetFade`, `v91SetMusicTimer`, `v94ApplyCustom`, `getCurrentLofiTrackLabel`, `syncCompactLofiUi`, `selectRpgLofiTrack`, `cycleRpgLofiTrack`, `formatLofiTime`, `updateLofiVolume`, `startLofiVinylTexture`, `stopLofiVinylTexture`, `playLofiChordAndBeat`, `startLofiCountdown`, `stopAnimeLofi1Hour`, `syncLofiPlayToggle`, `toggleAnimeLofi1Hour`, `loadLocalLofiMp3`

### `services/dungeon.js`

`populateDungeonLinkedQuests`, `setDungeonAmbient`, `updateAmbientButtonsUI`, `selectDungeonDuration`, `applyCustomDungeonDuration`, `updateDungeonTimerUI`, `startDungeon`, `dungeonNotice`, `nativeDungeonStart`, `nativeDungeonStop`, `finalizeDungeonPresentation`, `dungeonCanPresent`, `dungeonTick`, `activateDungeonSession`, `beginDungeonSession`, `settleDungeonLinkedQuest`, `restoreDungeonSession`, `completeDungeon`, `getDungeonWarningDict`, `abortDungeon`, `executeDungeonAbort`, `resetDungeonUI`

### `services/fingerprint.js`

`fpCanPlay`, `fpRamp`, `startAutoSplashFantasyBGM`, `stopAutoSplashFantasyBGM`, `awakeningHaptic`, `setFingerprintFeedback`, `stopFingerprintScanSound`, `startFingerprintScanSound`, `clearFingerprintHoldTimers`, `playFingerprintUnlockSound`, `unlockSystemSplashScreen`, `startFingerprintHold`, `cancelFingerprintHold`, `initSplashBgmAutoplay`

### `services/reminders.js`

`ensureReminderState`, `getReminderLang`, `getReminderDict`, `renderReminderUI`, `saveReminders`, `togglePushReminder`, `getPendingDailySummary`, `fireOsNotification`, `sendTestSystemNotification`, `syncSystemReminders`, `cancelNativeSystemReminders`, `v91StreakDays`, `syncHomeScreenWidget`, `reminderSlotPrompt`, `v84ClearReminder`, `checkScheduledReminderTick`, `syncAndroidHomeWidget`

### `storage/persistence.js`

`loadState`, `captureActiveDaySnapshot`, `saveState`, `runSilentAutoRestore`

## Nama function declaration lintas file yang berulang

Tidak ditemukan nama function declaration top-level yang sama lintas file pada subset yang diparse.

## Aturan dependency

- `index.html` menentukan urutan load; jangan memindahkan deklarasi tanpa menguji classic script dan bundler.
- `app.js` adalah penghubung legacy, bukan lokasi default untuk fitur baru. Cari pemilik fitur di `docs/STRUCTURE.md` dan indeks di atas.
- `gameState`, `saveState`, ID DOM, storage key dan native bridge adalah kontrak lintas modul. Jangan rename atau menambah wrapper tanpa audit.
- CSS cascade dan prioritas saat ini tidak diubah. Vendor, content, asset dan native code tidak diformat dalam pilot.
- Tahap berikutnya: audit scope/call sites untuk modul target, buat contract test, lalu ekstraksi kecil dengan compatibility adapter jika diperlukan.
