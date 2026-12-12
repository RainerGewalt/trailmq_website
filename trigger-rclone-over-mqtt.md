---
layout: page
title: "How do I trigger rclone transfers over MQTT?"
seo_title: "Trigger rclone Transfers over MQTT · TrailTransfer"
crumb: "rclone over MQTT"
description: "Run rclone copy, move, sync and check on a remote host from an MQTT command, with a local allowlist for sources and targets and a record of every outcome, including refusals."
subtitle: "Start a file transfer on an edge device without opening an inbound port, and keep a local rule for what may be transferred."
permalink: /trigger-rclone-over-mqtt/
updated: December 2026
last_modified_at: 2026-12-12
faq:
  - q: "Can a command add its own rclone flags?"
    a: "No. The worker runs a fixed set of actions (copy, move, sync, check) with a fixed argument vector. A command cannot add flags, choose a remote outside allowed_targets or read outside allowed_sources."
  - q: "What happens to a command sent while the worker is offline?"
    a: "It is not delivered later. The worker uses a clean MQTT session. Check that the retained health message says healthy before sending, and send again later if it does not."
  - q: "Does TrailTransfer retry or resume a transfer?"
    a: "No. A job id runs at most once. An interrupted job is recorded as interrupted."
  - q: "Is the connection to the broker encrypted?"
    a: "Release 0.2.0 adds opt-in MQTT over TLS with certificate and hostname verification. The walkthrough on this page was run with 0.1.4, which uses plain TCP."
---

[TrailTransfer](https://github.com/RainerGewalt/trailtransfer) is a small worker that
runs a fixed set of rclone actions (`copy`, `move`, `sync`, `check`) when it receives
a JSON command over MQTT. A local policy decides which sources and targets are
allowed. Every outcome, including a refusal, is written to a hash-chained journal
that can be checked offline. It works with any MQTT broker and is open source
(Apache-2.0).

**What it does not do:** it does not retry or resume a transfer, it does not deliver
commands that were sent while the worker was offline, and it does not prove the
integrity of individual files: the record holds rclone's exit code and counters, not
file hashes. For those needs see [Is this the right tool?](#is-this-the-right-tool)

## Who decides what

- **Who may send a command** is decided by the broker alone (authentication and
  ACL). The worker cannot tell who sent a command.
- **What may run** is decided by the worker's local policy.
- **What happened** is in the journal on the worker host. The journal is as
  trustworthy as that host.

## The run

The walkthrough needs only git and Docker with Compose v2. It starts the published
image, a Mosquitto broker and a local S3 server.

```bash
git clone https://github.com/RainerGewalt/trailtransfer.git
cd trailtransfer
export COMPOSE_FILE=docker-compose.yaml:examples/reference/compose.release.yaml
docker compose up -d --no-build
```

An allowed transfer: put files into `upload_folder` and publish the example command.

```bash
printf 'synthetic image 1\n' > upload_folder/site-a-001.png
docker compose exec -T mqtt mosquitto_pub -t trailtransfer/worker-01/commands -s < examples/commands/copy.json
```

A target the policy does not allow is refused before rclone runs. Output of a run on
1 December 2026 with the published image of release 0.1.4 (rclone 1.68.2,
Mosquitto 2.1.4), copied unchanged:

```text
trailtransfer/worker-01/jobs/deny-1/status {"event_type":"status","job_id":"deny-1","worker_id":"worker-01","status":"rejected","detail":"target \"s3-demo:other-bucket\" is not under any allowed_targets entry","timestamp":"2026-12-01T19:56:20Z"}
```

The refusal is a sealed record too, and nothing was created on the S3 server.

The full walkthrough with a failed job, a status query, journal verification with a
tampered copy, and broker authentication with an ACL is in the repository:
[How to trigger rclone transfers using MQTT](https://github.com/RainerGewalt/trailtransfer/blob/main/docs/how-to-trigger-rclone-transfers-using-mqtt.md)

## What this does not show

- The run is from release 0.1.4. Release 0.2.0 adds opt-in MQTT over TLS; see its
  [release notes](https://github.com/RainerGewalt/trailtransfer/releases/tag/v0.2.0).
- The transfer path itself is rclone's own transport for the remote. TrailTransfer
  adds no encryption of its own.
- The journal detects edits inside the file. It does not detect a cut-off end or a
  replaced journal without an anchor outside the file.
- Status: evaluation. The tool has been tested by its author only.

## Is this the right tool?

| You need | Consider |
| --- | --- |
| Remote-triggered rclone jobs on hosts you do not want to open for inbound connections, with a local allowlist and a record of every outcome | TrailTransfer |
| Scheduled transfers on one host | cron or a systemd timer with rclone; nothing to secure on the network |
| An authenticated remote-control API you already trust | `ssh host rclone …` with a restricted account, or `rclone rcd` with its own TLS and authentication options |
| Retries, resume or per-file proof | not TrailTransfer: a job runs at most once and the record holds counters, not file hashes |

See also the [other tools around industrial data]({{ '/tools/' | relative_url }}).
