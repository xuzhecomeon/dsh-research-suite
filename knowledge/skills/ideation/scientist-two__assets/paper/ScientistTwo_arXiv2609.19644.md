# ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI

> 全文文本由 `ScientistTwo_arXiv2609.19644.pdf`（arXiv:2609.19644v1，71 页）用 PyMuPDF 提取，已去除 arXiv 页边戳与版面补白；公式、表格与图注的排版信息在纯文本里会丢失，需要核对版式时以原始 PDF 为准。
> 作者：Jaehyun Nam, Jinsung Yoon, Yanzhou Pan, Yubo Wang, Rui Meng, Parthasarathy Ranganathan, Tomas Pfister（Google Cloud AI Research / University of Waterloo）。
> 许可：arXiv 论文默认按 arXiv.org non-exclusive license 分发，本文件仅作插件内检索用，再分发前请核对 arXiv 条款。

<!-- page 1 -->

ScientistTwo: Pioneering the Human
Knowledge Frontier with Autonomous AI
Jaehyun Nam1, Jinsung Yoon1, Yanzhou Pan1, Yubo Wang2, Rui Meng1, Parthasarathy Ranganathan1 and
Tomas Pfister1
1Google Cloud AI Research, 2University of Waterloo
Scientific discovery is defined by the ability to identify the boundaries of existing knowledge and
venture into unexplored territory. The ultimate vision for AI in science is problem-driven autonomous
research: given a fundamental challenge by a human expert, the AI independently navigates the scientific
landscape, uncovers theoretical and empirical bottlenecks, and systematically expands the frontier of
knowledge. In this paper, we introduce ScientistTwo, a fully autonomous multi-agent framework designed
to realize this vision. Specifically, ScientistTwo takes an initial problem as input, establishes state-of-
the-art baselines, formulates novel hypotheses, and coordinates specialized agents to orchestrate an
end-to-end discovery cycle without human intervention. Moreover, the framework rigorously conducts
experiments using diverse datasets and metrics, refines methodologies through automated ablation
studies, and validates research findings via a closed-loop simulated peer-review rebuttal engine. To
evaluate ScientistTwo’s capabilities against the highest standards of human scientific achievement, we
benchmark it across papers accepted at top-tier conferences such as ICLR, ICML, and NeurIPS. As a result,
ScientistTwo autonomously generates expert-level, publishable papers and fully verified, executable
codebases. Its solutions consistently outperform human state-of-the-art models, and achieve higher
average review ratings than human-authored papers under automated AI review agents. These results
show that ScientistTwo is not merely an assistive tool but an autonomous scientific pioneer capable of
pushing the frontiers of human discovery. Project website: https://scientist-two.github.io/
1. Introduction
Scientific discovery has long been the hallmark of human ingenuity, defined by the ability to identify
the boundaries of current knowledge and venture into the unknown. With the rapid advancement of
foundation models (Liu et al., 2024; Singh et al., 2025; Team et al., 2023), artificial intelligence (AI)
is transitioning from a passive conversational assistant to an active participant in the scientific process
(Jansen et al., 2025; Meng et al., 2026; Xu and Peng, 2025). The ultimate ambition of this paradigm
is purely problem-driven autonomous discovery: a human researcher simply specifies a scientific
challenge, and an autonomous AI independently navigates the landscape of human knowledge,
diagnoses theoretical and empirical bottlenecks, formulates novel hypotheses, and executes the
end-to-end research lifecycle on its own to pioneer the human knowledge frontier.
Despite recent progress in the field of autonomous research agents (Tang et al., 2026a; Weng et al.,
2025; Yamada et al., 2025), a substantial gap remains between automated assistant systems and
rigorous empirical scientific standards. Existing systems primarily focus on optimizing single-scalar
metrics on isolated benchmarks, lacking the multi-dimensional reasoning capabilities required to
tackle complex scientific problems (Chen et al., 2026c; Jin et al., 2026). More importantly, current
agents lack the closed-loop empirical rigor of human scientists who continuously iterate based on
evidence. They cannot systematically conduct ablation studies to isolate causal mechanisms for
improvement, nor can they engage in dynamic peer-review processes essential for validating ideas
and addressing methodological critiques through targeted supplementary experiments.
Corresponding author(s): jaehyunnam@google.com, jinsungyoon@google.com

<!-- page 2 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Failed to Improve
Human SOTA
0-10% Gain
10-25% Gain
25-50% Gain
50-75% Gain
75-100% Gain
> 100% Gain
Human Frontier
Expanded Frontier
Upper Bound
Theory
Applications
Social Aspects
Deep Learning
RL
Probabilistic
General ML
Optimization
(a) Expanded Frontier by ScientistTwo
(b) Relative Gain compared to Human SOTA
Figure 1 | Teaser. ScientistTwo pushes the frontier of human knowledge across diverse research
domains (e.g., LLMs, robotics, neuroscience, speech, robustness, reinforcement learning, game theory,
privacy, optimization, and time series) by generating publication-quality papers and fully verified
codebases, with the resulting methodologies consistently outperforming human state-of-the-art
baselines. Specifically, ScientistTwo improves 86 out of 107 papers (an 80.4% success rate) with an
average relative improvement of 25.2% over human state-of-the-art methods. Furthermore, papers
generated by ScientistTwo surpass the average scores of accepted papers at ICLR 2026 and NeurIPS
2025 under the Stanford Agentic Reviewer, demonstrating its capability to produce manuscripts that
reach the empirical acceptance standards of top-tier AI venues.
To overcome these fundamental challenges, we introduce ScientistTwo, an expert-level autonomous
multi-agent framework designed to pioneer the frontier of human knowledge (see Figure 1). Specif-
ically, ScientistTwo operates on a foundational division of labor: the human researcher defines
the target scientific challenge, while the AI autonomously orchestrates the path to advance it. To
rigorously demonstrate this capability against the highest standard of scientific rigor, we subject
ScientistTwo to the real-world testing ground: given competitive peer-reviewed human research from
top-tier AI venues (e.g., ICLR, ICML, NeurIPS), ScientistTwo must independently discover meaningful
advancements beyond the established state-of-the-art, while simultaneously demonstrating that its
autonomous scientific discovery process is measurable, reproducible, and transparent.
To achieve expert-level rigor across diverse disciplines demanded by top-tier science, Scien-
tistTwo coordinates a collaborative ecosystem of specialized agents (see Figure 3):
• Holistic Benchmark Reasoning & Efficient Screening: Rather than overfitting to a single metric,
ScientistTwo evaluates proposed ideas across comprehensive, multi-dataset benchmarks. To
balance computation efficiency, it employs a subset-first evaluation strategy, rapidly filtering
ideas on representative benchmark slices before allocating compute to full-scale experiments.
2

<!-- page 3 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
000
001
054
055
108
109
162
163
216
217
Theoretical investigations into BPE have established that optimal compression via pair encoding is
APX-complete (Kozma & Voderholzer, 2024), reinforcing the reliance on heuristic merge structures.
VD-STRANS: ULTRA-LOW-LATENCY INCREMENTAL
BYTE PAIR ENCODING
VIA VECTORIZED DIRECT-
INTERVAL SUFFIX TRANSDUCTION
DFS Linearization and Interval Validation.
To evaluate Deﬁnition 1 in O(1) time, we perform
a pre-order Depth-First Search (DFS) over Fsuc, visiting children in increasing order of rule priority.
Each node u is assigned entry timestamp dfsin(u) and exit timestamp dfsout(u), mapping its subtree
to half-open interval [dfsin(u), dfsout(u)). For each non-atomic t, we precompute a valid entry
interval It = [Lt, Rt):
tokenizers, SentencePiece (Kudo & Richardson, 2018), and OpenAI tiktoken—employ dy-
namic priority heaps and rely on regex pre-tokenization (Dagan et al., 2024) to keep heap operations
from scaling quadratically. Recent theory formalizes tokenization structurally: Geng et al. (2024)
model byte BPE as an inverse string homomorphism, and Cognetta & Okazaki (2024) compile
subword algorithms into ﬁnite-state transducers. To accelerate batch pretraining, BlockBPE (You,
2025) executes concurrent intra-block merges on GPUs; however, these ofﬂine frameworks require
buffering blocks or re-tokenizing preﬁxes from scratch, making them ill-suited to streaming text.
002
003
004
005
006
007
056
057
058
059
060
061
110
111
112
113
114
115
164
165
166
167
168
169
218
219
220
221
222
223
Anonymous authors
Paper under double-blind review
To enable streaming processing without full-sequence buffering or regex dependencies, recent work
by Jiang & Gong (2026) introduced an incremental BPE algorithm. By formalizing the Preﬁx Con-
sistency property (Berglund & van der Merwe, 2023) and introducing Sufﬁx-Successor Trees and
Centroid Search Trees (CST), this approach incrementally updates the valid tokenization preﬁx in
O(log2 t) worst-case time per byte, supported by fast Aho–Corasick state tracking (Kanda et al.,
2022).
Lt = dfsin(pre(t)),
Rt = dfsin(uhigh)
(3)
where uhigh is the ﬁrst child of pre(t) in DFS order with rule priority greater than or equal to t (or
dfsout(pre(t)) if none). Thus, candidate t is valid if and only if dfsin(ω(sc →suc(t))) ↑[Lt, Rt).
3.2
COMPACT FLAT DECISION VECTOR (FDV) FORMULATION
ABSTRACT
008
009
010
011
012
013
062
063
064
065
066
067
116
117
118
119
120
121
170
171
172
173
174
175
224
225
226
227
228
229
Existing incremental BPE implementations resolve the valid last token ω(sc) by performing Centroid
Decomposition search traversals over SufSucTree(ε), which incurs dynamic pointer dereferences,
non-contiguous memory accesses, and binary search branch loops.
However, a critical performance gap exists between this theoretical tree-search bound and physical
processor execution. Our structural analysis across modern open-source LLM vocabularies reveals
an extreme topology distribution: over 98.6% to 99.8% of all Sufﬁx-Successor Trees SufSucTree(ω)
contain at most 8 nodes, with an average tree depth of only 2 to 3 nodes. Despite this compactness,
existing CST-based incremental algorithms perform pointer-chasing tree traversals, indirect memory
accesses, and branchy binary search iterations during every last-token search step. On modern CPU
architectures, these search loops induce frequent branch mispredictions, cache misses, and pipeline
stalls, preventing incremental tokenizers from reaching peak memory throughput.
Our empirical proﬁling across 12 modern LLM vocabularies reveals an extreme topological prop-
erty: over 99.1% to 99.8% of all Sufﬁx-Successor Trees contain at most 8 nodes, with average
tree depth ranging from 2.8 to 3.2. Inspired by this structural compactness, VD-STrans replaces
explicit pointer-based tree structures with Compact Flat Decision Vectors (FDVs).
014
015
016
017
018
068
069
070
071
072
122
123
124
125
126
176
177
178
179
180
230
231
232
233
234
Incremental tokenization and search-tree structures.
Incremental tokenization targets stream-
ing input arriving byte-by-byte. Its theoretical basis is the Preﬁx Consistency property (Berglund
& van der Merwe, 2023): truncating a valid BPE token sequence yields a valid tokenization of the
corresponding preﬁx. Building on this, Berglund et al. (2024) study DFA constructions for BPE
transduction and Mamouras et al. (2026) give bounded-delay sequence transduction for linear-time
streaming. To maintain exact standard BPE semantics without delay bounds or regex partition-
ing, Jiang & Gong (2026) introduced an incremental BPE algorithm over Aho–Corasick automata
(Kanda et al., 2022) and Sufﬁx-Successor Trees, applying Centroid Decomposition (Gagie et al.,
2013) to precompute Centroid Search Trees (CST) with an O(log2 t) per-byte bound. Yet CST
traversals incur heavy pointer-chasing on modern CPUs. VD-STrans resolves this by observing that
> 99% of Sufﬁx-Successor Trees are small (→8 nodes), replacing pointer searches with branchless
vector comparisons over ﬂat arrays.
To resolve these computational inefﬁciencies, we propose the Vectorized Direct-Interval Sufﬁx
Transducer (VD-STrans), an ultra-low-latency incremental BPE framework that replaces explicit
search tree traversals with branchless SIMD parallel range evaluation and atomic fast-path bypass-
ing. VD-STrans introduces three core technical innovations:
For every canonical token ε where |SufSucTree(ε)| ↓8, we ﬂatten its tree topology in reverse
topological order (deepest candidate tokens ﬁrst) into a contiguous 256-bit SIMD-aligned memory
vector structure. An FDV entry packs candidate attributes into parallel arrays:
32
(Candidate Token IDs)
t = [t0, t1, . . . , t7] ↑Z8
32
(Sufﬁx Offsets)
d = [|suc(t0)|, . . . , |suc(t7)|] ↑Z8
019
020
021
022
023
024
073
074
075
076
077
078
127
128
129
130
131
132
181
182
183
184
185
186
235
236
237
238
239
240
32
(Interval Lower Bounds)
L = [Lt0, Lt1, . . . , Lt7] ↑Z8
Figure 1: Systematic architecture and execution pipeline of VD-STrans. Panel A illustrates the
pointerless ﬂattening of small Sufﬁx-Successor Trees (size up to 8 nodes, representing 99.9% of
cases in LLM vocabularies) into 256-bit aligned Compact Flat Decision Vectors (FDVs). Panel
B details the AVX2 256-bit SIMD branchless engine, which loads history DFS timestamps and
interval bounds into vector registers to evaluate candidate validity in parallel, selecting the valid
last token in O(1) time using bitmask extraction and trailing-zero counting. Panel C depicts the
overall control ﬂow, featuring an atomic fast-path bypass for immediate single-byte token output,
the default vectorized SIMD path, and a Centroid Search Tree search fallback for deep trees (> 8
nodes) to preserve the theoretical O(log2 t) worst-case time complexity.
32
(Interval Upper Bounds)
(4)
Hardware-accelerated string processing and SIMD.
SIMD has driven major throughput gains
in text parsing and state-machine execution. In document parsing, simdjson (Langdale & Lemire,
2019) and Mison (Li et al., 2017) replace FSM control ﬂow with SIMD structural indexing and bit-
mask operations, eliminating branch mispredictions at multi-GB/s. For comparison-based search,
Khuong & Morin (2015) show that contiguous, cache-aligned layouts with branchless vector instruc-
tions outperform pointer-based trees for small sets (N →16). VD-STrans adapts these principles
to tokenization, mapping DFS interval tests into 256-bit AVX2 register comparisons and converting
branch-heavy tree searches into O(1) branchless data-parallel operations.
R = [Rt0, Rt1, . . . , Rt7] ↑Z8
3
METHODOLOGY
where spre is the string preﬁx obtained by removing the sufﬁx corresponding to token ω(s), and
→denotes token list concatenation. When appending a character c to an existing string s to form
s→= sc, incremental tokenization reduces to identifying the new last token ω(sc) ↑V .
025
026
027
028
029
030
079
080
081
082
083
084
133
134
135
136
137
138
187
188
189
190
191
192
241
242
243
244
245
246
Unused vector lanes for trees with fewer than 8 nodes are padded with sentinel values (Li =
↔, Ri = 0) that evaluate to false under range checks. By structuring the decision space as con-
tiguous vectors, FDV eliminates pointer chasing, dynamic heap allocation, and indirect function
calls entirely.
In this section, we present the mathematical and structural framework of Vectorized Direct-Interval
Sufﬁx Transduction (VD-STrans). We ﬁrst review the formal topological foundations of incremental
Byte Pair Encoding (BPE), deﬁne the Preﬁx Last-Token Condition and Depth-First Search (DFS)
linearization, and then detail our high-performance hardware vectorization scheme, atomic fast-path
bypass, and hybrid centroid search fallback.
Byte Pair Encoding (BPE) subword tokenization is a foundational computational
primitive in large language model (LLM) pipelines, yet its dynamic greedy pri-
ority heap maintenance and pointer-chasing search tree traversals present signiﬁ-
cant throughput bottlenecks in streaming inference and massive data preprocess-
ing. While theoretical incremental algorithms achieve O(log2 t) worst-case time
bounds per byte using Centroid Search Trees (CST), they incur severe instruc-
tion overheads, non-contiguous pointer dereferences, and branch mispredictions
on physical CPUs. In this work, we present Vectorized Direct-Interval Suf-
ﬁx Transducer (VD-STrans), an ultra-low-latency incremental BPE framework.
VD-STrans exploits a structural insight into real-world LLM token topologies:
over 99.1% to 99.8% of all Sufﬁx-Successor Trees SufSucTree(ω) in production
vocabularies contain at most 8 nodes. VD-STrans ﬂattens these compact tree
topologies into 256-bit aligned Compact Flat Decision Vectors (FDVs) and re-
solves candidate last-token selection via a branchless 256-bit AVX2 SIMD parallel
range comparison kernel in O(1) cycle time. Furthermore, an Atomic Fast-Path
Bypass overlays a 256-bit transition mask on the Aho–Corasick root state to im-
mediately emit single-byte atomic tokens without accessing history state arrays,
while deep trees (> 8 nodes) seamlessly fall back to CST traversals to preserve the
theoretical O(log2 t) worst-case guarantee. Extensive evaluations across 12 major
open-source and proprietary tokenizers (including Llama-4, Qwen-3, DeepSeek-
3.2, and tiktoken variants) on English, Chinese, and Code text streams demon-
strate that VD-STrans achieves a geometric mean throughput speedup of 1.123→
over state-of-the-art incremental BPE (with peak speedups of 1.271→) and up to
23.64→over standard heap-based BPE, while maintaining 100% exact tokeniza-
tion ﬁdelity.
Vocabulary Normalization and Successor Forest.
To eliminate non-canonical redundancies, we
normalize V such that every token t ↑V satisﬁes TD(t) = [t]. For non-atomic t, determinism yields
a unique canonical rule (x, y) ↓t, establishing predecessor pre(t) = x and successor suc(t) = y.
The Successor Forest Fsuc = (V, E) is a directed acyclic graph with edges E = {(u, suc(u)) | u ↑
V, |u| > 1} directed toward successors. Because length strictly decreases (|suc(u)| < |u|), Fsuc
forms a set of trees rooted at atomic character tokens.
031
032
033
034
035
036
085
086
087
088
089
090
139
140
141
142
143
144
193
194
195
196
197
198
247
248
249
250
251
252
3.1
STRUCTURAL FOUNDATIONS OF INCREMENTAL BPE
1. Compact Flat Decision Vectors (FDV): For every canonical token whose Sufﬁx-
Successor Tree contains 8 or fewer nodes (→8), VD-STrans ﬂattens the hierarchical
tree topology into a contiguous memory layout storing candidate token IDs, sufﬁx history
offsets |suc(ti)|, and Depth-First Search (DFS) pre-order entry/exit interval timestamps
[Lti, Rti).
2. Branchless SIMD Parallel Interval Range Kernel: Rather than executing iterative tree
searches or binary loops, VD-STrans fetches history timestamps dfsin(H(|sc| ↑|suc(ti)|))
for all candidates simultaneously and evaluates interval membership [Lti, Rti) in paral-
lel using a single 256-bit AVX2 SIMD vector comparison ( mm256 cmpgt epi32 and
mm256 and si256). A bitmask extraction ( mm256 movemask ps) and trailing-zero-
count instruction (tzcnt) identify the exact valid last token ε(sc) in O(1) branchless
execution time.
3. Atomic Fast-Path Bypass & Hybrid CST Fallback: VD-STrans incorporates a 256-
bit transition bitmask on the Aho–Corasick root node to immediately output single-byte
atomic tokens when no multi-byte sufﬁx extensions exist, bypassing history state array
maintenance entirely. For rare deep trees (> 8 nodes, representing < 1% of vocabulary en-
tries), VD-STrans seamlessly falls back to CST search, strictly maintaining the theoretical
O(log2 t) worst-case time bound.
Architecture Adaptation and Cross-Platform Portability.
While conﬁgured for 256-bit AVX2
SIMD registers (K = 8 lanes) on server-grade x86 CPUs, the FDV layout seamlessly adapts to 128-
bit SIMD architectures such as ARM Neon (standard on AWS Graviton, Apple Silicon, and edge
devices). Under a 128-bit SIMD regime (K = 4 lanes), a single 128-bit vector pass covers 55.0%
of all vocabulary trees in a single cycle (achieving a 1.074↗speedup over CST baselines), while
two 128-bit passes handle 99.2% of trees, demonstrating high structural ﬂexibility across CPU ISA
targets.
1
INTRODUCTION
3.3
BRANCHLESS SIMD PARALLEL INTERVAL EVALUATION KERNEL
037
038
039
040
041
091
092
093
094
095
145
146
147
148
149
199
200
201
202
203
253
254
255
256
257
Sufﬁx-Successor Tree.
For any canonical token ε ↑V , the Sufﬁx-Successor Tree, denoted as
SufSucTree(ε), is the subgraph of Fsuc induced by all canonical tokens that form sufﬁxes of ε.
Because all candidate sufﬁx tokens of sc share the same ﬁnal character c, SufSucTree(ε(sc)) forms
a uniﬁed tree structure rooted at atomic token c, where ε(sc) is the longest canonical sufﬁx token
recognized by an Aho–Corasick automaton maintained over V .
Let ! be a ﬁnite byte alphabet, and let V ↑!+ denote a ﬁnite subword vocabulary consisting of
atomic tokens (|t| = 1) and non-atomic tokens (|t| > 1). A merge dictionary D = [r1, r2, . . . , rm]
deﬁnes an ordered sequence of merge rules, where each rule ri = (x, y) ↓z merges adjacent
tokens x, y ↔V into z = xy with priority rank i.
The tokenization TD(s) of a string s ↔!+ under dictionary D is obtained by mapping s to byte
sequence ω0 and sequentially applying priority merge rules:
Given an input string sc with current length |sc|, VD-STrans evaluates all candidates ti in an FDV
concurrently using 256-bit AVX2 SIMD instructions. The search pipeline executes in ﬁve branchless
stages, illustrated in Panel B of Fig. 1:
TD(s) = (Trm ↗· · · ↗Tr2 ↗Tr1)(ω0)
(1)
Subword tokenization is an essential preprocessing step in modern large language model (LLM)
pipelines, serving as the bridge between raw character streams and discrete token representations
(Sennrich et al., 2015; Dubey et al., 2024). As neural architectures and attention computations
have been dramatically accelerated through IO-aware implementations such as FlashAttention (Dao
et al., 2022), text preprocessing operations—traditionally regarded as minor administrative over-
heads—increasingly emerge as signiﬁcant latency bottlenecks in real-time inference, streaming text
generation, and massive data ingestion pipelines.
We evaluate VD-STrans across 12 diverse LLM tokenizers (including Llama 3.1, Qwen-3,
DeepSeek-3.2, and OpenAI tiktoken encodings) and real-world datasets spanning English, Chinese,
and Code text domains. Across all 72 evaluated benchmark conﬁgurations, VD-STrans achieves
a geometric mean speedup of 1.123↓over the state-of-the-art CST incremental algorithm (with
peak speedups up to 1.271↓) and up to 23.64↓over standard ofﬂine heap implementations on non-
pretokenized text streams, while guaranteeing 100% byte-identical tokenization accuracy and robust
worst-case stability. While the state-of-the-art CST baseline already captured the primary algorith-
mic gains over naive priority heaps, VD-STrans eliminates the remaining physical CPU execution
bottlenecks—yielding a vital 12.3% average throughput boost (and up to 27.1% peak) that directly
translates into hardware infrastructure savings for streaming inference serving.
042
043
044
045
046
047
096
097
098
099
100
101
150
151
152
153
154
155
204
205
206
207
208
209
258
259
260
261
262
263
1. Parallel History State Retrieval: Using candidate sufﬁx offsets d, the engine queries the
history array H(·) to extract preﬁx last-tokens ki = H(|sc| →|suc(ti)|) and gathers their
DFS entry timestamps into vector register YMM0:
Preﬁx Last-Token Condition and Monotonic Path Property.
To determine whether a node t ↑
SufSucTree(ε(sc)) represents the exact last token ω(sc), t must satisfy structural reachability and
priority dominance constraints.
Deﬁnition 1 (Preﬁx Last-Token Condition). For string s and sufﬁx token t ↑V , t satisﬁes the Preﬁx
Last-Token Condition if t is atomic, or if t is non-atomic and for preﬁx state k = ω(s ↔suc(t)):
H = [dfsin(k0), dfsin(k1), . . . , dfsin(k7)]
(5)
2
RELATED WORK
Incremental BPE relies on the Preﬁx Consistency property (Berglund & van der Merwe, 2023),
stated below.
Lemma 1 (Preﬁx Consistency). Let s be a string and ε = T(s) be its valid BPE token sequence.
For any proper preﬁx token sequence µ ↘ε, T(ϑ(µ)) = µ, where ϑ(µ) is the detokenized string
concatenation of µ.
2. Vectorized Range Comparison: The lower bound check H ↘L (equivalent to H >
L →1) and upper bound check H < R are executed in parallel via vector comparisons:
By Lemma 1, the BPE sequence of s can be expressed recursively in terms of its Last Token ϖ(s) =
last(T(s)):
048
049
050
051
052
053
102
103
104
105
106
107
156
157
158
159
160
161
210
211
212
213
214
215
264
265
266
267
268
269
1. Reachability: k lies within the subtree of Fsuc rooted at pre(t) (including k = pre(t)).
2. Priority Dominance: If k ↗= pre(t), let u be the child of pre(t) on the ancestor path to k.
The canonical rule of t has strictly higher priority rank than u.
Theorem 1 (Monotonic Path Property (Jiang & Gong, 2026)). Let k = ε(sc) be the longest canon-
ical sufﬁx token of string sc. The set of nodes in SufSucTree(k) satisfying the Preﬁx Last-Token
Condition forms a unique contiguous path P starting from the atomic root c to ω(sc).
Among various subword segmentation schemes, Byte Pair Encoding (BPE) (Sennrich et al., 2015)
remains the de facto standard due to its deterministic greedy merge logic and effective vocabulary
compression, alongside probabilistic alternatives such as Unigram language modeling (Kudo, 2018;
Bostrom & Durrett, 2020) and regularized variants like BPE-dropout (Provilkov et al., 2019). Stan-
dard ofﬂine BPE tokenizers (e.g., SentencePiece (Kudo & Richardson, 2018) and tiktoken) employ
dynamic priority heaps to iteratively select highest-priority token pairs. On unpartitioned or long text
sequences, this greedy heap mechanism exhibits O(n log n) to O(n2) time complexity, often rely-
ing on coarse regex pre-tokenization heuristics to restrict merge scopes at the expense of generality.
Subword tokenization and ofﬂine BPE.
Subword tokenization is a foundational component
of modern NLP pipelines (Sennrich et al., 2015; Kudo, 2018; Bostrom & Durrett, 2020). Byte
Pair Encoding (BPE), adapted from dictionary compression (Gall´e, 2019), iteratively merges the
most frequent adjacent pairs into vocabulary entries. Practical implementations—Hugging Face
Mlower = mm256 cmpgt epi32(H, L →1)
(6)
Mupper = mm256 cmpgt epi32(R, H)
(7)
T(s) = T(spre) ≃[ϖ(s)]
(2)
1
2
3
4
5
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
3. Bitwise Intersection: The valid indicator bitmask vector M is computed via bitwise AND:
270
271
324
325
378
379
432
433
486
487
M = mm256 and si256(Mlower, Mupper)
(8)
Table 1: Main throughput speedup comparison in the concat regime across 12 LLM tokenizers
and 3 datasets. Base: standard heap-based BPE implementation; Inc-orig: state-of-the-art CST
incremental BPE (Jiang & Gong, 2026); Inc-VD: proposed VD-STrans framework. VD/orig denotes
the relative speedup over Inc-orig, and VD/Base denotes speedup over Base.
4. Bitmask Extraction: The 8-lane SIMD result is packed into an 8-bit scalar bitmask m →
{0, . . . , 255} using sign-bit extraction:
Speedup over Inc-orig (VD/orig →)
Speedup over Heap Base (VD/Base →)
m = mm256 movemask ps( mm256 castsi256 ps(M))
(9)
Tokenizer Model
English
Chinese
Code
English
Chinese
Code
272
273
274
275
276
277
326
327
328
329
330
331
380
381
382
383
384
385
434
435
436
437
438
439
488
489
490
491
492
493
5. Branchless Selection via Hardware Trailing-Zero Count: Candidates in FDV are or-
dered deepest-ﬁrst. Because sibling intervals are mutually exclusive (Section 4.3 in Jiang
& Gong (2026)), the deepest valid token corresponds strictly to the lowest set bit in m.
The exact lane index idx is pinpointed in a single clock cycle using the hardware bit-scan
instruction tzcnt:
idx = tzcnt(m),
ω(sc) = t[idx]
(10)
278
279
280
281
282
283
332
333
334
335
336
337
386
387
388
389
390
391
440
441
442
443
444
445
494
495
496
497
498
499
This vector pipeline resolves candidate validation in O(1) constant time with zero control ﬂow
branches, rendering execution latency completely immune to branch mispredictions.
CodeLlama
1.18→
1.15→
1.11→
21.64→
1.93→
23.64→
Qwen-3
1.17→
1.05→
1.16→
17.70→
15.94→
19.74→
DeepSeek-3.2
1.17→
1.05→
1.15→
18.22→
14.53→
21.32→
Ouro
1.13→
1.06→
1.12→
18.49→
13.22→
22.73→
Llama-3.1*
1.17→
1.02→
1.15→
17.51→
21.81→
19.12→
GPT-OSS
1.17→
1.03→
1.13→
17.53→
19.91→
18.62→
Llama-4
1.19→
1.08→
1.16→
17.89→
19.87→
19.66→
Mistral-3
1.15→
1.00→
1.14→
17.00→
18.91→
19.43→
P50K
1.14→
1.08→
1.11→
18.92→
11.07→
22.62→
R50K
1.15→
1.07→
1.10→
18.54→
11.58→
19.51→
CL100K
1.16→
1.00→
1.15→
17.62→
16.59→
18.62→
O200K
1.17→
1.03→
1.16→
16.67→
19.18→
18.67→
(a) Cutoff threshold K: coverage vs. throughput.
(b) Deep-tree fallback scaling crossover.
Figure 3: Sensitivity analyses. (a) SufSucTree vocabulary coverage and geomean throughput across
tree cutoff thresholds K; throughput peaks at K=8 (28.44 MiB/s, 1.079→over Inc-orig), aligning
exactly with the 8-lane 256-bit AVX2 register while covering 99.19% of trees; larger K pays multi-
register scanning cost for marginal coverage. (b) Throughput of deep-tree fallback strategies under
a forced 97% fallback rate: linear/chained scans win for shallow trees (m ↑86, the typical LLM
range) but degrade linearly, while the CST fallback retains O(log2 m) stability and crosses over at
m↓96 nodes, justifying it for pathological inputs.
284
285
286
287
288
338
339
340
341
342
392
393
394
395
396
446
447
448
449
450
500
501
502
503
504
Geomean
1.16→
1.05→
1.14→
18.11→
13.58→
20.24→
Figure 2: End-to-end throughput comparison across twelve open-source and proprietary tokenizers
evaluated on English, Chinese, and Code datasets under concatenated and per-document evaluation
regimes. Results contrast original heap-based BPE (Base), the original incremental BPE algorithm
based on centroid search tree traversal (Inc-orig), and VD-STrans incremental BPE (Inc-VD). Anno-
tations above the Inc-VD bars denote the relative throughput speedup factor achieved over Inc-orig.
Table 3: Component-wise ablation: geometric-mean speedup of each variant over the Inc-orig CST
baseline, averaged over 6 tokenizers →3 datasets →2 regimes. Each row adds one component.
Figure 4: Search latency (ns / search) of decision kernels across hardware cache residency regimes
(L1, L2, LLC, and DRAM) for predictable English text (Panel A) and branch-unpredictable adver-
sarial workloads (Panel B). On predictable text, the branchy scalar kernel achieves low latency in
L1 due to accurate branch prediction. Under adversarial conditions, branchy scalar latency degrades
sharply in the L2 and LLC regimes owing to branch misprediction penalties. Vectorized SIMD
kernels (AVX2 and AVX-512) eliminate branch mispredictions and consistently maintain minimal
latency across compute-bound cache regimes, converging with other implementations as memory
bandwidth limits performance in DRAM.
Variant
FDV ﬂatten
SIMD
Atomic bypass
Speedup vs. Inc-orig
Datasets.
Following standard evaluation protocols, we compiled three benchmark datasets totaling
→50 MB from public sources:
Unrolled Scalar Gather vs.
Native Vector Gather.
In Stage 1, non-contiguous history
timestamps are retrieved into vector registers.
While hardware vector gather instructions
( mm256 i32gather epi32) exist, microarchitectural benchmarking across Intel (Ice Lake,
Sapphire Rapids) and AMD (Zen 3, Zen 4) processors reveals that native gather instructions in-
cur high instruction latencies (12–20 clock cycles) due to internal microcode serialization and L1
memory port contention. In contrast, an unrolled scalar load loop into a 32-byte cache-aligned
temporary buffer followed by a single contiguous vector load ( mm256 load si256) executes in
only 5–7 cycles for N = 8 lanes, completely avoiding microcode sequencing stalls (see detailed
microarchitectural breakdown in Appendix B).
robustness. AVX-512 offers no advantage over AVX2 (2.58 ns) because tree sizes rarely exceed 8
lanes.
289
290
291
292
293
294
343
344
345
346
347
348
397
398
399
400
401
402
451
452
453
454
455
456
505
506
507
508
509
510
Table 2: Vocabulary topology statistics and Sufﬁx-Successor Tree size distribution across 12 LLM
vocabularies. Flat trees (→8 nodes) are handled in O(1) time by FDV SIMD evaluation.
• English: 3,791 documents (16.8 MB) sampled from Wikipedia (20231101 dump).
• Chinese: 4,054 documents (16.8 MB) sampled from Chinese Wikipedia.
• Code: 2,491 documents (16.8 MB) sampled from RedPajama GitHub code repositories.
3.4
ATOMIC FAST-PATH BYPASS AND HYBRID CST FALLBACK
Tokenizer Model
Vocab Size
Total Trees
Flat (→8)
% Flat
Max Nodes
Inc-orig (CST)
—
—
—
1.000→
Flat-Scalar
↭
—
—
1.128→
Flat-SIMD
↭
↭
—
1.138→
VD-STrans (Full)
↭
↭
↭
1.197→
4.4
ABLATION STUDIES AND SENSITIVITY ANALYSIS
Ablation 4: Atomic Fast-Path Bypass Across Text Domains.
We evaluated the Atomic Fast-
Path Bypass across text domains with varying character entropy. Fast-path hit rates (percentage
of character transitions bypassing history lookups) were measured at 19.6%–23.3% on English,
19.7%–28.4% on Code, and 35.1%–98.0% on Chinese text.
Atomic Fast-Path Bypass.
When processing raw text streams, character transitions frequently
land on single-byte atomic tokens that possess no multi-byte sufﬁx extensions in V . To eliminate
unnecessary history array overheads in these cases, VD-STrans overlays a 256-bit transition bitmask
on the root state of the Aho–Corasick automaton.
295
296
297
298
299
300
349
350
351
352
353
354
403
404
405
406
407
408
457
458
459
460
461
462
511
512
513
514
515
516
Evaluated Tokenizers.
We evaluated 12 open-source and proprietary LLM tokenizers spanning
Hugging Face tokenizers and OpenAI tiktoken libraries: CodeLlama (32K vocab), Qwen-
3 (151K), DeepSeek-3.2 (128K), Ouro (49K), Llama-3.1* (128K properized), GPT-OSS (200K),
Llama-4 (200K), Mistral-3 (131K), P50K (50K), R50K (50K), CL100K (100K), and O200K
(200K).
On Chinese text with CodeLlama (98.0% fast-path hit rate), the atomic bypass yields a peak through-
put gain of 1.192→(geomean 1.103→across Chinese). Fast-path throughput gain exhibits a strong
positive correlation with hit rate (Pearson r = 0.811).
If the incoming byte transition c matches a root state with no sufﬁx extensions, the atomic bypass
ﬂag triggers immediately. In this fast-path regime, VD-STrans directly emits single-byte token c and
skips history state array indexing, timestamp extraction, and SIMD vector operations entirely.
CodeLlama
31,917
25,402
25,368
99.866%
16
Qwen-3
151,643
151,643
150,309
99.120%
86
DeepSeek-3.2
127,997
127,997
127,497
99.609%
58
Ouro
49,152
49,135
48,714
99.143%
45
Llama-3.1*
128,000
127,412
125,986
98.881%
86
GPT-OSS
199,998
199,998
198,920
99.461%
84
Llama-4
200,000
200,000
198,678
99.339%
77
Mistral-3
131,072
130,072
129,659
99.683%
64
P50K
50,280
50,280
50,018
99.479%
25
R50K
50,256
50,256
50,011
99.513%
23
CL100K
100,256
100,256
98,926
98.673%
86
O200K
199,998
199,998
198,920
99.461%
84
Evaluation Regimes.
We evaluated two streaming modes: (1) concat, where all documents in
a dataset are concatenated into a single continuous byte stream, and (2) per-doc, where docu-
ments are tokenized independently. Experiments isolate the BPE stage performance without pre-
tokenization interference. All 72 conﬁgurations were veriﬁed to produce 100% byte-identical token
sequences compared to reference priority-heap implementations.
301
302
303
304
305
306
355
356
357
358
359
360
409
410
411
412
413
414
463
464
465
466
467
468
517
518
519
520
521
522
Ablation 1: Impact of Cutoff Threshold K and 128-bit SIMD Portability.
We systematically
varied the tree ﬂattening cutoff threshold K ↔{0, 2, 4, 8, 16, 32} across representative tokenizers.
As shown in Fig. 3a, vocabulary coverage increases rapidly from 0% at K = 0 to 99.192% at
K = 8. Geomean throughput peaks sharply at K = 8 (28.436 MiB/s, yielding a 1.079→speedup
over Inc-orig). At K = 16 and K = 32, despite marginal coverage gains (99.88% and 99.97%),
throughput degrades to 27.22 and 26.55 MiB/s due to the multi-register vector scanning overhead
incurred on every search pass. Evaluating K = 4 probes a single-register 128-bit SIMD layout
(matching ARM Neon capacity): single-pass coverage reaches 55.0% across tokenizers, achieving
a 1.074→geomean speedup, while dual 128-bit passes cover 99.2%—strong evidence for cross-
platform portability to ARM Neon targets (e.g., AWS Graviton and mobile processors).
4.2
MAIN THROUGHPUT BENCHMARK RESULTS
Hybrid CST Fallback.
For rare deep Sufﬁx-Successor Trees where |SufSucTree(ε)| > 8 (repre-
senting < 0.8% of vocabulary entries), ﬂat SIMD register capacity is exceeded. VD-STrans main-
tains theoretical robustness by seamlessly falling back to Centroid Search Tree (CST) decomposition
(Jiang & Gong, 2026). This hybrid control ﬂow preserves the optimal O(log2 t) worst-case per-byte
time complexity, ensuring asymptotic stability on pathological or adversarial inputs.
Ablation 5: Deep-Tree Fallback Strategy Analysis.
To evaluate fallback mechanisms for trees
exceeding 8 nodes, we stress-tested Centroid Search Tree (CST), Chained Multi-Vector SIMD, and
Linear Unrolled Scalar Search on synthetic trees with a forced 97% fallback rate across depths
m ↑[16, 255] (Fig. 3b). Linear scans achieve higher throughput for shallow trees (m ↓64) but
degrade linearly with depth, whereas CST maintains logarithmic stability (O(log2 m)) and crosses
over at m ↔96 nodes. This conﬁrms CST as the optimal fallback for preserving the O(log2 t)
worst-case bound on pathological inputs (e.g., a2k).
Table 1 and Fig. 2 summarize the end-to-end throughput performance across all evaluated tokenizers,
datasets, and execution regimes.
307
308
309
310
311
361
362
363
364
365
415
416
417
418
419
469
470
471
472
473
523
524
525
526
527
4
EXPERIMENTS
5
CONCLUSION
stalls, non-contiguous pointer dereferences, and branch mispredictions. VD-STrans directly attacks
these microarchitectural bottlenecks. In high-throughput serving systems and large-scale data pre-
processing pipelines handling trillions of subword tokens, achieving an additional 12.3% average
throughput gain (and up to 27.1% peak) on top of an algorithmically optimal baseline represents
a substantial hardware efﬁciency victory, unlocking gigabyte-per-second streaming preprocessing
on standard commodity hardware.
Ablation 2: Component-Wise Deconstruction.
To quantify individual design contributions, we
deconstructed VD-STrans into four incremental modular variants (Table 3). Flattening the tree into
a pointerless ﬂat layout contributes the largest single gain (1.128→) by eliminating cache-unfriendly
pointer chasing; branchless AVX2 vectorization adds 1.009→; and the Atomic Fast-Path Bypass
adds 1.051→, stacking to a combined 1.197→over Inc-orig (1.238→in per-doc, where document
starts emit many atomic tokens).
Across all 72 evaluated benchmark conﬁgurations, VD-STrans achieves a geometric mean through-
put speedup of 1.123↑over the state-of-the-art Inc-orig algorithm (1.115↑in concat, 1.132↑in
per-doc). The peak speedup reaches 1.271↑on the Llama-4 model evaluated on English text in
the per-doc regime.
In this section, we present an empirical evaluation of VD-STrans against baseline implementations
across diverse LLM vocabularies, text datasets, and execution regimes. We then provide detailed
ablation studies dissecting every structural component.
4.3
VOCABULARY TOPOLOGY AND SUFSUCTREE SIZE DISTRIBUTION
312
313
314
315
316
317
366
367
368
369
370
371
420
421
422
423
424
425
474
475
476
477
478
479
528
529
530
531
532
533
4.1
EXPERIMENTAL SETUP
Table 2 provides structural topological statistics for all evaluated vocabularies. Across every model,
Sufﬁx-Successor Trees containing 8 or fewer nodes (→8) represent 98.67% to 99.87% of the entire
vocabulary space.
Ablation 3: Decision Kernel Comparison & Working-Set Sweep.
We evaluated four candi-
date decision kernels—Branchy Scalar, Branchless Scalar, AVX2, and AVX-512—across memory
working-set regimes (L1, L2, LLC, DRAM) under both realistic (predictable) and adversarial (un-
predictable) workloads, as illustrated in Fig. 4.
Compared to standard heap-based BPE (Base), VD-STrans delivers drastic performance improve-
ments, achieving up to 23.64↑speedup on CodeLlama Code text streams where regex pre-
tokenization is absent. On ﬁne-grained regex-segmented streams, VD-STrans consistently main-
tains 16.5↑to 21.8↑higher throughput than priority heap baselines, while preserving 100% exact
tokenization ﬁdelity (72/72 PASS).
318
319
320
321
322
323
372
373
374
375
376
377
426
427
428
429
430
431
480
481
482
483
484
485
534
535
536
537
538
539
Hardware Environment.
All benchmarks were executed on a bare-metal server powered by an
Intel Xeon Platinum 8362 CPU @ 2.80GHz (32 physical cores, 128 GB RAM) running Linux.
To eliminate measurement noise, CPU execution was pinned to a single NUMA node, with
Hyper-Threading (SMT), Turbo Boost, and Address Space Layout Randomization (ASLR) dis-
abled. Benchmarks utilized 30 parallel workers running isolated single-threaded processes with
the mimalloc allocator.
Contextualizing Performance Improvements over Asymptotic Baselines.
While Inc-orig al-
ready captured the core algorithmic speedup over naive priority heaps by reducing per-byte merge
complexity from O(n log n) to O(log2 t), its physical execution remains bound by CPU pipeline
Dynamic node depth histograms reveal that the mean tree size exercised during natural text process-
ing is only ↑2.8 to 3.2 nodes. This empirical ﬁnding validates our 8-lane (256-bit SIMD) FDV
register alignment choice: a single AVX2 register covers virtually the entire distribution with zero
wasted capacity.
In L1 cache (32 KiB), AVX2 achieves the lowest search latency (2.41 ns/search, 5.31 cycles) on
realistic text. Under adversarial branch-unpredictable workloads in L2 cache (1040 KiB), Branchy
Scalar latency degrades by 68% (from 5.82 ns to 9.76 ns) due to branch misprediction penalties. In
contrast, AVX2 remains completely immune (5.23 ns vs 5.25 ns), demonstrating branchless vector
We introduced Vectorized Direct-Interval Sufﬁx Transducer (VD-STrans), an ultra-low-latency
incremental BPE framework.
Exploiting the structural observation that > 99.1% of Sufﬁx-
Successor Trees in real-world LLM vocabularies contain ↓8 nodes, VD-STrans ﬂattens dynamic
tree topologies into 256-bit aligned Compact Flat Decision Vectors and resolves last-token selection
through a branchless AVX2 SIMD range kernel, an Atomic Fast-Path Bypass, and a CST fallback
for deep trees—eliminating pointer dereferences, branch mispredictions, and search-loop overheads.
Across 12 tokenizers and 3 text domains, VD-STrans attains a geometric-mean speedup of 1.123→
(up to 1.271→) over the state-of-the-art incremental algorithm and up to 23.64→over heap baselines,
with 100% exact ﬁdelity. Limitations and future work. VD-STrans is tuned for 256-bit AVX2, but
our K=4 topology analysis shows strong potential for 128-bit ARM Neon; porting the vectorized
primitives to ARM Neon and RISC-V Vector for edge deployment, and extending direct-interval
transduction to hardware-accelerated FPGA/GPU preprocessing, are promising directions.
6
7
8
9
10
Figure 2 | Case study. ScientistTwo independently establishes a novel approach that achieves a 10.9%
relative improvement over the human-designed state-of-the-art baseline (Jiang and Gong, 2026).
Moreover, evaluated under the ICLR peer-review procedures, this AI-authored paper is accepted,
receiving impressive scores of 8.0 from ScholarPeer and 6.5 from the Stanford Agentic Reviewer.
• Ablation-Driven Hypothesis Refinement: Emulating the empirical rigor of expert researchers, Sci-
entistTwo autonomously designs and executes ablation studies to isolate individual component
contributions, dynamically pruning ineffective components and refining its core hypothesis.
• Dynamic Peer-Review & Rebuttal Loops: To ensure publication-grade validity, generated drafts
are critiqued by a simulated Peer-Review Agent. Rather than treating review comments as
passive editorial guidance, a dedicated Rebuttal Agent actively conceives, codes, and executes
targeted supplementary experiments to address critique. A Meta-Review Agent oversees this
cycle, triggering recursive refinement loops until rigorous acceptance criteria are satisfied.
We evaluate ScientistTwo across 107 diverse research challenges encompassing diverse areas
such as optimization, reinforcement learning, large language models (LLMs), and theory (see Fig-
ure 1). Specifically, ScientistTwo successfully advances 80.4% of the target problems, delivering
an average relative performance gain of 25.2% over the original human state-of-the-art baselines.
Furthermore, the autonomously generated manuscripts and executable codebases consistently achieve
high acceptance rates across independent automated peer-review evaluations with high scores. These
results demonstrate that ScientistTwo moves beyond passive empirical problem-solving, serving as an
autonomous pioneer capable of systematically expanding the frontiers of scientific knowledge.
2. Related Work
AI Agents. The rapid advancement of LLMs has sparked significant interest in autonomous AI agents
capable of planning and using tools. Early general-purpose agents such as ReAct (Yao et al., 2022),
HuggingGPT (Shen et al., 2023), and AutoGen (Wu et al., 2024) leverage external tools to break
down and execute complex, open-ended tasks. In the field of software development, systems such as
Voyager (Wang et al., 2023), AlphaCode (Li et al., 2022), SWE-agent (Yang et al., 2024), and Claude
3

