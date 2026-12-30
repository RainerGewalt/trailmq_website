---
layout: page
title: "How do I detect changes in an OPC UA server's interface?"
seo_title: "Detect Changes in an OPC UA Server's Address Space · TrailSource"
crumb: "OPC UA interface changes"
description: "After a firmware or project update an OPC UA server can come back with added, removed or retyped variables. A reproducible run that records what changed, ignoring browse order and namespace index."
subtitle: "A server that restarts after an update can offer a different address space. A client that simply reconnects keeps no record of the difference."
permalink: /opc-ua-interface-change-detection/
updated: December 2026
last_modified_at: 2026-12-22
faq:
  - q: "Why does comparing NodeIds before and after a restart report false changes?"
    a: "A server may give a namespace a different index after a restart; only the namespace URI is stable. The same variable can be ns=2 before and ns=3 after. A useful comparison works on the namespace URI and the path of each variable, with its node class and data type."
  - q: "Does TrailSource compare NodeSet2 files?"
    a: "No. It compares what it browses on a running server. To diff two NodeSet2 XML files without a server, use a NodeSet diff such as CESMII.OpcUa.NodeSetDiff."
  - q: "Does TrailSource write to the OPC UA server?"
    a: "No. It never calls Write, Call, AddNodes, DeleteNodes or HistoryUpdate, and no setting makes it do so."
  - q: "Is there a single diff command with an exit code for CI?"
    a: "Not in the published releases up to 0.1.5. There the comparison happens while the adapter runs and is recorded in its journal and report. This page shows that run."
---

[TrailSource](https://github.com/RainerGewalt/trailsource) is a read-only OPC UA
client that records what it sees: a snapshot of the variables, a comparison on every
reconnect, and the begin and end of every connection gap. It is open source
(Apache-2.0).

**What it does not do:** it does not compare NodeSet2 files, it does not subscribe to
model change events, and no release up to 0.1.5 has a stand-alone `diff` command. The
comparison below happens during a run of the adapter and needs a clone of the tagged
release, Go, Python and a local MQTT broker. If that is more than you want, see
[When to use something else](#when-to-use-something-else).

**Already have two tag lists?** [Check your OPC UA NodeIds]({{ '/opc-ua-nodeid-check/' | relative_url }}) locally in your browser. Paste the namespace URI from each session alongside each address to spot a moved index or a reused address. No installation required.

## Why a plain reconnect hides the change

- **A namespace index can change.** Only the namespace URI is stable. The same
  variable can be `ns=2;s=Plant.Line01…` before a restart and `ns=3;s=Plant.Line01…`
  after it. A comparison of raw NodeIds reports that every node changed.
  ([why the index moves but the URI does not]({{ '/opc-ua-nodeid-namespace-stability/' | relative_url }})).
- **Browse order is not stable.** A server may return the same references in a
  different order. A comparison in sequence reports a change where there is none.
- **A new variable is silent.** A client that re-creates its old subscriptions gets
  its old values back. Nothing tells it that the server now offers two more
  variables, or that one changed its data type.

## The run

The bundled scenario starts a simulated extruder with 28 variables, stops the server
and starts a changed one: references reversed, the namespace moved from index 2 to 3,
and a seventh barrel zone with two new variables.

```sh
git clone --branch v0.1.4 https://github.com/RainerGewalt/trailsource && cd trailsource
make sim-venv                  # once: installs the simulator's asyncua into .demo/sim-venv
make scenario-server-restart
```

Output of a run on 30 November 2026 with TrailSource 0.1.4 against the bundled
simulator, on Linux with Go 1.26.11, Mosquitto 1.6.9 and Python 3.11:

```
== starting a changed server: references reversed, namespace moved from index 2 to 3, a seventh barrel zone
   seen: source.connection_restored
   seen: source.node_added: only the new zone, nothing for the reorder or the new index

== bindings (scripts/check_bindings.py)
bindings: 30 entity_keys, 30 nodes, 28 read through more than one native NodeId (renumbered namespace)
last inventory change: {'added': 2, 'removed': 0, 'changed': 0}, reason_code source.node_added
```

The report of the same run, shortened:

```
  Address space generations (2)
    gen 1   seq 2      2026-11-30T19:04:30.946Z  source.inventory_initial   28 nodes  sha256:f276db9dd6d9...
    gen 2   seq 69     2026-11-30T19:04:44.045Z  source.node_added          30 nodes  sha256:f7e48ebc0b07...
            added 2, removed 0, changed 0
            + Plant.Line01.Extruder01.BarrelZone07.TempActualC (float64)
            + Plant.Line01.Extruder01.BarrelZone07.TempSetpointC (float64)

  Gaps (1)
    connection 2026-11-30T19:04:35.976Z .. 2026-11-30T19:04:43.999Z  8.023s
               source.connection_lost opc connection state Closed
```

Two variables were added. The reversed references and the new namespace index
produced no entry, and the 28 existing variables kept their identity although each
was now read through a different native NodeId.

The full walkthrough, including the prerequisites, the HTML report and the same
journal checked with a second tool, is in the repository:
[What changed in my OPC UA data source?](https://github.com/RainerGewalt/trailsource/blob/v0.1.4/docs/what-changed-in-my-opc-ua-data-source.md)

## When this question comes up

- after a firmware or PLC project update, before a line goes back into production;
- between factory acceptance and site acceptance, when the delivered server should
  still match the accepted one;
- when a machine moves to a new version of a companion specification;
- when a historian or MES connection breaks after a server restart and nobody knows
  what changed.

## What this does not show

- Nothing in the journal shows that the values the server delivered were true.
- TrailSource compares snapshots. A change that is made and undone between two
  browses leaves no record.
- The run uses a simulator with 30 variables and connects without security. For a
  secured endpoint on your own server, see
  [Connect your server](https://github.com/RainerGewalt/trailsource/blob/v0.1.4/docs/CONNECT_YOUR_SERVER.md).
- The journal records are hash-chained but not signed. Whoever controls the file can
  rewrite and re-seal all of it.
- The tool has been tested by its author only. If you try it, an
  [evaluation report](https://github.com/RainerGewalt/trailsource/issues/new/choose)
  helps more than a star.

## When to use something else

- **Comparing two NodeSet files.** To diff two NodeSet2 XML files without a running
  server, use a NodeSet diff such as CESMII.OpcUa.NodeSetDiff in the
  [CESMII NodeSet Utilities](https://github.com/cesmii/CESMII-NodeSet-Utilities).
- **Being told the moment the model changes.** A server that emits OPC UA model
  change events (`GeneralModelChangeEventType`) tells a subscribed client about a
  change when it happens. TrailSource finds a change at the next connect, reconnect
  or re-browse.
- **A one-off look.** For a single manual comparison of a small server, a generic
  OPC UA client and two screenshots can be enough.

See also the [other tools around industrial data]({{ '/tools/' | relative_url }}).
