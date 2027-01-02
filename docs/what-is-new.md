# What's New

## Edge

### Inputs

- **TCP server input** — `-x tcp server port` listens for senders that connect and push their data: NMEA, or with `FORMAT` NMEA 2000 frame lines, BaseStation or RAW1090. Lines from several senders never mix. In JSON it is the `tcpserver` input. Without the word `-x` stays UDP.

### Decoding

- **Bit repair on engine v2** — a message that fails its checksum is repaired by flipping its least certain bits. Engine v2 High (`-m 12`, engine type `v2_high`) is the default: up to two of 8 bits, for the most messages. Engine v2 Base (`-m 11`, `v2_base`) repairs one of 5 bits and only when two sampling phases agree, for about one corrupt message in 100,000. The control panel lists both engines; its High sensitivity switch is gone.

### API

- **Follow a track** — `/api/v1/vessels/{mmsi}/track` takes a `cursor` and gives `meta.poll`, so a program can ask for only the points that came after. A track has one point a second at most, and `step` keeps the point at which a ship stopped. The community API has this request too: the last hour of a vessel, 100 points a call.
- **Loaded and blue cones** — `/api/v1/vessels/{mmsi}` tells whether an inland vessel says it is `loaded`, and how many `blue_cones` it carries for dangerous goods. The backup of the vessels has a new version: older versions of AIS-catcher cannot read it.

### NMEA 2000

- **No NMEA2000 library needed** — NMEA 2000 over SocketCAN (`-i`, `-I`, Linux) is built in, and the TCP input reads NMEA 2000 frame lines from a gateway with protocol `n2k`, on any platform. An interface that cannot be opened is retried instead of ending AIS-catcher.

### Installation

- **Small and static builds** — `-DMINIMAL=ON` builds without the web viewer, API, databases and TLS, at about half the size; with `-DSTATIC=ON` on Alpine it gives one static binary without dependencies.
- **Checked downloads** — every package on the release has its SHA-256 beside it, and the install script refuses a download that does not match.

### Security

- **A configuration key is written once** — a file that names a key twice is refused, with the key and its line. A command line may still repeat a setting.
- **Control lines are opt-in** — station and key lines on a text input are taken only where the input says `control on`; a feed can no longer change the station list.
- **The system in brief** — the map's statistics name the operating system and hardware by family and the processor by its architecture, the same for every viewer, and an assistant's tool calls count against a limited server's hour as API requests do.
- **No silent plain text** — an output over `mqtts`, `wssmqtt` or `tls` is refused at start in a build without OpenSSL.
- **Positions must be real** — a position that is not a number or outside the globe is dropped, from GPS, gpsd and Basestation input alike.

## Version 0.71

### Decoding

- **A new decoding engine, v2, is the default** — it runs when no model is chosen, after being tested on the edge builds since July. In our tests it decodes between 4% and 10% more messages than the previous default, mostly from weak signals, and uses about 30% less CPU. `-m 2`, or engine type `v1_base`, selects the previous engine. On v2 the settings `AFC_WIDE` and `PS_EMA` are accepted and have no effect, and `sensitivity_high` no longer selects another engine.
- **Less CPU at 1536K on 64-bit ARM** — downsampling 8-bit input at 1536K, as an RTL-SDR delivers it, is faster on 64-bit ARM machines.

### API, assistants and events

- **Read API** — `/api/v1` answers which vessels are around, where a vessel went, who called at a place and what happened lately; `/api/v1/openapi.json` describes it. A server offers it with `api`, open or guarded by keys. See [API](api/overview.md).
- **MCP** — an assistant such as Claude can ask the station the same questions, through `mcp` on a server.
- **Webhooks** — each event is posted to an address as it happens: `-W https://...`, or **Services → Webhooks** in the control panel. See [Webhooks](api/webhooks.md).
- **Home Assistant** — AIS-catcher keeps its state on an MQTT broker and Home Assistant finds the sensors by itself: `-W mqtt://...`, or **Services → Home Assistant**. See [Home Assistant and MQTT state](api/home-assistant.md).
- **Event history** — the ticker has a history button that opens past events in the side table.

### HTTPS

- **Optional HTTPS** — a server with `tls` (`cert`, `key`), or `-N ... TLS_CERT file TLS_KEY file`, serves over HTTPS. The control panel takes its own from Settings → System → Access, `control.tls` or `-E ... TLS_CERT file TLS_KEY file`.

