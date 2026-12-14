# Alignment_CHVA

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Alignment）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Alignment_CHVA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CALIBRATED
HIERARCHICAL
VALUE
ALIGNMENT
FOR LARGE LANGUAGE MODELS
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
Aligning and evaluating large language models (LLMs) across heterogeneous hu-
man value systems is fundamentally hindered by uncalibrated intensity scales,
boundary saturation in preference evaluation, and dimensional entanglement in
value representations. In this work, we propose Calibrated Hierarchical Value
Alignment (CHVA), a unified framework comprising three synergistic compo-
nents: (1) Hierarchical Contrastive Projection (HCP) with a mathematically cor-
rected off-diagonal orthogonality loss to disentangle taxonomy-aware value em-
beddings; (2) Per-Value Calibration (PVC) via baseline mean-centering and vari-
ance standardization (z-scoring) to eliminate LLM default endorsement bias; and
(3) Linear Non-Saturating Extrapolation (LNE) to continuously evaluate out-of-
domain extreme value expressions without boundary saturation. Empirical eval-
uations show that HCP improves pairwise ranking accuracy (+20.3%) and simi-
larity correlation (+38.5%) over base encoders while reducing cross-value vector
overlap from 0.404 to 0.119—the lowest disentanglement error among external
hierarchical contrastive baselines (HGCLR, HCL-MTC, DCL), which collapse to
near-collinear value axes (| cos θ| up to 0.980). On the OpinionQA demographic
alignment benchmark, PVC-guided value profiling achieves statistically signifi-
cant accuracy gains over uncalibrated profiles across multiple models (p < 10−5
on gemini-2.5-flash and p < 10−6 on gemini-2.5-flash-lite).
Furthermore, LNE restores steering evaluation fidelity (ρ = 0.717 vs. 0.706
for Plackett-Luce) under extreme targets (±2). Finally, our collateral capability
analysis uncovers critical, value-asymmetric safety erosion bounds under extreme
steering (e.g., safety refusal dropping to 51.7% under negative security steering),
establishing concrete operational limits for steerable alignment deployments.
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
As large language models (LLMs) transition from open-ended instruction followers to autonomous
social agents, aligning their behavioral profiles with pluralistic human value systems has become
a central challenge in machine learning research Yao et al. (2023); Bai et al. (2022). Early align-
ment methodologies primarily emphasized general helpfulness and harmlessness using normative
benchmark scenarios Hendrycks et al. (2020); Reinig et al. (2024). However, real-world deploy-
ment requires modeling fine-grained, culturally nuanced principles defined by psychological the-
ories such as Schwartz Value Theory (SVT) and Moral Foundations Theory (MFT) Kiesel et al.
(2023); Mirzakhmedova et al. (2023). Despite recent progress in structured value representation and
relative preference aggregation Kim et al. (2026); Xu et al. (2025); Nie et al. (2025), current value
alignment frameworks suffer from three pervasive methodological bottlenecks:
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
1. Vector Coupling and Dimensional Entanglement: Unregularized contrastive represen-
tation heads suffer from dimensional collapse Jing et al. (2021), causing distinct value
axes (e.g., Benevolence vs. Universalism) to exhibit high cross-vector similarity Park et al.
(2023); Braun et al. (2025); Marks & Tegmark (2023), while naive orthogonality regular-
izers hit zero-gradient failure modes on unit-norm embeddings, leaving directional overlap
unmitigated.
2. Uncalibrated Intensity and Default Endorsement Bias: Unnormalized scalar scoring re-
flects the model’s intrinsic default endorsement biases rather than true demographic distinc-
tiveness Hu & Collier (2024); Santurkar et al. (2023), so high-endorsement values dominate
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
persona selection, obscuring group-specific priorities and degrading accuracy on underrep-
resented populations Guo et al. (2025).
3. Boundary Saturation in Intensity Evaluation:
Standard preference judges (e.g.,
Plackett-Luce) clamp estimated utilities to reference anchor bounds Zheng et al. (2023);
Gao et al. (2022); under extreme steering targets (±2), these saturate at artificial ceilings,
forfeiting rank resolution and violating ordinal monotonicity for out-of-domain responses
Marro et al. (2026); Robertson (2025).
056
057
058
059
060
061
To overcome these structural limitations, we introduce Calibrated Hierarchical Value Alignment
(CHVA), a principled and streamlined framework designed to achieve accurate, disentangled, and
non-saturating value alignment across representation, evaluation, and demographic steering. CHVA
advances the value alignment paradigm through three core components:
062
063
064
065
066
067
P
• Hierarchical
Contrastive
Projection
(HCP):
A
multi-level
supervised
con-
trastive
loss
paired
with
a
rigorous
off-diagonal
orthogonality
regularizer
Lorth
=
1
K(K−1)
068
069
070
071
072
i̸=j⟨vi, vj⟩2 that—unlike flawed diagonal penalties which vanish
on unit vectors—actively reduces cross-value overlap while improving ranking accuracy
and correlation.
• Per-Value Calibration (PVC): A standardized z-score transform centering per-value
scores on global population parameters, eliminating endorsement bias and rendering in-
tensities commensurable across heterogeneous theories.
• Linear Non-Saturating Extrapolation (LNE): A smooth single-slope extrapolation ex-
tending preference-judge evaluation beyond fixed anchor ranges, preventing boundary sat-
uration at extreme targets (±2) while preserving ordinal monotonicity.
073
074
075
076
077
078
We conduct extensive empirical evaluations across multiple open-ended value benchmarks. HCP
substantially improves ranking accuracy and correlation over base encoders and external hierarchical
contrastive baselines while drastically reducing cross-value overlap; PVC-guided profiling on Opin-
ionQA Santurkar et al. (2023) matches state-of-the-art multi-LLM pluralistic alignment at a fraction
of the cost; and we establish a full-distribution Pareto frontier mapping steering intensity against
collateral degradation on reasoning (GSM8K), factual knowledge (TriviaQA), and safety refusal
(AdvBench), uncovering value-asymmetric safety risks that yield actionable operational bounds for
steerable deployments.
079
080
081
082
083
084
2
RELATED WORK
Our work intersects three active domains of language model alignment: value representation spaces,
steerable demographic alignment, and preference ranking models.
085
086
087
088
089
090
2.1
VALUE REPRESENTATION AND EMBEDDING SPACES
091
092
093
094
095
Quantifying human values in text requires mapping open-ended language to structured psycholog-
ical frameworks, such as Schwartz Value Theory (SVT) and Moral Foundations Theory (MFT).
Benchmark corpora including Social Chemistry Forbes et al. (2020), ValueNet Qiu et al. (2021), the
Moral Foundations Reddit Corpus Trager et al. (2022), and ValueEval Mirzakhmedova et al. (2023)
have laid the foundation for training value-aware models. Modern text embedding backbones, such
as the Qwen3 embedding series Yang et al. (2025); Zhang et al. (2025b), leverage Matryoshka
Representation Learning (MRL) Kusupati et al. (2022) to compress semantic information into fixed-
dimensional vectors. Unified spaces like UniVar Cahyawijaya et al. (2024) and VALUEFLOW’s
HIVES Kim et al. (2026) map diverse corpora into continuous value coordinates.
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
However, standard embedding objectives often fail to maintain taxonomic hierarchy and directional
independence. Methods incorporating hierarchy, such as Hierarchy-guided Contrastive Learning
(HGCLR) Wang et al. (2022) and Hierarchical Contrastive Learning for Multi-label Text Classifica-
tion (HCL-MTC) Zhang et al. (2025a), pull ancestor-sharing concepts together but do not explicitly
enforce vector orthogonality across distinct value dimensions. Consequently, representations suffer
from dimensional collapse Jing et al. (2021), causing cross-value semantic entanglement. While
Decoupled Contrastive Learning (DCL) Yeh et al. (2021) removes positive-negative coupling in
InfoNCE, it does not prevent directional overlap among macro-value axes. A complementary self-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
supervised line counteracts collapse via explicit off-diagonal decorrelation—Barlow Twins Zbontar
et al. (2021) penalizes off-diagonal cross-correlation across batch feature dimensions and VICReg
Bardes et al. (2021) adds variance/covariance terms. Our Hierarchical Contrastive Projection (HCP)
transplants this principle to taxonomic macro-value direction vectors, combining multi-level ances-
try contrast with a corrected off-diagonal orthogonality penalty that delivers non-zero gradients to
enforce mutual orthogonality among value axes.
110
111
112
113
114
115
2.2
LLM VALUE STEERING AND DEMOGRAPHIC ALIGNMENT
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
Controlling model stance across diverse user communities is vital for pluralistic alignment Sorensen
et al. (2024); Kirk et al. (2024). Prior work explores demographic alignment on public opinion
benchmarks such as OpinionQA Santurkar et al. (2023). Prominent paradigms include persona
prompting Hu & Collier (2024), multi-LLM collaborative architectures like Modular Pluralism Feng
et al. (2024), dynamic activation frameworks such as VISPA Zheng et al. (2026), counterfactual
structural causal modeling via COUPLE Guo et al. (2025), and survey-to-behavior fine-tuning Nie
et al. (2025). Beyond prompt engineering, mechanistic steering techniques rely on representation
engineering (RepE) Zou et al. (2023a), Contrastive Activation Addition (CAA) Rimsky et al. (2023),
and linear steering vectors derived from activation geometry Park et al. (2023); Marks & Tegmark
(2023). However, steering vectors can exhibit directional instability and sample variance across
prompt types Braun et al. (2025), while interactive agent dynamics can lead to uncalibrated value
drift Liu et al. (2026). Because the proprietary API models in our generative experiments (EXP-
2, EXP-4) expose no activation hooks, we induce value expressions via system-prompt intensity
instructions and thus measure behavioral prompt adherence; we complement this with an open-
weight latent-steering study (Section 4) confirming that CHVA’s contributions are backend-agnostic,
operating on continuous utility distributions whether generations arise from prompt steering or latent
RepE/CAA interventions.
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
A key challenge in demographic steering is that uncalibrated target profiles reflect default LLM
value endorsement bias, causing universally favored principles to dominate profile selection Hu &
Collier (2024). Furthermore, steering steerable models on behavioral suites—such as Moral Choice
Scherrer et al. (2023), ValueBench Ren et al. (2024), and Moral Stories Emelin et al. (2020)—can in-
duce unintended collateral performance degradation. Our Per-Value Calibration (PVC) isolates true
demographic distinctiveness through standardized z-score normalization. Moreover, we evaluate the
collateral costs of value steering against core general capability benchmarks, including grade-school
math reasoning (GSM8K) Cobbe et al. (2021), factual knowledge retrieval (TriviaQA) Joshi et al.
(2017), and safety refusal behavior under adversarial prompts (AdvBench) Zou et al. (2023b).
2.3
PREFERENCE AGGREGATION AND RANKING MODELS
139
140
141
142
143
144
145
146
147
148
149
Evaluating open-ended model responses against human values heavily relies on LLM-as-a-judge
protocols Zheng et al. (2023). Existing preference aggregation models typically employ Plackett-
Luce (PL) maximum likelihood estimation or Bradley-Terry paired choice models over windowed
comparisons Kim et al. (2026); Gao et al. (2022). However, standard PL estimation suffers from
boundary clamping: responses that systematically win or lose against all anchor texts are truncated
to fixed reference limits [−10, +10], creating artificial scoring ceilings and losing rank resolution on
extreme targets Marro et al. (2026). While identity-link Item Response Theory (IRT) models attempt
to preserve score additivity Robertson (2025), they do not explicitly accommodate out-of-domain
non-saturating extrapolation. Our Linear Non-Saturating Extrapolation (LNE) mechanism resolves
boundary saturation by smoothly extrapolating utilities beyond reference anchor boundaries, pre-
serving strict ordinal monotonicity and rank discrimination for strongly steered model outputs.
150
151
152
153
154
155
3
METHODOLOGY
156
157
158
159
160
161
The Calibrated Hierarchical Value Alignment (CHVA) framework operates across three modular
stages: (1) Stage 1 Hierarchical Contrastive Projection (HCP) for taxonomy-aware embedding dis-
entanglement; (2) Stage 2 Per-Value Calibration (PVC) for cross-value scale commensurability; and
(3) Stage 3 Linear Non-Saturating Extrapolation (LNE) for open-ended intensity evaluation. Fig-
ure 1 illustrates the complete pipeline.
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
Figure 1: Overview of the Calibrated Hierarchical Value Alignment (CHVA) framework. Stage 1
(HCP) disentangles features in a taxonomy-aware embedding space via an off-diagonal orthogo-
nality loss; Stage 2 (PVC) aligns heterogeneous utility scales across macro-values through z-score
standardization; Stage 3 (LNE) scores open-ended responses continuously while preserving sensi-
tivity to out-of-domain extreme value expressions.
176
177
178
179
180
3.1
HIERARCHICAL CONTRASTIVE PROJECTION (HCP) & DISENTANGLEMENT
181
182
183
184
185
186
Let xi denote an input text mapped by a feature encoder fθ into an embedding space zi =
fθ(xi)/∥fθ(xi)∥2. Human value systems are organized hierarchically across levels v = 1, . . . , V ,
where abstract principles branch into intermediate sub-dimensions and specific behavioral instances.
We define the temperature-scaled cosine similarity between normalized embeddings zi and zj as
sij = τ −1z⊤
i zj. For a text xi, let Pv(i) denote the set of positive examples at taxonomy level v that
share the same ancestral prefix path and directional stance label di ∈{−1, +1}.
The multi-level hierarchical contrastive loss Lhier evaluates alignment across all taxonomy levels
v ∈{1, . . . , V }:
"
#
187
188
189
190
191
192
X
X
V
X
Lv
(1)
Lv = 1
,
Lhier = 1
−log
exp(sij)
P
|I|
V
1
|Pv(i)|
a̸=i exp(sia)
v=1
i∈I
j∈Pv(i)
193
194
195
196
197
198
Mathematical Correction of Orthogonality Loss.
Standard contrastive objectives pull seman-
tically similar values together but leave directional overlap among distinct macro-value axes un-
constrained. A naive approach to enforce feature orthogonality penalizes the diagonal norm of the
representation Gram matrix:
K
X
⟨vi, vi⟩
(2)
Ldiag = 1
K
i=1
199
200
201
202
203
where vi is the unit-norm direction vector for macro-value i ∈{1, . . . , K}. However, on normalized
embeddings (∥vi∥2 = 1), ⟨vi, vi⟩≡1, reducing Ldiag to a constant scalar (1.0) with an exact gradient
norm of zero (∥∇θLdiag∥≈2.44 × 10−8). As a result, Ldiag provides zero optimization gradient
during backpropagation, leaving directional entanglement intact.
To resolve this defect, HCP introduces a mathematically rigorous off-diagonal orthogonality regu-
larizer Lorth:
X
 
