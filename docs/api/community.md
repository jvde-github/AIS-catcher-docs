# Community API

The community API tells you which vessels the stations of the [community map](https://www.aiscatcher.org) hear: in an area, by MMSI, or one vessel in full, its track of the last hour, and the weather and water reports they receive. It is hosted at `https://api.aiscatcher.org/v1` for stations that feed the map. It answers in the format of the [API of your own station](overview.md), so a program written for one reads the other.

| | Your station | Community |
|---|---|---|
| Address | `http://<your station>/api/v1` | `https://api.aiscatcher.org/v1` |
| Answers | What your receiver hears: vessels, tracks, visits, places, events, statistics | The vessels every feeding station hears, their tracks of the last hour, and the weather and water reports |
| Key | Made in your station's dashboard | One per feeding station, requested on aiscatcher.org |
| Described in | [The API](overview.md) and its [reference](reference.md) | This page and its [reference](community-reference.html) |

A key of your own station does not work on the community API, nor a community key on a station.

This page explains how to use it. Every parameter and every field, with the answers by status and an example of each, is in the **[Community API reference](community-reference.html)**.

## Get a key

1. **Feed the community map** for at least two weeks: [Share with the Community Map](../managed/community-map.md).
2. **Request the key**: on aiscatcher.org open [Edit your station](https://www.aiscatcher.org/editstation), enter the sharing key (UUID) of your station, open the **API** tab and select **Request key**.
3. **Wait for the review**: requests are reviewed weekly and approved for a steady feed of AIS that the station received itself.

An approved key is shown on the API tab, where you can refresh or delete it. A station has one key. Send it with every request:

```
Authorization: Bearer <key>
```

## Limits

| Limit | Value | What happens |
|---|---|---|
| Calls | 30 an hour, per key | `X-RateLimit-Limit` and `X-RateLimit-Remaining` come with every answer. With none left the answer is `429` with `Retry-After`, in seconds |
| Rows | 100 a call | `limit` takes up to 300; every 100 rows **asked for** count as one call, however many come back. A page larger than the hour has left is cut to what is left |
| Track | 100 points a call | Of one vessel, the last hour. A `limit` above 100 is answered `400` |
| Area | 4 degrees a side | A larger `bbox` is answered `400`. A list by `mmsi` needs no box |
| MMSIs | 100 in a list | A longer `mmsi` list is answered `400` |

- **`limit=300` is three calls**, also when the answer holds five vessels. Leave `limit` out unless you expect more than 100 rows.
- **A refused request counts**: an answer `400`, `403` or `404` is one call.
- **Free**: the index `/v1` and `/v1/openapi.json` need the key but do not count.

## Vessels in an area

`GET /v1/vessels?bbox=west,south,east,north` lists the vessels inside the box, newest first. The box is in degrees, at most 4 a side.

=== "curl"

    ```sh
    # cargo ships and tankers off IJmuiden
    curl -H "Authorization: Bearer $KEY" \
      "https://api.aiscatcher.org/v1/vessels?bbox=4.5,52.44,4.65,52.5&class=cargo,tanker"
    ```

=== "Python"

    ```python
    import os, requests

    r = requests.get("https://api.aiscatcher.org/v1/vessels",
                     params={"bbox": "4.5,52.44,4.65,52.5", "class": "cargo,tanker"},
                     headers={"Authorization": "Bearer " + os.environ["KEY"]})
    r.raise_for_status()
    for v in r.json()["data"]:
        print(v["mmsi"], v.get("name"), v["transponder_type"], v.get("ship_type"), v.get("speed_kn"))
    print(r.headers["X-RateLimit-Remaining"], "calls left this hour")
    ```

=== "JavaScript"

    ```js
    const res = await fetch("https://api.aiscatcher.org/v1/vessels?bbox=4.5,52.44,4.65,52.5&class=cargo,tanker", {
      headers: { Authorization: `Bearer ${process.env.KEY}` }
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const { data, meta } = await res.json();
    for (const v of data) console.log(v.mmsi, v.name, v.transponder_type, v.ship_type, v.speed_kn);
    ```

The answer is a list of short rows and a `meta` block (here with `limit=3`):

```json
{
  "data": [
    { "mmsi": 244150089, "name": "BOADICEA", "class": "cargo", "ship_type": 8010,
      "transponder_type": "class_a", "country": "NL", "lat": 52.469681, "lon": 4.63185,
      "speed_kn": 0.1, "course_deg": 348, "heading_deg": 115,
      "nav_status": "under_way_engine", "length_m": 85, "last_seen": "2026-12-03T11:19:39Z",
      "age_s": 1 },
    { "mmsi": 205769000, "name": "MARIANNE", "class": "tanker", "ship_type": 80,
      "transponder_type": "class_a", "country": "BE", "lat": 52.465267, "lon": 4.551322,
      "speed_kn": 12.5, "course_deg": 267.6, "heading_deg": 269,
      "nav_status": "under_way_engine", "length_m": 97, "destination": "NLAMS>ESLCG",
      "bound_for": "La Coruna (A Coruna)", "last_seen": "2026-12-03T11:19:38Z", "age_s": 2 },
    { "mmsi": 244660440, "name": "SPONTAAN", "class": "cargo", "ship_type": 8010,
      "transponder_type": "class_a", "country": "NL", "lat": 52.469803, "lon": 4.622396,
      "speed_kn": 0, "course_deg": 281.2, "nav_status": "under_way_engine",
      "length_m": 80, "destination": "IJMUIDEN BINNENSPUIK",
      "last_seen": "2026-12-03T11:19:35Z", "age_s": 5 }
  ],
  "meta": {
    "count": 3,
    "complete": false,
    "next": "https://api.aiscatcher.org/v1/vessels?cursor=v_1796296779_1796294980_1796296775_244660440&limit=3&bbox=4.5,52.44,4.65,52.5&class=cargo,tanker",
    "more": 20,
    "note": "Short rows, newest first. 20 more: pass next as cursor, raise limit (one call per 100 rows) or narrow the search. One vessel in full: https://api.aiscatcher.org/v1/vessels/{mmsi}.",
    "poll": "https://api.aiscatcher.org/v1/vessels?cursor=v_1796296778&limit=3&bbox=4.5,52.44,4.65,52.5&class=cargo,tanker",
    "full": true,
    "time": "2026-12-03T11:19:40Z",
    "expire_s": 1800
  }
}
```

- **Short rows**: a list always answers [short rows](#fields-of-a-short-row). A field that is not known is left out, so read `name`, `ship_type`, `lat` and the others as optional. `mmsi`, `class`, `transponder_type`, `last_seen` and `age_s` are always there.
- **Everything with a position**: a box also holds base stations and aids to navigation. Filter with `class` or read `transponder_type` to keep the ships.
- **Filters**: `class`, `nav_status`, `q`, `destination`, `max_age_s` and the speed filters narrow the list; the [reference](community-reference.html) has them all with their values.
- **More rows**: `meta.next` is the request for the next page, `null` on the last; `meta.more` says how many rows remain. Each page costs at least one call: [every 100 rows asked for count as one](#limits).

### Fields of a short row

| Field | Meaning |
|---|---|
| `mmsi` | The vessel's MMSI. Always there |
| `name`, `callsign` | The name and call sign it broadcasts |
| `class`, `ship_type`, `transponder_type` | [What kind of vessel](#what-kind-of-vessel-transponder_type-ship_type-and-class) it is. `class` and `transponder_type` are always there |
| `aid_type` | The type of an aid to navigation, as a number |
| `country` | The flag from the MMSI, ISO 3166 alpha-2 |
| `lat`, `lon` | Its last position, degrees |
| `speed_kn`, `course_deg` | Speed over ground in knots, course over ground in degrees |
| `heading_deg` | True heading, degrees |
| `nav_status` | Its navigational status, such as `under_way_engine`, `at_anchor` or `moored` |
| `length_m`, `beam_m` | Length and beam, metres |
| `destination` | The destination it broadcasts |
| `bound_for` | The name of the port its destination names, when one is recognised |
| `last_seen`, `age_s` | When it was last heard, in UTC and as seconds ago. Always there |

## Vessels by MMSI

`GET /v1/vessels?mmsi=a,b,c` answers up to 100 vessels by their MMSI in one call, without a box.

```sh
curl -H "Authorization: Bearer $KEY" \
  "https://api.aiscatcher.org/v1/vessels?mmsi=244790086,205769000,244150089"
```

- **However long ago**: a vessel is in the answer as long as the community still knows it, also when it was last heard weeks ago. `last_seen` and `age_s` say when; `max_age_s` leaves out the older ones.
- **Not known**: a vessel the community does not know is left out of the answer; there is no error for it.
- **No position**: a vessel without a position has no `lat` and `lon`.
- **Same rows**: the rows, the filters and `meta` are those of a box.

## One vessel in full

`GET /v1/vessels/{mmsi}` answers every field of one vessel, with the port its destination names, its recent changes of name, destination and status, and its visits to ports. A vessel that is not known is answered `404`.

```sh
curl -H "Authorization: Bearer $KEY" "https://api.aiscatcher.org/v1/vessels/244790086"
```

```json
{
  "mmsi": 244790086,
  "name": "SUPPERCLUB CRUISE",
  "callsign": "PH8807",
  "imo": null,
  "eni": "02310656",
  "destination": "AMSTERDAM",
  "class": "passenger",
  "ship_type": 8443,
  "aid_type": null,
  "transponder_type": "class_a",
  "country": "NL",
  "lat": 52.383926,
  "lon": 4.947001,
  "distance_nm": null,
  "bearing_deg": null,
  "speed_kn": 0,
  "course_deg": 0,
  "heading_deg": null,
  "rate_of_turn_deg_min": null,
  "turning_hard": null,
  "nav_status": "under_way_engine",
  "to_bow_m": 15,
  "to_stern_m": 36,
  "to_port_m": 1,
  "to_starboard_m": 9,
  "draught_m": 2.4,
  "loaded": null,
  "blue_cones": null,
  "eta": null,
  "validated": "yes",
  "repeat": 0,
  "approximate": false,
  "virtual_aid": false,
  "channels": ["A", "B"],
  "transponder": {
    "unit": null,
    "raim": true,
    "dte_ready": true,
    "assigned": null,
    "display": null,
    "dsc": null,
    "whole_band": null,
    "message_22": null,
    "off_position": null,
    "special_manoeuvre": null
  },
  "vendor_id": null,
  "model": null,
  "serial": null,
  "level_db": null,
  "ppm": null,
  "altitude_m": null,
  "received_stations": 479,
  "messages": 715588,
  "message_types": [1, 3, 5, 8],
  "binary_messages": null,
  "last_seen": "2026-12-03T11:19:27Z",
  "age_s": 13,
  "destination_port": {
    "unlocode": "NLAMS",
    "place": "7880c487-1c9c-4a51-9893-280632a270d4",
    "name": "Amsterdam",
    "country": "NL",
    "lat": 52.354823,
    "lon": 4.908625
  },
  "changes": [],
  "visits": [
    {
      "place": {
        "uuid": "7880c487-1c9c-4a51-9893-280632a270d4",
        "name": "Amsterdam",
        "type": "port",
        "unlocode": "NLAMS",
        "country": "NL"
      },
      "entered": "2026-11-14T21:34:16Z",
      "entered_observed": true,
      "left": null,
      "left_observed": null,
      "inside": true,
      "call": true,
      "stopped_min": 26004
    }
  ]
}
```

In the full record a field that is not known is `null` rather than left out. `eni`, `loaded` and `blue_cones` come from the static report of inland vessels (DAC 200, FID 10); `blue_cones` is `0` to `3`, or `"b_flag"`. Every field is described in the [reference](community-reference.html).

## Where a vessel went

`GET /v1/vessels/{mmsi}/track` answers where one vessel went in the last hour, oldest point first, each with its speed, course and heading. An answer has at most 100 points and is one call.

```sh
# the last hour, a point a minute
curl -H "Authorization: Bearer $KEY" \
  "https://api.aiscatcher.org/v1/vessels/205769000/track?step=60"
```

```json
{
  "data": [
    { "time": "2027-01-02T16:40:02Z", "lat": 52.465267, "lon": 4.551322,
      "until": "2027-01-02T16:52:11Z",
      "speed_kn": 0, "course_deg": null, "heading_deg": 269 },
    { "time": "2027-01-02T16:53:04Z", "lat": 52.465102, "lon": 4.548911,
      "speed_kn": 4.8, "course_deg": 263.5, "heading_deg": 268 }
  ],
  "meta": {
    "count": 2, "complete": false, "next": null, "points": 9, "step_s": 60,
    "poll": "https://api.aiscatcher.org/v1/vessels/205769000/track?cursor=t_1798908784_1798909020&step=60&limit=100"
  }
}
```

- **The hour in 100 points**: a track with more points is thinned evenly to 100, or to the `limit` you give; `limit=1` is the newest point. `step=60` keeps one point a minute instead. `meta.complete` is `false` when points were left out, and `meta.points` says how many there were.
- **Lying still**: a ship that does not move is one point that lasts, from `time` to `until`.
- **Following a vessel**: send `meta.poll` later for what came after, and go on with the `poll` of that answer. It answers every point, 100 on a page: when `meta.next` is not `null`, follow it first. The last point you got comes again, because its `until` may be later by then, so put each point in place of the one you hold with the same `time`. A `poll` is good for an hour: sent later than that, points in between may be gone and the answer is `410`. Start again without `cursor`.
- **How much detail**: a point is kept when the vessel moved, turned or changed speed, one a second at most. The server shares its memory among all vessels, and when that is full the older points of the hour are thinned to one in five minutes.
- **On a map**: `format=geojson` answers the same points as one GeoJSON line, without `meta`. It takes no `cursor`.

This records a vessel for as long as it runs, at 4 calls an hour:

```python
import os, time, requests

H = {"Authorization": "Bearer " + os.environ["KEY"]}
track = {}                                # the points by their time
START = "https://api.aiscatcher.org/v1/vessels/205769000/track?step=60"
url = START
while True:
    r = requests.get(url, headers=H, timeout=30)
    if r.status_code == 429:              # the hour is used up: wait, then ask the same again
        time.sleep(int(r.headers.get("Retry-After", 60)))
        continue
    if r.status_code == 410:              # over an hour since the last answer: start again
        url = START
        continue
    r.raise_for_status()
    page = r.json()
    for p in page["data"]:                # a point that comes again replaces the one held
        track[p["time"]] = p
    if page["meta"]["next"]:              # the rest first
        url = page["meta"]["next"]
        continue
    print(len(track), "points")
    url = page["meta"]["poll"]
    time.sleep(900)
```

## Weather and water reports in an area

`GET /v1/markers?bbox=west,south,east,north` lists the sites inside the box that report weather or water: weather stations, tide gauges, buoys with sensors, bridges that report their air gap. They are not vessels, so `/v1/vessels` does not list them. The box is in degrees, at most 4 a side.

```sh
# the reports around La Rochelle
curl -H "Authorization: Bearer $KEY" \
  "https://api.aiscatcher.org/v1/markers?bbox=-3,44,1,48"
```

```json
{
  "data": [
    { "id": "2b75976152822", "kind": "meteo", "lat": 46.16, "lon": -1.221667,
      "mmsi": 2276000, "messages": 44,
      "first_seen": "2026-12-04T20:04:36Z", "last_seen": "2026-12-04T20:48:39Z", "age_s": 0,
      "report": { "mmsi": 2276000, "dac": 1, "fid": 31, "lon": -1.221667, "lat": 46.16,
                  "wspeed": 8, "wdir": 68, "airtemp": 12.3, "humidity": 68,
                  "pressure": 1018, "waterlevel": 4.01, "cspeed": 0.6, "cdir": 336 } }
  ],
  "meta": { "count": 1, "complete": true, "next": null, "more": 0,
            "time": "2026-12-04T20:48:39Z", "expire_s": 2700 }
}
```

- **One row a site**: `id` names the site and stays the same as long as its name and position do. `name` is there when the site sends one. `messages` counts the reports heard of it that are still kept.
- **The report**: `report` is the newest message of the site as decoded. A value that was not sent is left out, so read every value as optional.
- **Who sent it**: `mmsi` is the sender, a base station, an aid to navigation or a ship. `GET /v1/vessels/{mmsi}` tells more about it.
- **Keeping up to date**: ask again every few minutes. A site is left out `meta.expire_s` seconds after its last report.
- **Only weather and water for now**: `kind` is `meteo` in every row. Other kinds of marker will get a value of their own, so pass `kind=meteo` to keep getting these alone.

The values of a report carry the names of AIS-catcher's JSON output:

| Value | Meaning |
|---|---|
| `wspeed`, `wgust` | Wind speed and gust, knots |
| `wdir`, `wgustdir` | Where the wind and the gust come from, degrees |
| `airtemp`, `dewpoint`, `watertemp` | Temperature of the air, dew point and temperature of the water, degrees Celsius |
| `humidity` | Relative humidity, percent |
| `pressure`, `pressuretend` | Air pressure in hPa, and its tendency: `0` steady, `1` decreasing, `2` increasing |
| `visibility` | Visibility, nautical miles |
| `waterlevel` | Water level, metres |
| `cspeed`, `cdir` | Speed of the surface current in knots, and its direction in degrees |
| `waveheight`, `waveperiod`, `wavedir` | Waves: height in metres, period in seconds, direction in degrees |
| `swellheight`, `swellperiod`, `swelldir` | Swell: height in metres, period in seconds, direction in degrees |
| `salinity` | Salinity, per mille |
| `air_gap` | The clearance under a bridge, metres |
| `water_flow` | Water flow, cubic metres a second |
| `station_name`, `station_id` | What the site calls itself |
| `dac`, `fid` | The designated area code and function id of the message |

## What kind of vessel: `transponder_type`, `ship_type` and `class`

Three fields say what a row is. They are in the short rows and in the full record. The AIS class, A or B, is in `transponder_type`. `class` is not the AIS class: it is the group the map draws the vessel in.

**`transponder_type`** is the kind of AIS transponder, and so the AIS class of a vessel. It is derived from the MMSI number and the types of messages received:

| Value | Meaning |
|---|---|
| `class_a` | A vessel with a class A transponder |
| `class_b` | A vessel with a class B transponder |
| `base_station` | A base station ashore |
| `aton` | An aid to navigation: a buoy, a beacon, a wind farm marker |
| `sar_aircraft` | A search and rescue aircraft |
| `sart_epirb` | A search and rescue transmitter, a man-overboard device or an EPIRB |
| `other` | Not known yet: nothing heard so far says which it is |

**`ship_type`** is the ship and cargo type the vessel broadcasts, as a number. It is left out of a short row, and `null` in the full record, when the vessel has not sent one.

| Number | Meaning |
|---|---|
| 20 to 29 | Wing in ground craft |
| 30 | Fishing |
| 31, 32 | Towing |
| 33 | Dredging or underwater operations |
| 34 | Diving operations |
| 35 | Military operations |
| 36 | Sailing |
| 37 | Pleasure craft |
| 40 to 49 | High-speed craft |
| 50 | Pilot vessel |
| 51 | Search and rescue vessel |
| 52 | Tug |
| 53 | Port tender |
| 54 | Anti-pollution |
| 55 | Law enforcement |
| 58 | Medical transport |
| 60 to 69 | Passenger |
| 70 to 79 | Cargo |
| 80 to 89 | Tanker |
| 90 to 99 | Other |
| Four digits | An inland vessel's ERI type, such as 8010 for a motor freighter and 8020 for a motor tanker |

**`class`** is one word for how the map draws it, worked out from the other two:

- a vessel whose ship type has a group of its own is `cargo`, `tanker`, `passenger`, `high_speed`, `fishing` or `special` (the types 50 to 59), whichever transponder it has;
- a class B vessel with another type, or none, is `class_b`;
- a class A vessel with another type is `other`, and one that has sent no type is `unknown`, as is anything whose `transponder_type` is `other`;
- what is not a vessel is `base_station`, `aton`, `sart_epirb`, `plane` or `helicopter`.

So a class B yacht that reports type 36 reads `"class": "class_b", "ship_type": 36, "transponder_type": "class_b"`, and a class B ferry that reports type 60 reads `"class": "passenger", "ship_type": 60, "transponder_type": "class_b"`.

## Keeping up to date

The first listing is the whole picture. Its `meta.poll` is the request for what changed since: send it later, put each row in place of the one you hold for its MMSI, and go on with the `poll` of that answer.

- **Gone vessels**: a vessel that is no longer heard is not reported. Drop it when it has been silent for `meta.expire_s` seconds, unless you asked for it by `mmsi`. Count from when it was last heard (`age_s`), not from when its row arrived.
- **A new picture**: when `meta.full` is `true` the answer is the whole picture again, so replace what you hold. Only the first page of a listing can say so: the pages that `meta.next` gives say `false`, so clearing on `full` never loses an earlier page.
- **The quota**: a poll every 5 minutes is 12 calls an hour, which leaves 18 for further pages and other requests. Every 2 minutes uses all 30. Each further 100 rows are one call more, so choose a box that fits.
- **Out of calls**: a `429` has no `meta`. Wait the seconds in `Retry-After` and send the same request again.

=== "Python"

    ```python
    import os, time, requests

    H = {"Authorization": "Bearer " + os.environ["KEY"]}
    ships, heard = {}, {}
    url = "https://api.aiscatcher.org/v1/vessels?bbox=4.5,52.44,4.65,52.5"
    while True:
        r = requests.get(url, headers=H, timeout=30)
        if r.status_code == 429:              # the hour is used up: wait, then ask the same again
            time.sleep(int(r.headers.get("Retry-After", 60)))
            continue
        r.raise_for_status()
        page = r.json()
        meta = page["meta"]
        if meta["full"]:                      # the whole picture: start from it
            ships.clear(); heard.clear()
        for v in page["data"]:                # a row replaces what is held for its MMSI
            ships[v["mmsi"]] = v
            heard[v["mmsi"]] = time.time() - v["age_s"]
        if meta["next"]:                      # the rest of this listing first
            url = meta["next"]
            continue
        for m in [m for m, t in heard.items() if time.time() - t > meta["expire_s"]]:
            del ships[m], heard[m]            # silent too long: gone
        print(len(ships), "vessels,", r.headers.get("X-RateLimit-Remaining"), "calls left")
        url = meta["poll"]                    # what changes from here on
        time.sleep(300)
    ```

=== "JavaScript"

    ```js
    const H = { Authorization: `Bearer ${process.env.KEY}` };
    const sleep = s => new Promise(done => setTimeout(done, s * 1000));
    const ships = new Map(), heard = new Map();
    let url = "https://api.aiscatcher.org/v1/vessels?bbox=4.5,52.44,4.65,52.5";
    for (;;) {
      const res = await fetch(url, { headers: H });
      if (res.status === 429) {               // the hour is used up: wait, then ask the same again
        await sleep(Number(res.headers.get("Retry-After") ?? 60));
        continue;
      }
      if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
      const { data, meta } = await res.json();
      if (meta.full) { ships.clear(); heard.clear(); }    // the whole picture: start from it
      for (const v of data) {                 // a row replaces what is held for its MMSI
        ships.set(v.mmsi, v);
        heard.set(v.mmsi, Date.now() / 1000 - v.age_s);
      }
      if (meta.next) { url = meta.next; continue; }       // the rest of this listing first
      for (const [m, t] of heard)             // silent too long: gone
        if (Date.now() / 1000 - t > meta.expire_s) { ships.delete(m); heard.delete(m); }
      console.log(ships.size, "vessels,", res.headers.get("X-RateLimit-Remaining"), "calls left");
      url = meta.poll;                        // what changes from here on
      await sleep(300);
    }
    ```

## Errors

An error is a problem document (RFC 9457) with the status in `status` and the reason in `detail`:

```json
{"type": "about:blank", "title": "Bad request", "status": 400, "detail": "bbox may span at most 4 degrees a side here."}
```

| Status | When |
|---|---|
| `400` | A parameter is wrong: no `bbox` and no `mmsi`, a box of more than 4 degrees a side, more than 100 MMSIs, a `limit` out of range, a parameter the route does not have |
| `401` | No key, or a key that is not valid |
| `403` | `view=full` on a list: a list is short rows here |
| `404` | The vessel is not known, or the route is not offered here: the community API has the requests of this page, its index and its OpenAPI document |
| `410` | A track `cursor` more than an hour old: start again without it |
| `429` | The key has made its calls for this hour; `Retry-After` says how many seconds to wait |

## Terms of use

- **Not for navigation**: positions are AIS broadcasts received by volunteer stations.
- **Attribution**: name the AIS-catcher community as the source wherever the data is shown.
- **Polling**: follow `meta.poll` for updates rather than asking for the whole picture again.
- **The key**: keep it out of public code, and delete it on your station's API tab at once if it is exposed.

## Reference and client generators

- **[Community API reference](community-reference.html)**: every request, parameter and field, with examples.
- **[community-openapi.json](community-openapi.json)**: the same as an OpenAPI 3.1 document, for a client generator or an API tool. No key is needed to download it here; the API gives its own copy at `https://api.aiscatcher.org/v1/openapi.json`, with a key.
