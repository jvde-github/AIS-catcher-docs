---
title: Managed or Manual Mode?
description: "The two modes of AIS-catcher: managed mode, set up in the dashboard, and manual mode, with the command line or a configuration file."
hide:
  - toc
---

<div class="ais-page ais-learn">

<header class="ais-hero ais-hero--night">
  <div class="ais-hero__copy">
    <span class="ais-eyebrow">Use your station</span>
    <h1>Two modes, <span>the same settings.</span></h1>
    <p>AIS-catcher runs in managed mode or in manual mode. Both receive, decode and send on in the same way. What differs is who keeps the settings: the dashboard, or you.</p>
  </div>
</header>

<section class="ais-two" aria-label="The two modes">
  <div class="ais-panel">
    <span class="ais-eyebrow">Managed mode</span>
    <h2 id="managed-mode">The dashboard keeps the settings</h2>
    <p class="ais-fine">AIS-catcher runs in the background and you set the station up in your browser. A setup wizard gets you started, and a saved change is used at once.</p>
    <ul class="ais-checks">
      <li>Receivers, outputs and the map, all from the browser</li>
      <li>Nothing to edit by hand</li>
      <li>Suits most stations</li>
    </ul>
    <p><a href="../../managed/dashboard/"><strong>Getting Around the dashboard</strong></a></p>
  </div>
  <div class="ais-panel">
    <span class="ais-eyebrow">Manual mode</span>
    <h2 id="manual-mode">You keep the settings</h2>
    <p class="ais-fine">AIS-catcher does what you tell it when it starts: on the command line, in a configuration file, or both. To change a setting, edit and start again.</p>
    <ul class="ais-checks">
      <li>Runs unattended as a service, like managed mode</li>
      <li>Serves the full web viewer, with <code>-N</code></li>
      <li>Suits scripts, automation and custom installs</li>
    </ul>
    <p><a href="../overview/"><strong>Getting started in manual mode</strong></a></p>
  </div>
</section>

<section aria-labelledby="side-by-side">
  <div class="ais-panel__head">
    <span class="ais-eyebrow">Side by side</span>
    <h2 id="side-by-side">What differs</h2>
  </div>
  <div class="md-typeset__table"><table>
    <thead><tr><th></th><th>Managed mode</th><th>Manual mode</th></tr></thead>
    <tbody>
      <tr><td>Settings are kept</td><td>By the dashboard in your browser</td><td>By you: on the command line, in a configuration file, or both</td></tr>
      <tr><td>Start</td><td><code>AIS-catcher -E</code></td><td><code>AIS-catcher</code> with your switches</td></tr>
      <tr><td>Change a setting</td><td>Save it in the dashboard</td><td>Edit, then start again</td></tr>
      <tr><td>Web viewer</td><td>Built in</td><td>With <code>-N</code></td></tr>
      <tr><td>Runs as a service</td><td>Yes</td><td>Yes</td></tr>
      <tr><td>Suits</td><td>Most stations</td><td>Scripts, automation and custom installs</td></tr>
    </tbody>
  </table></div>
  <p class="ais-notice"><strong>In the guides.</strong> Every guide shows its task in three tabs: Managed mode, Config file and Command line. The last two are manual mode.</p>
</section>

<section class="ais-panel" aria-labelledby="the-files">
  <div class="ais-panel__head">
    <span class="ais-eyebrow">On Linux and the Raspberry Pi</span>
    <h2 id="the-files">The files of an installed station</h2>
    <p>The install script sets AIS-catcher up as a <a href="../service/">service</a>, with its files in <code>/etc/AIS-catcher</code>.</p>
  </div>
  <div class="md-typeset__table"><table>
    <thead><tr><th>File</th><th>Mode</th><th>Holds</th></tr></thead>
    <tbody>
      <tr><td><code>aiscatcher.json</code></td><td>Managed</td><td>The settings the dashboard keeps</td></tr>
      <tr><td><code>config.json</code></td><td>Manual</td><td>A configuration file</td></tr>
      <tr><td><code>config.cmd</code></td><td>Manual</td><td>Command-line switches</td></tr>
    </tbody>
  </table></div>
  <p class="ais-fine">In manual mode the service reads <code>config.json</code> first and then <code>config.cmd</code>: outputs in both add up, and a setting in both takes the value from <code>config.cmd</code>. To go from one mode to the other, see <a href="../../installation/ubuntu-debian/#switching-between-modes">Switch modes</a>.</p>
</section>

<section class="ais-cta" aria-label="Next">
  <div><span class="ais-eyebrow">Pick your mode</span><h2>Where to go next?</h2></div>
  <div class="ais-cta__actions"><a class="ais-action ais-action--primary" href="../../managed/dashboard/">Managed mode</a><a class="ais-action ais-action--primary" href="../overview/">Manual mode</a><a class="ais-action ais-action--primary" href="../web-viewer/">Web viewer</a></div>
</section>

</div>
