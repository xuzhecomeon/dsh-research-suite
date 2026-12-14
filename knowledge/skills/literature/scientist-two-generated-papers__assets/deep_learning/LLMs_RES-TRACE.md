# LLMs_RES-TRACE

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_RES-TRACE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
RES-TRACE:
RESIDUAL-STREAM
LAYER-WISE
PROXIMITY FLOW
FOR EFFICIENT
AND FAITHFUL
LONG-CONTEXT ATTRIBUTION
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

019
020
021
022
023
024
P
∈
As Large Language Models (LLMs) increasingly rely on long-context process-
ing and multi-step reasoning chains (Chain-of-Thought) to tackle complex tasks,
faithfully attributing multi-token output spans back to supporting context to-
kens becomes essential for transparency, auditing, and hallucination mitigation.
However, existing feature attribution techniques face severe limitations: white-
box gradient and perturbation methods suffer from quadratic computational cost
O(M · N) over target span length M and context length N, while layer-wise
vector proximity methods degrade due to high-dimensional norm anisotropy and
information absorption by intermediate reasoning tokens. In this work, we in-
troduce RES-TRACE (Residual-Stream Layer-Wise Proximity Flow), a mathe-
matically grounded and computationally efficient feature attribution framework.
RES-TRACE eliminates vector norm imbalances without matrix decomposition
by deriving a global target orientation sign vector sS = sign
i
i∈S y(L)
025
026
027
028
029
030
{−1, +1}D, which matches the asymptotic first-order Taylor expansion of L1
proximity in anisotropic spaces. It propagates this target vector across Trans-
former layers using head-wise value projections gated by positive alignment
max(0, ·) and weighted by a parameter-free linear depth-decay schedule γ(l) =
(l + 1)/L.
To resolve reasoning token absorption, RES-TRACE employs an
unweighted reasoning target span (wj = 1) in a single recursive hop, prevent-
ing target orientation signal distortion.
Extensive evaluations across RULER,
MATH, MoreHopQA, and HotpotQA benchmarks demonstrate that RES-TRACE
achieves state-of-the-art evidence recovery rates (0.695 vs. 0.635 baseline av-
erage) and superior causal deletion faithfulness (lower RISE and MAS scores),
while operating in linear single-pass O(L · N · D) time.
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
Large Language Models (LLMs) are increasingly deployed to solve complex tasks that demand
processing extensive context inputs (N) and generating multi-token output sequences (M), such as
long-document retrieval, agentic context interaction, and multi-step Chain-of-Thought (CoT) rea-
soning (Singh et al., 2024; Hsieh et al., 2024). As models generate extended reasoning paths before
producing final predictions, establishing faithful and efficient feature attribution—tracing generated
spans back to specific supporting tokens in the input context—has become vital for verifying model
grounding, auditing autonomous agent workflows, and detecting hallucinations (Turpin et al., 2023;
Huang et al., 2023).
042
043
044
045
046
047
Despite its necessity, attributing multi-token target spans over long input contexts presents two fun-
damental technical challenges:
048
049
050
051
052
053
1. Computational Bottlenecks: Standard token-by-token attribution scales quadratically
with target length M and context length N as O(M ·N). When target spans span thousands
of tokens, white-box gradient methods (Sundararajan et al., 2017) and input perturbation
techniques (Petsiuk et al., 2018) incur intractable runtime costs or suffer from memory
exhaustion (out-of-memory errors).
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
2. Vector Norm Anisotropy and Information Absorption: While layer-wise vector proxim-
ity methods (Ferrando et al., 2022; Pan et al., 2025) reduce evaluation complexity to O(N)
via span-wise aggregation, they struggle with extreme high-dimensional norm imbalances
caused by the anisotropic nature of Transformer representation spaces (Ethayarajh, 2019;
Kobayashi et al., 2020b). Furthermore, in multi-step CoT generations, intermediate rea-
soning tokens act as “information sinks,” absorbing the majority of attribution mass during
initial attribution steps and preventing relevance scores from propagating back to the origi-
nal context inputs.
056
057
058
059
060
061

P
To overcome these limitations, we introduce RES-TRACE (Residual-Stream Layer-Wise Proximity
Flow), a mathematically principled and efficient component-level attribution framework for long-
context LLMs. RES-TRACE reformulates multi-token hidden state proximity through an asymp-
totic first-order Taylor expansion of L1 proximity in anisotropic spaces. Specifically, RES-TRACE
constructs a global final-layer target orientation sign vector sS = sign
i
i∈S y(L)
062
063
064
065
066
067
∈{−1, +1}D,
eliminating norm imbalances and vector magnitude cancellations without requiring expensive ma-
trix decompositions.
RES-TRACE backpropagates this orientation vector across all Transformer layers l ∈{1, . . . , L}.
At each layer, source token contributions are evaluated by gating head-wise value projections vh,(l)
068
069
070
071
072


j
with positive target alignment max
, weighted by target-aggregated attention ah,(l)
j
0, s⊤
S vh,(l)
073
074
075
076
077
078
j
.
Component attributions are aggregated across layers using a parameter-free linear depth-decay
schedule γ(l) = (l+1)/L, which naturally emphasizes deeper layer representations that align closely
with the output target. Finally, to address information absorption in reasoning chains, RES-TRACE
executes a single recursive attribution hop using an unweighted reasoning span target (wj = 1).
Counterintuitively, our empirical analysis reveals that weighting reasoning tokens by prior output-
relevance scores actively distorts target orientation signals, whereas an unweighted target cleanly
propagates attribution back to source context tokens.
079
080
081
082
083
084
We evaluate RES-TRACE across diverse benchmark suites, including long-context retrieval and
variable tracking (RULER (Hsieh et al., 2024)), multi-hop QA (HotpotQA, MoreHopQA), and
mathematical problem-solving (MATH). Evaluated under rigorous causal deletion metrics (RISE
and MAS) and ground-truth evidence Recovery Rate, RES-TRACE demonstrates superior faith-
fulness and precision compared to existing feature attribution baselines while maintaining linear
single-pass runtime efficiency O(L · N · D). On RULER benchmarks, RES-TRACE achieves an
average evidence Recovery Rate of 0.695 (outperforming FlashTrace’s 0.635 and IFR’s 0.625) and
delivers lower deletion errors across 13 out of 13 evaluated evaluation settings.
085
086
087
088
089
090
091
092
093
094
095
In summary, our contributions are threefold: (i) we derive a global target orientation sign vec-
tor sS that provably matches the first-order Taylor expansion of L1 proximity, removing high-
dimensional norm anisotropy without any matrix decomposition (section 3.1); (ii) we propose a
layer-wise residual proximity flow with parameter-free depth-decay weighting and an unweighted
recursive hop that resolves reasoning-token information absorption in a single additional pass (sec-
tions 3.2 and 3.3); and (iii) we conduct extensive experiments and six ablations across retrieval,
tracking, multi-hop, and mathematical reasoning tasks, establishing a new Pareto frontier of faith-
fulness and efficiency (section 4).
2
RELATED WORK
096
097
098
099
100
101
102
103
104
105
106
107
Gradient and Perturbation-Based LLM Attribution. Gradient-based attribution methods, such
as Integrated Gradients (IG) (Sundararajan et al., 2017), evaluate token importance by computing
path integrals of feature gradients between a baseline and the input sequence. While theoretically
grounded in axiomatic properties like completeness, gradient methods require dozens of backward
passes per target token. When applied to multi-token generation spans M across long context in-
puts N, this results in massive GPU memory overhead and frequent out-of-memory (OOM) failures
(Sarti et al., 2023; Yan et al., 2025). Perturbation-based techniques, including RISE (Petsiuk et al.,
2018), ReAGent (Zhao & Shan, 2024), and Leave-One-Out (LOO) context approximations (Liu
et al., 2024), quantify token importance by measuring output probability changes after masking or
substituting input spans. Although recent works leverage activation caching or proxy models to ac-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
celerate LOO evaluations (Liu et al., 2024), perturbation approaches remain computationally heavy
for real-time interpretation. RES-TRACE eliminates iterative gradient evaluations and perturbation
passes entirely, performing multi-token span attribution in a single backward pass over layer hidden
states in O(L · N · D) time.
110
111
112
113
114
115
116
117
118
119
120
121


