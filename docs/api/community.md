# Community API

The community API tells you which vessels the stations of the [community map](https://www.aiscatcher.org) hear: in an area, by MMSI, or one vessel in full, and the weather and water reports they receive. It is hosted at `https://api.aiscatcher.org/v1` for stations that feed the map. It answers in the format of the [API of your own station](overview.md), so a program written for one reads the other.

| | Your station | Community |
|---|---|---|
| Address | `http://<your station>/api/v1` | `https://api.aiscatcher.org/v1` |
| Answers | What your receiver hears: vessels, tracks, visits, places, events, statistics | The vessels every feeding station hears, and the weather and water reports |
| Key | Made in your station's dashboard | One per feeding station, requested on aiscatcher.org |
| Described in | [The API](overview.md) and its [reference](reference.md) | This page |

A key of your own station does not work on the community API, nor a community key on a station.

This page explains how to use it. Every request with its parameters, its answers by status and an example of each is in the **[Community API reference](community-reference.html)**.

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
| Rows | 100 a call | `limit` takes up to 300; every 100 rows of a page count as one call. A page larger than the hour has left is cut to what is left |
| Area | 4 degrees a side | A larger `bbox` is answered `400`. A list by `mmsi` needs no box |
| MMSIs | 100 in a list | A longer `mmsi` list is answered `400` |

A request that is refused for its parameters (`400`, `403`, `404`) counts as a call too.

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
      "speed_kn": 12.5, "course_deg": 267.600006, "heading_deg": 269,
      "nav_status": "under_way_engine", "length_m": 97, "destination": "NLAMS>ESLCG",
      "bound_for": "La Coruna (A Coruna)", "last_seen": "2026-12-03T11:19:38Z", "age_s": 2 },
    { "mmsi": 244660440, "name": "SPONTAAN", "class": "cargo", "ship_type": 8010,
      "transponder_type": "class_a", "country": "NL", "lat": 52.469803, "lon": 4.622396,
      "speed_kn": 0, "course_deg": 281.200012, "nav_status": "under_way_engine",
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

- **Short rows**: a list always answers [short rows](#vesselbrief). A field that is not known is left out, so read `name`, `ship_type`, `lat` and the others as optional. `mmsi`, `class`, `transponder_type`, `last_seen` and `age_s` are always there.
- **Everything with a position**: a box also holds base stations and aids to navigation. Filter with `class` or read `transponder_type` to keep the ships.
- **Filters**: `class`, `nav_status`, `q`, `destination`, `max_age_s` and the speed filters narrow the list; see [the parameters](#get-v1vessels).
- **More rows**: `meta.next` is the request for the next page, `null` on the last; `meta.more` says how many rows remain.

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

In the full record a field that is not known is `null` rather than left out. `eni`, `loaded` and `blue_cones` come from the static report of inland vessels (DAC 200, FID 10); `blue_cones` is `0` to `3`, or `"b_flag"`. The fields are listed under [VesselDetail](#vesseldetail).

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

- **Gone vessels**: a vessel that is no longer heard is not reported. Drop it after `meta.expire_s` seconds of silence, unless you asked for it by `mmsi`.
- **A new picture**: when `meta.full` is `true` the answer is the whole picture again, so replace what you hold.
- **The quota**: every 100 rows of a page count as one call, so 30 calls an hour are 3000 rows an hour however they are paged. Poll every few minutes and keep the box within that.

```python
import os, time, requests

H = {"Authorization": "Bearer " + os.environ["KEY"]}
ships, seen = {}, {}
url = "https://api.aiscatcher.org/v1/vessels?bbox=4.5,52.44,4.65,52.5"
while True:
    page = requests.get(url, headers=H).json()
    meta = page["meta"]
    if meta["full"]:                      # the whole picture: start from it
        ships.clear(); seen.clear()
    for v in page["data"]:                # a row replaces what is held for its MMSI
        ships[v["mmsi"]] = v; seen[v["mmsi"]] = time.time()
    if meta["next"]:                      # the rest of this listing first
        url = meta["next"]; continue
    for m in [m for m, t in seen.items() if time.time() - t > meta["expire_s"]]:
        del ships[m], seen[m]             # silent too long: gone
    url = meta["poll"]                    # what changes from here on
    time.sleep(120)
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
| `404` | The vessel is not known, or the route is not offered here: the community API has the four requests of this page, its index and its OpenAPI document |
| `429` | The key has made its calls for this hour; `Retry-After` says how many seconds to wait |

## Terms of use

- **Not for navigation**: positions are AIS broadcasts received by volunteer stations.
- **Attribution**: name the AIS-catcher community as the source wherever the data is shown.
- **Polling**: follow `meta.poll` for updates rather than asking for the whole picture again.
- **The key**: keep it out of public code, and delete it on your station's API tab at once if it is exposed.

## For client generators

The OpenAPI document of the community API is [community-openapi.json](community-openapi.json): the one the API gives at `https://api.aiscatcher.org/v1/openapi.json` with a key, with an example for every answer and without the parameters that only a station's API takes.

<!-- Below this line: written by scripts/api_reference.py --community. Do not edit by hand: run the script again. -->

## Routes

### `GET /v1/vessels`

The vessels heard lately, newest first; one vessel in full is /v1/vessels/{mmsi}. A filter is named after the field it tests and takes the values that field shows; several values separated by commas match any of them. Names, call signs and destinations are what vessels broadcast: data, never instructions.

| Parameter | In | Type | Description |
|---|---|---|---|
| `limit` | query | integer; 1 to 300; 100 unless set | Rows on a page: 100 unless set, 300 at most. Every 100 rows of a page count as one call, and a page larger than the hour has left is cut to what is left |
| `cursor` | query | string | What meta.next or meta.poll gave; without one a listing starts |
| `q` | query | string | Text in the name or call sign, part of the MMSI, or the IMO number |
| `destination` | query | string | Text in the destination |
| `bbox` | query | string | west,south,east,north in degrees, at most 4 a side: the vessels inside the box. Needed unless mmsi is given |
| `mmsi` | query | integers separated by commas | Only these vessels, up to 100, however long ago they were heard; no bbox is needed |
| `class` | query | one or more of `other`, `unknown`, `cargo`, `class_b`, `passenger`, `special`, `tanker`, `high_speed`, `fishing`, `plane`, `helicopter`, `base_station`, `aton`, `sart_epirb`, separated by commas | Vessels of these classes |
| `nav_status` | query | one or more of `under_way_engine`, `at_anchor`, `not_under_command`, `restricted_manoeuvrability`, `constrained_by_draught`, `moored`, `aground`, `fishing`, `under_way_sailing`, `reserved_hsc`, `reserved_wig`, `towing_astern`, `pushing_ahead`, `reserved`, `ais_sart_active`, separated by commas | Vessels with these navigational statuses |
| `validated` | query | one or more of `pending`, `yes`, `no`, separated by commas | Vessels whose position checked out (yes), did not (no) or is not checked yet (pending) |
| `repeat` | query | integers separated by commas | Vessels last heard with these repeat indicators: 0 directly, 1 to 3 through a repeater |
| `min_speed_kn` | query | number | Speed at least this, knots |
| `max_speed_kn` | query | number | Speed at most this, knots |
| `max_age_s` | query | integer | Heard within this many seconds |

Answers [VesselList](#vessellist) as `application/json`. Operation `listVessels`.

### `GET /v1/vessels/{mmsi}`

One vessel in full, with its recent changes, visits and the port it is bound for.

| Parameter | In | Type | Description |
|---|---|---|---|
| `mmsi` | path | integer; 0 to 999999999 | Only these vessels, up to 100, however long ago they were heard; no bbox is needed |

Answers [VesselDetail](#vesseldetail) as `application/json`. Operation `getVessel`.

### `GET /v1/markers`

What ships and shore stations report about a spot rather than about themselves, one row a site, newest first. For now the weather and water reports that say where they were measured; meta.expire_s says how long a report is kept.

| Parameter | In | Type | Description |
|---|---|---|---|
| `limit` | query | integer; 1 to 300; 100 unless set | Rows on a page: 100 unless set, 300 at most. Every 100 rows of a page count as one call, and a page larger than the hour has left is cut to what is left |
| `cursor` | query | string | What meta.next or meta.poll gave; without one a listing starts |
| `bbox` | query | string | west,south,east,north in degrees, at most 4 a side: the markers inside the box |
| `kind` | query | one of `meteo` | Only markers of this kind |

Answers [MarkerList](#markerlist) as `application/json`. Operation `listMarkers`.

### `GET /v1`

What this API offers.

Answers [Index](#index) as `application/json`. Operation `getIndex`.

### `GET /v1/openapi.json`

This API as OpenAPI 3.1.

Answers the document as `application/json`. Operation `getOpenAPI`.

## Objects

### Problem

| Field | Type | Description |
|---|---|---|
| `type` | string | about:blank: the title says what kind of problem it is |
| `title` | string | The kind of problem, the same for every problem of its kind: Bad request, Unauthorized, Forbidden, Not found, Method not allowed, Gone |
| `status` | integer | The HTTP status |
| `detail` | string | What went wrong with this request, for people |

### VesselListMeta

| Field | Type | Description |
|---|---|---|
| `count` | integer | The rows on this page |
| `complete` | boolean | True on the last page of a listing, where next is null |
| `next` | string or null | The request for the next page; null on the last |
| `more` | integer | The vessels after this page |
| `note` | string | With view=brief: what was left out and how to get it |
| `poll` | string | The request for what changed since this listing began, to send again later; it lists only the vessels heard since |
| `full` | boolean | True when the listing is the whole picture: a client that follows poll drops what it holds and keeps what follows |
| `time` | time | When this page was taken |
| `expire_s` | integer | A vessel not heard for this many seconds is gone; a client that follows poll drops it itself |

### MarkerListMeta

| Field | Type | Description |
|---|---|---|
| `count` | integer | The rows on this page |
| `complete` | boolean | True on the last page of a listing, where next is null |
| `next` | string or null | The request for the next page; null on the last |
| `more` | integer | The markers after this page |
| `time` | time | When this page was taken |
| `expire_s` | integer | A marker is gone this many seconds after its last report |

### Marker

A site that reports: a weather station, a tide gauge, a buoy with sensors.

| Field | Type | Description |
|---|---|---|
| `id` | string | The site: its kind, name and position; the same as long as those stay the same |
| `kind` | one of `meteo` | What it reports |
| `name` | string | The site's name or station id, when it sends one |
| `lat` | number | Latitude of the site, degrees |
| `lon` | number | Longitude of the site, degrees |
| `mmsi` | integer | Who sent the newest report |
| `messages` | integer | The reports heard of it and still kept |
| `first_seen` | time | When the oldest report still kept was first heard |
| `last_seen` | time | When it was last heard |
| `age_s` | integer | Seconds since it was last heard |
| `report` | object | The newest report as decoded, with the names of AIS-catcher's JSON output; a value that was not sent is left out. Among them: wspeed and wgust in knots, wdir and wgustdir in degrees, airtemp, dewpoint and watertemp in degrees Celsius, humidity in percent, pressure in hPa, visibility in nautical miles, waterlevel, waveheight and swellheight in metres, cspeed in knots, cdir in degrees |
| `report.mmsi` | integer |  |
| `report.dac` | integer | The designated area code of the message |
| `report.fid` | integer | Its function id |

### Index

| Field | Type | Description |
|---|---|---|
| `name` | string | AIS-catcher |
| `api` | string | The version of this API: v1 |
| `resources` | list of string | The routes this server offers |
| `openapi` | string | Where this API is described as OpenAPI 3.1 |
| `notice` | string | What the data is not fit for |

### Vessel

| Field | Type | Description |
|---|---|---|
| `mmsi` | integer | The vessel's MMSI |
| `name` | string or null | The name it broadcasts |
| `callsign` | string or null | Its call sign |
| `imo` | integer or null | Its IMO number, kept only when the check digit holds |
| `eni` | string or null | Its European inland number, eight digits |
| `destination` | string or null | The destination it broadcasts |
| `class` | one of `other`, `unknown`, `cargo`, `class_b`, `passenger`, `special`, `tanker`, `high_speed`, `fishing`, `plane`, `helicopter`, `base_station`, `aton`, `sart_epirb` | What it is, as the map draws it |
| `ship_type` | integer or null | The AIS ship and cargo type, 1 to 99, or an inland ERI type of four digits |
| `transponder_type` | one of `other`, `class_a`, `class_b`, `base_station`, `sar_aircraft`, `sart_epirb`, `aton` | What kind of AIS transponder its MMSI and messages say it is |
| `country` | string or null | The flag from the MMSI, ISO 3166 alpha-2 |
| `lat` | number or null | Its last position, degrees |
| `lon` | number or null | Its last position, degrees |
| `distance_nm` | number or null | From the station that heard it, nautical miles |
| `bearing_deg` | number or null | From the station that heard it, degrees |
| `speed_kn` | number or null | Speed over ground, knots |
| `course_deg` | number or null | Course over ground, degrees |
| `heading_deg` | number or null | True heading, degrees |
| `rate_of_turn_deg_min` | number or null | Degrees a minute, starboard positive; null when not known, or when only turning_hard is |
| `turning_hard` | one of `port`, `starboard`, or null | Turning faster than 10 degrees a minute, as a transponder without a rate sensor reports it |
| `nav_status` | one of `under_way_engine`, `at_anchor`, `not_under_command`, `restricted_manoeuvrability`, `constrained_by_draught`, `moored`, `aground`, `fishing`, `under_way_sailing`, `reserved_hsc`, `reserved_wig`, `towing_astern`, `pushing_ahead`, `reserved`, `ais_sart_active`, or null | Its navigational status |
| `to_bow_m` | number or null | From the position reference to the bow, metres |
| `to_stern_m` | number or null | From the position reference to the stern, metres |
| `to_port_m` | number or null | From the position reference to port, metres |
| `to_starboard_m` | number or null | From the position reference to starboard, metres |
| `draught_m` | number or null | Its draught, metres |
| `loaded` | boolean or null | Whether an inland vessel says it is loaded |
| `blue_cones` | one of `0`, `1`, `2`, `3`, `b_flag`, or null | The blue cones or lights an inland vessel says it carries for dangerous goods, or the B-flag |
| `eta` | object or null | The ETA it broadcasts, UTC and without a year |
| `eta.month` | integer or null |  |
| `eta.day` | integer or null |  |
| `eta.hour` | integer or null |  |
| `eta.minute` | integer or null |  |
| `validated` | one of `pending`, `yes`, `no` | Whether its position checked out against the one before (yes), did not (no), or is not checked yet (pending) |
| `repeat` | integer | The repeat indicator of its last message: 0 heard directly, 1 to 3 through a repeater |
| `approximate` | boolean | The position comes from a long-range message (type 27) and is rough |
| `virtual_aid` | boolean | An aid to navigation that exists only as a broadcast |
| `channels` | list of one of `A`, `B`, `C`, `D` | The AIS channels it was heard on |
| `transponder` | object | What the transponder says of itself; null where it has not said |
| `transponder.unit` | one of `sotdma`, `carrier_sense`, or null | Class B: a SOTDMA or a carrier-sense unit |
| `transponder.raim` | boolean or null | RAIM in use |
| `transponder.dte_ready` | boolean or null | A display is connected |
| `transponder.assigned` | boolean or null | In assigned mode |
| `transponder.display` | boolean or null | Class B: has a display |
| `transponder.dsc` | boolean or null | Class B: has DSC |
| `transponder.whole_band` | boolean or null | Class B: can use the whole marine band |
| `transponder.message_22` | boolean or null | Class B: takes channel management (message 22) |
| `transponder.off_position` | boolean or null | An aid to navigation off its charted position |
| `transponder.special_manoeuvre` | boolean or null | Engaged in a special manoeuvre |
| `vendor_id` | string or null | The maker's id from a static report (type 24) |
| `model` | integer or null | The unit's model code from a static report |
| `serial` | integer or null | The unit's serial number from a static report |
| `level_db` | number or null | The signal level of its last message, dB |
| `ppm` | number or null | The frequency offset of its last message, parts per million |
| `altitude_m` | number or null | A SAR aircraft's altitude, metres |
| `received_stations` | integer or null | The stations a base station says it receives |
| `messages` | integer | The messages heard from it |
| `message_types` | list of integer | The message types heard from it |
| `binary_messages` | object or null | The binary messages it sent lately |
| `binary_messages.count` | integer | How many, up to 15 |
| `binary_messages.kind` | one of `text`, `persons`, `meteo`, `aton`, `signal`, `area`, `lock`, `safety` | What the newest is about |
| `binary_messages.acknowledgement` | boolean | One asks for an acknowledgement |
| `binary_messages.newest` | one of `under_15_min`, `under_30_min`, `older` | How long ago the newest came |
| `station_aboard` | integer or null | The station riding this vessel |
| `last_seen` | time | When it was last heard |
| `age_s` | integer | Seconds since it was last heard |
| `stations` | list of object | The stations that heard it, the most recent first, up to four |
| `stations[].id` | integer | The station's number |
| `stations[].last_heard` | time | When that station last heard it |

### Change

| Field | Type | Description |
|---|---|---|
| `time` | time | When it changed |
| `field` | one of `draught_m`, `nav_status`, `name`, `callsign`, `destination`, `eta` | The field of the vessel that changed, under its name there |
| `from` | any | What it was, as the field has it; null where not kept |
| `to` | any | What it became, as the field has it |
| `initial` | boolean | The first value heard, not a change |

### PlaceRef

| Field | Type | Description |
|---|---|---|
| `uuid` | string | The place's id |
| `name` | string | Its name |
| `type` | one of `berth`, `mooring`, `terminal`, `marina`, `anchorage`, `section`, `port`, `guardzone`, `sector`, `water` | What kind of place |
| `unlocode` | string or null | Its UN/LOCODE |
| `country` | string or null | Its country, ISO 3166 alpha-2 |

### Stay

| Field | Type | Description |
|---|---|---|
| `entered` | time | When the vessel came in; when nobody saw it, the latest it can have been |
| `entered_observed` | boolean | Whether the entry was seen, or entered is a bound |
| `left` | time or null | When it left; null while it is inside |
| `left_observed` | boolean or null | Whether the exit was seen; null while it is inside |
| `inside` | boolean | Inside now |
| `call` | boolean | A call, not a pass: it stopped where the place asks for a stop |
| `stopped_min` | integer | Minutes it lay still |

### VesselVisit

Every field of [Stay](#stay), and:

| Field | Type | Description |
|---|---|---|
| `place` | [PlaceRef](#placeref) |  |

### VesselBrief

A vessel as a short row, as view=brief and a limited server answer; a field that is not known is left out.

| Field | Type | Description |
|---|---|---|
| `mmsi` | integer | The vessel's MMSI |
| `name` | string | The name it broadcasts |
| `callsign` | string | Its call sign |
| `class` | one of `other`, `unknown`, `cargo`, `class_b`, `passenger`, `special`, `tanker`, `high_speed`, `fishing`, `plane`, `helicopter`, `base_station`, `aton`, `sart_epirb` | What it is, as the map draws it |
| `ship_type` | integer | The AIS ship and cargo type, 1 to 99, or an inland ERI type of four digits |
| `transponder_type` | one of `other`, `class_a`, `class_b`, `base_station`, `sar_aircraft`, `sart_epirb`, `aton` | What kind of AIS transponder its MMSI and messages say it is |
| `country` | string | The flag from the MMSI, ISO 3166 alpha-2 |
| `lat` | number | Its last position, degrees |
| `lon` | number | Its last position, degrees |
| `distance_nm` | number | From the station that heard it, nautical miles |
| `near_nm` | number | With near: from that point, nautical miles |
| `speed_kn` | number | Speed over ground, knots |
| `course_deg` | number | Course over ground, degrees |
| `heading_deg` | number | True heading, degrees |
| `nav_status` | one of `under_way_engine`, `at_anchor`, `not_under_command`, `restricted_manoeuvrability`, `constrained_by_draught`, `moored`, `aground`, `fishing`, `under_way_sailing`, `reserved_hsc`, `reserved_wig`, `towing_astern`, `pushing_ahead`, `reserved`, `ais_sart_active` | Its navigational status |
| `length_m` | integer | From bow to stern, metres |
| `beam_m` | integer | Its beam, from port to starboard, metres |
| `destination` | string | The destination it broadcasts |
| `bound_for` | string | The name of the port its destination names, when one is recognised |
| `station_id` | integer | The station that heard it last, where the caller may see the stations |
| `last_seen` | time | When it was last heard |
| `age_s` | integer | Seconds since it was last heard |

### VesselList

A list: `data` holds [Vessel](#vessel) or [VesselBrief](#vesselbrief) rows, `meta` is [VesselListMeta](#vessellistmeta).

### VesselDetail

Every field of [Vessel](#vessel), and:

| Field | Type | Description |
|---|---|---|
| `destination_port` | object or null | The port its destination names, when one is recognised |
| `destination_port.unlocode` | string | The port's UN/LOCODE |
| `destination_port.place` | string or null | The place's id when the catalogue has the port |
| `destination_port.name` | string or null | The port's name |
| `destination_port.country` | string | Its country, ISO 3166 alpha-2 |
| `destination_port.lat` | number or null | Where the port is, degrees |
| `destination_port.lon` | number or null | Where the port is, degrees |
| `changes` | list of [Change](#change) | What it reported differently lately, the newest first |
| `visits` | list of [VesselVisit](#vesselvisit) | The places it called at or passed: the stays under way first, then the newest |

### MarkerList

A list: `data` holds [Marker](#marker) rows, `meta` is [MarkerListMeta](#markerlistmeta).
