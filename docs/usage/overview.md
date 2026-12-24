---
title: Manual Mode
description: "Manual mode: AIS-catcher run from the command line or a configuration file, from a first run to a station that starts from one file."
hide:
  - toc
---

<div class="ais-page ais-learn">

<header class="ais-hero ais-hero--night">
  <div class="ais-hero__copy">
    <span class="ais-eyebrow">Use your station · Manual mode</span>
    <h1>Your station, <span>from one command.</span></h1>
    <p>In manual mode, AIS-catcher does exactly what you tell it when you start it: on the command line, or in a configuration file. There is no dashboard and nothing changes while it runs.</p>
    <p class="ais-chips"><span class="ais-chips__live">Command line</span><span>Configuration file: <code>-C config.json</code></span></p>
  </div>
</header>

<p class="ais-notice"><strong>Not sure which mode?</strong> <a href="../modes/">Managed or Manual Mode?</a> sets the two side by side. To change a setting in manual mode, stop AIS-catcher, change the command or the file, and start it again.</p>

<ol class="ais-steps ais-steps--3" aria-label="On this page">
  <li><a href="#a-first-run"><b>1</b><strong>Start receiving</strong><span>One command is a complete receiver</span></a></li>
  <li><a href="#add-outputs"><b>2</b><strong>Add outputs</strong><span>The web viewer and other programs</span></a></li>
  <li><a href="#from-command-line-to-file"><b>3</b><strong>Keep it in a file</strong><span>Let AIS-catcher write the file</span></a></li>
</ol>

<section class="ais-panel" aria-labelledby="a-first-run">
  <div class="ais-panel__head">
    <span class="ais-eyebrow">1 · Start receiving</span>
    <h2 id="a-first-run">A first run</h2>
    <p>This is a complete AIS receiver. AIS-catcher takes the first receiver it finds, shows each message on the screen and prints statistics every 10 seconds.</p>
  </div>
  <div class="language-bash highlight"><pre><span></span><code>AIS-catcher -v 10</code></pre></div>
</section>

<section class="ais-panel" aria-labelledby="add-outputs">
  <div class="ais-panel__head">
    <span class="ais-eyebrow">2 · Add outputs</span>
    <h2 id="add-outputs">Add the web viewer, and send the messages on</h2>
    <p>Each switch adds something. <code>-N</code> serves the <a href="../web-viewer/">web viewer</a> on port 8100:</p>
  </div>
  <div class="language-bash highlight"><pre><span></span><code>AIS-catcher -v 10 -N 8100</code></pre></div>
  <p><code>-u</code> sends the messages on to another program over UDP:</p>
  <div class="language-bash highlight"><pre><span></span><code>AIS-catcher -v 10 -N 8100 -u 192.168.1.20 10110</code></pre></div>
  <p class="ais-fine">Every switch is on <a href="../cli/">Using the Command Line</a>; each input and output has its page in the <a href="../../configuration/overview/">Reference</a>.</p>
</section>

<section class="ais-panel" aria-labelledby="from-command-line-to-file">
  <div class="ais-panel__head">
    <span class="ais-eyebrow">3 · Keep it in a file</span>
    <h2 id="from-command-line-to-file">From the command line to a configuration file</h2>
    <p><code>-J</code> writes the command line as a file instead of running it, and <code>-C</code> runs the file:</p>
  </div>
  <div class="language-bash highlight"><pre><span></span><code>AIS-catcher -v 10 -N 8100 -u 192.168.1.20 10110 -J config.json
AIS-catcher -C config.json</code></pre></div>
  <p>The file holds the same settings, each switch in a section of its own:</p>
  <div class="language-json highlight"><pre><span></span><code>{
  &quot;config&quot;: &quot;aiscatcher&quot;,
  &quot;version&quot;: 1,
  &quot;receiver&quot;: [
    {
      &quot;input&quot;: &quot;none&quot;,
      &quot;verbose&quot;: &quot;on&quot;
    }
  ],
  &quot;verbose_time&quot;: &quot;10&quot;,
  &quot;udp&quot;: [
    {
      &quot;host&quot;: &quot;192.168.1.20&quot;,
      &quot;port&quot;: &quot;10110&quot;
    }
  ],
  &quot;server&quot;: [
    {
      &quot;port&quot;: &quot;8100&quot;
    }
  ]
}</code></pre></div>
  <div class="md-typeset__table"><table>
    <thead><tr><th>On the command line</th><th>In the file</th></tr></thead>
    <tbody>
      <tr><td><code>-v 10</code></td><td><code>verbose</code> on the receiver, and <code>verbose_time</code></td></tr>
      <tr><td><code>-N 8100</code></td><td>An entry of <code>server</code></td></tr>
      <tr><td><code>-u 192.168.1.20 10110</code></td><td>An entry of <code>udp</code></td></tr>
      <tr><td>No <code>-d</code></td><td><code>"input": "none"</code>: no device is named, so the first one found is used</td></tr>
    </tbody>
  </table></div>
</section>

<section aria-labelledby="command-line-or-configuration-file">
  <div class="ais-panel__head">
    <span class="ais-eyebrow">Which one</span>
    <h2 id="command-line-or-configuration-file">Command line or configuration file</h2>
    <p>Both hold the same settings, and they can be used together.</p>
  </div>
  <div class="ais-path-grid">
    <a class="ais-path-card" href="../cli/"><span class="ais-icon-tile"><svg aria-hidden="true"><use href="../../assets/ais-home-icons.svg#terminal"></use></svg></span><strong>Command line</strong><span class="ais-path-card__desc">Quick to type and to try. Good for a first run and for experiments.</span></a>
    <a class="ais-path-card" href="../json-configuration/"><span class="ais-icon-tile"><svg aria-hidden="true"><use href="../../assets/ais-home-icons.svg#code"></use></svg></span><strong>Configuration file</strong><span class="ais-path-card__desc">One JSON file, loaded with <code>-C</code>. Good for a station that runs for months and for several receivers.</span></a>
    <a class="ais-path-card" href="../service/"><span class="ais-icon-tile"><svg aria-hidden="true"><use href="../../assets/ais-home-icons.svg#cpu"></use></svg></span><strong>As a service</strong><span class="ais-path-card__desc">Start AIS-catcher at boot on Linux and the Raspberry Pi, from <code>config.json</code> and <code>config.cmd</code>.</span></a>
  </div>
</section>

<section class="ais-cta" aria-label="Next">
  <div><span class="ais-eyebrow">Keep exploring</span><h2>Where to go next?</h2></div>
  <div class="ais-cta__actions"><a class="ais-action ais-action--primary" href="../cli/">Command line</a><a class="ais-action ais-action--primary" href="../json-configuration/">Configuration file</a><a class="ais-action ais-action--primary" href="../web-viewer/">Web viewer</a></div>
</section>

</div>