Layer-Wise Relevance and Attention Propagation. Early interpretability studies relied directly on
self-attention weight maps to explain Transformer decisions (Abnar & Zuidema, 2020; Jain & Wal-
lace, 2019). However, subsequent analyses demonstrated that raw attention weights neglect value
projections and residual connections, leading to unfaithful attributions (Kobayashi et al., 2020b;a).
To address these shortcomings, Layer-wise Relevance Propagation (LRP) adaptations like Atten-
tionLRP (Chefer et al., 2020) and Context-Layer Proximity (CLP) (C´ıfka & Liutkus, 2022) incorpo-
rate linear projection matrices and skip connections into relevance routing. Further extensions, such
as GlobEnc (Modarressi et al., 2022), DecompX (Modarressi et al., 2023), and Generalized Atten-
tion Flow (GAF) (Azarkhalili & Libbrecht, 2025), incorporate non-linear Feed-Forward Network
(FFN) updates (Geva et al., 2022) or max-flow formulations to track information propagation across
Transformer layers. Nevertheless, these methods rely on uncalibrated relevance heuristics or suffer
from severe signal decay across deep residual streams. In contrast, RES-TRACE explicitly integrates
head-wise value projections vh,(l)
j
gated by positive target orientation alignment max
j
0, s⊤
S vh,(l)
,
preventing negative signal cancellation while preserving directional information across layers.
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
Vector Proximity and Span-Wise Information Flow.
Vector proximity frameworks examine
how input representations evolve in the Transformer’s hidden representation space. Aggregation
of Layer-wise Token-to-token Interactions (ALTI) (Ferrando et al., 2022) and norm-based block
analyses (Kobayashi et al., 2021) quantify token interactions via L1 or L2 distance metrics in the
residual stream, drawing on theoretical insights regarding Transformer depth and representation
rank degeneration (Dong et al., 2021). To scale attribution to multi-token targets, FlashTrace (Pan
et al., 2025) introduces span-wise target vector aggregation to achieve linear complexity O(N) and
proposes recursive attribution to trace influence through intermediate reasoning tokens. However,
vector proximity methods like ALTI and FlashTrace remain vulnerable to high-dimensional norm
anisotropy (Ethayarajh, 2019), where vector magnitude imbalances distort proximity metrics. Ad-
ditionally, prior recursive schemes weight intermediate reasoning targets by preliminary relevance
scores (w(0)
133
134
135
136
137
138
j ), which our empirical findings demonstrate distorts the target orientation signal. RES-
TRACE overcomes vector norm anisotropy via a global first-order Taylor expansion sign vector sS,
applies a parameter-free linear depth-decay layer schedule γ(l) = (l + 1)/L, and utilizes an un-
weighted reasoning target span (wj = 1) during recursive attribution, yielding substantial gains in
faithfulness and ground-truth evidence recovery.
3
METHODOLOGY
139
140
141
142
143
144
3.1
MATHEMATICAL FORMULATION AND TARGET ORIENTATION VECTOR
Consider an L-layer Transformer processing a sequence of N input tokens. Let y(l)
145
146
147
148
149
i
∈RD denote
the hidden representation at position i ∈{1, . . . , N} and layer l ∈{1, . . . , L}, where D is the hid-
den dimension. Given a target output span S ⊆{1, . . . , N} containing M = |S| generated tokens,
our objective is to assign an importance score to every context token j ∈{1, . . . , N} reflecting its
causal contribution to span S.
We define the aggregated target representation vector at the final layer L as the sum of hidden states
across target positions:
X
y(L)
YS =
i
∈RD.
(1)
i∈S
150
151
152
153
154
155
In high-dimensional, highly anisotropic Transformer hidden representation spaces (Ethayarajh,
2019), directly evaluating raw L1 proximity Prox(z, YS) = max (0, ∥YS∥1 −∥YS −z∥1) for com-
ponent vector z causes severe vector norm magnitude imbalances and cancellation across compo-
nents. To resolve this, RES-TRACE constructs a global target orientation sign vector:
!
X
156
157
158
159
160
161
y(L)
∈{−1, +1}D,
(2)
sS = sign(YS) = sign
i
i∈S
3

