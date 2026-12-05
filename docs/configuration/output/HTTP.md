
# HTTP

<div class="command-container">
      <div class="command-syntax">
        <span class="cmd-name">AIS-catcher</span>
        <span class="cmd-flag">-H</span>
        <span class="cmd-value">url</span>
        [<span class="cmd-setting">setting</span> <span class="cmd-value">value</span>]
        ...
    </div>
</div>


Some cloud services collecting AIS data prefer messages to be periodically posted via the HTTP protocol, for example, [APRS.fi](https://aprs.fi). As per version 0.29, AIS-catcher can do this directly via the ``-H`` switch. For example:
```console
AIS-catcher -r posterholt.raw -v 60 -H http://localhost:8000 interval 10 id MyStation
```
will post JSON with the following layout every 10 seconds:

```json
{
	"protocol": "jsonaiscatcher",
	"encodetime": "20221102171325",
	"stationid": "MyStation",
	"receiver":
		{
		"description": "AIS-catcher v0.39",
		"version": 39,
		"engine": "Base (non-coherent)",
		"setting": "droop ON fp_ds OFF "
		},
	"device":
		{
		"product": "FILE-RAW",
		"vendor": "",
		"serial": "",
		"setting": "rate 1536K file posterholt.raw format CU8"
		},
	"msgs": [ 
		{"class":"AIS","device":"AIS-catcher","rxtime":"20221102171324","scaled":true,"channel":"A","nmea":["!AIVDM,1,1,,A,13`fL1PP140KCELMBO7SS?wH0@Jv,0*50"],"ppm":0.000000,"type":1,"mmsi":244030470,"status":0,"status_text":"Under way using engine","speed":6.800000,"accuracy":false,"lon":5.964237,"lat":51.185970,"course":90.800003,"repeat":0,"second":44,"maneuver":0,"raim":false,"radio":67262}
	]
}
```
We can use this functionality to submit data to [APRS.fi](https://aprs.fi) directly without the need of middleware:
```console
AIS-catcher -H http://aprs.fi/jsonais/post/secret-key id callsign protocol aprs interval 30 -q
```
Where ``secret-key`` should be your password and ``callsign`` your callsign.  The ``PROTOCOL`` setting instructs AIS-catcher to submit JSON in a form that is accepted by APRS.fi which is a multi-form HTTP message. The response from the server will be printed on screen, if you want to show this message only in case of an error, add `RESPONSE OFF` to the argument.

Another example of this HTTP feed functionality is to provide data to [Chaos Consulting](https://adsb.chaos-consulting.de/map/) without the need to install any additional scripts. The Chaos Consulting server has been set up so that it can read the AIS-catcher JSON format as per above:
```console
AIS-catcher -H https://ais.chaos-consulting.de/shipin/index.php userpwd Station:Password gzip on interval 5
```
Notice that this server requires authentication with a station name and password and accepts JSON with gzip encoding which significantly reduces bandwidth. 

Credentials can also be part of the URL: `https://user:password@host/path` sends HTTP Basic (the same as `userpwd user:password`), and a bare token — `https://<token>@host/path` — sends an `Authorization: Bearer` header. URL credentials and the `userpwd` setting fill the same fields; whichever is given last wins. For example, feeding [Open Waters](https://openwaters.io/ais/) with a personal token:
```console
AIS-catcher -H https://<token>@ais.openwaters.io/v1/receive gzip on interval 15
```
Credentials never appear in the log or in the posted metadata; only the URL without them does.

**Important**: to post to secure (`https://`) servers, AIS-catcher must be built with OpenSSL. Install it before running cmake:
```console
sudo apt install libssl-dev
```
Compression with `gzip on` is built in and needs no library.

The supported protocol switches are ``AISCATCHER`` (default), ``MINIMAL`` (NMEA lines and metadata in JSON), ``LIST`` (one JSON message per line), ``AIRFRAMES`` (Airframes.io minimal feed), ``APRS`` (to submit to APRS.fi), ``NMEA`` (simple NMEA).

## Summary Settings

| Setting (JSON key / CLI setting name) | Type | Default | Description |
|---------|------|---------|-------------|
| <span class="cmd-setting">url</span> | string | <span class="cmd-value">-</span> | Target HTTP endpoint URL, optionally with `user:password@` (Basic) or `token@` (Bearer) |
| <span class="cmd-setting">userpwd</span> | string | <span class="cmd-value">-</span> | Authentication credentials (`user:password`); the same fields a URL's `user:password@` fills |
| <span class="cmd-setting">ssl_verify</span> | boolean | <span class="cmd-value">true</span> | Verify TLS certificates on `https://` endpoints |
| <span class="cmd-setting">stationid</span> | string | <span class="cmd-value">-</span> | Station identifier (aliases: `id`, `callsign`) |
| <span class="cmd-setting">interval</span> | integer | <span class="cmd-value">60</span> | Post interval in seconds (1-86400) |
| <span class="cmd-setting">timeout</span> | integer | <span class="cmd-value">10</span> | Connection timeout in seconds (1-30) |
| <span class="cmd-setting">gzip</span> | boolean | <span class="cmd-value">false</span> | Compress the posted data with gzip; the receiving server must accept it. `AIRFRAMES` switches it on |
| <span class="cmd-setting">response</span> | boolean | <span class="cmd-value">true</span> | Show server response on screen |
| <span class="cmd-setting">protocol</span> | string | <span class="cmd-value">AISCATCHER</span> | Submission protocol (`AISCATCHER`, `MINIMAL`, `AIRFRAMES`, `LIST`, `NMEA`, `APRS`) |
| <span class="cmd-setting">lat</span> | float | <span class="cmd-value">0.0</span> | Station latitude (sent in feed metadata) |
| <span class="cmd-setting">lon</span> | float | <span class="cmd-value">0.0</span> | Station longitude (sent in feed metadata) |
| <span class="cmd-setting">model</span> | string | <span class="cmd-value">-</span> | Receiver model name (sent in feed metadata) |
| <span class="cmd-setting">model_setting</span> | string | <span class="cmd-value">-</span> | Receiver model setting summary |
| <span class="cmd-setting">product</span> | string | <span class="cmd-value">-</span> | Device product string |
| <span class="cmd-setting">vendor</span> | string | <span class="cmd-value">-</span> | Device vendor string |
| <span class="cmd-setting">serial</span> | string | <span class="cmd-value">-</span> | Device serial string |
| <span class="cmd-setting">device_setting</span> | string | <span class="cmd-value">-</span> | Device setting summary |

Note: filter and routing options can be set as per [generic output settings](overview.md)