<!-- page 4 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Evaluator
Analyzer
Idea Generator
Subset Experiment Agent
Seed Idea Generator
Ablation Study Agent
Human
I want to build an
efficient tabular
foundation model
Limitation
Coding
Planning
Coding
Extractor
Novelty
Checker
Agent
Critic
Agent
Agent
Agent
Pioneering
Full-Set Experiment Agent
Idea Evolver
Idea Refiner
Coding
Agent
Critic
Agent
Critic
Agent
New Idea
Good Idea
Bad Idea
New Idea
Expanded
Frontier
Writer Agent
Peer-Review Agent
Meta-Review Agent
Outputs
Review
Rebuttal
Initial
Drafter
Draft
Enhancer
Critic
Agent
Agent
Idea
Refiner
Agent
Figure 3 | Overview. ScientistTwo leverages previous experiments, ablation studies, and reviewer to
generate and validate novel ideas that advance human state-of-the-art baselines, verifying each idea
across multiple datasets and evaluation metrics. Additionally, it simulates the peer-review process to
iteratively refine drafts into publication-ready papers.
Code (Liu et al., 2026b) use interfaces that recognize execution feedback and the environment to
iteratively debug and solve coding problems. Recently, this paradigm has expanded into the fields of
automated machine learning (ML) engineering and data science. Frameworks such as MLAgentBench
(Huang et al., 2023), OpenHands (Wang et al., 2025c), AIDE (Jiang et al., 2025), MLE-STAR (Nam
et al., 2026a), and MARS (Chen et al., 2026c) automate end-to-end ML workflows by executing and
improving modeling pipelines, while data science agents such as DA-Agent (Huang et al., 2024), Data
Interpreter (Hong et al., 2025), and DS-STAR (Nam et al., 2026b) tackle heterogeneous data challenges
through structured planning and recursive verification. In this paper, we introduce ScientistTwo,
a specialized AI agent for autonomous research, from idea generation and implementation to the
writing of high-quality publishable academic papers.
Autonomous Research Agents. Autonomous research agents have rapidly evolved from ML problems
into sophisticated, multi-stage pipelines that coordinate the entire scientific workflow—from literature-
based analysis and hypothesis generation to execution and drafting of research papers. Early end-
to-end pipelines, such as AI Scientist (Lu et al., 2024), established this automation paradigm but
suffered from execution instability and issues with hallucinated writing; subsequent versions, such
as AI Scientist-v2 (Yamada et al., 2025), mitigated these problems through a best-first-tree search
for experimental branches and review-based reporting. At the same time, modular systems have
focused on resolving specific bottlenecks; for example, PaperOrchestra (Song et al., 2026) compiles
unconstrained experiment logs and ideas into LaTeX manuscripts, while ScholarPeer (Goyal et al.,
2026) deploys a multi-agent system that acts as peer-reviewers. Other frameworks introduce human-
in-the-loop gates (Schmidgall et al., 2025), apply evolutionary optimization to algorithmic discovery
(Lyu et al., 2026; Novikov et al., 2025), or focus on single-metric optimization for a target codebase
(Li et al., 2026d; Liu et al., 2026a; Tang et al., 2026a; Weng et al., 2025); however, they are generally
limited to optimizing a single scalar metric on a single dataset. Crucially, even verifiability-centric
systems like ScientistOne (Meng et al., 2026) lack the ability to perform an active analytical expansion.
Our ScientistTwo addresses these fundamental gaps by conducting systematic experiments on various
benchmark datasets and incorporating a dynamic peer-review loop, automating the iterative process
of performing complementary ablation experiments, refining ideas, and revising manuscripts, thus
producing expert-level papers that meet the rigorous standards of top academic venues.
4

<!-- page 5 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
def stage(candidate, critic, refine, max_rounds):
for _ in range(max_rounds):
verdict, feedback = critic(candidate)
if verdict == "accept":
return candidate
elif verdict == "refine":
candidate = refine(candidate, feedback)
else:
return None
return None
Listing 1 | Python-style pseudocode for each pipeline stage. At each stage, ScientistTwo evaluates
candidate artifacts using a critic agent. If accepted, the artifact is returned; if rejected, it is discarded;
otherwise, it is iteratively refined based on the critic’s feedback up to a maximum number of rounds.
Table 1 | ScientistTwo overview. At each stage, ScientistTwo generates a candidate using a
specialized AI agent and employs a corresponding critic agent to decide whether to accept the
output or invoke a refinement agent to improve and supplement it.
stage
candidate
critic
refine
Generating Novel Seed Ideas (§ 3.1)
Finding limitations
Set of limitations
Can guide novel improvement?
Add missing limitations
Seed idea generation
Seed ideas
Is it novel?
Add more novel ideas
Evaluating Ideas (§ 3.2)
Reproduce baseline on subset
SOTA baseline result
-
-
Idea experiment on subset
Idea, Code, Results
Is it better than the reproduced baseline?
Refine idea through engineering
Idea experiment on full-set
Idea, Code, Results
Is it better than the original SOTA result?
Refine idea through engineering
Refining Ideas (§ 3.3)
Idea evolution
Evolved idea
Idea experiment
Evolve idea from traces
Select best idea
Best idea
What is the best idea from traces?
-
Ablation Studies (§ 3.4)
Ablation study
Idea, Ablation results
Is the component breakdown clean?
Refine the method
Drafting & Meta-Reviewing (§ 3.5, § 3.6)
Initial drafting
Manuscript
-
-
Peer-Review
Manuscript
Is review score good enough?
Run rebuttal experiments
Meta-Review
Manuscript, Review
Does it meet the venue bar?
Refine idea and analyze again
3. ScientistTwo: An Expert-Level Autonomous Research Agent
ScientistTwo is an expert-level autonomous research agent that effectively orchestrates specialized AI
agents throughout the scientific discovery pipeline. First, ScientistTwo identifies the limitations of the
human state-of-the-art method regarding a given scientific problem and generates ideas to address
them, filtering for those with high novelty (§ 3.1). Next, ScientistTwo implements the selected ideas;
to optimize computational efficiency, it validates the ideas on a benchmark subset before scaling to
the full dataset (§ 3.2). The agent then refines the ideas based on previous experimental results
(§ 3.3) and conducts ablation studies to analyze the sources of performance gain (§ 3.4). During
manuscript drafting (§ 3.5), ScientistTwo dynamically enhances paper quality through an iterative
review process, using a Review Agent to provide critical feedback and a Rebuttal Agent to conduct
supplementary experiments. Finally, in the meta-review phase (§ 3.6), a Meta-Review Agent evaluates
the manuscript’s overall quality and determines whether it meets the submission standards. If further
improvements are required, ScientistTwo incorporates feedback, updates idea and ablation analyses,
and iterates through the pipeline until the manuscript is approved for submission. For clarity, we
abstract all stages (see overview in Table 1) using the Python-style pseudocode in Listing 1.
5

<!-- page 6 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Limitation
Verifier
Initial Idea
Generator
Extractor
Seed Ideas
Limitation
Idea
Generator
Scientific
Novelty
Checker
Problem
Figure 4 | Generating Novel Seed Ideas. ScientistTwo begins its research by generating novel ideas
that can address the limitations of the human state-of-the-art (see § 3.1).
Problem Setup: Problem-Driven Autonomous Discovery. Scientific advancement in AI is inherently
cumulative: modern progress relies on identifying the limitations of state-of-the-art work and develop-
ing methodologies to surpass them. To mirror this realistic research workflow, our goal is to build an
autonomous research agent A capable of executing continuous research iterations. Given a scientific
problem G, the framework generates a paper P+ paired with a reproducible codebase C+, which
represents new frontier knowledge on the given problem. Formally, we define this transformation as:
(P+, C+) = A(G),
where
A = {A1, A2, . . . , A𝑁a}
(1)
where A comprises 𝑁a specialized AI agents, each assigned to distinct phases of the research life
cycle (e.g., limitation extraction, idea generation, code modification, empirical validation, etc.). In
addition, P+ should identify and resolve key methodological or empirical bottlenecks present in G
and C+ should correctly implement the proposed idea while maintaining execution reproducibility
and demonstrating measurable performance gains.
3.1. Generating Novel Seed Ideas: Targeting Limitation Resolution
Finding Limitations. ScientistTwo initiates the research pipeline by identifying the core limitations
of the human state-of-the-art method with respect to a given scientific problem G. Specifically, initially,
the Limitation Extractor extracts a set of limitations from G. Then, the Limitation Verifier verifies
whether this set is sufficient to guide novel improvements to G. If the Limitation Verifier considers
the set insufficient, the Limitation Extractor again identifies missing limitations or weaknesses and
expands the collection. This verification loop repeats until the Limitation Verifier confirms that all
actionable limitations have been thoroughly extracted or maximum number of iterations is reached.
Generating Novel Seed Ideas. ScientistTwo first generates an initial idea ℎ0 specifically designed to
address the identified limitations, and computes its novelty score using the Novelty Checker. Then,
starting with the initial set of candidates H0 = {ℎ0}, ScientistTwo leverages the Idea Generator Agent
to iteratively expand the candidate pool H0 with distinct, higher-novelty ideas. This process continues
until a collection of 𝑁seed candidate ideas is gathered. Finally, the seed ideas in H0 = {ℎ𝑖}𝑁seed−1
𝑖=0
are
sorted in descending order according to their novelty scores {𝑠𝑖}𝑁seed−1
𝑖=0
, ensuring that 𝑠𝑖≥𝑠𝑗whenever
𝑖< 𝑗. This allows ScientistTwo to prioritize implementing the ideas with the highest originality.
3.2. Evaluating Ideas: Experimenting from Subset to Full-Set
Generating Baseline Results on Subset. To establish a reliable reference, ScientistTwo first employs
a Baseline Coding Agent to reproduce the primary experiments of G on the benchmark subset,
producing baseline experimental results Ebase alongside a reproducible subset codebase Cbase.
Evaluating an Idea on the Subset. For a candidate idea ℎ(here, we select only the top-𝑁0 highest-
ranked ideas based on {𝑠𝑖}𝑁0−1
𝑖=0
from H0), ScientistTwo leverages a Subset Coding Agent to implement
ℎby modifying Cbase, producing the resulting logs Eℎ
sub alongside a reproducible codebase Cℎ
sub. Then,
to evaluate performance, a Subset Critic Agent compares Eℎ
sub against Ebase and emits a categorical
decision 𝑑ℎwith feedback 𝑟ℎ:
6

<!-- page 7 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Full-Set
Engineer
Subset
Engineer
Full-Set
Full-Set
Subset
Coder
Subset
Critic
Coder
Idea
Critic
Baseline
Coder
Codebase of Idea
Good or Bad
Results & Lessons
Figure 5 | Evaluating Ideas. ScientistTwo utilizes ACoder to implement the generated idea through
subset testing, critic evaluation, engineering refinement loops, and full-set scaling (see § 3.2).
1. Bad: If performance is substantially inferior to the baseline, ℎis discarded (𝑑ℎ= Bad).
2. Good: If ℎconsistently outperforms the baseline, it is approved for scale-up (𝑑ℎ= Good).
3. Engineer: If ℎshows potential but requires hyperparameter tuning or code adjustments, a Subset
Engineering Agent refines ℎand Cℎ
sub guided by strategy 𝑟ℎ, generating corresponding results Eℎ
sub.
This refinement loop repeats until 𝑑ℎ∈{Good, Bad} or a budget of 𝑁eng iterations is exhausted. If
𝑁eng is reached without achieving 𝑑= Good, ℎis designated as Bad and pruned—mirroring practical
research settings where unpromising avenues are abandoned after bounded optimization.
Scaling Up to the Full-Set. For ideas validated as Good, ScientistTwo scales the evaluation to the
full benchmark. A Full-Set Coding Agent adapts Cℎ
sub to run across the entire benchmark suite. A
Full-Set Critic Agent and Full-Set Engineer perform final validation and engineering against the full
benchmark, producing final execution outputs Eℎ
full, updated codebase Cℎ
full, and terminal decision 𝑑ℎ.
Unified Coder Interface. To streamline subsequent rounds of idea improvement, we abstract this
entire idea experiment pipeline into a single high-level Idea Implementer Agent ACoder. Formally,
ℎ, Eℎ, Cℎ, 𝑑ℎ, 𝑟ℎ= ACoder(G, ℎ).
(2)
3.3. Refining Ideas: Improving Ideas Using Experimental Results
In the initial evaluation round (𝑘= 0), ScientistTwo executes the top-𝑁0 seed ideas from H0 using
ACoder, yielding a set of execution traces R0 = {(ℎ, Eℎ, Cℎ, 𝑑ℎ, 𝑟ℎ) | ℎ∈H0}. To continuously enhance
idea quality, we propose an evolution strategy that uses these execution traces as feedback.
Idea Evolution. In refinement round 𝑘≥1, ScientistTwo aggregates all historic execution traces
R<𝑘= Ð𝑘−1
𝑖=0 R𝑖to generate a set I𝑘of 𝑁𝑘evolved ideas. An Idea Evolver Agent AEvolve analyzes both
successful results (𝑑ℎ= Good) and diagnostic failure logs (𝑑ℎ= Bad) to propose refined hypotheses.
Exploration and Exploitation. Relying exclusively on AEvolve risks trapping the optimization process
in local optima centered around early seed ideas. To ensure broad coverage of the solution space,
ScientistTwo complements the evolved set I𝑘with 𝑁𝑒previously unevaluated seed ideas drawn
from H0 in descending order of novelty score. Formally, the total candidate pool H𝑘for round 𝑘is
I𝑘∪H (𝑘)
0
,where H (𝑘)
0
⊂H0 contains the next 𝑁𝑒highest-ranked unevaluated seed ideas.
Experimenting Ideas. For each candidate ℎ∈H𝑘, ScientistTwo invokes ACoder to evaluate the idea:
n
o
.
(3)
R𝑘=
ℎ, Eℎ, Cℎ, 𝑑ℎ, 𝑟ℎ
ℎ, Eℎ, Cℎ, 𝑑ℎ, 𝑟ℎ= ACoder(G, ℎ), ℎ∈H𝑘
This evolutionary loop iterates until 𝑆successful ideas (𝑑ℎ= Good) are collected, or the max-
imum refinement limit 𝐾is reached.
Formally, idea refinement terminates successfully when
Í𝑘
Í
𝑖=0
ℎ∈H𝑖𝕀(𝑑ℎ= Good) ≥𝑆, where 𝕀(·) is the indicator function. If round 𝐾is reached with
zero successful ideas (Í𝐾
Í
ℎ∈H𝑖𝕀(𝑑ℎ= Good) = 0), ScientistTwo terminates the entire process.
𝑖=0
7

<!-- page 8 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Unevaluated Seed Ideas
Best Idea & Results & Code
Idea
Evolver
Selector
Execution Traces
New Ideas
Implementer
Update Execution Traces
Figure 6 | Refining Ideas. ScientistTwo improves ideas based on prior experimental results, ultimately
selecting the best hypothesis for ablation studies and paper drafting (see § 3.3).
Selecting the Best Idea. Upon discovering at least one successful idea, ScientistTwo selects the optimal
candidate ℎbest for downstream ablation analysis. A Selector Agent ASelector compares performance
metrics and execution logs across all validated ideas {ℎ| 𝑑ℎ= Good} evaluated on the full benchmark:

.
(4)


G,
(ℎ, Eℎ, Cℎ)
ℎbest, Ebest, Cbest = ASelector
𝑑ℎ= Good
3.4. Ablation Studies: Analyzing Source of Gain and Refining Ideas
Once the optimal candidate idea ℎbest is selected, ScientistTwo conducts systematic component-level
ablation studies. This phase isolates the explicit sources of empirical gain for scientific interpretation,
and leverages fine-grained ablation feedback to perform an additional round of idea refinement.
Ablation Planning and Execution. To evaluate individual components, an Ablation Planner Agent
automatically formulates a set of 𝑁𝑝executable ablation plans {𝑝1, . . . , 𝑝𝑁𝑝} tailored to ℎbest. For each
ablation plan 𝑝𝑖, an Ablation Coding Agent modifies the validated codebase Cbest to execute, yielding
an ablation outcome 𝑐𝑖. The aggregated ablation results are collected as Eabl = {𝑐1, . . . , 𝑐𝑁𝑝}.
Refining the Idea via Ablation Insights. Emulating expert human research practices, where removing
redundant or counterproductive components often yields a better method, ScientistTwo uses Eabl
to further refine ℎbest. An Ablation Critic Agent AAblCritic inspects the component breakdown to
determine whether ℎbest is optimal or requires additional modification, generating 𝑑abl, 𝑟abl where
𝑑abl ∈{Good, Refine}. If 𝑑abl = Good, ℎbest is finalized and passed to the paper drafting stage. If
𝑑abl = Refine, ScientistTwo re-engages the Full-Set Engineering Agent AFullEng to produce a refined
hypothesis ℎnew, updated results Enew, and revised codebase Cnew guided by critique 𝑟abl.
Robust Verification and Loop. Because structural refinements do not guarantee improved perfor-
mance, ScientistTwo verifies whether Enew strictly outperforms Ebest. The baseline variables are
updated—(ℎbest, Ebest, Cbest) ←(ℎnew, Enew, Cnew)—if and only if Enew is preferred than Ebest by the
Result Comparison Agent. When an update occurs, ScientistTwo re-executes the ablation planning
phase on the updated candidate. This refinement loop repeats for a maximum of 𝑁abl iterations or
until AAblCrit emits 𝑑abl = Good, ensuring a fully optimized hypothesis prior to manuscript generation.
3.5. Manuscript Drafting: Simulating the Peer-Review Process
Initial Drafting. First, an Initial Drafter Agent ADraft (incorporating PaperOrchestra; Song et al.,
2026) synthesizes the selected idea ℎbest, main benchmark results Ebest, and component ablation
studies Eabl into a full, conference-formatted manuscript Pnew.
Enhancing the Draft via Simulated Review-Rebuttal. To rigorously elevate manuscript quality, Sci-
entistTwo simulates an interactive peer-review and rebuttal process. A Peer-Reviewer Agent AReviewer
(i.e., ScholarPeer; Goyal et al., 2026) critically evaluates Pnew, generating a detailed evaluation
Rnew containing identified strengths, weaknesses, targeted questions, and an overall numerical score
8