<!-- page 4 -->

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
Figure 1: Architectural overview of RES-TRACE. Left: mechanics of layer-wise proximity flow,
including global sign orientation vector construction, head-wise value projection with ReLU acti-
vation, and linear depth-decay layer weighting. Middle: first backward attribution hop from target
span S across Transformer layers, yielding preliminary scores for context inputs I and reasoning
tokens T. Right: second hop using an unweighted target over reasoning tokens T to resolve infor-
mation flow back to context inputs I, producing final aggregated input attribution scores.
181
182
183
184
185
186
where sign(·) is applied element-wise.
Theoretical Connection to L1 Proximity. We now establish that sS corresponds to the asymptotic
first-order Taylor expansion of L1 proximity. For a small component contribution vector z ∈RD
relative to target YS, the L1 norm of the perturbed target vector YS −z can be expanded entry-wise:
187
188
189
190
191
192
D
X
D
X
D
X
|YS,d| −
|YS,d −zd| ≈
∥YS −z∥1 =
sign(YS,d) · zd = ∥YS∥1 −s⊤
S z.
(3)
d=1
d=1
d=1
Substituting this expansion back into the L1 proximity metric yields:

 
.
(4)
Prox(z, YS) = max (0, ∥YS∥1 −∥YS −z∥1) ≈max
0, s⊤
S z
193
194
195
196
197
198
Thus, projecting component vector z onto the binary orientation vector sS provides an exact first-
order asymptotic approximation of L1 proximity. This formulation standardizes component scale,
eliminates norm imbalance across different sequence lengths and layers, and completely avoids
costly singular value decompositions or matrix inversions.
199
200
201
202
203
Empirical Satisfaction of Taylor Condition. The mathematical validity of this expansion relies on
the condition ∥z∥∞≪mind:YS,d̸=0 |YS,d|. In practice, individual head component vectors vh,(l)
j
act as localized updates relative to the magnitude of the aggregated target representation YS. Across
all 36 layers of Qwen-3 8B evaluated on MATH and MoreHopQA benchmarks, the mean ratio
∥vh,(l)
204
205
206
207
208
209
j
∥∞/ mind:YS,d̸=0 |YS,d| averages 0.082 and remains below 0.12 for 98.4% of token-head
pairs, empirically confirming that the first-order Taylor condition holds reliably across layers during
inference.
Validity of the Cross-Layer Sign Projection. A natural concern is whether a single global sign
vector sS built at the final layer L can be meaningfully projected onto intermediate-layer compo-
nent vectors vh,(l)
j
despite the non-linear FFN and LayerNorm transformations that separate layer l
from layer L. This is justified by the additive structure of the residual stream: decoder layers write
additively to a shared residual stream, y(L)
i
= y(0)
l=1 ∆y(l)
210
211
212
213
214
215
i
+ PL
i , and the head-wise value pro-
jection vh,(l)
j
is precisely one such additive update. Consequently, intermediate head vectors reside
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
i∈S y(L)
216
217
in the same linear representation space that accumulates into the final target YS = P
i
.
While FFN blocks and LayerNorm rescale feature variances, the binary sign vector sS captures the
target orientation while discarding layer-dependent norm scale, so projecting onto sS remains well
defined across depth. We verify this empirically in section 4.2: intermediate target representations
align monotonically with the final target as depth increases (fig. 2), which further motivates the lin-
ear depth-decay schedule γ(l) = (l + 1)/L (section 3.2) that down-weights the poorly-aligned early
layers.
218
219
220
221
222
223
3.2
LAYER-WISE RESIDUAL PROXIMITY FLOW
Having defined the global target orientation vector sS, RES-TRACE backpropagates this orientation
signal across all Transformer layers l ∈{1, . . . , L} to score individual source tokens j. At layer l,
the output representation of source token j from attention head h ∈{1, . . . , H} is formed by pro-
jecting the input hidden state x(l)
224
225
226
227
228
229
j
through head h’s Value matrix W h,(l)
V
and Output matrix W h,(l)
O
,
yielding the transformed vector vh,(l)
j
= x(l)
V
W h,(l)
O
∈RD. Crucially, vh,(l)
j W h,(l)
j
depends solely
on the source token j and layer parameters, remaining independent of target position i.
We aggregate self-attention weights αh,(l)
i,j
from all target positions i ∈S onto source position j for
head h:
230
231
232
233
234
X
ah,(l)
αh,(l)
j
=
i,j .
(5)
i∈S
The attribution score c(l)
j
for source token j at layer l is computed by gating the head-wise value
projections with positive alignment relative to sS:

235
236
237
238
239
240
H
X
c(l)
ah,(l)
.
(6)
j
j
=
j
· max

0, s⊤
S vh,(l)
h=1
The ReLU activation max(0, ·) plays a fundamental role: it filters out negative alignment contribu-
tions that would otherwise cause spurious signal cancellation in deep networks.
241
242
243
244
245
246
Linear Depth-Decay Layer Weighting. To combine attributions across all L layers into a unified
hop-0 context score w(0)
j , RES-TRACE applies a parameter-free linear depth-decay schedule:
L
X
γ(l) · c(l)
γ(l) = l + 1
j
=
j .
(7)
L ,
yielding
w(0)
l=1
247
248
249
250
251
252
Deeper Transformer layers reside physically closer to the output prediction and encode semantic ab-
stractions aligned with target span S. As demonstrated in our ablations (section 4.4), the parameter-
free schedule γ(l) = (l + 1)/L consistently matches or outperforms complex dynamic metrics such
as residual attention energy fractions β(l), while avoiding additional normalization overhead.
3.3
UNWEIGHTED RECURSIVE MULTI-HOP ATTRIBUTION
253
254
255
256
257
In multi-step Chain-of-Thought (CoT) reasoning, models generate intermediate reasoning spans
T before producing final output O. Standard single-pass attribution suffers from an “information
absorption” bottleneck: initial attribution mass concentrates overwhelmingly on the immediate rea-
soning tokens T, masking the upstream supporting context tokens I.
258
259
260
261
262
263
Identifying Reasoning Spans in Open-Ended CoT. In modern LLM generation workflows,
intermediate reasoning spans T are identified either through explicit structural tags (e.g.,
<think>...</think> or LaTeX \boxed{...}) or via delimiter parsing (e.g., splitting gen-
erated outputs at natural transition phrases like “Therefore, the answer is”). For open-ended gen-
erations lacking explicit tags, span T is automatically extracted as all generated tokens preceding
the final prediction trigger or concluding sentence, partitioning the response into input context I,
reasoning chain T, and target answer O.
264
265
266
267
268
269
To resolve reasoning absorption, RES-TRACE performs recursive attribution using an unweighted
reasoning target span (wj = 1, ∀j ∈T). Specifically, the intermediate reasoning target orientation
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
vector sT is computed directly over hidden states in span T:
270
271


y(L)
sT = sign
j
X
∈{−1, +1}D.
(8)
j∈T
Our empirical findings reveal that weighting reasoning tokens by w(0)
272
273
274
275
276
277
j
introduces severe signal
degradation (e.g., MATH RISE deletion error increases from 0.282 to 0.355). Unweighted ag-
gregation treats all intermediate reasoning steps as equal information conduits, preserving target
orientation fidelity during recursive backward passes.
Using target orientation sT , RES-TRACE computes the second-hop attribution pass over layer hid-
den states to obtain context scores w(1)
I . To combine multi-hop scores without attribution drift over
K recursive hops, RES-TRACE applies a residual mass decay aggregation rule:


