# System Three

**Truitt Jermaine Cousin** · Architect of BACKS AIOS · Independent AI systems researcher

[![System Three · Missed skills fell from 40 to 8 while unwanted proposals rose from 20 to 23](skill-selection.png)](https://tcuzzo.github.io/research/system-three/skill-selection.html)

## When should an assistant act?

“Check the backup” and “tell me how you check the backup” can lead to the same procedure. Only one asks the assistant to run it.

In a local study, four configurations saw the same 320 requests. The configuration using cards and hybrid search selected the intended skill on **232 of 240** requests, up from **200** at baseline. It also proposed acting on **23 of 80** controls, up from **20**. The most restrictive configuration cut those proposals to **3**, and selected **201** intended skills.

The lab reused the requests during development. Several settings changed together. These results describe the assistant’s choices. They cannot tell us whether a tool ran or what changed.

**[Explore the study](https://tcuzzo.github.io/research/system-three/skill-selection.html)** · [Read the preprint](System_Three_Skill_Selection.pdf) · [Project history](https://tcuzzo.github.io/research/)

## The first experiment

How quickly can a local assistant find the right records once it has a precise request? This separate study compares three lookup methods. Its synthetic replication kit covers the first experiment only.

[Read the lookup paper](System_Three.pdf) · [Run the lookup experiment](replication/) · [View the timings](https://tcuzzo.github.io/research/system-three/)

## Citation and collaboration

Cousin, T. J. (2026). *System Three: Skill selection and restraint in a local AI assistant* (Version 1.0.0) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/skill-selection.html

Both papers are independent technical preprints. Neither has undergone peer review. OpenAI’s ChatGPT and Codex assisted with research, testing, analysis, and drafting. The author welcomes independent replication and research partnerships.

[Author](https://github.com/Tcuzzo) · [Credits and prior work](CREDITS.md) · [Research release terms](LICENSE.md)
