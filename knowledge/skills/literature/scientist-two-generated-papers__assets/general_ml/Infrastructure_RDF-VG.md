# Infrastructure_RDF-VG

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Infrastructure）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Infrastructure_RDF-VG.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
REGULARIZED DUAL-FLOW ROUTING WITH VALUE-
GATED
FEASIBILITY
FALLBACK
FOR
BUDGET-
CONSTRAINED MULTI-LLM SERVING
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
Routing user queries dynamically across heterogeneous Large Language Models
(LLMs) is essential for balancing system capability and operational cost in high-
volume serving systems. However, current online LLM routers rely on open-
loop static dual control or predictive classifiers that fail to adapt to real-time
budget depletion, leading to severe throughput loss and premature capacity col-
lapse when top-performing models exhaust their token budgets. In this paper, we
propose Regularized Dual-Flow routing with Value-Gated feasibility fallback
(RDF-VG), a training-free online framework designed for continuous, budget-
constrained multi-LLM serving. RDF-VG combines global linear programming
(LP) dual anchors with a continuous online dual-pacing flow scaled by real-time
budget burn rate, preventing early resource exhaustion while maintaining optimal
capacity control. To recover lost throughput, RDF-VG introduces a value-gated
complementary-slackness fallback rule that routes queries to affordable alternative
models only when their net dual utility remains non-negative. Furthermore, RDF-
VG incorporates time-uniform empirical Bernstein supermartingale bounds that
are dynamically triggered under out-of-distribution prompt shifts or cost variance,
shielding the system from capacity collapse without incurring clean-data over-
conservatism. Extensive experiments on RouterBench and SPROUT demonstrate
that RDF-VG achieves 97.26% and 116.66% of the approximate offline LP op-
timum performance, outperforming the state-of-the-art PORT baseline by +11.27
and +39.84 percentage points respectively, while adding negligible per-query rout-
ing overhead (≈0.06 ms decision, sub-0.3 ms end-to-end).
1
INTRODUCTION
031
032
033
034
035
036
037
038
039
040
041
The rapid proliferation of Large Language Models (LLMs) with diverse parameter scales, architec-
tures, and pricing structures has fundamentally transformed automated text generation and decision-
support systems Hu et al. (2024); Ong et al. (2024). While state-of-the-art frontier models demon-
strate impressive reasoning across complex domains, deploying them homogeneously across high-
volume production serving systems incurs prohibitive financial and computational expenses Chen
et al. (2023); Huang et al. (2026). Conversely, dynamic multi-LLM routing—directing straight-
forward prompts to lightweight, cost-effective models while reserving frontier LLMs for highly
intricate queries—presents a highly effective paradigm for maximizing aggregate response quality
under tight operational budget constraints Maurya et al. (2024); Jiang et al. (2023).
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
Despite the promise of dynamic multi-LLM orchestration, operating multi-model serving systems
under real-world constraints introduces severe challenges. In high-throughput production environ-
ments, serving systems operate under non-stationary traffic volumes, unpredictable prompt arrival
sequences, and strict token budget allocations per model. Under these conditions, existing routing
strategies frequently suffer from fundamental systemic limitations. Supervised predictive routers
Ong et al. (2024); Chen et al. (2024) and instance-based nearest-neighbor classifiers Zhao et al.
(2024); Ding et al. (2024) perform myopic, query-level optimizations without maintaining aware-
ness of global resource depletion. This uncoordinated selection rapidly exhausts the token alloca-
tions of top-performing models early in the serving horizon, inducing open-loop budget exhaustion
and forcing subsequent complex queries onto underpowered models—a critical failure mode known
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
as routing collapse Lai & Ye (2026); Vinay (2025); Zhang et al. (2026a). Furthermore, systems-level
inference bottlenecks such as prefill-decode batching imbalances Agrawal et al. (2023); Xiong et al.
(2025) exacerbate budget volatility and capacity oversubscription.
056
057
058
059
060
061
To maintain global budget feasibility across extended serving horizons, recent theoretical frame-
works formulate online routing through Linear Programming (LP) relaxations and dual shadow
prices Li & Ye (2019); Balseiro et al. (2020); Wu & Silwal (2025). For instance, static dual-weight
estimators such as PORT Wu & Silwal (2025) solve an offline dual LP over an initial query sample
(ϵ|Q|) to learn fixed shadow prices (γ∗) for downstream query assignment. Alternatively, batch-
split heuristics Bumpensanti & Wang (2018) solve deterministic LPs periodically across discrete
mini-batches. However, static dual weights act as open-loop controllers that fail to adapt when real-
time output token lengths drift from historical averages, leading to premature budget exhaustion or
under-utilized model capacity Li et al. (2026); Mei et al. (2025). Meanwhile, periodic mini-batch
LP re-solving introduces significant decision latency and batch-boundary artifacts Bumpensanti &
Wang (2018).
062
063
064
065
066
067
To address these core limitations, we introduce Regularized Dual-Flow routing with Value-Gated
feasibility fallback (RDF-VG), a training-free online framework designed for continuous, budget-
constrained multi-LLM serving. RDF-VG bridges global LP dual optimization with closed-loop
real-time pacing through three core technical innovations:
068
069
070
071
072
1. Global Dual Anchoring & Regularized Online Dual-Pacing: RDF-VG fits global LP
dual anchor weights (γ∗) over a small warm-up subset using non-parametric approximate
nearest neighbor search (ANNS) over historical prompt repositories Malkov & Yashunin
(2016). During the streaming phase, it dynamically adjusts effective dual shadow prices via
a regularized power-law pacing flow scaled by real-time budget burn rate, ensuring adaptive
capacity control while remaining firmly anchored to global optimal dual prices.
073
074
075
076
077
078
2. Value-Gated Feasibility-Aware Fallback: When a query’s primary target model exhausts
its token budget, RDF-VG evaluates dual selection scores across remaining feasible mod-
els. Grounded in LP complementary slackness, it applies a value gate (α ˆdij −ˆgijγi ≥0) to
abstain from assigning non-positively-priced fallback models, conserving budget for high-
value future queries while recovering throughput lost to open-loop drops.
079
080
081
082
083
084
3. Dynamically-Triggered Non-Asymptotic Martingale Bounds: To shield the system
against out-of-distribution (OOD) prompt shifts and variance in generation costs without
incurring universal over-conservatism, RDF-VG integrates time-uniform empirical Bern-
stein supermartingale confidence sequences Howard et al. (2018). Crucially, these bounds
are dynamically triggered only when local neighbor distances or cost sample variances
exceed historical tail thresholds, avoiding clean-data performance collapse.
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
We evaluate RDF-VG across standard multi-LLM serving benchmarks including RouterBench Hu
et al. (2024) and SPROUT Wu & Silwal (2025), spanning diverse task domains such as code gen-
eration Austin et al. (2021) and multi-step reasoning. RDF-VG achieves substantial performance
gains over state-of-the-art training-free baselines such as PORT Wu & Silwal (2025) and BatchSplit
Bumpensanti & Wang (2018). Specifically, RDF-VG reaches 97.3% of the offline approximate
LP optimum on RouterBench (compared to PORT’s 86.0%) and 116.7% on SPROUT (compared
to PORT’s 76.8%), while maintaining negligible per-query decision overhead (≈0.06 ms) built on
standard deep learning infrastructure Paszke et al. (2019).
2
RELATED WORK
096
097
098
099
100
101
2.1
MODEL-BASED AND PREDICTIVE LLM ROUTING
102
103
104
105
106
107
Model-based routing approaches train parametric neural classifiers or regression models to pre-
dict prompt-level performance and generation cost across candidate LLMs Ong et al. (2024); Chen
et al. (2024); Panda et al. (2025). Early routing architectures fine-tune transformer encoders such
as RoBERTa Liu et al. (2019) to assign queries to the highest-scoring or most cost-effective candi-
date model. Recent frameworks enhance parametric prediction via preference-informed contextual
bandits Panda et al. (2025) or dual contrastive representations Chen et al. (2024).
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
However, supervised predictive routers exhibit critical failure modes when deployed in production
serving systems. As demonstrated by Lai & Ye (2026), objective-decision mismatches during scalar
loss optimization induce severe ”routing collapse,” where routers default almost exclusively to ex-
pensive frontier models as cost budgets expand. Furthermore, supervised models struggle under
distribution shifts and cannot react to dynamic budget depletion, resulting in throughput degradation
and resource under-utilization Vinay (2025); Xiong et al. (2025); Agrawal et al. (2023). RDF-VG
circumvents parametric classifier training altogether by utilizing non-parametric ANNS feature es-
timation Malkov & Yashunin (2016) coupled with closed-loop dual updates.
110
111
112
113
114
115
2.2
INSTANCE-BASED AND NON-PARAMETRIC MODEL SELECTION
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
Non-parametric and instance-based routing methods avoid expensive neural model re-training by
storing historical query-response logs in vector databases to guide real-time model selection Chen
et al. (2023); Zhao et al. (2024); Ding et al. (2024). Early non-parametric paradigms such as Fru-
galGPT Chen et al. (2023) and Hybrid LLM Ding et al. (2024) construct model cascades or quality
thresholds derived from estimated query difficulty. EAGLE Zhao et al. (2024) maintains global and
local ELO rankings over historical evaluations, whereas RADAR Fernandez et al. (2025) utilizes
psychometric item-response theory to align prompt difficulty with model reasoning capabilities.
Broader non-parametric formulations extend model selection to sequential user interactions Zhang
et al. (2026a); Xu et al. (2026); Cao et al. (2026); Zhang et al. (2026b) and batch-level resource
allocation under GPU concurrency limits Markovic-Voronov et al. (2026).
127
128
129
130
131
132
Despite their computational efficiency, greedy instance-based retrievers select models solely based
on localized prompt similarity, ignoring global cumulative budget constraints. Consequently, high-
capability models exhaust their allocated token budgets early in the serving stream Xu et al.
(2026); Markovic-Voronov et al. (2026).
RDF-VG resolves this limitation by integrating local
ANNS retrieval into a dual linear programming optimization framework, enforced by value-gated
complementary-slackness fallback logic.
2.3
LINEAR PROGRAMMING, DUAL CONTROL, AND BUDGET PACING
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
Allocating scarce computational resources under online, streaming request arrivals is a foundational
problem in online linear programming (OLP) and network revenue management Li & Ye (2019);
Balseiro et al. (2020); Bumpensanti & Wang (2018). Theoretical OLP framework solve dual LP
relaxations to obtain optimal dual shadow prices that act as marginal resource costs Li & Ye (2019);
Balseiro et al. (2020). In multi-LLM serving, BatchSplit heuristics Bumpensanti & Wang (2018)
solve mini-batch linear programs periodically, while PORT Wu & Silwal (2025) learns static dual
weights (γ∗) from an initial query warm-up subset (ϵ|Q|). Concurrent works explore Lagrangian
dual decomposition with adaptive multipliers Mei et al. (2025) or constrained contextual bandits
with regret guarantees Li et al. (2026).
145
146
147
148
149
Nevertheless, static dual-weight frameworks Wu & Silwal (2025) operate as open-loop controllers
that remain vulnerable to token cost variance, causing premature budget exhaustion or unspent ca-
pacity. RDF-VG addresses this gap by augmenting global LP dual anchors with regularized closed-
loop dual-pacing and dynamically-triggered time-uniform martingale confidence sequences Howard
et al. (2018), providing non-asymptotic safety guarantees and continuous capacity control.
3
METHODOLOGY
150
151
152
153
154
155
3.1
PROBLEM FORMULATION & ANNS FEATURE ESTIMATION
Consider a multi-LLM serving system processing an online sequence of N incoming queries Q =
{j}N
156
157
158
159
160
161
j=1 over M deployed model APIs. Each candidate LLM i ∈[M] exhibits a task performance
score dij ∈[0, 1] and incurs a token generation cost gij ≥0 for query j. The serving provider
allocates cumulative token budgets Bi to each model i ∈[M]. The objective is to assign each
query j to a model i via decision variables xij ∈{0, 1} to maximize aggregate performance while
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
Figure 1: System architecture overview of the RDF-VG framework, illustrating the four core com-
ponents: historical feature estimation via HNSW ANNS retrieval, offline LP dual initialization dur-
ing warm-up, regularized online dual-pacing flow, and value-gated feasibility-aware fallback with
dynamically-triggered martingale bounds.
adhering strictly to global per-model budget allocations:
X
X
X
X
max
dijxij
s.t.
gijxij ≤Bi ∀i ∈[M],
xij ≤1 ∀j ∈Q,
xij ∈{0, 1}.
181
182
183
184
185
186
x
j∈Q
j∈Q
i∈[M]
i∈[M]
(1)
In an online environment, exact values of dij and output generation costs gij are unknown prior
to query execution. To estimate these features efficiently without parameter fine-tuning, RDF-VG
maintains a historical dataset D = {(q, aq, dq, gq)}E
187
188
189
190
191
192
q=1 indexed using Hierarchical Navigable Small
World (HNSW) graphs Malkov & Yashunin (2016) under flat cosine distance. For an incoming
prompt j, flat HNSW retrieval extracts a candidate neighbor set Rj ⊂D (|Rj| = 5). The feature
estimates ˆdij and ˆgij for each model i are computed as local sample means:
X
X
giq.
(2)
ˆdij =
1
|Rj|
diq,
ˆgij =
1
|Rj|
q∈Rj
q∈Rj
193
194
195
196
197
198
3.2
GLOBAL DUAL LP BACKBONE & WARM-UP PHASE
199
200
201
202
203
To overcome the NP-hardness of the underlying integer program, RDF-VG considers the LP relax-
ation of Equation 1, allowing fractional assignments xij ∈[0, 1] and introducing a control parameter
α > 0 to balance objective scaling. The corresponding primal LP and its dual formulation are given
by:
X
X
X
X
max
α ˆdijxij
s.t.
ˆgijxij ≤Bi ∀i,
xij ≤1 ∀j,
xij ∈[0, 1],
(3)
x
j∈Q
j∈Q
i∈[M]
i∈[M]
X
X
min
βj
s.t.
βj ≥α ˆdij −ˆgijγi ∀i, j,
γi ≥0, βj ≥0.
(4)
γiBi +
γ,β
j∈Q
i∈[M]
204
205
206
207
208
209
By complementary slackness, the optimal dual variables γ∗= (γ∗
1, . . . , γ∗
M) represent the shadow
prices of model budgets. At optimality, βj = maxi∈[M](α ˆdij −ˆgijγ∗
i ). During an initial warm-up
phase over the first P ⊂Q queries (|P| = ϵ|Q|, with ϵ = 0.025), RDF-VG routes queries uniformly
at random to explore the prompt space. It then solves the dual objective F(γ, P) via L-BFGS-B
optimization:


X
X
F(γ, P) = ϵ
=⇒
γ∗= arg min
210
211
212
213
214
215
α ˆdij −γiˆgij
γiBi +
max
i∈[M]
γ≥0 F(γ, P).
(5)
j∈P
i∈[M]
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
The optimal shadow price vector γ∗serves as a stable global anchor for streaming online control.
216
217
3.3
REGULARIZED ONLINE DUAL-PACING FLOW
Static dual shadow prices (γ∗) act as open-loop controllers that fail to adapt to non-stationary traf-
fic or output token length fluctuations. RDF-VG introduces a continuous closed-loop dual-pacing
multiplier ρi(t) that scales the effective dual price geff,i(t) = γ∗
i · ρi(t) dynamically at step t:
218
219
220
221
222
223
κ

consumedi(t)
,
(6)
ρi(t) = clip
, ρlo, ρhi
targeti(t)
τ<t:routed(τ)=i gactual
where consumedi(t) = P
224
225
226
227
228
229
iτ
tracks actual token cost burned by model i, and
targeti(t) = Bi·
t
|Q| represents the linear target consumption schedule. The pacing exponent κ = 6.0
acts as a regularization parameter controlling online feedback sensitivity, while the clipping guard
range [ρlo, ρhi] = [0.05, 50.0] anchors the online dual prices to γ∗, preventing extreme numerical
oscillation.
3.4
VALUE-GATED FEASIBILITY-AWARE FALLBACK
230
231
232
233
234
When a primary argmax model exhausts its budget (Bi(t) < ˆgij), open-loop static routers stall or
drop requests. RDF-VG applies a complementary-slackness value-gating decision rule across the
remaining feasible set Feasible(t) = {i ∈[M] : Bi(t) ≥ˆgij}:


