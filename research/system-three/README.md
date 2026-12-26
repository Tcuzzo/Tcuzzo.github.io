# System Three

**Truitt J. Cousin** · Architect of BACKS AIOS · Independent AI systems researcher

BACKS AIOS is Truitt’s personal engineering project. He publishes this work independently of his employer and the schools he attended.

## Retrieving two skills in the requested order

[![System Three · Retrieving two skills in the requested order](two-card-retrieval.png)](https://tcuzzo.github.io/research/system-three/two-card-retrieval.html)

An assistant can find both an audit and a report while ranking the report first. On 20 two-part requests, baseline retrieval found both intended skills in its first two skill positions **9 times**. Ranking skills alone, each of three hybrid configurations found both **20 times**. For the 17 requests specifying a sequence, those configurations put the skills in the right order **15, 15 and 12 times**. With non-action choices retained, hybrid cards, signed evidence and reduced context retained both skills on **18, 18 and 15 of 20** requests, respectively. The study reuses saved predictions and changed several settings together. A separate TypeScript experiment shows how the order of two edits changes a file.

[Read the preprint v1.1.1](System_Three_Two_Card_Retrieval_v1_1_1.pdf) · [Original v1.0.0](System_Three_Two_Card_Retrieval.pdf) · [Explore the results](https://tcuzzo.github.io/research/system-three/two-card-retrieval.html)

## When the order of two cards matters

[![Ordered pairs · The same operations can give two different answers](ordered-pairs.png)](https://tcuzzo.github.io/research/system-three/ordered-pairs.html)

“Average the values above ten” and “keep the average if it exceeds ten” use the same operations. In a synthetic test of 9,261 inputs, reversing the two operations changed 6,930 answers. The study measures the effect of order and counts the addresses in a large catalog. A language model did not produce these results.

[Read the preprint](System_Three_Ordered_Pairs_v1_0_1.pdf) · [Python calculator](replication/ordered_pairs.py) · [C++ pair scan](replication/pairscan.cpp)

Run the standalone calculator with `python3 replication/ordered_pairs.py` in this directory. To repeat the ten-billion-pair count, compile `replication/pairscan.cpp` with a C++17 compiler and run the resulting executable. The ring in the scan is a synthetic size check. No model or credentials are needed.

[![System Three · Missed skills fell from 40 to 8 while unwanted proposals rose from 20 to 23](skill-selection.png)](https://tcuzzo.github.io/research/system-three/skill-selection.html)

## When should an assistant act?

“Check the backup” and “tell me how you check the backup” can lead to the same procedure. Only one asks the assistant to run it.

In a local study, four configurations saw the same 320 requests. The configuration using cards and hybrid search selected the intended skill on **232 of 240** requests, up from **200** at baseline. It also proposed acting on **23 of 80** controls, up from **20**. The most restrictive configuration cut those proposals to **3**, and selected **201** intended skills.

The lab reused the requests during development. Several settings changed together. These results describe the assistant’s choices. They cannot tell us whether a tool ran or what changed.

**[Explore the study](https://tcuzzo.github.io/research/system-three/skill-selection.html)** · [Read the preprint](System_Three_Skill_Selection_v1_0_1.pdf) · [Project history](https://tcuzzo.github.io/research/)

## The first experiment

How quickly can a local assistant find the right records once it has a precise request? This separate study compares three lookup methods. The lookup benchmark and its recorded timings cover the first experiment only.

[Read the lookup paper](System_Three_v1_0_1.pdf) · [Run the lookup experiment](replication/) · [View the timings](https://tcuzzo.github.io/research/system-three/)

## Citation and collaboration

Cousin, T. J. (2026). *System Three: Retrieving two skills in the requested order* (Version 1.1.1) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/two-card-retrieval.html

Cousin, T. J. (2026). *System Three: When the order of two cards matters* (Version 1.0.1) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/ordered-pairs.html

Cousin, T. J. (2026). *System Three: Skill selection and restraint in a local AI assistant* (Version 1.0.1) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/skill-selection.html

Cousin, T. J. (2026). *System Three: Verified lookup for local AI assistants* (Version 1.0.1) [Preprint]. BACKS AIOS. https://tcuzzo.github.io/research/system-three/

[BibTeX for the two-card study](two-card-retrieval.bib)

The four papers are independent technical preprints. None has undergone peer review. OpenAI’s ChatGPT and Codex assisted with research, testing, analysis, and drafting. The author welcomes independent replication and research partnerships.

[Author](https://github.com/Tcuzzo) · [Credits and prior work](CREDITS.md) · [Research release terms](LICENSE.md)


## Author name update • December 26, 2026

The current editions use Truitt J. Cousin on the byline and Truitt in the narrative. The author notes clarify the independent status of the project. APA citations retain the family name and initials. Study designs, analysis and numerical results are unchanged from the preceding editions. Original PDFs remain available for comparison.

[Lookup v1.0.0](System_Three.pdf) · [Selection v1.0.0](System_Three_Skill_Selection.pdf) · [Ordered pairs v1.0.0](System_Three_Ordered_Pairs.pdf) · [Retrieval v1.1.0](System_Three_Two_Card_Retrieval_v1_1.pdf)
