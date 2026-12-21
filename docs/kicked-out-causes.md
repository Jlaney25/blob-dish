# Why a player gets kicked out of a Blob Dish room: 50 possible causes

Ranked from most to least likely for two iPhones. **Fixed** = changed in the latest update. **Logged** = the new connection log will show it if it happens. **Outside our control** = not something the game can fix.

## Most likely (checked against the code)
1. **Fixed.** A hiccup with the free PeerJS matchmaking server made the game tear down working phone-to-phone links. Now those links stay up and only the server link retries.
2. **Fixed.** iPhone reloads the page when Safari runs low on memory or the tab sits in the background. You landed back on the menu, which looks like being kicked. Now the game auto-rejoins the room and starts playing again.
3. **Fixed.** Returning to the app from the background forced a full reconnect, which dropped everyone. Now it only retries the server link.
4. **Fixed.** A phone that stops sending for a few seconds, from a lock screen or app switch, was dropped too fast (3s). Now it's 5s in the game and 10s for the link itself.
5. **Fixed.** Updates piled up on a slow cellular link, causing growing lag and then a timeout. Now the game skips an update when the link is backed up.
6. **Fixed.** The data format was heavy (binary packing at 15 updates a second), which is a lot of CPU on a phone. Now it uses lighter JSON at 10 a second.
7. **Fixed, plus logged.** Errors could freeze the game loop. They're now caught and written to the log.
8. **Logged.** Weak cell signal or switching between Wi-Fi and cellular breaks the direct link. It reconnects automatically.
9. **Logged.** Low Power Mode slows background timers and networking.
10. **Logged.** The screen auto-locked during play. iOS pauses web pages when the screen locks.
11. **Outside our control.** The two networks can't connect directly (strict carrier NAT), so the link goes through PeerJS's free relay servers, which are slow and sometimes full.
12. **Logged.** A notification or call pulls the phone out of Safari.
13. **Logged.** Swiping to another app even for a second pauses the game.
14. **Fixed.** A stale cached copy of the game was loaded. Always use the pinned link I send.
15. **Logged.** The players were on different versions of the game, so one ignored the other's data.
16. **Logged.** Opening the game in two tabs. Each tab counts as a separate player.
17. **Logged.** Safari's "Prevent cross-site tracking" or a content blocker blocks the matchmaking server.
18. **Logged.** A school or workplace Wi-Fi network blocks the WebRTC traffic used for the direct link.
19. **Logged.** A VPN or iCloud Private Relay changes the route mid-game.
20. **Logged.** The PeerJS cloud server was down or rate-limiting.

## Possible but less likely
21. **Fixed.** Two players grabbed the same seat during a reconnect. The new code moves to the next seat.
22. **Fixed.** A room full of stale seats from earlier sessions. Empty seats are skipped and dead ones expire.
23. **Fixed.** A brief host handoff, where a different phone takes over running the bots, made bots or players vanish for a moment.
24. **Fixed.** Junk or partial data from the other phone. It's now validated and ignored.
25. **Fixed.** Memory slowly growing over a long session. It's capped now.
26. **Logged.** Safari's WebRTC "ICE restart" failing after a network change.
27. **Logged.** The phone clock is far off. It affects random-event timing, not the connection.
28. **Logged.** Reloading the page by accident, by pulling down or tapping the address bar.
29. **Logged.** Tapping Leave or Menu by accident.
30. **Outside our control.** githack, the free host, served the page slowly or returned an error.
31. **Logged.** Opening the link from inside another app's browser (Messages, Instagram). These embedded browsers are more limited; open it in Safari instead.
32. **Logged.** Very old iOS without full WebRTC support.
33. **Logged.** Storage being full, so the log and save data can't be written.
34. **Fixed.** Lots of messages arriving at once (bursty) causing a long frame.
35. **Logged.** The phone getting hot and iOS throttling the CPU.
36. **Logged.** Bluetooth or AirPlay switching audio routes. This rarely interrupts pages.
37. **Logged.** Screen Time or parental limits pausing Safari.
38. **Logged.** iOS updating, or Safari restarting in the background.
39. **Fixed.** A reconnect loop happening too fast, which hammered the server. It now waits between tries.
40. **Logged.** The DNS lookup for the matchmaking server failing on a weak network.

## Unlikely
41. Browser extensions in Safari that block scripts.
42. Firewall software on a home router.
43. An IPv6-only cell network with poor IPv4 relay support.
44. The free relay servers being in a far region, adding lag.
45. Other phones on the same Wi-Fi using all the bandwidth.
46. Safari's "Limit IP address tracking" setting.
47. Data saver modes on the carrier.
48. Corrupted saved data. The game ignores bad saved data.
49. Typing a different room code by mistake.
50. A PeerJS library bug. We use version 1.5.4, a stable release, built into the page.

## How to report the next one
In a room, tap **Log** (bottom left, above the minimap). You can also open **Connection log** on the menu or game-over screen. Screenshot it and send it to me. It shows things like "page loaded (RELOADED…)", "game was paused 12s", "Ingrid dropped (no updates for 5s)", or any error, and it survives page reloads.
