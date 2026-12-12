---
layout: page
title: "Why OPC UA NodeIds and namespace indexes change after a restart"
seo_title: "OPC UA NodeId and Namespace Index Stability · TrailMQ"
crumb: "NodeId and namespace stability"
description: "An OPC UA server may return a different namespace index for the same node after a restart. What the specification guarantees to stay stable, what may change, and how a client should identify a node."
subtitle: "Only part of a NodeId is promised to persist. A client that compares raw NodeIds across a restart will report changes that did not happen, and miss the one that did."
permalink: /opc-ua-nodeid-namespace-stability/
updated: December 2026
last_modified_at: 2026-12-12
faq:
  - q: "Does an OPC UA NodeId stay the same across a server restart?"
    a: "The identifier and its namespace URI are meant to persist, but the numeric namespace index is not. OPC 10000-3 says a server may change the namespaceIndex element of a node with future sessions, and a client shall not assume it will not change."
  - q: "What is the difference between a namespace index and a namespace URI?"
    a: "The index is a position in the server's NamespaceArray, which can differ between sessions. The URI is the stable identifier of the namespace. To identify a node across restarts, resolve the index to its URI through the NamespaceArray and compare by URI and identifier."
  - q: "Which namespace index is the OPC UA namespace?"
    a: "Index 0 is reserved for the OPC UA namespace (http://opcfoundation.org/UA/) and index 1 for the local server. Indexes above 1 are server-specific and may move."
  - q: "How is a client told when the address space changes?"
    a: "A server that supports it issues a GeneralModelChangeEvent and increments the NodeVersion of the changed node. A server is not required to support these, so a client cannot rely on being notified and should also compare on reconnect."
---

A common surprise when integrating an OPC UA server: after a firmware or project
update the server comes back, the client reconnects, and suddenly "everything looks
different" — or nothing looks different when it should. The cause is that a NodeId is
not one stable string. Only part of it is promised to persist.

This page explains what the OPC UA specification guarantees, with the relevant
clauses, so that a comparison across a restart reports the real changes and no false
ones. It is background for the walkthrough
[How do I detect changes in an OPC UA server's interface?]({{ '/opc-ua-interface-change-detection/' | relative_url }}).

## A NodeId has three parts, and they are not equally stable

A NodeId is written like `ns=3;s=Plant.Line01.Extruder01.Temp`. It carries a namespace
index (`ns=3`), an identifier type (`s` for string here), and the identifier itself
(`Plant.Line01…`).

OPC 10000-3 (Address Space Model), section 5.2.2, states that a server
"shall persist the identifierType and identifier NodeId elements of a Node … as well
as the Namespace Uri which the namespaceIndex NodeId element references." In the same
section: "A Server may change the namespaceIndex NodeId element of a Node with future
Sessions," and "a Client shall not assume the namespaceIndex will not change."

So three things are meant to be stable — the identifier type, the identifier, and the
namespace **URI** — and one is explicitly not: the namespace **index**.
(Reference: [OPC 10000-3, 5.2.2](https://reference.opcfoundation.org/Core/Part3/v105/docs/5.2.2).)

## The index is only a position in a table

The namespace index is a position in the server's NamespaceArray. OPC 10000-3,
section 8.2, puts it plainly: "The numeric values used to identify namespaces
correspond to the index into the NamespaceArray." Index 0 is the OPC UA namespace
(`http://opcfoundation.org/UA/`); the namespace URI "is case sensitive."

OPC 10000-5 (Information Model), section 6.3.1, describes the NamespaceArray on the
Server object: "Index 0 is reserved for the OPC UA namespace, and index 1 is reserved
for the local Server." It then sets the rules that explain the restart surprise:

- "The Server shall not modify or delete entries of the namespace table while any
  client has an open session to the Server, because clients may cache the namespace
  table." So within one session the indexes hold.
- "It is recommended that Servers not change the indexes of the namespace table but
  only add entries." A recommendation, not a requirement.
- "Nevertheless, it might not always be possible for Servers to avoid changing indexes
  in the namespace table." Which is why it happens after an update.
- "Clients that cache NamespaceIndexes of NodeIds should always check when starting a
  session" whether the mapping still holds.

(Reference: [OPC 10000-5, 6.3.1](https://reference.opcfoundation.org/Core/Part5/v105/docs/6.3.1)
and [OPC 10000-3, 8.2](https://reference.opcfoundation.org/Core/Part3/v105/docs/8.2).)

## What this means for comparing an address space

Put together, a reliable identity for a node across restarts is **namespace URI plus
identifier** (with its node class and data type), not the raw `ns=…` NodeId:

- Compare by **URI**, not by index. Read the NamespaceArray at the start of each
  session and translate every index to its URI before comparing. The same node can be
  `ns=2;s=Plant.Line01…` before an update and `ns=3;s=Plant.Line01…` after it; by URI
  it is unchanged.
- Do not rely on **browse order**. The references returned by a Browse are a set; the
  specification does not promise a stable order, so a comparison that is sensitive to
  order reports changes that are not real.
- A **new or retyped variable** is the change that matters. It is invisible to a
  client that simply re-creates its old subscriptions, because it only asked for the
  nodes it already knew.

## Being told about a change, versus finding it

Two mechanisms let a server announce a change. OPC 10000-3, section 9.32, defines the
NodeVersion property — "Every time a ModelChangeEvent is issued for a Node, its
NodeVersion shall be changed" — and the GeneralModelChangeEventType, which "contains
information about the Node that was changed and the action that occurred … (e.g. add a
Node, delete a Node, etc.)." The same section adds that "A Server shall support both
the ModelChangeEvent and the NodeVersion Property or neither."

Because a server may support neither, a client cannot depend on being notified. The
robust approach is to also compare the address space on every reconnect, and to record
what was found. To resolve a known browse path to the current NodeId after the indexes
have moved, OPC 10000-4, section 5.9.4, provides TranslateBrowsePathsToNodeIds; "one
purpose of this Service is to allow programming against type definitions."

(References:
[OPC 10000-3, 9.32](https://reference.opcfoundation.org/Core/Part3/v105/docs/9.32),
[OPC 10000-4, 5.9.4](https://reference.opcfoundation.org/Core/Part4/v105/docs/5.9.4).)

## What this page does not claim

- It does not cover NodeSet2 files. Those are compared without a running server; see a
  NodeSet diff such as the
  [CESMII NodeSet Utilities](https://github.com/cesmii/CESMII-NodeSet-Utilities).
- It is a reading of the specification clauses linked above, not a substitute for
  them. Where a server deviates from the recommendations, its own behaviour governs.
- Quoted text is from the OPC Foundation online reference (version 1.05) at the URLs
  given; section numbers can shift between specification versions.

If you want to see this in a run you can repeat, the walkthrough
[How do I detect changes in an OPC UA server's interface?]({{ '/opc-ua-interface-change-detection/' | relative_url }})
records a restart where the namespace moves from index 2 to 3 and two variables are
added, and shows which of those a comparison by URI reports.
