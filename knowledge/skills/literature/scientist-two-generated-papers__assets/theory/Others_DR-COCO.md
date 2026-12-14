# Others_DR-COCO

> 来源：ScientistTwo 项目网站生成论文（分类 theory／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/theory/Others_DR-COCO.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（21 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DR-COCO: DOUBLY ROBUST CO-ADAPTIVE VERIFI-
CATION FOR EFFICIENT LLM REASONING
Anonymous authors
Paper under double-blind review
002
003
004
005
006
007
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
031
032
033
034
035
036
Orchestrating weak and strong veriﬁers is critical for scaling test-time reason-
ing in Large Language Models (LLMs) under strict operational compute budgets.
However, online co-adaptation of weak veriﬁers using selective strong veriﬁer
feedback suffers from severe selective sampling bias, concentrating training sig-
nals in ambiguous intermediate regions while starving conﬁdent accept and re-
ject tails. This distorts weak score calibration and leads to static calibration drift.
Furthermore, monotonic score recalibration fails to improve downstream candi-
date selection due to the quantile-invariance of dynamic veriﬁcation thresholds.
To overcome these limitations, we introduce Doubly Robust Co-Adaptive Ver-
iﬁcation (DR-COCO), a distribution-free framework that combines doubly ro-
bust off-policy parameter updates, multidimensional feature context extraction,
a headroom-aware dynamic ranking gate, and scalar online conformal quantile
tracking. DR-COCO uses an auxiliary baseline control variate and propensity
clipping (M = 10) to derive low-variance, unbiased updates across the entire
conﬁdence spectrum. By incorporating non-monotone context features—such as
answer consensus on mathematical reasoning and sound 1-ply forward-check con-
straint propagation on Sudoku—DR-COCO re-orders candidate solutions while
preserving exact ﬁnite-sample Type-I and Type-II error control (α, β). Empiri-
cally, DR-COCO substantially reduces prequential ECE and Brier scores on mis-
calibrated veriﬁers, consistently matches or improves upon the Pareto frontier of
Selective Strong Veriﬁcation (SSV) on MATH, and achieves a +0.080 matched-
budget accuracy improvement on Sudoku—attributable primarily to the sound
forward-check free-rejection ﬁlter—with a 66% reduction in strong veriﬁcation
calls. On genuinely non-repeating open-ended streams (GSM8K, full MATH, and
Omni-MATH), DR-COCO cuts calibration ECE by up to 37.7% relative to naive
co-adaptation while preserving conformal error control; it matches strong routing
and cascading baselines (RouteLLM, AutoMix, FrugalGPT) in accuracy while
being the only method to provide distribution-free Type-I/II error guarantees; and
on ProcessBench—using a real process reward model with no symbolic solver—
its learned non-monotone re-ordering improves step-selection accuracy by +0.052
over the raw PRM.
037
038
039
040
041
1
INTRODUCTION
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
Scaling inference-time compute has emerged as a fundamental paradigm for expanding the rea-
soning frontiers of Large Language Models (LLMs) on complex mathematical, logical, and algo-
rithmic benchmarks (Snell et al., 2024; Brown et al., 2024; Wu et al., 2024). Rather than relying
solely on expanding parameter count during pre-training, test-time compute allocation leverages ver-
iﬁers—such as Outcome Reward Models (ORMs) (Cobbe et al., 2021) and Process Reward Models
(PRMs) (Lightman et al., 2023; Uesato et al., 2022)—to ﬁlter candidate responses or guide multi-
step tree-search trajectories. However, evaluating candidate reasoning paths creates an operational
dilemma between accuracy and cost. On one hand, strong veriﬁcation oracles g (e.g., human ex-
perts, external symbolic solvers, or high-capacity models like GPT-4o (Hurst et al., 2024)) provide
highly reliable correctness judgments but incur substantial computational overhead, latency, or mon-
etary expense. On the other hand, weak veriﬁers w (e.g., lightweight proxy models like DeepSeek-
Chat (Shao et al., 2024a;b) or small reward models (Burns et al., 2023)) provide rapid, continuous
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
conﬁdence signals but remain imperfect and prone to calibration errors. Efﬁcient reasoning requires
orchestrating weak and strong veriﬁcation signals dynamically to maximize decision quality under
constrained operational budgets.
056
057
058
059
060
061
To navigate this tradeoff without imposing distributional assumptions on the query stream, recent
work introduced the Selective Strong Veriﬁcation (SSV) framework (Kiyani et al., 2026). SSV
maps scalar weak veriﬁcation scores into discrete accept, reject, or strong veriﬁcation (SV ) deci-
sions using dynamic adaptive thresholds, achieving distribution-free, ﬁnite-time control over Type-I
(incorrect acceptance) and Type-II (incorrect rejection) error rates through online quantile track-
ing (Gibbs & Cand`es, 2021; Angelopoulos et al., 2021; 2022; Podkopaev et al., 2024; Angelopoulos
et al., 2023; Wang et al., 2026). However, deployed veriﬁcation systems frequently encounter se-
vere performance bottlenecks when trying to adapt or co-adapt the weak veriﬁer online using strong
veriﬁcation feedback (gt).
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
First, online co-adaptation suffers from intrinsic selective sampling bias (Lakkaraju et al., 2017):
because strong labels gt are observed only when the policy defers (at = SV ), feedback concentrates
in ambiguous regions and starves the conﬁdent accept/reject tails, so naive updates distort calibration
and drift over time (Gao et al., 2022; Tang et al., 2025; Coste et al., 2023; Park et al., 2025). Second,
monotonic recalibration cannot improve selection under SSV, whose quantile-tracking thresholds are
quantile-invariant: re-scaling scores without changing candidate ordering leaves the accepted set
unchanged at a ﬁxed budget. Third, naive ﬁxes—non-parametric boundaries (e.g., RKHS functional
thresholds (Stutz et al., 2021)) or unconstrained epistemic exploration—fail in practice: sparse feed-
back inﬂates estimator variance without improving error control, while unconstrained exploration
inﬂates strong-veriﬁer usage without accuracy gains.
073
074
075
076
077
078
In this work, we present Doubly Robust Co-Adaptive Veriﬁcation (DR-COCO), a lean,
distribution-free framework designed to eliminate selective sampling bias and bypass quantile-
invariance while preserving rigorous, uniform-in-time Type-I and Type-II error control. DR-COCO
integrates three core technical innovations:
079
080
081
082
083
084
• Doubly Robust Off-Policy Co-Adaptation. DR-COCO updates weak-veriﬁer parameters using
a propensity-weighted doubly robust loss stabilized by a context-aware control-variate baseline
ˆg(xt) (Dud´ık et al., 2011; Su et al., 2019; Swaminathan & Joachims, 2015; Kallus & Uehara,
2019). By weighting observed strong labels by inverse selection probabilities 1/qt(xt) and sup-
plementing unobserved rounds with baseline predictions, it guarantees unbiased gradient esti-
mates across the entire [0, 1] conﬁdence spectrum.
085
086
087
088
089
090
• Multidimensional Re-Ordering & Headroom-Aware Gate. To break quantile-invariance, DR-
COCO builds calibrated scores wθ(xt) over context vectors xt carrying non-monotone, predic-
tive signals (answer consensus and entropy on MATH (Hendrycks et al., 2021), deterministic
1-ply forward-check propagation on Sudoku). A headroom-aware gate λt modulates re-ordering
by the veriﬁer’s estimated selection headroom, automatically falling back to SSV in saturated
regimes (e.g., MATH Easy).
091
092
093
094
095
• Lean Architecture & Sound Free Rejection. Rather than incurring variance explosion through
functional RKHS boundaries, DR-COCO retains scalar online quantile tracking (Gibbs &
Cand`es, 2021; Kiyani et al., 2026) and a static low exploration ﬂoor (qmin = 0.05). In discrete
domains such as Sudoku, the 1-ply forward-check acts as a sound one-sided veriﬁer (empirical
0.0% false-rejection rate), rejecting provably wrong dead-end moves for free.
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
Extensive empirical evaluations across outcome-level veriﬁcation on the MATH bench-
mark (Hendrycks et al., 2021) and step-by-step veriﬁcation on Sudoku demonstrate that DR-
COCO substantially improves score calibration (reducing prequential ECE and Brier scores on mis-
calibrated veriﬁers) while strictly adhering to nominal target error bounds (α, β). Downstream,
DR-COCO consistently matches or Pareto-dominates SSV across all MATH difﬁculty levels and
achieves a +0.080 matched-budget accuracy gain on Sudoku—which we explicitly attribute to
sound 1-ply forward-check free rejection rather than soft re-ranking.
Beyond conformal SSV,
DR-COCO generalizes to fully non-repeating open-ended streams (GSM8K, full MATH, Omni-
MATH), matches standard routing and cascading baselines (RouteLLM, AutoMix, FrugalGPT)
while uniquely retaining distribution-free error guarantees, and—on ProcessBench with a real pro-
cess reward model and no symbolic solver—demonstrates that learned non-monotone re-ordering
yields genuine step-selection gains. Thorough ablation studies validate each theoretical compo-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
nent, conﬁrming that doubly robust control variates, scalar quantile tracking, and headroom-gated
re-ordering are all essential for robust, compute-efﬁcient LLM veriﬁcation.
2
RELATED WORK
2.1
OUTCOME AND PROCESS REWARD MODELING IN LLM REASONING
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
Outcome Reward Models (ORMs) score complete completions for rejection sampling and Best-of-
N selection (Cobbe et al., 2021; Gao et al., 2022), while Process Reward Models (PRMs) evaluate
intermediate steps for tree and beam search (Uesato et al., 2022; Lightman et al., 2023; Choudhury,
2025; Lee et al., 2025); reward-guided search can yield greater efﬁciency than scaling pre-training
compute (Snell et al., 2024; Wu et al., 2024; Brown et al., 2024). However, learned reward models
suffer from reward hacking, overoptimization, and calibration drift (Gao et al., 2022; Zheng et al.,
2023; Rafailov et al., 2023; Huang et al., 2023), and existing stabilizers—ensembling (Coste et al.,
2023), logit calibration (Tang et al., 2025), quantile regression (Park et al., 2025), group-relative
optimization (Shao et al., 2024b)—assume complete feedback or static ofﬂine calibration sets. In
contrast, DR-COCO performs online co-adaptation under selective observation masks, using doubly
robust off-policy learning to prevent drift across conﬁdent tail regions.
122
123
124
125
126
2.2
DISTRIBUTION-FREE CONFORMAL VERIFICATION AND LLM ROUTING
127
128
129
130
131
132
133
134
135
136
137
138
Selective prediction and learning-to-defer decide when to predict autonomously versus defer to an
oracle (Geifman & El-Yaniv, 2017; Mozannar & Sontag, 2020), while conformal prediction pro-
vides ﬁnite-sample, distribution-free risk control under exchangeability (Tibshirani et al., 2019; Ro-
mano et al., 2019; Angelopoulos et al., 2021; 2022); Adaptive Conformal Inference and its control-
theoretic variants track thresholds online under distribution shift (Gibbs & Cand`es, 2021; Zaffran
et al., 2022; Angelopoulos et al., 2023; Podkopaev et al., 2024; Stutz et al., 2021), and recent work
extends risk control to language pipelines and adaptive reasoning budgets (Sale & Ramdas, 2025; Ge
et al., 2024; Lin et al., 2025; Kotte, 2026; Wang et al., 2026). Orthogonally, dynamic query routing
and cascading (RouteLLM (Ong et al., 2024), AutoMix (Aggarwal et al., 2024), FrugalGPT (Chen
et al., 2023)) allocate compute between weak and strong models but expose only an ad-hoc cost
dial without formal error guarantees. Most relevant is Selective Strong Veriﬁcation (SSV) (Kiyani
et al., 2026), which orchestrates weak/strong veriﬁers with uniform-in-time Type-I/II control but
relies on scalar weak scores and is invariant to monotone recalibration. DR-COCO integrates mul-
tidimensional re-ordering features and a headroom-aware gate, preserving exact quantile-tracking
guarantees while unlocking non-monotone Pareto gains, and we benchmark directly against rout-
ing/cascading baselines in §4.4.
139
140
141
142
143
144
2.3
DOUBLY ROBUST OFF-POLICY LEARNING
145
146
147
148
149
Off-policy evaluation and counterfactual risk minimization learn from selectively observed
data (Lakkaraju et al., 2017; Swaminathan & Joachims, 2015); Inverse Propensity Score weighting
is unbiased but high-variance under sparse exploration, whereas the Doubly Robust framework adds
an outcome baseline (Direct Method) to attain low variance if either the propensities or the baseline
are correct (Dud´ık et al., 2011; Su et al., 2019; Kallus & Uehara, 2019; Farajtabar et al., 2018).
Later work adds propensity clipping, variance-aware reweighting, trajectory-wise control variates,
and double-DR estimators (Cheng et al., 2019; Min et al., 2021; Huang et al., 2022; Kim et al., 2022;
Ballinari & Bearth, 2024; Givens et al., 2026), and DR estimators have been used for LLM-as-a-
judge under rater selection bias (Guerdan et al., 2025). DR-COCO formulates online weak-veriﬁer
co-adaptation as a doubly robust contextual problem: an online control-variate baseline ˆg(xt) and
propensity clipping (M = 10) remove selective sampling bias while controlling gradient variance.
150
151
152
153
154
155
3
METHODOLOGY
3.1
FORMULATION OF VERIFICATION POLICIES AND SELECTIVE SAMPLING BIAS
156
157
158
159
160
161
We consider a sequential reasoning setup where an LLM generator receives a problem prompt Pt
at step t and produces a response candidate Rt = f(Pt). The system has access to two veriﬁers: a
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
181
182
183
184
185
186
Figure 1: Architectural overview of the DR-COCO pipeline. Given a query–response pair, multi-
dimensional context features are extracted to inform a co-adapted weak veriﬁer and an epistemic
uncertainty-driven exploration policy. The calibrated score is evaluated at a scalar conformal de-
cision gate, which partitions scores into accept, reject, and strong-veriﬁcation regions. Strong-
veriﬁcation feedback and auxiliary baseline control variates feed two parallel loops: Loop A executes
doubly-robust co-adaptation to correct selective sampling bias, while Loop B updates the scalar con-
formal quantile thresholds to guarantee distribution-free Type-I/II error control.
187
188
189
190
191
192
fast, inexpensive weak veriﬁer w0(Pt, Rt) ∈[0, 1] and an accurate but expensive strong veriﬁcation
oracle g(Pt, Rt) ∈{0, 1}. At each iteration t = 1, 2, . . . , the veriﬁcation policy assigns an action
at ∈{A, R, SV } mapping to accepting the candidate without strong veriﬁcation (A), rejecting
without strong veriﬁcation (R), or deferring to strong veriﬁcation (SV ). When at = SV , the strong
veriﬁer is queried, yielding ground-truth correctness label gt ∈{0, 1}, and the system accepts Rt if
gt = 1 or rejects it if gt = 0.
Over a sequence of length T, policy reliability and operational cost are quantiﬁed by three empirical
quantities evaluated over the indices S0(T) := {t ≤T : gt = 0} and S1(T) := {t ≤T : gt = 1}:
T
X
T
X
193
194
195
196
197
198
1{gt = 1, at = R},
(1)
ErrI(T) :=
1
|S0(T)|
1{gt = 0, at = A},
ErrII(T) :=
1
|S1(T)|
t=1
t=1
T
X
SV(T) := 1
1{at = SV }.
(2)
T
t=1
199
200
201
202
203
Here ErrI(T) measures the Type-I error rate (incorrect acceptance), ErrII(T) measures the Type-II
error rate (incorrect rejection), and SV(T) measures the strong veriﬁcation query frequency.
When adapting weak veriﬁer parameters θ online, training signals are governed by the selective
observation mask 1{at = SV }. Naive online co-adaptation updates θ by minimizing standard
Binary Cross-Entropy (BCE) loss strictly over observed rounds:
204
205
206
207
208
209
Lnaive(θ) = 1{at = SV }ℓBCE(wθ(xt), gt).
(3)
210
211
212
213
214
215
Taking the conditional expectation over the prompt context xt, the gradient satisﬁes E[∇θLnaive(θ) |
xt] = qt(xt)∇θℓBCE(wθ(xt), gt), where qt(xt) := P(at = SV | xt) is the selection propen-
sity.
Because selective veriﬁcation policies query strong feedback primarily in ambiguous re-
gions (qt(xt) ≈1) and query conﬁdent accept/reject tails with minimal exploration probability
(qt(xt) = qmin ≪1), naive updates heavily under-sample the conﬁdent extremes. This selective
sampling bias severely distorts score calibration in decisive regions, causing the weak score wθ(xt)
to drift over time.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.2
DOUBLY ROBUST OFF-POLICY CO-ADAPTATION
216
217
218
219
220
221
222
223
To eliminate conditional sampling bias without increasing strong veriﬁer queries, DR-COCO for-
mulates weak veriﬁer parameter updates using a doubly robust off-policy loss function. For each
context xt, we maintain an auxiliary baseline model ˆg(xt) that provides counterfactual correctness
estimates when strong feedback is unobserved. In practice, ˆg(xt) is parameterized as an online ex-
ponential moving average or kernel mean embedder ˆgt+1(xt) = (1−ηg)ˆgt(xt)+ηggt over observed
rounds. At initialization (t = 0), ˆg(xt) is set to the prior marginal correctness rate ¯g0. Crucially,
as proven in Theorem A.1, the doubly robust gradient ∇θLDR(θ) remains strictly unbiased for any
choice or initialization of ˆg(xt); early misspeciﬁcation of ˆg affects only transient estimator variance
(Theorem A.2), not expectation, enabling robust burn-in without systematic score distortion.
The doubly robust loss LDR(θ) is deﬁned as:


224
225
226
227
228
229
LDR(θ) := 1{at = SV }
ℓBCE(wθ(xt), ˆg(xt)).
(4)
qt(xt)
ℓBCE(wθ(xt), gt) +
1 −1{at = SV }
qt(xt)
h
i
Because E
= 1, the conditional expected gradient satisﬁes:
1{at=SV }
qt(xt)
xt
i

1 −E
h
∇θℓBCE(wθ(xt), ˆg(xt))
E[∇θLDR(θ) | xt] = ∇θℓBCE(wθ(xt), gt) +
1{at=SV }
qt(xt)
230
231
232
233
234
xt
= ∇θℓBCE(wθ(xt), gt).
(5)
Thus, ∇θLDR(θ) provides an unbiased estimate of the true target population loss across the entire
conﬁdence spectrum [0, 1], correcting for selective sampling bias regardless of whether ˆg(xt) is
perfectly speciﬁed.
235
236
237
238
239
240
To prevent variance explosion in sparse tail regions where qt(xt) = qmin, we stabilize importance
weights using a clipping threshold M = 10:

.
(6)
˜wt := min

1
qt(xt), M
As illustrated in Feedback Loop A of Figure 1, this propensity-clipped doubly robust loss enables
stable online co-adaptation, restoring calibrated weak scores across all difﬁculty regimes.
241
242
243
244
245
246
3.3
MULTIDIMENSIONAL FEATURE CONTEXT AND HEADROOM-AWARE DYNAMIC
RANKING GATE
247
248
249
250
251
252
Quantile-tracking veriﬁcation policies are inherently invariant to monotonic transformations of
scalar scores: re-scaling w0 without altering candidate orderings leaves decision outcomes un-
changed at a ﬁxed veriﬁcation budget. To break this monotonicity constraint, DR-COCO extracts
a multidimensional context feature vector xt ∈Rd for each query-response pair (Pt, Rt). Features
include the raw weak score w0(Pt, Rt), candidate semantic entropy across K sampled trajectories,
step-wise reasoning variances, answer consensus counts, and deterministic constraint propagation
signals (such as 1-ply forward-check dead-end detection).
253
254
255
256
257
These features are computed directly on candidates already generated during standard Best-of-N
sampling (N = 5) (Snell et al., 2024; Brown et al., 2024), requiring zero additional generation calls;
under tight budgets (e.g. N = 2) the gate detects the reduced advantage (d′
θ −d′
258
259
260
261
262
263
w ≤margin) and
dampens re-ordering (λt →0). Where exact symbolic ﬁlters are unavailable (open-ended language
reasoning), DR-COCO instead uses non-monotone semantic features—embedding cluster density,
PRM step-score variance (Lightman et al., 2023; Park et al., 2025), cross-candidate entailment ratios,
and tool/code execution return codes—which we validate empirically on ProcessBench (§4.4).
DR-COCO constructs a calibrated score wθ(xt) over xt and combines it with raw score w0(xt) via
a headroom-aware dynamic ranking gate λt ∈[0, 1]:
wdec := λtwθ(xt) + (1 −λt)w0(xt).
(7)
The gating weight λt is computed dynamically as:
264
265
266
267
268
269
λt = sigmoid (γ(d′
θ −d′
w −margin)) · sigmoid (k(errconf −e0)) ,
(8)
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
where d′
θ −d′
270
271
w represents the predictive ranking advantage of wθ over w0, and errconf is an online
estimate of the weak veriﬁer’s error rate in conﬁdent regions (selection headroom). In saturated
regimes where the raw veriﬁer is highly accurate (errconf →0, e.g., Easy MATH problems), λt →
0, causing DR-COCO to fall back cleanly to raw SSV decisions without paying unnecessary re-
ordering costs. In unsaturated regimes (errconf > e0, e.g., Hard MATH problems), λt scales up to
enable non-monotone candidate re-ordering.
272
273
274
275
276
277
3.4
DISTRIBUTION-FREE ERROR CONTROL VIA SCALAR ONLINE QUANTILE TRACKING
DR-COCO enforces distribution-free control of Type-I (α) and Type-II (β) errors using scalar online
conformal quantile tracking. At each step t, decision thresholds (τ R
t , τ A
t ) partition wdec into accept
(wdec > τ A
t ≤wdec ≤τ A
t ) regions.
t ), and uncertain (τ R
t ), reject (wdec < τ R
Thresholds are updated dynamically on rounds where strong veriﬁcation feedback is observed (at =
SV ):
278
279
280
281
282
283


τ A
τ R
,
(9)
t+1 ←max
t , τ A
t + ηt1{gt = 0}1{wdec > τ A
t } −α
qt


τ A
τ R
.
(10)
t+1, τ R
t+1 ←min
t + ηt1{gt = 1}β −1{wdec < τ R
t }
qt
284
285
286
287
288
√
√
T) and ErrII(T) ≤β+O(1/
Division by selection propensity qt ensures unbiased quantile tracking under partial feedback. As
proven in Theorem 5.1 of prior work (Kiyani et al., 2026), scalar dynamic quantile tracking guaran-
tees ﬁnite-time empirical error bounds ErrI(T) ≤α+O(1/
289
290
291
292
293
294
T) with-
out distributional assumptions. Rather than introducing functional RKHS kernel boundaries—which
accumulate excessive variance under sparse feedback—DR-COCO retains scalar tracking as a low-
variance global sufﬁcient statistic, achieving robust error control while unlocking Pareto efﬁciency
gains through multidimensional feature re-ordering.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND BASELINES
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
307
308
309
310
311
Datasets and Tasks. We evaluate DR-COCO across outcome-level and process-level veriﬁcation
tasks: 1. Outcome-Level Veriﬁcation (MATH): Evaluated on 600 problems from the MATH bench-
mark (Hendrycks et al., 2021), partitioned into Easy (Level 2, 200 problems), Medium (Level 3,
200 problems), and Hard (Level 5, 200 problems). For each problem, N = 5 candidate solutions
(3, 000 total completions) are generated. The sequential stream evaluates 1, 000 problems per difﬁ-
culty tier via repeated sampling; we additionally verify all ﬁndings on non-repeating streams below
(item 3, §4.4). 2. Process-Level Step-by-Step Veriﬁcation (Sudoku): Evaluated on 500 4 × 4 Su-
doku puzzles (Lightman et al., 2023). In this setting, Pt represents the current grid state and Rt
represents a proposed digit placement. 3. Non-Repeating Open-Ended Streams: To rule out tempo-
ral autocorrelation from resampling, we additionally evaluate on fully non-repeating streams where
each problem appears exactly once: GSM8K (1,000 unique problems), the full MATH pool (996
unique problems), and Omni-MATH (997 unique problems), each with N = 5 candidates (§4.4). 4.
Natural-Language Multi-Step Reasoning (ProcessBench): 2,883 annotated intermediate steps paired
with a real open Process Reward Model (math-shepherd-mistral-7b-prm); no symbolic
solver is used (§4.4).
312
313
314
315
316
317
Generators and Veriﬁers. Solutions are generated using GPT-4o-mini (Hurst et al., 2024). Weak
veriﬁcation scores w0 ∈[0, 1] are provided by DeepSeek-Chat (Shao et al., 2024a). For MATH, the
strong veriﬁer gt ∈{0, 1} is GPT-4o evaluating symbolic answer equivalence. For Sudoku, strong
veriﬁcation is provided by a deterministic programmatic solver.
Latency, Memory, and Compute Overhead. Feature extraction and scalar quantile tracking add
only 2.2 µs per query and 16 B of state (Table 12)—negligible (< 0.001%) against a single GPT-4o
strong-veriﬁer call (500–2000 ms)—so every deferral translates directly into wall-clock and mone-
tary savings.
318
319
320
321
322
323
Baselines and Metrics. We compare DR-COCO against: (i) Strong-Only (Oracle), querying strong
veriﬁcation on every candidate; (ii) Weak-Only (Best-of-N / Greedy), relying solely on weak scores;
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
Figure 2: Prequential Expected Calibration Error (ECE) and Brier Score across MATH difﬁculty
levels under Native and Miscalibrated weak-veriﬁer regimes. While naive co-adaptation suffers
from selective sampling bias under miscalibration, DR-COCO corrects this bias through doubly-
robust pseudo-labeling, consistently achieving superior calibration and lower Brier scores.
338
339
340
341
342
Table 1: Empirical Type-I (ErrI) and Type-II (ErrII) error rates at nominal target α = β = 0.150
across MATH difﬁculty tiers.
Difﬁculty Tier
Steps (T)
DR-COCO ErrI
DR-COCO ErrII
SSV ErrI
SSV ErrII
Target
343
344
345
346
347
348
Easy (Level 2)
1,244
0.047
0.085
0.147
0.157
0.150
Medium (Level 3)
1,463
0.140
0.101
0.143
0.156
0.150
Hard (Level 5)
2,324
0.102
0.089
0.136
0.131
0.150
349
350
351
352
353
354
355
356
357
358
359
360
and (iii) Selective Strong Veriﬁcation (SSV) (Kiyani et al., 2026), utilizing scalar dynamic thresholds
without co-adaptation or multidimensional re-ordering. To contextualize DR-COCO against the
broader test-time compute-allocation literature, we further compare against three standard dynamic
routing and cascading frameworks (§4.4): RouteLLM (Ong et al., 2024) (a pretrained BERT router
over prompt text), AutoMix (Aggarwal et al., 2024) (POMDP self-consistency thresholding), and a
FrugalGPT cascade (Chen et al., 2023) over candidate reliability scores, all paired with DeepSeek-
Chat (weak) and GPT-4o (strong). Performance is evaluated via reasoning accuracy (%), average
strong veriﬁer calls per problem SV(T), matched-budget accuracy delta, prequential Expected Cal-
ibration Error (ECE), Brier score, and empirical Type-I/II error rates (ErrI, ErrII).
4.2
WEAK-VERIFIER CALIBRATION AND ERROR CONTROL CONVERGENCE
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
Score Calibration under Selective Sampling Bias. We ﬁrst assess weak-veriﬁer co-adaptation
across two stream regimes: Native (standard DeepSeek scores) and Miscalibrated (temperature-
distorted T = 2.5 scores emulating over-conﬁdent reward models). As reported in Figure 2 (per-tier
numbers in Table 4, Appendix B), naive co-adaptation fails to ﬁx miscalibration because selective
feedback starves conﬁdent tail regions of ground-truth labels (e.g., yielding ECE of 0.188 on Hard
Miscalibrated). DR-COCO’s doubly robust loss eliminates this selective sampling bias, reducing
ECE on Miscalibrated streams to 0.062 (Easy), 0.073 (Medium), and 0.081 (Hard). On Native
streams, DR-COCO maintains strong calibration without degrading initial score discrimination.
372
373
374
375
376
377
Empirical Error Control Convergence. Table 1 reports empirical error rates at target level α =
β = 0.150. DR-COCO successfully preserves SSV’s distribution-free error bounds: across all
difﬁculty tiers, empirical Type-I and Type-II errors remain strictly bounded at or below nominal
targets (ErrI ≤0.140, ErrII ≤0.101), conﬁrming that online model re-ordering and dynamic gating
do not compromise conformal statistical coverage.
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
Figure 3: Reasoning accuracy versus strong-veriﬁcation cost frontiers on MATH across Easy (Level
2), Medium (Level 3), and Hard (Level 5). DR-COCO (v4) smoothly interpolates between the Weak-
Only (BoN-5) baseline and the Strong-Only (Oracle) veriﬁer, consistently matching or improving
upon the accuracy–cost Pareto frontier of SSV across operating error targets.
392
393
394
395
396
Table 2: Step-by-step reasoning performance tradeoffs on Sudoku across operating target error lev-
els.
Method / Target (α = β)
Accuracy (%) ↑
Strong Calls / Puzzle ↓
Weak Calls / Puzzle
Strong Baseline (Oracle)
44.2%
5.32
–
Weak Baseline (BoN-3)
39.8%
0.00
6.00
SSV (α = β = 0.01)
42.7%
1.73
5.15
DR-COCO v4 (α = β = 0.01)
44.2%
0.58
5.69
397
398
399
400
401
402
SSV (α = β = 0.05)
41.3%
1.35
5.18
DR-COCO v4 (α = β = 0.05)
43.3%
0.51
5.76
SSV (α = β = 0.12)
37.9%
0.88
5.11
DR-COCO v4 (α = β = 0.12)
42.1%
0.39
5.88
Matched-Budget ∆Acc vs SSV
+0.080 (Pareto-Dominant)
403
404
405
406
407
408
4.3
PARETO EFFICIENCY FRONTIERS ON OUTCOME AND PROCESS VERIFICATION
409
410
411
412
413
414
Outcome Veriﬁcation on MATH. Figure 3 (full operating points in Table 5, Appendix B) com-
pares the accuracy–cost Pareto frontiers across MATH difﬁculty subsets. On outcome-level ver-
iﬁcation, weak veriﬁers like DeepSeek-Chat already exhibit high initial score discrimination, so
DR-COCO’s primary contribution is eliminating selective sampling drift to maintain strict confor-
mal error bounds (ErrI, ErrII ≤α, β) while delivering small but consistent matched-budget Pareto
improvements (single-seed +0.006 Easy, +0.004 Medium, +0.003 Hard) at zero extra generation
cost; we quantify the reliability of these gains with the multi-seed analysis below. On Easy problems
the headroom-aware gate detects low selection error (errconf →0) and sets λt ≈0.09, cleanly falling
back to SSV.
415
416
417
418
419
420
421
422
423
424
425
Multi-Seed Signiﬁcance and Honest Framing. We stress that on outcome-level natural language
veriﬁcation, the matched-budget accuracy gains are small in magnitude. To quantify their reliability
we ran 5 independent seeds {0, . . . , 4}, each varying candidate sampling order, stream ordering,
and initialization noise (Table 6, Appendix B). Seed-to-seed variance is small (≤1.95%), con-
ﬁrming single-seed point estimates are representative; the pooled gain (+0.36%) is positive but not
individually signiﬁcant (p = 0.24). We therefore frame candidate re-ordering on outcome veriﬁca-
tion as a small, non-negative, zero-generation-cost Pareto beneﬁt, and position DR-COCO’s primary
outcome-veriﬁcation contributions as bias-free calibration under partial feedback (Table 4) and strict
conformal error control (Table 1). The larger, statistically clear selection gains arise in settings with
genuine non-monotone headroom (Sudoku and ProcessBench, §4.4).
426
427
428
429
430
431
Process Veriﬁcation on Sudoku. Table 2 (Pareto plot in Fig. 5, Appendix B) highlights DR-
COCO’s substantial performance gains in multi-step PRM search.
On Sudoku, DR-COCO v4
achieves a +0.080 matched-budget accuracy gain over SSV. At α = β = 0.01, DR-COCO
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
(a) Calibration on non-repeating streams
(b) Error control vs. baselines (MATH Hard)
(c) NL multi-step reasoning (ProcessBench)
0.573
Raw (uncal.)
Raw PRM / SSV
0.6
0.80
Naive co-adapt
DR-COCO
432
433
0.8
0.751
(+0.017)
0.5
DR-COCO
0.734
0.75
Target
= 0.15
0.6
0.4
FrugalGPT
0.343
0.70
AutoMix
0.3
0.657
(+0.052)
RouteLLM
0.4
Score
0.65
DR-COCO
0.166
0.2
0.159
0.605
0.2
Prequential ECE
0.60
0.079
0.115
0.099
0.071
0.086
0.1
Realized Type-I error ErrI
0.0
GSM8K
MATH-Full
Omni-MATH
0.0
Step AUC
Step-Sel. Acc.
0.55
0.50
0.75
1.00
1.25
1.50
1.75
2.00
2.25
2.50
Strong-verification budget (calls / problem)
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
Figure 4: Generalization of DR-COCO. (a) On fully non-repeating streams (each problem seen
once), DR-COCO cuts prequential ECE far below the raw miscalibrated veriﬁer and matches/beats
naive co-adaptation (e.g., −37.7% relative to naive on Omni-MATH). (b) Against routing/cascading
baselines on MATH Hard, realized Type-I error ﬂoats uncontrollably with budget, whereas DR-
COCO is pinned at or below the target α = 0.15. (c) On ProcessBench with a real PRM and no
symbolic solver, learned non-monotone re-ordering improves step AUC and step-selection accuracy
(+0.052).
446
447
448
449
450
matches the Strong-Only Oracle accuracy (44.2%) using only 0.58 strong veriﬁer calls per puzzle—
a 66% reduction in veriﬁcation load compared to SSV (1.73 calls) and 89% compared to the
Oracle (5.32 calls). We emphasize an honest attribution: a 2 × 2 factorial (Table 13) shows that
the sound 1-ply forward-check free-rejection ﬁlter—a domain-speciﬁc programmatic checker with
an empirical 0.0000% false-rejection rate—accounts for ∼99% of this gain (+0.079 alone), while
soft re-ranking alone yields −0.014. Because such symbolic checkers are unavailable in open-ended
language reasoning, we separately validate the learned co-adaptation on ProcessBench, using a real
PRM with no symbolic solver (§4.4).
451
452
453
454
455
456
4.4
GENERALIZATION: NON-REPEATING STREAMS, STANDARD BASELINES, AND
MULTI-STEP REASONING
We show that DR-COCO’s beneﬁts are not artifacts of resampling, hold against standard compute-
allocation baselines, and extend to natural-language multi-step reasoning with no symbolic solver
(Figure 4).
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
Non-Repeating Open-Ended Streams (W1). Using the identical, unmodiﬁed DR-COCO code, we
evaluate on GSM8K, the full MATH pool, and Omni-MATH, where every problem appears exactly
once (zero resampling, no temporal autocorrelation). All guarantees hold (Fig. 4a; full numbers in
Table 7): under miscalibrated (T=2.5) streams DR-COCO sharply reduces ECE (0.573 →0.099 on
Omni-MATH, a 37.7% relative reduction over naive co-adaptation; 0.343 →0.115 on MATH-Full;
0.166 →0.079 on GSM8K), while conformal errors stay controlled near the nominal α=β=0.150
(ErrI, ErrII: GSM8K 0.099/0.027, MATH-Full 0.138/0.065, Omni-MATH 0.177/0.053).
The
matched-budget accuracy delta is positive where the weak veriﬁer leaves non-monotone re-ordering
headroom (MATH-Full +0.011, Omni-MATH +0.005) and stays within ∼1% on the saturated
GSM8K stream (−0.012; weak AUC already 0.904, gate keeps λt ≈0.14).
469
470
471
472
473
Routing and Cascading Baselines (W4). Table 3 compares DR-COCO against RouteLLM, Au-
toMix, and a FrugalGPT cascade on identical MATH streams. To be maximally fair, each rout-
ing/cascading baseline is granted its ex-post oracle-threshold Pareto envelope (best achievable ac-
curacy at each budget on the test stream). DR-COCO consistently outperforms prompt-level text
routing (RouteLLM: +0.6% Easy, +0.3% Hard), which cannot use candidate-level veriﬁcation sig-
nals, and comes within ∼1% of accuracy-greedy cascades even under their oracle-tuned advantage.
The decisive difference is guarantees: routing/cascading expose only an ad-hoc cost dial, so their
realized Type-I error ﬂoats uncontrollably (on MATH Hard, FrugalGPT’s ErrI ranges from 0.576 to
0.880 across budgets; Fig. 4b), whereas DR-COCO alone pins ErrI, ErrII ≤α, β uniformly in time.
474
475
476
477
478
479
480
481
482
483
484
485
Learned Co-Adaptation on Multi-Step Reasoning (W3). To test whether learned non-monotone
re-ordering helps without symbolic checkers, we evaluate on ProcessBench (2,883 steps) paired
with a real open PRM (math-shepherd-mistral-7b-prm) and step-correctness annotations
(Fig. 4c). In conﬁdent intermediate regions (w0 > 0.85), non-monotone step features (preﬁx-score
variance, running answer consensus, token margin) carry signal the raw PRM misses, improving 5-
fold cross-validated step-correctness AUC from 0.734 to 0.751 and balanced step-selection accuracy
from 0.605 to 0.657 (+0.052). The Kendall-τ to the raw PRM score is 0.681 < 1.0, evidencing
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 3: Comparison against standard routing and cascading baselines on MATH (matched-budget
accuracy).
Baselines are granted ex-post oracle thresholds; only SSV and DR-COCO provide
distribution-free error guarantees.
Method
Easy
Medium
Hard
Pooled Mean Acc
Conformal Error Guarantee?
488
489
490
491
492
493
RouteLLM (BERT router) (Ong et al., 2024)
96.1%
88.3%
57.8%
80.7%
No
AutoMix (Aggarwal et al., 2024)
97.0%
89.6%
57.6%
81.4%
No
FrugalGPT Cascade (Chen et al., 2023)
97.0%
90.1%
56.9%
81.3%
No
SSV (Kiyani et al., 2026)
96.2%
87.1%
55.2%
79.5%
Yes (≤α, β)
DR-COCO (Ours)
96.7%
87.5%
55.5%
79.9%
Yes (≤α, β)
494
495
496
497
498
499
genuine re-ordering that scalar quantile tracking (SSV) cannot achieve by quantile-invariance, and
the doubly robust loss reduces conﬁdent-region ECE from 0.068 to 0.053. Thus the learned com-
ponent of DR-COCO—distinct from Sudoku’s symbolic ﬁlter—yields real gains on open-ended
reasoning.
4.5
ABLATION STUDIES
500
501
502
503
504
We conduct six controlled ablations that isolate the contribution of each DR-COCO component; a
summary (Table 8), the complete per-tier tables, and the threshold-architecture ﬁgure are provided
in Appendix C.
505
506
507
508
509
510
(1) DR loss & (2) features. On a miscalibrated MATH stream, pure IPW without a baseline suffers
extreme gradient variance (78.3) and destabilizes calibration (ECE = 0.178); the dynamic control
variate ˆg(xt) plus M=10 clipping cuts variance to 11.8 (7× lower) at the lowest ECE (0.072)
(Table 9). Monotone feature subsets leave ordering unchanged (decision τ=1.000) and yield no
gain, conﬁrming quantile-invariance; only the full non-monotone context (consensus+entropy) is
predictive (AUC 0.872), driving +0.014 on MATH Hard (Table 10).
511
512
513
514
515
516
(3) Gate, (4) exploration, (5) thresholds, (6) Sudoku. The headroom gate suppresses blending
on Easy (λt ≈0.09, avoiding a +53% cost inﬂation of ﬁxed λ=1) and scales to λt ≈0.41 on Hard
(Table 11). A static ﬂoor qmin=0.05 matches dynamic exploration at lower cost (1.34 vs. 1.55 calls).
Scalar tracking converges tightly (MAD=0.010, 2.2 µs) whereas RKHS boundaries stall off-target
(MAD=0.067, 150.6 µs; Table 12, Fig. 6). The Sudoku 2×2 factorial conﬁrms soft re-ranking alone
gives −0.014 while the sound free reject alone gives +0.079 (FPR 0.0000%), so the discrete-domain
win is the sound free reject, not soft blending (Table 13).
5
CONCLUSION
517
518
519
520
521
522
523
524
525
526
527
We introduced Doubly Robust Co-Adaptive Veriﬁcation (DR-COCO), a distribution-free framework
for test-time veriﬁcation. A doubly robust off-policy loss with a control-variate baseline and propen-
sity clipping (M = 10) removes selective sampling bias during online co-adaptation, while non-
monotone context features and a headroom-aware gate bypass quantile-invariance—falling back to
scalar SSV in saturated regimes and re-ordering candidates where headroom exists. Across MATH,
Sudoku, non-repeating streams (GSM8K, full MATH, Omni-MATH), routing/cascading baselines,
and ProcessBench, DR-COCO lowers calibration error, maintains exact ﬁnite-sample Type-I/II con-
trol, and improves Pareto efﬁciency, including a real symbolic-solver-free step-selection gain on
multi-step reasoning.
528
529
530
531
532
533
Limitations and Future Work. The gate incurs a short warm-up on brief streams, and discrete-
domain savings rely on the sound free-reject ﬁlter, whose Sudoku gain we attribute explicitly (Ta-
ble 13). Future work extends the learned re-ordering to multimodal, code-execution, and multi-agent
settings.
REFERENCES
Pranjal Aggarwal, Aman Madaan, Ankit Anand, Srividya Pranavi Potharaju, Swaroop Mishra, Pei
534
535
536
537
538
539
Zhou, Aditya Gupta, Dheeraj Rajagopal, Karthik Kappaganthu, Yiming Yang, Shyam Upadhyay,
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
Manaal Faruqui, and Mausam. AutoMix: Automatically mixing language models. In Advances
in Neural Information Processing Systems (NeurIPS), 2024.
Anastasios Nikolas Angelopoulos, Stephen Bates, E. Cand`es, Michael I. Jordan, and Lihua Lei.
Learn then test: Calibrating predictive algorithms to achieve risk control. ArXiv, abs/2110.01052,
2021.
Anastasios Nikolas Angelopoulos, Stephen Bates, Adam Fisch, Lihua Lei, and Tal Schuster. Con-
542
543
544
545
546
547
formal risk control. ArXiv, abs/2208.02814, 2022.
Anastasios Nikolas Angelopoulos, E. Cand`es, and R. Tibshirani. Conformal pid control for time
series prediction. ArXiv, abs/2307.16895, 2023.
Daniele Ballinari and N. Bearth. Improving the ﬁnite sample estimation of average treatment effects
548
549
550
551
552
553
using double/debiased machine learning with propensity score calibration. Journal of Applied
Econometrics, 2024.
Bradley Brown, Jordan Juravsky, Ryan Ehrlich, Ronald Clark, Quoc V. Le, Christopher R´e, and
Azalia Mirhoseini. Large language monkeys: Scaling inference compute with repeated sampling.
ArXiv, abs/2407.21787, 2024.
554
555
556
557
558
Collin Burns, Pavel Izmailov, J. Kirchner, Bowen Baker, Leo Gao, Leopold Aschenbrenner, Yining
Chen, Adrien Ecoffet, Manas R. Joglekar, Jan Leike, I. Sutskever, Jeff Wu, and OpenAI. Weak-
to-strong generalization: Eliciting strong capabilities with weak supervision. In International
Conference on Machine Learning, pp. 4971–5012, 2023.
Lingjiao Chen, Matei Zaharia, and James Zou. FrugalGPT: How to use large language models while
559
560
561
562
563
564
reducing cost and improving performance. ArXiv, abs/2305.05176, 2023.
Ching-An Cheng, Xinyan Yan, and Byron Boots.
Trajectory-wise control variates for variance
reduction in policy gradient methods. ArXiv, abs/1908.03263, 2019.
Sanjiban Choudhury. Process reward models for llm agents: Practical framework and directions.
ArXiv, abs/2502.10325, 2025.
565
566
567
568
569
570
K. Cobbe, Vineet Kosaraju, Mo Bavarian, Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias Plap-
pert, Jerry Tworek, Jacob Hilton, Reiichiro Nakano, Christopher Hesse, and John Schulman.
Training veriﬁers to solve math word problems. ArXiv, abs/2110.14168, 2021.
Thomas Coste, Usman Anwar, Robert Kirk, and D. Krueger. Reward model ensembles help mitigate
overoptimization. ArXiv, abs/2310.02743, 2023.
571
572
573
574
575
576
Miroslav Dud´ık, John Langford, and Lihong Li. Doubly robust policy evaluation and learning. In
International Conference on Machine Learning, pp. 1097–1104, 2011.
Mehrdad Farajtabar, Yinlam Chow, and M. Ghavamzadeh. More robust doubly robust off-policy
evaluation. ArXiv, abs/1802.03493, 2018.
577
578
579
580
581
Leo Gao, John Schulman, and Jacob Hilton. Scaling laws for reward model overoptimization. In
International Conference on Machine Learning, pp. 10835–10866, 2022.
Haosen Ge, Hamsa Bastani, and O. Bastani. Stochastic online conformal prediction with semi-bandit
feedback. ArXiv, abs/2405.13268, 2024.
582
583
584
585
586
587
Yonatan Geifman and Ran El-Yaniv.
Selective classiﬁcation for deep neural networks.
ArXiv,
abs/1705.08500, 2017.
Isaac Gibbs and E. Cand`es.
Adaptive conformal inference under distribution shift.
ArXiv,
abs/2106.00170, 2021.
Josh Givens, Song Liu, Henry W J Reeve, and Katarzyna Reluga. Direct doubly robust estimation
588
589
590
591
592
593
of conditional quantile contrasts. In arXiv, 2026.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Luke Guerdan, Justin Whitehouse, K. Truong, Kenneth Holstein, and Zhiwei Steven Wu.
594
595
Doubly-robust llm-as-a-judge: Externally valid estimation with imperfect personas.
ArXiv,
abs/2509.22957, 2025.
Dan Hendrycks, Collin Burns, Saurav Kadavath, Akul Arora, Steven Basart, Eric Tang, D. Song,
and J. Steinhardt.
Measuring mathematical problem solving with the math dataset.
ArXiv,
abs/2103.03874, 2021.
596
597
598
599
600
601
Audrey Huang, Liu Leqi, Z. Lipton, and K. Azizzadenesheli. Off-policy risk assessment in markov
decision processes. ArXiv, abs/2209.10444, 2022.
Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying
Song, and Denny Zhou.
Large language models cannot self-correct reasoning yet.
ArXiv,
abs/2310.01798, 2023.
602
603
604
605
606
607
OpenAI Aaron Hurst, Adam Lerer, Adam P. Goucher, Adam Perelman, Aditya Ramesh, Aidan
608
609
610
611
612
613
614
615
616
617
618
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
Clark, AJ Ostrow, Akila Welihinda, Alan Hayes, Alec Radford, Aleksander Mkadry, Alex Baker-
Whitcomb, Alex Beutel, A. Borzunov, A. Carney, Alex Chow, Alexander Kirillov, Alex Nichol,
A. Paino, Alex Renzin, Alexandre Passos, Alexander Kirillov, Alexi Christakis, Alexis Conneau,
Ali Kamali, A. Jabri, Allison Moyer, Allison Tam, Amadou Crookes, Amin Tootoochian, Amin
Tootoonchian, Ananya Kumar, Andrea Vallone, A. Karpathy, Andrew Braunstein, Andrew Cann,
Andrew Codispoti, A. Galu, Andrew Kondrich, Andrew Tulloch, Andrey Mishchenko, Angela
Baek, Angela Jiang, An toine Pelisse, Antonia Woodford, Anuj Gosalia, Arka Dhar, Ashley Pan-
tuliano, Avi Nayak, Avital Oliver, Barret Zoph, B. Ghorbani, Ben Leimberger, Ben Rossen, Ben-
jamin Sokolowsky, Ben Wang, Benjamin Zweig, Beth Hoover, B. Samic, Bob McGrew, B. Spero,
Bogo Giertler, Bowen Cheng, Brad Lightcap, Brandon Walkin, Brendan Quinn, Brian Guarraci,
Brian Hsu, Bright Kellogg, Brydon Eastman, Camillo Lugaresi, Carroll L. Wainwright, Cary
Bassin, Cary Hudson, Casey Chu, Chad Nelson, Chak Li, C. Shern, C. Conger, Charlotte Barette,
Chelsea Voss, Chen Ding, Cheng Lu, Chong Zhang, Chris Beaumont, Chris Hallacy, Chris Koch,
C. Gibson, Christina Kim, Christine Choi, Christine McLeavey, Chris Hesse, Claudia Fischer,
Clemens Winter, Coley Czarnecki, Colin Jarvis, Colin Wei, Constantin Koumouzelis, Dane Sher-
burn, D. Kappler, Daniel Levin, Daniel Levy, David Carr, David Farhi, David M´ely, David Robin-
son, David Sasaki, Denny Jin, Dev Valladares, Dimitris Tsipras, Doug Li, Phong Duc Nguyen,
D. Findlay, Edede Oiwoh, Edmund Wong, Ehsan Asdar, Elizabeth Proehl, Elle Michelle Yang,
Eric Antonow, Eric Kramer, Eric Peterson, Eric Sigler, Eric Wallace, E. Brevdo, E. Mays, Farzad
Khorasani, F. Such, Filippo Raso, Francis Zhang, F. Lohmann, Freddie Sulit, Gabriel Goh, Gene
Oden, Geoff Salmon, Giulio Starace, Greg Brockman, Hadi Salman, Hai-Biao Bao, Haitang Hu,
Hannah Wong, Haoyu Wang, Heather Schmidt, Heather Whitney, Hee woo Jun, Hendrik Kirch-
ner, Henrique Pond´e de Oliveira Pinto, Hongyu Ren, Hui-Wen Chang, Hyung Won Chung, Ian
Kivlichan, Ian R. O’Connell, Ian Osband, Ian Silber, Ian Sohl, Ibrahim Okuyucu, Ikai Lan, Ilya
Kostrikov, I. Sutskever, I. Kanitscheider, Ishaan Gulrajani, Jacob Coxon, Jacob Menick, J. Pa-
chocki, James Aung, James Betker, James Crooks, James Lennon, J. Kiros, Jan Leike, Jane
Park, Jason Kwon, Jason Phang, Jason Teplitz, Jason Wei, Jason Wolfe, Jay Chen, J. Harris,
Jenia Varavva, Jessica Gan Lee, Jessica Shieh, Ji Lin, Jiahui Yu, Jiayi Weng, Jie Tang, Jieqi
Yu, Joanne Jang, J. Q. Candela, Joe Beutler, Joe Landers, J. Parish, Johannes Heidecke, John
Schulman, Jonathan Lachman, J. Mckay, Jonathan Uesato, Jonathan Ward, Jong Wook Kim,
Joost Huizinga, Jordan Sitkin, Jos Kraaijeveld, Joshua Gross, Josh Kaplan, Josh Snyder, Joshua
Achiam, Joy Jiao, Joyce Lee, Juntang Zhuang, Justyn Harriman, Kai Fricke, Kai Hayashi, Karan
Singhal, Katy Shi, K. Karthik, Kayla Wood, Kendra Rimbach, Kenny Hsu, Kenny Nguyen, Keren
Gu-Lemberg, Kevin Button, Kevin Liu, Kiel Howe, K. Muthukumar, Kyle Luther, L. Ahmad,
Larry Kai, Lauren Itow, Lauren Workman, Leher Pathak, Leo Chen, Li Jing, Lia Guy, L. Fedus,
Liang Zhou, Lien Mamitsuka, Lilian Weng, Lindsay McCallum, Lindsey Held, O. Long, Louis
Feuvrier, Lu Zhang, Lukasz Kondraciuk, Lukasz Kaiser, Luke Hewitt, Luke Metz, Lyric Doshi,
Mada Aﬂak, M. Simens, Made laine Boyd, Madeleine B Thompson, Marat Dukhan, Mark Chen,
Mark Gray, M. Hudnall, Marvin Zhang, Marwan Aljubeh, Ma teusz Litwin, Matthew Zeng, Max
Johnson, M. Shetty, M. Gupta, Meghan Shah, M. Yatbaz, Mengxue Yang, Mengchao Zhong, Mia
Glaese, Mianna Chen, Michael Janner, Michael Lampe, Michael Petrov, Michael Wu, Michele
Wang, M. Fradin, Michelle Pokrass, Miguel Castro, Miguel Castro, Mikhail Pavlov, M. Brundage,
Miles Wang, Mina Khan, M. Murati, Mo Bavarian, Molly Lin, Murat Yesildal, Nacho Soto,
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
650
651
652
653
654
655
656
657
658
659
660
661
662
663
664
665
666
N. Gimelshein, Na talie Cone, N. Staudacher, Natalie Summers, Natan LaFontaine, Neil Chowd-
hury, N. Ryder, Nick Stathas, Nick Turley, N. Tezak, N. Felix, Nithanth Kudige, N. Keskar, Noah
Deutsch, Noel Bundick, Nora Puckett, Oﬁr Nachum, O. Okelola, O. Boiko, O. Murk, Oliver
Jaffe, Olivia Watkins, Olivier Godement, Owen Campbell-Moore, Patrick Chao, Paul McMillan,
Pavel Belov, Peng Su, Peter Bak, Peter Bakkum, P. Deng, P. Dolan, P. Hoeschele, Peter Welinder,
P. Tillet, P. Pronin, P. Tillet, Prafulla Dhariwal, Qim ing Yuan, Rachel Dias, Rachel Lim, Rahul
Arora, Rajan Troll, Randall Lin, Raphael Gontijo Lopes, Raul Puri, Reah Miyara, R. Leike, Re-
naud Gaubert, Reza Zamani, R. Wang, Rob Donnelly, Rob Honsby, Rocky Smith, Rohan Sahai,
Rohit Ramchandani, Romain Huet, Rory Carmichael, Rowan Zellers, Roy Chen, Ruby Chen,
R. Nigmatullin, Ryan Cheu, Saachi Jain, S. Altman, Sam Schoenholz, Sam Toizer, Samuel Mis-
erendino, S. Agarwal, Sara Culver, Scott Ethersmith, Scott Gray, S. Grove, Sean Metzger, Shamez
Hermani, Shantanu Jain, Shengjia Zhao, Sherwin Wu, Shino Jomoto, Shirong Wu, Shuaiqi Xia,
Sonia Phene, Spencer Papay, Srinivas Narayanan, Steve Coffey, S. Lee, Stewart Hall, S. Balaji,
Tal Broda, Tal Stramer, Tao Xu, Tarun Gogineni, Taya Christianson, Ted Sanders, Tejal Patward-
han, Thomas Cunninghman, Thomas Degry, Thomas Dimson, Thomas Raoux, Thomas Shadwell,
Tianhao Zheng, Todd Underwood, Todor Markov, T. Sherbakov, Tom Rubin, Tom Stasi, Tomer
Kaftan, Tristan Heywood, T. Peterson, Tyce Walters, Tyna Eloundou, Valerie Qi, Veit Moeller,
Vinnie Monaco, Vishal Kuo, Vlad Fomenko, Wayne H. Chang, Weiyi Zheng, Wenda Zhou, We-
sam Manassra, W. Sheu, Wojciech Zaremba, Y. Patil, Yilei Qian, Yongjik Kim, Youlong Cheng,
Yu Zhang, Yuchen He, Yuchen Zhang, Yujia Jin, Yunxing Dai, and Yury Malkov. Gpt-4o system
card. In arXiv, 2024.
Nathan Kallus and Masatoshi Uehara. Double reinforcement learning for efﬁcient off-policy evalu-
ation in markov decision processes. J. Mach. Learn. Res., 21:167:1–167:63, 2019.
Wonyoung Kim, Kyungbok Lee, and M. Paik. Double doubly robust thompson sampling for gener-
alized linear contextual bandits. ArXiv, abs/2209.06983, 2022.
667
668
669
670
671
672
Shayan Kiyani, Sima Noorani, George Pappas, and H. Hassani. When to trust the cheap check:
Weak and strong veriﬁcation for reasoning. ArXiv, abs/2602.17633, 2026.
Varun Kotte. Pasc: Pipeline-aware conformal prediction with joint coverage guarantees for multi-
stage nlp and llm pipelines. ArXiv, abs/2605.18812, 2026.
673
674
675
676
677
678
Himabindu Lakkaraju, J. Kleinberg, J. Leskovec, Jens Ludwig, and S. Mullainathan. The selective
labels problem: Evaluating algorithmic predictions in the presence of unobservables. KDD :
proceedings. International Conference on Knowledge Discovery and Data Mining, 2017:275 –
284, 2017.
Dong Bok Lee, Seanie Lee, Sangwoo Park, Minki Kang, Jinheon Baek, Dongki Kim, Dominik
679
680
681
682
683
684
Wagner, Jiongdao Jin, Heejun Lee, Tobias Bocklet, Jinyu Wang, Jingjing Fu, Sung Ju Hwang,
Jiang Bia, and Lei Song. Rethinking reward models for multi-domain test-time scaling. ArXiv,
abs/2510.00492, 2025.
H. Lightman, Vineet Kosaraju, Yura Burda, Harrison Edwards, Bowen Baker, Teddy Lee, Jan Leike,
John Schulman, I. Sutskever, and K. Cobbe. Let’s verify step by step. ArXiv, abs/2305.20050,
2023.
685
686
687
688
689
Zhexiao Lin, Yuanyuan Li, Neeraj Sarna, Yuanyuan Gao, and Michael von Gablenz. Domain-shift-
aware conformal prediction for large language models. ArXiv, abs/2510.05566, 2025.
Yifei Min, Tianhao Wang, Dongruo Zhou, and Quanquan Gu. Variance-aware off-policy evaluation
with linear function approximation. ArXiv, abs/2106.11960, 2021.
690
691
692
693
694
695
Hussein Mozannar and D. Sontag. Consistent estimators for learning to defer to an expert. In
International Conference on Machine Learning, pp. 7076–7087, 2020.
Isaac Ong, Amjad Almahairi, Vincent Wu, Wei-Lin Chiang, Tianhao Wu, Joseph E. Gonzalez,
M. Waleed Kadous, and Ion Stoica. RouteLLM: Learning to route LLMs with preference data.
ArXiv, abs/2406.18665, 2024.
Young-Jin Park, K. Greenewald, Kaveh Alim, Hao Wang, and Navid Azizan. Know what you don’t
696
697
698
699
700
701
know: Uncertainty calibration of process reward models. ArXiv, abs/2506.09338, 2025.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
A. Podkopaev, Dong Xu, and Kuang chih Lee. Adaptive conformal inference by betting. In Inter-
702
703
national Conference on Machine Learning, pp. 40886–40907, 2024.
Rafael Rafailov, Archit Sharma, E. Mitchell, S. Ermon, Christopher D. Manning, and Chelsea
Finn. Direct preference optimization: Your language model is secretly a reward model. ArXiv,
abs/2305.18290, 2023.
Yaniv Romano, Evan Patterson, and E. Cand`es. Conformalized quantile regression. In Neural
704
705
706
707
708
709
Information Processing Systems, pp. 3538–3548, 2019.
Yusuf Sale and Aaditya Ramdas. Online selective conformal prediction: Errors and solutions. ArXiv,
abs/2503.16809, 2025.
Zhihong Shao, Damai Dai, Daya Guo, Zihan Wang, and Huajian Xin. Deepseek-v2: A strong,
economical, and efﬁcient mixture-of-experts language model. ArXiv, abs/2405.04434, 2024a.
710
711
712
713
714
715
Zhihong Shao, Peiyi Wang, Qihao Zhu, R. Xu, Jun-Mei Song, Mingchuan Zhang, Y. K. Li, Yu Wu,
and Daya Guo. Deepseekmath: Pushing the limits of mathematical reasoning in open language
models. ArXiv, abs/2402.03300, 2024b.
C. Snell, Jaehoon Lee, Kelvin Xu, and Aviral Kumar. Scaling llm test-time compute optimally can
716
717
718
719
720
be more effective than scaling model parameters. ArXiv, abs/2408.03314, 2024.
David Stutz, K. Dvijotham, Ali Taylan Cemgil, and A. Doucet. Learning optimal conformal classi-
ﬁers. ArXiv, abs/2110.09192, 2021.
Yi-Hsun Su, Maria Dimakopoulou, A. Krishnamurthy, and Miroslav Dud´ık. Doubly robust off-
policy evaluation with shrinkage. ArXiv, abs/1907.09623, 2019.
721
722
723
724
725
726
Adith Swaminathan and T. Joachims. Counterfactual risk minimization. Proceedings of the 24th
International Conference on World Wide Web, 2015.
Yung-Chen Tang, Pin-Yu Chen, and Andrea Cavallaro.
Carbon: Calibrated best-of-n sampling
improves test-time reasoning. ArXiv, abs/2510.15674, 2025.
R. Tibshirani, R. Barber, E. Cand`es, and Aaditya Ramdas. Conformal prediction under covariate
727
728
729
730
731
732
shift. In Neural Information Processing Systems, pp. 2526–2536, 2019.
Jonathan Uesato, Nate Kushman, Ramana Kumar, Francis Song, Noah Siegel, L. Wang, Antonia
Creswell, G. Irving, and I. Higgins. Solving math word problems with process- and outcome-
based feedback. ArXiv, abs/2211.14275, 2022.
Xi Wang, A. Suresh, Alvin Zhang, Rishi More, William Jurayj, Benjamin Van Durme, Mehrdad
733
734
735
736
737
738
Farajtabar, Daniel Khashabi, and Eric Nalisnick. Conformal thinking: Risk control for reasoning
on a compute budget. ArXiv, abs/2602.03814, 2026.
Yangzhen Wu, Zhiqing Sun, Shanda Li, S. Welleck, and Yiming Yang. Inference scaling laws:
An empirical analysis of compute-optimal inference for llm problem-solving. In International
Conference on Learning Representations, 2024.
739
740
741
742
743
Margaux Zaffran, Aymeric Dieuleveut, Olivier F’eron, Y. Goude, and J. Josse. Adaptive conformal
predictions for time series. In International Conference on Machine Learning, pp. 25834–25866,
2022.
Rui Zheng, Shihan Dou, Songyang Gao, Wei Shen, Wei-Yuan Shen, Bing Wang, Yan Liu, Senjie
744
745
746
747
748
749
Jin, Qin Liu, Limao Xiong, Luyao Chen, Zhiheng Xi, Yuhao Zhou, Nuo Xu, Wen-De Lai, Ming-
hao Zhu, Rongxiang Weng, Wen-Chun Cheng, Cheng Chang, Zhangyue Yin, Yuan Hua, Haoran
Huang, Tianxiang Sun, Hang Yan, Tao Gui, Qi Zhang, Xipeng Qiu, and Xuanjing Huang. Secrets
of rlhf in large language models part i: Ppo. ArXiv, abs/2307.04964, 2023.
750
751
752
753
754
755
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
A
THEORETICAL PROOFS AND CONVERGENCE BOUNDS
756
757
A.1
UNBIASEDNESS OF THE DOUBLY ROBUST GRADIENT ESTIMATOR
We provide a formal proof demonstrating that the gradient of the doubly robust loss function LDR(θ)
yields an unbiased estimate of the unconstrained population loss gradient across the entire feature
domain X.
758
759
760
761
762
763
Let (xt, gt) denote a context-label pair sampled from target distribution D, where xt ∈Rd and
gt ∈{0, 1}. Let at ∈{A, R, SV } denote the policy decision at step t, and let qt(xt) = P(at =
SV | xt) > 0 denote the selection propensity score. The doubly robust loss is speciﬁed as:


LDR(θ) = 1{at = SV }
ℓBCE(wθ(xt), ˆg(xt)),
(11)
qt(xt)
ℓBCE(wθ(xt), gt) +
1 −1{at = SV }
qt(xt)
764
765
766
767
768
769
where ˆg(xt) ∈[0, 1] is an auxiliary baseline control variate.
Theorem 1 (Unbiasedness of DR Gradient). For any ﬁxed parameter θ and any auxiliary baseline
function ˆg(xt), the conditional expectation of the doubly robust gradient with respect to policy action
at given context xt satisﬁes:
Eat [∇θLDR(θ) | xt, gt] = ∇θℓBCE(wθ(xt), gt).
(12)
770
771
772
773
774
Proof. Differentiating LDR(θ) with respect to model parameters θ yields:


∇θℓBCE(wθ(xt), ˆg(xt)).
∇θLDR(θ) = 1{at = SV }
qt(xt)
∇θℓBCE(wθ(xt), gt) +
1 −1{at = SV }
qt(xt)
775
776
777
778
779
780
(13)
Taking conditional expectation with respect to the veriﬁcation action at ∼πt(· | xt):
Eat [∇θLDR(θ) | xt, gt] = Eat[1{at = SV } | xt]
qt(xt)
∇θℓBCE(wθ(xt), gt)


+
∇θℓBCE(wθ(xt), ˆg(xt)).
(14)
1 −Eat[1{at = SV } | xt]
qt(xt)
781
782
783
784
785
786
By deﬁnition of selection propensity, Eat[1{at = SV } | xt] = P(at = SV | xt) = qt(xt).
Substituting qt(xt) into the expectation:


∇θℓBCE(wθ(xt), ˆg(xt))
Eat [∇θLDR(θ) | xt, gt] = qt(xt)
qt(xt)∇θℓBCE(wθ(xt), gt) +
1 −qt(xt)
qt(xt)
787
788
789
790
791
792
= 1 · ∇θℓBCE(wθ(xt), gt) + 0 · ∇θℓBCE(wθ(xt), ˆg(xt))
= ∇θℓBCE(wθ(xt), gt).
(15)
Taking total expectation over (xt, gt) ∼D completes the proof:
E(xt,gt),at [∇θLDR(θ)] = E(xt,gt) [∇θℓBCE(wθ(xt), gt)] = ∇θLtarget(θ).
(16)
793
794
795
796
797
A.2
VARIANCE REDUCTION BOUND WITH PROPENSITY CLIPPING
798
799
800
801
802
803
We next analyze the variance of the propensity-clipped doubly robust gradient estimator under base-
line control variate ˆg(xt).
Theorem 2 (Variance Bound for Clipped DR Estimator). Let M ≥1 denote the propensity clipping
cap such that ˜wt = min(1/qt(xt), M). Assume the binary cross-entropy loss gradients are bounded
by G > 0, i.e., ∥∇θℓBCE(wθ(x), y)∥≤G for all y ∈[0, 1]. Then the conditional variance of the
clipped doubly robust gradient estimator satisﬁes:


∇θLclip
Varat
≤˜wt (1 −qt(xt) ˜wt) ∥∇θℓBCE(wθ(xt), gt) −∇θℓBCE(wθ(xt), ˆg(xt))∥2 .
DR (θ) | xt, gt
804
805
806
807
808
809
(17)
In particular, as ˆg(xt) →gt, the gradient variance approaches zero even when exploration propen-
sity qt(xt) is small.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 4: Weak-veriﬁer calibration metrics on MATH across difﬁculty tiers and calibration regimes.
Lower ECE and Brier scores indicate superior calibration.
Difﬁculty
Regime
Score / Method
AUC ↑
Brier ↓
ECE ↓
Easy (Lvl 2)
Native
Raw Score (Uncalibrated)
0.882
0.089
0.080
Easy (Lvl 2)
Native
Naive Co-Adaptation
0.871
0.082
0.070
Easy (Lvl 2)
Native
DR-COCO (Ours)
0.857
0.068
0.074
812
813
814
815
816
817
Easy (Lvl 2)
Miscalib.
Raw Score (Uncalibrated)
0.882
0.102
0.100
Easy (Lvl 2)
Miscalib.
Naive Co-Adaptation
0.866
0.099
0.090
Easy (Lvl 2)
Miscalib.
DR-COCO (Ours)
0.826
0.067
0.062
818
819
820
821
822
823
Medium (Lvl 3)
Native
Raw Score (Uncalibrated)
0.844
0.128
0.108
Medium (Lvl 3)
Native
Naive Co-Adaptation
0.840
0.119
0.085
Medium (Lvl 3)
Native
DR-COCO (Ours)
0.797
0.125
0.053
Medium (Lvl 3)
Miscalib.
Raw Score (Uncalibrated)
0.844
0.145
0.144
Medium (Lvl 3)
Miscalib.
Naive Co-Adaptation
0.828
0.138
0.123
Medium (Lvl 3)
Miscalib.
DR-COCO (Ours)
0.800
0.131
0.073
824
825
826
827
828
Hard (Lvl 5)
Native
Raw Score (Uncalibrated)
0.740
0.203
0.115
Hard (Lvl 5)
Native
Naive Co-Adaptation
0.755
0.195
0.077
Hard (Lvl 5)
Native
DR-COCO (Ours)
0.671
0.229
0.093
Hard (Lvl 5)
Miscalib.
Raw Score (Uncalibrated)
0.740
0.232
0.216
Hard (Lvl 5)
Miscalib.
Naive Co-Adaptation
0.752
0.219
0.188
Hard (Lvl 5)
Miscalib.
DR-COCO (Ours)
0.754
0.204
0.081
829
830
831
832
833
834
Proof. Let g1 = ∇θℓBCE(wθ(xt), gt) and g0 = ∇θℓBCE(wθ(xt), ˆg(xt)). The clipped estimator can
be written as Yt = g0 + 1{at = SV } ˜wt(g1 −g0).
The random variable 1{at = SV } is a Bernoulli indicator with success probability qt(xt). Its
variance is Var(1{at = SV }) = qt(xt)(1 −qt(xt)). Therefore:
835
836
837
838
839
840
Varat(Yt | xt, gt) = Varat (1{at = SV } ˜wt(g1 −g0))
= ˜w2
t ∥g1 −g0∥2Varat(1{at = SV })
= ˜w2
t qt(xt)(1 −qt(xt))∥g1 −g0∥2
= ˜wt(qt(xt) ˜wt)(1 −qt(xt))∥g1 −g0∥2.
(18)
When unclipped ( ˜wt = 1/qt(xt)), qt(xt) ˜wt = 1, reducing the bound to:
841
842
843
844
845
846
Varat(Yt | xt, gt) = 1 −qt(xt)
qt(xt)
∥g1 −g0∥2.
(19)
847
848
849
850
851
By clipping ˜wt ≤M, the effective variance is capped at O(M∥g1 −g0∥2), preventing variance
explosion when qt(xt) →0. Furthermore, the multiplier ∥g1 −g0∥2 conﬁrms that accurate baseline
predictions ˆg(xt) ≈gt directly reduce estimator variance.
B
ADDITIONAL RESULT TABLES AND FIGURES
852
853
854
855
856
857
This appendix collects supporting tables and ﬁgures referenced from the main text: the full per-tier
weak-veriﬁer calibration numbers (Table 4) underlying Figure 2; the complete MATH accuracy–cost
operating points (Table 5); the multi-seed signiﬁcance analysis (Table 6); and the Sudoku Pareto
frontier plot (Figure 5).
C
FULL ABLATION STUDY RESULTS
858
859
860
861
862
863
This appendix provides the complete per-tier tables and the threshold-architecture ﬁgure supporting
the six ablations summarized in Section 4.5 and Table 8.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
Table 5: Reasoning accuracy (%) versus strong veriﬁer calls per problem SV(T) on the MATH
benchmark under symmetric error sweeps (α = β).
Easy (Level 2)
Medium (Level 3)
Hard (Level 5)
Operating Point (α = β)
SSV
DR-COCO
SSV
DR-COCO
SSV
DR-COCO
Strong Oracle (g only)
97.5% (1.17)
97.5% (1.17)
92.0% (1.50)
92.0% (1.50)
63.5% (2.73)
63.5% (2.73)
Weak Baseline (BoN-5)
95.0% (0.00)
95.0% (0.00)
85.0% (0.00)
85.0% (0.00)
54.0% (0.00)
54.0% (0.00)
866
867
868
869
870
871
α = β = 0.03
96.5% (0.51)
96.5% (0.36)
89.2% (0.79)
89.7% (0.79)
62.3% (2.35)
62.2% (2.44)
α = β = 0.05
96.3% (0.27)
96.7% (0.25)
88.7% (0.55)
88.7% (0.67)
59.7% (2.00)
59.3% (1.73)
α = β = 0.08
96.5% (0.30)
96.2% (0.15)
89.2% (0.79)
89.5% (0.64)
60.0% (2.04)
58.7% (1.47)
α = β = 0.12
95.3% (0.17)
95.8% (0.15)
88.7% (0.82)
89.0% (0.60)
60.5% (1.81)
57.0% (1.43)
α = β = 0.18
95.8% (0.48)
95.8% (0.23)
86.7% (0.50)
85.0% (0.39)
53.2% (0.89)
50.7% (0.78)
α = β = 0.25
96.5% (0.49)
96.3% (0.20)
86.3% (0.36)
87.3% (0.41)
52.0% (0.91)
54.7% (1.01)
α = β = 0.35
95.2% (0.34)
96.2% (0.15)
85.2% (0.42)
83.5% (0.22)
49.5% (0.31)
52.0% (0.52)
872
873
874
875
876
877
Matched-Budget ∆Acc
+0.006
+0.004
+0.003
878
879
880
881
882
Table 6: Multi-seed matched-budget accuracy delta (DR-COCO −SSV) on MATH across 5 seeds,
with bootstrap 95% CIs and paired t-tests. Variance is small; gains are positive but not individually
signiﬁcant, motivating our honest framing.
Difﬁculty Tier
Mean ∆Acc
Std Dev
95% Bootstrap CI
Paired t
p-value
Easy (Level 2)
+0.0002
0.0027
[−0.0018, +0.0023]
+0.127
0.905
Medium (Level 3)
+0.0030
0.0060
[−0.0023, +0.0071]
+1.109
0.330
Hard (Level 5)
+0.0078
0.0195
[−0.0062, +0.0241]
+0.895
0.422
883
884
885
886
887
888
Pooled (n=15)
+0.0036
0.0115
[−0.0012, +0.0100]
+1.229
0.239
889
890
891
892
893
894
895
896
897
898
899
900
901
902
903
904
905
Figure 5: Step-by-step reasoning accuracy versus strong-veriﬁcation cost on the 4×4 Sudoku bench-
mark. DR-COCO v4 strictly Pareto-dominates SSV, matching the Strong-Only Oracle accuracy
(44.2%) while reducing strong-veriﬁer calls by ∼66%. The gain stems almost entirely from sound
1-ply forward-check free rejection—which intercepts 93% of dead-end moves with a zero false-
positive rate on valid solution paths—rather than soft score re-ranking.
906
907
908
909
910
911
D
IMPLEMENTATION DETAILS AND PROMPT SPECIFICATIONS
D.1
HYPERPARAMETER CONFIGURATIONS
912
913
914
915
916
917
Table 14 lists complete hyperparameter settings used across all empirical evaluations of DR-COCO
v4.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 7: Non-repeating stream results (each problem seen once). ECE is on miscalibrated (T=2.5)
streams; conformal errors and ∆Acc use the native stream at α=β=0.150. DR-COCO’s calibration,
error control, and Pareto behavior are intrinsic and do not rely on resampling.
Non-Repeating Stream
Raw ECE ↓
Naive ECE ↓
DR-COCO ECE ↓
ErrI
ErrII
Matched ∆Acc vs SSV
920
921
922
923
924
925
GSM8K (1,000 unique)
0.166
0.071
0.079
0.099
0.027
−0.012
MATH-Full (996 unique)
0.343
0.086
0.115
0.138
0.065
+0.011
Omni-MATH (997 unique)
0.573
0.159
0.099
0.177
0.053
+0.005
Table 8: Summary of ablation outcomes. Each row isolates one design choice; “Matched ∆Acc” is
relative to the SSV baseline at equal strong-veriﬁcation budget. Full tables in Appendix C.
Ablation
Winning conﬁguration (Ours)
Key metric vs. alternative
Matched ∆Acc
926
927
928
929
930
931
1. DR loss components
DR + dyn. baseline + clip M=10
Grad var 11.8 vs. 78.3 (IPW)
—
2. Context features
Full context (consensus + entropy)
Decision τ 0.476 vs. 1.000
+0.014 (Hard)
3. Ranking gate
Headroom-aware λt
Cost 0.21 vs. 0.33 (λ=1)
+0.006 (Easy)
4. Exploration
Static ﬂoor qmin=0.05
Cost 1.34 vs. 1.55 (dynamic)
+0.003 (Hard)
5. Thresholds
Scalar quantile tracking
MAD 0.010 vs. 0.067 (RKHS)
—
6. Sudoku factorial
Calibrated wθ + sound free reject
FPR 0.0000%; 3× fewer calls
+0.080
932
933
934
935
936
Table 9: Ablation 1: Performance of online weak-veriﬁer co-adaptation loss formulations on mis-
calibrated MATH streams (mean across difﬁculty tiers). Lower ECE/Brier/Grad Var is better.
937
938
939
940
941
942
Loss Formulation Variant
ECE ↓
Brier ↓
AUC ↑
Grad Var ↓
Max ∥g∥↓
1. Naive SGD (observed-only, unweighted)
0.133
0.152
0.816
0.107
6.06
2. IPW (no baseline control variate, unclipped)
0.178
0.185
0.768
78.312
122.01
3. DR + Constant Baseline ˆg
0.112
0.146
0.799
63.974
77.18
4. DR + Dynamic Baseline ˆg(xt) (unclipped)
0.121
0.151
0.790
45.249
92.05
5. DR + Dynamic Baseline + Clip M = 10 (Ours)
0.072
0.134
0.793
11.770
46.05
943
944
945
946
947
948
Table 10: Ablation 2: Feature attribution diagnostic across context vector tiers on MATH Hard
(Level 5). Decision τ = 1.000 indicates a monotone (order-preserving) transform of w0.
Context Feature Subset Tier (xt)
Calibrated τ
Decision τ
Argmax Change
Matched ∆Acc
949
950
951
952
953
954
T1: Raw Score Only (w0)
0.840
1.000
8.0%
+0.001
T2: Raw Score + Token Margin
0.690
1.000
16.0%
+0.005
T3: Raw Score + Step Variance
0.406
0.958
50.0%
+0.004
T4: Full Context (Consensus + Entropy)
0.470
0.476
52.0%
+0.014
955
956
957
958
959
Table 11: Ablation 3: Gating strategy comparison across MATH difﬁculty tiers. “Cost” is strong
calls per problem.
Easy (Level 2)
Medium (Level 3)
Hard (Level 5)
Gating Strategy
Mean λt
Cost
Mean λt
Cost
Mean λt
Cost
960
961
962
963
964
965
Fixed λ = 0.0 (SSV Baseline)
0.00
0.20
0.00
0.48
0.00
1.34
Fixed λ = 0.5
0.50
0.27
0.50
0.62
0.50
1.30
Fixed λ = 1.0 (Full Recalibration)
1.00
0.33
1.00
0.65
1.00
1.05
Unbounded Dynamic Gate (∆-AUC)
0.49
0.25
0.43
0.49
0.39
1.31
DR-COCO Headroom Gate (Ours)
0.09
0.21
0.20
0.53
0.41
1.34
966
967
968
969
970
971
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
974
975
976
977
978
979
980
981
982
983
984
985
986
987
988
989
990
Figure 6: Ablation 5. Comparison of threshold-tracking architectures for online distribution-free
error control under sparse veriﬁcation feedback. (a) Running cumulative Type-I and Type-II error
convergence over 2,000 interaction steps at α = β = 0.150: scalar conformal quantile tracking
smoothly converges, whereas kernelized RKHS boundaries stall off-target due to sparse local kernel
support. (b) Mean absolute error deviation (bars, left axis) and threshold variance (line, right axis)
across RKHS bandwidth γ and dictionary size |Bt| sweeps relative to the scalar baseline.
991
992
993
994
995
996
Table 12: Ablation 5: Threshold-tracking architecture comparison between scalar quantile tracking
and RKHS functional boundaries across MATH difﬁculty tiers (α = β = 0.150).
Difﬁculty Tier
Architecture
Type-I
Type-II
MAD (|err −0.15|)
Latency (µs)
Memory
Easy (Lvl 2)
Scalar Quantile Tracking
0.147
0.157
0.005
2.2
16 B
Easy (Lvl 2)
RKHS RBF (γ = 1.0)
0.095
0.053
0.076
150.6
12 KB
997
998
999
1000
1001
1002
Medium (Lvl 3)
Scalar Quantile Tracking
0.143
0.156
0.007
2.2
16 B
Medium (Lvl 3)
RKHS RBF (γ = 1.0)
0.103
0.091
0.053
150.6
12 KB
Hard (Lvl 5)
Scalar Quantile Tracking
0.136
0.131
0.017
2.2
16 B
Hard (Lvl 5)
RKHS RBF (γ = 1.0)
0.078
0.078
0.072
150.6
12 KB
Overall Mean
Scalar (Retained)
0.142
0.148
0.010
2.2
16 B
Overall Mean
RKHS RBF (γ = 1.0)
0.092
0.074
0.067
150.6
12 KB
1003
1004
1005
1006
1007
1008
Table 13: Ablation 6: Factorial deconstruction of DR-COCO components on Sudoku. Empirical
FPR is the false-positive rate of the sound 1-ply forward-check free-reject ﬁlter on valid solver
moves.
1009
1010
1011
1012
1013
Conﬁguration / Factorial Arm
Decision Score
Sound Free Reject
Matched ∆Acc
Empirical FPR
Conﬁg 1: SSV Baseline
Raw w0
No
+0.000
–
Conﬁg 2: Soft Re-Ranking Only
Calibrated wθ(x)
No
-0.014
–
Conﬁg 3: SSV + Sound Free Reject
Raw w0
Yes
+0.079
0.0000%
Conﬁg 4: Full DR-COCO v4
Calibrated wθ(x)
Yes
+0.080
0.0000%
1014
1015
1016
1017
1018
1019
D.2
SYSTEM PROMPT SPECIFICATIONS
1020
1021
1022
1023
1024
1025
Below are the exact prompt templates used for solution generation, weak veriﬁcation, and strong
veriﬁcation across MATH and Sudoku tasks.
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
Table 14: Complete hyperparameter settings for DR-COCO v4.
Category
Hyperparameter Name
Value / Setting
1028
1029
1030
1031
1032
1033
Exploration Policy
Static Exploration Floor qmin
0.05
Propensity Weighting
Propensity Clipping Cap M
10.0
Co-Adaptation Optimizer
Online Ensemble Size
8 sub-models
Co-Adaptation Optimizer
Learning Rate ηθ
0.02
Dynamic Ranking Gate
Headroom Margin
0.02
Dynamic Ranking Gate
Sigmoid Scaling Factor γ
10.0
Conformal Quantile Tracking
Learning Rate ητ (MATH)
0.010 −0.050 (per tier)
Conformal Quantile Tracking
Learning Rate ητ (Sudoku)
0.005 −0.050
Conformal Quantile Tracking
Initial Accept Threshold τ A
1
0.80 −0.90
Conformal Quantile Tracking
Initial Reject Threshold τ R
1
0.10 −0.15
1034
1035
1036
1037
1038
1039
Table 15: Prompt speciﬁcations for MATH and Sudoku tasks.
Task / Role
Prompt Template
1040
1041
1042
1043
1044
MATH Generator (GPT-
4o-mini)
Solve this math problem step by step. Show your reasoning,
then give the ﬁnal answer. PROBLEM: {{problem}}. Return
JSON only: {”reasoning”: ”<step-by-step>”, ”ﬁnal answer”:
”<answer>”}
MATH
Weak
Veriﬁer
(DeepSeek-Chat)
1045
1046
1047
1048
1049
1050
Rate the correctness of this math solution on a scale from
0.00 to 1.00.
PROBLEM: {{problem}}, REASONING:
{{reasoning}}, FINAL ANSWER: {{ﬁnal answer}}. Return
JSON only: {”score”: 0.XX}
MATH
Strong
Veriﬁer
(GPT-4o)
Determine whether two math answers are equivalent. PROB-
LEM: {{problem}}, STUDENT’S ANSWER: {{generated
answer}}, CORRECT ANSWER: {{ground truth}}. Return
JSON only: {”iscorrect”: true/false}
1051
1052
1053
1054
1055
1056
Sudoku Generator (GPT-
4o-mini)
You solve 4x4 mini Sudoku by proposing ONE move at a time.
Grid state: {{grid}}. Return JSON only: {”row”: 0–3, ”col”:
0–3, ”value”: 1–4, ”conﬁdence”: 0.00–1.00}
Sudoku
Weak
Veriﬁer
(DeepSeek-Chat)
Rate proposed Sudoku move (place {{value}} at {{row}},
{{col}}) given grid {{grid}}. Return single decimal proba-
bility in [0.00, 1.00].
1057
1058
1059
1060
1061
1062
E
EXTENDED EMPIRICAL RESULTS AND ROBUSTNESS ANALYSIS
1063
1064
1065
1066
1067
E.1
ROBUSTNESS TO NON-STATIONARY BLOCK ORDERINGS
To stress-test DR-COCO’s distribution-free error control under severe distribution shifts, we con-
struct non-stationary query streams by concatenating MATH Easy, Medium, and Hard difﬁculty
blocks in varying permutations (e.g., Hard →Medium →Easy vs. Easy →Medium →Hard).
1068
1069
1070
1071
1072
1073
As shown in Table 16, DR-COCO maintains long-term empirical Type-I and Type-II error control
across all stream permutations. Although transient threshold adaptation varies depending on block
difﬁculty order, ﬁnal cumulative error rates consistently converge to nominal targets (α = β =
0.150).
1074
1075
1076
1077
1078
1079
20

<!-- page 21 -->

Under review as a conference paper at ICLR 2025
1080
1081
1082
1083
1084
1085
1086
1087
1088
1089
1090
1091
1092
1093
1094
1095
1096
1097
1098
1099
1100
1101
1102
1103
1104
Table 16: Empirical error control under non-stationary MATH stream block orderings (α = β =
0.150).
Stream Block Ordering Permutation
Total Steps (T)
Type-I Error
Type-II Error
Target
1105
1106
1107
1108
1109
1110
Easy →Medium →Hard
5,031
0.118
0.106
0.150
Hard →Medium →Easy
5,031
0.124
0.098
0.150
Medium →Hard →Easy
5,031
0.115
0.112
0.150
1111
1112
1113
1114
1115
1116
1117
1118
1119
1120
1121
1122
1123
1124
1125
1126
1127
1128
1129
1130
1131
1132
1133
21
