---
layout: page
title: "Tools around industrial data"
seo_title: "Open-Source Tools around Industrial Data · TrailMQ"
crumb: "Tools"
description: "Three small open-source tools next to the TrailMQ broker: detect changes in an OPC UA server's interface, trigger rclone transfers over MQTT, and verify an event journal independently."
subtitle: "Three small open-source tools, each answering one question. They run without TrailMQ."
permalink: /tools/
updated: December 2026
last_modified_at: 2026-12-12
---

Each tool is a separate repository under the Apache-2.0 licence, built and maintained
by one person. Each page starts with the question, shows a run you can repeat, and
says what the result does not show. All three have been tested by their author only.

| Question | Tool | Start here |
| --- | --- | --- |
| How do I detect changes in an OPC UA server's interface? | [TrailSource](https://github.com/RainerGewalt/trailsource): read-only OPC UA client that records what it sees and compares it on every reconnect | [OPC UA interface changes]({{ '/opc-ua-interface-change-detection/' | relative_url }}) |
| How do I trigger rclone transfers over MQTT? | [TrailTransfer](https://github.com/RainerGewalt/trailtransfer): worker that runs allowlisted rclone actions from an MQTT command | [rclone over MQTT]({{ '/trigger-rclone-over-mqtt/' | relative_url }}) |
| How can someone else verify my event journal? | [Trail Evidence](https://github.com/RainerGewalt/trail-evidence): one JSON record format with a hash chain, and verifiers in Go, Python and the browser | [Repository](https://github.com/RainerGewalt/trail-evidence) |

**Quick browser check** · [Check your OPC UA NodeIds]({{ '/opc-ua-nodeid-check/' | relative_url }}) after a PLC update. Bring two lists with namespace URIs or try the built-in example. The comparison runs locally and independently of the three packages.

## How they relate to TrailMQ

[TrailMQ]({{ '/' | relative_url }}) is the MQTT broker this site is about. It is
distributed under an evaluation licence. The three tools above are independent of it:
TrailSource and TrailTransfer work with any MQTT broker, and Trail Evidence is a file
format with verifiers.

## Feedback

Each repository has an evaluation report template. A short report of what you tried
and where it stopped is the most useful contribution at this stage.
