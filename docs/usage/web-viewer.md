# Web Viewer

![The web viewer: the map with vessels and their names, the card of one vessel at the left and the map's buttons at the right](../assets/web-viewer.webp)

AIS-catcher has a web viewer built in: a live map of the vessels it receives, a ship table and a dashboard on the station's reception. A live demo runs at [East Boston, US](https://kx1t.com/ais/). The viewer gratefully uses [OpenLayers](https://openlayers.org/), [Material Design Icons](https://m3.material.io/styles/icons/overview), [marked](https://github.com/markedjs/marked) and [flag-icons](https://github.com/lipis/flag-icons).

In managed mode the viewer is the map of the [dashboard](../managed/dashboard.md). In manual mode `-N` starts it:
```bash
AIS-catcher -N 8100
```
and it opens at `raspberrypi:8100`{ .address } in a browser, with the name of your machine. Its settings, from the station's name and position to plugins and HTTPS, are on the [Web Server](../configuration/output/web-viewer.md) page.

## Getting around

The bar at the top switches between the tabs. The menu button at its left lists them by name:

| Tab | What it shows |
|---|---|
| **Map** | The live map |
| **Dashboard** | The station's health, graphs and statistics |
| **Search** | Finds a vessel, a station or a place |
| **Ships** | The vessels as a table, to search, sort and filter |
| **NMEA** | The messages as they come in, with `realtime on` |
| **Log** | The program's log, with `log on` |
| **Decoder** | Decodes an NMEA sentence you paste, with `decoder on` |
| **About** | Your own page, with `about` |

The last four are settings of the [web server](../configuration/output/web-viewer.md#summary-settings).

At the right of the bar are the state of the reception and of the GPS, and the gear with the settings: the theme, units, the time zone, the look of the map, filters and the layout of the dashboard and the table.

Times are shown in the time zone of your browser. **Time zone** on the General tab of the settings switches them to UTC: the times on the map, in the cards and on the graphs of the dashboard. A time that a ship sends, such as its ETA, stays in UTC and says so.

On the map, the buttons at the right count the vessels in view, filter them, open the ship table beside the map, measure a distance and replay the tracks. Below them are the choice of background map and the zoom. A right click on the map or on a vessel, or a long press on a touch screen, opens a menu with the rest: tracks, the course predictor, labels, the station's range, kiosk mode, full screen and more. The bar at the bottom reports what happens, such as a vessel that changes its destination.

## The map

Zoomed in, a vessel that reports its dimensions is drawn to scale as its hull, pointing along its heading. One without a heading, as is common for class B, points along its course while it moves. A vessel with neither keeps its symbol.

![Vessels zoomed in: hulls drawn to scale along the quay, each with its symbol and its name](../assets/web-viewer-hulls.webp)

### Ship card

A click on a vessel opens its **ship card**. Its tabs are Summary, Vessel (identity and dimensions), Voyage (destination, status and position), AIS (how the station receives it) and History (speed and draught over time). The buttons below show the vessel's track, what is nearest to it and, with `realtime on`, its NMEA messages. In the header, the menu behind the dots looks the vessel up on other sites. The bar at the card's lower edge folds it away and opens it again.

### Ship card fields

![The ship card on its Summary, Vessel and AIS tabs](../assets/web-viewer-card.webp)

Most fields come straight from the vessel's AIS messages. The less obvious ones:

| Field | Tab | Meaning |
|---|---|---|
| **Sender** | Vessel | Type of transmitter (class A or B vessel, base station, aid to navigation, SAR aircraft and so on), from the MMSI and the message types. |
| **Blue sign** | Vessel | Blue sign status of an inland (river) vessel. |
| **Destination** / **ETA** | Voyage | Voyage data as the crew entered it; the ETA is in UTC, whatever the time zone in the settings. |
| **Last signal** / **Messages** | AIS | Time since the vessel's last message and how many the station received. |
| **RSSI** | AIS | Signal level (dB) of the vessel's last message at your receiver. |
| **Drift** | AIS | Frequency offset (ppm) of the last message, useful to calibrate an RTL-SDR dongle. |
| **Repeated** | AIS | Whether the last message came through a repeater. |
| **Channels** / **Msg type** | AIS | The AIS channels the vessel was heard on and the message types received. |
| **Receiver** / **Sources** | AIS | The receiver that delivered the last message, and all that contributed: relevant with several receivers or network inputs. |
| **In Range** | AIS | The number of stations the vessel's *own* transponder says it receives (from the SOTDMA communication state, ITU-R M.1371). It tells about the radio traffic around the ship, not how well your station receives it. Only some messages carry it, so it can be empty. |
| **Bearing** / **Distance** | AIS | Where the vessel is, seen from your station. |

### Map symbols

![The map's symbols: an arrow for a vessel under way, a circle for a stopped one, a diamond with an open centre for a base station and for a SART or EPIRB, a diamond with a cross for an aid to navigation, with broken sides for a virtual one, and an aircraft and a helicopter](../assets/map-symbols.webp)

A vessel is an arrow along its course while it moves and a circle when it is stopped. Its colour is its type: <span style="color:#1fbf5c">&#9679;</span> cargo, <span style="color:#d93a2b">&#9679;</span> tanker, <span style="color:#2c4fd0">&#9679;</span> passenger, <span style="color:#f2c81a">&#9679;</span> high speed, <span style="color:#6b3d10">&#9679;</span> special craft such as tugs and pilots, <span style="color:#ff86b4">&#9679;</span> fishing, <span style="color:#c04ef0">&#9679;</span> class B and <span style="color:#22bdf0">&#9679;</span> anything else. Vessels over 100 metres are drawn larger.

An aid to navigation (AtoN) is a yellow diamond with a cross, as on a nautical chart. Zoom in and a buoy or a beacon shows the topmark of its type above the diamond:

![The topmarks above the diamond: two cones for the cardinal marks north, east, south and west, a square for port, one cone for starboard, two balls for an isolated danger, one ball for safe water and a cross for a special mark](../assets/map-symbols-aton.webp)

A preferred channel mark shows the topmark of its side. Other aids, such as lights and racons, keep the plain diamond. A virtual aid, one that exists only as an AIS broadcast, has a diamond with broken sides. Click an aid to read its type on its card.

## Validation

The header of a ship card has a coloured bar at its left edge: the verdict on the vessel's position.

<p align="center">
  <img src="../../assets/web-viewer-validation.webp" alt="The header of a ship card with a green bar at its left edge" width="45%"/>
</p>

| Bar | Meaning |
|---|---|
| Green | The position fits the one before it |
| Grey | Not checked: there is no earlier position, or it is more than half an hour old |
| Red | The position cannot be right: the vessel would have sailed faster than 60 knots to get there, or it had stopped and now lies more than 200 metres off |

AIS-catcher looks at an enormous stream of bits per day on both AIS channels. A 16-bit CRC and other bit patterns guard a message, but purely statistically a correct-looking nonsense message gets through now and then, and a ship can also send a wrong position or share its MMSI with another. Such a position is usually far from where the vessel was. Only a validated position counts for the station's range and is added to the vessel's track.

## Dashboard

The Dashboard tab of the viewer shows how the station does: the message rate, the vessels and the range of the last hour, checks on the receiver, and graphs of the messages, vessels, signal level, frequency shift and distance over time, a week by the hour and the coverage by direction.

![The dashboard: message rate, receivers, vessels and maximum range, the checks on the reception, a week by the hour and the coverage by direction](../assets/web-viewer-dashboard.webp)

This tab only shows. The dashboard of managed mode, where the station is set up, is on [Getting Around](../managed/dashboard.md).

A restart empties the graphs unless the server [keeps them in a file](../configuration/output/web-viewer.md#keeping-the-graphs).

## URL parameters

A link can open the viewer in a set state: add parameters to its address.

```
http://192.168.1.143:8100/?lat=52&lon=3.9&zoom=10
```

| Parameter | What it sets | Example |
|---|---|---|
| `lat`, `lon`, `zoom` | The centre of the map and its zoom level | `lat=52&lon=3.9&zoom=10` |
| `mmsi` | The vessel to open: its card shows and the map moves to it, at `zoom` when given | `mmsi=244123456&zoom=14` |
| `tab` | The tab to open: `map`, `plots` (the dashboard), `ships`, `realtime` (NMEA), `log`, `decoder` or `about`. A tab the station has not switched on opens the map instead | `tab=ships` |
| `theme` | `light`, `dark` or `system` | `theme=dark` |
| `time_zone` | The time zone of the times shown: `local` for the browser's or `utc` | `time_zone=utc` |
| `map_day`, `map_night` | The background map for the light and the dark theme, by its name in the layer menu | `map_day=Satellite` |
| `map_overlay` | An overlay to switch on, by its name in the layer menu; give it once per overlay | `map_overlay=OpenSeaMap` |
| `show_range` | The station's range on the map, `true` or `false` | `show_range=true` |
| `show_labels` | Vessel labels: `dynamic`, `always` or `never` | `show_labels=never` |
| `kiosk` | Kiosk mode, `true` or `false` | `kiosk=true` |

A parameter works like choosing the option in the menu: the browser keeps it, so it stays in force after the link was used, and whatever the link does not name stays as it was in that browser. A space in a name is written as `%20`.