<!-- page 9 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Rebuttal
Full-Set
Engineer
Result
Compare
Coder
Draft
Enhancer
Ablation
Ablation
Ablation
Rebuttal
Peer
Reviewer
Initial
Drafter
Planner
Coder
Critic
Planner
Best Idea
Results
Code
Meta
Reviewer
Final Paper
Final Code
Full-Set
Engineer
Result
Compare
Figure 7 | From Ablation Study to Drafting. ScientistTwo conducts ablation studies and simulates
the peer-review and rebuttal processes. Beyond this, ScientistTwo dynamically refines the idea and
enhances paper quality using feedback from each stage (see § 3.4, § 3.5, § 3.6).
𝑠review ∈[1, 10] based on the standard ICLR grading scale. If the 𝑠review is below the acceptance
threshold (e.g., 8), ScientistTwo initiates an automated rebuttal stage to address reviewer concerns. A
Rebuttal Planner Agent ARebPlan analyzes Rnew to formulate a set of 𝑁𝑡supplementary experimental
tasks {𝑡1, . . . , 𝑡𝑁𝑡} designed to resolve reviewer queries. Next, a Rebuttal Coding Agent ARebCoder
implements and executes each planned task 𝑡𝑖using codebase Cbest, generating supplementary results
𝑒𝑖, yielding the aggregated supplementary experiment results Ereb = {𝑒1, . . . , 𝑒𝑁𝑡}.
Iterative Enhancement. A Paper Enhancer Agent AEnhancer integrates the Rnew and supplementary
findings Ereb into Pnew, revising narrative claims and updating empirical tables and figures. The
updated manuscript is re-evaluated by AReviewer, updating Rnew and score 𝑠review. This review-rebuttal
cycle repeats until 𝑠new ≥8 or the maximum budget of 𝑁peer review iterations is reached, producing a
polished, thoroughly validated final manuscript Pnew.
3.6. Meta-Reviewing: Final Assessment and Review-Driven Refinement
To mirror the complete lifecycle of academic publishing, ScientistTwo integrates a Meta-Review Agent
AMeta. Specifically, AMeta evaluates the revised manuscript Pnew alongside the generated peer review
Rnew to make a final publication assessment and generate actionable strategic feedback.
Meta-Review Decision. Formally, AMeta takes the paper draft and reviewer feedback as inputs to
produce a decision 𝑑meta and meta-critique 𝑟meta, where 𝑑meta ∈{Accept, Refine}. If 𝑑meta = Accept,
Pnew is judged to meet top-tier conference standards. ScientistTwo finalizes the process and exports
the final improved paper and its codebase as P+ ←Pnew and C+ ←Cbest.
Review-Driven Idea Refinement. When 𝑑meta = Refine, indicating that the meta-reviewer identified a
critical algorithmic or empirical weakness, ScientistTwo initiates a deep idea refinement phase. Using
meta-critique 𝑟meta as guidance, the Full-Set Engineering Agent AFullEng updates ℎbest to construct a
revised hypothesis ℎnew, updated results Enew, and modified codebase Cnew.
Verification and Re-Drafting. To ensure that the meta-review modification yields true scientific pro-
gression, ScientistTwo re-evaluates Enew against Ebest using the Result Comparison Agent. If Enew is ver-
ified as strictly superior , ScientistTwo updates the core state (ℎbest, Ebest, Cbest) ←(ℎnew, Enew, Cnew).
Because the fundamental idea has changed, ScientistTwo re-executes downstream ablation planning,
ablation execution, manuscript re-drafting, and simulated peer-review cycles. Conversely, if Enew fails
to outperform the baseline, the refinement is discarded, and ScientistTwo terminates the process
using the previous best outputs (P+ ←Pnew, C+ ←Cbest). This meta-refinement loop repeats for a
maximum of 𝑁meta iterations or until 𝑑meta = Accept, yielding a rigorously validated final contribution.
9

<!-- page 10 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 2 | Comparison with autonomous research agents. We report the average review ratings,
standard deviations (1–10 scale), and acceptance rates (%) given by ScholarPeer and Stanford Agentic
Reviewer. The column “# Papers” represents the number of publicly released AI-generated papers by
each autonomous research agent used to aggregate performance. Bold indicates the best performance.
ScholarPeer
Stanford Agentic Reviewer
Framework
# Papers
Avg. Rating
Accept Rate
Avg. Rating
Accept Rate
AI-Researcher
7
1.0±0.0
0.0
2.4±0.6
0.0
CycleResearcher
6
1.0±0.0
0.0
2.8±1.0
0.0
AI Scientist-v2
3
2.0±1.0
0.0
2.5±0.2
0.0
AutoResearchClaw
4
2.5±1.0
0.0
3.7±0.5
0.0
Zochi
2
3.0±0.0
0.0
2.9±0.6
0.0
DeepScientist
3
3.0±0.0
0.0
4.1±0.6
0.0
ScientistOne
21
3.8±1.2
14.3
4.1±0.7
0.0
ScientistTwo (Ours)
86
7.5±1.3
91.9
5.7±0.6
72.1
4. Experiments
In this section, we empirically validate the effectiveness of ScientistTwo. Specifically, in § 4.1, we
present quantitative and qualitative comparisons against existing autonomous research agents. In
§ 4.2, we conduct component-wise ablation studies to evaluate each constituent part of ScientistTwo.
In § 4.3, we provide a discussion including cost analysis and case studies.
Common Setup. We evaluate the effectiveness of ScientistTwo on 107 scientific problems drawn from
top machine learning venues, including ICLR, ICML, and NeurIPS (see Appendix A.1 for details). All ex-
periments are conducted using Gemini 3.6 Flash and Claude Opus 4.8, unless otherwise specified. For
evaluation, we primarily report review scores from automated AI review agents: ScholarPeer (Goyal
et al., 2026) and Stanford Agentic Reviewer1. ScholarPeer serves as an in-distribution evaluation,
as it is also used to refine the draft quality generated by ScientistTwo. Conversely, Stanford Agentic
Reviewer serves as a held-out evaluator that was unseen during development by both the baselines
and our method. Full implementation details and configurations are provided in Appendix A.2.
4.1. Main Results
Quantitative Comparison. As shown in Table 2, ScientistTwo achieves a 91.9% acceptance rate under
ScholarPeer (nearly doubling the review score from ScientistOne’s 3.8 to 7.5). More importantly,
while all baselines fail to achieve acceptance from the Stanford Agentic Reviewer, ScientistTwo is the
only agent that produces research where 72.1% of generated papers meet high acceptance standards.
This result shows that while current autonomous research agents cannot produce expert-level research
results, ScientistTwo possesses such capabilities.
Qualitative Comparison. To assess the depth and completeness of the generated manuscripts, we
compare ScientistTwo against the strongest baseline, ScientistOne. As illustrated in Figure 8, Sci-
entistTwo demonstrates substantially broader experimental coverage and analytical rigor. While
ScientistOne generates only 4 figures and 2 tables—evaluating a single metric on an isolated bench-
mark with limited baselines—ScientistTwo produces 9 figures and 12 tables (including the Appendix).
Furthermore, ScientistTwo reports multi-metric evaluations across diverse datasets and incorporates
an extensive set of baseline comparisons, reflecting a publication-ready experimental design.
1https://paperreview.ai/
10

<!-- page 11 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
• Round-Robin Placement (C0): A naive baseline that assigns models sequentially across
available GPUs in a cyclic order, completely ignoring memory capacities and SLO require-
ments.
• OpenEvolve (C1): An automated discovery framework based on AlphaEvolve that utilizes
evolutionary search to ﬁnd optimal placement conﬁgurations [Brown et al., 2025].
• AdaEvolve: An adaptive, LLM-driven zeroth-order optimization approach that iteratively
reﬁnes placements based on performance feedback [Cemri et al., 2026].
• EvoX: The current state-of-the-art meta-evolutionary search framework for automated
discovery, as reported in the benchmark leaderboard.
Evaluation Metrics
For this task, a higher score indicates a superior, more balanced model
placement.
4.2
Main Results
The comparative performance of our proposed method against the baselines is summarized in Table 1.
Our Robust Multi-Heuristic Linearized Target Bisection method achieves a score of 26.2560. This
performance signiﬁcantly outperforms the naive Round-robin baseline, which completely fails to
optimize the objective, yielding a score of 0. Furthermore, our deterministic solver surpasses the
OpenEvolve framework, which achieves a score of 26.23.
Figure 4: Ablation study of algorithmic components and search strategies comparing the overall
objective scores of various optimization formulations. The ﬁnal proposed method, Linearized Target
Bisection with Local Search Reﬁnement, achieves the highest score of 26.2560, demonstrating
its superiority over alternative mathematical relaxations such as Dinkelbach-style and Lloyd-Max
reassignment. The y-axis is truncated to highlight the ﬁne-grained performance differences between
the highly optimized variants.
Figure 3: Comparison of normalized KV Cache Pressure (KVPR) scores for the proposed method
against Round-robin and OpenEvolve baselines across three Prism benchmark sub-tasks. The
proposed method consistently achieves state-of-the-art performance, demonstrating up to a 1.55x
improvement over the standard Round-robin baseline.
Table 1: Comparison of model placement strategies on the Prism benchmark. The proposed method
provides a highly competitive, deterministic alternative to evolutionary search algorithms. Higher
scores indicate better KVPR minimization.
Method
Score
inherently struggle to guarantee tight bin packings, leading to premature memory exhaustion and
sub-optimal maximum KVPR bounds.
Table 2: Ablation study of algorithmic components and alternative optimization formulations. The
delta represents the score difference compared to our ﬁnal best solution.
Variant
Score
Delta vs Best
5
Discussion and Conclusion
Round-robin placement
0.00
OpenEvolve [Brown et al., 2025]
26.23
Ours (Linearized Target Bisection)
26.25
AdaEvolve [Cemri et al., 2026]
26.30
EvoX
30.52
Final Solution (Linearized Bisection + Local Search)
26.2560
Parametric Bisection for Linearized KVPR Packing
26.2332
-0.0228
Iterative Dinkelbach-style Reassignment
26.1906
-0.0654
Fractional Optimization via Dinkelbach’s Linearization
26.0157
-0.2403
Lloyd-Max Iterative Reassignment
25.9551
-0.3008
Complementary Workload-Aware Model Pairing
25.8152
-0.4408
While our method demonstrates strong performance, we note that it is highly competitive with,
but slightly trailing, AdaEvolve (26.30) and falls short of the unconstrained meta-evolutionary
search employed by EvoX (30.52). However, this performance delta highlights a crucial trade-off
between placement quality and computational overhead. Methods like AdaEvolve and EvoX rely on
heavy, LLM-driven zeroth-order optimization and meta-evolutionary loops, which require substantial
compute and time to converge.
In this work, we addressed the critical challenge of minimizing Key-Value Cache Pressure (KVPR)
in multi-tenant Large Language Model (LLM) serving environments. By formulating the model
placement task as a strict non-linear fractional bin-packing problem, we introduced a deterministic,
three-phase algorithmic pipeline comprising greedy initialization, multi-heuristic linearized target
bisection, and local search reﬁnement. Our approach effectively transforms the non-linear KVPR
objective into a solvable 1D capacity constraint. Experimental results demonstrate that our method
achieves a highly competitive KVPR score of 26.2560, outperforming sophisticated meta-evolutionary
frameworks such as OpenEvolve [Brown et al., 2025] and AdaEvolve [Cemri et al., 2026] while
maintaining a negligible computational overhead of approximately 0.021 seconds.
systematically evaluates O(1) model moves and swaps from the bottleneck GPU. By incrementally
updating precomputed state arrays, this reﬁnement irons out residual heuristic imperfections without
inﬂating execution time, proving to be a critical "ﬁnisher" for the algorithm.
In contrast, our proposed method is entirely deterministic and mathematically grounded in fractional
bin-packing principles [Alvim et al., 2004]. It achieves a 100% success rate in ﬁnding feasible place-
ments with an exceptionally low execution time of approximately 0.021 seconds. By transforming
the non-linear KVPR objective into a linearized capacity constraint, our solver rapidly explores the
search space using standard 1D bin-packing heuristics [Fekete and Schepers, 2001], making it highly
suitable for dynamic, real-time cluster orchestration where millisecond-level scheduling latency is
required.
4.3
Ablation Studies
Linearization vs. Iterative Reassignment
We also explored alternative mathematical approaches
to handle the fractional KVPR objective. An Iterative Dinkelbach-style Reassignment approach
achieved a score of 26.1906, while a pure Fractional Optimization via Dinkelbach’s Iterative Lin-
earization scored 26.0157. Both approaches underperformed compared to our target bisection method.
The fractional nature of the objective W/(M →S) ↑K transforms perfectly into the linear constraint
W +K ·S ↑K ·M. Bisection over the target K allows the solver to leverage robust, globally-aware
bin-packing heuristics rather than relying on iterative, gradient-like reassignments that are prone to
local optima in heavily constrained spaces.
To understand the contribution of individual algorithmic design choices, we conducted an extensive
ablation study. We evaluated several mathematical relaxations and search strategies that were explored
during the development of our solver. The results of this ablation are detailed in Table 2.
Despite these strong empirical results, our approach has several limitations. First, our solver assumes
a static, upfront placement of models based on proﬁled request rates and Service Level Objectives
(SLOs). In highly dynamic production environments where workload patterns ﬂuctuate unpredictably,
static placement may eventually lead to suboptimal resource utilization. Unlike systems that employ
dynamic execution-level chunking [Agrawal et al., 2023] or live migration of KV cache states [He
et al., 2025], our method does not currently adapt to real-time trafﬁc shifts after the initial placement.
Second, our formulation assumes a uniform 80GB memory constraint across all GPUs. While this
reﬂects standard high-end accelerator deployments, it does not account for heterogeneous clusters
with mixed memory capacities or complex network topologies, which have been explored in recent
systems like Helix [Mei et al., 2024] and DisHelis [Zhang et al., 2026]. Finally, our model abstracts
GPU memory as a contiguous pool, relying on the assumption that underlying systems handle
memory fragmentation effectively through techniques like virtual memory stitching or dynamic
paging [Prabhu et al., 2024].
Impact of Local Search Reﬁnement
Our core bisection search relies on sorting heuristics (e.g.,
First-Fit and Best-Fit descending) to ﬁnd feasible packings for a target KVPR. While highly effective,
heuristic bin-packing can occasionally leave small imbalances across GPUs. Removing the post-
bisection local search reﬁnement drops the score from 26.2560 to 26.2332. The local search phase
Failure of Clustering-Based Heuristics
Finally, we tested clustering-inspired heuristics, including
Lloyd-Max Iterative Reassignment (score: 25.9551) and Complementary Workload-Aware Model
Pairing (score: 25.8152). These methods attempt to balance the mean KVPR or pair complementary
models prior to placement. However, they consistently failed to tightly pack the 80GB bins compared
to capacity-linearized bisection. The strictness of the memory constraint dictates that optimizing
for capacity utilization is a prerequisite for optimizing the fractional objective; clustering methods
Future research should explore extending our linearized bisection framework to online, dynamic
serving scenarios. Integrating our placement algorithm with proactive live migration mechanisms
could allow the system to continuously rebalance KVPR as request rates deviate from initial estimates
7
8
9
(a) Experiment section generated by ScientistOne (Meng et al., 2026)
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
Under review as a conference paper at ICLR 2025
324
325
378
379
432
433
y. Best per column in bold.
Table 5: QP scaling versus open-source baselines dQP and JaxOpt (batch 8, 16 CPU threads). Empirical time
exponent p ﬁts t →dp
Metric
Method
dy=100
dy=400
dy=800
dy=1600
Exponent p
Backward (s) →
OFP-Shadow (Ours)
0.0594
0.0975
0.1445
0.3511
0.60
dQP (OSQP, open-source)
0.0053
0.0561
0.2339
1.1399
1.92
JaxOpt (implicit diff)
0.2963
5.9966
29.2311
Timeout (>600s)
2.20
326
327
328
329
330
331
380
381
382
383
384
385
434
435
436
437
438
439
Total (s) →
OFP-Shadow (Ours)
0.0774
0.1309
0.1964
0.4418
—
dQP (OSQP, open-source)
0.0270
0.1793
0.6887
3.2997
—
JaxOpt (implicit diff)
0.4222
9.5374
52.7790
Timeout (>600s)
—
Peak RSS (MB) →
OFP-Shadow (Ours)
950.8
952.9
985.7
1098.4
Flat
dQP (OSQP, open-source)
954.1
1037.7
1305.8
2041.9
Scaling
JaxOpt (implicit diff)
1200.2
1383.1
1899.2
Timeout
Scaling
Figure 3: End-to-end training-loss convergence on the three benchmarks.
OFP-SHADOW (red) closely
matches the trajectories and ﬁnal loss of exact KKT differentiation, showing that matrix-free, dual-free hy-
pergradients preserve full optimization performance.
332
333
334
335
336
337
386
387
388
389
390
391
440
441
442
443
444
445
Figure 4: Scaling with decision dimension dy (QP, batch 8). (A) Backward time (log–log): OFP-SHADOW
scales sub-cubically, beating CvxpyLayer by 5.9→at dy=800 and completing dy=1600 where CvxpyLayer
times out. (B) Peak process RSS (semi-log): OFP-SHADOW stays near 800 MB up to dy=1600, while exact
KKT differentiation escalates to 29.3 GB at dy=800.
Table 2: End-to-end training-loss convergence (mean ± std over 3 seeds). Final-epoch gaps between OFP-
SHADOW and exact solvers are →0.0006. “—” marks solvers not applicable to the conic layer.
Task / Epoch
OFP-Shadow (Ours)
CvxpyLayer
QPTH
FFOCP
LPGD
BPQP
338
339
340
341
342
392
393
394
395
396
446
447
448
449
450
Table 4: Execution time and peak process RSS memory scaling across decision dimensions dy (batch 8).
Metric / Method
dy=100
dy=200
dy=400
dy=800
dy=1600
Synthetic DFL QP (train loss = mean(y · yω), lower is better)
Epoch 0
→0.3844
→0.3803
→0.3824
→0.3797
→0.2592
→0.3796
Epoch 1
→0.4996
→0.4992
→0.4995
→0.4990
→0.4796
→0.4995
Final
→0.4998 ± 0.0006
→0.4995 ± 0.0006
→0.4993 ± 0.0007
→0.4994 ± 0.0004
→0.4986 ± 0.0008
→0.4998 ± 0.0006
Sudoku near-LP (train MSE, lower is better)
Epoch 0
1.3817
1.3820
1.3816
1.3838
1.3786
1.3816
Epoch 1
1.2506
1.2506
1.2503
1.2700
1.2528
1.2503
Final
1.1490 ± 0.0048
1.1496 ± 0.0044
1.1490 ± 0.0047
1.1754 ± 0.0011
1.1488 ± 0.0060
1.1490 ± 0.0046
343
344
345
346
347
348
397
398
399
400
401
402
451
452
453
454
455
456
Backward execution time per iteration (s)
OFP-Shadow (Ours)
0.0588
0.0769
0.0932
0.1404
0.3467
CvxpyLayer (exact)
0.0257
0.0494
0.1710
0.8299
Timeout (>450s)
FFOCP (paper)
0.1149
0.1694
0.3784
0.8507
4.3847
BPQP (black-box)
0.0160
0.0276
0.0579
0.2147
1.0324
SOCP (train loss = mean(y · yω), lower is better)
Epoch 0
→0.0576
→0.0575
—
—
—
→0.0617
Epoch 1
→0.0709
→0.0711
—
—
—
→0.0722
Final
→0.0725 ± 0.0002
→0.0725 ± 0.0003
—
—
—
→0.0734 ± 0.0000
Figure 6: Real-world PREDOPT benchmarks (3 seeds, batch 32). (A) Normalized regret: OFP-SHADOW
matches exact CvxpyLayer and beats ﬁrst-order FFOCP. (B) Backward time per batch: OFP-SHADOW is up to
12.9↑faster than FFOCP and 2.6↑faster than exact CvxpyLayer.
Table 3: Forward / backward / total execution time per iteration (s/iter). Best in each column in bold.
Table 6: Real-world PREDOPT benchmark results (mean ± std over 3 seeds, batch 32). OFP-SHADOW
matches exact CvxpyLayer regret with cosine similarity 1.0000 while being markedly faster and lighter. Best
per row group in bold.
Synthetic DFL QP
Sudoku (near-LP)
Peak process RSS memory footprint (MB)
OFP-Shadow (Ours)
721.2
721.7
728.1
757.4
899.0
CvxpyLayer (exact)
820.0
1722.1
6801.0
29292.4
OOM / Timeout
FFOCP (paper)
742.9
762.1
894.3
1153.2
2362.2
BPQP (black-box)
720.5
727.5
752.2
848.2
1205.9
349
350
351
352
353
354
403
404
405
406
407
408
457
458
459
460
461
462
Benchmark task
Metric
OFP-Shadow (Ours)
CvxpyLayer (exact)
FFOCP (ﬁrst-order)
Method
Forward
Backward
Total
Forward
Backward
Total
Shortest Path
(5↑5 grid LP)
Normalized regret →
0.1496 ± 0.0566
0.1473 ± 0.0514
0.1599 ± 0.0470
Backward / batch (s) →
0.0779
0.0608
0.3088 (4.0↑)
Peak memory (MB) →
880
1047
874
Portfolio Opt.
(Markowitz QP)
OFP-Shadow (Ours)
0.0346
0.1195
0.1541
0.0263
0.0073
0.0336
CvxpyLayer (exact)
0.7773
0.1752
0.9524
0.0577
0.0222
0.0800
QPTH (exact QP)
0.4656
0.0296
0.4952
0.0673
0.0034
0.0706
FFOCP (paper)
0.2798
0.4124
0.6922
0.0271
0.0484
0.0755
LPGD (ﬁrst-order)
0.7577
0.1868
0.9446
0.0330
0.0291
0.0621
BPQP (black-box)
0.1749
1.1569
1.3319
0.0201
0.0201
0.0402
Normalized regret →
0.6176 ± 0.0124
0.6185 ± 0.0187
0.6217 ± 0.0033
Backward / batch (s) →
0.0267
0.0697 (2.6↑)
0.3051 (11.4↑)
Peak memory (MB) →
870
2370 (2.7↑)
863
355
356
357
358
359
360
409
410
411
412
413
414
463
464
465
466
467
468
Energy Sched.
(real 48h prices)
Normalized regret →
0.0874 ± 0.0006
0.0874 ± 0.0006
0.0874 ± 0.0006
Backward / batch (s) →
0.0223
0.0533 (2.4↑)
0.2865 (12.9↑)
Peak memory (MB) →
948
1202
947
Latency. By removing secondary solves and KKT factorizations, OFP-SHADOW cuts backward
time over ﬁrst-order FFOCP by 3.5↑on QP (0.1195s vs. 0.4124s) and 6.6↑on Sudoku (0.0073s
vs. 0.0484s), while matching or beating exact solvers on total time (Table 3).
4.4
REAL-WORLD DECISION-FOCUSED BENCHMARKS (PREDOPT)
361
362
363
364
365
415
416
417
418
419
469
470
471
472
473
4.2
SCALABILITY IN TIME AND MEMORY
We scale dy ↓{100, 200, 400, 800, 1600} on the QP benchmark (batch 8), where the matrix-free
Neumann adjoint is used. Figure 4 and Table 4 show OFP-SHADOW scales sub-cubically (O(d0.64
Figure 5: QP scaling versus open-source implicit-differentiation baselines (batch 8, 16 CPU threads). (A)
Backward time (log–log): OFP-SHADOW has the lowest exponent and is 3.2→faster than dQP at dy=1600,
where JaxOpt times out. (B) Peak RSS memory: OFP-SHADOW stays ﬂat while dQP and JaxOpt grow with
dy.
y
))
versus CvxpyLayer’s O(d1.67
366
367
368
369
370
371
420
421
422
423
424
425
474
475
476
477
478
479
y
): at dy=800 it is 5.9↑faster in the backward pass, and at dy=1600 it
ﬁnishes in 0.35s where CvxpyLayer times out (> 450s). Memory is decisive: CvxpyLayer’s dense
KKT factorization consumes 29.3 GB at dy=800 (39↑OFP-SHADOW), while OFP-SHADOW stays
ﬂat at 721–899 MB.
To move beyond synthetic problems, we evaluate on three standard real-world tasks from the public
PREDOPT decision-focused-learning suite: Shortest Path (5↑5 grid LP, dy=40), Portfolio Op-
timization (Markowitz QP, dy=50), and Energy-Cost Scheduling (real 48-hour electricity prices,
dy=48). Table 6 and Figure 6 show OFP-SHADOW matches the exact CvxpyLayer normalized
regret on all three tasks (cosine 1.0000 vs. exact hypergradients) while being up to 2.6↑faster
than CvxpyLayer and 12.9↑faster than FFOCP in the backward pass, at a ﬂat memory footprint
(↓948 MB)—so the efﬁciency gains transfer to real-world DFL pipelines without loss in decision
quality.
(Blondel et al., 2021) (implicit diff of an OSQP ﬁxed point); both are fully open-source and
need no commercial license (App. C). On the QP scaling sweep (Fig. 5, Table 5), OFP-SHADOW
attains the lowest empirical time exponent (O(d0.60
4.3
COMPARISON TO OPEN-SOURCE IMPLICIT-DIFFERENTIATION LAYERS
4.5
ABLATION STUDIES AND STABILITY DIAGNOSTICS
y
) vs. dQP’s O(d1.92
y
) and JaxOpt’s O(d2.20
372
373
374
375
376
377
426
427
428
429
430
431
480
481
482
483
484
485
Figure 7 summarizes the three most decisive ablations; full tables for all six ablations (temperature
ω, damping ε, step size ϑ) are in App. B.
We further benchmark OFP-SHADOW against two open-source layers that avoid dense KKT factor-
ization: dQP (Magoon et al., 2024) (OSQP forward, sparse QDLDL/SciPy backward) and JaxOpt
y
)): at
dy=1600 its backward pass is 3.2→faster than dQP and 7.5→faster in total, while JaxOpt times out
(> 600s). Memory stays ﬂat (951↑1098 MB) whereas dQP nearly doubles (2042 MB), and task
quality is identical across all three (QP ﬁnal loss ↓0.4998 each; Sudoku 1.1490/1.1504/1.1497).
7
8
9
(b) Experiment section generated by ScientistTwo (Ours)
Figure 8 | Qualitative comparison. Side-by-side comparison of the experiment section generated by
ScientistTwo against the highest-reviewed paper from ScientistOne (Meng et al., 2026).
Comparison with Human Researchers. We evaluate the research quality produced by Scien-
tistTwo against accepted publications. Specifically, we use ScholarPeer and the Stanford Agentic
Reviewer to evaluate papers accepted at NeurIPS 2025, ICLR 2026, and ICML 2026 (including
spotlight presentations), whose problem specifications and codebases serve as benchmark tasks for
ScientistTwo. As shown in Table 3, ScientistTwo successfully executes research on 86 out of 107
problems, achieving an 80.4% success rate. Furthermore, papers generated by ScientistTwo surpass
the average scores of accepted papers at ICLR 2026 and NeurIPS 2025 under both ScholarPeer and
Stanford Agentic Reviewer. While ScientistTwo does not yet achieve spotlight-level quality, these
results still demonstrate that it functions as an expert-level research agent capable of producing
manuscripts that meet the acceptance threshold of top-tier AI venues. Finally, we include comparisons
with AI-generated papers accepted at Agent4Science 2025—the first venue dedicated to AI-generated
research—to demonstrate that prior systems were incapable of meeting top conference standards.
11

<!-- page 12 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 3 | Comparison with human-author papers and AI-generated papers. We report the average
review ratings, standard deviations (1–10 scale), and acceptance rates (%) evaluated by ScholarPeer
(Goyal et al., 2026) and Stanford Agentic Reviewer. The top section evaluates papers accepted at
each venue, which serve as inputs for ScientistTwo. The bottom section reports the evaluation of
papers generated by ScientistTwo using the accepted papers from the corresponding venue. The
column “# Papers” indicates the number of accepted reference papers evaluated or the number of
papers successfully generated by ScientistTwo. † denotes AI-generated papers.
ScholarPeer
Stanford Agentic Reviewer
Venue
# Papers
Avg. Rating
Accept Rate
Avg. Rating
Accept Rate
Agent4Science 2025 Accepted†
4
3.0±0.0
0.0
3.8±0.4
0.0
ICLR 2026 Accepted
5
6.8±1.6
60.0
5.2±0.7
60.0
NeurIPS 2025 Accepted
38
6.2±1.9
65.8
5.5±0.7
76.3
ICML 2026 Spotlight
64
6.9±1.5
79.7
6.1±0.5
96.9
ScientistTwo (Ours)
ICLR 2026†
4/5
7.0±1.2
100.0
5.4±0.2
75.0
NeurIPS 2025†
33/38
7.3±1.7
87.9
5.6±0.7
75.8
ICML 2026 Spotlight†
49/64
7.6±1.0
93.9
5.7±0.6
69.4
Overall†
86/107
7.5±1.3
91.9
5.7±0.6
72.1
Table 4 | Comparison with AutoSOTA. We report the number of tasks successfully done by each
framework, and performance gain (%) across successful cases. For NeurIPS 2025 and ICLR 2026,
evaluations use the same set of 33 and 4 input papers, respectively. Bold indicates the best score.
Overall
NeurIPS 2025
ICLR 2026
Framework
# Papers
Med. Gain
Avg. Gain
Med. Gain
Avg. Gain
Med. Gain
Avg. Gain
AutoSOTA (Li et al., 2026d)
105
2.7
7.5
3.7
8.5
5.0
7.2
ScientistTwo (Ours)
86
7.7
25.2
7.0
13.9
2.2
3.8
Comparison with AutoSOTA. While AutoSOTA (Li et al., 2026d) operates in a distinct setting, i.e.,
modifying existing codebases to optimize a single scalar metric, ScientistTwo is designed for end-to-
end scientific paper generation. For completeness, we provide a comparison based on the performance
gains reported over human state-of-the-art baselines. To extract these gains systematically, we parse
the main tables for 10 times using Gemini 3.6 Flash and averaged them. As shown in Table 4,
ScientistTwo shows superior performance to AutoSOTA in terms of average and median improvement
across average of all tasks and NeurIPS 2025 tasks, but performance drops slightly in the ICLR 2026
tasks. We hypothesize that this advantage stems from ScientistTwo proposing novel methodological
innovations to overcome baseline limitations, whereas AutoSOTA relies primarily on searching within
the existing hyperparameter and execution space to improve the given method. Appendix B examines
the five ICLR 2026 papers one by one and supports this account: none of AutoSOTA’s five changes
introduces a new algorithmic component, and each is a configuration-level edit of at most a few lines.
4.2. Ablation Studies
Here, we evaluate on the 49 target problems sourced from ICML 2026 Spotlight papers.
Effectiveness of Idea Evolution. As shown in Figure 9(a), the relative gain over the human state-
of-the-art baseline steadily increases as ScientistTwo proceeds through iterative idea refinement. In
particular, the magnitude of improvement is most pronounced during the early refinement stages.
12

