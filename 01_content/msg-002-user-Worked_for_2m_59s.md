<!--
chat: Universal Engineering Orchestration Architecture
msg: 2 of 37
role: user
model: kimi-k3.1-pro
section: content
chars: 71389
-->

Worked for 2m 59s

### Designing the Agentic SDLC ecosystem as one complete developer environment

I understand the distinction now. You're not trying to build a better feature-development workflow. You're trying to build an intelligent engineering environment that understands what a developer is trying to accomplish and automatically assembles the right engineering capabilities to accomplish it.

That is a much bigger objective.

A developer should be able to open a repository and say:

* "Understand how authentication works in this application."

* "Why is this API becoming slow?"

* "Can we improve the architecture of this module?"

* "I want to experiment with a different database."

* "This implementation is incomplete. Continue from where it is."

* "Review this pull request."

* "Upgrade the dependencies and resolve compatibility issues."

* "Explore whether we should split this service into microservices."

* "Find why this test is flaky."

* "Bring this codebase up to production quality."

* "Document the complete execution flow."

* "I want to understand how this repository is structured before changing anything."

The developer should not need to know:

* Which repository owns the functionality.

* Which skill needs to be activated.

* Which MCP server provides the tool.

* Whether to use a particular workflow.

* Whether to invoke Nexum, a skill pack, a Mod, or the Kit.

* Whether the task should use TDD, architecture review, research, or a prototype workflow.

The harness should determine those things.

The developer provides intent. The engineering environment discovers context, selects capabilities, chooses an appropriate workflow, executes the work, verifies the result, and reports what happened.

And one principle is especially important:

Engineering governance must guide work, not become unnecessary friction that prevents legitimate work.

A developer asking for an explanation shouldn't have to create a specification. A developer investigating a production issue shouldn't have to complete a feature workflow. A developer improving an existing implementation shouldn't have to pretend they are starting from zero.

We should design around that principle.

### 1\. The fundamental problem with the current architecture

I found an important issue in your current Kit that directly relates to your requirements.