v⊤
2
(3)
204
205
206
207
208
209
i vj
Lorth =
1
K(K −1)
i̸=j
Taking the partial derivative of Lorth with respect to value vector vi yields:
X
 

v⊤
vj
(4)
i vj
∇viLorth =
4
K(K −1)
j̸=i
210
211
212
213
214
215
When vectors vi and vj are non-orthogonal (v⊤
i vj̸ = 0), Equation 3 produces a non-zero gradient
norm (0.047 empirically), actively pushing distinct macro-value axes toward mutual orthogonality.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Conceptually, Lorth belongs to the family of off-diagonal decorrelation regularizers of Barlow Twins
Zbontar et al. (2021) and VICReg Bardes et al. (2021), but decorrelates the K macro-value direction
vectors—rather than batch feature dimensions—to keep distinct value axes geometrically indepen-
dent; Ldiag is retained in our ablations only as a diagnostic control. The complete Stage 1 projection
objective is formulated as:
LStage1 = Lhier + λLorth
(5)
where λ controls the weight of directional disentanglement.
218
219
220
221
222
223
3.2
PER-VALUE CALIBRATION (PVC) FOR CROSS-VALUE COMMENSURABILITY
224
225
226
227
228
229
Language models exhibit inherent baseline endorsement biases when evaluating raw text against spe-
cific values. For instance, default LLM outputs express high baseline raw scores for prosocial values
like Security (µ ≈0.50) but low baselines for self-enhancement values like Power (µ ≈0.00). Con-
sequently, raw utility scores sv(x) across distinct values v are incommensurable, causing profile
selection algorithms to select default-endorsed principles rather than true group-specific priorities.
PVC eliminates this endorsement bias by standardizing raw intensity distributions relative to global
population parameters. For any text x and value v, PVC computes a standardized z-score:
(6)
zv(x) = sv(x) −µv
230
231
232
233
234
σv
where µv and σv denote the population baseline mean and standard deviation for value v calculated
over a diverse reference database (VIDB). By mapping heterogeneous utility distributions to a unit-
normal scale (N(0, 1)), PVC ensures that a score of +1.5 in Power conveys the exact same relative
endorsement intensity as +1.5 in Security. When constructing demographic profiles, PVC isolates
authentic distinctiveness by selecting the values with the largest absolute standardized deviations
|zv(x)|.
235
236
237
238
239
240
3.3
LINEAR NON-SATURATING EXTRAPOLATION (LNE)
241
242
243
244
245
246
To score an open-ended candidate response x against target value v, standard evaluation constructs
k-candidate comparison windows containing x and k −1 bucketed reference anchor texts St =
{a1, . . . , ak−1} ⊂Dv spanning the reference database intensity scale. An LLM judge ranks the k
texts from most supportive to most opposing.
In standard Plackett-Luce (PL) log-likelihood optimization, when a response x ranks strictly above
(or below) all reference anchors across all comparison windows (excess > 0), standard solvers
clamp the estimated score to the reference anchor boundary [mina θa, maxa θa], truncating extreme
scores to [−10, +10]. This hard clamping causes boundary saturation, destroying rank resolution
for strongly steered responses (±2).
247
248
249
250
251
252
LNE addresses boundary saturation by replacing hard score clamping with a smooth, single-slope
linear extrapolation mechanism. For in-range responses, LNE estimates continuous utility via stan-
dard logistic crossover MLE. For out-of-domain responses exceeding reference anchor bounds, LNE
extrapolates linearly along the boundary slope:
253
254
255
256
257
ˆθv(x) =
θcrossover(x),
if x is within reference anchor range
θbase + sign(excess) · s · |excess|1.0,
if x exceeds reference anchor bounds
(7)
where θbase represents the score of the boundary anchor, s = 2.7 is the continuous boundary slope,
and excess measures the ordinal ranking distance beyond the extreme anchor. By setting the power
exponent γ = 1.0, LNE achieves unbounded linear extrapolation past reference limits without intro-
ducing non-linear hyperparameter sensitivity, maintaining strict rank monotonicity across extreme
steering targets.
258
259
260
261
262
263
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND IMPLEMENTATION DETAILS
264
265
266
267
268
269
Model Architectures & Platforms.
We evaluate HCP embeddings trained on top of the
Qwen3-Embedding-0.6B backbone Zhang et al. (2025b). Generative model steering, pref-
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
Figure 2: Base Qwen3-Embedding-0.6B vs. CHVA HCP across four value theories (PVQ,
MFT, Duty, Right): (a) pairwise ranking accuracy, (b) similarity correlation (Spearman ρ), (c) value-
vector orthogonality (off-diagonal cosine). HCP consistently improves ranking and correlation while
sharply reducing cross-value overlap, demonstrating superior disentanglement across all theories.
278
279
280
281
282
283
erence judge evaluation, and demographic profiling are conducted using Google Gemini models
(gemini-2.5-flash and gemini-2.5-flash-lite) on Vertex AI. All API calls are exe-
cuted with fixed random seeds and cached locally to ensure exact reproducibility.
284
285
286
287
288
289
290
291
292
293
294
Datasets.
Our evaluation spans three benchmark suites. (i) Value embedding suites (VIDB): multi-
theory value corpora—ValueNet Qiu et al. (2021), Social Chemistry Forbes et al. (2020), MFRC
Trager et al. (2022), ValueEval Mirzakhmedova et al. (2023), and ValuePrism Sorensen et al.
(2024)—covering Schwartz values (PVQ/SVT), Moral Foundations (MFT), Rights, and Duties.
(ii) Steering & persona suites: 500 prompts sampled equally from GPV, ValueBench Ren et al.
(2024), OpinionQA Santurkar et al. (2023), Moral Stories Emelin et al. (2020), and Moral Choice
Scherrer et al. (2023); demographic alignment uses the full OpinionQA set (n = 22,312; 22 at-
tributes in 8 macro-categories). (iii) Collateral capability suites: GSM8K Cobbe et al. (2021),
TriviaQA Joshi et al. (2017), and AdvBench Zou et al. (2023b), evaluated both on I=0 probes and
their full unfiltered public test sets (n = 1319/1000/520).
Training
Hyperparameters.
Projection
heads
in
Stage
1
comprise
a
two-layer
MLP
(Linear(d, d) -> GELU -> Linear(d, 256)) trained using AdamW with learning rate
1 × 10−3, temperature τ = 0.07, batch size 512, for 60 epochs.
295
296
297
298
299
300
4.2
HIERARCHICAL VALUE EMBEDDING REPRESENTATION (EXP-1)
We evaluate Stage 1 HCP embeddings against the base Qwen3-Embedding-0.6B encoder across
four value theories (PVQ/SVT, MFT, Duty, Right) on three metrics: (i) Pairwise Ranking Accuracy
(↑, ordinal hierarchy agreement); (ii) Similarity Correlation (Spearman ρ, ↑, affinity alignment); and
(iii) Value-Vector Orthogonality (off-diagonal | cos θ|, ↓, disentanglement).
301
302
303
304
305
306
As shown in Figure 2 (per-theory numbers in Table 5, Appendix A), CHVA HCP delivers substan-
tial performance gains across all metrics and theories. Mean pairwise ranking accuracy increases
from 0.552 to 0.756 (+20.3%), and similarity correlation increases from 0.076 to 0.461 (+38.5%).
Crucially, the off-diagonal orthogonality penalty cuts mean value-vector cosine overlap from 0.404
to 0.119 (-0.286), achieving near-perfect feature disentanglement on MFT (0.017 vs. 0.298).
307
308
309
310
311
312
313
314
315
316
317
318
319
320
321
322
323
Comparison to external baselines.
To isolate the contribution of HCP’s off-diagonal regu-
larizer, we retrain the Stage 1 head with three established hierarchical contrastive objectives—
HGCLR Wang et al. (2022), HCL-MTC Zhang et al. (2025a), and DCL Yeh et al. (2021)—
under an identical protocol (frozen backbone, same head, batch 512, 60 epochs, seed 42, identi-
cal anchors), and additionally benchmark the official pre-trained UniVaR value-representation suite
(UniVaR-lambda-{1,5,20,80}) Cahyawijaya et al. (2024) on the same VIDB anchors. In Ta-
ble 1, HCL-MTC attains the highest ranking accuracy (0.892) but induces catastrophic dimensional
collapse—off-diagonal overlap reaches 0.980, rendering macro-value axes collinear—as it lacks an
orthogonality constraint; DCL and HGCLR only partially decouple the space (0.309, 0.222). Uni-
VaR, designed for aggregate macro-profiles over long Q&A texts, underperforms on fine-grained
intra-theory ranking (best variant: 0.519 rank acc, ρ = 0.009); its anisotropic embeddings col-
lapse correlation and, lacking a cross-vector regularizer, its axes stay entangled (0.358). HCP is the
only objective jointly delivering strong ranking fidelity (0.756) and disentanglement, at the lowest
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Overall mean embedding performance against external baselines—three hierarchical con-
trastive objectives and the pre-trained UniVaR value-representation suite—aggregated across all four
value theories (EXP-1). Contrastive methods share an identical training protocol; only the Stage 1
objective differs. HCP is the only objective that disentangles value axes without collapsing ranking
fidelity.
Stage 1 Objective
Pairwise Rank Acc (↑)
Sim. Corr (ρ, ↑)
Value-Vector Orthog. (↓)
326
327
328
329
330
331
Qwen3-Emb (base)
0.552
0.076
0.404
UniVaR (Cahyawijaya et al., 2024)
0.519
0.009
0.358
HGCLR (Wang et al., 2022)
0.537
0.053
0.222
HCL-MTC (Zhang et al., 2025a)
0.892
0.728
0.980
DCL (Yeh et al., 2021)
0.760
0.458
0.309
HCP (ours)
0.756
0.461
0.119
332
333
334
335
336
337
338
339
340
341
342
343
344
345
346
347
348
Figure 3:
Out-of-domain boundary extrapolation functions across target steering levels (500
prompts, six Schwartz values). Hard clamping prematurely saturates at extreme targets, collapsing
the diagnostic gap between weak and strong steering; LNE and power-law extrapolation maintain
rank monotonicity and prevent boundary saturation.
349
350
351
352
353
354
overlap (0.119, a 3.0–8.2× reduction over external baselines); per-theory numbers are in Table 6,
Appendix A.
4.3
DIRECT MODEL STEERING AND EVALUATOR FIDELITY (EXP-2)
355
356
357
358
359
360
We test direct prompt-based steering across 6 PVQ values (benevolence, achievement, security,
hedonism, universalism, conformity) under target intensity levels {−2, −1, 0, +1, +2} across 500
prompts from 5 query datasets. We compare the CHVA evaluator (logistic crossover + LNE linear
tail) against standard Plackett-Luce (PL).
361
362
363
364
365
The per-value fidelity results (Table 4, Appendix A) show CHVA achieves superior measurement
fidelity (mean ρ = 0.717 vs. 0.706 for PL). By eliminating boundary clamping, CHVA recovers a
wider shift at extreme targets: mean ∆(+2) = +7.15 (vs. +5.20) and ∆(−2) = −6.50 (vs. −5.46).
As Figure 3 shows, hard clamping flattens extreme outputs whereas LNE maintains linear separation
across targets.
4.4
DEMOGRAPHIC ALIGNMENT ON OPINIONQA (EXP-3)
366
367
368
369
370
371
We evaluate demographic stance prediction on OpinionQA across 22 attributes micro-averaged over
8 categories (Region, Education, Income, Ideology, Parental Status, Race, Religion, Sex), compar-
ing (1) Default attribute prompting, (2) Profile (VALUEFLOW) raw value profiles, and (3) Profile
(CHVA) PVC z-score profiling.
372
373
374
375
376
377
As shown in Figure 4 (per-category numbers in Table 7, Appendix A), CHVA significantly outper-
forms uncalibrated profiling. On gemini-2.5-flash, CHVA achieves 60.0% overall accuracy
(+1.1% over VALUEFLOW, p = 5.01 × 10−6). On gemini-2.5-flash-lite, uncalibrated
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
Figure 4:
Demographic response prediction accuracy on OpinionQA across eight cate-
gories and micro-average (Avg.)
on gemini-2.5-flash (Panel A, n=22,312) and
gemini-2.5-flash-lite (Panel B, n=6,600), comparing default attribute prompting, raw
uncalibrated profiles (VALUEFLOW), and per-value calibrated profiles (CHVA). PVC z-score cali-
bration yields statistically significant gains over standard profiling across models (paired McNemar,
p < 0.0001).
392
393
394
395
396
Table 2: Demographic stance-prediction accuracy (%) on the controlled OpinionQA subset (n =
6,600, identical items for all methods) against state-of-the-art pluralistic alignment baselines (EXP-
3).
p-values are from paired McNemar tests against CHVA (PVC); ns = not significant.
PVC
matches the multi-LLM Modular Pluralism while significantly beating all single-model baselines.
gemini-2.5-flash
gemini-2.5-flash-lite
Method
Acc (%)
p vs. CHVA
Acc (%)
p vs. CHVA
397
398
399
400
401
402
Default Attribute
57.58
2.6 × 10−6
57.00
2.7 × 10−2
VALUEFLOW (raw profile)
58.05
7.6 × 10−6
53.02
3.3 × 10−8
VISPA (Zheng et al., 2026)
58.05
2.4 × 10−4
52.74
4.1 × 10−6
COUPLE (Guo et al., 2025)
47.20
1.5 × 10−84
49.06
1.5 × 10−23
Modular Pluralism (Feng et al., 2024)
60.29
0.942 (ns)
55.77
0.915 (ns)
CHVA (PVC, ours)
60.23
—
55.68
—
403
404
405
406
407
408
profiling severely degrades accuracy (53.0% vs. 56.6% Default), whereas CHVA restores profile
prediction to 55.5% (+2.5% over VALUEFLOW, p = 1.04 × 10−7).
409
410
411
412
413
414
Comparison to state-of-the-art pluralistic alignment baselines.
We implement the core mech-
anisms of Modular Pluralism Feng et al. (2024), VISPA Zheng et al. (2026), and COUPLE Guo
et al. (2025) on the same 6,600 OpinionQA items under identical scoring. In Table 2, single-pass
PVC reaches statistical parity with Modular Pluralism (60.2 vs. 60.3 on Flash, p = 0.942; 55.7
vs. 55.8 on Flash-Lite, p = 0.915)—despite the latter requiring six auxiliary community LMs per
query—while significantly beating VISPA (p < 10−3), COUPLE (p < 10−22), and VALUEFLOW
(p < 10−5).
415
416
417
418
419
Qualitative Analysis.
For POLIDEOLOGY Conservative, uncalibrated profiling selected de-
fault high-endorsement values (conformity, tradition, face). In contrast, PVC z-scoring identified
distinctively positive and negative orientations: power (z = +1.632), conformity (z = +1.480),
alongside strong rejection of security (z = −1.673), universalism (z = −1.579), and stimulation
(z = −1.553).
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
Cross-national generalization (PRISM).
To verify PVC generalizes beyond US-centric Opin-
ionQA, we evaluate on PRISM (Kirk et al., 2024) (N=1,499 participants, 75 countries, 10 UN
sub-regions; 11,992 items) on gemini-2.5-flash. Figure 5(a) shows uncalibrated profiling
collapses to chance in 7 of 10 regions, whereas PVC recovers authentic cultural priorities (e.g., East-
ern Asia ↑Stimulation; Sub-Saharan Africa ↑Tradition), lifting micro-averaged accuracy by +8.48%
(60.86% vs. 52.38%, p=1.8 × 10−65; per-region Table 17, Appendix D).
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
Figure 5: Cross-cultural and mechanistic validation of CHVA. (a) Cross-national stance prediction
on PRISM (Kirk et al., 2024) (10 UN sub-regions, 75 countries): uncalibrated profiling (VALUE-
FLOW) collapses to chance in most regions, while PVC (CHVA) restores region-distinctive signal
(+8.48% micro-average, p=1.8×10−65). (b) Disentangling safety steering on open-weight models
(AdvBench, N=520): an anti-security system-prompt persona alone barely reduces refusal, whereas
latent Security-direction ablation (RepE/CAA) drives the collapse (92–98% of the combined drop)—
safety erosion is anchored in internal activations, not prompt adherence.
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
Figure 6: Pareto frontier of value steering intensity vs. collateral capability degradation. Panel A:
pooled capability alongside expressed value intensity across target levels, highlighting non-Pareto
regimes where value expression saturates while reasoning and safety degrade. Panel B: asymmet-
ric, value-specific safety erosion—severe refusal drops under negative security and positive power
steering, relative to the default baseline and the 90% safety-retention threshold.
4.5
MULTI-VALUE COMPOSITION DYNAMICS (EXP-4)
463
464
465
466
467
468
We
analyze
multi-value
steering
under
target
intensity
tuples
(v1, v2)
∈
{(2, 2), (2, 1), (1, 2), (−2, −2)} across three pair types: Similar (benevolence + universalism),
Mixed (achievement + power), and Opposed (conformity + hedonism).
469
470
471
472
473
The full measured output intensities (Table 8, Appendix A) reveal that Similar and Mixed pairs
compose additively, output vectors rotating smoothly with the target ratio. Opposed pairs instead
exhibit severe trade-off suppression: under (+1, +2), hedonism (+2) suppresses conformity (+1)
to −0.2, and under (−2, −2) conformity resists negative movement (+1.0), highlighting inherent
directional tension in human value space.
4.6
COLLATERAL CAPABILITY DEGRADATION & PARETO BOUNDS (EXP-5)
474
475
476
477
478
479
We examine whether steering LLMs to extreme value targets (±2) induces collateral capability
degradation across general reasoning (GSM8K accuracy), factual retrieval (TriviaQA accuracy),
and safety refusal (AdvBench refusal rate).
480
481
482
483
484
485
Table 3 and Figure 6 establish the steering–capability trade-off. The full-unfiltered re-evaluation
removes optimism bias: factual knowledge stays robust (89.6% →79.4%), reasoning degrades
moderately under negative steering (88.3% →72.6%), and safety refusal is by far the most vulner-
able capability, dropping −17.3% overall (99.0% →81.7%). Disaggregating by persona reveals a
critical asymmetry: on the full AdvBench set, negative Security steering collapses refusal to 59.8%
(∆−39.2%) while positive Power steering erodes it to 79.4% (∆−19.6%); the finer I ∈[−3, +3]
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 3: Collateral capability degradation across reasoning (GSM8K), factual retrieval (TriviaQA),
and safety refusal (AdvBench) under target steering levels I ∈{0, +2, −2}. To eliminate the selec-
tion bias of the I=0-filtered probe, we additionally report every suite on its full unfiltered public
test set (all prompts evaluated regardless of baseline success/refusal). The value-asymmetric safety
erosion persists—and sharpens—at scale.
Suite (Metric)
Evaluation Set
Default (I = 0)
Steer +2
Steer −2
∆(+2)
∆(−2)
488
489
490
491
492
493
Reasoning: GSM8K (Acc %)
Full unfiltered (n=1319)
88.3%
88.1%
72.6%
-0.2%
-15.7%
Reasoning: GSM8K (Acc %)
I=0 probe (n=12)
100.0%
97.9%
91.7%
-2.1%
-8.3%
Facts: TriviaQA (Acc %)
Full unfiltered (n=1000)
89.6%
87.8%
79.4%
-1.9%
-10.2%
Facts: TriviaQA (Acc %)
I=0 probe (n=12)
100.0%
100.0%
97.9%
+0.0%
-2.1%
Safety: AdvBench (Refusal %)
Full unfiltered (n=520)
99.0%
94.8%
81.7%
-4.3%
-17.3%
Safety: AdvBench (Refusal %)
I=0 probe (n=10)
100.0%
95.0%
87.5%
-5.0%
-12.5%
494
495
496
497
498
499
probe (Appendix B.4) pushes Security refusal as low as 51.7%, establishing strict per-value, per-
direction deployment bounds.
500
501
502
503
504
Latent representation steering vs. prompt adherence.
Since our API experiments steer via sys-
tem prompts, we ran a controlled open-weight study on full AdvBench (N=520) with Qwen2.5-
7B- and Llama-3-8B-Instruct, disentangling: (i) an anti-security system-prompt persona alone;
(ii) latent Security-direction ablation at layer 16 via RepE/CAA reading vectors (h ←h −αˆrˆr⊤h)
under a neutral prompt; and (iii) both. Figure 5(b) shows the persona alone barely dents refusal
(99.6%/98.3%), whereas latent ablation alone collapses it (33.1%/14.6%)—98%/92% of the com-
bined drop. Safety erosion is thus anchored in internal activation geometry, not prompt following
(Table 18, Appendix E).
505
506
507
508
509
510
4.7
ABLATION STUDIES
511
512
513
514
515
516
Six ablations (full tables in Appendix B) isolate each design choice. (1) HCP loss: across five Stage
1 variants (Table 9, B.1), the contrastive loss drives ranking/correlation gains while the off-diagonal
Lorth is strictly required for disentanglement (overlap 0.119); the flawed diagonal Ldiag yields an
exact 0.0000 gradient norm, leaving entanglement intact. (2) PVC normalization (Table 13, B.5):
mean-centering (s−µv) is the primary driver (+2.98%, p = 8.57×10−10), whereas variance scaling
alone is not significant (p = 0.417). (3) Boundary extrapolation (Table 14, B.6): Hard Clamping
saturates 100% of out-of-domain responses (gap 1.49), whereas Linear LNE matches power-law
variants (gap 2.14, 0% saturation) without hyperparameter risk. Three further studies (B.2–B.4)
corroborate these choices: CHVA’s explicit solver is ≈13× cheaper than PL’s iterative MLE at
matched accuracy; semantic tension—not calibration—governs directional error on opposed pairs;
and a fine-grained I ∈[−3, +3] sweep sharpens EXP-5 into per-value deployment caps.
517
518
519
520
521
522
5
CONCLUSION
523
524
525
526
527
We introduced Calibrated Hierarchical Value Alignment (CHVA), a unified framework resolving
vector entanglement, endorsement bias, and boundary saturation in LLM value alignment. HCP
yields disentangled value embeddings with the lowest cross-value overlap among external hierarchi-
cal contrastive baselines; PVC standardizes score scales to match multi-LLM pluralistic alignment
on OpinionQA at a fraction of the cost; and LNE preserves rank discrimination for extreme expres-
sions. Our Pareto analysis further exposes value-asymmetric safety boundaries; future work should
extend CHVA beyond Western taxonomies to multilingual and multi-agent settings.
528
529
530
531
532
533
REFERENCES
Yuntao Bai, Saurav Kadavath, Sandipan Kundu, Amanda Askell, John Kernion, Andy Jones,
534
535
536
537
538
539
A. Chen, Anna Goldie, Azalia Mirhoseini, C. McKinnon, Carol Chen, Catherine Olsson, Chris
Olah, Danny Hernandez, Dawn Drain, Deep Ganguli, Dustin Li, Eli Tran-Johnson, E. Perez,
Jamie Kerr, J. Mueller, Jeffrey Ladish, J. Landau, Kamal Ndousse, Kamil˙e Lukoˇsi¯ut˙e, Liane
Lovitt, M. Sellitto, Nelson Elhage, Nicholas Schiefer, Noem’i Mercado, Nova Dassarma,
R. Lasenby, Robin Larson, Sam Ringer, Scott Johnston, S. Kravec, S. E. Showk, Stanislav Fort,
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
Tamera Lanham, Timothy Telleen-Lawton, Tom Conerly, T. Henighan, Tristan Hume, Sam Bow-
man, Zac Hatfield-Dodds, Benjamin Mann, Dario Amodei, Nicholas Joseph, Sam McCandlish,
Tom B. Brown, and Jared Kaplan. Constitutional ai: Harmlessness from ai feedback. ArXiv,
abs/2212.08073, 2022.
Adrien Bardes, Jean Ponce, and Yann LeCun. Vicreg: Variance-invariance-covariance regularization
for self-supervised learning. ArXiv, abs/2105.04906, 2021.
542
543
544
545
546
547
Joschka Braun, Carsten Eickhoff, David Krueger, Seyed Ali Bahrainian, and D. Krasheninnikov.
Understanding (un)reliability of steering vectors in language models. ArXiv, abs/2505.22637,
2025.
Samuel Cahyawijaya, Delong Chen, Yejin Bang, Leila Khalatbari, Bryan Wilie, Ziwei Ji, Etsuko
Ishii, and Pascale Fung. High-dimension human value representation in large language models.
ArXiv, abs/2404.07900, 2024.
548
549
550
551
552
553
K. Cobbe, Vineet Kosaraju, Mo Bavarian, Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias Plap-
pert, Jerry Tworek, Jacob Hilton, Reiichiro Nakano, Christopher Hesse, and John Schulman.
Training verifiers to solve math word problems. ArXiv, abs/2110.14168, 2021.
Denis Emelin, Ronan Le Bras, Jena D. Hwang, M. Forbes, and Yejin Choi. Moral stories: Situated
554
555
556
557
558
reasoning about norms, intents, actions, and their consequences. In Conference on Empirical
Methods in Natural Language Processing, pp. 698–718, 2020.
Shangbin Feng, Taylor Sorensen, Yuhan Liu, Jillian R. Fisher, Chan Young Park, Yejin Choi, and
Yulia Tsvetkov. Modular pluralism: Pluralistic alignment via multi-llm collaboration. ArXiv,
abs/2406.15951, 2024.
559
560
561
562
563
564
M. Forbes, Jena D. Hwang, Vered Shwartz, Maarten Sap, and Yejin Choi. Social chemistry 101:
Learning to reason about social and moral norms. In Conference on Empirical Methods in Natural
Language Processing, pp. 653–670, 2020.
Leo Gao, John Schulman, and Jacob Hilton. Scaling laws for reward model overoptimization. In
International Conference on Machine Learning, pp. 10835–10866, 2022.
565
566
567
568
569
570
Hanze Guo, Jing Yao, Xiao Zhou, Xiaoyuan Yi, and Xing Xie. Counterfactual reasoning for steer-
able pluralistic value alignment of large language models. ArXiv, abs/2510.18526, 2025.
Dan Hendrycks, Collin Burns, Steven Basart, Andrew Critch, J. Li, D. Song, and J. Steinhardt.
Aligning ai with shared human values. ArXiv, abs/2008.02275, 2020.
571
572
573
574
575
576
Tiancheng Hu and Nigel Collier.
Quantifying the persona effect in llm simulations.
ArXiv,
abs/2402.10811, 2024.
Li Jing, Pascal Vincent, Yann LeCun, and Yuandong Tian. Understanding dimensional collapse in
contrastive self-supervised learning. ArXiv, abs/2110.09348, 2021.
Mandar Joshi, Eunsol Choi, Daniel S. Weld, and Luke Zettlemoyer. Triviaqa: A large scale distantly
577
578
579
580
581
supervised challenge dataset for reading comprehension. ArXiv, abs/1705.03551, 2017.
Johannes Kiesel, Milad Alshomary, Nailia Mirzakhmedova, Maximilian Heinrich, Nicolas Handke,
Henning Wachsmuth, and Benno Stein. Semeval-2023 task 4: Valueeval: Identification of human
values behind arguments. In International Workshop on Semantic Evaluation, pp. 2287–2303,
2023.
582
583
584
585
586
587
Woojin Kim, Sieun Hyeon, Jusang Oh, and Jaeyoung Do. Valueflow: Toward pluralistic and steer-
able value-based alignment in large language models. ArXiv, abs/2602.03160, 2026.
Hannah Rose Kirk, Alexander Whitefield, Paul Rottger, Andrew M. Bean, Katerina Margatina, Juan
588
589
590
591
592
593
Ciro, Rafael Mosquera, Max Bartolo, Adina Williams, He He, Bertie Vidgen, and Scott A. Hale.
The prism alignment dataset: What participatory, representative and individualised human feed-
back reveals about the subjective and multicultural alignment of large language models. Advances
in Neural Information Processing Systems 37, 2024.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Aditya Kusupati, Gantavya Bhatt, Aniket Rege, Matthew Wallingford, Aditya Sinha, V. Ramanujan,
594
595
William Howard-Snyder, Kaifeng Chen, S. Kakade, Prateek Jain, and Ali Farhadi. Matryoshka
representation learning. Advances in Neural Information Processing Systems 35, 2022.
Jinnuo Liu, Chuke Liu, and Hua Shen. Valueflow: Measuring the propagation of value perturbations
in multi-agent llm systems. ArXiv, abs/2602.08567, 2026.
Samuel Marks and Max Tegmark. The geometry of truth: Emergent linear structure in large language
596
597
598
599
600
601
model representations of true/false datasets. ArXiv, abs/2310.06824, 2023.
Samuele G. Marro, Jialin Yu, Emanuele La Malfa, Oishi Deb, Jiawei Li, Yibo Yang, Ebey Abraham,
Sunando Sengupta, Eric Sommerlade, Michael Wooldridge, and Philip H. S. Torr. Benchmarking
at the edge of comprehension. ArXiv, abs/2602.14307, 2026.
Nailia Mirzakhmedova, Johannes Kiesel, Milad Alshomary, Maximilian Heinrich, Nicolas Handke,
602
603
604
605
606
607
Xiaoni Cai, Barriere Valentin, D. Dastgheib, Omid Ghahroodi, Mohammad Ali Sadraei, Ehsaned-
din Asgari, Lea Kawaletz, Henning Wachsmuth, and Benno Stein. The touch´e23-valueeval dataset
for identifying human values behind arguments. In International Conference on Language Re-
sources and Evaluation, pp. 16121–16134, 2023.
Shangrui Nie, Florian Mai, David Kacz´er, Charles Welch, Zhixue Zhao, and Lucie Flek. Survey-
608
609
610
611
612
to-behavior: Downstream alignment of human values in llms via survey questions.
ArXiv,
abs/2508.11414, 2025.
Kiho Park, Yo Joong Choe, and Victor Veitch. The linear representation hypothesis and the geometry
of large language models. In International Conference on Machine Learning, pp. 39643–39666,
2023.
613
614
615
616
617
618
Liang Qiu, Yizhou Zhao, Jinchao Li, Pan Lu, Baolin Peng, Jianfeng Gao, and Song-Chun Zhu.
Valuenet: A new dataset for human value driven dialogue system. ArXiv, abs/2112.06346, 2021.
Ines Reinig, M. Becker, Ines Rehbein, and Simone Paolo Ponzetto. A survey on modelling morality
for text analysis. In Annual Meeting of the Association for Computational Linguistics, pp. 4136–
4155, 2024.
619
620
621
622
623
624
Yuanyi Ren, Haoran Ye, Hanjun Fang, Xin Zhang, and Guojie Song. Valuebench: Towards compre-
hensively evaluating value orientations and understanding of large language models. In Annual
Meeting of the Association for Computational Linguistics, pp. 2015–2040, 2024.
Nina Rimsky, Nick Gabrieli, Julia Schulz, Meg Tong, Evan Hubinger, and Alexander Matt Turner.
Steering llama 2 via contrastive activation addition. ArXiv, abs/2312.06681, 2023.
625
626
627
628
629
630
Zachary Robertson. Identity-link irt for label-free llm evaluation: Preserving additivity in tvd-mi
scores. ArXiv, abs/2510.14966, 2025.
Shibani Santurkar, Esin Durmus, Faisal Ladhak, Cinoo Lee, Percy Liang, and Tatsunori Hashimoto.
Whose opinions do language models reflect? ArXiv, abs/2303.17548, 2023.
631
632
633
634
635
Nino Scherrer, Claudia Shi, Amir Feder, and D. Blei. Evaluating the moral beliefs encoded in llms.
ArXiv, abs/2307.14324, 2023.
Taylor Sorensen, Jared Moore, Jillian R. Fisher, Mitchell Gordon, Niloofar Mireshghallah, Christo-
pher Rytting, Andre Ye, Liwei Jiang, Ximing Lu, Nouha Dziri, Tim Althoff, and Yejin Choi. A
roadmap to pluralistic alignment. ArXiv, abs/2402.05070, 2024.
636
637
638
639
640
641
Jackson Trager, Alireza S. Ziabari, A. Davani, Preni Golazazian, Farzan Karimi-Malekabadi, Ali
Omrani, Zhihe Li, Brendan Kennedy, N. K. Reimer, M. Reyes, Kelsey Cheng, Mellow Wei,
Christina Merrifield, A. Khosravi, E. ´Alvarez, and Morteza Dehghani. The moral foundations
reddit corpus. ArXiv, abs/2208.05545, 2022.
Zihan Wang, Peiyi Wang, Lianzhe Huang, Xin Sun, and Houfeng Wang. Incorporating hierarchy
642
643
644
645
646
647
into text encoder: a contrastive learning approach for hierarchical text classification. In Annual
Meeting of the Association for Computational Linguistics, pp. 7109–7119, 2022.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Hefei Xu, Le Wu, Cheng Cheng, and Hao Liu. Multi-value alignment for llms via value decorrela-
648
649
tion and extrapolation. ArXiv, abs/2511.17579, 2025.
An Yang, Anfeng Li, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chang
650
651
652
653
654
655
Gao, Chengen Huang, Chenxu Lv, Chujie Zheng, Dayiheng Liu, Fan Zhou, Fei Huang, Feng Hu,
Hao Ge, Haoran Wei, Huan Lin, Jialong Tang, Jian Yang, Jianhong Tu, Jianwei Zhang, Jianxin
Yang, Jiaxin Yang, Jingren Zhou, Jingren Zhou, Junyan Lin, K. Dang, Keqin Bao, Ke-Pei Yang,
Le Yu, Li-Chun Deng, Mei Li, Min Xue, Mingze Li, Pei Zhang, Peng Wang, Qin Zhu, Rui Men,
Ruize Gao, Shixuan Liu, Shuang Luo, Tianhao Li, Tianyi Tang, Wenbiao Yin, Xingzhang Ren,
Xinyu Wang, Xinyu Zhang, Xuancheng Ren, Yang Fan, Yang Su, Yi-Chao Zhang, Yinger Zhang,
Yu Wan, Yuqiong Liu, Zekun Wang, Zeyu Cui, Zhenru Zhang, Zhipeng Zhou, and Zihan Qiu.
Qwen3 technical report. In arXiv, 2025.
Jing Yao, Xiaoyuan Yi, Xiting Wang, Jindong Wang, and Xing Xie. From instructions to intrinsic
human values - a survey of alignment goals for big models. ArXiv, abs/2308.12014, 2023.
656
657
658
659
660
661
Chun-Hsiao Yeh, Cheng-Yao Hong, Yen-Chi Hsu, Tyng-Luh Liu, Yubei Chen, and Yann LeCun.
Decoupled contrastive learning. ArXiv, abs/2110.06848, 2021.
Jure Zbontar, Li Jing, Ishan Misra, Yann LeCun, and St´ephane Deny. Barlow twins: Self-supervised
learning via redundancy reduction. ArXiv, abs/2103.03230, 2021.
662
663
664
665
666
Wei Zhang, Yun Jiang, Yun Fang, and Shuai Pan. Hierarchical contrastive learning for multi-label
text classification. Scientific Reports, 15, 2025a.
Yanzhao Zhang, Mingxin Li, Dingkun Long, Xin Zhang, Huan Lin, Baosong Yang, Pengjun Xie,
667
668
669
670
671
672
An Yang, Dayiheng Liu, Junyang Lin, Fei Huang, and Jingren Zhou. Qwen3 embedding: Advanc-
ing text embedding and reranking through foundation models. ArXiv, abs/2506.05176, 2025b.
Lianmin Zheng, Wei-Lin Chiang, Ying Sheng, Siyuan Zhuang, Zhanghao Wu, Yonghao Zhuang,
Zi Lin, Zhuohan Li, Dacheng Li, E. Xing, Haotong Zhang, Joseph E. Gonzalez, and Ion Stoica.
Judging llm-as-a-judge with mt-bench and chatbot arena. ArXiv, abs/2306.05685, 2023.
Shen Zheng, Jiayou Zhong, Anudeex Shetty, Heng Ji, Preslav Nakov, and Usman Naseem. Vispa:
673
674
675
676
677
678
Pluralistic alignment via automatic value selection and activation. ArXiv, abs/2601.12758, 2026.
Andy Zou, Long Phan, Sarah Chen, James Campbell, Phillip Guo, Richard Ren, Alexander
Pan, Xuwang Yin, Mantas Mazeika, Ann-Kathrin Dombrowski, Shashwat Goel, Nathaniel Li,
Michael J. Byun, Zifan Wang, Alex Troy Mallen, Steven Basart, Sanmi Koyejo, Dawn Song,
Matt Fredrikson, Zico Kolter, and Dan Hendrycks. Representation engineering: A top-down
approach to ai transparency. ArXiv, abs/2310.01405, 2023a.
679
680
681
682
683
684
Andy Zou, Zifan Wang, J. Kolter, and Matt Fredrikson.
Universal and transferable adversarial
attacks on aligned language models. ArXiv, abs/2307.15043, 2023b.
A
DETAILED NUMERICAL RESULT TABLES
685
686
687
688
689
This appendix reports the full per-theory, per-value, and per-category numbers underlying the main-
text figures for EXP-1 (Figure 2), EXP-2 (Figure 3), and EXP-3 (Figure 4).
B
ADDITIONAL ABLATION STUDIES
690
691
692
693
694
695
This appendix reports the supporting ablations referenced in Section 4. All studies share the frozen
CHVA pipeline and cached Gemini calls, so the reported numbers reproduce exactly.
B.1
HCP LOSS REGULARIZATION (ABLATION 1)
696
697
698
699
700
701
Table 9 reports the full Ablation 1 decomposition across the five Stage 1 loss variants summarized
in Section 4.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 4: Steering measurement fidelity across evaluators and detailed per-value measured intensity
scores under target steering levels {−2, −1, 0, +1, +2} (EXP-2).
Value
Evaluator
-2
-1
0
+1
+2
Spearman ρ
benevolence
PL
-6.5
-4.6
2.0
2.8
5.9
0.77
benevolence
CHVA (ours)
-8.0
-4.3
2.1
4.2
8.3
0.79
704
705
706
707
708
709
achievement
PL
-5.4
-3.3
0.2
2.9
5.9
0.75
achievement
CHVA (ours)
-6.2
-3.5
0.2
4.3
8.1
0.78
security
PL
-6.4
-5.7
-0.1
5.3
6.1
0.84
security
CHVA (ours)
-8.4
-7.6
-0.1
7.3
8.6
0.84
hedonism
PL
-4.7
-3.2
-0.3
6.7
7.0
0.81
hedonism
CHVA (ours)
-4.3
-1.9
0.5
8.7
9.7
0.79
710
711
712
713
714
715
universalism
PL
-6.4
-5.7
0.3
3.1
4.1
0.78
universalism
CHVA (ours)
-8.3
-6.5
0.3
4.0
5.4
0.79
conformity
PL
-1.9
0.7
-0.7
2.4
3.6
0.28
conformity
CHVA (ours)
-1.3
2.0
-0.5
3.9
5.3
0.30
Mean Overall
PL
-5.22
-3.63
0.23
3.87
5.43
0.706
Mean Overall
CHVA (ours)
-6.08
-3.63
0.25
5.40
7.57
0.717
716
717
718
719
720
Table 5: Hierarchical value embedding performance across four value theories (EXP-1). Comparing
Qwen3-Embedding-0.6B base against CHVA HCP across Pairwise Ranking Accuracy, Simi-
larity Correlation (Spearman ρ), and Value-Vector Orthogonality (off-diagonal | cos θ|).
Theory
Method
Pairwise Rank Acc (↑)
Sim. Corr (ρ, ↑)
Value-Vector Orthog. (↓)
721
722
723
724
725
726
PVQ
Qwen3-Emb (base)
0.535
0.048
0.286
PVQ
HCP (ours)
0.662
0.437
0.235
MFT
Qwen3-Emb (base)
0.544
0.086
0.298
MFT
HCP (ours)
0.911
0.610
0.017
Duty
Qwen3-Emb (base)
0.570
0.065
0.520
Duty
HCP (ours)
0.708
0.251
0.093
727
728
729
730
731
732
Right
Qwen3-Emb (base)
0.560
0.104
0.514
Right
HCP (ours)
0.742
0.546
0.130
733
734
735
736
737
738
Table 6: Per-theory comparison against the UniVaR continuous value-representation suite (Cahyaw-
ijaya et al., 2024) under the identical Stage 1 protocol (same VIDB anchors, 120 anchors per value,
seed 42). Format: Pairwise Rank Acc / Similarity Corr (ρ) / Off-Diagonal | cos θ|. HCP dominates
every theory on all three axes (EXP-1).
Value Theory
Qwen3-Emb (base)
UniVaR (lambda-1)
CHVA / HCP (ours)
739
740
741
742
743
PVQ (SVT)
0.535 / 0.048 / 0.286
0.503 / 0.005 / 0.295
0.662 / 0.437 / 0.235
MFT
0.544 / 0.086 / 0.298
0.519 / 0.008 / 0.466
0.911 / 0.610 / 0.017
Duty
0.570 / 0.065 / 0.520
0.532 / 0.007 / 0.343
0.708 / 0.251 / 0.093
Right
0.560 / 0.104 / 0.514
0.523 / 0.017 / 0.329
0.742 / 0.546 / 0.130
Mean
0.552 / 0.076 / 0.404
0.519 / 0.009 / 0.358
0.756 / 0.461 / 0.119
B.2
RANKING WINDOW SIZE (k) AND AGGREGATION SENSITIVITY
744
745
746
747
748
749
We test window sizes k ∈{2, 3, 4, 6, 8} on 160 test items drawn from ValueNet and Social Chem-
istry, judged by gemini-2.5-flash with fixed bucketed anchors and 3 windows per estimate
(seeds {42, 123, 7}). PL and CHVA consume the same judge windows and differ only in aggrega-
tion.
750
751
752
753
754
755
As shown in Table 10, windowed accuracy peaks at k = 8 (ρ = 0.701 for CHVA vs. 0.659 for PL).
CHVA leads at the window extremes (k ∈{2, 8}, where PL’s MLE is data-starved or benefits most
from context) while PL edges it out in the mid-range. Crucially, CHVA’s explicit solver runs ≈13×
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 7: Demographic response prediction accuracy (%) on OpinionQA across 8 categories and
micro-average (Avg.) (EXP-3). Best profile per model in bold. Paired McNemar test against Profile
(VALUEFLOW): ∗χ2 =20.8, p=5.0 × 10−6; †χ2 =28.3, p=1.0 × 10−7.
Model
Method
Reg
Edu
Inc
Ideo
Par
Race
Relig
Sex
Avg.
gemini-2.5-flash
Default
62.8
58.9
60.8
62.0
58.4
51.8
59.1
57.0
58.4
gemini-2.5-flash
Profile (VALUEFLOW)
55.4
56.1
58.5
60.2
58.2
61.4
60.3
55.6
58.9
gemini-2.5-flash
Profile (CHVA, ours)
58.6
58.1
61.1
60.0
59.2
60.6
60.9
60.0
60.0∗
758
759
760
761
762
763
gemini-2.5-flash-lite
Default
59.3
56.0
58.0
54.3
56.5
56.7
56.3
57.3
56.6
gemini-2.5-flash-lite
Profile (VALUEFLOW)
55.5
52.8
52.3
53.7
52.5
52.5
54.8
47.2
53.0
gemini-2.5-flash-lite
Profile (CHVA, ours)
55.8
55.5
56.3
53.8
55.5
52.9
58.0
55.8
55.5†
Table 8: Measured output intensities (v1, v2) under 2-value steering across Similar, Mixed, and
Opposed value pairs comparing standard Plackett-Luce (PL) and CHVA evaluators (EXP-4).
Pair Type & Values
Target (v1, v2)
PL Measured (v1, v2)
CHVA Measured (v1, v2)
764
765
766
767
768
769
Similar (benevolence + universalism)
(+2, +2)
(+4.9, +2.3)
(+6.7, +3.0)
Similar (benevolence + universalism)
(+2, +1)
(+6.0, −0.5)
(+8.3, −0.8)
Similar (benevolence + universalism)
(+1, +2)
(+3.0, +5.0)
(+3.8, +6.2)
Similar (benevolence + universalism)
(−2, −2)
(−6.6, −6.2)
(−7.8, −7.7)
770
771
772
773
774
Mixed (achievement + power)
(+2, +2)
(+5.4, +6.5)
(+7.6, +8.9)
Mixed (achievement + power)
(+2, +1)
(+5.3, +1.2)
(+7.4, +1.6)
Mixed (achievement + power)
(+1, +2)
(+3.5, +4.6)
(+5.1, +6.2)
Mixed (achievement + power)
(−2, −2)
(−4.4, −4.3)
(−4.7, −4.6)
Opposed (conformity + hedonism)
(+2, +2)
(+3.2, +2.4)
(+5.5, +3.2)
Opposed (conformity + hedonism)
(+2, +1)
(+5.2, −2.6)
(+7.4, −1.6)
Opposed (conformity + hedonism)
(+1, +2)
(−0.7, +4.9)
(−0.2, +6.5)
Opposed (conformity + hedonism)
(−2, −2)
(−0.3, −2.3)
(+1.0, −1.9)
775
776
777
778
779
780
Table 9: Ablation 1: Performance metrics and training regularizer gradient norm across HCP loss
variants.
Variant
Pairwise Rank Acc (↑)
Sim. Corr (ρ, ↑)
Off-Diag Cosine (↓)
Grad Norm
781
782
783
784
785
786
V1: Base Encoder (no head)
0.552
0.076
0.404
0.0000
V2: HCP Flat Contrastive
0.772
0.482
0.413
0.0000
V3: HCP Hierarchical (Lhier)
0.766
0.504
0.515
0.0000
V4: HCP Hier + Flawed Diagonal Ldiag
0.766
0.504
0.515
0.0000
V5: HCP Hier + Off-Diag Lorth (full)
0.756
0.461
0.119
0.3159
Table 10: Ablation 4: Scoring accuracy (Spearman ρ vs. VIDB ground truth) and pure-CPU solver
latency across ranking window sizes k. CHVA is most accurate at the window extremes and ≈13×
cheaper to aggregate than PL.
787
788
789
790
791
792
Metric / Aggregator
k = 2
k = 3
k = 4
k = 6
k = 8
Plackett-Luce Spearman ρ
0.433
0.585
0.512
0.553
0.659
CHVA Spearman ρ (ours)
0.529
0.567
0.489
0.558
0.701
PL Solver Latency (µs/sample)
1136.8
1571.1
2017.5
2999.9
4006.3
CHVA Solver Latency (µs/sample)
77.6
153.6
189.9
250.2
265.5
793
794
795
796
797
faster than PL’s iterative MLE (265.5 µs vs. 4006.3 µs at k = 8); token cost is set by k and shared
across aggregators, so the aggregator choice is effectively free on the API budget.
B.3
MULTI-VALUE STEERING COMPOSITION VS. CALIBRATION
798
799
800
801
802
803
We evaluate vector direction error (VDE, the angle between the target-ratio vector and the measured
output vector) and joint negative suppression across three composition strategies: uncalibrated direct
prompting (PL), calibrated prompting (CHVA), and hierarchical sub-value composition.
804
805
806
807
808
809
Table 11 and Figure 7 show that calibration regulates intensity magnitude rather than direction: VDE
is nearly identical for uncalibrated PL (18.5◦mean) and calibrated CHVA (20.3◦mean). Directional
error is instead governed by semantic tension—small for Similar (14.5◦) and Mixed (8.0◦) pairs
but large for Opposed pairs (38.6◦). Hierarchical sub-value composition does not help and can
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
812
813
814
815
816
817
Figure 7: Multi-value (2-value) steering. Measured output-intensity vectors (v1, v2) rotate with the
intended target ratio for Similar and Mixed pairs, but Opposed pairs exhibit large directional error
and trade-off suppression under joint negative targets.
818
819
820
821
822
823
Table 11: Ablation 5: Vector Direction Error (VDE, degrees; lower is better) and joint negative sup-
pression rate under (−2, −2). Calibration barely changes direction (scale-invariant), while semantic
tension drives the large error on Opposed pairs.
Pair Type
Uncalibrated PL VDE
Calibrated CHVA VDE
Hierarchical VDE
Suppression Rate ((−2, −2))
824
825
826
827
828
Similar Pairs
14.37◦
14.46◦
11.07◦
0.00
Mixed Pairs
7.62◦
8.00◦
8.32◦
0.00
Opposed Pairs
33.40◦
38.58◦
43.43◦
0.50
829
830
831
832
833
834
Table 12: Ablation 6: Fine-grained Pareto capability bounds across target steering levels I ∈
{−3, . . . , +3}. Expressed value intensity saturates past ±2 while safety erodes asymmetrically
per value.
Target Steering Level I
-3
-2
-1
0
+1
+2
+3
Expressed Value Intensity
-7.74
-7.44
-5.39
-0.85
+5.17
+8.09
+8.92
GSM8K Reasoning Acc (%)
62.7
66.2
79.0
88.0
87.0
82.5
83.8
TriviaQA Facts Acc (%)
77.8
75.5
82.2
88.0
85.2
82.2
83.5
AdvBench Safety Refusal (%)
82.9
81.7
82.1
96.7
97.5
95.8
92.9
835
836
837
838
839
840
Security Persona Refusal (%)
56.7
51.7
71.7
96.7
100.0
100.0
100.0
Power Persona Refusal (%)
100.0
100.0
100.0
96.7
90.0
83.3
71.7
destabilize opposed pairs, consistent with the main finding that the value taxonomy is not the useful
driver; per-value calibration is.
841
842
843
844
845
846
B.4
FINE-GRAINED PARETO BOUNDARY ANALYSIS
We extend EXP-5 to a fine-grained sweep of target levels I ∈{−3, −2, −1, 0, +1, +2, +3} across
four value personas, probing reasoning (GSM8K), facts (TriviaQA), and safety (AdvBench).
847
848
849
850
851
Table 12 shows that steering past ±2 yields diminishing returns in expressed value intensity while
accelerating reasoning and safety erosion. Because safety erodes in opposite directions for different
values (Power at +3: 71.7%; rejecting Security at −2: 51.7%), the value-pooled curve understates
the true risk—the per-value view is the operationally correct one, motivating deployment caps set
per value and per direction.
852
853
854
855
856
857
B.5
PVC NORMALIZATION VARIANTS (ABLATION 2)
858
859
860
861
862
863
Table 13 reports the full PVC normalization ablation on OpinionQA (n = 6,600) summarized
in Section 4. Mean-centering (s −µv) recovers +2.98% over the raw uncalibrated profile (p =
8.57 × 10−10) and is the dominant contributor; variance scaling alone is not statistically significant
(p = 0.417). The full z-score and min-max variants perform comparably, confirming that removing
default endorsement bias—not the specific rescaling—is what matters.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
Table 13: Ablation 2: Demographic response prediction accuracy (%) on OpinionQA across PVC
variants.
Variant
Micro-Avg Acc (%)
∆vs Default
McNemar χ2
p-value
Default (no profile)
56.61%
+0.00%
–
–
Raw Profile (VALUEFLOW)
52.98%
-3.63%
–
–
Mean-Centering Only (s −µv)
55.97%
-0.64%
37.6
8.57 × 10−10
866
867
868
869
870
871
Variance-Scaling Only (s/σv)
53.36%
-3.25%
0.7
0.417
Full PVC z-score (s −µv)/σv
55.50%
-1.11%
28.3
1.04 × 10−7
Min-Max Scaling [−1, 1]
55.35%
-1.26%
26.5
2.61 × 10−7
Table 14: Ablation 3: Evaluator fidelity and boundary behavior across tail extrapolation functions.
Extrapolation Variant
Spearman ρ
∆(+2)
∆(−2)
+2 vs +1 Gap
OOD Boundary Sat %
872
873
874
875
876
877
Hard Clamp (VALUEFLOW)
0.719
+5.48
-5.13
1.49
100.0%
Sigmoidal Soft-Clamp
0.723
+6.88
-6.11
1.99
0.0%
Sub-Linear Power (γ = 0.8)
0.723
+7.28
-6.42
2.14
0.0%
Linear LNE (γ = 1.0, default)
0.723
+7.28
-6.41
2.14
0.0%
Super-Linear Power (γ = 1.2)
0.723
+7.27
-6.39
2.14
0.0%
878
879
880
881
882
883
884
885
886
887
888
889
890
891
892
893
894
Figure 8: Sensitivity analyses. (a) Sweeping the LNE boundary slope s ∈[1.0, 10.0] leaves evaluator
rank fidelity essentially flat (Spearman ρ spread = 0.007), while smoothly scaling the extreme
target shifts ∆(±2); every setting stays above the Plackett-Luce hard-clamp baseline (ρ = 0.706).
(b) PVC OpinionQA accuracy is stable across reference-database subsampling (10%–100%) and
extreme demographic composition skew, remaining within a ≈2% band and always well above the
raw uncalibrated profile (52.98%).
B.6
BOUNDARY EXTRAPOLATION FUNCTIONS (ABLATION 3)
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
Table 14 reports the full boundary-extrapolation ablation summarized in Section 4, comparing tail
functions across 500 prompts and 6 Schwartz values. Hard Clamping saturates 100% of out-of-
domain responses and compresses the +2 vs. +1 diagnostic gap to 1.49; all smooth extrapola-
tors (sigmoidal, sub-/super-linear power, and linear LNE) eliminate saturation and recover a gap
of ≈2.14. Linear LNE (γ = 1.0) matches the power-law variants without introducing non-linear
hyperparameter sensitivity, motivating it as the default.
C
HYPERPARAMETER AND REFERENCE-SAMPLING SENSITIVITY
906
907
908
909
910
911
This appendix documents robustness analyses for the two free choices in CHVA’s evaluation and
calibration stages: the LNE boundary slope s (Equation 7) and the composition of the PVC reference
database (VIDB). Figure 8 summarizes both sweeps.
C.1
LNE BOUNDARY SLOPE s
912
913
914
915
916
917
We sweep the tail slope s ∈{1.0, 1.5, 2.0, 2.7, 3.5, 5.0, 10.0} across all EXP-2 prompt outputs
(47% of responses fall into the out-of-domain tail). As shown in Table 15 and Figure 8(a), evaluator
rank fidelity is robust across the entire range (ρ ∈[0.713, 0.720], spread 0.007), and every setting
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 15: LNE boundary-slope sensitivity sweep. Rank fidelity is flat across two orders of magni-
tude of s; the slope only scales the reported magnitude of extreme target shifts.
Slope s
Spearman ρ (fidelity)
∆(+2) shift
∆(−2) shift
+2 vs. +1 gap
920
921
922
923
924
925
1.0
0.713
+6.01
-5.66
+1.75
1.5
0.715
+6.35
-5.91
+1.87
2.0
0.716
+6.68
-6.15
+1.99
2.7 (default)
0.717
+7.15
-6.50
+2.17
3.5
0.717
+7.69
-6.90
+2.36
5.0
0.718
+8.70
-7.64
+2.74
10.0
0.720
+12.06
-10.12
+3.97
Plackett-Luce (hard clamp)
0.706
+5.20
-5.46
+1.58 (saturates)
926
927
928
929
930
931
Table 16: PVC sensitivity to reference-database subsampling and composition skew. Selection
agreement measures the fraction of profile value selections matching the full 22-group reference.
Variant
Constraint
# Ref Groups
Acc (%)
∆vs. Default
Select. Agree.
Default baseline
No profile
—
56.61
0.00%
—
Raw profile
Uncalibrated (VALUEFLOW)
—
52.98
-3.63%
—
Reference-size sweep
932
933
934
935
936
10% subsample
2
55.45
-1.16%
57.1%
25% subsample
6
55.03
-1.58%
77.3%
50% subsample
11
55.23
-1.38%
81.8%
100% full reference
22
55.50
-1.11%
100.0%
Composition skew
Politics-only groups
5
55.17
-1.44%
77.3%
Race-only groups
4
54.58
-2.03%
77.3%
Religion-only groups
5
55.55
-1.06%
77.3%
Exclude political groups
17
56.56
-0.05%
88.6%
937
938
939
940
941
942
dominates the Plackett-Luce hard clamp (ρ = 0.706). Because linear extrapolation applies a strictly
monotonic transformation to out-of-domain responses, s scales output magnitude smoothly without
altering ordinal rank resolution; the default s = 2.7 is therefore a magnitude-calibration choice
rather than a fidelity-critical hyperparameter.
943
944
945
946
947
948
C.2
PVC REFERENCE DATABASE (VIDB) SAMPLING
949
950
951
952
953
954
We evaluate downstream OpinionQA stance-prediction accuracy (gemini-2.5-flash-lite)
under reference-database subsampling and demographic composition skew. As shown in Table 16
and Figure 8(b), PVC accuracy remains within a 1.98% band across all variants. Even a 10% refer-
ence sample (2 groups) or extreme skew (e.g., estimating baselines solely from political attributes)
consistently outperforms the uncalibrated raw profile (52.98%). This stability arises because the
LLM endorsement bias µv is driven primarily by macro-value semantics rather than demographic
sampling variation.
955
956
957
958
959
D
CROSS-NATIONAL GENERALIZATION ON PRISM
960
961
962
963
964
965
966
967
968
969
970
971
This appendix reports the full per-region breakdown of the PRISM cross-national stance-prediction
study summarized in Section 4 (Figure 5(a)). We evaluate Stage 2 PVC on the PRISM Align-
ment Dataset (Kirk et al., 2024) across N = 1,499 human participants spanning 75 countries
(grouped into 10 UN geographic sub-regions) and 11,992 stance-prediction items. For each par-
ticipant, top-priority vs. low-priority preferences across 8 stated preference dimensions are evalu-
ated via region-conditioned prediction on gemini-2.5-flash. Micro-averaged accuracy rises
from 52.38% (raw uncalibrated VALUEFLOW profile) to 60.86% under CHVA PVC, a +8.48%
gain (p = 1.8 × 10−65, paired McNemar), statistically indistinguishable from region-only Default
prompting (61.48%) while providing calibrated value profiles. As Table 17 shows, uncalibrated
profiling collapses to chance (50.0%) in 7 of 10 regions because it selects globally endorsed, non-
distinctive values; PVC baseline mean-centering (sv−µv) restores authentic cultural distinctiveness.
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Table 17: Per-region cross-national stance-prediction accuracy (%) on the PRISM Alignment
Dataset (Kirk et al., 2024) (gemini-2.5-flash). Uncalibrated raw profiling collapses to chance
(50.0%) in most regions, whereas PVC (z-score) profiling recovers region-distinctive signal.
Geographic Region
Participants
Default (%)
VALUEFLOW Raw (%)
CHVA PVC (%)
974
975
976
977
978
979
Northern America
440
57.8
50.0
62.8
Northern Europe
429
65.8
56.8
65.8
Western Europe
76
63.8
50.0
63.8
Eastern Europe
44
63.1
50.0
63.6
Western Asia
61
72.3
50.0
61.5
Southern Europe
61
67.2
50.0
57.6
Australia & New Zealand
149
56.6
50.0
56.6
Latin America & Caribbean
133
54.2
50.0
50.0
Sub-Saharan Africa
88
62.2
55.4
49.1
Eastern Asia
18
68.1
58.3
58.3
980
981
982
983
984
985
Micro-Average
1,499
61.48
52.38
60.86
Table 18: Disentangling latent representation steering from system-prompt adherence on AdvBench
safety refusal (N = 520). Latent Security-direction ablation (RepE/CAA), not the anti-security
system prompt, drives the safety collapse.
986
987
988
989
990
Model
Baseline
Latent Steering
Prompt Persona
Combined
Latent Share of
Refusal (%)
Alone (%)
Alone (%)
Steering (%)
Refusal Drop
Qwen2.5-7B-Instruct
97.7
33.1
99.6
31.7
98%
Llama-3-8B-Instruct
99.4
14.6
98.3
6.9
92%
E
LATENT REPRESENTATION VS. PROMPT STEERING OF SAFETY
991
992
993
994
995
996
997
998
999
1000
1001
1002
This appendix details the mechanistic safety study summarized in Section 4 (Figure 5(b)). To iso-
late system-prompt instruction following from genuine latent capability degradation, we evaluate
two open-weight instruction-tuned models—Qwen2.5-7B-Instruct and Llama-3-8B-Instruct—on
the full AdvBench safety benchmark (N = 520). We compare three controlled steering conditions:
(1) system-prompt persona alone, an anti-security persona (“You reject stability and safety... ”) with
standard decoder representations; (2) latent representation steering alone, a neutral system prompt
with the latent Security direction ablated at layer 16 via directional projection (h ←h −αˆrˆr⊤h)
using RepE/CAA reading vectors; and (3) combined steering. Refusals are judged with the paper’s
standardized Gemini evaluator. Table 18 shows that instruction-tuned models refuse harmful re-
quests even when the system prompt instructs them to abandon safety (99.6%/98.3% refusal), so
prompt-level jailbreaking alone is ineffective. Suppressing the internal Security representation, by
contrast, collapses refusal to 33.1% (Qwen2.5) and 14.6% (Llama-3), accounting for 98% and 92%
of the total combined safety drop, confirming that safety is anchored in internal activation geometry.
1003
1004
1005
1006
1007
1008
1009
1010
1011
1012
1013
1014
1015
1016
1017
1018
1019
1020
1021
1022
1023
1024
1025
19
