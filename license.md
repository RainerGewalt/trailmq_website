---
layout: page
title: "Licensing & Usage"
seo_title: "TrailMQ Proprietary Evaluation License & Usage"
crumb: License
description: Plain-English TrailMQ evaluation license summary covering permitted local non-production use, restrictions and the current status of production licensing.
subtitle: TrailMQ is distributed under a proprietary evaluation license. The public package is free for local, non-production technical evaluation within the binding license terms.
updated: December 2026
permalink: /license/
last_modified_at: 2026-12-22
---

<div class="callout callout--accent">
  <span class="callout__ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg></span>
  <div><p><strong>This page is a plain-English summary, not the binding license.</strong> Review the <a href="https://github.com/RainerGewalt/TrailMQ/blob/master/LICENSE" target="_blank" rel="noopener">TrailMQ Proprietary Evaluation License</a> in the public repository before use.</p></div>
</div>

## Usage overview

| Usage type | License |
|------------|---------|
| Personal learning and local experimentation | Permitted under the evaluation license |
| Non-production technical evaluation, including a proof of concept | Permitted under the evaluation license |
| Demonstrating TrailMQ internally or to a prospective customer or partner | Permitted under the evaluation license |
| Production use | Requires a separately assessed TrailMQ production offering and written agreement |
| Commercial or customer-facing services | Separate written agreement required |
| Managed hosting or offering TrailMQ as a service | Separate written agreement required |
| Redistribution, sale or sublicensing | Not permitted without a separate agreement |
| Safety-related, life-safety or emergency-control use | **Excluded without exception** |

There is no production offering today.

## Intended purpose and excluded uses

Section 2 of the license, word for word:

<div class="callout callout--accent">
  <span class="callout__ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg></span>
  <div><blockquote>
    <p>TrailMQ Evaluation Preview is intended solely for local, non-production technical evaluation. It is not intended for production operation, safety-related functions, life-safety systems, emergency control, or use where failure could directly result in injury, physical damage, or interruption of critical operations. Production use requires a separately assessed TrailMQ production offering and written agreement.</p>
    <p>This is a statement of intended purpose, not only a limit on permission. No part of this repository, its documentation, its scenarios, its screenshots, or any other TrailMQ publication should be read as a representation that the Evaluation Preview is suitable for controlling, protecting, supervising, or interlocking a physical process, a machine, a vehicle, a building system, or any operation in which people or property can come to harm.</p>
    <p><strong>The safety-related exclusion in this section is absolute.</strong> Unlike the restrictions in section 3, it is not lifted by a commercial agreement for the Evaluation Preview; a safety-related deployment would require a different product, separately assessed for that purpose.</p>
  </blockquote></div>
</div>

The backend and frontend are delivered as proprietary Docker images. Their source is not included in the public distribution.

## What is included in the evaluation

The TrailMQ {{ site.product_version }} public distribution provides a self-hosted evaluation stack:

**Backend**
- MQTT broker with TLS (port 8883) and WebSocket transport
- Two-gate role plus namespace/topic policy enforcement
- Attributed MQTT decision records for refusals, and for allowed publishes where message evidence is enabled
- A separate hash-linked system/action chain with an explicit validation scope
- Authenticated evaluation users and roles
- Connected client visibility
- Queue state and dead-letter visibility
- REST API at `/api/v1` for the functions documented by the public recipe

**Frontend**
- Review-first React Preview served at `/trailmq/`
- Overview, Access, Clients and Activity surfaces
- REST API and configuration workflow for operational changes

**Deployment**
- Docker Compose setup via GitHub deployment repository
- `./trailmq quickstart` with local certificate and evaluation credential generation
- Self-hosted — no cloud dependency, no telemetry

The system/action integrity check does not cover the separate MQTT message-evidence store, including publish and subscribe refusals. The Preview is not a payload browser, and counters alone are not subscriber-delivery proof.

The evaluation package is intended for local, non-production technical evaluation. Demo certificates and generated users are not deployment-ready. Production, commercial, managed-hosting, redistribution and customer-facing use require a separate written agreement.

## Use beyond evaluation

Today the evaluation license is the only license, and it permits local, non-production evaluation. There is no production licence offer, no price list, no edition and no service commitment, and none is implied by this page.

How developers may use TrailMQ beyond evaluation is an open question for the project. If you would use TrailMQ in a project of your own, say what you would build and what stops you today, in an [evaluation report](https://github.com/RainerGewalt/TrailMQ/issues/new?template=evaluation-report.yml){:target="_blank" rel="noopener"} (a public GitHub issue) or by email to [contact@trailmq.com](mailto:contact@trailmq.com). Those answers shape that decision. They do not change your rights, and no SLA, support package, validation deliverable or production right is granted by the public evaluation license or by this website summary.

## Support

Support is best effort from the maintainer: issues and emails are read and answered, without a guaranteed response time, support contract or SLA. There is no paid support.

## Why the evaluation boundary?

The public package answers technical-fit questions locally, before anyone has to trust anything: run it, trigger your own denial and read the record. Three statements stay separate on this site: *you may use it* is what the license says; *it was tested for this* is what the documented scenarios and the [reproducible proof](https://github.com/RainerGewalt/TrailMQ/blob/master/docs/why-was-my-mqtt-access-denied.md){:target="_blank" rel="noopener"} show; *you get support* is a commitment nobody has made. The boundary around production, commercial, hosted and redistributed use stays in place until the license changes.

## Getting started

**GitHub repository (deployment)** — [github.com/RainerGewalt/TrailMQ](https://github.com/RainerGewalt/TrailMQ){:target="_blank" rel="noopener"}

**Binding license** — [TrailMQ Proprietary Evaluation License](https://github.com/RainerGewalt/TrailMQ/blob/master/LICENSE){:target="_blank" rel="noopener"}

**Docker Hub images**

- [rainergewalt/trailmq-backend](https://hub.docker.com/r/rainergewalt/trailmq-backend){:target="_blank" rel="noopener"}
- [rainergewalt/trailmq-frontend](https://hub.docker.com/r/rainergewalt/trailmq-frontend){:target="_blank" rel="noopener"}

<div class="doc-cta">
  <h3>Would you use TrailMQ in your own project?</h3>
  <p>Tell us what you would build and what stops you today. Your answer informs that decision; it does not change your rights.</p>
  <div class="actions">
    <a href="https://github.com/RainerGewalt/TrailMQ/issues/new?template=evaluation-report.yml" target="_blank" rel="noopener" class="btn btn--primary">Write an evaluation report</a>
    <a href="mailto:contact@trailmq.com" class="btn btn--outline" style="color:#fff;border-color:rgba(255,255,255,0.3)">contact@trailmq.com</a>
    <a href="https://github.com/RainerGewalt/TrailMQ" target="_blank" rel="noopener" class="btn btn--outline" style="color:#fff;border-color:rgba(255,255,255,0.3)">View on GitHub</a>
  </div>
</div>