### Track replay

- **Play back vessel movements** — the web viewer gained a replay bar: replay received traffic on the map, scrub the timeline, and vary playback speed from 10× up to 3600×. On by default.
- **Two settings control the history** — `track_time` sets how many seconds of tracks and replay the server serves (default 3600, 0 for no limit), and `track_memory` sets the memory budget in KB that stores them: full detail for roughly the last hour, thinned history beyond it. Both are also in the control panel's Viewer settings.
- **Vessel shapes during replay** — vessels that report their dimensions are drawn as hulls turned to their heading, and keep their marker when too small to make out. Track points now also store course, heading and speed.

### Built-in control panel

- **Configure AIS-catcher from the browser** — a new managed mode (`AIS-catcher -E [config file] [address:port]`) starts a built-in control panel, by default on `http://localhost:8118`{ .address }. A setup wizard walks you through input device and output configuration on first use, and the **Input** and **Output** tabs let you fine-tune everything afterwards — no config file editing needed. See [Managed Mode](managed/dashboard.md).
- **Remote administration with password protection** — bind to `0.0.0.0` to manage the station from another machine; the panel then requires setting a password on first access.
- **Managed web viewer** — in managed mode the web viewer is started automatically on the port above the control panel (8119 by default).
- **Easy install** — the install script's new `-M`/`--managed` option sets up the systemd service in managed mode, and the Windows zip includes `start-GUI.bat` to launch AIS-catcher with the control panel.
- See the [Quick Start](getting-started/overview.md): from a receiver in its box to ships on your own map, in five steps.

### Database output

- **Reworked `-D` output with three backends** — one shared 5-table schema written to **PostgreSQL**, **SQLite** (`-D sqlite:file.db`) or **CSV files** (`-D csv:directory`), so a database no longer requires a server. Defaults are bounded — latest state per vessel plus hourly reception statistics — and full position/static history is opt-in. See [Database output](configuration/output/PSQL.md).
- **Configurable from the control panel** — a new **Database** output channel with a backend selector, and in the config file a single `db` array with a `type` field.

### Installation

- **Fedora support** — the install script now detects `dnf` alongside `apt`, so the same one-line command works on Fedora as well as on Debian, Ubuntu and Raspberry Pi OS. Pre-built RPMs are provided for Fedora 43 and 44 (`x86_64` and `aarch64`); other releases build from source.
- **A safer install script** — an interrupted installation puts the service back as it was, a package configuration prompt no longer stops it, and the summary says when sharing is on.
- **Docker image on Debian trixie** — the published image moved from Debian bookworm to trixie (Debian 13), matching the base image the feeder containers that build on top of it already use.

### Web viewer