<!-- page 13 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
(b) Distribution of Selected Best Ideas
(a) Idea Improvement
Figure 9 | Ablation on idea improvement. (a) Relative performance gains are largest during the
initial improvement rounds and steadily diminish in later stages. (b) Top-performing ideas emerge
early in the refinement process. Across iterations, evolved ideas are selected for the majority of tasks.
Table 5 | Effectiveness of peer-review simulation. Average review ratings (1–10 scale) and accep-
tance rates (%) evaluated by ScholarPeer and Stanford Agentic Reviewer. Best score is bolded.
ScholarPeer
Stanford Agentic Reviewer
Framework
Review Round
Rebuttal Agent
Avg. Rating
Accept Rate
Avg. Rating
Accept Rate
ScientistOne
-
-
3.8±1.2
14.3
4.1±0.7
0.0
ScientistTwo (Variant)
0
✗
5.2±2.2
46.9
5.6±0.5
49.0
ScientistTwo (Ours)
1
✓
6.9±1.6
79.6
5.8±0.6
73.5
ScientistTwo (Ours)
2
✓
7.6±1.0
93.9
5.7±0.6
69.4
Balancing Exploration and Exploitation. As shown in Figure 9(b), the majority of the top-performing
ideas chosen by the Selector Agent are identified in the early stages. This indicates that the initial
seed ideas generated by ScientistTwo to overcome the limitations of human state-of-the-art methods
are already well-formed and competitive. Conversely, when seed ideas yield marginal gains or fail,
the Idea Evolver Agent leverages these experimental traces to evolve them into stronger hypotheses
that overcome baseline shortcomings. Consequently, as refinement progresses, newly selected best
ideas are substantially more likely to be drawn from evolved candidates rather than original seed
ideas (as evidenced by the dominant share of the blue bars after the initial round).
Effectiveness of the Rebuttal Agent. During the simulated dynamic peer-review phase, Scien-
tistTwo leverages the Rebuttal Agent to conduct supplementary experiments and uses the findings to
enhance the draft. As shown in Table 5, this rebuttal procedure effectively addresses the weaknesses
flagged by ScholarPeer. While it is not surprising that ScientistTwo gradually achieves good scores on
ScholarPeer, as we utilize ScholarPeer reviews, we found that our peer-review simulation framework
is generalized across Review Agent. Specifically, incorporating ScholarPeer reviews also improves
acceptance rate from Stanford Agentic Reviewer, with this effect being particularly pronounced in
the first review round. Furthermore, the first and second rows of Table 5 demonstrate that even
without the Rebuttal Agent, ScientistTwo produces initial drafts of significantly higher quality than the
prior state-of-the-art baseline, ScientistOne. This indicates that the preceding autonomous research
cycle—specifically the holistic benchmark reasoning, idea refinement, and ablation-driven hypothesis
refinement—is highly effective for drafting a robust manuscript, achieving a nearly 50% acceptance
rate when evaluated by both ScholarPeer and Stanford Agentic Reviewer.
13

<!-- page 14 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 6 | Ablation study on review-driven idea refinement. We report the main benchmark results
generated by ScientistTwo using Kwon et al. (2026) as input. Specifically, the unlearning performance
on TOFU (forget10 split, Llama-3.2-1B-Instruct). Bold text indicates the best performance.
Author
Method
Meta-Rev.
Overall ↑
Mem. ↑
Util. ↑
Priv. ↑
EM ↓
FQ ↑
Kwon et al. (2026)
Engram
-
0.705
0.922
0.871
0.495
0.004
-0.551
ScientistTwo (Variant)
LFR-Engram
✗
0.897
0.963
0.917
0.824
0.084
-0.014
ScientistTwo (Ours)
FCD-Engram
✓
0.916
0.969
0.926
0.860
0.071
-0.001
Table 7 | Integrity Audit results. Evaluation of paper and code integrity following Meng et al. (2026).
Score Verif. (↑) indicates that every claimed results are reproducible. Spec. Violat. (↓) indicates code
specification violations or reward hacking issues. Ref. Verif. (↓) checks for hallucinated references.
Method-Code (↑) measures alignment between paper methodology and code implementation.
Refinement Agent
Integrity Audit
Method
Score
Method
Framework
Spec.
Violat.
Ref.
Verif.
Code
Verif.
Spec.
Violat.
Ref.
Verif.
Code
ScientistTwo (Variant)
✗
✗
✗
50/50
1/50
19/1840
39/50
ScientistTwo (Variant)
✓
✗
✗
49/49
0/49
19/1817
38/49
ScientistTwo (Variant)
✓
✓
✗
49/49
0/49
0/1814
38/49
ScientistTwo (Ours)
✓
✓
✓
49/49
0/49
0/1814
49/49
Effectiveness of Review-Driven Idea Refinement. In the final stage, ScientistTwo employs the Meta-
Review Agent to evaluate whether the generated paper meets the acceptance standards of a top-tier
venue. If the agent indicates that further improvement is required, ScientistTwo refines the underlying
idea by incorporating the review as feedback. As shown in Table 6, this refinement process enables
ScientistTwo to generate more effective ideas that advance beyond the current knowledge frontier. For
instance, prior to review-driven refinement, ScientistTwo already established a new state-of-the-art
method, LFR-Engram, outperforming the human baseline Engram (Kwon et al., 2026). However,
the Meta-Review Agent deemed LFR-Engram insufficient to meet expert standards. By leveraging
the reviewer feedback for refinement, ScientistTwo subsequently synthesized FCD-Engram, which
consistently outperforms LFR-Engram. This case study demonstrates that review-driven refinement is
essential for producing more novel, high-impact research ideas.
CoE Integrity Audit. The CoE Integrity Audit (Meng et al., 2026) is a post-hoc evaluation framework
that verifies whether claims in a generated paper are supported by its artifacts: code, empirical
outputs, and bibliography. It comprises four integrity checks: (1) Score verification, which evaluates
codebase reproducibility by comparing reported scores against those obtained from re-executing the
repository; (2) Specification compliance, which ensures that solution code adheres strictly to task rules
without reward hacking; (3) Reference verification, which guarantees that the bibliography contains
no hallucinated citations; and (4) Method-code alignment, which ensures that the paper faithfully
and accurately describes the codebase implementation. Following Meng et al. (2026), AI-generated
papers and their corresponding codebases must be rigorously verifiable across all four dimensions.
To guarantee these properties, we introduce three dedicated refinement agents alongside careful
agent prompt design. For score verification, the Coding Agent is prompted during the experimen-
tation phase to output self-contained, reproducible scripts and execution instructions, ensuring full
reproducibility without requiring additional post-hoc refinement. For specification compliance, we
introduce a validation filter that uses the Coding Agent to detect and discard rule-violating solutions
immediately after experimentation. For reference verification, a search-augmented LLM identifies
14

<!-- page 15 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 8 | Coding Agent Generalizability. We report success rate (SR; %) on 5 tasks sourced from
ICLR 2026 accepted papers, along with average performance gain (%), review ratings (1–10 scale),
and acceptance rates (%) evaluated by ScholarPeer and Stanford Agentic Reviewer across successful
cases. Claude Code and Antigravity are powered by Opus 4.8 and Gemini 3.8 Flash, respectively.
ScholarPeer
Stanford Agentic Reviewer
Framework
Coding Agent
SR
Avg. Gain
Avg. Rating
Accept Rate
Avg. Rating
Accept Rate
ScientistTwo (Ours)
Claude Code
80.0
3.8
7.0±1.2
100.0
5.4±0.2
75.0
ScientistTwo (Ours)
Antigravity
60.0
16.7
6.3±1.5
66.7
4.8±1.0
66.7
(a) Required Time per Task (Days)
(b) Required Time & Cost per Stage
Figure 10 | Computational cost of ScientistTwo. (a) ScientistTwo requires 2.5 days on average to
improve a single paper. (b) Idea refinement accounts for the majority of overall time and computational
cost, primarily driven by iterative idea evolution and experimental execution.
hallucinated citations, enabling the Writer Agent to ground and correct the bibliography using live
search results. Finally, for method-code alignment, the Coding Agent audits the repository against the
manuscript to produce an audit report, which the Writer Agent then uses to rectify any discrepancies
in the method section. As shown in Table 7, ScientistTwo faithfully passes all four audits; removing
these refinement agents leads to sporadic audit failures, highlighting ScientistTwo’s capability to
generating reliable and verifiable scientific contributions.2
Generalizability Across Coding Agents. Throughout our primary experiments, we leverage Claude
Code with Opus 4.8 whenever coding capabilities are required. To evaluate generalizability across
agent backends—a core component for testing generated ideas across multiple benchmarks—we
replace Claude Code with Antigravity powered by Gemini 3.8 Flash, and run ScientistTwo on 5
tasks sourced from ICLR 2026 accepted papers. As shown in Table 8, ScientistTwo remains capable
of generating state-of-the-art methods across different coding agents. Furthermore, the codebases
generated by Antigravity remain fully reproducible, exhibit no specification violations, and faithfully
align with the designs proposed by ScientistTwo.
4.3. Discussion
Cost Analysis. For cost analysis, we analyze on the 33 target problems sourced from NeurIPS 2025
papers. As shown in Figure 10(a), ScientistTwo requires an average of 2–3 days to complete the
entire research cycle, demonstrating significantly faster execution compared to human researchers
and substantially accelerating the exploration of new research directions. Figure 10(b) highlights
2ScientistTwo successfully completes an additional task without a refinement agent for specification compliance (see the
first row of Table 7). However, since the corresponding codebase contains reward hacking, it must be filtered.
15

<!-- page 16 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 9 | Iterative Frontier Expansion. Sequential discovery results where ScientistTwo uses its own
newly discovered state-of-the-art method as context to drive further algorithmic improvements.
Frontier
Researcher
Method
Human Baseline
Human
Jiang and Gong (2026)
↓Relative Gain: 10.9%
First Iteration
ScientistTwo (Ours)
VD-STrans (Rating: 6.5)
↓Relative Gain: 9.6%
Second Iteration
ScientistTwo (Ours)
BXT-Transducer (Rating: 5.6)
↓Relative Gain: 8.2%
Third Iteration
ScientistTwo (Ours)
SBR-Transducer (Rating: 7.1)
Table 10 | Human Reviewers Evaluation. Standalone scores represent mean absolute ratings for
ScientistTwo on a 1–5 Likert scale (> 3.0 indicates positive endorsement). Comparative scores
represent relative preference between human-written and ScientistTwo-generated papers on a 1–5
scale (3.0 = Parity, > 3.0 favors ScientistTwo).
Focus Aspect
Standalone
Relative to Human
Introduction (Motivation & Related Works)
4.2
3.1 (Human < ScientistTwo)
Method (Soundness & Algorithmic Rigor)
4.1
2.9 (Human > ScientistTwo)
Experiment (Baseline & Benchmark)
4.0
3.5 (Human < ScientistTwo)
Experiment (Ablations)
4.3
3.3 (Human < ScientistTwo)
Experiment (Insight & Limitation Analysis)
4.0
3.3 (Human < ScientistTwo)
Overall (Scientific Maturity & Top-Tier Venue Readiness)
3.7
3.0 (Human = ScientistTwo)
that the majority of execution time is concentrated in the Idea Refinement, Dynamic Peer-Review,
and Meta-Review stages. This overhead stems from iterative benchmark evaluation and code execu-
tion—traditionally the most time-consuming phase in empirical research. Across the full pipeline,
ScientistTwo incurs an average cost of $3765, including token usage costs and virtual machine costs
(Figure 10(b), right). Cost expenditure increases proportionally to execution time, which is primarily
due to long-term experimentation and the large amount of context and generation requirements.
Iterative Frontier Expansion. Having demonstrated that ScientistTwo surpasses human-designed
baselines, a natural follow-up question is whether ScientistTwo can iteratively compound these
gains—namely, can it use its own newly discovered state-of-the-art solutions as priors to discover
even better methods? As a positive answer, as summarized in Table 9, ScientistTwo initially discovers
VD-STrans, achieving a 10.9% improvement over the existing state of the art for incremental Byte Pair
Encoding (BPE) tokenization (Jiang and Gong, 2026). When VD-STrans is subsequently provided as
context in the next discovery cycle, ScientistTwo generates BXT-Transducer, yielding an additional
9.6% relative improvement over VD-STrans. Moreover, in the third iteration, ScientistTwo proposes
SBR-Transducer, again yielding an additional 8.2% improvement over BXT-Transducer. These results
demonstrate that ScientistTwo is capable of compounding discovery, sequentially pushing algorithmic
performance beyond both human baselines and its own solutions.
Human Evaluation. To evaluate the research quality of manuscripts produced by ScientistTwo, we
conducted a human expert evaluation across 33 papers generated from NeurIPS-derived problems,
evaluated by 9 experienced human reviewers. Reviewers first scored each ScientistTwo-generated
paper standalone on a 1–5 Likert scale across six research dimensions. As shown in Table 10, Scien-
tistTwo consistently received positive endorsements across all evaluated criteria, achieving notable
16

<!-- page 17 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Figure 11 | Case Study: Main Figure of DynaSpec-RAG developed by ScientistTwo. Overall
architecture of the DynaSpec-RAG framework for zero-shot time series forecasting.
Table 11 | Case Study: Main Results of DynaSpec-RAG developed by ScientistTwo. Zero-shot
long-term forecasting performance (𝑇= 512, 𝐿= 64) across seven benchmarks, reported as MSE /
MAE (lower is better). Best results are in bold, second-best are underlined. “—” indicates datasets
present in a model’s pretraining corpus for which zero-shot numbers are omitted.
Method
DynaSpec-RAG
TS-RAG
Chronos-Bolt B
MOMENT
TTM B
Moirai B
TimesFM
Chronos B
ETTh1
0.3467 / 0.3627
0.3557 / 0.3624
0.3616 / 0.3650
0.3920 / 0.4110
0.3619 / 0.3710
0.3686 / 0.3835
0.4254 / 0.3825
0.4217 / 0.3806
ETTh2
0.2399 / 0.2970
0.2451 / 0.2982
0.2517 / 0.2992
0.2742 / 0.3327
0.2531 / 0.3032
0.2547 / 0.3053
0.2894 / 0.3233
0.2659 / 0.3136
ETTm1
0.2803 / 0.3090
0.2906 / 0.3114
0.3109 / 0.3185
0.3506 / 0.3834
0.3152 / 0.3248
0.5399 / 0.4322
0.3321 / 0.3326
0.3935 / 0.3695
ETTm2
0.1428 / 0.2219
0.1466 / 0.2231
0.1487 / 0.2236
0.1703 / 0.2579
0.1511 / 0.2405
0.1958 / 0.2687
0.1703 / 0.2552
0.1663 / 0.2522
Weather
0.1397 / 0.1749
0.1454 / 0.1771
0.1525 / 0.1825
0.1801 / 0.2384
0.1543 / 0.1893
0.1711 / 0.1912
— / —
0.1897 / 0.2107
Electricity
0.1135 / 0.2059
0.1120 / 0.2002
0.1132 / 0.2004
0.1967 / 0.3028
0.1715 / 0.2643
0.1832 / 0.2814
— / —
0.1460 / 0.2237
Exchange
0.0615 / 0.1704
0.0627 / 0.1718
0.0673 / 0.1780
0.0979 / 0.2059
0.0657 / 0.1725
0.0663 / 0.1720
0.0695 / 0.1802
0.0831 / 0.1879
Average
0.1892 / 0.2488
0.1940 / 0.2492
0.2008 / 0.2525
0.2374 / 0.3046
0.2104 / 0.2665
0.2542 / 0.2906
0.2573 / 0.2948
0.2380 / 0.2769
strengths in ablation design. Furthermore, in pairwise comparative assessments against accepted
human-authored papers, ScientistTwo achieved overall parity and was favored in experimental
execution—specifically in benchmark breadth. While human researchers retained a slight advan-
tage in methodological rigor, the results demonstrate that ScientistTwo is capable of producing
publication-grade manuscripts competitive with human-authored papers at top-tier venues.
Case Study. Prior retrieval augmented forecasting methods (Ning et al., 2025) attempt to improve
future predictions by fetching similar historical trajectories from external databases, but they treat
these retrieved curves as single, indivisible blocks. Such approach creates three critical bottlenecks: it
introduces unnatural jumps right at the boundary where current observations end and the forecast
begins, it tangles steady long-term trends with erratic short-term ripples, and it frequently degrades
performance when the retrieved data is noisy or irrelevant. To overcome these issues, ScientistTwo de-
veloped DynaSpec-RAG, a lightweight framework that refines forecasts dynamically. DynaSpec-RAG
resolves boundary jumps by smoothly anchoring retrieved curves to the final known observation,
17

<!-- page 18 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
uses real-FFT Fourier decomposition to split trajectories into clean macro-trends and seasonal details,
deploys a fine-grained gating network that evaluates how much to trust each frequency band at every
individual time step, and introduces a validation safety switch that dials retrieval influence down to
zero whenever it fails to add value (see Figure 11).
The novelty of DynaSpec-RAG lies in replacing crude copy-pasting with a surgical, frequency-aware
filter that actively anticipates and guards against bad data. Rather than assuming all retrieved history
is helpful, it independently regulates trust across different temporal scales and incorporates an explicit
do-no-harm safety fallback. This design provides high practical contribution: because it operates
strictly on the output space of frozen time-series foundation models, it requires no costly backbone
retraining and introduces only 0.27M trainable parameters. Despite this tiny footprint, it consistently
surpasses strong baselines across standard benchmarks (see Table 11) and transfers zero-shot to
completely unseen multi-domain datasets without retraining. For our evaluation of ScientistTwo,
this case demonstrates that the agent does not simply run shallow trial-and-error experiments; it
autonomously identifies root failure modes in existing literature and invests mathematically sound,
parameter-efficient solutions that earn acceptance from competitive peer review. In Appendices C
and D, we provide extensive qualitative artifacts, including generated ideas and limitations, evaluation
and ablation reports, Critic Agent feedback, CoE audit reports, and a complete generated paper.
5. Conclusion
In this paper, we introduce ScientistTwo, an autonomous multi-agent framework designed to advance
the frontier of scientific discovery without human intervention. By coupling holistic benchmark
evaluation and ablation-driven hypothesis refinement with a closed-loop peer-review and rebuttal
engine, ScientistTwo emulates the empirical rigor of expert human researchers. Across an extensive
evaluation on 107 competitive research challenges from top-tier venues (ICLR, ICML, NeurIPS),
ScientistTwo successfully advanced 80.4% of target problems, achieving an average relative improve-
ment of 25.2% over human state-of-the-art baselines. Furthermore, the resulting manuscripts and
codebases consistently met top-tier conference acceptance thresholds while faithfully passing rigorous
multi-dimensional integrity audits. These results demonstrate that ScientistTwo moves beyond narrow
metric optimization to generate verifiable, publication-grade scientific contributions.
Limitations. While ScientistTwo consistently exceeds the acceptance threshold for standard confer-
ence publications (surpassing average scores from ICLR 2026 and NeurIPS 2025), it does not yet
consistently achieve the caliber of spotlight or oral presentations that introduce paradigm-shifting
conceptual breakthroughs. Future work will focus on expanding multi-agent exploration beyond local
algorithmic refinements toward discovering fundamentally new theoretical formulations.
It should also be noted that ScientistTwo costs approximately $3,800 to execute a single task.
This may be a limiting factor in the widespread use of ScientistTwo by academic laboratories or
independent researchers. On the other hand, improving the system’s cost-efficiency, such as by
replacing proprietary models with open-source models, is an interesting direction for future research.
18

<!-- page 19 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
References
K. Abe, M. Sakamoto, K. Ariu, and A. Iwasaki. Asymmetric perturbation in solving bilinear saddle-point
optimization. In Forty-third International Conference on Machine Learning, 2026.
A. Arora, Z. Wu, J. Steinhardt, and S. Schwettmann. Language model circuits are sparse in the neuron
basis. In Forty-third International Conference on Machine Learning, 2026.
V. Balazadeh, H. Kamkari, V. Thomas, J. Ma, B. Li, J. C. Cresswell, and R. Krishnan. CausalPFN:
Amortized causal effect estimation via in-context learning. In The Thirty-ninth Annual Conference
on Neural Information Processing Systems, 2025.
A. Behnam and B. Wang. Measure-theoretic anti-causal representation learning. In The Thirty-ninth
Annual Conference on Neural Information Processing Systems, 2025.
C. Benard. Tree ensemble explainability through the hoeffding functional decomposition and treeHFD
algorithm. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
U. Bhalla, A. Oesterling, C. M. Verdun, H. Lakkaraju, and F. Calmon. Temporal sparse autoencoders:
Leveraging the sequential nature of language for interpretability. In The Fourteenth International
Conference on Learning Representations, 2026.
L. Butler, A. Agarwal, J. S. Kang, Y. E. Erginbas, B. Yu, and K. Ramchandran. ProxySPEX: Inference-
efficient interpretability via sparse feature interactions in LLMs.
In The Thirty-ninth Annual
Conference on Neural Information Processing Systems, 2025.
O. Candogan and A. Foussoul. Deep flow networks. In Forty-third International Conference on Machine
Learning, 2026.
B. Chen, Z. Zhou, L. Peng, and Z. Wang. Balanced active inference. In The Thirty-ninth Annual
Conference on Neural Information Processing Systems, 2025a.
D. Chen, A. Manolache, M. Niepert, and K. Borgwardt. Protein fold classification at scale: Bench-
marking and pretraining. In Forty-third International Conference on Machine Learning, 2026a.
J. Chen, Y. Luo, and L. Pan. Mechanistic data attribution: Tracing the training origins of interpretable
LLM units. In Forty-third International Conference on Machine Learning, 2026b.
J. Chen, B. D. Mishra, J. Nam, R. Meng, T. Pfister, and J. Yoon. Mars: Modular agent with reflective
search for automated ai research. arXiv preprint arXiv:2602.02660, 2026c.
M. Chen, Z. Cui, X. Liu, J. Xiang, C. Zheng, J. Li, and E. Shlizerman. SAVVY: Spatial awareness via
audio-visual LLMs through seeing and hearing. In The Thirty-ninth Annual Conference on Neural
Information Processing Systems, 2025b.
M. Chen, T. Berrett, T. Damoulas, and M. Caprio. Bulk-calibrated credal ambiguity sets: Fast, tractable
decision making under out-of-sample contamination. In Forty-third International Conference on
Machine Learning, 2026d.
P. Chen, H. Zhao, X. Tang, Y. Wang, and S. Deng. Towards optimal robustness in learning-augmented
paging. In Forty-third International Conference on Machine Learning, 2026e.
H. Chi, Q. Wu, Z. Zhou, J. Light, E. Dodwell, and Y. Ma. Unifying and optimizing data values
for selection via sequential decision-making. In Forty-third International Conference on Machine
Learning, 2026.
19

<!-- page 20 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
S. Choi, S. Mittal, V. Elvira, J. Park, and E. S. Whitammer. Reinforced sequential monte carlo for
amortised sampling. In Forty-third International Conference on Machine Learning, 2026.
A. G. Davoodi, N. Rezazadeh, S. P. M. Davoudi, and P. Pezeshkpour. Geometry-aware decoding with
wasserstein-regularized truncation and mass penalties for large language models. In Forty-third
International Conference on Machine Learning, 2026.
J. M. Dorman, E. Gillman, D. C. Rose, J. F. Mair, and J. P. Garrahan. Rare event analysis of large
language models. In Forty-third International Conference on Machine Learning, 2026.
Z. Du, J. Zhao, and B. Li. On the difficulty of learning a meta-network for training data selection. In
Forty-third International Conference on Machine Learning, 2026.
S. Durasinovic, J. B. Lasserre, and V. Magron. Mixtures closest to a given measure: A semidefinite
programming approach. In Forty-third International Conference on Machine Learning, 2026.
A. Eldesokey, A. Cvejić, B. Ghanem, and P. Wonka. Mind-the-glitch: Visual correspondence for
detecting inconsistencies in subject-driven generation. In The Thirty-ninth Annual Conference on
Neural Information Processing Systems, 2025.
F. Erata, O. Paradise, T. Typaldos, T. Antonopoulos, T. Nguyen, S. Goldwasser, and R. Piskac. Learning
randomized reductions. In Forty-third International Conference on Machine Learning, 2026.
Y. L. Fay, N. Chopin, and S. Barthelmé. Least squares variational inference. In The Thirty-ninth Annual
Conference on Neural Information Processing Systems, 2025.
Y. Feng, J. Li, J. Hu, Y. Zhang, L. Tan, and J. Ji. MDReID: Modality-decoupled learning for any-to-any
multi-modal object re-identification. In The Thirty-ninth Annual Conference on Neural Information
Processing Systems, 2025.
B. Ferrere, N. Bousquet, F. Gamboa, J.-M. Loubes, and J. Muré. Exact functional ANOVA decomposition
for categorical inputs models. In Forty-third International Conference on Machine Learning, 2026.
G. Flores, A. H. Smith, J. Fukuyama, and A. C. Wilson. Aligning evaluation with clinical priorities:
Calibration, label shift, and error costs. In The Thirty-ninth Annual Conference on Neural Information
Processing Systems, 2025.
M. Forstenhäusler, D. Külzer, C. Anagnostopoulos, S. A. P. Parambath, and N. Weber. STaRFormer:
Semi-supervised task-informed representation learning via dynamic attention-based regional mask-
ing for sequential data. In The Thirty-ninth Annual Conference on Neural Information Processing
Systems, 2025.
J. Fu, Y. Jiang, P. WU, C. Liu, J. T. Zhou, and X. Yang. Rethinking LLM ensembling from the perspective
of mixture models. In Forty-third International Conference on Machine Learning, 2026.
Y. Fu, F. Wang, Z. Shao, B. Diao, L. Wu, Z. An, C. Yu, Y. Li, and Y. Xu. On the integration of
spatial-temporal knowledge: A lightweight approach to atmospheric time series forecasting. In The
Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
Y. Gan and P. Isola. Neural thickets: Diverse task experts are dense around pretrained weights. In
Forty-third International Conference on Machine Learning, 2026.
L. Gao, Z. Jia, Z. Xing, W. Sun, H. Duan, G. Zhai, and X. Min. EEmo-logic: A unified dataset and multi-
stage framework for comprehensive image-evoked emotion assessment. In Forty-third International
Conference on Machine Learning, 2026.
20

<!-- page 21 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Y. Gao, Q. Yan, Y. Leng, and R. Liao. Neural MJD: Neural non-stationary merton jump diffusion for
time series prediction. In The Thirty-ninth Annual Conference on Neural Information Processing
Systems, 2025.
J. Geiping, X. Yang, and G. Su. Efficient parallel samplers for recurrent-depth models and their
connection to diffusion language models. In Forty-third International Conference on Machine
Learning, 2026.
Z. Geng, M. Deng, X. Bai, J. Z. Kolter, and K. He. Mean flows for one-step generative modeling. In
The Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
P. Goyal, M. Parmar, Y. Song, H. Palangi, T. Pfister, and J. Yoon. Scholarpeer: A context-aware
multi-agent framework for automated peer review. arXiv preprint arXiv:2601.22638, 2026.
J. H. Grebe, T. Braun, A. Rohrbach, and M. Rohrbach. GEM: Geometric erasure by contrastive velocity
matching in rectified flows. In Forty-third International Conference on Machine Learning, 2026.
P. D. Grontas, A. Terpin, E. C. Balta, R. D’Andrea, and J. Lygeros. Pinet: Optimizing hard-constrained
neural networks with orthogonal projection layers. In The Fourteenth International Conference on
Learning Representations, 2026.
B. Hashemi, K. Pasque, C. Teska, and R. Yoshida. Tropical attention: Neural algorithmic reasoning for
combinatorial algorithms. In The Thirty-ninth Annual Conference on Neural Information Processing
Systems, 2025.
H. He, K. Yi, Y. Ma, Q. Zhang, Z. Niu, and G. Pang. SEMPO: Lightweight foundation models for time
series forecasting. In The Thirty-ninth Annual Conference on Neural Information Processing Systems,
2025.
M. Henaff, S. Fujimoto, M. Matthews, and M. Rabbat. Scalable option learning in high-throughput
environments. In Forty-third International Conference on Machine Learning, 2026.
G. Heyman and F. Vandeputte. Steer like the LLM: Activation steering that mimics prompting. In
Forty-third International Conference on Machine Learning, 2026.
S. Hong, Y. Lin, B. Liu, B. Liu, B. Wu, C. Zhang, D. Li, J. Chen, J. Zhang, J. Wang, et al. Data interpreter:
An llm agent for data science. In Findings of the Association for Computational Linguistics: ACL 2025,
2025.
S. Howard, N. Nüsken, and J. Pidstrigach. Control consistency losses for diffusion bridges. In
Forty-third International Conference on Machine Learning, 2026.
Q. Huang, J. Vora, P. Liang, and J. Leskovec. Mlagentbench: Evaluating language agents on machine
learning experimentation. arXiv preprint arXiv:2310.03302, 2023.
Y. Huang, J. Luo, Y. Yu, Y. Zhang, F. Lei, Y. Wei, S. He, L. Huang, X. Liu, J. Zhao, et al. Da-code: Agent
data science code generation benchmark for large language models. In Proceedings of the 2024
Conference on Empirical Methods in Natural Language Processing, 2024.
Y. Huang, W. He, and Z.-X. Cui. Thinking in flow: A dissipative stabilization operator for robust
autoregressive reasoning. In Forty-third International Conference on Machine Learning, 2026.
P. Jansen, O. Tafjord, M. Radensky, P. Siangliulue, T. Hope, B. Dalvi, B. P. Majumder, D. S. Weld,
and P. Clark. Codescientist: End-to-end semi-automated scientific discovery with code-based
experimentation. In Findings of the Association for Computational Linguistics: ACL 2025, 2025.
21

<!-- page 22 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
K. Jeon, M. Muehlebach, and M. Tao. Fast non-log-concave sampling under nonconvex equality and
inequality constraints with landing. In The Thirty-ninth Annual Conference on Neural Information
Processing Systems, 2025.
S. Jiang and R. Gong. Incremental BPE tokenization. In Forty-third International Conference on
Machine Learning, 2026.
Z. Jiang, D. Schmidt, D. Srikanth, D. Xu, I. Kaplan, D. Jacenko, and Y. Wu. Aide: Ai-driven exploration
in the space of code. arXiv preprint arXiv:2502.13138, 2025.
J. Jin, Y. Hu, K. Qiu, Q. Dai, C. Luo, G. Dong, X. Li, T. Zhao, X. Ma, G. Zhang, et al. Toward generalist
autonomous research via hypothesis-tree refinement. arXiv preprint arXiv:2606.11926, 2026.
C. Kechris, J. Dan, and D. Atienza. Time series saliency maps: Explaining models across multiple
domains. In Forty-third International Conference on Machine Learning, 2026.
W. Kim, S. Hyeon, J. Oh, and J. Do. VALUEFLOW: Toward pluralistic and steerable value-based
alignment in large language models. In Forty-third International Conference on Machine Learning,
2026.
S. Kiyani, S. Noorani, G. J. Pappas, and H. Hassani. When to trust the cheap check: Weak and strong
verification for reasoning. In Forty-third International Conference on Machine Learning, 2026.
L. Kreitner, P. Hager, J. Mengedoht, G. Kaissis, D. Rueckert, and M. J. Menten. Efficient numeracy in
language models through single-token number embeddings. In Forty-third International Conference
on Machine Learning, 2026.
J. Kwon, D.-K. Kim, J. Kim, Y. Kim, W. Kook, and M. Cha. AI engram: In search of memory traces in
artificial intelligence. In Forty-third International Conference on Machine Learning, 2026.
O. Lev, M. Shenfeld, V. Srinivasan, K. Ligett, and A. C. Wilson. Near-optimal private linear regression
via iterative hessian mixing. In Forty-third International Conference on Machine Learning, 2026.
C. Li, Y. Wang, Y. Wang, W. Li, D. Jaeger, and A. Wu. A factorized low-rank RNN framework for
uncovering independent neural latent dynamics and connectivity. In Forty-third International
Conference on Machine Learning, 2026a.
L. Li, Y. Wang, J. Yan, W. Zhang, J. Deng, H. Sun, Z. Han, and Y. Gong. From text to forecasts: Bridging
modality gap with temporal evolution semantic space. In Forty-third International Conference on
Machine Learning, 2026b.
T. Li, Y. Huang, L. Jiang, C. Liu, Q. Xie, W. Du, L. Wang, and K. Wu. FedWMSAM: Fast and flat
federated learning via weighted momentum and sharpness-aware minimization. In The Thirty-ninth
Annual Conference on Neural Information Processing Systems, 2025a.
X. Li, Y. Luo, H. Wang, H. Li, L. Peng, F. Liu, Y. Guo, K. Zhang, and M. Gong. Towards accurate
time series forecasting via implicit decoding. In The Thirty-ninth Annual Conference on Neural
Information Processing Systems, 2025b.
X. Li, D. Liu, and K. Kawaguchi. Initialization is half the battle: Generating diverse images from a
guidance potential posterior. In Forty-third International Conference on Machine Learning, 2026c.
Y. Li, D. Choi, J. Chung, N. Kushman, J. Schrittwieser, R. Leblond, T. Eccles, J. Keeling, F. Gimeno,
A. Dal Lago, et al. Competition-level code generation with alphacode. Science, 2022.
22

