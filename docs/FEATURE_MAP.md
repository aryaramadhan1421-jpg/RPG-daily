# Feature map and parity matrix

Reference fixture and expected route come from Modern Awakening `b6474b2`. “Runner” refers to `qa/run_qa.py`. Native columns require a real device or emulator to establish runtime parity.

| Feature | Entry and parity contract | Regression evidence |
| --- | --- | --- |
| Awakening, registration, home | Launcher → hold → registration for new profiles → Status; existing profiles retain identity | Runner onboarding, surface coverage |
| Hunter status, ranks, growth, achievements, Oracle | Status and drawer; level/rank, stats, gold, HP, one daily Oracle claim, rank/reward modal | Runner navigation and personal pages, engine characterization |
| Quest Board, presets, streak and Freeze | Quest tab and disclosures; create/check/count/search/filter/undo; keep result, reward and history together | Runner quest, Shop, engine characterization |
| Dungeon / Focus and PDF | Dungeon Gateway → Focus → PDF; resume/abort/finish and Back preserve route contracts | Runner timer/navigation; native notification completion pending |
| Weekly Boss / Shadow Conquest | Gateway/Drawer; boss route, ability, rewards and progression | Runner personal routes; full boss outcomes require a separate fixture |
| Academy / vocabulary / kanji | Gateway → Hunter Academy; deck, study and quiz | Runner personal pages and components |
| Shop, Equipment, Appearance, Avatar Evolution | Shop tab and drawer; goods, purchases, equips and cosmetic appearance | Runner Freeze and navigation; device art/animation review pending |
| Treasury | Treasury → Record/Edit/Calculator/Trash; transaction and undo semantics | Runner Treasury |
| Hunter Notes, Journal, Knowledge Library | Drawer; save, filters, dialog Back, reading progress and local media | Runner Notes, Journal, Reader; JSON and media checks where supported |
| Habit History and Analytics | Drawer; heatmap, date selection and analytics subviews | Runner personal pages |
| Sanctuary | Drawer; room, color and furniture | Runner personal pages |
| Settings, Guide and Tutorial | Settings and drawer; language, text size, palettes, scroll and focus | Runner Settings, surfaces, screenshot comparison |
| Backup and restore | Settings → Backup & data; compatible JSON, slots, external folders, photos/PDF | Foundation browser round-trip; native SAF pending |
| Audio, reminder, widget, shortcut | Lo-Fi/Settings and Android OS integrations | Runner click feedback; hardware, background audio and OS paths pending |