- **Refreshed interface** — tighter tables, a modern search bar, a redesigned column toolbar on the Ships tab, and smaller map count/measure icons for a cleaner map.
- **Redesigned ship card** — now split into collapsible sections, with charts of recent speed and reported draught, a scale drawing of the hull marking where the AIS antenna sits, and a timeline of changes to draught, status, name, callsign, destination and ETA (also on `api/changes.json`).
- **Tracks coloured by speed** — under **Settings → Line Colors**, colour tracks by speed instead of ship type, with six palettes and an adjustable scale maximum.
- **Vessel filter** — narrow the map, the ships table and replay to the vessels you care about: by sender (class A/B, AtoN, base station, SART, aircraft), reported type, speed, distance, navigation status, age of the last message, validation state and whether a repeater passed the message on. Groups can be switched straight from the counters card, which greys out what it is holding back and keeps showing how many vessels that is; everything else lives under **Settings → Filter**, reachable from the funnel on the map and next to **Columns** on the Ships tab.
- **Position validation by speed** — a position is validated when the ship can have reached it from its previous one at no more than 60 knots (aircraft 600), instead of lying within a fixed box around it; a ship that reported itself stopped is also not expected more than 200 m away within a quarter of an hour. A jump is flagged, and the ship is validated again once a second position agrees with it. This is what the validation state in the vessel filter shows.
- **Tracks from validated positions only** — a jump, a position from a corrupted message or an old one delivered late no longer draws a spike in a vessel's track.
- **Vessel type filter covers every class** — Class B / pleasure craft got their own entry and "Other / not reported" catches everything without one (aircraft, base stations, AtoN, SART), so selecting Cargo alone hides everything else.
- **New map backgrounds** — the CARTO backgrounds (Positron, Dark Matter, Voyager) now require an API key from CARTO and show an "API key required" watermark without one, so they are replaced by [OpenFreeMap](https://openfreemap.org) vector maps: **Positron**, **Bright**, **Liberty** and **Dark**, with label-free versions of Positron and Dark. These need no key and no account, and are sharper at every zoom level. Anyone who prefers CARTO can get a free key at [carto.com/basemaps/apikey](https://carto.com/basemaps/apikey) and paste it into the `carto_basemaps` plugin, which brings all six back.
- **AIS-catcher Light and Dark** — map backgrounds of our own on the OpenFreeMap data: borders blended into the land, only countries and large cities in a wide view, towns as you zoom in, and the names of seas, lakes and rivers. Dark is in neutral greys with the sea lighter than the land.
- **Chart overlays** — nautical chart overlays for Spain, Norway, Finland, Canada and the German and Dutch inland waterways.
- **Stations on the ship card** — the ship card lists every station that heard the ship, with how long ago.

### Places

- **A place catalogue** — ports, terminals, berths, anchorages, waters, traffic sectors and your own guard zones are now places: GeoJSON files in a directory you point the viewer at with `-N 8100 PLACES /path/to/places`. In managed mode the new **Places** tab switches it on and is the editor: draw and reshape outlines, set the type and the port a place belongs to, search, and paste GeoJSON to import. See [Places](configuration/output/places.md) for the file format and the rules.
- **Visits** — a ship's stay in a place is tracked as a visit, with its entry and exit times. The ship card says where a ship is now, the berth before the terminal before the port, and lists its recent visits. In a port, a stay counts as a call once the ship has been stopped for a minute, so traffic steaming through is not mistaken for a call.
- **Ships of a place** — clicking a place marker lists the ships **Inside**, recently **Arrived** and **Left**, past **Visits**, those **Nearby**, and for a port the ships **Expected**, from the destinations they report.
- **Guard zones in the ticker** — draw a guard zone around anything you want to watch. A ship entering or leaving it is announced in the event ticker as a notice, marked with ⚠. Crossings of a port, a sector or a water are announced as routine events.
- **No phantom visitors** — only a position the ship can have reached from its previous one is used, and a crossing counts once the next position confirms it. A corrupted message with a wrong MMSI never puts a ship in your port.
- **Large place catalogues** — a place's outline is read from its file when the map asks for it instead of kept in memory, so thousands of places load in less than half the time and take far less memory.
- **Sortable vessel lists** — a place's window sorts on its column headings, and a scrollbar turns the pages of its vessel lists.
- **Coming from an earlier edge build?** — place files written before this release use an older layout and are skipped at startup. **Import place** in the Places tab reads them one at a time and saves them in the current layout; `python3 scripts/migrate-places.py <directory> --write` converts a whole directory.

### Stations

- **Each server decides whether it shows where the stations are** — `share_loc` is now a server's setting, **Station locations** in the control panel. Off, the server gives no station positions and no distances, bearings or range, because a distance tells where a station is; the ships and the station names still show. A station's position can also be **None**.
- **A station's marker says how it is doing** — green while it receives, grey when it has heard nothing for 15 minutes (the same rule as the `station_quiet` event and the health check), and grey with a red edge when every receiver naming it has lost its device; on the station's own map a slow red ring pulses around it then. The station's hover and card say "Quiet since 14:05" or "Receiver down". The orange marker five minutes after the page opened is gone: the state is decided by the station's host and sent to the map only when it changes.
- **The viewer's GeoJSON copies are gone** — `/api/path.geojson` and `/api/allpath.geojson` are no longer served by the viewer. The `geojson` service answers `/geojson` and `/allpath.geojson` as before, and `/api/v1/vessels/{mmsi}/track?format=geojson` gives one vessel's track.
- **A viewer of some stations is a filter** — a server whose filter names stations with `id` (`-N 8100 filter on id 1001`) shows those stations alone, with a ship table of its own that keeps its own backup `file`; the stations' names and positions come from `stations` in the configuration file. `station_id` on a server is refused. See [Several stations in one viewer](configuration/output/web-viewer.md#several-stations-in-one-viewer).
- **The v0.70 ship lists are a switch, `api_v0`** — `/ships.json`, `/api/ships.json`, `/api/ships_full.json` and `/stat.json` stay on for a `-N` and a `server` section; an entry of `services` serves them only with `"api_v0": true` (in managed mode the **API v0** line under **Serves**); `limited` does not cap them. A configuration the control panel moves from the old viewer or `server` section keeps them on. See [The ship list for scripts](configuration/output/web-viewer.md#the-ship-list-for-scripts-api-v0).
- **Prometheus per input and per output** — `/metrics` adds `ais_input_*` (messages, bytes, up, last message, errors, connections) and `ais_output_*` (messages, bytes, dropped, connections) rows, labelled with the input or output, its type and description. See [Sending data to Prometheus](configuration/output/web-viewer.md#sending-data-to-prometheus-for-use-in-grafana-dashboards).
- **Prometheus signal metrics once per vessel** — `ais_msg_ppm` and `ais_msg_level` give one sample per vessel and channel at each scrape, in place of a line per message.

### HTTP output

- **Credentials in the URL** — `-H https://user:password@host/` sends HTTP Basic and `-H https://<token>@host/` sends a Bearer token, alongside the existing `userpwd` setting. Credentials are kept out of the log and the posted metadata.

### Community sharing

- **Sharing is opt-in** — saying nothing on `-X` no longer enables the community feed; a hint in the log encourages `-X on` when there is something to share. Managed mode is unchanged: the config file created by the control panel enables sharing.

### Input

- **Secure WebSocket input** — `-t wss://host/path` reads NMEA over WebSocket with TLS (port 443 by default), passing the URL's path and query to the server. Credentials in the URL become an `Authorization` header — `user:password@` for Basic, a bare `token@` for Bearer — or use the `username`/`password` settings; `ssl_verify off` accepts self-signed certificates. Reads the [Open Waters](https://openwaters.io/ais/) NMEA stream directly. See [Input over TCP](configuration/input/tcp.md).

### Network

- **A slow server no longer stalls decoding** — the MQTT, TCP and community feed outputs and the rtl_tcp input connect and reconnect off the decoding thread, so a broker that is slow or refuses connections cannot make the receiver lose samples.
- **Windows checks TLS certificates** — the Windows build verifies server certificates against the Windows root store.

### AIS messages

- **Environmental reports (DAC 1, FID 26)** — every sensor report of a message is decoded, not only the first, and a sensor site shows on the map with its water level, weather, air gap, dew point and salinity.
- **Inland water levels and bridge clearance** — the inland water level message (DAC 200, FID 26) is decoded, and bridge clearances and gauge levels show on the map.
- **Time of arrival in nanoseconds** — the JSON outputs carry `toa_ns`, integer nanoseconds since the epoch, next to `toa`.
- **Stricter static data** — an IMO number is kept only when its check digit holds and an ENI only when it is well formed, so a corrupted number no longer sticks to a ship.

### Devices

- **SDRplay RSPduo** — tuner selection (`TUNER A`/`B`) and slave mode, so AIS-catcher can run on one tuner while another application uses the other.
- **SDRplay** — no longer crashes or aborts when the SDRplay API v3 service is not running, with more robust device open and antenna validation.
- **SDRplay RSP1B and RSPdxR2** — now reported by name instead of as `UNKNOWN`.
- **SDRplay on Windows** — pre-built Windows binaries with SDRplay support are no longer published, as the SDRplay API installer can no longer be downloaded from an automated build. [v0.70](installation/windows.md) is the last Windows release that includes them. SDRplay support is unchanged on Linux and macOS, and can still be built from source on Windows.

### NMEA 2000

- **Correct AIS text over N2K** — Aid-to-Navigation names, safety-related text, and vessel name/callsign fields are now encoded correctly when output over NMEA 2000.

## Version 0.70

### Networking & stability

This release focuses on making the network output more robust under load and on unreliable links.

- **Rewritten TCP server**: the built-in TCP server now uses `poll()` and handles up to 128 simultaneous client connections.
- **Bounded output queues**: the HTTP and TCP output queues now have a fixed size and drop the oldest message when a slow consumer cannot keep up, preventing unbounded memory growth.
- **Dropped-message statistic**: a new **Dropped** counter is reported in the output statistics so you can see when messages are being dropped to a slow connection.
- **Recovery of wedged sockets**: outgoing TCP connections now use `TCP_USER_TIMEOUT` and a periodic reset with random jitter, so dead or half-open connections are detected and re-established instead of silently stalling.
- **Quieter logs**: a remote peer closing the connection (`recv()` returning 0) is now treated as a clean disconnect instead of being logged as a spurious `recv() error 0`.

### Web viewer

- The new **Dropped** message count is shown in the output statistics panel.
- Fixed dragging of right/bottom-anchored stat cards, which now move instead of stretching.
- A more open gear icon for the settings button.

### Bug fixes

- **ADS-B**: trailing space padding is now stripped from aircraft callsigns.
- Fixed a **CTRL-C hang** when replaying from standard input.
- Smoother output during file replay (stdout flushing is deferred while replaying).

## Version 0.69

### ITU-R M.1371-6 alignment

The JSON output has been aligned with the 2026 ITU-R M.1371-6 spec.

- **Message type 28** (single-slot AtoN report, M.1371-6 §A7-3.26) is now expanded into structured JSON fields. See the [type 28 reference](references/JSON-decoding.md#type-28).
- **Messages 25 and 26**: the addressed/broadcast envelope is now exposed in JSON; when the payload carries a recognised `(dac, fid)` pair the same ASM fields are emitted as for messages 6 and 8.
- **Spec field renames** in messages 1/2/3, 4/11, 9, 18, 19, 21: bits previously labelled `regional`/`reserved` are now exposed under their M.1371-6 names (`power`, `transmission_control`, `alt_sensor`, `aton_status`, …). See the [JSON reference](references/JSON-decoding.md) for the per-message field list.
- **Type 23**: `ship_type` is renamed to `shiptype` and now includes a `shiptype_text` description, matching the convention used elsewhere.
- New ASM decoder for **DAC 366, FID 10** (IALA AtoN monitor; messages 6/8/26).

### New ASM decoders

A range of widely deployed Application-Specific Messages is now expanded into structured JSON fields:

- **IMO Circ.289 (DAC 1)** — FID 17 (VTS-generated targets), FID 19 (marine traffic signal), FID 20 (berthing data / port operations), FID 22 (area notice, broadcast), FID 23 (area notice, addressed), FID 24 (extended ship static), FID 25 (dangerous cargo / IMDG), FID 28 (route addressed), FID 32 (tidal window).
- **Inland AIS — CCNR VTT 1.2 (DAC 200)** — FID 21 (ETA at lock/bridge/terminal), FID 22 (RTA at lock/bridge/terminal), FID 23 (EMMA safety warning), FID 24 (water level gauges, up to four stations), FID 40 (signal station status).
- **Sweden STM (DAC 265, FID 1)** — Sea Traffic Management route messages, with full waypoint reconstruction from the delta-encoded leg chain.
- **Flag-state text telegrams** — DAC 210 (Cyprus), 248 (Malta), 353 (Liberia) FID 0 now decode as text.

### Inland AIS in the web viewer

- **Inland ENI** (European vessel ID number) is now part of ship static data, shown in the ship card and available as an optional sortable column in the ship table.
- Inland-specific FIDs (10/55) and the **blue sign** indicator are surfaced on the map and ship card.
- **Ship-type details** are now reachable from a click popover with the full ITU description, and ERI / inland ship-type tables are complete and labelled correctly.

### Web viewer

- **Box select on the map** — drag a rectangle to show tracks for every vessel inside the area at once.
- **Reset tracks from now** map action — clear historical track points and start fresh from the current time without dropping the vessels themselves.
- **GPS-derived station position** is marked with a blue border and a tooltip so it is visually distinguishable from configured fixed positions.
- **Type 24B transponder details** (vendor, model, serial) are now surfaced in the ship card's tech details.
- **Text telegrams** (safety / broadcast text messages) are now displayed in the web viewer.

### Community feed

- The community ship overlay has been replaced by a **popup pane connected to [aiscatcher.org/livemap](https://aiscatcher.org/livemap)** with two-way view synchronisation (map pan/zoom is shared) and local-vessel push.
- The community-feed icon now indicates **sharing state at a glance**: red = off, orange = anonymous, green = sharing with UUID.

### HTTP API

- **Per-route CORS allow-origin** flag, enabled by default on the `JSON`, `GeoJSON`, `KML`, and `metrics` endpoints so dashboards and external consumers can fetch directly from a browser. CSP also now allows `http`/`ws` schemes so LAN deployments work without a custom policy.

### Input

- **Lossless mode** for file and TCP inputs. `-ga LOSSLESS on/off` (FileRAW) and `-gt LOSSLESS on/off` (RTLTCP) control whether the input blocks or drops samples on overflow. Defaults preserve current behaviour: file replay is lossless (block), live TCP is lossy (drop). The current setting is shown in `-v` output.
- **Simpler inline settings** for input flags. `-t`, `-r`, `-x`, `-z`, `-i`, `-w`, and `-e` now accept trailing key/value pairs after their positional arguments, so you can write `-t HOST PORT lossless on` instead of having to repeat the device subletter via `-gt`.
- New **`sensitivity_high`** config option for SDR input selects the higher-sensitivity ("challenger") decoder model — useful when you want maximum decode rate and CPU headroom allows it.

### Build and packaging

- New CMake option `-DWEBVIEWER=OFF` produces a headless build without `WebDB`/`WebViewer`/`HTTPServer` (~1.5 MB smaller binary). The `-N` flag and the `server` config key are gated when the webviewer is disabled.
- **[`aiscat`](tools/python.md)** — Python bindings for the AIS-catcher NMEA decoder are now published on PyPI. The package exposes a `Decoder` with `decode()` / `from_file` / `from_stdin` / `from_tcp` / `from_udp` helpers, multiple output formats (`dictionary`, `annotated`, `json`, `json_nmea`, `nmea`, `nmea_tag`, `binary`), and ships pre-built wheels including armv7l and Windows ARM64. Free-threaded (3.13t / 3.14t) wheels are also published, plus an additional decoder speedup. See [Tools → Python](tools/python.md) for details.

## Version 0.68

### Web Viewer

- Fixed vessel track polylines drifting ahead of the ship marker due to an incremental merge bug
- Incremental plane updates now support `?since=` with timeout-based cleanup of stale aircraft
- RainViewer refresh interval increased from 2 minutes to 10 minutes
- RainViewer updates pause while the browser tab is hidden
- Removed the clouds overlay layer
- Fixed sticky hover suppression after map moves

### Data and API Fixes

- Fixed MMSI key corruption in path JSON
- Added support for `@filename` response files

### Service and Packaging

- systemd unit no longer uses a `bash -c` subshell

## Version 0.67

### New Features

#### HydraSDR Support

HydraSDR is now a supported input device. See the [HydraSDR input page](configuration/input/hydrasdr.md) for details.

#### Duplicate Removal

When combining multiple input streams, overlapping reception can result in duplicate messages. To remove duplicates from output channels, use the `unique` option. For example, the following removes duplicates from both console and a UDP stream:

```
AIS-catcher -o 1 unique on -u 127.0.0.1 5012 unique on
```

In JSON, set the `unique` key to `true` (remove duplicates) or `false` (default). Note that this could come at a performance cost that increases with the number of MMSIs so keep an eye on that.

#### Downsampling Options

Two additional options, `position_interval` and `own_interval`, downsample position messages and VDO messages by limiting each MMSI to at most one update per specified interval (in seconds). Both default to `0` or, equivalent, `false` (disabled).

**Example:**
```
AIS-catcher -u 127.0.0.1 5012 position_interval 30
```

Alternatively, these options are available in the Visual Web Control interface:

<img width="909" height="513" alt="image" src="https://github.com/user-attachments/assets/728f4675-ff13-4337-b615-d1ac728e4866" />

Thanks to user Manny for suggesting these options.

> **Note:** These options are intended for users aggregating across multiple receivers to reduce bandwidth, and have not been optimized for large vessel counts.

#### Serial Device Improvements

- `init_seq` now accepts multiple comma-separated commands
- Fixed `init_seq` issues on macOS (and Windows buffer flushing during init)
- Serial devices supporting AIS-catcher format can now relay warning, info, and error messages through the program
- New `flowcontrol` option (`hardware`/`software`/`none`) and `disable_xonoff` switch
- Serial port opened in non-blocking mode to avoid DTR hang on some adapters
- New `dump_file` option to save raw serial bytes for debugging
- DC16H frame format support

#### Zones

Support for tailoring routing of messages from receivers to output channels via zones in JSON configuration and Visual Web Control.

#### Channel Designation (AB/CD)

Channel designation is now configurable via JSON config and is shown in model startup output of the Visual Web Control.

#### Microsecond Timestamps

`rxuxtime` field added to `JSON_FULL` output, providing microsecond-resolution receive timestamps. NMEA 4.0 tag-block timestamps now use microseconds where available.

#### Reboot Watchdog

A systemd `OnFailure` watchdog can automatically reboot the host if AIS-catcher stops repeatedly. Configurable burst/interval parameters with a 5-minute grace period after toggling, controlled via the install script.

### Output and Configuration

- **Receiver index** is now included in output; `-v` applies to all receivers, `-v+` to the last one only
- **`webcontrol_http`** option for the webviewer
- **`ssl_verify`** setting on HTTP outputs to disable TLS certificate verification when needed
- **NMEA 4.0 tag blocks** now include the group ID only for multi-line sentences
- Default `repeat` for message type 27 is now 3
- Aliases: `rssi`/`fo` for `signalpower`/`ppm`; `DESC` for `description`
- Internal settings unified to a key-based API with structured error reporting (`SetKey`); legacy aliases kept for backward compatibility
- Community feed restricted to local SDR hardware only

### Web Viewer

#### Vessel Tracks — Major Overhaul

- **Incremental (delta) loading**: only new path points are fetched on each update
- Tracks capped at 250 points per vessel, consistent between "Show Track" and "Show All Tracks"

#### Multi-Receiver View

A new view in the webviewer lets users see and switch between multiple receivers from a single interface.

#### Realtime and UI Improvements

- Realtime NMEA tab now displays the shipname instead of just MMSI
- Station name passed via `plugins.js` for immediate tab title display
- Community feed gained a binary compact endpoint, sprite-sheet icons, and click-to-livemap
- Dark info panel, darker hover background, fixed truncated SVG flags
- Fixed RainViewer overlay (CORS and API path), MBTiles import, distance charts, "Show all tracks", strict-mode violations, missing planes sprite, ship-shape highlight stuck on hover
- Shrunk `favicon.ico` from 97 KB to 15 KB
- `marked` library now bundled (no CDN runtime dependency)

#### Bug Fixes

- **Signal level charts**: fixed extreme values for UDP/TCP sources
- Static data refreshed correctly when a ship comes back into scope
- HTTP stats fixed under TLS

### Performance

This release contains a substantial performance overhaul of the I/O hot path. Highlights:

- **NMEA parser**: zero-alloc split, SWAR scanning, bulk 6-bit decode, line-aware start detection — ~64% fewer instructions
- **JSON parser**: zero-copy tokenizer, hand-rolled number parsing, flat open-addressing hash table for key lookup, allocation-free steady-state parsing
- **JSON Writer**: replaces legacy `JSONBuilder` and ad-hoc serializers with a `std::string`-backed writer; ~5–10% faster on `-o 0/3/5/7`
- **AIS::Message**: SWAR `getText`/`getUint`, batched 6-bit payload decode (~7–10% faster on `-o 5` / `nmea_refresh`)
- **Lock-free output**: thread-local screen buffers, atomic `ByteCounter`, DB mutex released before downstream `Send` cascade (dual `-N` benchmark: 9.05s → 6.03s)
- POSIX `read()` for stdin, single newline flush per message (replacing per-message `fflush`)

### Stability and Networking

- TCP: try all `addrinfo` entries, connect timeout for blocking mode, guard repeated stop requests
- WebSocket/MQTT: handshake fixes, Windows socket check, max frame drop, `PUBREL` handling, buffer-growth fix
- Logger: fixed circular buffer and mutex issues
- GPS: fixed use-after-free and JSON memory issue, warn-once on bad data, scan limits
- Postgres/N2K: traffic monitoring extended, empty AIS messages handled, filter shadow fixed (settings now apply to the active filter)
- File input, hybrid config, NMEA RMC parsing, NMEA checksum in `-o 6`, timer handling for non-frontend models (NMEA, N2K, ADSB, Export)
- Backup writer wrapped in try/catch with additional diagnostics
- Compiler-warning cleanup across the tree; spellcheck CI added (`typos`)

### Packaging

- Debian packages now store HydraSDR and RTL-SDR libraries as DLLs in `/usr/lib/AIS-catcher` instead of statically linking
- Switched to debhelper — `dh_shlibdeps` auto-resolves correct dependencies per distro/arch
- Fixed several `.deb` packaging issues (`libssl3/t64`, `ETXTBSY`, empty `Depends` field)
- Added CI install test covering the full platform matrix
- New Ubuntu **ARM64** and **ARMhf** packages; **RPM** packages added; Fedora dropped
- Frontend libraries bundled via npm/Vite — no CDN dependencies at runtime. Webassets repo is archived
- Modular CMake dependency management — individual scripts per library
- Install script: parallelized builds, non-root install option, hardened reboot handling, removed Docker support for i386/armel
- Copyright extended to 2026

## Version 0.66

- Improve documentation for configuration via JSON
- Fix chart colors when running web viewer in iframe on Firefox
- Technical details of equipment added to shipcard (press information icon in sender field)
- CS unit for class B is displayed in shipcard of the web viewer if available
- Serial devices can be initialized with an init sequence
- Remodelling of realtime NMEA tab with options to filter on MMSI and share NMEA lines with decoder tab for message parsing
- Option to track NMEA in webviewer for a specific ship or station
- Shortcut to measure distance between two objects or points is now SHIFT-CLICK to select the first point. This should improve behaviour for devices that cannot distinguish between a left and right mouse click.
  
## Version 0.64 - 0.65

Various updates to improve stability, security and minor bug fixes.

## Version 0.63

### Enhanced Features

- **NMEA 4.0 Tag Blocks**: support for NMEA tag blocks (`msgformat nmea_tag` for networking or `-o 7` for screen).

## Version 0.63

### Enhanced Features
- **Data throughput**: significant reduction in data throughput to community hub
- **Online NMEA decoder**: Built-in NMEA decoder in the local webviewer
- **Kiosk Mode**: Full-screen display mode for dedicated monitoring setups
- **MSGFORMAT Configuration**: Flexible output format definitions for customized data presentation. Introduction of msgformat binary_nmea to save on bandwidth
- **Extended Binary Messages**: Additional binary message types now decoded and displayed
- **Verbose JSON Output** (`-o 6`): Enhanced JSON format with detailed field descriptions (WIP)
- **Debian Trixie Support**: Compatibility with Debian 13 (Trixie)
- **Filesystem-based Map Tiles**:
```bash
  # Serve map tiles from filesystem
  AIS-catcher -N 8100 FSTILES /path/to/tiles
  # Filesystem overlay maps
  AIS-catcher -N 8100 FSOVERLAY /path/to/overlay
```

For complete edge changes, see the [commit history](https://github.com/jvde-github/AIS-catcher/commits/main/).

## Version 0.62

### ADSB Integration
Connect to ADSB feeds to visualize aircraft alongside vessels:
```bash
# Beast format
AIS-catcher -t beast localhost 30003 -N 8100

# BaseStation format
AIS-catcher -t basestation localhost 30002 -N 8100
```

### Binary Message Decoding
The WebViewer now decodes and displays regional binary AIS messages (availability varies by location).

### Offline Mapping
```bash
# MBTiles format support
AIS-catcher -N 8100 MBTILES map.mbtiles
# Or as overlay
AIS-catcher -N 8100 MBOVERLAY map.mbtiles
```

### RTL-SDR V4 Support
Debian packages now include statically-linked RTL-SDR library with V4 dongle support.

## AIS-catcher for Android

- Auto-start decoding when USB device connects
- Built-in webviewer on configurable port

## Version 0.61

### MQTT Integration
```bash
# Publish messages
AIS-catcher -Q mqtt://127.0.0.1:1883
AIS-catcher -Q wsmqtt://127.0.0.1:1883
AIS-catcher -Q mqtt://127.0.0.1:1883 admin MSGFORMAT JSON_FULL TOPIC data/ais
AIS-catcher -Q mqtt://username:password@127.0.0.1:1883 admin CLIENT aiscatcher

# Subscribe to messages
AIS-catcher -t mqtt://username:password@127.0.0.1:1883
```

### Protocol Expansion
- WebSocket text transmission (`ws://`)
- SDR data streaming (`sdr://`)
- Text over TCP (`txt://`)
- GPSD integration (`gpsd://`)
- RTL_TCP support (`rtltcp://`)
- Raw IQ data (`tcp://`)

### Web Viewer Improvements
- Map-first default view
- Enhanced color palette
- Draggable ship information cards
- Context-aware card positioning
- Configurable vessel track display (on hover/selection)

### Configuration
- NMEA2000 settings in JSON configuration
- System daemon auto-restart (10s interval)
