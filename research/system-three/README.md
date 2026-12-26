# System Three

**Truitt Jermaine Cousin** · Architect of BACKS AIOS · Independent AI systems researcher

## When the order of two cards matters

[![Ordered pairs · The same operations can give two different answers](ordered-pairs.png)](https://tcuzzo.github.io/research/system-three/ordered-pairs.html)

“Average the values above ten” and “keep the average if it exceeds ten” use the same operations. In a synthetic test of 9,261 inputs, reversing the two operations changed 6,930 answers. The study measures the effect of order and counts the addresses in a large catalog. A language model did not produce these results.

[Read the preprint](System_Three_Ordered_Pairs.pdf) · [Python calculator](replication/ordered_pairs.py) · [C++ pair scan](replication/pairscan.cpp)

Run the standalone calculator with `python3 replication/ordered_pairs.py` in this directory. To repeat the ten-billion-pair count, compile `replication/pairscan.cpp` with a C++17 compiler and run the resulting executable. The ring in the scan is a synthetic size check. No model or credentials are needed.

[![System Three · Missed skills fell from 40 to 8 while unwanted proposals rose from 20 to 23](skill-selection.png)](https://tcuzzo.github.io/research/system-three/skill-selection.html)

## When should an assistant act?

“Check the backup” and “tell me how you check the backup” can lead to the same procedure. Only one asks the assistant to run it.

In a local study, four configurations saw the same 320 requests. The configuration using cards and hybrid search selected the intended skill on **232 of 240** requests, up from **200** at baseline. It also proposed acting on **23 of 80** controls, up from **20**. The most restrictive configuration cut those proposals to **3**, and selected **201** intended skills.

The lab reused the requests during development. Several settings changed together. These results describe the assistant’s choices. They cannot tell us whether a tool ran or what changed.

**[Explore the study](https://tcuzzo.github.io/research/system-three/skill-selection.html)** · [Read the preprint](System_Three_Skill_Selection.pdf) · [Project history](https://tcuzzo.github.io/research/)

## The first experiment

How quickly can a local assistant find the right records once it has a precise request? This separate study compares three lookup methods. The lookup benchmark and its recorded timings cover the first experiment only.

[Read the lookup paper](System_Three.pdf) · [Run the lookup experiment](replication/) · [View the timings](https://tcuzzo.github.io/research/system-three/)

## Citation and collaboration

Cousin, T. J. (2026). *System Three: When the order of two cards matters* (Version 1.0.0) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/ordered-pairs.html

Cousin, T. J. (2026). *System Three: Skill selection and restraint in a local AI assistant* (Version 1.0.0) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/skill-selection.html

The three papers are independent technical preprints. None has undergone peer review. OpenAI’s ChatGPT and Codex assisted with research, testing, analysis, and drafting. The author welcomes independent replication and research partnerships.

[Author](https://github.com/Tcuzzo) · [Credits and prior work](CREDITS.md) · [Research release terms](LICENSE.md)