The current [`WORKFLOWS.md`](https://github.com/shubhamtaywade82/agentic-sdlc-kit/blob/main/docs/workflows/WORKFLOWS.md?utm_source=chatgpt.com) defines:

```ts
type WorkflowMode =
  | 'app'
  | 'feature'
  | 'fix'
  | 'refactor'
  | 'review';
```

It also explicitly states:

> The user declares the mode; the Kit does not infer it.

This is a fundamental limitation for the platform you're describing.

Think about what happens when a developer says:

"Explore the existing architecture and tell me why the service layer has become difficult to maintain."

The environment should automatically understand:

* This is primarily an architecture investigation.

* Existing repository knowledge is needed.

* The relevant skills and code-intelligence provider should be selected.

* Existing architectural patterns and ADRs should be examined.

* The findings should be evidence-backed.

* The output should be an architectural assessment with recommendations.

* No code changes are necessary unless separately requested.

It should not force this request into `feature`, `fix`, `refactor`, or `review`.

The same applies to hundreds of other development activities.

There is another important problem: the current architecture has separate routing implementations in different components. For example, the Rails pack has its skill router and MCP server, while Node Agent Skills has its own cross-pack router. CI Agent also has a task router.

These are useful capabilities, but they are not yet a unified cross-ecosystem capability-discovery mechanism.

Finally, Agentic Mods documents that its `workflow-conductor` and `tdd-conductor` currently reimplement workflow concepts that exist in the Kit. That needs to change.

Sources: [Kit workflow contract](https://github.com/shubhamtaywade82/agentic-sdlc-kit/blob/main/docs/workflows/WORKFLOWS.md?utm_source=chatgpt.com), [Mods architecture](https://github.com/shubhamtaywade82/agentic-mods/blob/main/docs/architecture.md?utm_source=chatgpt.com), [Rails pack](https://github.com/shubhamtaywade82/agentic-rails-pack?utm_source=chatgpt.com), [Node skills](https://github.com/shubhamtaywade82/node-agent-skills?utm_source=chatgpt.com).

### The architectural correction

We should introduce a general-purpose work orchestration capability above the existing workflow engines.

Developer intent

Natural language, code, logs, tickets, PRs, files, screenshots, existing work

Universal engineering intake and context discovery

Understand the request, inspect repository state, discover constraints and available capabilities

Intent and capability router

Choose suitable knowledge, tools, specialist agents, autonomy and verification

Explore and understand

Codebase, architecture, research, debugging

Design and experiment

Architecture, RFCs, POCs, spikes, benchmarks

Build and improve

Features, fixes, refactoring, migrations, optimization

Maintain and deliver

Reviews, CI, releases, incidents, operations

Shared governance, execution and evidence

Adaptive workflow · agent execution · verification · memory · audit trail

Useful engineering outcome

Answer, investigation, design, experiment, patch, tests, documentation, PR or release

This is the direction I recommend. The Kit becomes the governance and orchestration foundation, but developers interact with the environment naturally rather than interacting with a particular CLI or repository.

### 2\. First, understand every kind of work a developer performs

We should not design a router around five workflow modes. We should identify the actual work that happens in software engineering.

Here is the capability taxonomy I would use.

### A. Understanding and codebase exploration

Essential foundation

A developer frequently needs to understand a system before deciding what to change.

The environment should support:

| Activity                  | Expected capability                                                        |
| ------------------------- | -------------------------------------------------------------------------- |
| Codebase exploration      | Understand folders, packages, modules and responsibilities                 |
| Code explanation          | Explain existing implementations and execution paths                       |
| Request tracing           | Trace an API from entrypoint through its dependencies                      |
| Dependency exploration    | Find callers, consumers and upstream/downstream dependencies               |
| Architecture discovery    | Identify the actual architectural structure                                |
| Pattern discovery         | Find existing patterns and conventions in use                              |
| Documentation exploration | Search README files, ADRs, design documents and internal guides            |
| Git history analysis      | Understand why a particular implementation exists                          |
| Monorepo exploration      | Map workspaces, packages and internal dependencies                         |
| Repository comparison     | Compare multiple implementations and identify differences                  |
| Technical debt discovery  | Identify duplication, coupling, excessive complexity and maintenance risks |
| Ownership discovery       | Find which component or package owns a behavior                            |

Example:

"Explain how our Rails application's authentication works."

The harness should discover the Rails stack, load relevant Rails skills, use Rails Flow Explorer, trace controller → middleware → service → model interactions, examine authentication configuration and tests, and explain the result with evidence.

No feature plan. No artificial TDD workflow. No source-code modifications.

This is a complete and legitimate developer task.

### B. Requirements and product discovery

This involves much more than asking questions before developing a feature.

| Activity                    | Expected capability                                   |
| --------------------------- | ----------------------------------------------------- |
| Idea exploration            | Turn rough thoughts into a problem statement          |
| Requirement elicitation     | Identify missing information                          |
| Requirement analysis        | Find ambiguity, conflicts and dependencies            |
| Feasibility analysis        | Assess technical and operational feasibility          |
| Acceptance criteria         | Define observable outcomes where needed               |
| Scope discovery             | Establish what is included and excluded               |
| Requirement traceability    | Track intent through design, implementation and tests |
| Existing requirement review | Identify outdated or contradictory specifications     |
| Change impact analysis      | Understand consequences of changed requirements       |
| Prioritization              | Identify the most valuable next work                  |

The system should not force a full PRD for every change.

A minor API fix might need two acceptance criteria. A new platform initiative might require a complete product brief and technical architecture.

### C. Architecture and system design

This should become one of the strongest integrated capabilities.

| Activity                     | Expected capability                                        |
| ---------------------------- | ---------------------------------------------------------- |
| Existing architecture review | Assess actual system boundaries                            |
| Architecture visualization   | Generate accurate diagrams from repository evidence        |
| Dependency analysis          | Identify coupling and circular dependencies                |
| Domain modeling              | Understand entities, responsibilities and bounded contexts |
| API design                   | Define REST, GraphQL, RPC and event contracts              |
| Database design              | Schema, migrations, indexing and transaction boundaries    |
| Distributed system design    | Messaging, retries, idempotency and consistency            |
| Security architecture        | Threat modeling, trust boundaries and attack surfaces      |
| Performance architecture     | Bottleneck analysis and resource planning                  |
| Architecture improvement     | Reduce coupling, duplication and complexity                |
| Build-versus-buy             | Compare technologies and alternatives                      |
| ADR management               | Record and revisit architectural decisions                 |
| Architecture migration       | Create incremental migration and rollback plans            |

One particularly important distinction:

The system should understand the difference between how the architecture is documented and how the code actually works.

It should derive architectural facts from source, configuration, dependency graphs, tests, runtime telemetry where available, and Git history.

Rails Flow Explorer should become one provider for this type of repository intelligence, not an isolated tool.

### D. Design and experimentation

This is an area where we should explicitly accommodate non-production work.

| Work type               | Expected behavior                                    |
| ----------------------- | ---------------------------------------------------- |
| Technical research      | Investigate alternatives and produce evidence        |
| Spike                   | Test one technical uncertainty                       |
| POC                     | Produce a minimal demonstrable implementation        |
| Prototype               | Explore an interaction, API or design                |
| Benchmark               | Compare alternatives using reproducible measurements |
| Architecture experiment | Test an alternative boundary or dependency           |
| Migration experiment    | Validate migration feasibility                       |
| UX exploration          | Explore flows, wireframes and accessibility          |
| Technology evaluation   | Compare frameworks, libraries and infrastructure     |
| Risk investigation      | Explore uncertain failure conditions                 |

A POC should not be subjected to all the gates of a production release.

However, its result must not be confused with production-ready software.

I would introduce explicit work maturity labels:

`exploratory → experimental → validated → production-candidate → production`

These represent the intended maturity of the output, not rigid workflow states. A spike can be successful as a spike without becoming production software.

### E. Implementation and engineering improvement

This must cover more than feature development.

| Work type                     | Appropriate engineering approach                                   |
| ----------------------------- | ------------------------------------------------------------------ |
| New feature                   | Acceptance-driven implementation, usually TDD                      |
| Existing feature expansion    | Understand current implementation and extend it                    |
| Bug fix                       | Reproduce, diagnose, correct and regression-test                   |
| Refactoring                   | Characterize existing behavior and preserve it                     |
| Code cleanup                  | Remove unnecessary complexity and duplication                      |
| Performance optimization      | Measure baseline, optimize and compare                             |
| Security improvement          | Threat-aware implementation and security verification              |
| Dependency upgrade            | Compatibility analysis, upgrade and regression verification        |
| Framework migration           | Incremental migration with compatibility checks                    |
| API changes                   | Contract compatibility and consumer impact                         |
| Database migration            | Schema compatibility, backfill, rollback and deployment sequencing |
| Test improvement              | Improve coverage, reliability and test quality                     |
| Documentation improvement     | Synchronize docs with implementation                               |
| Build and tooling improvement | Improve compiler, build, CI and developer workflow                 |
| Technical debt reduction      | Prioritize and eliminate verified debt                             |

### F. Quality, delivery and operations

This is where the lifecycle must continue beyond code being written.

Code reviews, PR preparation, dependency scanning, release readiness, deployment planning, incident response, observability, SLOs, operational runbooks, postmortems and production feedback all belong in the same overall engineering environment.

The important part is that their evidence should connect.

For example:

An architecture change should connect to its ADR, implementation PR, verification, release, observed behavior and subsequent learning.

### 3\. The new operating model: intent-driven, adaptive engineering

I recommend four principles as the foundation.

### Principle 1 — Intent before workflow

The harness infers what the developer is asking for.

It should support multiple intents at once. For example:

"Investigate why this module has slow database queries, identify an architectural improvement, and implement the safest optimization."

This is simultaneously:

* Investigation.

* Performance diagnosis.

* Architecture assessment.

* Implementation.

* Regression verification.

It should not force the request into one workflow category.

The router should identify the primary objective, secondary objectives, constraints and likely capabilities.

### Principle 2 — Start at the developer's actual starting point

Work can start from any state.

Where a work session can begin

* New repository or greenfield idea.

* Existing, partially implemented functionality.

* Uncommitted changes in a developer's working tree.

* Existing specification, design or implementation plan.

* Open pull request or failed CI run.

* Production incident or bug report.

* Research findings or an existing prototype.

* Legacy application with little or no documentation.

The environment inspects the available state and joins the work at the appropriate point. It must preserve existing developer changes rather than automatically resetting or replacing them.

For example, a developer says:

"Continue improving this service."

The harness should inspect the existing branch, current diff, implementation, tests, architecture, recent commits and any existing work records. It should determine what has already been done and what remains.

It must not automatically initialize a new feature, rewrite requirements or discard the existing work.

### Principle 3 — Adaptive engineering discipline

TDD is an important engineering technique. It is not the universal lifecycle of every developer activity.

The environment should decide which verification strategy is appropriate.

| Task                       | Appropriate approach                                                       |
| -------------------------- | -------------------------------------------------------------------------- |
| New behavior               | Acceptance criteria and preferably Red → Green → Refactor                  |
| Bug fix                    | Reproduction and regression test                                           |
| Existing feature expansion | Understand current behavior, extend tests and implementation               |
| Refactoring                | Characterization/baseline tests, structural changes, behavior preservation |
| Code cleanup               | Focused checks and regression testing proportional to impact               |
| Architecture research      | Source evidence, dependency analysis and design alternatives               |
| POC                        | Isolated experiment and explicit success criteria                          |
| Performance optimization   | Benchmark baseline and comparative measurement                             |
| Documentation              | Documentation validation, link checks and accuracy against source          |
| Dependency upgrade         | Version compatibility and regression checks                                |
| Infrastructure change      | Plan validation, infrastructure tests and risk-based approvals             |
| Security fix               | Threat-specific regression tests and security verification                 |
| Production incident        | Diagnosis, containment, recovery and post-incident analysis                |

A refactor does not always need a newly written failing test. A research exercise needs no test suite. A POC should not be blocked because a full production acceptance specification doesn't exist.

But missing evidence must never be silently converted into passing evidence.

### Principle 4 — Governance based on risk, not ceremony

This is particularly important.

The environment should distinguish between three different things:

* Engineering guidance: standards, patterns, suggestions and best practices.

* Quality requirements: evidence needed to make a trustworthy completion claim.

* Authorization requirements: permission to perform consequential operations.

These must not be conflated.

For example, if a developer wants to inspect an architecture, proceed immediately. If the test suite is unavailable, allow investigation and report that limitation. If a small cleanup has no relevant acceptance specification, don't require one.

However, dropping a production database, exposing credentials, force-pushing shared history or deploying a production release are different matters. Appropriate authorization must remain enforced.

I recommend the following autonomy model:

| Level | Activity                                                   | Default behavior                                                     |
| ----- | ---------------------------------------------------------- | -------------------------------------------------------------------- |
| A0    | Read, inspect, search, explain                             | Proceed                                                              |
| A1    | Research, design, recommendations                          | Proceed                                                              |
| A2    | Reversible local source/documentation changes              | Proceed within task scope                                            |
| A3    | Broad architectural, migration or cross-repository changes | Inspect, plan and obtain approval when material decisions require it |
| A4    | External or consequential operations                       | Explicit authorization according to policy                           |

These are action permissions, not task types.

A task can progress through A0, A1 and A2 without requiring the developer to manually change workflows. An individual action requiring higher authorization can be paused without blocking unrelated work.

A missing optional capability should cause graceful degradation, not an unnecessary system-wide block. A real security violation must still be denied.

### 4\. Introduce a universal Work Context

I would make this the most important new contract in the ecosystem.

Today, different components understand different aspects of the task. One understands a feature, another understands an agent mission, another remembers past observations, and another routes skills.

We need one shared representation of what is happening.

I suggest a new versioned contract named `WorkContext`, accompanied by `WorkRequest`, `CapabilityDescriptor`, `WorkPlan` and `EvidenceEnvelope`.

A conceptual structure:

```ts
interface WorkRequest {
  id: string;

  // Original user input, attachments and referenced artifacts.
  request: {
    text: string;
    inputs: InputReference[];
    desiredOutcome?: string;
  };

  // Inferred rather than necessarily user-selected.
  intent: {
    primary: string;
    secondary: string[];
    confidence: number;
    explanation: string;
  };

  scope: {
    repositories: RepositoryReference[];
    paths?: string[];
    workItemIds?: string[];
  };

  constraints: {
    maturity?: "exploratory" | "experimental"
      | "validated" | "production-candidate" | "production";
    autonomyCeiling?: string;
    requiredStandards?: string[];
    budget?: ExecutionBudget;
  };
}

interface WorkContext {
  requestId: string;

  repositoryState: RepositorySnapshot[];
  existingArtifacts: ArtifactReference[];
  projectStandards: StandardReference[];
  architectureContext: ArchitectureReference[];
  relevantMemory: MemoryReference[];
  selectedCapabilities: CapabilityReference[];

  currentProgress: WorkProgress;
  limitations: ContextLimitation[];
}

interface WorkPlan {
  id: string;
  requestId: string;

  // Optional, adaptive task graph.
  tasks: WorkTask[];

  verification: VerificationProfile;
  approvalRequirements: ApprovalRequirement[];
  expectedArtifacts: ExpectedArtifact[];
}

interface EvidenceEnvelope {
  id: string;
  requestId: string;

  type: string;
  source: string;
  repository?: string;
  revision?: string;
  fingerprint?: string;

  result: unknown;
  limitations: string[];
  recordedAt: string;
}
```

This is a conceptual API design, not a proposal to copy these interfaces verbatim into production.

The actual contracts need strict versioning, schema validation, backward compatibility, stable identifiers, and clear ownership.

### Why this changes the architecture

It makes all developer activities first-class without making all of them feature runs.

A research task and a feature implementation can share:

* Repository identity.

* Work context.

* Skills and tools.

* Memory.

* Execution trace.

* Evidence collection.

* Progress reporting.

* Permission handling.

* Resumability.

But they can have different plans, execution strategies and completion criteria.

The existing feature workflow remains valuable. It simply becomes one workflow recipe supported by the general engineering orchestration layer.

### Separate work status from work maturity

We should also avoid combining task status and delivery maturity.

For example:

| Work status         | Meaning                                                        |
| ------------------- | -------------------------------------------------------------- |
| Proposed            | Work identified, not yet accepted                              |
| Ready               | Context and prerequisites understood                           |
| Active              | Work underway                                                  |
| Waiting             | Requires external information or approval                      |
| Partially completed | Some useful results exist                                      |
| Completed           | The intended outcome has been achieved and accurately verified |
| Abandoned           | Intentionally stopped with a recorded reason                   |
| Failed              | The work could not be completed                                |

Separately:

| Maturity             | Meaning                                  |
| -------------------- | ---------------------------------------- |
| Exploratory          | Understanding and evidence gathering     |
| Experimental         | Testing a hypothesis                     |
| Validated            | Approach tested against defined criteria |
| Production candidate | Prepared for production review           |
| Production           | Released or operating in production      |

A POC can be `completed` at experimental maturity. That is a successful result, not an incomplete feature.

A production implementation can remain `partially completed` when important verification is missing.

This distinction prevents the platform from making misleading completion claims.

### 5\. The capability discovery and routing system

This is the mechanism that makes the individual repositories useful together.

I would introduce a central Engineering Capability Registry and Resolver.

It must discover capabilities, not just repositories.

For example, installing a Rails skill pack does not mean the harness should load every Rails skill on every request. It should identify which skill, scanner, code-intelligence provider or tool is relevant.

### Capability descriptors

Every capability should declare:

| Attribute          | Purpose                                                     |
| ------------------ | ----------------------------------------------------------- |
| ID and version     | Unique identity and compatibility                           |
| Intent coverage    | What kinds of work it supports                              |
| Stack coverage     | Rails, React, Node, Python, etc.                            |
| Capability type    | Skill, tool, agent, scanner, knowledge provider or executor |
| Inputs and outputs | Structured contracts                                        |
| Preconditions      | What must exist before use                                  |
| Permissions        | Read/write/execute/network scope                            |
| Trust level        | Reviewed, trusted or unreviewed                             |
| Evidence output    | What it can prove                                           |
| Availability       | Installed, reachable and operational                        |
| Fallback           | Alternative when unavailable                                |
| Provenance         | Origin and immutable version reference                      |

Example:

```yaml
id: rails.flow-analysis
version: 1.0.0

kind: code-intelligence-provider

intents:
  - codebase-exploration
  - architecture-review
  - debugging
  - impact-analysis
  - refactoring

stacks:
  - ruby
  - rails

inputs:
  - repository
  - source-path
  - symbol

outputs:
  - dependency-graph
  - execution-path
  - impact-report

permissions:
  filesystem:
    read: repository

trust:
  level: reviewed

evidence:
  required:
    - source-location
    - confidence
    - analysis-limitations
```

The registry should be machine-readable, validated and versioned. It should also differentiate a capability that exists from one that has actually been tested successfully.

### How routing should work

Input

"Improve the architecture of this Rails API."

Context discovery

Identify Rails, project conventions, existing ADRs, dependencies, git changes and available analysis providers.

Capability resolution

Select Rails architecture skills, relevant design patterns, Rails Flow Explorer and memory.

Execution strategy

Start with read-only architecture discovery and impact analysis. Produce findings and recommendations before making changes.

Conditional next step

The developer requests implementation. The harness then creates an appropriate change plan, delegates work if needed, and applies focused verification.

Result

Evidence-backed architecture report, recommended design, and optionally an implemented and verified improvement.

Notice that implementation is not forced merely because the developer asked for an architectural assessment.

The routing system should be capable of changing direction during work. Investigation might reveal a bug, a security problem or a missing requirement. The harness should recognize that and adapt the work plan.

It should also avoid spawning several specialist agents for every simple request. The minimum sufficient capability set should be selected.

### 6\. How your existing repositories should work together

This is the integration map I would establish.

| Repository/component    | Permanent responsibility                             | What it should expose                                                                        |
| ----------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| agentic-sdlc-kit        | Central work orchestration and governance authority  | Work contracts, lifecycle recipes, task routing, policy decisions, evidence and verification |
| nexum                   | Execution and autonomous engineering runtime         | Agent execution, delegation, task DAGs, sandbox, checkpoints and recovery                    |
| agentic-mods            | Agent-host integration and interaction layer         | Hooks, controls, contextual UI, capability adapters and approval interactions                |
| agent-memory-kit        | Persistent engineering memory                        | Observations, decisions, reviewed lessons, retrieval and context                             |
| ci-agent                | Continuous integration and pull request intelligence | Review findings, failure diagnosis, draft remediation and improvement scans                  |
| agentic-rails-pack      | Ruby/Rails domain expertise                          | Skills, patterns, analysis routing and Rails tooling                                         |
| node-agent-skills       | Node.js/TypeScript domain expertise                  | Skills, patterns, cross-pack routing and engineering knowledge                               |
| react-agent-skills      | React/frontend domain expertise                      | Frontend architecture, UI engineering, testing and performance knowledge                     |
| rails-flow-explorer     | Rails code intelligence                              | Execution flows, source locations, graph and impact evidence                                 |
| engineering-workflows   | Reusable deterministic CI workflows                  | CI, security and repository audit workflows                                                  |
| npm-release-kit         | npm release authority                                | Validated build, publication and provenance                                                  |
| ollama-sdk              | Model connectivity and inference integration         | Model transport, structured-output and provider adapters                                     |
| operator-persona-skills | Decision and execution style guidance                | Context-appropriate working approaches                                                       |

Additional repositories registered as ecosystem consumers or supporting components should follow the same capability contract rather than inventing their own integration protocol.

### The ownership rules must be strict

There should be exactly one authoritative owner for each kind of state.

| State                                                     | Authority                                       |
| --------------------------------------------------------- | ----------------------------------------------- |
| Work intent, lifecycle, approvals and governance          | Kit                                             |
| Execution process, agent sessions and runtime checkpoints | Nexum                                           |
| Shared durable engineering memory                         | Agent Memory Kit                                |
| Host interaction and approval presentation                | Agentic Mods or another host adapter            |
| Code-analysis evidence                                    | Relevant code-intelligence provider             |
| Domain-specific knowledge                                 | Skill packs                                     |
| CI and PR findings                                        | CI Agent, reported into the work evidence model |
| Release publication                                       | npm-release-kit                                 |

For example, Nexum should report that its agent completed an execution step. The Kit decides whether that step satisfies the relevant work requirements.

Memory can inform the decision, but recalled memory must never become an authoritative substitute for policy.

Likewise, a skill can recommend a pattern, but it cannot independently declare a work item completed.

This also means Agentic Mods should stop independently owning workflow and TDD state transitions. It should present and invoke the authoritative operations.

### The important integration is a shared contract, not direct repository dependencies

We should avoid a spiderweb in which every repository imports every other repository.

Use the Kit contracts as the common language, and expose components through adapters.

```text
                     AI HOST / HUMAN
                           |
                    Host Adapter Layer
                           |
                   Work Request Interface
                           |
                 Capability Resolver
                           |
                   Agentic SDLC Kit
                    /    |    |    \
                   /     |    |     \
             Nexum   Memory  Code    Skills
              |       Kit   Intel    Packs
              |              |
          Execution          RFE
              |
         Work Evidence
              |
          Kit Journal
              |
       CI Agent / Release
              |
       Verified Outcomes
```

There can be direct communications where required, but those communications should carry versioned contracts and have explicit authority boundaries.

MCP is particularly useful as a host interoperability adapter. Its architecture provides tools, resources and prompts, with explicit host/client/server roles. It should not become the source of truth for lifecycle state or a replacement for internal typed contracts. [MCP architecture](https://modelcontextprotocol.io/specification/2026-07-28/architecture/index.mdx?utm_source=chatgpt.com) and [protocol overview](https://modelcontextprotocol.io/specification/2026-07-28/basic?utm_source=chatgpt.com).

### 7\. Multi-repository and monorepo intelligence

There is another problem that deserves its own subsystem: the developer often doesn't know which part of a large system they need to change.

They should not have to figure that out before using the environment.

Your ecosystem needs a Software and Component Intelligence Catalog.

This is inspired by Backstage's software catalog, which centralizes component ownership, relationships, documentation and tooling rather than treating every repository as an isolated project. [Backstage Catalog](https://backstage.io/docs/features/software-catalog/?utm_source=chatgpt.com). backstage.io +1

I would make it more deeply connected to AI engineering.

### What should the catalog know?

At the repository level:

* Repository purpose and technology stack.

* Monorepo versus standalone repository.

* Maintainers and ownership.

* Default branch, release policy and CI configuration.

* Existing engineering standards.

* Installed skills, tools and capabilities.

* Runtime and deployment environment.

At the package/component level:

* Package names and versions.

* Internal dependencies.

* Public interfaces.

* API consumers and producers.

* Shared database schemas.

* Events and message contracts.

* Test ownership.

* Build and release dependencies.

* Architectural boundaries.

At the engineering capability level:

* Available code-analysis providers.

* Relevant skill packs.

* Available MCP tools.

* Supported execution agents.

* Verification and security tools.

* Capabilities that are unavailable or unverified.

### Example

Consider a system with three repositories:

Commerce platform

Product workspace / overall engineering context

Rails API

Backend, PostgreSQL, domain logic

React app

UI, state, API integration

Node worker

Background jobs, events, queues

Shared dependency and architecture graph

API contracts · database ownership · events · consumers · CI · tests · version compatibility

A developer asks:

"Add an order cancellation feature."

The harness discovers that this crosses all three repositories.

It should automatically:

* Locate the canonical order domain in Rails.

* Identify API changes and compatibility requirements.

* Identify the frontend consumer and interaction.

* Identify any background worker or event handling.

* Select Rails, React and Node knowledge.

* Calculate the cross-repository impact.

* Construct a coordinated plan.

* Delegate bounded implementation tasks.

* Verify contracts and consumer compatibility.

* Produce linked engineering evidence.

This is much more powerful than running three independent feature workflows.

### A necessary distinction for the existing registry

Your ecosystem registry currently documents a curated subset of 22 public repositories, explicitly acknowledging that the GitHub account contains 197 public repositories.

That is an honest inventory boundary, but the long-term catalog must discover software components automatically, rather than depend exclusively on a manually curated repository list.

The catalog should have two different views:

* Ecosystem catalog: all known repositories, packages and their relationships.

* Capability catalog: what each discovered component can actually contribute to engineering work.

The registry should also record provenance, freshness and evidence for every discovered relationship.

### 8\. The adaptive workflow engine

Now we can address one of your most important requirements: the environment should not always follow the same lifecycle.

I would design workflows as composable recipes rather than fixed state machines.

GitHub Spec Kit already illustrates an important separation: extensions add capabilities, presets modify existing processes, workflows compose repeatable operations, and bundles combine a complete setup. These are useful ideas to adopt. [Spec Kit customization](https://github.com/github/spec-kit/blob/main/docs/guides/customization.md?utm_source=chatgpt.com). GitHub +1

OpenSpec's proposal, specs, design and tasks also provide a useful artifact model for substantial changes. [OpenSpec schema](https://openspec.dev/docs/schemas/spec-driven?utm_source=chatgpt.com). OpenSpec

But your workflow system should go further: it should infer which pieces are appropriate.

### Proposed workflow families

| Family      | Representative workflows                                          |
| ----------- | ----------------------------------------------------------------- |
| Understand  | Explore, explain, map, trace, compare                             |
| Investigate | Diagnose, debug, forensic investigation, root-cause analysis      |
| Research    | Technology research, feasibility, alternatives, risk assessment   |
| Design      | Architecture, UX, API, database, security, system design          |
| Experiment  | Spike, POC, prototype, benchmark, technical validation            |
| Develop     | New functionality, expansion, bug fixes, integration              |
| Improve     | Refactoring, cleanup, optimization, modernization                 |
| Validate    | Testing, quality analysis, security assessment, compatibility     |
| Document    | Technical documentation, ADRs, API docs, runbooks                 |
| Maintain    | Dependency updates, test maintenance, CI and tooling improvements |
| Review      | Code review, architecture review, design review, PR assessment    |
| Deliver     | Release preparation, packaging, deployment readiness              |
| Operate     | Observability, incident response, recovery, postmortems           |
| Learn       | Retrospectives, knowledge capture, process improvement            |

These are workflow families, not mandatory commands or exclusive modes.

A developer can move from investigation into a spike, then implementation, then review within the same work context.

### How the recipes should differ

Here are some concrete examples.

Example A — Existing architecture review

Read-only by default

* Discover repository structure and standards.

* Analyze dependencies and execution paths.

* Identify actual and intended architecture.

* Assess coupling, complexity, duplication and risks.

* Produce evidence-backed findings and recommendations.

No mandatory specifications, implementation or TDD.

Example B — Existing implementation improvement

Direct engineering flow

* Inspect existing code, conventions, tests and changes.

* Determine behavior and intended improvement.

* Establish relevant baseline checks.

* Make focused changes following existing standards.

* Run applicable tests and quality checks.

* Review the diff and report the result.

No new feature specification when the task does not need one.

Example C — Technical spike

Experimental

* Identify a technical uncertainty.

* Define a bounded hypothesis.

* Set success and failure criteria.

* Run an isolated experiment.

* Record measurements, limitations and findings.

* Recommend whether to proceed, change direction or stop.

No production release requirements. Clearly mark experimental artifacts.

Example D — Production feature

Structured delivery

* Understand the problem and acceptance criteria.

* Discover architecture and affected components.

* Create the appropriate design and implementation plan.

* Implement incremental changes with suitable tests.

* Verify behavior, integration and regressions.

* Run security and quality checks where relevant.

* Review, prepare the PR and obtain necessary approval.

* Record release and operational evidence.

Example E — Production incident

Operational response

* Understand symptoms and severity.

* Collect logs, metrics and deployment information.

* Trace potential causes and identify impact.

* Recommend or execute authorized containment.

* Verify recovery and record the incident timeline.

* Perform root-cause analysis and preventive improvements.

Prioritize safe restoration; don't introduce feature-development ceremony during an incident.

Notice that these recipes have different steps, but share the underlying execution and evidence infrastructure.

### Workflow composition

A complex task should be represented as a dependency graph.

For instance:

```mermaid
flowchart TD
    A["Understand request"] --> B["Inspect architecture"]
    B --> C["Analyze dependencies"]
    C --> D["Identify technical risks"]
    D --> E{"Approach"}
    E -->|Uncertain| F["Technical spike"]
    E -->|Understood| G["Design"]
    F --> G
    G --> H["Implementation"]
    H --> I["Verification"]
    I --> J["Independent review"]
    J --> K["Delivery preparation"]
    K --> L["Human release approval"]
```

This is a possible execution graph, not a compulsory sequence.

The router can skip irrelevant steps, execute independent tasks in parallel, revisit earlier steps when evidence changes, and request decisions when a genuinely consequential choice is reached.

### Inspiration from BMad: variable planning depth

BMad's documentation is useful here because it explicitly differentiates small quick-flow work from larger product-owner and architecture-led initiatives. It also states that architecture and UX design are not necessary for every small change. [BMad workflow routes](https://docs.bmad-method.org/start/walk-through-three-routes/?utm_source=chatgpt.com) and [UX/architecture planning](https://docs.bmad-method.org/plan/design-ux-and-architecture/?utm_source=chatgpt.com). BMad Method +1

I would adopt that philosophy without requiring developers to select the route.

The harness should select the depth.

### 9\. How a developer should actually experience this

The user-facing experience should be almost invisible from an orchestration perspective.

The developer interacts with their normal coding assistant, IDE or terminal.

They provide whatever information they have.

DEVELOPER

"Can you check whether this Rails service is unnecessarily complex and improve it?"

ENGINEERING ENVIRONMENT

"I inspected the service, its callers, the surrounding module and its existing tests.

I found duplicated validation logic, excessive coupling to two collaborators, and a slow database lookup.

The current implementation uses an established service pattern. I recommend preserving the public API and reducing the internal coupling.

I am checking the existing behavior and applicable tests before making the improvement."

ENGINEERING RESULT

Architecture findings

Completed

Code improvement

Completed

Regression verification

Passed

Public API compatibility

Verified

Production deployment

Not performed

No one needed to invoke a workflow, pick a skill, start an MCP service manually or mention the name of a particular repository.

There can still be optional advanced controls for developers who want to inspect the current plan, selected skills, agents, verification strategy or decisions.

But the default experience should be intent-driven.

### Context should be progressive, not overwhelming

The environment should not inject 50 skills and the entire memory database into every model request.

Use progressive context loading:

* Small always-available orchestration instructions.

* Detect repository and current developer context.

* Load relevant project rules and architecture context.

* Retrieve only relevant skills and patterns.

* Retrieve selected memory records.

* Invoke code-intelligence and specialist tools when necessary.

* Give execution agents only the context required for their task.

This is especially important for multi-agent orchestration. The shared work context must preserve the important decisions, while each delegate receives its own bounded context pack.

### 10\. How the components should communicate throughout the work

The common integration mechanism should be a combination of typed contracts, capability discovery, events and adapters.

I would introduce one shared work event stream with events such as:

```text
work.requested
work.intent.inferred
context.discovered
capability.selected
plan.created
task.started
task.progressed
approval.requested
approval.granted
artifact.changed
verification.executed
evidence.recorded
finding.created
task.completed
work.partially_completed
work.completed
learning.proposed
```

Every event should carry:

* Work ID and task ID.

* Repository and component identity.

* Actor or agent identity.

* Capability and version used.

* Timestamp.

* Input and output references.

* Relevant Git revision or working-tree fingerprint.

* Evidence references.

* Correlation and parent execution identifiers.

This creates a single traceable story across multiple repositories.

For example:

* The developer reports a bug.

* The router identifies the affected Rails service.

* The code-intelligence provider identifies callers and dependent tests.

* The Rails pack contributes applicable debugging and testing knowledge.

* Nexum investigates and implements a proposed correction.

* The Kit evaluates the verification result.

* CI Agent reviews the PR.

* Memory captures a useful proposed learning.

* A human makes any required merge or release decision.

This must work even when different parts of the execution happen in separate processes or coding-agent hosts.

A useful implementation boundary is:

* Typed SDK/API for first-party component communication.

* CLI for direct human and automation usage.

* MCP for compatible AI host integration.

* Versioned JSON events for cross-process observability and asynchronous handoffs.

* Explicit adapters for third-party tools.

The event stream is an audit and coordination mechanism, not another competing task-state database.

### 11\. What needs to change in the current repositories

Here is where I would focus the actual engineering work.

These are the existing problems I would not leave behind while creating the new architecture.

| Priority | Repository                        | Required change                                                                                               |
| -------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| P0       | Agentic SDLC Kit                  | Introduce universal work orchestration above the existing feature-centric workflow engine                     |
| P0       | Nexum                             | Ensure every governed task, including single-agent and recovery paths, passes through the governance boundary |
| P0       | Agentic Mods                      | Eliminate independent workflow/TDD authorities; become the host integration and UX adapter                    |
| P1       | Agent Memory Kit                  | Complete MEM-018/MEM-019 and implement the shared memory contract                                             |
| P1       | Agentic SDLC Kit                  | Introduce capability discovery, intent routing and adaptive workflow recipes                                  |
| P1       | Agentic SDLC Kit                  | Build the repository/package relationship catalog                                                             |
| P1       | Rails Flow Explorer               | Expose standardized, evidence-bearing repository intelligence                                                 |
| P1       | Rails, Node and React skill packs | Expose common skill and capability discovery contracts                                                        |
| P1       | CI Agent                          | Connect PR review and CI findings to the shared work/evidence model                                           |
| P2       | Engineering Workflows             | Make deterministic verification and delivery workflows discoverable                                           |
| P2       | npm-release-kit                   | Connect release preparation and publication evidence to delivery governance                                   |
| P2       | All host adapters                 | Automatically discover and expose compatible capabilities                                                     |

Some of this has already been started. For example:

* Kit's current workflow engine has feature, fix, refactor, review and app modes.

* Nexum has a merged completion-gate foundation, but [PR #130](https://github.com/shubhamtaywade82/nexum/pull/130?utm_source=chatgpt.com) identifies remaining completion-path defects.

* [Kit PR #363](https://github.com/shubhamtaywade82/agentic-sdlc-kit/pull/363?utm_source=chatgpt.com) is working on OpenCode policy enforcement.

* [Agent Memory Kit PR #16](https://github.com/shubhamtaywade82/agent-memory-kit/pull/16?utm_source=chatgpt.com) addresses durable review decisions and MEM-018 conformance.

* [Agentic Mods PR #46](https://github.com/shubhamtaywade82/agentic-mods/pull/46?utm_source=chatgpt.com) updates dependencies to Kit 2.8.0.

These should be treated as integration dependencies, not independent feature requests.

### 12\. The implementation roadmap I recommend

We should avoid a massive rewrite. We should evolve the ecosystem incrementally, preserving its working components.

### Ecosystem integration programme

Dependency-ordered roadmap

* Foundation and authority consolidation

    P0

    Establish ownership, eliminate conflicting completion paths, preserve user work, close critical governance gaps, and define common contracts.

    Deliverable: unified engineering authority model.

* Universal work orchestration

    Implement `WorkRequest`, `WorkContext`, `WorkPlan`, `WorkIntent`, adaptive verification profiles and the generic execution protocol.

    Deliverable: any developer request can enter the same orchestration environment.

* Automatic capability discovery and routing

    Connect skill packs, code intelligence, memory, agents, CI and host capabilities through machine-readable descriptors.

    Deliverable: automatic selection without naming tools or repositories.

* Adaptive workflows and developer activity coverage

    Introduce reusable recipes for exploration, research, design, spikes, POCs, implementation, maintenance, reviews and operations.

    Deliverable: appropriate processes without mandatory feature-development ceremony.

* Cross-repository execution

    Connect Nexum, Agentic Mods, Memory Kit, skill packs, RFE and CI Agent through their common contracts.

    Deliverable: multi-repository and multi-agent work with one coherent context and evidence model.

* Host portability and production readiness

    Prove real runtime interoperability, secure action controls, recovery, observability and release gates.

    Deliverable: verified support for every claimed host.

* Evaluation and continuous improvement

    Run representative engineering tasks across the complete ecosystem, compare against conventional workflows, and measure quality and overhead.

    Deliverable: measurable platform effectiveness.

### The first actual milestone

I would not attempt to implement every workflow immediately.

I would build a thin, working vertical slice across the repositories, proving these six scenarios:

| Scenario                      | What must work automatically                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| Understand existing code      | Repository discovery → relevant skills → code intelligence → evidence-backed explanation         |
| Fix an existing bug           | Diagnose → preserve existing work → select regression strategy → execute → verify                |
| Improve existing architecture | Discover patterns → architecture analysis → impact analysis → bounded improvement                |
| Create a POC                  | Understand uncertainty → isolate experiment → run → record results and maturity                  |
| Implement a feature           | Existing feature engine and suitable TDD workflow, without requiring explicit workflow selection |
| Review a pull request         | CI Agent → findings → verification evidence → shared work record                                 |

These six scenarios will expose architectural problems much more effectively than implementing dozens of new commands independently.

### How we should measure success

Don't judge success by the number of tools, skills, agents or workflows.

Measure the following:

| Metric                      | What it tells us                                            |
| --------------------------- | ----------------------------------------------------------- |
| Intent-routing accuracy     | Does the harness select the right type of work?             |
| Capability-routing accuracy | Does it select useful skills and tools?                     |
| Time to first useful result | Does the system help quickly?                               |
| Unnecessary blocking rate   | How often does governance interrupt legitimate work?        |
| Verification reliability    | Are completion claims supported by evidence?                |
| Regression escape rate      | Are changes breaking existing behavior?                     |
| Context efficiency          | Are the right resources selected without excessive context? |
| Recovery success            | Can an interrupted task resume correctly?                   |
| Cross-repository completion | Can coordinated changes be completed consistently?          |
| Developer acceptance        | Are the results useful and maintainable?                    |

For production outcomes, incorporate DORA's five software delivery metrics: change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate. [DORA metrics](https://dora.dev/insights/dora-metrics-history/?utm_source=chatgpt.com). dora.dev

For coding benchmarks, don't depend exclusively on SWE-bench Verified. OpenAI documented concerns about contamination in that benchmark and recommended more robust evaluation approaches. Your own held-out repository tasks are particularly important. OpenAI

### 13\. Instructions for the AI engineering agent

I recommend starting with an architecture and integration redesign inside the existing ecosystem, rather than immediately generating another independent project.

The first assignment should be to design the shared platform architecture and identify precisely what must be consolidated, extended or reused.

Here is the copy-ready assignment.

```text

# INITIATIVE: Universal Engineering Orchestration
## Parent programme: Agentic SDLC Ecosystem Integration

You are responsible for designing the next evolution of the existing Agentic SDLC ecosystem.

The objective is to transform the current collection of repositories, packages, skill packs, plugins, execution runtimes and developer tools into one integrated, intent-driven engineering environment.

This is NOT a feature-workflow enhancement.

It is a fundamental expansion of the developer experience and the ecosystem's execution architecture.

## 1. Product objective

A developer must be able to provide any legitimate software engineering request in natural language, provide files, logs, code, screenshots, tickets, PRs, research or existing implementation context, and receive appropriate engineering assistance.

The developer must NOT need to:

- Explicitly request a particular kit.
- Know which repository implements a capability.
- Activate a particular skill or plugin manually.
- Select a workflow mode.
- Know which MCP server provides a tool.
- Specify whether to use a specialist agent.
- Follow a mandatory Red-Green-Refactor cycle for every task.
- Create unnecessary specifications or implementation plans.

The environment must infer the request, discover its context, select the necessary capabilities, execute suitable work and report evidence.

The system must work for developers using coding agents as well as conventional development tools.

## 2. Canonical repositories to inspect

Inspect the existing default branches and active PRs of:

- agentic-sdlc-kit
- agentic-mods
- nexum
- agent-memory-kit
- ci-agent
- agentic-rails-pack
- node-agent-skills
- react-agent-skills
- rails-flow-explorer
- engineering-workflows
- npm-release-kit
- ollama-sdk
- ollama-client
- agentic-runtime
- operator-persona-skills
- claude-config
- local-workbench

Also identify the additional repositories and packages registered as consumers, providers or supporting infrastructure in the ecosystem registry.

Do not treat this list or the existing 22-repository registry subset as a complete inventory.

## 3. Critical architectural principles

A. One governance authority.

The existing Agentic SDLC Kit owns work lifecycle, policy, evidence acceptance, approvals and governed completion.

Do not create another workflow engine.

Nexum owns execution and agent-runtime state. It must not independently override governance decisions.

Agent Memory Kit owns shared durable memory.

Agentic Mods owns host integration and UX, not a competing lifecycle engine.

Skill packs provide domain knowledge, not competing governance.

CI Agent provides CI and PR capabilities and reports its findings to the common work/evidence model.

B. Intent-driven execution.

Design automatic intent and capability routing.

Support multiple related intentions in a single request.

Permit workflow composition and replanning.

C. Adaptive engineering discipline.

Do not apply TDD indiscriminately.

Select verification according to actual task type, behavior change, risk and available evidence.

Support skipping irrelevant stages without fabricating success.

D. Preserve developer autonomy.

Safe exploration and reversible engineering work should not be unnecessarily blocked.

Unavailable optional components must degrade gracefully.

Authorization gates must remain effective for consequential operations.

E. Existing-work adoption.

The system must discover incomplete work, existing Git changes, active branches, previous plans, tests, PRs and execution evidence.

Never assume all tasks start from a clean repository or a newly created feature.

Never discard existing developer changes.

F. Progressive context.

Do not load every skill, every repository document or all historical memory into every task.

Discover relevant context and load only what is needed.

## 4. Establish a universal work model

Design versioned contracts for:

- WorkRequest
- WorkIntent
- WorkContext
- RepositorySnapshot
- ProjectContext
- CapabilityDescriptor
- CapabilityResolution
- WorkflowRecipe
- WorkPlan
- WorkTask
- ExecutionRequest
- ExecutionResult
- PolicyDecision
- ApprovalRequirement
- EvidenceEnvelope
- WorkEvent
- WorkProgress
- WorkOutcome

Support multiple work intents and cross-repository tasks.

Separate work status from output maturity.

Support partially completed tasks, experiments, investigations and intentionally abandoned work.

Maintain backward compatibility with current feature/fix/review workflows.

## 5. Build the capability discovery architecture

Investigate and integrate existing routing implementations instead of replacing them unnecessarily.

Create one machine-readable capability discovery and resolution contract.

Support discovery of:

- Engineering skills and patterns
- Code-intelligence providers
- Repository inspection tools
- Debugging and profiling tools
- Architecture analysis
- Research capabilities
- Specialist agents
- Execution providers
- Verification runners
- Security scanners
- Documentation tools
- CI and PR capabilities
- Release and operations tools
- Memory providers

Each capability must declare its scope, inputs, outputs, stack compatibility, version, permissions, trust, availability, evidence and fallback.

Routing must use deterministic compatibility and security constraints, with semantic or model-assisted relevance ranking where useful.

## 6. Cover the complete developer activity taxonomy

Design workflows for:

- Codebase exploration and explanation
- Repository and monorepo analysis
- Requirement discovery and analysis
- Technical research
- Architecture exploration and assessment
- Architecture design and improvement
- UX and product design
- API and database design
- Technology selection
- Spikes, POCs and prototypes
- Features and feature expansion
- Bug diagnosis and repair
- Refactoring and cleanup
- Performance optimization
- Security improvements
- Dependency and framework upgrades
- Compatibility and migrations
- Test engineering
- Documentation
- Code and architecture reviews
- CI/CD and developer tooling
- Release preparation and deployment
- Production observability
- Incident investigation and recovery
- Technical debt management
- Retrospectives and knowledge improvement

This list must be extended when the repository audit discovers additional developer workflows.

Not every workflow requires every artifact or gate.

## 7. Define cross-repository ownership and integrations

For each existing repository, establish:

- Canonical responsibility.
- Public capability interface.
- Contract dependencies.
- Data ownership.
- State ownership.
- Runtime integration.
- Evidence it produces.
- Consuming components.
- Known compatibility and security gaps.

Eliminate competing implementations of the same authoritative behavior.

Avoid direct dependency chains between every repository.

Prefer shared versioned contracts, SDKs, explicit adapters and standardized communication interfaces.

MCP must support host interoperability but must not become a competing state authority.

Define how work IDs, task IDs, execution IDs and evidence references correlate across components.

## 8. Required research and design

Evaluate established approaches including:

- GitHub Spec Kit
- OpenSpec
- BMad Method
- Backstage software catalog
- Agent Skills
- Model Context Protocol
- Specialized repository code-intelligence tools

Identify useful design patterns and missing capabilities.

Do not blindly copy their architectures.

Preserve our differentiating characteristics: deterministic governance, evidence, controlled autonomy, reusable capabilities and resumable execution.

## 9. Required deliverables

Create these design artifacts in agentic-sdlc-kit:

1. ECOSYSTEM_PRODUCT_VISION.md
2. UNIVERSAL_WORK_ORCHESTRATION.md
3. WORK_INTENT_TAXONOMY.md
4. CAPABILITY_DISCOVERY_AND_ROUTING.md
5. UNIVERSAL_WORK_CONTRACTS.md
6. ADAPTIVE_WORKFLOW_RECIPES.md
7. DEVELOPER_CONTEXT_AND_REPOSITORY_CATALOG.md
8. CROSS_REPOSITORY_INTEGRATION_ARCHITECTURE.md
9. GOVERNANCE_AND_AUTONOMY_MODEL.md
10. COMPLETE_DEVELOPER_LIFECYCLE_COVERAGE.md
11. ECOSYSTEM_MIGRATION_MAP.md
12. IMPLEMENTATION_ROADMAP.md
13. ACCEPTANCE_AND_EVALUATION_PLAN.md

All artifacts must reflect inspected code, not aspirational README claims.

For every proposed change specify canonical owner, dependencies, migration strategy and acceptance criteria.

## 10. First implementation vertical slice

The architecture must support an incremental initial integration across at least these scenarios:

1. Explain and explore existing code.
2. Investigate and fix an existing defect.
3. Improve an existing implementation.
4. Create and validate a POC.
5. Complete a feature through the existing governed feature workflow.
6. Review a PR and integrate CI findings.

For each scenario, prove that the harness can infer the required capabilities, construct the appropriate execution plan, use available providers and produce the correct evidence.

At least one scenario must cross multiple repositories and skill packs.

## 11. Engineering constraints

- Inspect before proposing implementation.
- Reuse existing code wherever appropriate.
- TDD for behavioral changes in the platform itself.
- Strict TypeScript contracts and schema validation.
- Preserve public API compatibility or provide explicit migrations.
- No duplicate workflow authorities.
- No silent fallback from a governed path to an ungoverned path.
- No fake evidence or fabricated completion.
- No unnecessary approvals for safe work.
- Human approval remains mandatory where policy requires it.
- Preserve existing uncommitted changes and active branches.
- All claimed integrations require reproducible verification.

## 12. Approval boundary

This initial assignment is an architecture discovery and design task.

Do not begin a multi-repository rewrite.

Do not delete existing workflows or packages.

Do not merge PRs, change release tags or publish packages.

Produce the complete architectural proposal, repository migration matrix, implementation dependencies and measurable acceptance criteria first.

The final design must answer this question:

"Can a developer provide any legitimate engineering request without knowing the internal toolchain, while the environment automatically discovers what is needed, executes the appropriate engineering process, avoids unnecessary gates, and provides reliable evidence of the result?"

The intended answer must be demonstrated through architecture and executable acceptance scenarios, not merely stated in documentation.
```

### 14\. My final architectural recommendation

There is one decision I would make before allowing the ecosystem to expand further.

Do not make the Kit a feature-development tool with additional workflows bolted onto it. Make it the governance and orchestration engine for a general-purpose engineering environment.

The complete model should have five major planes:

1\. Experience plane

Coding assistants, IDEs, terminal, human interfaces, GitHub and conventional developer tooling.

2\. Intelligence and discovery plane

Intent inference, project catalog, repository intelligence, memory, skill routing, capability discovery and architecture knowledge.

3\. Orchestration and governance plane

Universal work model, adaptive workflow recipes, task DAGs, permissions, human decisions, lifecycle and evidence.

4\. Execution plane

Specialist agents, Nexum, MCP tools, shell operations, test runners, code analyzers and external integrations.

5\. Assurance and learning plane

Verification, code review, CI, release evidence, operational feedback, audit journals and reviewed persistent memory.

Shared contracts and traceable work identity connect all five planes.

The important insight is that all five planes should work independently but cooperate through common contracts.

This is how you avoid building another monolithic AI coding assistant or a collection of disconnected plugins.

The developer should experience one intelligent engineering environment. Internally, the environment should select many specialized capabilities.

And most importantly, the environment must recognize that good software engineering is not always feature development. Sometimes the most valuable thing a developer can do is understand, investigate, experiment, simplify, document, repair or rethink an existing system.

That is the platform I would build. 🚀