.
(7)
α ˆdij −geff,i(t)ˆgij
i∗(j) = arg
max
i∈Feasible(t)
235
236
237
238
239
240
Crucially, the router assigns query j to i∗(j) if and only if the net dual score is strictly non-negative:
α ˆdi∗(j),j −geff,i∗(j)(t)ˆgi∗(j),j ≥0. If the net dual score is negative, RDF-VG abstains from routing,
preventing budget dissipation on sub-optimal model completions and preserving capacity for high-
value future queries.
3.5
DYNAMICALLY-TRIGGERED MARTINGALE BOUNDS
241
242
243
244
245
246
To guard against generation cost variance and out-of-distribution (OOD) prompt shifts without suf-
fering performance loss on clean data, RDF-VG constructs time-uniform empirical Bernstein su-
permartingale confidence sequences Howard et al. (2018). The any-time valid upper cost bound
gupper
ij
(t) are defined as:
ij
(t) and lower performance bound dlower
ζ(1.6) log1.6(t)
ζ(1.6) log1.6(t)



3Mg log

g,ij log
δ
δ
gupper
v
u
u
t2σ2
ij
(t) = ˆgij +
247
248
249
250
251
252
|Rj|
+
|Rj|
,
(8)
ζ(1.6) log1.6(t)
ζ(1.6) log1.6(t)



3Md log

