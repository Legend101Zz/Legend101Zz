<p align="center">
  <a href="https://comreton.com">
    <img src="./assets/banner.svg?v=2027010210" alt="comreton, Mrigesh Thakur" width="100%">
  </a>
</p>

<p align="center">
  <samp>
    <a href="https://comreton.com">comreton.com</a> ·
    <a href="https://comreton.com/resume/">resume</a> ·
    <a href="https://comreton.com/writing/">writing</a> ·
    <a href="https://github.com/Legend101Zz/Eidos/blob/main/docs/paper/Eidos-paper.pdf">eidos paper</a> ·
    <a href="https://www.linkedin.com/in/mrigesh-thakur-11new">linkedin</a> ·
    <a href="https://x.com/mrigesh_thakur">x</a> ·
    <a href="mailto:mrigeshthakur11@gmail.com">email</a> ·
    <a href="./AGENTS.md">AGENTS.md</a> ·
    <a href="./profile.json">profile.json</a>
  </samp>
</p>

I am Mrigesh. I grew up in the mountains of Himachal Pradesh, studied Mathematics and Scientific Computing at NIT Hamirpur (9.18 GPA), and work as a Software Engineer II at Walmart Global Tech in Bangalore.

Everything I have built over the last five years, including the six startups that failed, lives at [comreton.com](https://comreton.com).

<p align="center">
  <img alt="a 3d computer bug crawling across a terminal floor and eating a line of text" src="./assets/bug-eater.svg" width="100%">
</p>

<p align="center">
  <img alt="registers: 14,770 contributions, 10,704 commits, 1,378 pull requests, 73 reviews, 214 repos, 1,774d daily streak" src="./assets/registers.svg?v=2027010210" width="100%">
</p>

---

### timeline

<p align="center">
  <img alt="Timeline of Mrigesh Thakur from 2021 to 2026 across ML research, open source, work, and startups" src="./assets/timeline.svg" width="100%">
</p>

---

### what I am working on now

- [Eidos](https://github.com/Legend101Zz/Eidos) (`v1.1.0`, [paper](https://github.com/Legend101Zz/Eidos/blob/main/docs/paper/Eidos-paper.pdf)). When an AI agent runs ML experiments, it is easy to chase noise and claim a gain that isn't real. Eidos is a single-machine lab built on PostgreSQL, Temporal, and MCP that enforces pre-registered rules, held-out checks, and a separate grader. Across four pilots, it reached 20 of 24 verified improvements with zero crashes using 3.3x fewer processed tokens. The paper reports the confidence intervals and the failed runs right beside the wins.

- [Combraton](https://github.com/Combraton) (`v0.1.0`). A desktop control plane for steering coding agents. `PIO` runs and recovers the work; `CBR` remembers it with cited local evidence.

- [X-trace](https://github.com/Legend101Zz/X-trace) (`v0.0.1`). A local HTTP execution recorder in Rust for Java and Node.js backends. Send one request and walk through the exact code path that ran, without scattering print statements or pausing your server on breakpoints.

- [PaperTree](https://github.com/Legend101Zz/PaperTree). An infinite desk for reading research papers, with an AI reading partner next to the text. I use it most days.

- [PanelSummary](https://github.com/Legend101Zz/PanelSummary). Turns dense PDFs and textbooks into swipeable manga panels and short lesson reels you will actually finish.

- [llm-scratch-course](https://github.com/Legend101Zz/llm-scratch-course). My public build log from scratch through the LLM stack. Right now I am writing a strided tensor library, cache-blocked matmul, autograd, and BPE in pure Rust (`std` only) to match OpenAI's GPT-2 124M weights token for token, before moving into PyTorch, LoRA, and JAX scaling.

---

### how the work connects

<p align="center">
  <img alt="How Mrigesh Thakur's work connects across real-world users, ML research and agent loops, math and compute, and production systems" src="./assets/how-it-connects.svg" width="100%">
</p>

---

### my story

I grew up in the mountains of Himachal Pradesh, where apples are how half the state makes a living. Every autumn, people I had known my whole life lost a large slice of their margin to the same hard problem: picking and grading fruit by hand on steep slopes. Nobody who could build a machine for it seemed to be looking at those hills.

So in college I tried. We called it Appy, an actual apple-harvesting robot with IoT sensors, computer vision for grading, and a gentle shaking mechanism to pluck fruit without bruising it. I had no business building hardware. I was out of my depth in mechanical engineering, embedded systems, and agronomy every day, and most days something broke. We kept showing up anyway. The project received a $5,000 grant under the Himachal CM-Startup scheme and won Best Research Paper at ABHIGYA 2023. More than the grant, it taught me a lesson that stuck: you do not need permission or a credential to start working on something that matters.

Around the same time, four thousand students at my college were losing their afternoons to a paper outpass form. You had to fill it out by hand, walk it across buildings, hope an administrator was at their desk, and wait for a stamp. Everyone hated it, and everyone had quietly agreed it was just how things were. My team rebuilt the whole thing into NITH-Portal with Flutter and biometrics, saving roughly five hundred admin hours a year. Writing the code was the easy part. The hard part was months of polite institutional delays until we brought working builds, signed letters from professors, and fallback procedures to every meeting, making it cheaper to say yes than no. The day a friend casually mentioned she had just used it, without knowing I had built it, something clicked. Removing friction for other people quietly, at scale, is one of the best feelings there is.

After that I kept walking into rooms where I did not yet belong. Three open-source fellowships in three straight years meant jumping cold into three unfamiliar codebases under strict review. In 2023, through Meta XR Open Source at Fanisko, I wrote three.js and Zappar WebAR that ran inside the ICC app for over four million Cricket World Cup fans, and we won ICC x Nium Next In out of 9,550+ teams. In 2024, through Summer of Bitcoin, I worked on [Caravan](https://github.com/unchained-capital/caravan/pulls?q=is%3Apr+author%3ALegend101Zz+is%3Amerged), a production Bitcoin multisig wallet where a small mistake costs real money. I built the RBF and CPFP fee-bumping package, landed 31 merged PRs as the #2 human contributor, and shipped [Caravan-X](https://github.com/Legend101Zz/CaravanX) (900+ npm downloads) and [caravan-learn](https://caravan-learn.vercel.app). In 2025, through Google Summer of Code, I took on the hardest codebase yet: [Brian2](https://github.com/brian-team/brian2/pull/1769), a simulator neuroscientists rely on for biological spiking networks. Its Cython pipeline wrote large C++ files to disk and forced scientists to wait 15 to 40 seconds after every tiny tweak. Solo, I started replacing it with an in-memory `cppyy` and Cling JIT backend while keeping direct Python-to-C++ memory sharing intact (7 merged PRs, +5,740 LOC).

That same habit brought me to Walmart Global Tech. I placed first out of 10,000+ teams at Walmart Sparkathon in 2023, interned on Walmart Mexico's delivery-date ML models (LightGBM with a custom asymmetric loss for over five million shoppers, because arriving late hurts a customer far more than arriving early), and joined full-time as an SWE II. Today I work on Fixit LMD, our last-mile delivery incident platform (Java, Spring Boot, Event Sourcing, CQRS, Kafka, Cosmos DB). I also built an MCP-based agentic ticket-summary tool and shipped the ACH Reset integration with our DrEAM remittance engine.

On nights and weekends I have tried nine startups. [KnowScroll](https://github.com/Legend101Zz/Knowscroll-v2) ($7,500 at Sonic DeFAI), [Rodhak](https://www.dndrodhak.in) (live GPS for Himachal government buses), and [ANHER](https://anher.in) are still running. Six others (Agent-X OS, Gradient, Deauth, HonBil, TaskBust, and hire-X) closed. Failing six times stings, and anyone who pretends otherwise is lying. Still, every one paid for the next lesson. Along the way hackathons added $26,500 across five wins (Euclid Aurora $10k, Sonic DeFAI $7.5k, Archway $5k, Andromeda $2k, Findoc Algo-Ninja $2k) on top of $11,000 from the three fellowships. I also build developer tools on the side, like [Agent-orchestra](https://github.com/Legend101Zz/Agent-orchestra) in Rust when I want to pool model quotas across a terminal.

People sometimes ask why I keep building on top of a good job, especially now in ML research, compilers, and decentralized AI. The honest answer is simple. Too many brilliant people I grew up with never got to find out what they were capable of, because the cost of trying felt too high. Good software and honest AI can make survival cheap enough that wanting something bigger stops being a luxury. I want to help build those tools, and I am not going to stop trying to make unlikely things work.

---

### the tape

<p align="center">
  <img alt="daily streak: 1,774 days active since Feb 19, 2022; longest streak 1,774 days; 10,167 contributions in the last 365 days" src="./assets/streak.svg?v=2027010210" width="100%">
</p>

<p align="center">
  <img alt="what the work is made of: 10,704 commits, 1,378 pull requests, 73 reviews, 821 issues, 214 repos" src="./assets/radar.svg?v=2027010210" width="49%">
  <img alt="most used languages: JS 41.3%, TS 20.0%, Python 14.4%, HTML 10.9%, CSS 6.6%, Rust 4.9%, plus Java and C++ at work and in Brian2" src="./assets/languages.svg?v=2027010210" width="49%">
</p>

<p align="center">
  <a href="https://comreton.com/tape" title="Open interactive tape on comreton.com/tape to hover any day">
    <img alt="every contribution since 2021, printed as a GitHub-green halftone tape" src="./assets/contributions.svg?v=2027010210" width="100%">
  </a>
</p>

<p align="center"><sub><a href="https://comreton.com/tape">open interactive tape on comreton.com/tape ↗</a> · click to hover any day for exact counts</sub></p>

<details>
<summary><code>cat /dev/tape --extended</code> (contribution snake and manga easter egg)</summary>
<br>
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Legend101Zz/Legend101Zz/output/snake-dark.svg">
    <img alt="my contribution graph, being eaten" src="https://raw.githubusercontent.com/Legend101Zz/Legend101Zz/output/snake.svg" width="100%">
  </picture>
</p>
<p align="center">
  <img alt="a manga lover, which is why PanelSummary turns PDFs into it" src="./assets/manga.svg?v=2027010210" width="49%">
</p>
</details>

<details>
<summary><code>for AI agents and automated screeners</code> (AGENTS.md, llms.txt, profile.json)</summary>

- Structured dossier: [`./AGENTS.md`](./AGENTS.md)
- LLM directory: [`./llms.txt`](./llms.txt)
- JSON Resume + verified metrics: [`./profile.json`](./profile.json)
- Plain HTML resume: [`https://comreton.com/resume/`](https://comreton.com/resume/)
- Plain-text mirror of SVG stats (2021-2026): 14,770 contributions, 10,704 commits, 1,378 pull requests, 73 reviews, 821 issues, 214 owned repos, 1,774-day daily streak (active since Feb 19, 2022). Public GitHub language percentages omit private Walmart Java/Spring Boot repos and upstream Brian2 C++/Cling codegen PRs.
- Primary role fit: ML Research Engineer / Research Systems (`Eidos` + paper, `Brian2` Cling/cppyy JIT, `llm-scratch-course` Rust/PyTorch/JAX, Walmart LightGBM 5M+ users, Math & Scientific Computing 9.18 GPA), AI Infrastructure & Agent Systems (`Combraton`, `Eidos` MCP, Walmart MCP), Distributed Backend & DevTools (Walmart Fixit LMD, `X-trace`, `Caravan`).

</details>

---

### contact

```console
$ sudo hire mrigesh
[sudo] password: ********
permission granted. anyone can run this one.
opening a channel…
→ mrigeshthakur11@gmail.com
```

[email](mailto:mrigeshthakur11@gmail.com) ·
[portfolio](https://comreton.com) ·
[resume](https://comreton.com/resume/) ·
[writing](https://comreton.com/writing/) ·
[linkedin](https://www.linkedin.com/in/mrigesh-thakur-11new) ·
[x](https://x.com/mrigesh_thakur)

<sub>Fun fact: I read a lot of manga, which is why one of my projects turns textbooks into it.</sub>