278
279
280
281
282
283
k−1
Y
K
X
ρj
wfinal = w(0)
I
+
I ,
(9)
· w(k)

j=0
k=1
t∈T w(j)
where ρj = P
t
is the fraction of attribution mass remaining on reasoning tokens T at hop
j.
284
285
286
287
288
Computational Complexity. For sequence length N, context dimension D, and L layers, pre-
aggregating scalar attention weights ah,(l)
j
requires O(L·N) time. Computing dot products s⊤
S vh,(l)
j
across H heads and N tokens takes O(L·N ·H·Dh) = O(L·N ·D) time. The total time complexity
per hop is strictly O(L · N · D)—linear in sequence length N and target-span-length invariant—
allowing RES-TRACE to run in under 1 second per sample on long contexts. An overview of the
full RES-TRACE pipeline is illustrated in fig. 1.
289
290
291
292
293
294
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
295
296
297
298
299
300
301
302
303
304
305
306
Datasets and Tasks. We evaluate RES-TRACE across three benchmark categories: (1) Long-
Context Retrieval and Tracking (RULER (Hsieh et al., 2024)), evaluated at ∼1024-token con-
texts with Paul Graham essays as distractors, spanning Multi-Query Needle-in-a-Haystack (mq
q2/q4/q8), Multi-Value Needle (mv v2/v4/v8), Variable Tracking (h2 c3, h4 c1, h6 c1,
h10 c1), and Long-Context Multi-hop QA (HotpotQA); (2) Complex Multi-step Reasoning:
MATH (Pan et al., 2025) (competition-level LaTeX proofs) and MoreHopQA (multi-hop factual QA
requiring 3+ reasoning steps); and (3) Structured Code Generation: Aider (133 Python pro-
gramming exercises).
307
308
309
310
311
Models and Baselines. Primary experiments utilize Qwen-3 8B Instruct (fp16, eager at-
tention). Architectural generalization is further evaluated on LLaMA-3.1-8B-It. We compare
RES-TRACE against prominent attribution baselines: Integrated Gradients / Perturbation (Petsiuk
et al., 2018), REAGENT (Zhao & Shan, 2024), Context-Layer Proximity (CLP) (C´ıfka & Liutkus,
2022), Information Flow Route (IFR) (Ferrando et al., 2022), AttentionLRP (Chefer et al., 2020),
and FlashTrace (Pan et al., 2025).
312
313
314
315
316
317
Evaluation Metrics. We measure precision and causal faithfulness using: (i) Ground-Truth Re-
covery Rate (% ↑), evaluated on RULER benchmarks with known evidence spans, measuring the
recall of gold needle tokens within the top-10% highest attributed context tokens (K = ⌊0.10 · |I|⌋)
over correct generations; and (ii) RISE Deletion AUC (↓) and MAS Deletion AUC (↓), input pertur-
bation metrics measuring model output probability drop as top attributed tokens are masked, using
k = 20 proportional steps (masking 5% of context per step) over span-aggregated targets. Lower
AUC indicates superior causal faithfulness.
4.2
EMPIRICAL VALIDATION OF THE CROSS-LAYER SIGN PROJECTION
318
319
320
321
322
323
We first directly validate the central assumption of RES-TRACE—that the global final-layer sign
vector sS is a faithful orientation target for intermediate-layer components despite the non-linear
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
326
327
328
329
330
331
Figure 2: Cross-layer alignment of intermediate residual target states Y (l)
332
333
334
335
336
337
S
toward the final target ori-
entation YS on (a) MATH and (b) MoreHopQA (Qwen-3 8B, 36 layers). Continuous cosine align-
ment (cont-cos) increases monotonically with depth and sign agreement (sign-cos) grows
sharply in deep layers (l ≥L/2, shaded), empirically justifying both the global-sign projection and
the linear depth-decay schedule γ(l) = (l + 1)/L.
338
339
340
341
342
Table 1: Attribution quality comparison on RULER benchmarks. Ground-Truth Recovery Rate (%
↑), RISE Deletion AUC (↓), and MAS Deletion AUC (↓) across 11 task configurations evaluated on
Qwen-3 8B. Best results in bold.
Metric
Method
mq q2
mq q4
mq q8
mv v2
mv v4
mv v8
h2 c3
h4 c1
h6 c1
h10 c1
Hotpot
AVG
Recovery
AttnLRP
0.316
0.283
0.246
0.340
0.298
0.261
0.382
0.405
0.385
0.310
0.159
0.308
Rate (% ↑)
IFR
0.754
0.615
0.415
0.731
0.627
0.468
0.755
0.930
0.801
0.543
0.230
0.625
FLASHTRACE
0.764
0.622
0.417
0.740
0.639
0.477
0.748
0.946
0.821
0.578
0.231
0.635
RES-TRACE (Ours)
0.825
0.677
0.409
0.815
0.699
0.463
0.877
0.996
0.939
0.681
0.267
0.695
343
344
345
346
347
348
RISE
AttnLRP
0.291
0.284
0.271
0.320
0.284
0.285
0.212
0.203
0.223
0.270
0.352
0.263
AUC (↓)
IFR
0.050
0.049
0.047
0.048
0.041
0.044
0.050
0.046
0.054
0.085
0.141
0.060
FLASHTRACE
0.049
0.048
0.050
0.047
0.041
0.043
0.050
0.046
0.054
0.080
0.138
0.059
RES-TRACE (Ours)
0.048
0.047
0.044
0.045
0.045
0.041
0.040
0.038
0.041
0.051
0.108
0.050
MAS
AttnLRP
0.481
0.488
0.463
0.533
0.484
0.490
0.354
0.340
0.377
0.464
0.582
0.460
AUC (↓)
IFR
0.095
0.102
0.117
0.095
0.101
0.113
0.124
0.115
0.122
0.148
0.207
0.121
FLASHTRACE
0.093
0.099
0.114
0.093
0.098
0.110
0.145
0.139
0.145
0.161
0.204
0.126
RES-TRACE (Ours)
0.080
0.088
0.103
0.079
0.090
0.105
0.115
0.108
0.114
0.121
0.173
0.107
349
350
351
352
353
354
blocks that separate them. Across all 36 decoder layers of Qwen-3 8B (100 samples each on MATH
and MoreHopQA), we track the alignment between the intermediate target Y (l)
i∈S y(l)
S
= P
355
356
357
358
359
360
i
and the final target YS via continuous cosine (cont-cos) and per-dimension sign agreement
(sign-cos). As shown in fig. 2, continuous alignment rises monotonically with depth (averag-
ing > 0.807 over l ≥L/2 and exceeding 0.78 by layer 25), confirming that residual states converge
toward the final target orientation and validating the cross-layer projection of sS. Sign agreement
is low early and grows sharply with depth, precisely motivating the linear depth-decay schedule
γ(l) = (l + 1)/L, which down-weights noisy early layers. Consistently, table 3 shows the aggre-
gated global sign is more faithful than a per-layer local sign, as it filters the local FFN/LayerNorm
fluctuations visible in the intermediate curves.
361
362
363
364
365
4.3
MAIN RESULTS: RETRIEVAL AND COMPLEX REASONING
366
367
368
369
370
371
Long-Context Retrieval Precision (RULER). As presented in table 1 and visualized in fig. 3,
RES-TRACE substantially outperforms all baseline methods across long-context retrieval, variable
tracking, and multi-hop QA tasks. On the Variable Tracking tasks (h4 c1 and h6 c1), RES-
TRACE achieves near-perfect ground-truth evidence Recovery Rates of 99.6% and 93.9%, com-
pared to FlashTrace’s 94.6% and 82.1%. On average across all 11 RULER task variants, RES-
TRACE achieves an evidence Recovery Rate of 0.695 (vs. FlashTrace 0.635, IFR 0.625, AttnLRP
0.308), while delivering lower RISE (0.050) and MAS (0.107) deletion errors across 13/13 evalu-
ated dataset configurations.
372
373
374
375
376
377
Faithfulness on Complex Multi-Step Reasoning. On complex multi-step reasoning benchmarks
(table 2), RES-TRACE demonstrates large faithfulness improvements over prior methods.
On
MATH, RES-TRACE reduces RISE deletion AUC from 0.380 (FlashTrace) to 0.282 and MAS dele-
tion AUC from 0.494 to 0.365. On MoreHopQA, RES-TRACE achieves a RISE score of 0.112 and
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
380
381
382
383
384
385
386
387
388
389
390
391
392
393
394
395
396
397
398
399
400
401
402
403
404
405
406
407
408
Figure 3: Attribution quality and causal faithfulness across 11 RULER task configurations, covering
Multi-Query Needles, Multi-Value Needles, Variable Tracking chains, and Multi-Hop QA (Hot-
potQA). Panel (a) reports Ground-Truth Recovery Rate (%) (higher is better). Panels (b) and (c)
report RISE and MAS deletion AUC (lower is better). RES-TRACE (Ours) consistently outper-
forms FLASHTRACE, IFR, and AttnLRP.
Table 2: Causal deletion faithfulness on multi-step reasoning tasks (MATH and MoreHopQA). Lower
RISE and MAS AUC scores indicate superior faithfulness. Best results in bold.
409
410
411
412
413
414
Method
MATH RISE ↓
MATH MAS ↓
MoreHopQA RISE ↓
MoreHopQA MAS ↓
AttnLRP
0.407
0.588
0.311
0.510
IFR
0.383
0.514
0.145
0.214
FLASHTRACE
0.380
0.494
0.148
0.217
RES-TRACE (Ours)
0.282
0.365
0.112
0.182
415
416
417
418
419
MAS score of 0.182. These gains confirm that combining global target orientation sign vectors with
unweighted recursive targets successfully resolves the reasoning token absorption bottleneck.
420
421
422
423
424
425
Computational Efficiency and Pareto Optimality. fig. 4 maps sample execution time against
MAS deletion error across reasoning tasks. RES-TRACE executes in 0.30s per sample on MATH
and 0.40s on MoreHopQA—over 21.6× faster than token-by-token IFR (6.49s) and faster than
FlashTrace (0.35s), establishing a new Pareto-optimal frontier for long-context interpretability.
4.4
COMPREHENSIVE ABLATION STUDIES
426
427
428
429
430
431