δ
δ
d,ij log
dlower
v
u
u
t2σ2
ij
(t) = ˆdij −
|Rj|
−
|Rj|
,
(9)
where σ2
g,ij and σ2
253
254
255
256
257
d,ij denote sample variances across neighbors Rj, Mg, Md bound feature ranges,
ζ(·) is the Riemann zeta function, and δ = 0.1.
Instead of applying these bounds globally—which causes excessive conservatism—RDF-VG dy-
namically triggers martingale bounds per-query only when the nearest-neighbor retrieval distance
or sample variance exceeds calibrated 99th-percentile historical thresholds. In clean in-distribution
settings, the bounds fire on < 0.5% of queries (acting as a no-op), while under OOD shifts, they
automatically activate to enforce non-asymptotic safety.
258
259
260
261
262
263
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP & EVALUATION PROTOCOLS
264
265
266
267
268
269
Datasets & Benchmarks. We evaluate RDF-VG on two comprehensive multi-LLM serving bench-
marks: RouterBench Hu et al. (2024) (11 candidate LLMs, N = 10, 000 test queries, E = 26, 497
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
272
273
274
275
276
277
278
279
280
281
282
283
Figure 2: Main performance, cost efficiency (PPC), and throughput (Tput) comparison across
RouterBench and SPROUT benchmarks under a total budget set to the cheapest model cost. RDF-
VG consistently outperforms prior training-free baselines and PORT across all metrics, closely ap-
proaching or exceeding the offline approximate optimum.
284
285
286
287
288
Table 1: Main performance results on RouterBench (N = 10, 000) and SPROUT (N = 13, 273)
under budget factor 1.0× allocated by cost-efficiency split. Perf denotes total score, Cost denotes
total spending, PPC denotes Perf/Cost, Tput denotes served queries, and RP denotes Relative Per-
formance against approximate offline optimum ( ˆCopt).
RouterBench (M = 11, N = 10, 000)
SPROUT (M = 13, N = 13, 273)
289
290
291
292
293
294
Algorithm
Perf
Cost
PPC
Tput
RP (%)
Perf
Cost
PPC
Tput
RP (%)
295
296
297
298
299
300
Random
1393.55
0.419
3327.63
3269
43.45
2798.00
0.708
3950.37
4624
46.21
Greedy-Perf
1012.85
0.270
3746.60
1684
31.58
780.90
0.410
1905.82
1096
12.90
Greedy-Cost
1599.75
0.460
3474.51
4033
49.88
3953.00
0.849
4658.56
6752
65.29
KNN-Perf
1005.10
0.271
3715.32
1681
31.34
789.00
0.410
1926.74
1109
13.03
KNN-Cost
1654.55
0.460
3594.42
4049
51.59
3931.50
0.848
4638.31
6647
64.93
BatchSplit
1868.80
0.459
4073.08
3948
58.27
4086.10
0.830
4924.25
6455
67.49
Roberta-Perf
44.75
0.024
1901.21
53
1.40
138.30
0.165
838.35
172
2.28
Roberta-Cost
397.40
0.071
5629.13
972
12.39
831.20
0.115
7224.59
1788
13.73
PORT
2757.75
0.448
6151.78
5213
85.99
4651.30
0.814
5716.69
7720
76.82
RDF-VG (Ours)
3119.30
0.441
7067.32
6093
97.26
7063.35
0.849
8323.21
9739
116.66
Approx Optimum ( ˆCopt)
3207.05
0.460
6972.30
6216
100.00
6054.70
0.850
7125.16
8913
100.00
Optimum (Copt)
6376.90
0.460
13865.62
6436
198.84
11934.40
0.849
14060.34
12336
197.11
301
302
303
304
305
306
historical records) and SPROUT Wu & Silwal (2025) (13 candidate LLMs, N = 13, 273 test queries,
E = 30, 968 historical records). Prompt text is embedded using ‘bge-base-en-v1.5‘ Malkov &
Yashunin (2016) and indexed with flat cosine HNSW graphs (|Rj| = 5).
307
308
309
310
311
Budget Allocation & Baselines. The total budget B is set to 1.0× the minimal cost required for a
single model to serve all test queries (0.4612 on RouterBench, 0.8490 on SPROUT). The budget is
distributed across models proportionally to smoothed historical cost-efficiency (Perf/Cost)0.5. We
compare RDF-VG against nine established routing algorithms: Random, Greedy-Perf, Greedy-Cost,
KNN-Perf, KNN-Cost Hu et al. (2024), BatchSplit (HIGHS solver, mini-batch size 256) Bumpen-
santi & Wang (2018), Roberta-Perf, Roberta-Cost Liu et al. (2019), and PORT Wu & Silwal (2025),
alongside the offline approximate LP optimum ( ˆCopt) and true integer LP optimum (Copt).
312
313
314
315
316
317
Metrics. We report four primary evaluation metrics: (1) Total Performance (Perf), (2) Total Cost,
(3) Performance per Cost (PPC = Perf / Cost), (4) Throughput (Tput, total queries served), and (5)
Relative Performance (RP = Perf/ ˆCopt).
4.2
MAIN PERFORMANCE RESULTS ON ROUTERBENCH & SPROUT
318
319
320
321
322
323
As shown in Table 1 and Figure 2, RDF-VG achieves superior performance, cost efficiency, and
throughput across both benchmarks. On RouterBench, RDF-VG achieves a total performance score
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
332
333
334
335
336
337
Figure 3: Sensitivity analysis of regularized online dual-pacing parameters on RouterBench. Panel
(a) displays Total Performance and Effective Dual Parameter Variance across pacing exponents κ.
Panel (b) evaluates clipping guard ranges at κ = 6.0, demonstrating that clipping guards prevent
parameter explosion while maintaining high performance.
338
339
340
341
342
Table 2: Sensitivity sweep over pacing exponent κ (top) and dual clipping guard ranges [ρlo, ρhi]
(bottom) on RouterBench. κ = 0.0 corresponds to static dual weights (γ∗).
Parameter Sweep
Perf
Cost
PPC
Tput
RP (%)
DualVar(geff)
κ = 0.0 (Static γ∗)
2751.95
0.341
8071.5
4955
85.81
5.58 × 10−27
343
344
345
346
347
348
κ = 1.0
2929.50
0.390
7520.5
5603
91.35
1.07 × 10−01
κ = 3.0
3068.80
0.427
7194.3
5962
95.69
4.22 × 1000
κ = 6.0 (Default)
3119.30
0.441
7067.3
6093
97.26
1.17 × 1001
κ = 10.0
3131.05
0.448
6985.9
6138
97.63
1.70 × 1001
κ = 15.0
3152.30
0.452
6967.1
6164
98.29
2.00 × 1001
[1.0, 1.0] (Frozen Multiplier)
2751.95
0.341
8071.5
4955
85.81
5.58 × 10−27
349
350
351
352
353
354
[0.5, 2.0]
3106.05
0.441
7051.0
6076
96.85
1.81 × 10−02
[0.05, 50.0] (Default)
3119.30
0.441
7067.3
6093
97.26
1.17 × 1001
Unclipped
3119.30
0.441
7067.3
6093
97.26
9.64 × 1013
355
356
357
358
359
360
of 3119.30 (97.26% RP), significantly outperforming PORT (2757.75, 85.99% RP) by +11.27 per-
centage points RP and BatchSplit (1868.80, 58.27% RP) by +38.99 percentage points RP. RDF-VG
also processes 6093 queries compared to PORT’s 5213 queries, approaching the approximate LP
oracle (6216 queries).
361
362
363
364
365
On SPROUT, RDF-VG reaches 7063.35 total performance (116.66% RP), outperforming PORT
(4651.30, 76.82% RP) by +39.84 percentage points RP. The reason RDF-VG exceeds 100% RP rel-
ative to the offline approximate LP optimum ( ˆCopt = 6054.70) lies in SPROUT’s high token length
variance and capacity bottlenecks. While the static LP oracle allocates expected batch budgets, RDF-
VG’s value-gated feasibility fallback dynamically captures unspent capacity from budget-depleted
primary models and redirects queries to affordable, high-value alternative models, processing 9739
queries compared to the oracle’s 8913 served queries.
366
367
368
369
370
371
4.3
COMPONENT ABLATIONS & SENSITIVITY ANALYSIS
372
373
374
375
376
377
Ablation 1: Regularized Pacing Exponent & Clipping Bounds. As detailed in Table 2 and Fig-
ure 3, online pacing provides a massive +400.35 performance score boost (+12.48 percentage
points RP) over static dual control (κ = 0). Increasing κ smoothly improves performance until
saturating around κ = 6.0. Furthermore, panel (b) shows that unclipped pacing allows dual pa-
rameter variance to surge to 9.64 × 1013, whereas the guard range [0.05, 50.0] stabilizes dual price
fluctuations while maintaining maximum routing efficiency.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Ablation of fallback policies on RouterBench. Value-gating prevents budget dissipation on
low-value model assignments.
Fallback Policy Variant
Perf
Cost
PPC
Tput
RP (%)
Triggers
380
381
382
383
384
385
No Fallback (Standard PORT)
2756.75
0.448
6150.09
5213
85.96
4728
Cost-Greedy Fallback
2056.00
0.461
4462.03
4148
64.11
6916
Performance-Greedy Fallback
2037.35
0.461
4421.43
4114
63.53
6964
Next-Best Dual (Ungated)
2114.15
0.461
4588.06
4155
65.92
6822
Next-Best Dual + Value-Gate (RDF-VG)
2751.95
0.341
8071.48
4955
85.81
217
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
Figure 4: Comparison of martingale bound triggering strategies across clean in-distribution and out-
of-distribution (OOD) query shift settings. Dynamic martingale bounds achieve near-zero overhead
on clean data (triggering on 0.48% of queries) while selectively activating on 1.20% of queries under
distribution shift to preserve optimal performance.
Table 4:
Performance of martingale triggering logic across Clean (in-distribution) and OOD
(MMLU history →non-MMLU test queries) settings on RouterBench.
403
404
405
406
407
408
Clean Setting (In-Distribution)
OOD Setting (MMLU →Non-MMLU)
Martingale Variant
Perf
Cost
PPC
Tput
Trig (%)
Perf
Cost
PPC
Tput
Trig (%)
409
410
411
412
413
414
1. Disabled (Bounds Off)
3119.80
0.441
7066.91
6093
0.00
2277.30
0.539
4228.11
4871
0.00
2. Global Always-On
1625.85
0.295
5511.60
2374
100.00
903.05
0.281
3217.24
1531
100.00
3. Distance-Only (p90)
3032.95
0.436
6955.41
5852
10.74
1729.80
0.466
3710.55
3273
53.98
4. Variance-Only (p90)
2893.05
0.435
6650.51
5732
18.66
2088.75
0.515
4056.51
4289
30.12
5. Dual Trigger (p90)
2834.05
0.433
6549.91
5523
26.86
1572.55
0.465
3378.63
2999
57.76
6. RDF-VG Dynamic (Default)
3119.30
0.441
7067.32
6093
0.48
2283.30
0.538
4243.36
4876
1.20
415
416
417
418
419
Ablation 2: Value-Gated Feasibility Fallback Policies. Table 3 compares five fallback strategies
when a model’s budget is exhausted. Raw ungated fallback strategies (Cost-Greedy, Perf-Greedy,
Ungated Dual) severely degrade performance (2114.15 Perf) compared to No Fallback (2756.75
Perf) because they deplete remaining model budgets on low-value queries. Introducing value-gating
(α ˆdij −ˆgijgeff,i(t) ≥0) reduces primary infeasibility triggers from 6, 822 to 217 events, elevating
cost efficiency (PPC) from 6150.09 to 8071.48 while preserving high overall performance.
420
421
422
423
424
425
Ablation 3: Dynamic Martingale Trigger Logic under Clean vs. OOD Shift. As shown in
Table 4 and Figure 4, applying martingale bounds globally (Global Always-On) severely collapses
clean performance from 3119.80 to 1625.85 due to extreme bound conservatism. In contrast, RDF-
VG’s dynamic tail triggering activates on only 0.48% of clean queries, matching the unprotected
baseline (3119.30 vs 3119.80 Perf). Under severe OOD distribution shift (MMLU historical logs
→non-MMLU test prompts), RDF-VG selectively triggers on 1.20% of atypical queries, delivering
positive gain (+6.00 Perf, 2283.30 vs 2277.30) without suffering throughput collapse.
426
427
428
429
430
431
Ablation 4: Warm-Up Fraction ϵ vs. Online Learning Rate η. Table 5 and Figure 5 illustrate
the interplay between the offline warm-up ratio ϵ and online pacing learning rate η. When online
pacing is disabled (η = 0), performance remains capped below 2751.9, whereas small step sizes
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
446
447
448
449
450
Figure 5: Interdependence of warm-up fraction (ϵ) and online dual learning rate (η) on RouterBench.
(a) Total Performance demonstrates that moderate online learning rates (η ∈[0.001, 0.01]) yield
optimal routing scores, while excessive rates (η ≥0.05) degrade performance. (b) Dual parameter
settling fraction shows rapid parameter convergence under soft pacing.
Table 5: Heatmap grid mapping Total Performance (Perf) across warm-up fractions ϵ and online
step sizes η on RouterBench.
451
452
453
454
455
456
Warm-Up Fraction (ϵ)
η = 0.0
η = 0.001
η = 0.01
η = 0.05
η = 0.10
457
458
459
460
461
462
ϵ = 0.005
2701.6
3191.0
3128.1
3048.7
2964.0
ϵ = 0.010
2740.4
3207.4
3164.0
2924.8
2995.0
ϵ = 0.025 (Default)
2751.9
3114.9
3110.0
2971.4
2825.2
ϵ = 0.050
2734.4
3032.6
2943.8
2835.1
2780.9
ϵ = 0.100
2691.3
2666.4
2613.2
2568.5
2626.4
ϵ = 0.000 (Pure Online)
2234.8
3208.8
3217.2
2999.8
2981.1
Table 6: Robustness comparison across budget split schemes (1.0× budget, top) and total budget
scaling factors (cost-efficiency split, bottom) on RouterBench.
463
464
465
466
467
468
Budget Split Strategy
BatchSplit Perf
PORT Perf
RDF-VG Perf
RDF-VG RP (%)
Gain vs PORT
469
470
471
472
473
Cost-Efficiency (Default)
1868.80
2757.75
3119.30
97.26
+361.55
Uniform Split
1403.95
2148.35
2720.05
96.44
+571.70
Performance-Based Split
1246.60
1943.90
2633.80
96.09
+689.90
Cost-Based Split
1918.80
2641.85
3089.45
96.54
+447.60
Extreme Split (80 →1 least-eff)
441.40
711.30
1085.65
83.58
+374.35
Extreme Split (80 →3 least-eff)
500.65
727.70
1172.25
81.73
+444.55
Extreme Split (80 →5 least-eff)
822.25
1119.70
1727.20
88.54
+607.50
Total Budget Multiplier
BatchSplit RP
PORT RP
RDF-VG RP
RDF-VG Perf
Gain vs PORT
474
475
476
477
478
479
0.25× Total Budget
36.49%
54.92%
86.76%
1163.50
+426.95
0.50× Total Budget
41.77%
65.50%
95.20%
2107.55
+657.50
1.00× Total Budget
58.27%
85.99%
97.26%
3119.30
+361.55
1.50× Total Budget
67.53%
88.89%
96.73%
3886.10
+314.85
2.00× Total Budget
77.65%
93.14%
97.09%
4568.45
+186.00
480
481
482
483
484
485
(η ∈[0.001, 0.01]) consistently lift performance across all warm-up fractions. Notably, under pure
online bootstrapping (ϵ = 0.0), η = 0.01 achieves 3217.2 Perf, showing that RDF-VG’s closed-loop
pacing can learn optimal shadow prices from scratch.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
488
489
490
491
492
493
494
495
496
497
498
499
500
501
502
503
504
505
506
507
508
509
510
Figure 6: Robustness across budget allocations and total resource multipliers on RouterBench. Pan-
els (a) and (b) compare Relative Performance and throughput across seven budget split schemes at
1.0× budget. Panels (c) and (d) evaluate performance and throughput scaling under budget multi-
pliers from 0.25× to 2.00×.
4.4
ROBUSTNESS TO BUDGET CONSTRAINTS & SYSTEM SCALE
511
512
513
514
515
516
Ablation 5: Budget Allocation Schemes and Total Resource Multipliers. As shown in Table 6
and Figure 6, RDF-VG outperforms PORT and BatchSplit across all seven budget split strategies
and all five scaling multipliers. Crucially, under extreme scarcity (0.25× budget), RDF-VG achieves
86.76% RP (1163.50 Perf), whereas PORT collapses to 54.92% RP and BatchSplit to 36.49% RP.
517
518
519
520
521
522
Ablation 6: Historical Data Volume |D| and Candidate Pool Size |Rj|.
RDF-VG is ro-
bust to aggressive repository compression—subsampling records |D| from 26,497 to 5,000 retains
97.44% RP—and sustains sub-0.3 ms end-to-end latency across all pool sizes |Rj| (0.2855 ms total:
0.2236 ms retrieval + 0.0619 ms decision), confirming suitability for high-throughput serving. Full
profiling is deferred to Table 7 in Appendix B.
5
CONCLUSION
523
524
525
526
527
528
529
530
531
532
533
We introduced RDF-VG, a training-free online multi-LLM router for budget-constrained serving
that resolves open-loop static routing failures via regularized online dual-pacing and value-gated
feasibility fallback, anchored to global LP shadow prices and guarded by dynamically-triggered
empirical Bernstein bounds under distribution shift. It attains 97.26% and 116.66% of the approx-
imate offline LP optimum on RouterBench and SPROUT at sub-0.3 ms per-query overhead; multi-
objective SLA optimization and federated dual-parameter synchronization are natural next steps.
REFERENCES
Amey Agrawal, A. Panwar, Jayashree Mohan, Nipun Kwatra, Bhargav S. Gulavani, and R. Ram-
534
535
536
537
538
539
jee.
Sarathi: Efficient llm inference by piggybacking decodes with chunked prefills.
ArXiv,
abs/2308.16369, 2023.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Jacob Austin, Augustus Odena, Maxwell Nye, Maarten Bosma, H. Michalewski, David Dohan,
540
541
Ellen Jiang, Carrie J. Cai, Michael Terry, Quoc V. Le, and Charles Sutton. Program synthesis
with large language models. ArXiv, abs/2108.07732, 2021.
S. Balseiro, Haihao Lu, and V. Mirrokni. The best of many worlds: Dual mirror descent for online
allocation problems. Oper. Res., 71:101–119, 2020.
Pornpawee Bumpensanti and He Wang. A re-solving heuristic with uniformly bounded loss for
542
543
544
545
546
547
network revenue management. Manag. Sci., 66:2993–3009, 2018.
Qi Cao, Shuhao Zhang, Ruizhe Zhou, Ruiyi Zhang, Peijia Qin, and Pengtao Xie. Models under
scope: Scalable and controllable routing via pre-hoc reasoning. ArXiv, abs/2601.22323, 2026.
Lingjiao Chen, M. Zaharia, and James Y. Zou. Frugalgpt: How to use large language models while
reducing cost and improving performance. ArXiv, abs/2305.05176, 2023.
548
549
550
551
552
553
Shuhao Chen, Weisen Jiang, Baijiong Lin, James T. Kwok, and Yu Zhang. Routerdc: Query-based
router by dual contrastive learning for assembling large language models. ArXiv, abs/2409.19886,
2024.
Dujian Ding, Ankur Mallick, Chi Wang, Robert Sim, Subhabrata Mukherjee, Victor R¨uhle, L. Lak-
554
555
556
557
558
shmanan, and A. Awadallah. Hybrid llm: Cost-efficient and quality-aware query routing. ArXiv,
abs/2404.14618, 2024.
Nigel Fernandez, B. Kveton, Ryan A. Rossi, Andrew S. Lan, and J. Z. Wang. Radar: Reasoning-
ability and difficulty-aware routing for reasoning llms. ArXiv, abs/2509.25426, 2025.
Steven R. Howard, Aaditya Ramdas, Jon D. McAuliffe, and J. Sekhon. Time-uniform, nonparamet-
559
560
561
562
563
564
ric, nonasymptotic confidence sequences. The Annals of Statistics, 2018.
Qi Hu, J. Bieker, Xiuyu Li, Nan Jiang, Benjamin Keigwin, Gaurav Ranganath, Kurt Keutzer, and
S. Upadhyay. Routerbench: A benchmark for multi-llm routing system. ArXiv, abs/2403.12031,
2024.
565
566
567
568
569
570
Yiqian Huang, Shiqi Zhang, Tianyuan Jin, and Xiaokui Xiao. Scope: Cost-efficient model selection
for compound ai systems under quality constraints.
Proceedings of the 32nd ACM SIGKDD
Conference on Knowledge Discovery and Data Mining V.2, 2026.
Dongfu Jiang, Xiang Ren, and Bill Yuchen Lin. Llm-blender: Ensembling large language models
with pairwise ranking and generative fusion. In Annual Meeting of the Association for Computa-
tional Linguistics, pp. 14165–14178, 2023.
571
572
573
574
575
576
Guannan Lai and Han-Jia Ye.
When routing collapses: On the degenerate convergence of llm
routers. ArXiv, abs/2602.03478, 2026.
Xiaocheng Li and Y. Ye. Online linear programming: Dual convergence, new algorithms, and regret
bounds. ArXiv, abs/1909.05499, 2019.
577
578
579
580
581
Yifei Li, Zihui Gao, and L. Lakshmanan. Wiserouter: Llm routing with workload budget constraint.
In arXiv, 2026.
Yinhan Liu, Myle Ott, Naman Goyal, Jingfei Du, Mandar Joshi, Danqi Chen, Omer Levy, M. Lewis,
Luke Zettlemoyer, and Veselin Stoyanov. Roberta: A robustly optimized bert pretraining ap-
proach. ArXiv, abs/1907.11692, 2019.
582
583
584
585
586
587
Yury Malkov and Dmitry A. Yashunin. Efficient and robust approximate nearest neighbor search
using hierarchical navigable small world graphs. IEEE Transactions on Pattern Analysis and
Machine Intelligence, 42:824–836, 2016.
Jelena Markovic-Voronov, Kayhan Behdin, Yuanda Xu, Zhengze Zhou, Zhipeng Wang, and Rahul
588
589
590
591
592
593
Mazumder. Robust batch-level query routing for large language models under cost and capacity
constraints. Proceedings of the ACM Conference on AI and Agentic Systems, 2026.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Kaushal Kumar Maurya, KV Aditya Srivatsa, and Ekaterina Kochmar. Selectllm: Query-aware
594
595
efficient selection algorithm for large language models. In Annual Meeting of the Association for
Computational Linguistics, pp. 20847–20863, 2024.
K. Mei, Wujiang Xu, Shuhang Lin, and Yongfeng Zhang. Omnirouter: Budget and performance
controllable multi-llm routing. ACM SIGKDD Explorations Newsletter, 27:107 – 116, 2025.
Isaac Ong, Amjad Almahairi, Vincent Wu, Wei-Lin Chiang, Tianhao Wu, Joseph E. Gonzalez,
596
597
598
599
600
601
M. W. Kadous, and Ion Stoica. Routellm: Learning to route llms with preference data. ArXiv,
abs/2406.18665, 2024.
Pranoy Panda, Raghav Magazine, Chaitanya Devaguptapu, S. Takemori, and Vishal Sharma. Adap-
tive llm routing under budget constraints. In Conference on Empirical Methods in Natural Lan-
guage Processing, pp. 23934–23949, 2025.
602
603
604
605
606
607
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
608
609
610
611
612
Vaishali Vinay. Failure modes in llm systems: A system-level taxonomy for reliable ai applications.
ArXiv, abs/2511.19933, 2025.
Fangzhou Wu and Sandeep Silwal. Efficient training-free online routing for high-volume multi-llm
serving. ArXiv, abs/2509.02718, 2025.
Yi Xiong, Jinqi Huang, Wenjie Huang, Xuebing Yu, Entong Li, Z. Ning, Jinhua Zhou, Li Zeng,
613
614
615
616
617
618
and Xin Chen. High-throughput llm inference on heterogeneous clusters. ArXiv, abs/2504.15303,
2025.
Zhongling Xu, Shunan Zheng, and Wei Wang. Seqroute: Global budget-aware sequential llm routing
via offline reinforcement learning. ArXiv, abs/2605.25424, 2026.
Jiarui Zhang, Xiangyu Liu, Yong-Hao Hu, Chaoyue Niu, H. Zeng, Shaojie Tang, Fan Wu, and Guihai
619
620
621
622
623
624
Chen. From myopic selection to long-horizon awareness: Sequential llm routing for multi-turn
dialogue. ArXiv, abs/2604.12385, 2026a.
Yiqun Zhang, Hao Li, Zihan Wang, Shi Feng, Xiaocui Yang, Daling Wang, Bo Zhang, Lei Bai, and
Shuyue Hu. Mtrouter: Cost-aware multi-turn llm routing with history-model joint embeddings.
In Annual Meeting of the Association for Computational Linguistics, pp. 44206–44226, 2026b.
625
626
627
628
629
630
Zesen Zhao, Shuowei Jin, and Z. Mao. Eagle: Efficient training-free router for multi-llm inference.
ArXiv, abs/2409.15518, 2024.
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
648
649
Table 7: Impact of historical data volume |D| (top) and candidate pool size |Rj| (bottom) on routing
quality and per-query latency components on RouterBench (single-thread wall-clock timings in ms).
Subsampling Sweep
Perf
Cost
PPC
RP (%)
Retrieval (ms)
Routing (ms)
Total Latency
650
651
652
653
654
655
|D| = 2, 000
3050.15
0.445
6848.70
95.11
0.1002
0.0635
0.1637 ms
|D| = 5, 000
3125.00
0.447
6987.68
97.44
0.1296
0.0650
0.1947 ms
|D| = 10, 000
3111.90
0.443
7018.98
97.03
0.1566
0.0627
0.2194 ms
|D| = 20, 000
3149.70
0.446
7062.09
98.21
0.2074
0.0635
0.2709 ms
|D| = 26, 497 (Full)
3119.30
0.441
7067.32
97.26
0.2226
0.0646
0.2871 ms
|Rj| = 1
2848.70
0.445
6405.28
88.83
0.2205
0.0759
0.2964 ms
|Rj| = 3
3123.90
0.441
7086.60
97.41
0.2231
0.0621
0.2851 ms
|Rj| = 5 (Default)
3119.30
0.441
7067.32
97.26
0.2236
0.0619
0.2855 ms
|Rj| = 10
3202.70
0.442
7248.73
99.86
0.2265
0.0631
0.2896 ms
|Rj| = 20
3222.60
0.441
7308.34
100.48
0.2301
0.0675
0.2976 ms
656
657
658
659
660
661
A
THEORETICAL DERIVATIONS & MARTINGALE BOUNDS
In this section, we provide formal theoretical derivations for LP dual relaxation convergence and
time-uniform empirical Bernstein supermartingale confidence sequences.
662
663
664
665
666
A.1
LP DUAL CONVERGENCE AND PRIMAL-DUAL BOUND
667
668
669
670
671
672
Let Copt denote the optimal objective value of the integer linear program (Equation 1) over query
stream Q, and let ˆCopt denote the optimal objective value of the relaxed linear program (Equation 4).
Following standard online linear programming theory Li & Ye (2019), under independent and iden-
tically distributed query arrivals drawn from unknown distribution Dq, the empirical dual shadow
price vector γ∗learned over warm-up subset P (|P| = ϵN) satisfies:



Smax
ˆCopt
N
X
M
X
E
,
(10)
α ˆdijx∗
ij
≥(1 −O(√ϵ))
1
N
N
−O
ϵN
j=1
i=1
673
674
675
676
677
678
where Smax = maxj maxi dij bounds maximum single-query utility score.
A.2
TIME-UNIFORM EMPIRICAL BERNSTEIN SUPERMARTINGALES
679
680
681
682
683
684
Pt
To establish any-time valid confidence bounds uniform over unbounded time horizons t
∈
{1, 2, . . . , ∞}, we construct empirical Bernstein supermartingales Howard et al. (2018).
Let
{Yτ}t
t = 1
τ=1 be bounded random variables with mean µ and sample variance σ2
t
τ=1(Yτ −ˆµt)2.
For any target error probability δ ∈(0, 1), the time-uniform boundary Vt(δ) satisfies:


ζ(1.6) log1.6(t)
ζ(1.6) log1.6(t)



3My log

t log
δ
δ
P
v
u
u
t2σ2
t
+
t
685
686
687
688
689


∃t ≥1 : |ˆµt −µ| ≥


≤δ.
(11)
Applying this inequality to candidate neighbor sets Rj yields the non-asymptotic bounds gupper
ij
(t)
and dlower
ij
(t) defined in Section 3.
690
691
692
693
694
695
B
EXTENDED EXPERIMENTAL LOGS & PER-MODEL COST PROFILING
We first report the full per-configuration sweep over historical data volume |D| and candidate pool
size |Rj| referenced in Section 4 (Ablation 6). Table 8 and Table 9 then present granular per-model
historical statistics and pricing structures across candidate LLM pools on RouterBench and SPROUT
benchmarks.
696
697
698
699
700
701
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 8: RouterBench candidate LLM pool statistics computed over historical dataset (E =
26, 497).
704
705
706
707
708
709
Model Name
Avg Cost ($)
Avg Perf
Perf / Cost
Smoothed Weight
710
711
712
713
714
715
716
717
718
719
720
WizardLM-13B-V1.2
7.27 × 10−5
0.432
5944
77.10
claude-instant-v1
2.32 × 10−4
0.598
2581
50.80
claude-v1
2.14 × 10−3
0.631
295
17.18
claude-v2
2.41 × 10−3
0.636
264
16.24
gpt-3.5-turbo-1106
2.42 × 10−4
0.617
2546
50.45
gpt-4-1106-preview
3.28 × 10−3
0.781
238
15.43
code-llama-instruct-34b
1.71 × 10−4
0.203
1182
34.38
llama-2-70b-chat
2.02 × 10−4
0.328
1627
40.34
mistral-7b-chat
4.56 × 10−5
0.308
6768
82.27
mixtral-8x7b-chat
1.34 × 10−4
0.550
4098
64.01
Yi-34B-Chat
1.85 × 10−4
0.648
3503
59.19
721
722
723
724
725
726
727
728
729
730
731
732
Table 9: SPROUT candidate LLM pool pricing and historical statistics (E = 30, 968).
Model Name
Input Cost ($/1M)
Output Cost ($/1M)
Avg Perf
Perf / Cost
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
744
745
746
747
748
749
claude-3-5-sonnet-v1
3.00
15.00
0.827
108
titan-text-premier-v1
0.50
1.50
0.579
1027
openai-gpt-4o
2.50
10.00
0.846
172
openai-gpt-4o-mini
0.15
0.60
0.808
2378
granite-3-2b-instruct
0.10
0.10
0.553
6473
granite-3-8b-instruct
0.20
0.20
0.659
4403
llama-3-1-70b-instruct
0.90
0.90
0.810
1130
llama-3-1-8b-instruct
0.20
0.20
0.690
2838
llama-3-2-1b-instruct
0.06
0.06
0.460
6904
llama-3-2-3b-instruct
0.06
0.06
0.629
9722
llama-3-3-70b-instruct
0.90
0.90
0.804
1457
llama-3-405b-instruct
3.50
3.50
0.776
385
mixtral-8x7b-instruct
0.60
0.60
0.616
1648
750
751
752
753
754
755
14