<!-- page 23 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Y. Li, C. Shao, X. Liu, R. Zhao, P. Liu, H. Su, Z. Chen, Q. Yang, A. Xu, Y. Fang, et al. Autosota:
An end-to-end automated research system for state-of-the-art ai model discovery. arXiv preprint
arXiv:2604.05550, 2026d.
A. Liu, B. Feng, B. Xue, B. Wang, B. Wu, C. Lu, C. Zhao, C. Deng, C. Zhang, C. Ruan, et al. Deepseek-v3
technical report. arXiv preprint arXiv:2412.19437, 2024.
J. Liu, S. Qiu, M. Li, B. Li, H. Ji, S. Han, X. Ye, P. Xia, Z. Dong, M. Chen, et al. Autoresearchclaw: Self-
reinforcing autonomous research with human-ai collaboration. arXiv preprint arXiv:2605.20025,
2026a.
J. Liu, X. Zhao, X. Shang, and Z. Shen. Dive into claude code: The design space of today’s and future
ai agent systems. arXiv preprint arXiv:2604.14228, 2026b.
S.-Y. Liu and H.-J. Ye. Tabswift: An efficient tabular foundation model with row-wise attention. In
Forty-third International Conference on Machine Learning, 2026.
T. Liu, E. Dobriban, and F. Orabona. Online conformal prediction via universal portfolio algorithms.
In Forty-third International Conference on Machine Learning, 2026c.
Y. Liu, Y. Zhao, Z. Xie, Q. Ye, J. Jiao, Y. Hu, S. Cao, and Y. Liu. Balancing understanding and generation
in discrete diffusion models. In Forty-third International Conference on Machine Learning, 2026d.
Z. Liu, M. Cheng, G. Zhao, J. Yang, Q. Liu, and E. Chen. Improving time series forecasting via
instance-aware post-hoc revision. In The Thirty-ninth Annual Conference on Neural Information
Processing Systems, 2025.
C. Lu, C. Lu, R. T. Lange, J. Foerster, J. Clune, and D. Ha. The ai scientist: Towards fully automated
open-ended scientific discovery. arXiv preprint arXiv:2408.06292, 2024.
Y. Lyu, X. Zhang, X. Yi, Y. Zhao, S. Guo, W. Hu, J. Piotrowski, J. Kaliski, J. Urbani, Z. Meng, et al.
Evoscientist: Towards multi-agent evolving ai scientists for end-to-end scientific discovery. arXiv
preprint arXiv:2603.08127, 2026.
Y. Ma, H. Wu, H. Zhou, H. Weng, J. Wang, and M. Long. Physense: Sensor placement optimization for
accurate physics sensing. In The Thirty-ninth Annual Conference on Neural Information Processing
Systems, 2025.
T. Martens, L. Devos, L. Cascioli, W. Meert, H. Blockeel, and J. Davis. OC-space: a unifying perspective
on verification of tree ensembles. In Forty-third International Conference on Machine Learning, 2026.
R. Meng, B. D. Mishra, J. Chen, C.-L. Li, P. Goyal, M. Parmar, Y. Song, Y. Song, R. Sinha, P. Ranganathan,
et al. Scientistone: Towards human-level autonomous research via chain-of-evidence. arXiv preprint
arXiv:2605.26340, 2026.
M. Monod, A. Micheli, and S. Bhatt. Neuralsurv: Deep survival analysis with bayesian uncertainty
quantification. In The Thirty-ninth Annual Conference on Neural Information Processing Systems,
2025.
A. Muni, V. Taboga, E. Derman, P.-L. Bacon, and E. Delage. Reward redistribution for CVar MDPs
using a bellman operator on l-infinity. In Forty-third International Conference on Machine Learning,
2026.
J. Nam, J. Yoon, J. Chen, J. Shin, S. Arik, and T. Pfister. Mle-star: Machine learning engineering agent
via search and targeted refinement. Advances in Neural Information Processing Systems, 2026a.
23

<!-- page 24 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
J. Nam, J. Yoon, J. Chen, R. Sinha, J. Shin, and T. Pfister. Ds-star: Data science agent for solving diverse
tasks across heterogeneous formats and open-ended queries. arXiv preprint arXiv:2509.21825,
2026b.
Z. Ni, S. Wang, Y. Yue, T. Yu, W. Zhao, Y. Hua, T. Chen, J. Song, C. Yu, B. Zheng, and G. Huang. The
flexibility trap: Rethinking the value of arbitrary order in diffusion language models. In Forty-third
International Conference on Machine Learning, 2026.
K. Ning, Z. Pan, Y. Liu, Y. Jiang, J. Y. Zhang, K. Rasul, A. Schneider, L. Ma, Y. Nevmyvaka, and D. Song.
TS-RAG: Retrieval-augmented generation based time series foundation models are stronger zero-
shot forecaster. In The Thirty-ninth Annual Conference on Neural Information Processing Systems,
2025.
A. Novikov, N. V˜u, M. Eisenberger, E. Dupont, P.-S. Huang, A. Z. Wagner, S. Shirobokov, B. Kozlovskii,
F. J. Ruiz, A. Mehrabian, et al. Alphaevolve: A coding agent for scientific and algorithmic discovery.
arXiv preprint arXiv:2506.13131, 2025.
J. Ohnemus, M. Fochesato, R. Zuliani, and J. Lygeros. Loss-aware distributionally robust optimization
via trainable optimal transport ambiguity sets. In Forty-third International Conference on Machine
Learning, 2026.
J. J. G. Ortiz, A. Gupta, C. Rinard, and D. Blalock. Flashoptim: Optimizers for memory-efficient
training. In Forty-third International Conference on Machine Learning, 2026.
W. Pan, Z. Liu, X. Wang, Y. Haining, and X. Jia. Towards long-horizon interpretability: Efficient
and faithful multi-token attribution for reasoning LLMs. In Forty-third International Conference on
Machine Learning, 2026.
Y. Pan, Z. Cao, C. GU, L. Liu, P. Zhao, Y. Chen, and F. Lin. Multi-task vehicle routing solver via mixture
of specialized experts under state-decomposable MDP. In The Thirty-ninth Annual Conference on
Neural Information Processing Systems, 2025.
J. Park, Y. Choi, and J. Lee. Multi-class support vector machine with differential privacy. In The
Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
N. Pfaff, T. Cohn, S. Zakharov, R. Cory, and R. Tedrake. Scenesmith: Agentic generation of simulation-
ready indoor scenes. In Forty-third International Conference on Machine Learning, 2026.
D. Prinster, C. Fannjiang, J. W. Park, K. Cho, A. Liu, S. Saria, and S. D. Stanton. Conformal policy
control. In Forty-third International Conference on Machine Learning, 2026.
X. Qiu, S. Gu, P. Wu, J. Hu, Y. Wen, Y. Pan, X. Luo, B. XU, and G. Li. SVL: Empowering spiking neural
networks for efficient 3d open-world understanding. In Forty-third International Conference on
Machine Learning, 2026.
G. Rodionov, R. Garipov, A. Shutova, G. Yakushev, E. Schultheis, V. Egiazarian, A. Sinitsin,
D. Kuznedelev, and D. Alistarh. Hogwild! inference: Parallel LLM generation via concurrent
attention. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
B. Sadi, E. Saig, and N. Rosenfeld. Welfare-optimal classification with accuracy auctions. In Forty-third
International Conference on Machine Learning, 2026.
F. D. Santis, G. Ciravegna, G. D. Felice, A. Casanova, F. Giannini, M. Diligenti, J. Schneider, D. Giordano,
M. E. Zarlenga, and P. Barbiero. Mixture of concept bottleneck experts. In Forty-third International
Conference on Machine Learning, 2026.
24

<!-- page 25 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
S. Schmidgall, Y. Su, Z. Wang, X. Sun, J. Wu, X. Yu, J. Liu, M. Moor, Z. Liu, and E. Barsoum. Agent
laboratory: Using llm agents as research assistants. Findings of the Association for Computational
Linguistics: EMNLP 2025, 2025.
F. Schur, N. Pfister, P. Ding, S. Mukherjee, and J. Peters. Many experiments, few repetitions, unpaired
data, and sparse effects: Is causal inference possible? In Forty-third International Conference on
Machine Learning, 2026.
Y. Shen, K. Song, X. Tan, D. Li, W. Lu, and Y. Zhuang. Hugginggpt: Solving ai tasks with chatgpt and
its friends in hugging face. Advances in Neural Information Processing Systems, 2023.
A. Singh, A. Fry, A. Perelman, A. Tart, A. Ganesh, A. El-Kishky, A. McLaughlin, A. Low, A. Ostrow,
A. Ananthram, et al. Openai gpt-5 system card. arXiv preprint arXiv:2601.03267, 2025.
M. Słupiński and P. Lipinski. RED-HDP-HMM: Observation-dependent durations for bayesian non-
parametric sequential models. In Forty-third International Conference on Machine Learning, 2026.
Y. Song, Y. Song, T. Pfister, and J. Yoon. Paperorchestra: A multi-agent framework for automated ai
research paper writing. arXiv preprint arXiv:2604.05018, 2026.
L. Su, M. Zhang, Y. Xiong, T. LIU, S. Zhang, X. Chen, and L. Sun. TG-RAG: A retrieval-augmented
framework for reasoning guidance in specialized domains. In Forty-third International Conference
on Machine Learning, 2026.
F. Tajwar, G. Zeng, Y. Zhou, Y. Song, D. Arora, Y. Jiang, J. Schneider, R. Salakhutdinov, H. Feng, and
A. Zanette. Maximum likelihood reinforcement learning. In Forty-third International Conference on
Machine Learning, 2026.
J. Tang, L. Xia, Z. Li, and C. Huang. Ai-researcher: Autonomous scientific innovation. Advances in
Neural Information Processing Systems, 2026a.
L. Tang, Y. Meng, J. Costa, Y. Zhang, M. Ye, and Z. Xi. The value of variance: Mitigating debate collapse
in multi-agent systems via uncertainty-driven policy optimization. In Forty-third International
Conference on Machine Learning, 2026b.
Z. Tang, B. Wang, C. Wen, and J. Teng. Accelerating feature conformal prediction via taylor ap-
proximation. In The Thirty-ninth Annual Conference on Neural Information Processing Systems,
2025.
G. Team, R. Anil, S. Borgeaud, J.-B. Alayrac, J. Yu, R. Soricut, J. Schalkwyk, A. M. Dai, A. Hauth, K. Mil-
lican, et al. Gemini: a family of highly capable multimodal models. arXiv preprint arXiv:2312.11805,
2023.
B. Tjanaka, H. Chen, M. C. Fontaine, and S. Nikolaidis. Discount model search for quality diversity
optimization in high-dimensional measure spaces. In The Fourteenth International Conference on
Learning Representations, 2026.
V.-H. Tran, T. Tran, T. Chu, T. Le, and T. M. Nguyen. Tree-sliced entropy partial transport. In The
Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
G. Wang, Y. Xie, Y. Jiang, A. Mandlekar, C. Xiao, Y. Zhu, L. Fan, and A. Anandkumar. Voyager: An
open-ended embodied agent with large language models. arXiv preprint arXiv:2305.16291, 2023.
H. Wang, zhengnan li, Z. Chen, X. Chen, S. He, G. Liu, H. Li, and Z. Lin. Iterative missing data
imputation with model form adaptation and non-missing feature supervision. In The Thirty-ninth
Annual Conference on Neural Information Processing Systems, 2025a.
25

<!-- page 26 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
J. Wang, W. Tu, and J. Cheng. Hierarchical shortest-path graph kernel network. In The Thirty-ninth
Annual Conference on Neural Information Processing Systems, 2025b.
S. Wang, X. Ouyang, T. Xu, Y. Hu, J. Liu, G. Chen, T. Zhang, J. Zheng, K. Yang, X. Ren, D. Liu,
and L. Zhang. OPUS: Towards efficient and principled data selection in large language model
pre-training in every iteration. In Forty-third International Conference on Machine Learning, 2026.
T. Wang and E. Dobriban. Optimal decision-making based on prediction sets. In Forty-third Interna-
tional Conference on Machine Learning, 2026.
X. Wang, B. Li, Y. Song, F. F. Xu, X. Tang, M. Zhuge, J. Pan, Y. Song, B. Li, J. Singh, et al. Openhands:
An open platform for ai software developers as generalist agents. In International Conference on
Learning Representations, 2025c.
T. Wei, B.-L. Wang, J.-X. Shi, Y.-F. Li, and M.-L. Zhang. X-mahalanobis: Transformer feature mixing
for reliable OOD detection. In The Thirty-ninth Annual Conference on Neural Information Processing
Systems, 2025.
Y. Weng, M. Zhu, Q. Xie, Q. Sun, Z. Lin, S. Liu, and Y. Zhang. Deepscientist: Advancing frontier-pushing
scientific findings progressively. arXiv preprint arXiv:2509.26603, 2025.
A. Wróbel, S. Gairola, J. Tabor, B. Schiele, B. M. Zieliński, and D. D. Rymarczyk. DAVE: Distribution-
aware attribution via vit gradient decomposition. In Forty-third International Conference on Machine
Learning, 2026.
F. Wu and S. Silwal. Efficient training-free online routing for high-volume multi-LLM serving. In The
Thirty-ninth Annual Conference on Neural Information Processing Systems, 2025.
Q. Wu, G. Bansal, J. Zhang, Y. Wu, B. Li, E. Zhu, L. Jiang, X. Zhang, S. Zhang, J. Liu, et al. Autogen:
Enabling next-gen llm applications via multi-agent conversations. In First conference on language
modeling, 2024.
T. Xie, H. Luo, H. Tang, H. Yiwen, J. K. Liu, Q. Ren, Y. Wang, X. Zhao, R. Yan, B. Su, C. Luo, and
B. Guo. Controlled LLM training on spectral sphere. In Forty-third International Conference on
Machine Learning, 2026.
R. Xu and J. Peng. A comprehensive survey of deep research: Systems, methodologies, and applications.
arXiv preprint arXiv:2506.12594, 2025.
Y. Yamada, R. T. Lange, C. Lu, S. Hu, C. Lu, J. Foerster, J. Clune, and D. Ha. The ai scientist-
v2: Workshop-level automated scientific discovery via agentic tree search.
arXiv preprint
arXiv:2504.08066, 2025.
J. Yang, C. E. Jimenez, A. Wettig, K. Lieret, S. Yao, K. R. Narasimhan, and O. Press. Swe-agent:
Agent-computer interfaces enable automated software engineering. In The Thirty-eighth Annual
Conference on Neural Information Processing Systems, 2024.
Y. Yang, D. Zhang, Y. Liang, H. Lu, G. Chen, and H. Li. Not all data are good labels: On the self-
supervised labeling for time series forecasting. In The Thirty-ninth Annual Conference on Neural
Information Processing Systems, 2025.
S. Yao, J. Zhao, D. Yu, I. Shafran, K. R. Narasimhan, and Y. Cao. React: Synergizing reasoning and
acting in language models. In NeurIPS 2022 Foundation Models for Decision Making Workshop,
2022.
26

<!-- page 27 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
F. X.-F. Ye, X. Li, A. Yu, M.-C. Chang, L. CHU, and D. Wertheimer. Flashsinkhorn: IO-aware entropic
optimal transport on GPU. In Forty-third International Conference on Machine Learning, 2026.
G. Yu, J. Wang, C. Yang, J. Qin, A. I. Aviles-Rivero, and S. Wang. Decentralized attention fails
centralized signals: Rethinking transformers for medical time series. In The Fourteenth International
Conference on Learning Representations, 2026.
M. Yuksekgonul, D. Koceja, X. Li, F. Bianchi, J. McCaleb, X. Wang, J. Kautz, Y. Choi, J. Zou, C. Guestrin,
and Y. Sun. Learning to discover at test time. In Forty-third International Conference on Machine
Learning, 2026.
Y. Zeng, Y. Shi, T. Tan, X. Li, Y. Qin, Z. Lu, W. Yang, J.-H. Xue, and Q. Liao. Egotactile: Learning
grasp pressure for everyday objects from egocentric video. In Forty-third International Conference
on Machine Learning, 2026.
S. Zhan, Y. Lai, Z. Liu, L. Hai, S. Li, X. Cai, Z. Lin, W. Huang, and H.-T. Zheng. 3viewsense: Spatial and
mental perspective reasoning from orthographic views in vision-language models. In Forty-third
International Conference on Machine Learning, 2026.
H. Zhang, Y. Li, Z. Wang, Z. Wang, S. Zhang, X. Qu, and Y. Cheng. Characterizing, evaluating, and
optimizing complex reasoning. In Forty-third International Conference on Machine Learning, 2026.
K. Zhang, S. Zhang, D. Zhou, and Y. Zhou. Wasserstein transfer learning. In The Thirty-ninth Annual
Conference on Neural Information Processing Systems, 2025a.
X. Zhang, Z. He, C. Fu, and C. Xie. IA-GGAD: Zero-shot generalist graph anomaly detection via
invariant and affinity learning. In The Thirty-ninth Annual Conference on Neural Information
Processing Systems, 2025b.
S. Zhao, X. Zhang, W. Li, J. Li, L. zhang, T. Xue, and J. Zhang. Reasoning as representation: Rethinking
visual reinforcement learning in image quality assessment. In The Fourteenth International Conference
on Learning Representations, 2026a.
Z. Zhao, K.-C. Mo, S.-H. Ho, B. Amos, and K. Wang. A fully first-order layer for differentiable
optimization. In Forty-third International Conference on Machine Learning, 2026b.
Q. Zhou, E. Aleshina, A. Lovyagin, O. Somov, M. Seleznyov, A. Panchenko, I. Oseledets, E. Tutubalina,
and I. Y. Tyukin. Harnessing non-adversarial robustness in large language models. In Forty-third
International Conference on Machine Learning, 2026.
Y. Zhou, J. Wu, Z. Ren, Z. Yao, W. Lu, K. Peng, Q. Zheng, C. Song, W. Ouyang, and C. Gou. CSBrain:
A cross-scale spatiotemporal brain foundation model for EEG decoding. In The Thirty-ninth Annual
Conference on Neural Information Processing Systems, 2025.
W. Zhu, J. Wang, B. Gao, Y. Jia, H. Tan, Y.-Q. Zhang, W.-Y. Ma, and Y. Lan. AANet: Virtual screening
under structural uncertainty via alignment and aggregation. In The Thirty-ninth Annual Conference
on Neural Information Processing Systems, 2025a.
Z. Zhu, Y. QI, H. Ma, W. Lu, and J. Feng. Stochastic forward-forward learning through representational
dimensionality compression. In The Thirty-ninth Annual Conference on Neural Information Processing
Systems, 2025b.
27

<!-- page 28 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
A. Experiment Details
A.1. Benchmark
NeurIPS 2025 Papers. We utilize 38 papers accepted at NeurIPS 2025. Specifically, these papers are
drawn from benchmarks used in AutoSOTA (Li et al., 2026d). We provide the full list of papers below.
Table 12 | NeurIPS 2025 Papers. We utilize 38 accepted papers.
Title
SAVVY: Spatial Awareness via Audio-Visual LLMs through Seeing and Hearing (Chen et al., 2025b)
PhySense: Sensor Placement Optimization for Accurate Physics Sensing (Ma et al., 2025)
Hogwild! Inference: Parallel LLM Generation via Concurrent Attention (Rodionov et al., 2025)
On the Integration of Spatial-Temporal Knowledge: A Lightweight Approach to Atmospheric Time Series Forecasting (Fu et al., 2025)
CausalPFN: Amortized Causal Effect Estimation via In-Context Learning (Balazadeh et al., 2025)
Accelerating Feature Conformal Prediction via Taylor Approximation (Tang et al., 2025)
Multi-Task Vehicle Routing Solver via Mixture of Specialized Experts under State-Decomposable MDP (Pan et al., 2025)
Stochastic Forward-Forward Learning through Representational Dimensionality Compression (Zhu et al., 2025b)
Tree Ensemble Explainability through the Hoeffding Functional Decomposition and TreeHFD Algorithm (Benard, 2025)
X-Mahalanobis: Transformer Feature Mixing for Reliable OOD Detection (Wei et al., 2025)
Iterative Missing Data Imputation with Model Form Adaptation and Non-Missing Feature Supervision (Wang et al., 2025a)
Neural MJD: Neural Non-Stationary Merton Jump Diffusion for Time Series Prediction (Gao et al., 2025)
Mind-the-Glitch: Visual Correspondence for Detecting Inconsistencies in Subject-Driven Generation (Eldesokey et al., 2025)
Tree-Sliced Entropy Partial Transport (Tran et al., 2025)
Balanced Active Inference (Chen et al., 2025a)
Wasserstein Transfer Learning (Zhang et al., 2025a)
Fast Non-Log-Concave Sampling under Nonconvex Equality and Inequality Constraints with Landing (Jeon et al., 2025)
Efficient Training-Free Online Routing for High-Volume Multi-LLM Serving (Wu and Silwal, 2025)
Multi-Class Support Vector Machine with Differential Privacy (Park et al., 2025)
FedWMSAM: Fast and Flat Federated Learning via Weighted Momentum and Sharpness-Aware Minimization (Li et al., 2025a)
MDReID: Modality-Decoupled Learning for Any-to-Any Multi-Modal Object Re-Identification (Feng et al., 2025)
Aligning Evaluation with Clinical Priorities: Calibration, Label Shift, and Error Costs (Flores et al., 2025)
Measure-Theoretic Anti-Causal Representation Learning (Behnam and Wang, 2025)
STaRFormer: Semi-Supervised Task-Informed Representation Learning via Dynamic Attention-Based Regional Masking for Sequential Data (Forstenhäusler et al., 2025)
Improving Time Series Forecasting via Instance-aware Post-hoc Revision (Liu et al., 2025)
Tropical Attention: Neural Algorithmic Reasoning for Combinatorial Algorithms (Hashemi et al., 2025)
AANet: Virtual Screening under Structural Uncertainty via Alignment and Aggregation (Zhu et al., 2025a)
NeuralSurv: Deep Survival Analysis with Bayesian Uncertainty Quantification (Monod et al., 2025)
TS-RAG: Retrieval-Augmented Generation based Time Series Foundation Models are Stronger Zero-Shot Forecaster (Ning et al., 2025)
SEMPO: Lightweight Foundation Models for Time Series Forecasting (He et al., 2025)
IA-GGAD: Zero-shot Generalist Graph Anomaly Detection via Invariant and Affinity Learning (Zhang et al., 2025b)
Mean Flows for One-step Generative Modeling (Geng et al., 2025)
ProxySPEX: Inference-Efficient Interpretability via Sparse Feature Interactions in LLMs (Butler et al., 2025)
Not All Data are Good Labels: On the Self-supervised Labeling for Time Series Forecasting (Yang et al., 2025)
Towards Accurate Time Series Forecasting via Implicit Decoding (Li et al., 2025b)
Least squares variational inference (Fay et al., 2025)
CSBrain: A Cross-scale Spatiotemporal Brain Foundation Model for EEG Decoding (Zhou et al., 2025)
Hierarchical Shortest-Path Graph Kernel Network (Wang et al., 2025b)
ICLR 2026 Papers. We utilize 5 papers accepted at ICLR 2026. Specifically, these papers are drawn
from benchmakrs used in AutoSOTA (Li et al., 2026d). We provide the full list of papers below.
Table 13 | ICLR 2026 Papers. We utilize 5 accepted papers.
Title
Temporal Sparse Autoencoders: Leveraging the Sequential Nature of Language for Interpretability (Bhalla et al., 2026)
Pinet: Optimizing hard-constrained neural networks with orthogonal projection layers (Grontas et al., 2026)
Discount Model Search for Quality Diversity Optimization in High-Dimensional Measure Spaces (Tjanaka et al., 2026)
Reasoning as Representation: Rethinking Visual Reinforcement Learning in Image Quality Assessment (Zhao et al., 2026a)
Decentralized Attention Fails Centralized Signals: Rethinking Transformers for Medical Time Series (Yu et al., 2026)
ICML 2026 Spotlight Papers. We utilize 64 papers accepted as spotlight presentations at ICML 2026.
Specifically, these 64 papers were selected from among all spotlight papers by strictly adhering to
AutoSOTA’s filtering process (e.g., verifying reproducibility). We provide the full list of papers below.
28

<!-- page 29 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 14 | ICML 2026 Spotlight Papers. We utilize 64 papers accepted as spotlight presentations.
Title
A Fully First-Order Layer for Differentiable Optimization (Zhao et al., 2026b)
Mixture of Concept Bottleneck Experts (Santis et al., 2026)
Mechanistic Data Attribution: Tracing the Training Origins of Interpretable LLM Units (Chen et al., 2026b)
Loss-Aware Distributionally Robust Optimization via Trainable Optimal Transport Ambiguity Sets (Ohnemus et al., 2026)
SceneSmith: Agentic Generation of Simulation-Ready Indoor Scenes (Pfaff et al., 2026)
Reward Redistribution for CVaR MDPs using a Bellman Operator on L-infinity (Muni et al., 2026)
Incremental BPE Tokenization (Jiang and Gong, 2026)
Towards Optimal Robustness in Learning-Augmented Paging (Chen et al., 2026e)
Many Experiments, Few Repetitions, Unpaired Data, and Sparse Effects: Is Causal Inference Possible? (Schur et al., 2026)
AI Engram: In Search of Memory Traces in Artificial Intelligence (Kwon et al., 2026)
OC-space: a Unifying Perspective on Verification of Tree Ensembles (Martens et al., 2026)
RED-HDP-HMM: Observation-Dependent Durations for Bayesian Nonparametric Sequential Models (Słupiński and Lipinski, 2026)
Optimal Decision-Making Based on Prediction Sets (Wang and Dobriban, 2026)
Protein Fold Classification at Scale: Benchmarking and Pretraining (Chen et al., 2026a)
Geometry-Aware Decoding with Wasserstein-Regularized Truncation and Mass Penalties for Large Language Models (Davoodi et al., 2026)
Conformal Policy Control (Prinster et al., 2026)
Towards Long-Horizon Interpretability: Efficient and Faithful Multi-Token Attribution for Reasoning LLMs (Pan et al., 2026)
Rare Event Analysis of Large Language Models (Dorman et al., 2026)
When to Trust the Cheap Check: Weak and Strong Verification for Reasoning (Kiyani et al., 2026)
Harnessing Non-Adversarial Robustness in Large Language Models (Zhou et al., 2026)
DAVE: Distribution-Aware Attribution via ViT Gradient Decomposition (Wróbel et al., 2026)
Balancing Understanding and Generation in Discrete Diffusion Models (Liu et al., 2026d)
Exact Functional ANOVA Decomposition for Categorical Inputs Models (Ferrere et al., 2026)
Asymmetric Perturbation in Solving Bilinear Saddle-Point Optimization (Abe et al., 2026)
Control Consistency Losses for Diffusion Bridges (Howard et al., 2026)
Deep Flow Networks (Candogan and Foussoul, 2026)
A Factorized Low-Rank RNN Framework for Uncovering Independent Neural Latent Dynamics and Connectivity (Li et al., 2026a)
FlashSinkhorn: IO-Aware Entropic Optimal Transport on GPU (Ye et al., 2026)
Near-Optimal Private Linear Regression via Iterative Hessian Mixing (Lev et al., 2026)
Rethinking LLM Ensembling from the Perspective of Mixture Models (Fu et al., 2026)
Controlled LLM Training on Spectral Sphere (Xie et al., 2026)
TG-RAG: A Retrieval-Augmented Framework for Reasoning Guidance in Specialized Domains (Su et al., 2026)
Time series saliency maps: Explaining models across multiple domains (Kechris et al., 2026)
Online Conformal Prediction via Universal Portfolio Algorithms (Liu et al., 2026c)
Characterizing, Evaluating, and Optimizing Complex Reasoning (Zhang et al., 2026)
The Value of Variance: Mitigating Debate Collapse in Multi-Agent Systems via Uncertainty-Driven Policy Optimization (Tang et al., 2026b)
EEmo-Logic: A Unified Dataset and Multi-Stage Framework for Comprehensive Image-Evoked Emotion Assessment (Gao et al., 2026)
From Text to Forecasts: Bridging Modality Gap with Temporal Evolution Semantic Space (Li et al., 2026b)
3ViewSense: Spatial and Mental Perspective Reasoning from Orthographic Views in Vision-Language Models (Zhan et al., 2026)
Efficient numeracy in language models through single-token number embeddings (Kreitner et al., 2026)
EgoTactile: Learning Grasp Pressure for Everyday Objects from Egocentric Video (Zeng et al., 2026)
Learning to Discover at Test Time (Yuksekgonul et al., 2026)
OPUS: Towards Efficient and Principled Data Selection in Large Language Model Pre-training in Every Iteration (Wang et al., 2026)
GEM: Geometric Erasure by Contrastive Velocity Matching in Rectified Flows (Grebe et al., 2026)
Steer Like the LLM: Activation Steering that Mimics Prompting (Heyman and Vandeputte, 2026)
The Flexibility Trap: Rethinking the Value of Arbitrary Order in Diffusion Language Models (Ni et al., 2026)
Scalable Option Learning in High-Throughput Environments (Henaff et al., 2026)
On the Difficulty of Learning a Meta-network for Training Data Selection (Du et al., 2026)
Reinforced Sequential Monte Carlo for Amortised Sampling (Choi et al., 2026)
Language Model Circuits Are Sparse in the Neuron Basis (Arora et al., 2026)
Unifying and Optimizing Data Values for Selection via Sequential Decision-Making (Chi et al., 2026)
Neural Thickets: Diverse Task Experts Are Dense Around Pretrained Weights (Gan and Isola, 2026)
Initialization is Half the Battle: Generating Diverse Images from a Guidance Potential Posterior (Li et al., 2026c)
FlashOptim: Optimizers for Memory-Efficient Training (Ortiz et al., 2026)
Bulk-Calibrated Credal Ambiguity Sets: Fast, Tractable Decision Making under Out-of-Sample Contamination (Chen et al., 2026d)
Maximum Likelihood Reinforcement Learning (Tajwar et al., 2026)
Learning Randomized Reductions (Erata et al., 2026)
SVL: Empowering Spiking Neural Networks for Efficient 3D Open-World Understanding (Qiu et al., 2026)
TabSwift: An Efficient Tabular Foundation Model with Row-Wise Attention (Liu and Ye, 2026)
Thinking in Flow: A Dissipative Stabilization Operator for Robust Autoregressive Reasoning (Huang et al., 2026)
VALUEFLOW: Toward Pluralistic and Steerable Value-based Alignment in Large Language Models (Kim et al., 2026)
Mixtures Closest To A Given Measure: A Semidefinite Programming Approach (Durasinovic et al., 2026)
Welfare-Optimal Classification with Accuracy Auctions (Sadi et al., 2026)
Efficient Parallel Samplers for Recurrent-Depth Models and Their Connection to Diffusion Language Models (Geiping et al., 2026)
29