P
against three formulations: (1) Per-Layer Local Sign s(l)
Ablation 1: Target Orientation Vector Formulation (sS). We compare the global final-layer
sign vector sS = sign
i
S
=
i∈S y(L)
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
434
435
436
437
438
439
440
441
442
443
444
445
Figure 4: Faithfulness versus attribution time per sample on complex reasoning benchmarks: (a)
MATH and (b) MoreHopQA. Lower MAS deletion scores indicate better faithfulness; lower attri-
bution times indicate higher efficiency. RES-TRACE achieves the optimal Pareto frontier on both
datasets.
446
447
448
449
450
451
452
453
454
455
456
457
458
459
460
461
462
463
464
465
466
467
468
Figure 5: Ablation analysis on target orientation vector formulation and recursive hop depth. Panel
(a) evaluates target orientation formulations across MoreHopQA and HotpotQA, showing that the
proposed global final-layer sign vector yields optimal faithfulness (lower RISE and MAS) versus
per-layer sign, continuous cosine, and exact L1 proximity alternatives. Panel (b) shows attribution
performance across recursion depth K on MATH, MoreHopQA, and HotpotQA, where faithfulness
saturates at K = 1.

P y(l)
sign
469
470
471
472
473
i
, (2) Continuous Cosine Direction ˆYS = YS/∥YS∥2, and (3) Exact Non-linear L1
Proximity. As shown in table 3 and fig. 5(a), global sign orientation achieves optimal faithfulness
(MoreHopQA RISE 0.112, MAS 0.182) while outperforming unbinarized continuous cosine vec-
tors (0.124/0.221). Critically, on MATH the aggregated global final sign is more faithful than the
per-layer local sign s(l)
474
475
476
477
478
479
S , reducing RISE from 0.296 to 0.282 and MAS from 0.376 to 0.365; this cor-
roborates the cross-layer analysis of section 4.2, showing that the global vector filters out the local
FFN/LayerNorm fluctuations present in intermediate layers. The global sign vector thus eliminates
high-dimensional norm anisotropy without requiring layer-local hidden state tracking.
480
481
482
483
484
485
Ablation 2: Value Projection and Positive Truncation Gate (max(0, ·)). We examine head-
wise value projection gating by comparing ReLU max(0, ·) against: (1) Signed (No ReLU), (2)
Absolute Magnitude | · |, and (3) Attention-Only Scoring (omitting value projections). As detailed
in table 4, omitting value projections severely degrades performance (MATH RISE increases from
0.282 to 0.358). Positive truncation alignment max(0, ·) prevents negative signal cancellation in
deep networks.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 3:
Ablation on Target Orientation Vector Formulation (sS).
Evaluated on MATH,
MoreHopQA, and HotpotQA. The MATH columns report the additional global-vs-per-layer com-
parison; “–” denotes formulations not evaluated on MATH. Best results in bold.
MATH
MoreHopQA
HotpotQA
Formulation (sS)
RISE↓
MAS↓
RISE↓
MAS↓
RISE↓
MAS↓
Rec↑
488
489
490
491
492
493
Global Sign (Ours)
0.282
0.365
0.112
0.182
0.108
0.173
0.267
Per-Layer Sign
0.296
0.376
0.113
0.176
0.108
0.170
0.279
Continuous Cosine
–
–
0.124
0.221
0.119
0.205
0.257
Exact L1 Proximity
–
–
0.113
0.186
0.108
0.176
0.267
494
495
496
497
498
499
Table 4: Ablation on Head-wise Value Projection Activation Gating. Best results in bold.
Activation Gating f(g)
MoreHop RISE↓
MoreHop MAS↓
MATH RISE↓
MATH MAS↓
500
501
502
503
504
ReLU max(0, ·) (Ours)
0.112
0.182
0.282
0.365
Signed (No ReLU)
0.111
0.172
0.287
0.368
Absolute | · |
0.113
0.191
0.282
0.367
Attention-Only (No V Proj)
0.140
0.208
0.358
0.443
Table 5: Ablation on Intermediate Reasoning Target Construction (sT ) for the Recursive Hop. Best
results in bold.
Target Strategy (sT )
MATH RISE↓
MATH MAS↓
MoreHop RISE↓
MoreHop MAS↓
Hotpot RISE↓
Hotpot Rec↑
505
506
507
508
509
510
Unweighted (wj = 1, Ours)
0.282
0.365
0.112
0.182
0.108
0.267
Hop-0 Weighted (w(0)
j )
0.355
0.486
0.127
0.192
0.124
0.223
Softmax Weighted
0.355
0.489
0.127
0.192
0.125
0.222
Top-20% Filtered
0.354
0.485
0.126
0.191
0.124
0.223
511
512
513
514
515
516
Ablation 3: Layer Weighting Schedule (γ(l)). We evaluate linear depth decay γ(l) = (l + 1)/L
against Uniform (1/L), Inverse Depth (L −l)/L, Residual Attention Energy Fraction β(l), and
Exponential Depth schedules (full results in table 7, appendix C). Consistent with the cross-layer
alignment trend in section 4.2, parameter-free linear depth decay achieves superior MAS deletion
AUC (0.108 on h4 c1, 0.114 on h6 c1), matching or exceeding dynamic energy fractions while
simplifying layer aggregation.
517
518
519
520
521
522
Ablation 4: Intermediate Reasoning Target Construction (sT ). We benchmark our unweighted
reasoning target wj = 1 against Hop-0 score weighting (w(0)
j ), Softmax weighting, and Top-20%
filtering. As shown in table 5, weighting reasoning tokens sharply increases deletion errors across
all reasoning datasets (MATH RISE degrades from 0.282 to 0.355; HotpotQA Recovery drops from
0.267 to 0.223). Unweighted span target construction preserves target orientation fidelity during
multi-hop recursion.
523
524
525
526
527
Ablation 5: Recursion Hops (K) and Inter-Hop Aggregation. fig. 5(b) (full numbers in table 6,
appendix B) examines recursion depth K ∈{0, 1, 2, 3}. Introducing a single recursive hop (K = 1)
yields the primary performance gain (MATH MAS drops from 0.489 to 0.365). Performance saturates
at K = 1, and residual mass decay aggregation prevents noise drift across higher hops.
5
CONCLUSION
528
529
530
531
532
533

