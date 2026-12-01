# Raspberry Pi and Linux

One script installs AIS-catcher and what it needs, and sets it up as a service that starts at boot. It works on Raspberry Pi OS, Debian, Ubuntu and Fedora. If `curl` is missing, install it first with `sudo apt install curl` (or `sudo dnf install curl` on Fedora).

<div class="ais-path-grid">

<a class="ais-path-card" href="#new-installation"><strong>New installation</strong><span class="ais-path-card__desc">AIS-catcher is not on this computer yet.</span></a>

<a class="ais-path-card" href="#updating"><strong>Update</strong><span class="ais-path-card__desc">Get the latest version and keep your settings and mode.</span></a>

<a class="ais-path-card" href="#switching-between-modes"><strong>Switch modes</strong><span class="ais-path-card__desc">Go from manual to managed mode, or back.</span></a>

</div>

## New installation

### Managed mode

```console
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher/main/scripts/aiscatcher-install) -p -M"
```

Then open the dashboard in your browser, as in the [Quick Start](../getting-started/overview.md#open-the-dashboard). The first visit asks you to choose an admin password, with the setup code the installer prints when it finishes; `journalctl -u ais-catcher | grep 'setup code'` finds it later. There is no default password.

### Manual mode

```console
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher/main/scripts/aiscatcher-install) -p"
```

The service uses the settings in `/etc/AIS-catcher`. On a new installation it is not started yet: `sudo systemctl enable --now ais-catcher.service` starts it now and at every boot. See [Running as a Service](../usage/service.md).

### Pre-built or from source

The `-p` option installs a pre-built package: a `.deb` on Debian, Ubuntu and Raspberry Pi OS, or an `.rpm` on Fedora 43 and 44 (`x86_64` and `aarch64`). Leave out `-p` to build AIS-catcher from source instead, for example in managed mode:

```console
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher/main/scripts/aiscatcher-install) -M"
```

A build takes about 20 minutes on a Raspberry Pi 4, and is needed on other Fedora releases and for PostgreSQL support.

The script checks the package it downloads against the SHA-256 that the release carries beside it (`<package>.sha256`). If it does not match, the script tries once more and then stops, and the installed version keeps running. If there is no package for your system, the script builds from source.

!!! note
    The pre-built packages do not run on the first Raspberry Pi and the first Pi Zero.

## Updating

```console
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher/main/scripts/aiscatcher-install) --update"
```

`--update`, or `-u` for short, keeps:

- your settings;
- the mode, managed or manual;
- the kind of installation, pre-built or from source;
- a stopped service stopped, and a service that does not start at boot that way.

If the script cannot tell which mode the service uses, it stops and changes nothing.

To see what is installed, `AIS-catcher -h 2>&1 | head -n 1` shows the version and `systemctl cat ais-catcher | grep ExecStart` how the service starts it: with `-E` it is managed mode.

!!! warning "Do not leave out `--update`"
    Without it, the script sets up the mode and kind of installation its options ask for. Without `-M`, that is manual mode, also on a managed station. Without `-p`, it builds from source.

Add `-p` to change from a source build to the pre-built package, or `-b main` to change from the package to a source build. The mode stays the same. An update from source builds `main` with the default features, so give your own `-b` branch or `-i` again if you used them. Changes made directly in the service file are replaced; make them with `sudo systemctl edit ais-catcher.service` to keep them.

## Switching between modes

To switch, run the script with the options of the mode you want, without `--update`. Each mode keeps its own settings, and they stay on the computer when you switch. The commands below install the pre-built package; leave out `-p` to build from source.

### From manual to managed

```console
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher/main/scripts/aiscatcher-install) -p -M"
```

The service starts in managed mode, also if it was stopped, and starts at boot.

The first time, **reception is off until you finish the setup wizard**. Open the dashboard, as in the [Quick Start](../getting-started/overview.md#open-the-dashboard). The wizard offers to import the receiver, outputs and station key from `/etc/AIS-catcher/config.json`. It does not read `/etc/AIS-catcher/config.cmd`, so add those settings yourself.

If you used managed mode before, the service continues with those settings, from `/etc/AIS-catcher/aiscatcher.json`.

### From managed to manual

1. Stop the service, so that you can check the settings before it starts:

    ```console
    sudo systemctl stop ais-catcher.service
    ```

2. Install manual mode. The service stays stopped:

    ```console
    sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher/main/scripts/aiscatcher-install) -p"
    ```

3. Check `config.json` and `config.cmd` in `/etc/AIS-catcher`. Manual mode does not use your managed settings. If there was no `config.json`, the script makes one with the default settings and **sharing on**, also if you had switched it off in managed mode. To keep it off, change `"sharing":true` to `"sharing":false`. See [Running as a Service](../usage/service.md).

4. Start the service:

    ```console
    sudo systemctl start ais-catcher.service
    ```

Port 8118 no longer opens the managed dashboard. Your managed settings stay in `/etc/AIS-catcher/aiscatcher.json` for when you switch back.

## AIS-catcher-control

[AIS-catcher-control](../usage/gui.md) is a separate tool to start and stop AIS-catcher, read its log, update it and reboot the computer from the browser. Install it with:

```console
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/jvde-github/AIS-catcher-control/main/install_ais_catcher_control.sh)"
```