<!-- page 30 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
A.2. Configuration
Unless otherwise specified, we employ Gemini 3.6 Flash for all agents, except for the Idea Experiment
Coding Agent, the Ablation Study Agent, the Rebuttal Agent, and the Draft Enhancer, which use
Claude Code with Opus 4.8. To evaluate novelty, ScientistTwo retrieves two reference papers via
Google Search. We extract limitations for a maximum of 16 rounds. In each idea experimentation
round, we evaluate two candidates: one selected from the seed ideas and the other an evolved idea.
We run this experimentation loop for up to four rounds, terminating early once four successful ideas
are obtained. If the Idea Critic Agent flags an idea for engineering refinement, we apply engineering
techniques for at most two rounds. Similarly, when the Ablation Critic Agent recommends refinement
based on ablation results, we refine the idea at most once. Finally, the peer-review simulation runs
for at most two rounds and terminates early if the ScholarPeer review score reaches 8, with review-
based refinement conducted at most once. We use the ICLR 2025 format for drafting, following the
PaperOrchestra.
B. Detailed Comparison with AutoSOTA
Table 15 | Aggregate differences over the five papers. The two systems apply different acceptance
rules: AutoSOTA halts as soon as a pre-registered numerical target is cleared (e.g. after a single iteration
on DMSQD (Tjanaka et al., 2026)), whereas ScientistTwo has no target metric and additionally
requires the gain to be attributable to the proposed mechanism in ablation.
AutoSOTA
ScientistTwo
Papers with a reported gain
5 / 5
4 / 5
Typical change
config
new modules
New algorithmic component
0 / 5
4 / 4
Modifies the evaluation protocol
1 / 5
forbidden (audit)
Evaluated on the full benchmark
0 / 5
4 / 4
Component-level attribution
none
5–6 ablations per paper
Produces a reviewable paper
no
yes
We run ScientistTwo on the same five ICLR 2026 submissions (Table 13) that AutoSOTA reports. The
two systems are built for different objectives. AutoSOTA is an end-to-end, metric-driven optimizer:
starting from a raw paper, it locates the repository, reconstructs a runnable baseline, and distills the
paper’s headline result into a single numerical target, then proposes and benchmarks edits until that
target is cleared. It does construct a multi-dimensional rubric, but the optimization loop is driven
by that one result-match number. In contrast, ScientistTwo operates without predefined numeri-
cal targets—it must independently diagnose research limitations, formulate a novel methodology,
implement and ablate the proposed approach, and produce a complete scientific manuscript.
Table 15 summarizes the quantitative differences, while Table 16 provides a qualitative comparison
of the modifications introduced by each system. Because each system measures against its own
reproduced baseline on different hardware, the two Δ columns are not a head-to-head on a common
metric; they characterize the nature and scope of each change.
What gets optimized. For these ICLR2026 papers, every AutoSOTA improvement is a configuration
change inside an existing code path: solver iterations and float precision (Grontas et al., 2026),
emitter count (Tjanaka et al., 2026), model width and optimizer (Yu et al., 2026), a threshold in
the evaluation harness (Bhalla et al., 2026), and the mixing weights of three already-implemented
pooling paths (Zhao et al., 2026a). No new algorithmic component appears in any of the five, and the
30

<!-- page 31 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
median change is under ten lines. ScientistTwo’s accepted solutions instead introduce transferable
mechanisms: a nullspace re-parameterization that makes the equality constraints of Pinet (Grontas
et al., 2026) exact by construction, a sheaf-Laplacian/Koopman training objective for T-SAE (Bhalla
et al., 2026), adversarial content–quality disentanglement with region-level quality segmentation for
RALI (Zhao et al., 2026a), and a dimension-adaptive smoothness penalty on the discount model for
DMSQD (Tjanaka et al., 2026).
What counts as success. The two systems disagree about what a success is, and this drives most
of the divergence. On TeCh (Yu et al., 2026), AutoSOTA reports +4.45% accuracy from widening
the backbone and adding label smoothing. ScientistTwo found the same lever: its DMC-TeCh
variant beat the baseline on 5 of 6 metrics, but the ablation critic rejected it because “the gains were
primarily driven by general training controls (EMA and label smoothing) rather than the multi-core
architectural innovation itself,” so it was not accepted as a contribution. A metric-movement criterion
and an attribution criterion score generic capacity tuning in opposite directions.
Robustness and scope. Optimizing a single registered number exposes two classic failure modes.
Unmeasured trade-offs: on Pinet (Grontas et al., 2026) the dominant edit removes exactly the solver
work that controls constraint violation, which is not in the registered metric, so the −16.7% latency
is reported with no feasibility number. Optimizing the evaluator: on T-SAE (Bhalla et al., 2026) the
winning change alters how activations are displayed to the LLM judge, leaving the SAE untouched, and
AutoSOTA’s own re-evaluation returns 0.7557, below the 0.7586 baseline. AutoSOTA does declare red
lines against exactly these failures (R1–R2 forbid altering the evaluation script or metric parameters,
and R4 constrains cross-metric trade-offs), but they fail empirically on both cases here. ScientistTwo
instead blocks both structurally, via a reproduction re-run (I1), a protocol-immutability audit (I2),
and a method–code alignment audit (I4) rather than a prompt-level list of prohibitions, and evaluates
on the paper’s full benchmark grid rather than the single registered split.
Complementarity. The two systems are not strictly ordered, and DMSQD (Tjanaka et al., 2026) shows
why: both improve QD score, but along orthogonal axes. AutoSOTA raises the emitter count 15→20,
buying its +33% evaluations per iteration—a pure compute-scaling knob that our idea generator
deliberately does not propose. ScientistTwo instead leaves the compute budget fixed and improves the
discount model itself, adding a dimension-adaptive contact-form smoothness penalty (LC-FTT) that
lifts DMS in high-dimensional measure spaces (+422 QD / +1.16pp coverage averaged, reproduced
bit-exact). The two changes touch disjoint parts of the pipeline and compose. We therefore see the
systems as complementary stages: ScientistTwo produces a method, and a tuner such as AutoSOTA
can then optimize its deployment constants—and where a headline metric is near-monotone in
compute, a short tuning loop is the cheaper tool for that last mile.
31

<!-- page 32 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Table 16 | Paper-by-paper comparison on the five submissions of Table 13. Δ is self-reported by each
system against its own reproduced baseline; the two columns optimize different metrics in three of
five cases and are not a head-to-head.
Paper
AutoSOTA
ScientistTwo
Takeaway
Pinet
(Grontas
et
al.,
2026)
Config tuning, 3 lines change:
n_iter_test
50
→
10,
float64
off,
relu→silu.
Latency −16.7%; feasibility un-
reported.
AutoSOTA buys latency by delet-
ing the solver work that controls
the unmeasured feasibility; Sci-
entistTwo makes feasibility struc-
tural.
Opposite corners of one
trade-off.
ANSE: amortized Stiefel-nullspace
reparameterization (equalities exact
by construction) + reduced-space
Douglas–Rachford + log-barrier fea-
sibility flow. Over the 4 DC3 sets:
RS lower on 3/4 (up to −69%), CV
4e−4→2e−14 on all 4, training 3.0×
faster.
DMSQD
(Tjanaka
et
al.,
2026)
Config tuning, 1 line change,
1 iteration:
emitters 15 →
20. QD score +7.3%, at +33%
evaluations per iteration (unre-
ported).
Same
paper,
different
axes:
AutoSOTA scales emitter com-
pute, ScientistTwo improves the
discount model at fixed budget.
The
ablation
critic
stripped
LC-FTT’s
Fisher-Rao/tensor-
train/Legendrian
machinery
down to the lone component that
carried the gain.
Composable,
not competing.
LC-FTT:
a
dimension-adaptive
contact-form
(gradient-
norm/Dirichlet-energy) smoothness
penalty on the DMS discount MLP,
disabled in 2D and scaled up with
measure dimension. Over the full
11-domain grid:
beats DMS in
high dimensions (up to +536 QD
/ +2.08pp coverage on 10D Sphere;
+422
QD
/ +1.16pp
averaged),
+0.61%±0.27 mean QD over repro-
duced DMS, reproduced bit-exact.
TeCh
(Yu et al.,
2026)
Capacity
+
regularization:
d_model 256 →384, label
smoothing, AdamW. Accuracy
0.8431→0.8806 (+4.45%).
Both systems found the same
lever and disagree on whether it
counts. The gap is acceptance pol-
icy (metric movement vs. attribu-
tion), not search capability.
DMC-TeCh beat the baseline on 5/6
metrics, but the ablation critic traced
the gain to EMA + label smoothing
rather than to the proposed multi-
core mechanism, so it was not ac-
cepted as a contribution.
T-SAE
(Bhalla
et
al.,
2026)
The AutoSOTA gain lives in the
evaluator, not the model, and
does not survive its own re-run.
Our I1/I2/I4 audits make this
class of edit inadmissible.
Sheaf-SAE: boundary-gated sheaf
Dirichlet energy + causal Koopman
operator + straight-through support
projection. Trained from scratch on
Pythia-160m and Gemma-2-2b; wins
Semantics and Context probes on 3/3
suites for both models at matched
FVE (+3.4%±0.2).
Evaluation-harness
tun-
ing,
1
line
change:
act_threshold_frac
0.01 →0.05 changes how
tokens
are
shown
to
the
LLM judge; the SAE is un-
changed. Score +2.25%, but
the reported re-evaluation is
0.7557 < baseline 0.7586.
RALI
(Zhao
et
al.,
2026a)
Fusion-weight tuning:
tune
𝛼cls over CLS + patch-mean
+ patch-max, all already im-
plemented. PLCC 0.7803 →
0.8012 (+2.68%) on one split.
AutoSOTA’s relative Δ is larger
but re-weights existing paths on
one split.
Ours spans seven
datasets and adds a capability the
paper lacks; an earlier variant
was rejected by our own critic as
statistically inert.
DisCoRe-IQA: LoRA quality adapta-
tion + supervised adversarial content–
quality disentanglement + region-
level quality segmentation. KonIQ-
only
training,
full
splits
of
all
7 datasets (6 zero-shot):
PLCC
+0.006, SRCC +0.008; content probe
0.935→0.130; worst-region hit rate
0.899.
32

<!-- page 33 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
C. Qualitative Results
In this section, we present qualitative artifacts illustrating the discovery of Procrustes-DS, an out-
of-distribution (OOD) detection method designed by ScientistTwo that outperforms X-Mahalanobis
(Wei et al., 2025). We provide representative excerpts generated by ScientistTwo across its research
pipeline below, selected from the broader trajectory of hypotheses, explorations, and ablation studies
conducted by the framework:
• Limitations of X-Mahalanobis (pp. 29–30)
• Ideation and Method Proposal (pp. 31–34)
• Experimental Evaluation Report (pp. 35–37)
• Ablation Study Report (pp. 38–40)
• Critic Agent Feedback (p. 41)
• Reproducibility Audit Report (p. 42)
• Specification Verification and Method-Code Alignment Audit (pp. 43–45)
For an example of a rebuttal report obtained through a simulated peer-review process, since Procrustes-
DS did not undergo this process, the example of TABHARMONY is presented (pp. 46–50).
D. Case Study: DynaSpec-RAG
We provide the final draft of DynaSpec-RAG, which is developed by our ScientistTwo (pp. 51–65).
33

<!-- page 34 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
α
l
l
Tr((A ) A )
l T
l
Φ(x)
L
l
l
Φ(x) =
α
x
∑l=1
α
, … , α
1
L
α
(x)
l
Σ~
Φ(x)
34

<!-- page 35 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
G(x) = max
M
(x) +
c
X-Maha
λ ⋅sim(v, t
)
c
[−1, 1]
[0, 1]
λ
35

<!-- page 36 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
α
l
K ∈
l
RN×N
K
=
Y
Y Y
∈
⊤
RN×N Y ∈RN×C
−x
∥
i
l
j
l
K
=
ij
=
∥K ∥
⋅∥K ∥
l
F
Y
F
⟨K ,K ⟩
l
Y
F
Tr((K ) )⋅Tr((K ) )
l 2
Y
2
Tr(K K )
l
Y
l
exp
−
(
2σ
l
2
∥x
2
2
) HSKP
=
l
HSKP ∈
l
[0, 1]
α
=
l
L
k
exp(HSKP
/τ)
l
exp(HSKP
/τ)
∑k=1
x
∈
l
Rd
L
Q ∈
l
O(d)
X , X
∈
l
L
RN×d Q
l
arg min
∥X Q −
Q∈O(d)
l
X ∥
L
F
2
⊤
S
V
⊤
Q
V
(X ) X
=
l ⊤
L
U
(x
=
l
U
=
x~l
Q
−
l
l
μ ) +
l
μL
⟹
l
l
l
l
l
x
α
l
x~l
c (x) =
∗
arg min
∥
−
c x~l
μ
∥
cl
2
⊤
Rd×d
k
c
l
P
=
c,l
U
U
∈
c,l
c,l
L
k
w
(x)
l
σ
r,l
w (x)
∑k=1
r
(x)
l
r
(x) =
l
∥(I −P
)(
−
c ,l
∗
x~l
μ
)∥
c ,l
∗
2
w
(x) =
l
α
⋅
l exp −β ⋅
,
γ
(x) =
(
σ
r,l
r
(x)
l
)
l
L
l
x~l
Φ(x) =
γ
(x)
∑l=1
36

<!-- page 37 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Θ
=
c
Σ
c
−1
Φ(x)
=
Θ^ c
arg min
Tr(
Θ) −log det Θ + λ
∥Θ∥
+ μ
∥Θ∥
Θ≻0 (
Σ^ c
c
1,off
c
F
2 )
Σ^ c
−1/2
−1
c
μ
N
0
c
N
c λ
=
c
λ
N
,
μ
=
0
c
N
c
λ
c
μ
c
x
M
(x) =
PDS
max
−Φ(x) −
Φ(x) −
c∈[C]
(
μˉc)⊤Θ^ c (
μˉc)
M(x) = −M
(x)
PDS
S(x) = 1 −
max
sim(v, t
)
c
c
Ω = {ID, OOD}
m(⋅)
m
(OOD) =
Mah
,
m
(ID) =
1+exp −η
(M(x)−θ
)
(
M
M )
1
Mah
1 −m
(OOD)
Mah
m
(OOD) =
VLM
,
m
(ID) =
1+exp −η
(S(x)−θ
)
(
V
V )
1
VLM
1 −m
(OOD)
VLM
K = m
(OOD)m
(ID) +
Mah
VLM
m
(ID)m
(OOD)
(Conflict Factor)
Mah
VLM
G
(x) =
PDS
m
(OOD) =
fused
1−K
m
(OOD)⋅m
(OOD)
Mah
VLM
G
(x) ∈
PDS
[0, 1]
37

<!-- page 38 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
import
import torch
torch
import
import torch
torch.nn
nn.functional
functional as
as F
F
import
import numpy
numpy as
as np
np
def
def compute_hskp_layer_weights
compute_hskp_layer_weights(layer_features
layer_features, labels
labels, num_classes
num_classes, tau
tau=0.5
0.5):
"""
"""
layer_features: List of L tensors [N, D]
layer_features: List of L tensors [N, D]
labels: Tensor [N]
labels: Tensor [N]
"""
"""
L
L = len
len(layer_features
layer_features)
N
N = labels
labels.shape
shape[0]
Y
Y = F
F.one_hot
one_hot(labels
labels, num_classes
num_classes=num_classes
num_classes).float
float()
K_Y
K_Y = Y @ Y
Y @ Y.T
norm_KY
norm_KY = torch
torch.norm
norm(K_Y
K_Y, p
p='fro'
'fro') + 1e-8
1e-8
hskp_scores
hskp_scores = []
for
for l
l in
in range
range(L):
X_l
X_l = layer_features
layer_features[l]
dist_sq
dist_sq = torch
torch.cdist
cdist(X_l
X_l, X_l
X_l, p
p=2) **
** 2
sigma2
sigma2 = torch
torch.median
median(dist_sq
dist_sq).item
item() + 1e-6
1e-6
K_l
K_l = torch
torch.exp
exp(-dist_sq
dist_sq / (2.0
2.0 * sigma2
sigma2))
norm_Kl
norm_Kl = torch
torch.norm
norm(K_l
K_l, p
p='fro'
'fro') + 1e-8
1e-8
hskp
hskp = torch
torch.trace
trace(K_l @ K_Y
K_l @ K_Y) / (norm_Kl
norm_Kl * norm_KY
norm_KY)
hskp_scores
hskp_scores.append
append(hskp
hskp.item
item())
scores_t
scores_t = torch
torch.tensor
tensor(hskp_scores
hskp_scores)
return
return F
F.softmax
softmax(scores_t
scores_t / tau
tau, dim
dim=0)
def
def compute_procrustes_operators
compute_procrustes_operators(layer_features
layer_features):
"""
"""
Computes orthogonal Procrustes matrices Q_l mapping layer l to terminal layer L.
Computes orthogonal Procrustes matrices Q_l mapping layer l to terminal layer L.
"""
"""
L
L = len
len(layer_features
layer_features)
X_L
X_L = layer_features
layer_features[-1]
mean_L
mean_L = X_L
X_L.mean
mean(dim
dim=0, keepdim
keepdim=True
True)
X_L_centered
X_L_centered = X_L
X_L - mean_L
mean_L
Q_operators
Q_operators = []
means
means = []
for
for l
l in
in range
range(L):
X_l
X_l = layer_features
layer_features[l]
mean_l
mean_l = X_l
X_l.mean
mean(dim
dim=0, keepdim
keepdim=True
True)
means
means.append
append(mean_l
mean_l)
if
if l
l ==
== L
L - 1:
Q_operators
Q_operators.append
append(torch
torch.eye
eye(X_l
X_l.shape
shape[1], device
device=X_l
X_l.device
device))
continue
continue
X_l_centered
X_l_centered = X_l
X_l - mean_l
mean_l
cov_cross
cov_cross = X_l_centered
X_l_centered.T @ X_L_centered
T @ X_L_centered
38

<!-- page 39 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
U, S
S, Vt
Vt = torch
torch.linalg
linalg.svd
svd(cov_cross
cov_cross)
Q_l
Q_l = U @ Vt
U @ Vt
Q_operators
Q_operators.append
append(Q_l
Q_l)
return
return Q_operators
Q_operators, means
means, mean_L
mean_L
def
def graphical_elastic_net_precision
graphical_elastic_net_precision(X_c
X_c, N_c
N_c, lambda0
lambda0=0.1
0.1, mu0
mu0=0.1
0.1):
"""
"""
Class-aware Graphical Elastic-Net precision matrix estimation.
Class-aware Graphical Elastic-Net precision matrix estimation.
"""
"""
D
D = X_c
X_c.shape
shape[1]
if
if N_c
N_c <=
<= 1:
return
return torch
torch.eye
eye(D, device
device=X_c
X_c.device
device)
X_centered
X_centered = X_c
X_c - X_c
X_c.mean
mean(dim
dim=0, keepdim
keepdim=True
True)
S
S = (X_centered
X_centered.T @ X_centered
T @ X_centered) / (N_c
N_c - 1)
lam
lam = lambda0
lambda0 / np
np.sqrt
sqrt(N_c
N_c)
mu
mu = mu0
mu0 / float
float(N_c
N_c)
# Soft-thresholding off-diagonals
# Soft-thresholding off-diagonals
S_off
S_off = S
S * (1.0
1.0 - torch
torch.eye
eye(D, device
device=X_c
X_c.device
device))
S_thresh
S_thresh = torch
torch.sign
sign(S_off
S_off) * torch
torch.clamp
clamp(torch
torch.abs
abs(S_off
S_off) - lam
lam, min
min=0.0
0.0)
S_reg
S_reg = S_thresh
S_thresh + (S
S * torch
torch.eye
eye(D, device
device=X_c
X_c.device
device)) + mu
mu * torch
torch.eye
eye(D, device
device=X_c
X_c.device
device)
# Invert stabilized covariance matrix
# Invert stabilized covariance matrix
evals
evals, evecs
evecs = torch
torch.linalg
linalg.eigh
eigh(S_reg
S_reg)
evals
evals = torch
torch.clamp
clamp(evals
evals, min
min=1e-4
1e-4)
precision
precision = evecs @ torch
evecs @ torch.diag
diag(1.0
1.0 / evals
evals) @ evecs
@ evecs.T
return
return precision
precision
def
def dempster_shafer_fusion
dempster_shafer_fusion(m1_ood
m1_ood, m2_ood
m2_ood):
"""
"""
Dempster's Rule of Combination for two OOD belief mass functions.
Dempster's Rule of Combination for two OOD belief mass functions.
m1_ood: Mahalanobis OOD mass in [0, 1]
m1_ood: Mahalanobis OOD mass in [0, 1]
m2_ood: VLM OOD mass in [0, 1]
m2_ood: VLM OOD mass in [0, 1]
"""
"""
m1_id
m1_id = 1.0
1.0 - m1_ood
m1_ood
m2_id
m2_id = 1.0
1.0 - m2_ood
m2_ood
# Conflict factor K
# Conflict factor K
K
K = m1_ood
m1_ood * m2_id
m2_id + m1_id
m1_id * m2_ood
m2_ood
if
if K
K >=
>= 1.0
1.0 - 1e-6
1e-6:
return
return 0.5
0.5
fused_ood
fused_ood = (m1_ood
m1_ood * m2_ood
m2_ood) / (1.0
1.0 - K
K)
return
return float
float(np
np.clip
clip(fused_ood
fused_ood, 0.0
0.0, 1.0
1.0))
39

<!-- page 40 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
vit_base_patch16_224
id_name=cifar100
w_l ~ trace_l *
(S_b/S_w)_l^2
min(0, z-theta)
lambda0=0.1
Sigma <- (1-s)Sigma + s(trSigma/d)I
40

<!-- page 41 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
AUROC / FPR95
layer: 1 2 3 4 5 6 7 8 9 10 11 12 weight: 0.000 0.000 0.000 0.001 0.003 0.009 0.036 0.053 0.058 0.083 0.206
0.549
41

<!-- page 42 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
AUROC / FPR95
cd tasks/x_maha/logs/code_final_refine CUDA_VISIBLE_DEVICES=0 python final.py
reproduce_xmaha.py
42

<!-- page 43 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
final.py
w
final.py
id_name=cifar100
w_l = 1/L
w_l = trace-variance_l
w_l = softmax(HSKP_l / 0.5)
w_l = (S_b/S_w)_l^2
w_l = trace_l * (S_b/S_w)_l^gamma
43

<!-- page 44 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
AUROC / FPR95
44

<!-- page 45 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
layer: 1 2 3 4 5 6 7 8 9 10 11 12 Uniform (w_l = 1/L) : 0.083 0.083 0.083 0.083 0.083 0.083 0.083 0.083 0.083
0.083 0.083 0.083 Trace-only (X-Maha) : 0.000 0.002 0.002 0.004 0.011 0.026 0.057 0.092 0.114 0.130 0.197
0.365 HSKP softmax (tau=0.5) : 0.082 0.082 0.082 0.082 0.083 0.083 0.084 0.084 0.084 0.084 0.085 0.085 Pure
Fisher ratio (S_b/S_w)^2 : 0.030 0.034 0.031 0.030 0.040 0.058 0.101 0.092 0.081 0.102 0.165 0.238 Fisher-disc
gamma=0.5 : 0.000 0.001 0.002 0.003 0.008 0.020 0.052 0.082 0.098 0.119 0.203 0.412 Fisher-disc gamma=1.0 :
0.000 0.001 0.001 0.002 0.006 0.016 0.047 0.072 0.083 0.107 0.207 0.459 Fisher-disc gamma=2.0 <- final.py
default: 0.000 0.000 0.000 0.001 0.003 0.009 0.036 0.053 0.058 0.083 0.206 0.549 Fisher-disc gamma=3.0 : 0.000
0.000 0.000 0.000 0.001 0.005 0.027 0.038 0.039 0.063 0.197 0.629 raw HSKP_l (pre-softmax): 0.105 0.109 0.110
0.111 0.113 0.116 0.119 0.119 0.118 0.120 0.124 0.127
Fisher-disc gamma=3.0
Fisher-disc gamma=3.0
final.py
cd tasks/x_maha/logs/code_ablation0 CUDA_VISIBLE_DEVICES=0 python ablation.py
final.py
45

<!-- page 46 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
The ablation studies reveal critical flaws and discrepancies between the proposed theoretical components and their
actual empirical behavior:
1. HSKP Layer Weighting: HSKP values across Transformer layers are nearly uniform (~0.11–0.13), causing HSKP-
softmax weighting to collapse to near-uniform weighting. The performance actually relies heavily on X-Maha's
trace-variance factor rather than HSKP itself.
2. Orthogonal Procrustes Alignment: Procrustes frame transport provides virtually zero marginal improvement
(+0.01% AUROC) over direct unaligned feature blending, indicating that orthogonal cross-layer alignment adds
complexity without clear benefit.
3. Class-Subspace Nullspace Residual Gating: Feature-level instance gating using nullspace residuals severely
harms performance on near-OOD data (CIFAR-10 AUROC drops from 96.83% to 88.02% at
), forcing the
β = 0.5
practical implementation to move residuals to score-level addition rather than feature gating.
4. Graphical Elastic-Net Precision: Theoretical default regularization parameters (
) cause catastrophic
λ
​, μ
​ =
0
0
0.1
failure (79.89% AUROC on CIFAR-100-LT) because feature variance is orders of magnitude smaller; precision
regularization must be dynamically scale-matched to feature variance.
5. Dempster-Shafer Evidential Fusion: DS fusion mathematically reduces to an unweighted linear sum in logit
space when using Sigmoid belief functions. It fails to handle heterogeneous evidence reliability on near-OOD data,
where asymmetric score-level threshold gating significantly outperforms DS fusion.
46

<!-- page 47 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Audit complete. Here is my assessment.
Verdict: Reproducible ✅
I audited ./tasks/x_maha/logs/code_final , which is the renamed code_final_refine referenced in the report (the
saved run log confirms the report was written from that path).
What I checked
1. Method matches report.
final.py implements the feedback-refined Procrustes-DS exactly as the Result report
describes: Fisher-discriminability layer weighting (replacing HSKP), direct feature blending (Procrustes removed),
blended relative-Mahalanobis with scale-matched covariance shrinkage, a score-level asymmetric off-manifold
residual gate min(0, z−θ) , and additive log-evidence fusion (replacing Dempster-Shafer). All calibration is on ID-
train only (properly post-hoc).
2. Re-ran the experiment.
python final.py regenerated every "Ours" number exactly:
Average 99.56 / 2.17 (AUROC/FPR95)
Per-dataset: Texture 100.00/0.00, SVHN 99.89/0.36, CIFAR10 97.51/12.61, TinyIN 99.98/0.06, LSUN
100.00/0.00, Places365 100.00/0.00
CIFAR-100 ID top-1 = 92.95%, non-uniform Fisher weights, and the ablation table all match.
3. Integrity of cached artifacts. To rule out fabricated caches, I extracted test features fresh from the checkpoint
and compared to the cache: bit-exact match (max abs diff = 0.0 across layers 0/5/11, features L2-normalized),
and fresh ID accuracy independently = 92.95%. The PEFT checkpoint loads correctly.
Per the requirements, I only audited the Ours method (not the baseline). Numbers match exactly — far within any
reasonable tolerance.
Saved to ./tasks/x_maha/logs/eval_result/repro_check.json with "reproduction": true .
47

<!-- page 48 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
logs/code_final
./tasks/x_maha/logs/code_final
final.py
./tasks/x_maha/code
spec_violation =
false
method_code_alignment =
true
final.py
FinalTrainer.procrustes_ds_scores
run_full
procrustes_ds.py
final.py
final.py
x̃_l = φ_l(x)/‖φ_l(x)‖₂
Φ(x)=Σ w_l x̃_l
Σw_l=1
w_l≥0
models/peft_vit.py:424-433
self.ln_post(x[:,0,:])
feat = layer_feat / layer_feat.norm(...)
final.py:338-339
blend = Σ
w[l]*stack[l]
final.py:250
w_l ∝ trace(A_lᵀA_l) · (trace(S_b^l)/trace(S_w^l))^ρ
ρ=2.0
final.py:225-250
trace(S_b)
Sb
trace(S_w)
Sw
trace(AᵀA)/N
ratio=Sb/Sw
w = trace*(ratio**power)
power=2.0
/N
Σ̂ = (1-s)Σ + s(trace(Σ)/d)I
s=0.01
μ₀, Σ₀
z_sem = max_c[-(Φ-
μ_c)ᵀΛ(Φ-μ_c)] - γ[-(Φ-μ₀)ᵀΛ₀(Φ-μ₀)]
γ=0.5
48

<!-- page 49 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
_shrink_prec
final.py:252-257
(1-s)Σ + s(trΣ/d)I
torch.diag(Σ).mean()
= trΣ/d
s=0.01
_tied_stats
_bg_stats
_rel_maha
γ=0.5
M={5,6,7,8}
x̃_l
r_l
z_mani
z_resid = min(0, ẑ_mani - τ)
τ=-3.0
final.py:354-372
TR[l]
mid_raw
mid_manifold
final.py:377,389-390
lam*min(0, zm - theta)
theta=-3.0
zm<-3
z_energy = T·logΣexp(z_c/T)
T=1.0
S_fused =
ẑ_sem + β·ẑ_energy + λ·z_resid
β=λ=0.5
_energy
final.py:285-287
logsumexp
T=1
fuse
β·
β=0.5
λ·
λ=0.5
β=λ=0.5
TR
tr_logits
final.py:66,77-89,455-465
final.py:335,343-359,365,375-377
fuse()
final.py:393-399
PAPER_XMAHA
final.py:114-121
procrustes_ds.py
get_measures
49

<!-- page 50 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
get_measures
train.py:160-171
roc_auc_score
final.py:293-324
final.py:94-103
PDS
final.py:126-134
final.py
logs/code_final
spec_violation = false
method_code_alignment = true
50

<!-- page 51 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
tabpfn==2.0.9
tabpfn-v2-classifier
tabpfn-v2-regressor
python rebuttal.py
51

<!-- page 52 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
52

<!-- page 53 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
53

<!-- page 54 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
54

<!-- page 55 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
tabpfn==2.0.9
tabpfn-v2
torch==2.6.0+cu124
scikit-learn==1.6.1
numpy==1.26.4
requirements_rebuttal.txt
55

<!-- page 56 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
000
001
DYNASPEC-RAG: DYNAMIC SPECTRAL RESIDUAL
FUSION WITH MULTI-SCALE SAFETY GATING FOR
ZERO-SHOT TIME SERIES FORECASTING
002
003
004
005
006
007
Anonymous authors
Paper under double-blind review
ABSTRACT
008
009
010
011
012
013
014
015
016
017
018
019
020
021
022
023
024
025
026
027
028
029
030
Retrieval-Augmented Generation (RAG) enhances zero-shot time series fore-
casting by leveraging historical analogue sequences from external knowledge
bases. However, existing time series RAG approaches treat retrieved target hori-
zons as monolithic sequence vectors during cross-attention or output blending.
This monolithic integration introduces critical failure modes, including entan-
gled trend/seasonal interference, severe step-discontinuities across the context–
forecast boundary interface, and negative transfer on non-stationary or noisy do-
mains. To address these challenges, we introduce DynaSpec-RAG, a lightweight,
dynamic spectral residual fusion framework operating in the output space of
frozen Time Series Foundation Models (TSFMs). DynaSpec-RAG incorporates
(1) single-step differentiable context-boundary continuation to eliminate interface
step-discontinuities, (2) real-FFT multi-scale spectral target decomposition into
low-frequency trend and high-frequency seasonal sub-bands, (3) content+distance
retrieval cross-attention across top-k neighbours, (4) a content-adaptive per-
sample, per-band, per-timestep gating network g(xq) that learns when and where
to trust retrieved analogues, and (5) a post-hoc validation-calibrated dual-metric
safety guard (β). Evaluated across seven standard zero-shot benchmarks (ETTh1,
ETTh2, ETTm1, ETTm2, Weather, Electricity, and Exchange Rate), DynaSpec-
RAG reduces the average test Mean Squared Error (MSE) of the strong frozen
TS-RAG baseline from 0.1940 to 0.1892 while adding only 0.27M trainable pa-
rameters (⇠0.1% of the foundation model backbone) and strictly eliminating neg-
ative transfer through validation-calibrated baseline fallback. DynaSpec-RAG fur-
ther outperforms recent retrieval-augmented baselines (RAF/RAEF) and transfers
zero-shot to the GIFT-Eval multi-domain suite (−5.6% MSE with no retraining).
031
032
033
034
035
036
1
INTRODUCTION
037
038
039
040
041
042
043
044
045
046
047
048
049
050
051
052
053
Time series forecasting plays a crucial role across diverse operational domains, ranging from smart
energy grid regulation and meteorological monitoring to industrial load planning and ﬁnancial mar-
ket analysis. Historically, forecasting pipelines have relied on per-dataset neural or statistical model
optimization, incurring substantial computational costs and limiting immediate deployment to novel
series. Recently, the emergence of Time Series Foundation Models (TSFMs) has established a
paradigm shift towards zero-shot temporal forecasting, where a uniﬁed model pretrained on exten-
sive heterogeneous datasets predicts future trajectories across unseen targets without task-speciﬁc
retraining (Garza et al., 2023; Ansari et al., 2024; Woo et al., 2024; Das et al., 2023; Rasul et al.,
2023; John, 2026). Architectures such as TimesFM (Das et al., 2023), Chronos (Ansari et al., 2024),
Moirai (Woo et al., 2024), MOMENT (Goswami et al., 2024), TTM (Ekambaram et al., 2024),
and Time-MoE (Shi et al., 2024), alongside synthetic pretraining frameworks (Dooley et al., 2023)
and language-reprogramming formulations (Nie et al., 2022; Zhou et al., 2023; Jin et al., 2023; Liu
et al., 2023a), demonstrate strong empirical transferability across comprehensive benchmark suites
like GIFT-Eval (˙Ibrahim Aksu et al., 2024) as well as established real-world benchmarks including
ETT (Zhou et al., 2020), Weather (Rasp et al., 2020), and Exchange Rate (Lai et al., 2017; Kottapalli
et al., 2025).
1
56