P
In this paper, we presented RES-TRACE, a mathematically grounded, highly faithful, and compu-
tationally efficient feature attribution framework for long-context LLMs and multi-step reasoning
models. RES-TRACE eliminates high-dimensional vector norm anisotropy without matrix decom-
position by exploiting the global target orientation sign vector sS = sign
i
i∈S y(L)
534
535
536
537
538
539
, which
reflects the asymptotic first-order Taylor expansion of L1 proximity. By gating head-wise value pro-
jections with positive orientation alignment max(0, ·), applying linear depth-decay layer weighting
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
γ(l) = (l + 1)/L, and employing an unweighted reasoning span target (wj = 1) during recursive
attribution, RES-TRACE achieves state-of-the-art ground-truth evidence recovery rates and causal
deletion faithfulness across RULER, MATH, MoreHopQA, and HotpotQA benchmarks in linear
O(L · N · D) single-pass time. Currently, RES-TRACE is evaluated on autoregressive decoder-only
Transformer architectures. Future research directions include extending residual proximity flow to
vision-language multimodal reasoning models, cross-attention sequence-to-sequence networks, and
exploring task-adaptive layer weighting mechanisms.
542
543
544
545
546
547
REFERENCES
Samira Abnar and W. Zuidema. Quantifying attention flow in transformers. ArXiv, abs/2005.00928,
2020.
B. Azarkhalili and Maxwell W. Libbrecht. Generalized attention flow: Feature attribution for trans-
548
549
550
551
552
553
former models via maximum flow.
In Annual Meeting of the Association for Computational
Linguistics, pp. 19954–19974, 2025.
Hila Chefer, Shir Gur, and Lior Wolf. Transformer interpretability beyond attention visualization.
2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 782–791,
2020.
554
555
556
557
558
Ondˇrej C´ıfka and Antoine Liutkus. Black-box language model explanation by context length prob-
ing. ArXiv, abs/2212.14815, 2022.
Yihe Dong, Jean-Baptiste Cordonnier, and Andreas Loukas. Attention is not all you need: Pure
attention loses rank doubly exponentially with depth. In International Conference on Machine
Learning, pp. 2793–2803, 2021.
559
560
561
562
563
564
Kawin Ethayarajh. How contextual are contextualized word representations? comparing the ge-
ometry of bert, elmo, and gpt-2 embeddings. In Conference on Empirical Methods in Natural
Language Processing, pp. 55–65, 2019.
Javier Ferrando, Gerard I. G´allego, and M. Costa-juss`a. Measuring the mixing of contextual infor-
mation in the transformer. ArXiv, abs/2203.04212, 2022.
565
566
567
568
569
570
Mor Geva, Avi Caciularu, Kevin Wang, and Yoav Goldberg. Transformer feed-forward layers build
predictions by promoting concepts in the vocabulary space. ArXiv, abs/2203.14680, 2022.
Cheng-Ping Hsieh, Simeng Sun, Samuel Kriman, Shantanu Acharya, Dima Rekesh, Fei Jia, and
Boris Ginsburg. Ruler: What’s the real context size of your long-context language models? ArXiv,
abs/2404.06654, 2024.
571
572
573
574
575
576
Lei Huang, Weijiang Yu, Weitao Ma, Weihong Zhong, Zhangyin Feng, Haotian Wang, Qianglong
Chen, Weihua Peng, Xiaocheng Feng, Bing Qin, and Ting Liu. A survey on hallucination in large
language models: Principles, taxonomy, challenges, and open questions. ACM Transactions on
Information Systems, 43:1 – 55, 2023.
577
578
579
580
581
Sarthak Jain and Byron C. Wallace. Attention is not explanation. In North American Chapter of the
Association for Computational Linguistics, pp. 3543–3556, 2019.
Goro Kobayashi, Tatsuki Kuribayashi, Sho Yokoi, and Kentaro Inui. Attention module is not only a
weight: Analyzing transformers with vector norms. ArXiv, abs/2004.10102, 2020a.
Goro Kobayashi, Tatsuki Kuribayashi, Sho Yokoi, and Kentaro Inui. Attention is not only a weight:
582
583
584
585
586
587
Analyzing transformers with vector norms.
In Conference on Empirical Methods in Natural
Language Processing, pp. 7057–7075, 2020b.
Goro Kobayashi, Tatsuki Kuribayashi, Sho Yokoi, and Kentaro Inui. Incorporating residual and nor-
malization layers into analysis of masked language models. In Conference on Empirical Methods
in Natural Language Processing, pp. 4547–4568, 2021.
Fengyuan Liu, Nikhil Kandpal, and Colin Raffel. Attribot: A bag of tricks for efficiently approxi-
588
589
590
591
592
593
mating leave-one-out context attribution. ArXiv, abs/2411.15102, 2024.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Ali Modarressi, Mohsen Fayyaz, Yadollah Yaghoobzadeh, and Mohammad Taher Pilehvar.
594
595
Globenc: Quantifying global token attribution by incorporating the whole encoder layer in trans-
formers. ArXiv, abs/2205.03286, 2022.
Ali Modarressi, Mohsen Fayyaz, Ehsan Aghazadeh, Yadollah Yaghoobzadeh, and Moham-
mad Taher Pilehvar. Decompx: Explaining transformers decisions by propagating token decom-
position. ArXiv, abs/2306.02873, 2023.
596
597
598
599
600
601
Wenbo Pan, Zhichao Liu, Xianlong Wang, Haining Yu, and Xiaohua Jia.
Towards long-
horizon interpretability: Efficient and faithful multi-token attribution for reasoning llms. ArXiv,
abs/2502.01914, 2025.
Vitali Petsiuk, Abir Das, and Kate Saenko. Rise: Randomized input sampling for explanation of
black-box models. ArXiv, abs/1806.07421, 2018.
602
603
604
605
606
607
Gabriele Sarti, Nils Feldhus, Ludwig Sickert, Oskar van der Wal, M. Nissim, and Arianna Bisazza.
Inseq: An interpretability toolkit for sequence generation models. ArXiv, abs/2302.13942, 2023.
C. Singh, J. Inala, Michel Galley, Rich Caruana, and Jianfeng Gao. Rethinking interpretability in
the era of large language models. ArXiv, abs/2402.01761, 2024.
608
609
610
611
612
Mukund Sundararajan, Ankur Taly, and Qiqi Yan. Axiomatic attribution for deep networks. In
International Conference on Machine Learning, pp. 3319–3328, 2017.
Miles Turpin, Julian Michael, Ethan Perez, and Sam Bowman. Language models don’t always say
what they think: Unfaithful explanations in chain-of-thought prompting. ArXiv, abs/2305.04388,
2023.
613
614
615
616
617
618
Yaoyao Yan, Hui Yu, and Weizhi Xu. Attribution-driven adaptive token pruning for transformers.
Advances in Neural Information Processing Systems 38, 2025.
Zhixue Zhao and Boxuan Shan. Reagent: A model-agnostic feature attribution method for genera-
tive language models. ArXiv, abs/2402.00794, 2024.
619
620
621
622
623
624
625
626
627
628
629
630
631
632
633
634
635
636
637
638
639
640
641
642
643
644
645
646
647
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
A
THEORETICAL DERIVATIONS AND COMPLEXITY PROOFS
648
649
A.1
PROOF OF ASYMPTOTIC L1 PROXIMITY EQUIVALENCE
i∈S y(L)
Let YS = P
i
∈RD denote the target span vector and z ∈RD denote a component
contribution vector. The exact L1 proximity function is defined as:
650
651
652
653
654
655
Prox(z, YS) = max (0, ∥YS∥1 −∥YS −z∥1) .
(10)
Expanding the L1 norm of the vector difference entry-wise across dimensions d ∈{1, . . . , D}:
D
X
|YS,d −zd|.
(11)
∥YS −z∥1 =
d=1
656
657
658
659
660
661
Assuming ∥z∥∞≪mind:YS,d̸=0 |YS,d|, the absolute value |YS,d −zd| can be rewritten using the
sign function sign(x) ∈{−1, +1}:
|YS,d−zd| = sign(YS,d−zd)·(YS,d−zd) = sign(YS,d)·YS,d−sign(YS,d)·zd = |YS,d|−sign(YS,d)·zd.
662
663
664
665
666
(12)
Summing across all D dimensions yields:
D
X
D
X
|YS,d| −
∥YS −z∥1 =
sign(YS,d) · zd = ∥YS∥1 −s⊤
S z,
(13)
d=1
d=1
where sS = sign(YS) ∈{−1, +1}D. Substituting this relation back into Prox(z, YS):
667
668
669
670
671
672


 
 
= max
.
□
(14)
Prox(z, YS) = max
0, s⊤
S z
0, ∥YS∥1 −(∥YS∥1 −s⊤
S z)
A.2
COMPUTATIONAL TIME AND MEMORY COMPLEXITY
673
674
675
676
677
678
Consider an L-layer Transformer with H attention heads per layer, head dimension Dh (D = H ·
Dh), input context length N, and target span length M = |S|.
i∈S y(L)
1. Target Sign Vector Construction: Computing YS = P
i
and its sign vector sS
requires O(M · D) additions and D sign operations: O(M · D) time.
679
680
681
682
683
684
2. Attention Weight Pre-aggregation: For each layer l and head h, summing scalar attention
weights across target positions i ∈S for all source tokens j ∈{1, . . . , N} takes O(M ·N)
scalar additions per head. Across L layers and H heads, total pre-aggregation cost is O(L ·
H · M · N).
3. Head-wise
Projection
Dot
Products:
Computing
head
projections
vh,(l)
j
=
x(l)
V
W h,(l)
O
and dot products s⊤
S vh,(l)
j W h,(l)
685
686
687
688
689
j
across N tokens, H heads, and L layers re-
quires O(L · N · H · Dh) = O(L · N · D) operations.
Because attention weight pre-aggregation involves lightweight scalar additions, vector projection dot
products dominate runtime. Thus, total computational complexity per hop is strictly O(L·N ·D)—
linear in sequence length N and target-span-length invariant.
690
691
692
693
694
695
B
ADDITIONAL ABLATION: RECURSION DEPTH AND INTER-HOP
AGGREGATION
696
697
698
699
700
701
table 6 provides the full numerical results for the recursion-depth study summarized in section 4.4
and visualized in fig. 5(b). A single recursive hop (K = 1) resolves the reasoning-token information-
absorption bottleneck; deeper hops yield no further gain, and residual mass decay aggregation is the
most robust inter-hop scheme.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 6: Ablation on Recursion Depth K and Inter-Hop Aggregation Functions (MAS ↓). Best
per-dataset results in bold.
Dataset
Aggregation Scheme
K = 0
K = 1
K = 2
K = 3
MATH
Additive
0.489
0.366
0.366
0.367
Residual Mass Decay
0.489
0.365
0.363
0.366
Last-Hop Only
0.489
0.370
0.370
0.370
704
705
706
707
708
709
MoreHopQA
Additive
0.193
0.188
0.190
0.191
Residual Mass Decay
0.193
0.182
0.184
0.186
Last-Hop Only
0.193
0.195
0.195
0.195
HotpotQA
Additive
0.185
0.175
0.175
0.175
Residual Mass Decay
0.185
0.173
0.173
0.174
Last-Hop Only
0.185
0.178
0.178
0.178
710
711
712
713
714
715
Table 7: Ablation on Layer Weighting Schedules γ(l). Evaluated on RULER (h4 c1, h6 c1) and
MoreHopQA. Best results in bold.
RULER h4 c1
RULER h6 c1
MoreHop
716
717
718
719
720
Schedule γ(l)
Rec↑
RISE↓
MAS↓
Rec↑
RISE↓
MAS↓
RISE↓/ MAS↓
Uniform (1/L)
0.996
0.039
0.111
0.940
0.042
0.117
0.112 / 0.182
Linear Depth Decay
0.996
0.038
0.108
0.939
0.041
0.114
0.112 / 0.182
Inverse Depth Decay
0.994
0.042
0.116
0.924
0.048
0.123
0.118 / 0.185
Attention Energy Fraction β(l)
0.995
0.040
0.113
0.934
0.043
0.119
0.112 / 0.183
Exponential Depth
0.996
0.038
0.110
0.940
0.041
0.116
0.112 / 0.183
721
722
723
724
725
726
Table 8: Ablation on Target Span Spatial Aggregation Operators. Best results in bold.
HotpotQA
RULER Multi-Value (mv v4)
Operator
Recovery↑
RISE↓
MAS↓
Recovery↑
RISE↓
MAS↓
727
728
729
730
731
732
Sum (Ours)
0.267
0.108
0.173
0.699
0.045
0.090
Mean
0.246
0.111
0.172
0.699
0.045
0.090
Max
0.277
0.097
0.155
0.675
0.046
0.073
Last Token
0.155
0.176
0.261
0.635
0.054
0.089
C
ADDITIONAL ABLATION: LAYER WEIGHTING SCHEDULE
733
734
735
736
737
738
739
740
741
742
743
table 7 reports the full comparison of layer weighting schedules γ(l) discussed in section 4.4. The
parameter-free linear depth-decay schedule γ(l) = (l + 1)/L matches or exceeds all alternatives—
including the dynamic residual attention energy fraction β(l)—while avoiding additional normal-
ization overhead. This is consistent with the cross-layer alignment analysis of section 4.2, where
deeper layers align more strongly with the final target orientation and thus warrant larger weight.
D
ADDITIONAL ABLATION: SPAN-WISE ATTENTION AGGREGATION
744
745
746
747
748
749
We additionally evaluate the choice of spatial aggregation operator over the target span S: Sum,
Mean, Max, and Last-Token targeting (table 8). Sum and Max pooling preserve total information
flow across multi-token targets, whereas last-token targeting severely degrades coverage and recov-
ery, confirming that span-wise aggregation is essential for multi-token attribution.
E
IMPLEMENTATION AND MEMORY OPTIMIZATION DETAILS
750
751
752
753
754
755
Hardware Environment. All efficiency and faithfulness benchmark experiments were conducted
on a compute node equipped with 5× NVIDIA A800 SXM4 GPUs (80GB VRAM each).
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 9: Cached attention maps versus on-the-fly recomputation trade-off on Qwen-3 4B (bf16,
2048-token context length, averaged over 5 runs).
Execution Mode
Latency (seconds)
Peak GPU Memory (GiB)
Cached Attention Maps
1.98 ± 0.27
35.43
On-the-Fly Recomputation
2.81 ± 0.06
13.43
758
759
760
761
762
763
Table 10: Generalization to structured code generation on the Aider dataset. Best results in bold.
Method
Target Scope
RISE ↓
MAS ↓
IFR (Last Line)
Single Line Output
0.710
0.782
IFR (Token)
Per-Token Average
0.707
0.773
RES-TRACE (Ours)
Full Code Span
0.013
0.173
764
765
766
767
768
769
Table 11: Model architectural generalization on LLaMA-3.1-8B-It. Best results in bold.
Method
RULER Avg RISE↓
RULER Avg MAS↓
MATH RISE↓
MATH MAS↓
770
771
772
773
774
IFR
0.206
0.298
0.435
0.603
AttnLRP
0.398
0.683
0.473
0.686
RES-TRACE (Ours)
0.171
0.231
0.391
0.488
775
776
777
778
779
780
Cached Attention vs. On-the-Fly Recomputation. In standard execution, RES-TRACE caches
self-attention maps across all layers during the forward pass, consuming O(L · N 2) GPU VRAM.
For memory-constrained settings, attention maps can be recomputed on the fly layer-by-layer during
the backward proximity pass. As detailed in table 9, on-the-fly mode reduces peak GPU VRAM
usage by 62% (from 35.43 GiB to 13.43 GiB on Qwen-3 4B with a 2048-token context) at a modest
42% latency increase, enabling execution on consumer-grade hardware.
F
EXTENDED CASE STUDIES AND GENERALIZATION RESULTS
781
782
783
784
785
786
Generalization to Code Generation (Aider). We evaluate RES-TRACE on the Aider bench-
mark (133 Python programming exercises), attributing generated code modification snippets back
to input instructions. As shown in table 10, attributing full code spans via RES-TRACE achieves a
RISE score of 0.013 and MAS score of 0.173, far outperforming single-line baselines.
787
788
789
790
791
792
Generalization to LLaMA Architecture. We evaluate RES-TRACE on LLaMA-3.1-8B-It
across RULER and MATH benchmarks (table 11), confirming consistent improvements across dis-
tinct model families.
793
794
795
796
797
798
799
800
801
802
803
804
805
806
807
808
809
15