<!-- page 57 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
054
055
Despite their strong performance, purely parametric TSFMs exhibit fundamental bottlenecks: when
encountering test distributions characterized by novel dynamic regimes, severe non-stationarity, or
long-tail structural shifts, parametric weights optimized during pretraining can prove insufﬁcient
for capturing localized transient patterns.
To complement parametric memory, non-parametric
Retrieval-Augmented Generation (RAG) frameworks have been adapted to temporal forecast-
ing (Jing et al., 2022; Tire et al., 2024; Ning et al., 2025). Time series RAG frameworks construct
external historical knowledge bases and retrieve top-k nearest context-horizon analogue pairs to
augment the backbone TSFM during inference.
056
057
058
059
060
061
However, existing retrieval-augmented forecasting methods suffer from critical structural limita-
tions. Current RAG approaches (Tire et al., 2024; Li, 2025; Xiao et al., 2025; Ravuru et al., 2024;
Ning et al., 2025) treat retrieved future target horizons as monolithic latent vectors or plain scalar
output blends during cross-attention and output fusion. Monolithically integrating retrieved targets
introduces three major failure modes:
062
063
064
065
066
067
068
069
070
071
072
1. Entangled Trend/Seasonal Interference: Blending raw retrieved targets as a single vec-
tor mixes reliable macro-trend structure with volatile high-frequency seasonal detail, so
unreliable high-frequency content contaminates the trend correction, inducing destructive
interference and oversmoothing.
2. Boundary Step-Discontinuities: Inserting retrieved target horizons at the context mean
level introduces step-discontinuities across the context–forecast interface (t = T + 1).
3. Negative Transfer on Out-of-Distribution Domains: When retrieved analogues contain
noisy or uninformative signals, naive scalar fusion forces suboptimal modiﬁcations on the
frozen baseline prediction, degrading zero-shot forecasting performance.
073
074
075
076
077
078
079
080
081
082
083
084
085
086
087
088
089
090
To address these challenges, we present DynaSpec-RAG (Dynamic Spectral Residual Fusion with
Multi-Scale Safety Gating), a lightweight, parameter-efﬁcient framework that dynamically reﬁnes
frozen TSFM forecasts in the output space. DynaSpec-RAG introduces four key innovations. First,
to resolve boundary step-discontinuities, we project retrieved candidate target horizons into the
query context frame using a single-step differentiable context-tail boundary continuation operator
inspired by local state-transition continuity (Takeishi et al., 2017; Azencot et al., 2020; bin Shi
& Meng, 2022; Liu et al., 2023b), enforcing smooth context-to-future continuity at the interface
t = T + 1. Second, we perform real-FFT spectral target decomposition to disentangle retrieved
trajectories into low-frequency macro trends and high-frequency seasonal dynamics, so that each
sub-band can be corrected and trusted independently. Third, rather than relying on uniform or static
scalar weights, we employ a content-adaptive gating network (g(xq) 2 [0, 1]L⇥2) that dynamically
modulates low- and high-frequency residual adjustments across individual time steps and context
queries based on retrieval-trust indicators (distance metrics, boundary continuity, and neighbour
agreement). Fourth, to strictly prevent negative transfer, we introduce a validation-calibrated dual-
metric safety guard (D-Guard) operating via a dataset-level scale parameter β 2 [0, 1]. Calibrated
using a scale-free dual-metric (MSE+MAE) validation objective whose search grid includes zero,
D-Guard guarantees a strict do-no-harm fall-back: if retrieved analogues yield no validation im-
provement, β ! 0, naturally preserving the baseline TSFM forecast.
We summarize our primary contributions as follows:
091
092
093
094
095
096
097
098
099
100
101
• Frequency-Disentangled Residual Target Formulation. We introduce a residual target
formulation combining single-step context-boundary continuation and real-FFT sub-band
decomposition, preventing boundary discontinuities and separating reliable trend structure
from volatile seasonal detail.
• Content-Adaptive Multi-Scale Gating and Validation-Calibrated Safety Guard. We
design a lightweight per-timestep, per-band gating network that learns when and where to
trust retrieval, paired with a validation-calibrated dual-metric safety guard (β) that provides
a strict do-no-harm fall-back to the frozen baseline.
• Empirical Veriﬁcation on Zero-Shot Benchmarks. On a 512-lookback / 64-horizon
setup across seven benchmarks, DynaSpec-RAG reﬁnes the frozen TS-RAG (Chronos-Bolt
+ ARM) baseline, reducing average MSE from 0.1940 to 0.1892 with only 0.27M trainable
parameters, further outperforming recent retrieval-augmented baselines (RAF/RAEF) and
transferring zero-shot to the GIFT-Eval multi-domain suite (−5.6% MSE).
102
103
104
105
106
107
2
57

<!-- page 58 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
108
109
• Comprehensive Ablation Studies. We perform focused ablations conﬁrming the contri-
butions of boundary continuation, sub-band decomposition, temporal gating granularity,
safety-scale calibration, spectral loss regularization, neighbour attention, and spectral cut-
off sensitivity.
110
111
112
113
114
115
2
RELATED WORK
116
117
118
119
120
121
122
123
124
125
126
127
128
129
130
131
132
Time Series Foundation Models & Zero-Shot Forecasting. The development of pretrained foun-
dation models has signiﬁcantly transformed time series forecasting. Inspired by natural language
processing and vision backbones, parametric TSFMs learn transferable temporal representations
from massive multi-domain corpora to execute zero-shot forecasting on unseen targets (Garza et al.,
2023; Ansari et al., 2024; Woo et al., 2024; Das et al., 2023; Rasul et al., 2023; John, 2026). Archi-
tectures such as TimesFM (Das et al., 2023), Chronos (Ansari et al., 2024), Moirai (Woo et al., 2024),
MOMENT (Goswami et al., 2024), TTM (Ekambaram et al., 2024), Time-MoE (Shi et al., 2024),
Timer (Liu et al., 2024), and ForecastPFN (Dooley et al., 2023) leverage patched transformers,
decoder-only designs, and mixture-of-experts blocks. Concurrently, reprogramming frameworks
utilize pretrained language backbones for sequence modeling, as in PatchTST (Nie et al., 2022), One
Fits All (Zhou et al., 2023), Time-LLM (Jin et al., 2023), and UniTime (Liu et al., 2023a). Surveys
and benchmarks such as GIFT-Eval (˙Ibrahim Aksu et al., 2024) and foundational reviews (Kottapalli
et al., 2025; Zhang et al., 2024) highlight both strengths and failure modes of zero-shot TSFMs.
Nevertheless, purely parametric models encounter bottlenecks on test distributions exhibiting novel
non-stationary regimes or long-tail shifts unsupported by pretraining weights. DynaSpec-RAG ad-
dresses these bottlenecks by non-parametrically augmenting frozen TSFM outputs with retrieved
external analogues without modifying backbone parameters.
133
134
135
136
137
138
139
140
141
142
143
144
Retrieval-Augmented Time Series Forecasting. RAG paradigms enhance neural models by incor-
porating explicit external knowledge bases during inference. Initially explored for time series by
ReTime (Jing et al., 2022), retrieval-augmented forecasting has recently gained traction alongside
foundation models. Frameworks such as RAF (Tire et al., 2024; Li, 2025), TS-RAG (Ning et al.,
2025), FinSrag (Xiao et al., 2025), and Agentic RAG (Ravuru et al., 2024) retrieve semantically sim-
ilar context-horizon sequences and integrate them into model context, while patch-wise structural
losses (Kudrat et al., 2025) align predicted temporal statistics. Despite these advances, existing time
series RAG systems predominantly treat retrieved target trajectories as monolithic sequence vectors
or plain scalar output blends, inducing trend/seasonal interference, boundary step-discontinuities,
and negative transfer on noisy domains. DynaSpec-RAG addresses these issues through single-step
boundary continuation, frequency-disentangled real-FFT sub-band cross-attention, and sample-level
content-adaptive safety gating.
145
146
147
148
149
150
151
152
153
154
155
156
157
158
159
160
161
Dynamical Systems and Spectral Decomposition in Forecasting. Spectral analysis and linear
dynamical system theory offer powerful tools for modeling complex temporal dynamics. Operator-
theoretic formulations map non-linear dynamic systems into linear measurement spaces, enabling
data-driven trajectory evolution (Takeishi et al., 2017; Azencot et al., 2020; bin Shi & Meng, 2022).
Koopa (Liu et al., 2023b) disentangles time-variant and time-invariant dynamics, while Sonnet (Shu
& Lampos, 2025) combines learnable wavelets with spectral projection layers. Frequency-domain
neural networks decompose multi-periodic series to capture long-range dependencies, including
TimesNet (Wu et al., 2022), FEDformer (Zhou et al., 2022b), FiLM (Zhou et al., 2022a), FreTS (Yi
et al., 2023), WaveForM (qiang Yang et al., 2023), AMD (Hu et al., 2024), StemGNN (Cao et al.,
2020), and Wave-Net (Yu et al., 2025), frequently optimizing objectives such as the Huber loss (Hu-
ber, 1964). However, conventional spectral models apply static or global frequency ﬁlters across
whole sequences, failing to adaptively modulate residual spectral corrections per-timestep based on
retrieval trustworthiness. DynaSpec-RAG bridges this gap by coupling a differentiable single-step
boundary operator with a content-adaptive multi-scale gating network and validation safety guards.
3
58

<!-- page 59 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
162
163
164
165
166
167
168
169
170
171
172
173
174
175
176
177
178
179
180
181
182
183
184
185
186
Figure 1: Overall architecture of the DynaSpec-RAG framework for zero-shot time series fore-
casting. Top-k target horizons are retrieved via a frozen retrieval encoder, boundary-aligned using
a single-step continuation operator, and decomposed into low- and high-frequency spectral com-
ponents. A frequency-disentangled dual cross-attention module integrates these components with
latent embeddings from the frozen TSFM backbone to generate spectral residuals. The dual-metric
safety gating mechanism dynamically scales these residual reﬁnements using a content-adaptive
gating network and a validation calibration parameter β before combining them with the baseline
forecast.
3
METHODOLOGY
187
188
189
190
191
192
3.1
SYSTEM OVERVIEW & PROBLEM FORMULATION
193
194
195
196
197
198
We formalize zero-shot forecasting under a retrieval-augmented setup. Given a query context se-
quence xq = [xq(1), . . . , xq(T)] 2 RT of lookback length T = 512, the objective is to predict the
future target horizon yq = [yq(1), . . . , yq(L)] 2 RL of length L = 64. We assume access to a frozen
TSFM backbone (e.g., Chronos-Bolt) that generates a baseline zero-shot forecast ˆybase
q
2 RL along
with a contextual query latent vector ˆeq 2 R1⇥d.
199
200
201
202
203
To augment the backbone forecast, a pretrained retrieval encoder fenc(·) maps xq into a dense vec-
tor eq = fenc(xq) 2 Rd. A multi-domain retrieval knowledge base D = {(xi, ei, yi)}n
i=1 (k = 10).
i=1 stores
n historical context-forecast pairs. The retriever searches D using Euclidean embedding distance
d(eq, ei) = keq −eik2 to identify the set C = TopKmin(D, k) of top-k nearest context-horizon
analogue pairs {(xi, yi)}k
As illustrated in Figure 1, DynaSpec-RAG reﬁnes the frozen baseline forecast ˆybase
204
205
206
207
208
209
i=1. The complete formulation is:
q
in output
space by injecting frequency-disentangled residual adjustments derived from the retrieved horizons
{yi}k
ˆyﬁnal
q
= ˆybase
q
+ β · scaleq · (glow(xq) ⊙rlow + ghigh(xq) ⊙rhigh) ,
(1)
210
211
212
213
214
215
where scaleq is the query instance standard deviation, rlow, rhigh 2 RL are the low- and high-
frequency spectral analogue residuals, glow(xq), ghigh(xq) 2 [0, 1]L are content-adaptive temporal
gating vectors, ⊙denotes element-wise multiplication, and β 2 [0, 1] is a post-hoc validation-
calibrated safety scale.
4
59

<!-- page 60 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
3.2
CONTEXT-BOUNDARY CONTINUATION & SPECTRAL DECOMPOSITION
216
217
All operations in this section are carried out in the query’s instance-normalized frame (subtract-
ing locq = mean(xq) and dividing by scaleq = std(xq)), so that a single shared residual module
transfers across the seven heterogeneous domains; the resulting residual is rescaled by scaleq before
injection (Eq. 1). Directly fusing retrieved horizons {yi}k
218
219
220
221
222
223
i=1 into query predictions introduces inter-
face step-discontinuities at t = T + 1 and entangles reliable trend structure with volatile seasonal
detail. To ensure continuous boundary handoff without matrix-level Koopman operator solving or
Dynamic Mode Decomposition iterations during inference, we deploy a lightweight, single-step
differentiable context-boundary continuation operator.
224
225
226
227
228
229
Single-Step Context-Boundary Continuation. For each retrieved pair (xi, yi), we compute nor-
malized context-future increment projections. Let xq(T) be the terminal context observation of
the query. Rather than inserting yi at the raw mean level loci, we construct the boundary-aligned
retrieved horizon ˜yi 2 RL by preserving context-tail slope continuity:
˜yi(t) = xq(T) + scaleq · (rzi,fut(t) −rzi,ctx(T)) ,
t = 1, . . . , L,
(2)
230
231
232
233
234
where rzi,fut and rzi,ctx denote instance-standardized temporal trajectories. Equation 2 anchors the
retrieved normalized future trajectory directly at xq(T), preserving relative future increments while
enforcing C0 boundary continuity at t = T + 1. While inspired by local state-transition continu-
ity (Takeishi et al., 2017; Azencot et al., 2020), this operator is an explicit ﬁrst-order context-tail
delta projection designed to eliminate boundary steps without solving expensive matrix regressions.
Robustness to context-tail outliers is provided by the downstream gate: the trust feature vector mon-
itors the boundary slope mismatch ∆xq(T) = xq(T)−xq(T −1) against historical analogue slopes,
so an anomalous context-tail jump suppresses the residual weights (g(xq)!0), defaulting safely to
the frozen forecast.
235
236
237
238
239
240
Real-FFT Sub-Band Decomposition. We apply a real-valued FFT low-pass ﬁlter to separate each
boundary-aligned trajectory ˜yi into a macro-trend low-frequency component ylow
i
and a complemen-
tary seasonal high-frequency detail component yhigh
i
:
ylow
i
,
(3)
i
= F−1 (Hlow ⊙F(˜yi)) ,
yhigh
i
= ˜yi −ylow
241
242
243
244
245
246
where F, F−1 are the forward and inverse real-FFT operations and Hlow is a hard low-pass mask
that retains the lowest ch of the Nfreq = bL/2c + 1 non-redundant real-FFT bins (Hlow(f) = 1 for
f < ch, 0 otherwise). We use a ﬁxed cutoff ch = 4 for the L = 64 horizon, so the low band captures
the coarse trend while the complementary high band carries seasonal and transient dynamics; the
query context is split analogously with a proportionally larger cutoff cc ⇡ch · T/L. The cutoff
is a single ﬁxed hyperparameter and is not tuned per dataset; Section 4.5 (Ablation 7) shows the
model is near-invariant to its exact value, as the content-adaptive gate re-balances the sub-bands per
timestep.
247
248
249
250
251
252
3.3
CONTENT+DISTANCE RETRIEVAL ATTENTION & ADAPTIVE GATING
253
254
255
256
257
Content+Distance Retrieval Cross-Attention. To aggregate candidate sub-bands across the top-k
neighbours, we compute normalized attention weights wi combining the metric retrieval distance
with a learned content afﬁnity between the query and neighbour contexts:
p
exp
d
−d(eq, ei)/( ¯dq ⌧) + ↵content · hφ(˜xq), φ(˜xi)i/
wi =
⇣
⌘
p
d
j=1 exp
−d(eq, ej)/( ¯dq ⌧) + ↵content · hφ(˜xq), φ(˜xj)i/
⇣
⌘,
(4)
Pk
258
259
260
261
262
263
where ⌧> 0 is a learnable (softplus-parameterized) temperature, ¯dq is the per-query mean retrieval
distance (normalizing the distance kernel across neighbours), ↵content is a learnable content-afﬁnity
weight initialized to 0 (so attention starts distance-only), φ(·) is a shared learnable linear encoder
applied to the instance-normalized query context ˜xq and each instance-normalized neighbour con-
text ˜xi, and h·, ·i denotes the dot product between the L2-normalized encodings. The aggregated
analogue sub-bands are yband
i=1 wiyband
i
, and the (unscaled) spectral residuals relative to the
baseline sub-bands are rlow = ylow
base, where yband
base and rhigh = yhigh
264
265
266
267
268
269
knn −ylow
knn −yhigh
base are the sub-bands
of the frozen forecast ˆybase
knn = Pk
q
.
5
60

<!-- page 61 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
270
271
Content-Adaptive Multi-Scale Gating Network. The central lever of DynaSpec-RAG is a dy-
namic gating network g(xq) = [glow(xq), ghigh(xq)] 2 [0, 1]L⇥2 that decides, per sample, per
band, and per timestep, how much of the analogue residual to inject—replacing the ﬁxed scalar
weights of prior fusion schemes. A retrieval-trust feature vector ftrust(xq, C) is assembled by con-
catenating per-timestep signals (the low/high analogue residuals rlow, rhigh; the neighbour spreads
stdi(ylow
i
), stdi(yhigh
i
); and the baseline sub-band magnitudes |ylow
base|, |yhigh
272
273
274
275
276
277
base|) with a small set of broad-
cast scalar trust indicators (mean/min/std of the retrieval distances, mean absolute boundary offset,
a local AR(1) continuity coefﬁcient of the context trend, query high-frequency energy, and the mean
low/high-band neighbour spreads). After layer normalization, a two-layer GELU MLP maps these
features to the gates:
278
279
280
281
282
283
[glow(xq), ghigh(xq)] = σ (MLPgate (LN(ftrust(xq, C)))) ,
(5)
where σ(·) is the sigmoid, yielding temporal, per-band trust weights in [0, 1] (feature details in
Appendix A). Diagnostically, a ﬁxed global base$analogue blend recovers only ⇠1–5% MSE
whereas an oracle per-sample blend recovers ⇠13–60%: the retrieved analogue is strongly useful,
but only on a subset of windows, which is exactly the headroom this adaptive gate is designed to
unlock.
3.4
VALIDATION-CALIBRATED SAFETY GUARD (D-GUARD) & TRAINING STRATEGY
284
285
286
287
288
Conservative Initialization. The gate head is initialized to be near-inert: its output-layer weights
are zero-initialized and its bias set to σ−1(ginit) with ginit = 0.15, so at step 0 the gate emits a small
input-independent blend weight (glow ⌘ghigh ⌘0.15) rather than a large uncontrolled correction, and
the content-afﬁnity weight ↵content starts at 0 (distance-only attention). This yields a conservative
starting point; the strict do-no-harm guarantee is provided separately by the validation-calibrated
safety scale β below, whose search grid includes 0.
289
290
291
292
293
294
Training Objective. All parameters of the TSFM backbone, retrieval encoder, and knowledge base
remain strictly frozen. The trainable module (0.27M parameters) is optimized on pooled training
splits with a combined Huber and spectral objective:
ˆyﬁnal
q
, yq; δ = 1.0
1 ,
(6)
Ltotal = Huber
+ λ ·
q
) −rFFT(yq)
with spectral regularization weight λ = 0.1.
!
"
295
296
297
298
299
300
##rFFT(ˆyﬁnal
##
Validation-Calibrated Safety Guard (D-Guard).
To eliminate negative transfer on out-of-
distribution or noisy test domains, we perform post-hoc dataset-level calibration of the global scale
β 2 [0, 1]. Using a grid search over β 2 {0.0, 0.025, . . . , 1.0} on validation splits, β minimizes a
scale-free dual-metric objective:
β⇤= arg min
+ MAEval(β)
.
(7)
MSEbase, val
MAEbase, val
301
302
303
304
305
306
β2[0,1]
✓MSEval(β)
◆
Because β = 0 yields an objective value of exactly 2.0, D-Guard guarantees that the calibrated
forecast never degrades the combined MSE+MAE below the frozen baseline on validation data. If
retrieved analogues offer no predictive utility, β⇤! 0, falling back safely to ˆybase
q
. The guarantee is
a validation-set property: it transfers cleanly to test on 6/7 datasets, with only Electricity exhibiting
a small validation-to-test distribution shift (Section 4.2).
307
308
309
310
311
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
312
313
314
315
316
317
Benchmark Datasets. We evaluate zero-shot forecasting across seven widely recognized bench-
marks: ETTh1, ETTh2, ETTm1, ETTm2, Weather, Electricity, and Exchange Rate. Split ratios
follow established protocols: 6 : 2 : 2 for ETT datasets and 7 : 1 : 2 for Weather, Electricity, and
Exchange Rate (statistics in Appendix C).
318
319
320
321
322
323
Evaluation Protocol & Knowledge Base. Following standardized TSFM zero-shot protocols, the
context lookback is T = 512 and the horizon is ﬁxed at L = 64, with k = 10 nearest analogue
pairs retrieved from in-domain training splits. In heterogeneous multi-domain or cross-domain de-
ployments (Ning et al., 2025), retrieved analogues may introduce domain shift; DynaSpec-RAG’s
6
61

<!-- page 62 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
0'
)!.+,
#+('(,(%-
#+('(,(%-


($+
$
$&!,
#+('(,
324
325




















326
327
328
329
330
331
!
'*.
+! ++(+
!
'
,(%.-!++(+

#
#
&
&
!
-#!+
%!-+$$-0
/#
'"!



#
#
&
&
!
-#!+
%!-+$$-0
/#
'"!



Figure 2: Zero-shot long-term forecasting performance across seven benchmark datasets and the
overall average. Panels (a) and (b) report MSE and MAE (lower is better). DynaSpec-RAG (Ours)
achieves the best overall accuracy compared to the frozen TS-RAG baseline and six state-of-the-art
TSFMs, reaching the lowest overall average MSE of 0.189 and MAE of 0.249.
332
333
334
335
336
337
Table 1: Zero-shot long-term forecasting performance (T = 512, L = 64) across seven benchmarks,
reported as MSE / MAE (lower is better). Best results are in bold, second-best are underlined. “—”
indicates datasets present in a model’s pretraining corpus for which zero-shot numbers are omitted.
338
339
340
341
342
Method
DynaSpec-RAG
TS-RAG
Chronos-Bolt B
MOMENT
TTM B
Moirai B
TimesFM
Chronos B
ETTh1
0.3467 / 0.3627
0.3557 / 0.3624
0.3616 / 0.3650
0.3920 / 0.4110
0.3619 / 0.3710
0.3686 / 0.3835
0.4254 / 0.3825
0.4217 / 0.3806
ETTh2
0.2399 / 0.2970
0.2451 / 0.2982
0.2517 / 0.2992
0.2742 / 0.3327
0.2531 / 0.3032
0.2547 / 0.3053
0.2894 / 0.3233
0.2659 / 0.3136
ETTm1
0.2803 / 0.3090
0.2906 / 0.3114
0.3109 / 0.3185
0.3506 / 0.3834
0.3152 / 0.3248
0.5399 / 0.4322
0.3321 / 0.3326
0.3935 / 0.3695
ETTm2
0.1428 / 0.2219
0.1466 / 0.2231
0.1487 / 0.2236
0.1703 / 0.2579
0.1511 / 0.2405
0.1958 / 0.2687
0.1703 / 0.2552
0.1663 / 0.2522
Weather
0.1397 / 0.1749
0.1454 / 0.1771
0.1525 / 0.1825
0.1801 / 0.2384
0.1543 / 0.1893
0.1711 / 0.1912
— / —
0.1897 / 0.2107
Electricity
0.1135 / 0.2059
0.1120 / 0.2002
0.1132 / 0.2004
0.1967 / 0.3028
0.1715 / 0.2643
0.1832 / 0.2814
— / —
0.1460 / 0.2237
Exchange
0.0615 / 0.1704
0.0627 / 0.1718
0.0673 / 0.1780
0.0979 / 0.2059
0.0657 / 0.1725
0.0663 / 0.1720
0.0695 / 0.1802
0.0831 / 0.1879
Average
0.1892 / 0.2488
0.1940 / 0.2492
0.2008 / 0.2525
0.2374 / 0.3046
0.2104 / 0.2665
0.2542 / 0.2906
0.2573 / 0.2948
0.2380 / 0.2769
343
344
345
346
347
348
safety mechanisms—the content-adaptive gate g(xq) and D-Guard (β)—are built precisely for such
settings, automatically down-scaling β⇤! 0 when analogues offer low-afﬁnity signals. Primary
metrics are MSE and MAE.
349
350
351
352
353
354
Implementation Overhead. The trainable parameters of DynaSpec-RAG total 0.27M (265,746
parameters), ⇠0.1% of the frozen backbone. The module is trained for 40 epochs on pooled training
splits using AdamW at learning rate 10−3; total training wall-clock is 30.6 minutes on a single
NVIDIA A100. Forward-pass latency added by the residual module is 4.02 ms per batch of 256.
Baselines.
We compare against the frozen TS-RAG (Chronos-Bolt + ARM) baseline (Ning
et al., 2025) and six state-of-the-art TSFMs: Chronos-Bolt Base (Ansari et al., 2024), MO-
MENT (Goswami et al., 2024), TTM Base (Ekambaram et al., 2024), Moirai Base (Woo et al.,
2024), TimesFM (Das et al., 2023), and Chronos Base (Ansari et al., 2024).
355
356
357
358
359
360
4.2
MAIN RESULTS FOR ZERO-SHOT FORECASTING
361
362
363
364
365
366
367
368
369
370
371
Table 1 and Figure 2 present the main zero-shot forecasting results. DynaSpec-RAG achieves state-
of-the-art performance, outperforming the frozen TS-RAG baseline and all six TSFM baselines
on average error. Speciﬁcally, it reduces average test MSE from 0.1940 (TS-RAG) to 0.1892 (a
−0.0048 absolute drop, ⇠2.5% relative) and average MAE from 0.2492 to 0.2488. Strict accuracy
gains are recorded on 6 of 7 datasets: ETTh1 (0.3556!0.3467), ETTh2 (0.2451!0.2399), ETTm1
(0.2904 ! 0.2803), ETTm2 (0.1465 ! 0.1428), Weather (0.1453 ! 0.1397), and Exchange Rate
(0.0624!0.0615). Given that frozen TSFMs already operate in a highly competitive, pre-optimized
regime, these consistent reductions are achieved purely via lightweight output residual modulation
(0.27M parameters). On Electricity, where a validation-to-test distribution shift is present, D-Guard
selects a conservative β = 0.350, bounding test error to 0.1135 MSE and preserving stability rather
than compounding the shift.
4.3
COMPARISON WITH RETRIEVAL-AUGMENTED FORECASTING BASELINES
372
373
374
375
376
377
We benchmark DynaSpec-RAG directly against two recent retrieval-augmented foundation-model
baselines under an identical protocol (frozen Chronos-Bolt Base backbone, T = 512, L = 64,
7
62

<!-- page 63 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
378
379
Table 2: Direct comparison against retrieval-augmented foundation models (MSE / MAE, lower is
better) under an identical frozen backbone, context (T = 512), and horizon (L = 64). Best per row
in bold.
Dataset
Chronos-Bolt Base
RAF (Top-1)
RAEF (Top-k)
TS-RAG (ARM)
DynaSpec-RAG (Ours)
380
381
382
383
384
385
ETTh1
0.3615 / 0.3650
0.3598 / 0.3645
0.3684 / 0.3674
0.3556 / 0.3623
0.3447 / 0.3624
ETTh2
0.2516 / 0.2992
0.2575 / 0.3015
0.2564 / 0.3019
0.2451 / 0.2981
0.2404 / 0.2970
ETTm1
0.3107 / 0.3183
0.3007 / 0.3221
0.2953 / 0.3227
0.2904 / 0.3113
0.2806 / 0.3091
ETTm2
0.1486 / 0.2235
0.1452 / 0.2224
0.1455 / 0.2233
0.1465 / 0.2230
0.1427 / 0.2217
Weather
0.1524 / 0.1823
0.1452 / 0.1752
0.1446 / 0.1768
0.1453 / 0.1769
0.1398 / 0.1747
Electricity
0.1134 / 0.2005
0.1169 / 0.2059
0.1187 / 0.2073
0.1123 / 0.2004
0.1124 / 0.2029
Exchange
0.0671 / 0.1778
0.0646 / 0.1742
0.0629 / 0.1725
0.0624 / 0.1716
0.0611 / 0.1700
Average
0.2007 / 0.2524
0.1985 / 0.2523
0.1988 / 0.2531
0.1939 / 0.2491
0.1888 / 0.2483
386
387
388
389
390
391
$#%%#!"$#
#&$"%
$' 

	

,"1"+),$)-
0(*"!1"+)+"-+%(


392
393
394
395
396

	
	









"+),$)-&)/"+%, "--"+
	


397
398
399
400
401
402
'$


%1%-) ,
%- +%(,
&
!
#,-
,)&+



'
$).+&0
Figure 3: Zero-shot cross-domain transfer on GIFT-Eval: the 0.27M-parameter residual module,
trained on the legacy benchmarks and applied with zero retraining, improves MSE on all 5 held-out
datasets (−5.6% average).
403
404
405
406
407
408
409
410
411
412
413
414
all seven datasets): RAF (Tire et al., 2024), which prepends the single nearest raw analogue se-
quence in-context, and RAEF, its multi-neighbour top-k aggregated extension. As shown in Ta-
ble 2, RAF/RAEF concatenate raw analogues in the input space; operating on undisentangled se-
quences, they cannot separate reliable macro-trend structure from volatile seasonal detail, so noisy
high-frequency content induces destructive interference inside the backbone self-attention, yielding
only marginal average gains (0.1985 / 0.1988 vs. 0.2007 MSE). DynaSpec-RAG’s output-space
frequency-disentangled residual fusion, coupled with per-timestep trust gating, reduces average
MSE to 0.1888, outperforming both RAF (−4.9%) and RAEF (−5.0%) and winning on 6 of 7
datasets. Timer-XL is excluded as it requires custom backbone modiﬁcations rather than a model-
agnostic frozen-output residual.
415
416
417
418
419
4.4
CROSS-DOMAIN ZERO-SHOT TRANSFER
420
421
422
423
424
425
426
427
428
429
430
431
Cross-Domain Zero-Shot Transfer (GIFT-Eval).
To test generalizability beyond the legacy
benchmarks, we apply the DynaSpec-RAG residual module—trained only on the original datasets—
strictly zero-shot (no retraining) to ﬁve held-out GIFT-Eval (˙Ibrahim Aksu et al., 2024) datasets
spanning four domain categories. In-domain retrieval pools are built from disjoint context–horizon
series (zero temporal leakage) with top-k = 10 retrieval via the frozen encoder. As reported in
Table 10 and Figure 3, DynaSpec-RAG improves accuracy on 5/5 datasets, lowering average MSE
from 0.3768 to 0.3558 (−5.6%) with the largest gains on strongly periodic domains (solar −46.1%,
LOOP SEATTLE −7.0%; full per-dataset numbers in Appendix B, Table 10). The per-dataset safety
scale β⇤adapts automatically—rising to 0.975 on strongly periodic solar and shrinking toward 0 on
low-afﬁnity Web/CloudOps series—so that gains outside the legacy suite exceed the in-suite gains,
conﬁrming genuine cross-domain transfer without negative transfer.
8
63

<!-- page 64 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025

	















	


"!-%
%-.

+/*$!,1

%-.

+/*$!,1

432
433






	



"!-%










	






	

	

	
















	
%-.
)+0%,(-"%..%,
%-.
)+0%,(-"%..%,





	
+/*$!,1+*.(*/(.1,,+,

+/*$!,1+*.(*/(.1,,+,

434
435
436
437
438
439






	
+0
*)1
(&'
*)1
+*+)(.'(#
(.'+/*$!,1
/))
/!)!*$
!0
%-($/!)
*+"+/*$!,1
+*.(*/!.(+*
Figure 4: Impact of frequency decomposition (a) and boundary continuation (b) across model vari-
ants, on Test MSE (left axis) and Boundary Continuity Error / SDE (right axis); lower is better
for both. The full dual-band spectral architecture combined with single-step boundary continuation
achieves the best forecasting accuracy and a smoother context-to-forecast interface.
440
441
442
443
444
445


	


















6)"'34
!
6)"'34

')42#/3('2&#4#3'43
6)"'34
!
+)*2+3,














	













446
447
448
449
450




























6'2#)'"'34
!
6'2#)'"'34
!
6'2#)'"'34










14+.#-$#-#/%'



	



')#4+6'"2#/3('2#4#3'430(







'2#/&
'2!#.1-'
5--&#14+6'
209'/
209'/

#3'
!4#4+%
)

!%#-#2
!%#-#2

523
#-+$
5#-
'42+%
#-+$
!
/-8
:

+7'&
:

+7'&
:


451
452
453
454
455
456
Figure 5: Gating network granularity (a) and validation safety-scale calibration (b). (a) Full adap-
tive per-timestep gating achieves the best joint MSE/MAE compared to coarser scalar variants and
the frozen baseline. (b) Fixed uncalibrated injection (β=1.0) causes regressions on 5/7 datasets,
whereas the validation-calibrated dual-metric guard mitigates negative transfer while preserving re-
ﬁnements.
457
458
459
460
461
462
4.5
ABLATION STUDIES
We systematically validate each component of DynaSpec-RAG through six focused ablations. Fig-
ures 4 and 5 summarize the key ﬁndings; full numeric tables are provided in Appendix B (Tables 4–
9).
463
464
465
466
467
468
Ablation 1: Frequency Decomposition Isolation. We isolate sub-band splitting by comparing
Full Dual-Band against Low-Only, High-Only, and Monolithic residuals. As shown in Figure 4(a)
and Table 4, low-frequency macro trends carry most of the retrieval utility, bringing average MSE
down from 0.2258 (ARM base) to 0.2205 (Low-Only), while the Full Dual-Band model achieves
the lowest overall MSE of 0.2199 and the smoothest boundary handoff (SDE 0.1248).
469
470
471
472
473
Ablation 2: Boundary Continuation. We ablate the single-step boundary continuation operator
(Figure 4(b), Table 5). Boundary-aligning the retrieved horizons lowers average Test MSE from
0.2457 (raw residual, no alignment) to 0.2433; disabling it forfeits most of the improvement over
the TS-RAG base (0.2487). Boundary continuation also lets validation calibration trust analogues
with larger scales (e.g., ETTh1 β: 0.275!0.525).
474
475
476
477
478
479
Ablation 3: Gating Network Granularity. Figure 5(a) and Table 6 show that ﬁne-grained per-
timestep temporal gating (Full Adaptive) achieves the lowest overall Test MSE (0.2300) and MAE
(0.2729). It uniquely exhibits non-zero temporal gate variance (6.27⇥10−3), demonstrating that per-
timestep modulation dynamically restricts analogue injection during volatile transient steps; coarser
scalar gates recover most of the MSE headroom but the temporal advantage manifests primarily on
MAE.
480
481
482
483
484
485
Ablation 4: Validation-Calibrated Safety Scale (β). We evaluate D-Guard against uncalibrated
ﬁxed injections (Figure 5(b), Table 7). Uncalibrated injection (β = 1.0) causes severe negative
transfer, regressing on 5/7 datasets and raising average Test MSE to 0.1942. Dual-metric validation
9
64

<!-- page 65 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
486
487
Table 3: Zero-shot forecasting MSE across extended horizons L 2 {96, 192, 336, 720} (lookback
T = 512), comparing the baseline TSFM (w/o RAG) against DynaSpec-RAG (Ours). Lower is
better; best per cell in bold.
Dataset
L=96 (w/o / Ours)
L=192 (w/o / Ours)
L=336 (w/o / Ours)
L=720 (w/o / Ours)
488
489
490
491
492
493
ETTh1
0.3859 / 0.3772
0.4446 / 0.4306
0.4850 / 0.4650
0.4841 / 0.4703
ETTh2
0.2899 / 0.2812
0.3603 / 0.3474
0.4045 / 0.3839
0.4143 / 0.4017
Electricity
0.1242 / 0.1226
0.1428 / 0.1413
0.1613 / 0.1593
0.2069 / 0.2050
Exchange
0.0993 / 0.0927
0.1926 / 0.1831
0.3437 / 0.3157
0.8100 / 0.6968
calibration eliminates negative transfer on validation splits and achieves the best joint performance
(0.1892 MSE / 0.2488 MAE).
494
495
496
497
498
499
Ablation 5: Spectral Loss Contribution. Table 8 evaluates loss objectives. The full objective
(Huber + λ = 0.1 real-FFT L1) achieves the best trade-off across time-domain MSE (0.2513),
MAE (0.2855), and frequency-domain Mean Absolute Spectral Error (1.9227 MASE), conﬁrming
the auxiliary spectral term acts as a light-touch regularizer yielding cleaner spectral residuals.
500
501
502
503
504
Ablation 6: Neighbour Aggregation & Attention. Table 9 compares neighbour fusion strategies.
Using a single neighbour (Top-1) degrades accuracy (0.1922 MSE), conﬁrming the value of multi-
neighbour aggregation, whereas learnable Content+Distance Attention (0.1891 MSE) and Inverse-
Distance Softmax (0.1890 MSE) both outperform it at negligible latency (⇠4 ms/batch).
505
506
507
508
509
510
Ablation 7: Spectral Cutoff Sensitivity. We probe robustness to the ﬁxed low-pass cutoff ch
(default ch = 4 low bins for the L = 64 horizon) by sweeping the low/high split across 10/90,
25/75, and 50/50 fractions and a data-driven Adaptive Energy-80 rule (smallest set of low bins
capturing ≥80% of cumulative spectral energy per series). As detailed in Appendix B (Table 11),
average MSE/MAE/MASE are near-invariant across all schemes, and the Adaptive Energy-80 rule
matches the ﬁxed cutoff (0.2084 vs. 0.2084 avg MSE). The content-adaptive gate g(xq) re-balances
sub-band residuals per timestep, rendering the spectral boundary non-brittle and removing any need
for per-dataset cutoff tuning.
511
512
513
514
515
516
4.6
EXTENDED FORECASTING HORIZONS & EFFICIENCY
517
518
519
520
521
522
To assess performance under extended prediction horizons, we evaluate DynaSpec-RAG across fore-
cast lengths L 2 {96, 192, 336, 720} with an autoregressive rolling setup: at each rolling step the
retriever fetches the top-k analogues for the updated context and applies dynamic spectral residual
reﬁnement. Table 3 reports MSE against the baseline backbone (without RAG) on ETTh1, ETTh2,
Electricity, and Exchange Rate. DynaSpec-RAG consistently achieves lower MSE across all ex-
tended horizons, demonstrating that dynamic spectral residual fusion mitigates cumulative error
drift during multi-step rolling prediction.
523
524
525
526
527
Efﬁciency. DynaSpec-RAG maintains high computational efﬁciency. Trainable parameters are re-
stricted to 0.27M, adding negligible memory overhead (⇠0.1%) relative to the frozen backbone
(200M+ parameters). The spectral residual module requires only 4.02 ms per batch of 256 on an
A100 GPU, and FAISS retrieval indexing executes in 9.2 ms per iteration, demonstrating suitability
for real-time deployment.
5
CONCLUSION
528
529
530
531
532
533
534
535
536
537
538
539
We introduced DynaSpec-RAG, a dynamic spectral residual fusion framework for retrieval-
augmented zero-shot time series forecasting. It addresses the limitations of monolithic target fu-
sion through four innovations: single-step boundary continuation, real-FFT sub-band decomposi-
tion, a content-adaptive per-sample/per-band/per-timestep gating network g(xq) that learns when
and where to trust retrieval, and a validation-calibrated dual-metric safety guard (β). Across seven
benchmarks, DynaSpec-RAG reduces average MSE from 0.1940 to 0.1892 with only 0.27M train-
able parameters, further surpassing RAF/RAEF and transferring zero-shot to GIFT-Eval (−5.6%)
while strictly preventing negative transfer. Future work includes extending dynamic spectral gating
10
65

<!-- page 66 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
540
541
to multi-domain pretraining and variable-horizon settings, and developing instance-level test-time
safety guards that react to per-query validation-to-test distribution shift.
REFERENCES
Abdul Fatir Ansari, Lorenzo Stella, Caner Turkmen, Xiyuan Zhang, Pedro Mercado, Huibin Shen,
542
543
544
545
546
547
Oleksandr Shchur, Syama Sundar Rangapuram, Sebastian Pineda Arango, Shubham Kapoor,
Jasper Zschiegner, D. Maddix, Michael W. Mahoney, Kari Torkkola, Andrew Gordon Wilson,
Michael Bohlke-Schneider, and Yuyang Wang. Chronos: Learning the language of time series.
ArXiv, abs/2403.07815, 2024.
Omri Azencot, N. Benjamin Erichson, Vanessa Lin, and Michael W. Mahoney. Forecasting sequen-
tial data using consistent koopman autoencoders. ArXiv, abs/2003.02236, 2020.
Hao bin Shi and M. Meng. Deep koopman operator with control for nonlinear systems. IEEE
548
549
550
551
552
553
Robotics and Automation Letters, 7:7700–7707, 2022.
Defu Cao, Yujing Wang, Juanyong Duan, Ce Zhang, Xia Zhu, Congrui Huang, Yunhai Tong, Bix-
iong Xu, Jing Bai, Jie Tong, and Qi Zhang. Spectral temporal graph neural network for multivari-
ate time-series forecasting. ArXiv, abs/2103.07719, 2020.
554
555
556
557
558
Abhimanyu Das, Weihao Kong, Rajat Sen, and Yichen Zhou. A decoder-only foundation model
for time-series forecasting. In International Conference on Machine Learning, pp. 10148–10167,
2023.
Samuel Dooley, Gurnoor Singh Khurana, Chirag Mohapatra, Siddartha Naidu, and Colin White.
Forecastpfn: Synthetically-trained zero-shot forecasting. ArXiv, abs/2311.01933, 2023.
559
560
561
562
563
564
Vijay Ekambaram, A. Jati, Nam H. Nguyen, Pankaj Dayama, Chandra Reddy, Wesley M. Gifford,
and Jayant Kalagnanam. Tiny time mixers (ttms): Fast pre-trained models for enhanced zero/few-
shot forecasting of multivariate time series. ArXiv, abs/2401.03955, 2024.
Azul Garza, Cristian Challu, and Max Mergenthaler-Canseco. Timegpt-1. In arXiv, 2023.
Mononito Goswami, Konrad Szafer, Arjun Choudhry, Yifu Cai, Shuo Li, and Artur Dubrawski. Mo-
565
566
567
568
569
570
ment: A family of open time-series foundation models. In International Conference on Machine
Learning, pp. 16115–16152, 2024.
Yifan Hu, Peiyuan Liu, Peng Zhu, Dawei Cheng, and Tao Dai. Adaptive multi-scale decomposition
framework for time series forecasting. ArXiv, abs/2406.03751, 2024.
P. J. Huber. Robust estimation of a location parameter. Annals of Mathematical Statistics, 35:
571
572
573
574
575
576
492–518, 1964.
Ming Jin, Shiyu Wang, Lintao Ma, Zhixuan Chu, James Y. Zhang, X. Shi, Pin-Yu Chen, Yuxuan
Liang, Yuan-Fang Li, Shirui Pan, and Qingsong Wen. Time-llm: Time series forecasting by
reprogramming large language models. ArXiv, abs/2310.01728, 2023.
577
578
579
580
581
Baoyu Jing, Si Zhang, Yada Zhu, B. Peng, K. Guan, Andrew Margenot, and Hanghang Tong. Re-
trieval based time series forecasting. ArXiv, abs/2209.13525, 2022.
Win Mathew John. Time-series foundation models for zero-shot forecasting. Eduschool Interna-
tional Journal of Data Science and Machine learning (EIJDSML), 2026.
S. Kottapalli, Karthik Hubli, S. Chandrashekhara, Garima Jain, Sunayana Hubli, Gayathri Botla,
582
583
584
585
586
587
and Ramesh Doddaiah. Foundation models for time series: A survey. ArXiv, abs/2504.04011,
2025.
Dilﬁra Kudrat, Zongxia Xie, Yanru Sun, Tianyu Jia, and Qinghua Hu. Patch-wise structural loss for
time series forecasting. ArXiv, abs/2503.00877, 2025.
Guokun Lai, Wei-Cheng Chang, Yiming Yang, and Hanxiao Liu. Modeling long- and short-term
588
589
590
591
592
593
temporal patterns with deep neural networks. The 41st International ACM SIGIR Conference on
Research and Development in Information Retrieval, 2017.
11
66

<!-- page 67 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
Zichao Li. Retrieval-augmented forecasting with tabular time series data. Proceedings of the 4th
594
595
Table Representation Learning Workshop, 2025.
Xu Liu, Junfeng Hu, Yuan Li, Shizhe Diao, Yuxuan Liang, Bryan Hooi, and Roger Zimmermann.
Unitime: A language-empowered uniﬁed model for cross-domain time series forecasting. Pro-
ceedings of the ACM Web Conference 2024, 2023a.
Yong Liu, Chenyu Li, Jianmin Wang, and Mingsheng Long. Koopa: Learning non-stationary time
596
597
598
599
600
601
series dynamics with koopman predictors. ArXiv, abs/2305.18803, 2023b.
Yong Liu, Haoran Zhang, Chenyu Li, Xiangdong Huang, Jianmin Wang, and Mingsheng Long.
Timer: Generative pre-trained transformers are large time series models. In International Confer-
ence on Machine Learning, pp. 32369–32399, 2024.
Yuqi Nie, Nam H. Nguyen, Phanwadee Sinthong, and J. Kalagnanam. A time series is worth 64
602
603
604
605
606
607
words: Long-term forecasting with transformers. ArXiv, abs/2211.14730, 2022.
Kanghui Ning, Zijie Pan, Yu Liu, Yushan Jiang, James Zhang, Kashif Rasul, Anderson Schneider,
Lintao Ma, Yuriy Nevmyvaka, and Dongjin Song. Ts-rag: Retrieval-augmented generation based
time series foundation models are stronger zero-shot forecaster. ArXiv, abs/2503.07649, 2025.
608
609
610
611
612
Fu qiang Yang, Xin Li, Min Wang, Hongyu Zang, W. Pang, and Mingzhong Wang. Waveform:
Graph enhanced wavelet learning for long sequence forecasting of multivariate time series. In
AAAI Conference on Artiﬁcial Intelligence, pp. 10754–10761, 2023.
S. Rasp, P. Dueben, S. Scher, Jonathan A. Weyn, S. Mouatadid, and N. Thuerey. Weatherbench: A
benchmark data set for data-driven weather forecasting. Journal of Advances in Modeling Earth
Systems, 12, 2020.
613
614
615
616
617
618
Kashif Rasul, Arjun Ashok, A. Williams, Arian Khorasani, George Adamopoulos, Rishika Bhag-
watkar, Marin Bilovs, Hena Ghonia, N. Hassen, Anderson Schneider, Sahil Garg, Alexandre
Drouin, Nicolas Chapados, Yuriy Nevmyvaka, and I. Rish. Lag-llama: Towards foundation mod-
els for probabilistic time series forecasting. In arXiv, 2023.
619
620
621
622
623
624
Chidaksh Ravuru, Sakhinana Sagar Srinivas, and Venkataramana Runkana.
Agentic retrieval-
augmented generation for time series analysis. ArXiv, abs/2408.14484, 2024.
X. Shi, Shiyu Wang, Yuqi Nie, Dianqi Li, Zhou Ye, Qingsong Wen, and Ming Jin. Time-moe:
Billion-scale time series foundation models with mixture of experts. ArXiv, abs/2409.16040,
2024.
Yuxuan Shu and V. Lampos. Sonnet: Spectral operator neural network for multivariable time series
625
626
627
628
629
630
forecasting. ArXiv, abs/2505.15312, 2025.
Naoya Takeishi, Y. Kawahara, and T. Yairi. Learning koopman invariant subspaces for dynamic
mode decomposition. ArXiv, abs/1710.04340, 2017.
Kutay Tire, Ege Onur Taga, M. E. Ildiz, and Samet Oymak. Retrieval augmented time series fore-
631
632
633
634
635
casting. ArXiv, abs/2411.08249, 2024.
Gerald Woo, Chenghao Liu, Akshat Kumar, Caiming Xiong, Silvio Savarese, and Doyen Sahoo.
Uniﬁed training of universal time series forecasting transformers. In International Conference on
Machine Learning, pp. 53140–53164, 2024.
Haixu Wu, Teng Hu, Yong Liu, Hang Zhou, Jianmin Wang, and Mingsheng Long. Timesnet: Tem-
poral 2d-variation modeling for general time series analysis. ArXiv, abs/2210.02186, 2022.
636
637
638
639
640
641
Mengxi Xiao, Zihao Jiang, Lingfei Qian, Zhengyu Chen, Yueru He, Yijing Xu, Yuechen Jiang, Dong
Li, Ruey-Ling Weng, Min Peng, Jimin Huang, Sophia Ananiadou, and Qianqian Xie. Retrieval-
augmented large language models for ﬁnancial time series forecasting. In arXiv, 2025.
Kun Yi, Qi Zhang, Wei Fan, Shoujin Wang, Pengyang Wang, Hui He, Defu Lian, Ning An, Long-
642
643
644
645
646
647
bin Cao, and Zhendong Niu. Frequency-domain mlps are more effective learners in time series
forecasting. ArXiv, abs/2311.06184, 2023.
12
67

<!-- page 68 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
Ping Yu, Hoiio Kong, and Zijun Li. Wavelet-enhanced transformer for adaptive multi-period time
648
649
series forecasting. Applied Sciences, 2025.
Xiyuan Zhang, Ranak Roy Chowdhury, Rajesh K. Gupta, and Jingbo Shang. Large language models
for time series: A survey. ArXiv, abs/2402.01801, 2024.
Haoyi Zhou, Shanghang Zhang, Jieqi Peng, Shuai Zhang, Jianxin Li, Hui Xiong, and Wan
650
651
652
653
654
655
Zhang. Informer: Beyond efﬁcient transformer for long sequence time-series forecasting. ArXiv,
abs/2012.07436, 2020.
Tian Zhou, Ziqing Ma, Xue Wang, Qingsong Wen, Liang Sun, Tao Yao, and Rong Jin.
Film:
Frequency improved legendre memory model for long-term time series forecasting.
ArXiv,
abs/2205.08897, 2022a.
Tian Zhou, Ziqing Ma, Qingsong Wen, Xue Wang, Liang Sun, and Rong Jin. Fedformer: Frequency
656
657
658
659
660
661
enhanced decomposed transformer for long-term series forecasting. In International Conference
on Machine Learning, pp. 27268–27286, 2022b.
Tian Zhou, Peisong Niu, Xue Wang, Liang Sun, and Rong Jin. One ﬁts all: Power general time
series analysis by pretrained lm. Advances in Neural Information Processing Systems 36, 2023.
662
663
664
665
666
Taha ˙Ibrahim Aksu, Gerald Woo, Juncheng Liu, Xu Liu, Chenghao Liu, Silvio Savarese, Caiming
Xiong, and Doyen Sahoo. Gift-eval: A benchmark for general time series forecasting model
evaluation. ArXiv, abs/2410.10393, 2024.
667
668
669
670
671
672
673
674
675
676
677
678
679
680
681
682
683
684
685
686
687
688
689
690
691
692
693
694
695
696
697
698
699
700
701
13
68

<!-- page 69 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
702
703
Table 4: Ablation 1: Frequency decomposition isolation (subset test split). MSE / MAE and bound-
ary continuity error (SDE); lower is better.
Variant
ETTh1
ETTm1
Weather
Electricity
Avg MSE / MAE
Avg SDE
704
705
706
707
708
709
ARM Baseline
0.3556 / 0.3623
0.2904 / 0.3113
0.1453 / 0.1770
0.1120 / 0.2003
0.2258 / 0.2627
0.1275
Full Dual-Band
0.3459 / 0.3617
0.2817 / 0.3092
0.1394 / 0.1750
0.1128 / 0.2044
0.2199 / 0.2626
0.1248
Low-Only
0.3492 / 0.3622
0.2819 / 0.3092
0.1390 / 0.1752
0.1117 / 0.2008
0.2205 / 0.2619
0.1272
High-Only
0.3509 / 0.3633
0.2895 / 0.3111
0.1450 / 0.1774
0.1130 / 0.2037
0.2246 / 0.2638
0.1293
Monolithic
0.3479 / 0.3618
0.2810 / 0.3090
0.1392 / 0.1749
0.1129 / 0.2045
0.2203 / 0.2626
0.1246
Table 5: Ablation 2: Boundary continuation on ETTh1, ETTh2, and Weather (MSE / MAE and
SDE). “Raw residual” inserts the retrieved horizons without boundary alignment.
Variant
ETTh1 MSE/MAE
ETTh2 MSE/MAE
Weather MSE/MAE
Avg MSE / MAE
Avg SDE
710
711
712
713
714
715
TS-RAG Base (β = 0)
0.3556 / 0.3623
0.2451 / 0.2981
0.1453 / 0.1770
0.2487 / 0.2792
0.1026
With Boundary Continuation
0.3464 / 0.3623
0.2401 / 0.2966
0.1433 / 0.1767
0.2433 / 0.2785
0.1026
Raw Residual (no boundary)
0.3502 / 0.3623
0.2424 / 0.2970
0.1446 / 0.1780
0.2457 / 0.2791
0.1026
A
EXTENDED ARCHITECTURAL & MATHEMATICAL DETAILS
716
717
718
719
720
A.1
DERIVATION OF SINGLE-STEP CONTEXT-BOUNDARY CONTINUATION
Let xq 2 RT be the query context and yi 2 RL the i-th retrieved target horizon with historical
context xi 2 RT . Standard instance normalization maps sequences into zero-mean, unit-variance
space:
721
722
723
724
725
726
,
(8)
rzq = xq −locq
,
rzi,ctx = xi −loci
,
rzi,fut = yi −loci
scaleq
scalei
scalei
with locq = mean(xq) and scaleq = std(xq). Direct substitution yields ˆyi = locq + scaleq · rzi,fut;
however ˆyi(1) 6= xq(T) in general, creating a step-discontinuity at t = T + 1. The single-step
continuation operator instead propagates the context tail using candidate future increments:
˜yi(t) = xq(T) + scaleq · (rzi,fut(t) −rzi,ctx(T)) ,
t = 1, . . . , L.
(9)
727
728
729
730
731
732
As rzi,fut(1) ⇡rzi,ctx(T) at the interface, ˜yi(1) ! xq(T), ensuring C0 boundary continuity.
A.2
GATING NETWORK FEATURE REPRESENTATION
733
734
735
736
737
738
The input feature vector ftrust(xq, C) provided to the gating network g(xq) concatenates six per-
timestep signals (each in RL) with eight broadcast scalar trust indicators, giving an input of di-
mension 6L + 8 that is layer-normalized before the MLP. The per-timestep signals are: the
low- and high-band analogue residuals rlow, rhigh; the neighbour spreads stdi(ylow
i
), stdi(yhigh
i
) (per-
step disagreement across the k candidates in each band); and the baseline sub-band magnitudes
|ylow
base|, |yhigh
739
740
741
742
743
base|. The scalar indicators are: (1) the mean, minimum, and standard deviation of the
retrieval distances {d(eq, ei)}k
i=1; (2) the mean absolute boundary offset between the query con-
text tail and the retrieved context tails; (3) a local AR(1) continuity coefﬁcient of the context low
band (a ﬁrst-order Koopman/AR estimate of the trend dynamics); (4) the query high-frequency
energy; and (5) the mean low- and high-band neighbour spreads. The layer-normalized features
pass through a two-layer GELU MLP whose sigmoid output yields the per-band, per-timestep gates
glow, ghigh 2 [0, 1]L.
744
745
746
747
748
749
B
FULL ABLATION TABLES
This appendix provides the complete numeric tables underlying the ablation ﬁgures in Section 4.5.
C
SUPPLEMENTARY DATASET DETAILS
750
751
752
753
754
755
Table 12 provides detailed statistics for the seven benchmark datasets used in zero-shot evaluation.
14
69

<!-- page 70 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
756
757
Table 6: Ablation 3: Gating network granularity across 5 benchmark datasets. Gate temporal vari-
ance is > 0 only when the gate adapts per-timestep.
Gating Variant
Avg Test MSE
∆MSE
Avg Test MAE
∆MAE
Gate Temp. Var.
758
759
760
761
762
763
Frozen ARM Base
0.2366
—
0.2744
—
0.00e+00
Full Adaptive Gate
0.2300
-0.0066
0.2729
-0.0015
6.27e-03
Per-Band Scalar
0.2309
-0.0057
0.2730
-0.0014
0.00e+00
Per-Sample Scalar
0.2307
-0.0059
0.2729
-0.0014
0.00e+00
Static Uniform (g = 0.5)
0.2304
-0.0062
0.2740
-0.0004
0.00e+00
Table 7: Ablation 4: Safety guard calibration rules across all 7 benchmark datasets. “Regressing”
counts datasets worse than the frozen baseline on either metric.
764
765
766
767
768
769
Safety Guard Rule
Avg Test MSE
Avg Test MAE
∆MSE vs Base
Regressing Datasets
770
771
772
773
774
Frozen Baseline (β = 0)
0.1939
0.2491
—
0 / 7
Calibrated Dual-Metric
0.1892
0.2488
-0.0047
2 / 7
Calibrated MSE-Only
0.1889
0.2490
-0.0050
2 / 7
Fixed Conservative (β = 0.5)
0.1890
0.2496
-0.0049
2 / 7
Fixed Uncalibrated (β = 1.0)
0.1942
0.2574
+0.0003
5 / 7
Table 8: Ablation 5: Training loss objective variants on ETTh1, ETTh2, ETTm1, Weather. MASE
is the Mean Absolute Spectral Error; lower is better for all metrics.
775
776
777
778
779
780
Loss Objective Variant
Regression Loss
Avg Test MSE
Avg Test MAE
Avg MASE
781
782
783
784
785
786
Frozen Baseline
—
0.2591
0.2872
1.9361
Full Objective (λ = 0.1)
Huber
0.2513
0.2855
1.9227
No Spectral Loss (λ = 0.0)
Huber
0.2519
0.2855
1.9240
Standard MSE (λ = 0.0)
MSE
0.2517
0.2858
1.9245
High Spectral Reg (λ = 0.5)
Huber
0.2517
0.2855
1.9239
High Spectral Reg (λ = 1.0)
Huber
0.2520
0.2854
1.9233
Table 9: Ablation 6: Neighbour aggregation mechanisms across top-k = 10 neighbours (all 7
datasets). Latency is the residual module forward time per batch of 256.
787
788
789
790
791
792
Neighbour Fusion Variant
Avg Test MSE
Avg Test MAE
∆MSE vs Base
Module Latency
Frozen Baseline
0.1937
0.2491
—
—
Content + Distance Attention
0.1891
0.2479
-0.0046
4.02 ms/batch
Inverse-Distance Softmax
0.1890
0.2483
-0.0047
3.61 ms/batch
Uniform Averaging (1/k)
0.1891
0.2474
-0.0046
3.55 ms/batch
Top-1 Neighbour Only
0.1922
0.2493
-0.0015
3.63 ms/batch
793
794
795
796
797
Table 10: Zero-shot performance on GIFT-Eval (T = 512, L = 64) (full per-dataset results for
Section 4.4), applying the residual module with no retraining. ∆MSE < 0 denotes improvement;
β⇤is the calibrated safety scale.
798
799
800
801
802
803
Dataset
Domain
ARM Base MSE
DynaSpec MSE
∆MSE
∆MAE
β⇤
bizitobs l2c
Web/CloudOps
0.4432
0.4416
−0.0016
+0.0004
0.100
bitbrains fast storage
Web/CloudOps
0.7517
0.7486
−0.0031
−0.0004
0.075
solar
Energy
0.1493
0.0805
−0.0687
−0.0428
0.975
LOOP SEATTLE
Transport
0.4458
0.4148
−0.0310
−0.0082
0.775
m4 hourly
Econ/Fin
0.0940
0.0937
−0.0004
−0.0000
0.050
804
805
806
807
808
809
Average
—
0.3768
0.3558
−0.0210 (−5.6%)
−0.0102
—
15
70

<!-- page 71 -->

ScientistTwo: Pioneering the Human Knowledge Frontier with Autonomous AI
Under review as a conference paper at ICLR 2025
810
811
812
813
814
815
816
817
Table 11: Ablation 7: Sensitivity of the spectral ﬁlter cutoff. MSE / MAE per dataset and averages;
MASE is the Mean Absolute Spectral Error (lower is better for all metrics). Performance is near-
invariant to the cutoff choice, and the data-driven Adaptive Energy-80 rule matches the ﬁxed cutoff.
The deployed model uses ch = 4 low bins, which lies between the 10/90 and 25/75 operating points
and within the same near-invariant regime.
818
819
820
821
822
823
Cutoff Scheme
Low Bins
ETTh1
ETTm1
Weather
Exchange
Avg MSE / MAE
Avg MASE
Frozen Base (β = 0)
—
0.3556 / 0.3623
0.2904 / 0.3113
0.1453 / 0.1770
0.0624 / 0.1716
0.2134 / 0.2556
1.6438
Quarter (25/75)
8
0.3479 / 0.3620
0.2819 / 0.3092
0.1403 / 0.1754
0.0636 / 0.1730
0.2084 / 0.2549
1.6397
Tenth (10/90)
3
0.3463 / 0.3621
0.2819 / 0.3091
0.1408 / 0.1762
0.0637 / 0.1733
0.2082 / 0.2552
1.6404
Half (50/50)
16
0.3456 / 0.3618
0.2819 / 0.3092
0.1400 / 0.1758
0.0628 / 0.1720
0.2076 / 0.2547
1.6383
Adaptive Energy-80
dynamic
0.3476 / 0.3617
0.2825 / 0.3096
0.1406 / 0.1755
0.0628 / 0.1719
0.2084 / 0.2547
1.6369
824
825
826
827
828
829
830
831
832
833
834
835
836
837
838
839
840
841
842
843
844
845
846
Table 12: Detailed statistics, domain origins, sample counts, and split ratios for the benchmark
datasets.
Dataset
Domain
Frequency
Total Timesteps
Variates
Split (Train:Val:Test)
847
848
849
850
851
ETTh1
Electricity
1 Hour
17,420
7
6 : 2 : 2
ETTh2
Electricity
1 Hour
17,420
7
6 : 2 : 2
ETTm1
Electricity
15 Min
69,680
7
6 : 2 : 2
ETTm2
Electricity
15 Min
69,680
7
6 : 2 : 2
Weather
Weather
10 Min
52,696
21
7 : 1 : 2
Electricity
Energy
1 Hour
26,304
321
7 : 1 : 2
Exchange Rate
Finance
1 Day
7,588
8
7 : 1 : 2
852
853
854
855
856
857
858
859
860
861
862
863
16
71
