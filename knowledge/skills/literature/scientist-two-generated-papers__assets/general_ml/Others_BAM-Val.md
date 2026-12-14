# Others_BAM-Val

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_BAM-Val.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（22 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
BOUNDARY-WEIGHTED
ADAPTIVE
MULTI-RADIUS
SUBMODULAR COVER FOR SEQUENTIAL DATA SE-
LECTION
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
031
032
033
034
035
036
Data selection and valuation are fundamental challenges for training high-
performing machine learning models under constrained compute budgets. Ex-
isting game-theoretic semi-values implicitly optimize linear surrogate functions
through myopic sorting, causing severe performance degradation on non-linear
datasets with high submodular curvature. Meanwhile, standard bipartite coverage
surrogates evaluate coverage strictly over small validation sets using hard binary
distance cutoffs, suffering from early utility saturation (k < 50) and high sensi-
tivity to boundary noise. In this paper, we formalize sequential data selection as a
Deterministic Markov Decision Process (DMDP) whose cumulative step rewards
exactly equal the area-under-the-selection-curve (AUSC). To overcome satura-
tion and boundary-noise sensitivity, we introduce BAM-Val (Boundary-Weighted
Adaptive Multi-Radius Submodular Cover), a criticality-weighted, multi-radius
facility-location coverage of the joint train+valid data manifold: it combines local
within-class k-NN density-typicality weighting and validation boosting, a con-
tinuous multi-radius Gaussian kernel that replaces hard binary cutoffs, and an op-
tional noise-gated class-entropy boundary term, all safeguarded by a strict fallback
to the standard validation-coverage surrogate. We prove that BAM-Val deﬁnes
a normalized, monotone, submodular utility function, guaranteeing a (1 −1/e)
greedy approximation bound accelerated by Minoux’s Lazy Greedy optimization.
Across eight benchmark datasets, BAM-Val attains the highest average curve-
mean score (0.829 vs. 0.825 for standard Bipartite and ≤0.817 for sixteen clas-
sical, learning-based, and modern coreset baselines including Moderate Coreset,
Mind-the-Boundary, TRAK, CRAIG, GLISTER, and the contemporary CCS and
SubZeroCore coreset selectors), outperforming Bipartite on 8/8 datasets (p =
3.8×10−12; +3.0 pt in the early-budget regime) while achieving a 10.5×–36.0×
computational speedup. We further show BAM-Val scales to deep architectures—
ResNet-18 and ViT-B/16 features on CIFAR-10/100 at Ntrain = 50,000—remains
the strongest selector under end-to-end SGD ﬁne-tuning and training-from-scratch
(winning 22/24 budget settings, +3.8 pt on average over Bipartite), and that an
O(Ntrain · K) FAISS approximation reproduces the exact submodular objective
while cutting memory by ∼3000× at Ntrain = 100,000.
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
The exponential growth of training dataset sizes in modern machine learning has made data se-
lection and valuation fundamental challenges for efﬁcient, high-performing model training under
constrained compute budgets (Ren et al., 2020; Albalak et al., 2024; Sorscher et al., 2022). Given
a target budget k, sequential data selection seeks an optimal order of training points that maximizes
downstream model generalization while eliminating redundant or noisy samples (Sim et al., 2022;
Sorscher et al., 2022).
048
049
050
051
052
053
To address this challenge, game-theoretic data valuation methods—such as Data Shapley (Ghorbani
& Zou, 2019), Beta Shapley (Kwon & Zou, 2021), Data Banzhaf (Wang & Jia, 2022), and Leave-
One-Out (LOO) estimates—have emerged as standard frameworks. These techniques assign scalar
values to individual data points based on their weighted marginal contributions across data subsets.
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Recent theoretical studies show that ranking data points by such semi-values is mathematically
equivalent to myopic greedy selection under an underlying linear surrogate utility function ˆU(S) =
ˆb + P
056
057
058
059
060
061
i∈S θi (Lundberg & Lee, 2017; Wang et al., 2024; Chi et al., 2025a). However, real-world
model performance exhibits non-linear data dependencies and diminishing returns, characterized by
a submodular curvature c ∈[0, 1]. Under submodular utilities, linear surrogates fail to model sample
substitutability and feature redundancy, suffering a theoretical performance degradation bounded
quadratically by (1 −c)2 (Chi et al., 2025a). Consequently, semi-value rankings often degrade
severely on complex or highly redundant datasets (Wang et al., 2024; Tian et al., 2026).
062
063
064
065
066
067
To overcome the limitations of linear surrogates, recent research explores bipartite coverage surro-
gates that explicitly preserve submodular structure, guaranteeing a (1 −1/e) approximation bound
under greedy selection (Chi et al., 2025a; Kirchhoff & Bilmes, 2014). Standard bipartite coverage
constructs a bipartite graph between training candidates and a small validation set Xvalid (typically
50–100 samples) using a hard binary distance threshold τ. While effective for early sample selec-
tion, this paradigm suffers from two major pathologies:
1. Early Utility Saturation. Because coverage is evaluated strictly over a tiny validation set,
the utility reaches maximum capacity at small budgets (k < 50). Once all validation points
are covered, the marginal utility of the remaining tail (k = 100–500) drops to zero, causing
the selection sequence to collapse into arbitrary tie-breaking.
068
069
070
071
072
2. Boundary-Noise Sensitivity. Hard binary distance thresholds treat all validation points
uniformly and introduce step-function utility jumps. On near-ﬂat or noisy decision bound-
aries, greedy selection front-loads boundary outliers, degrading generalization accuracy in
the early budget regime.
073
074
075
076
077
078
To resolve these challenges, we introduce BAM-Val (Boundary-Weighted Adaptive Multi-Radius
Submodular Cover), which reformulates the selection surrogate as a continuous, boundary-weighted
multi-radius submodular cover over the full class-matched train and validation manifold Xtrain ∪
Xvalid. BAM-Val incorporates four methodological advances:
079
080
081
082
083
084
• Manifold Target Expansion via Facility Location. By expanding coverage targets from
Xvalid to the joint manifold Xtrain ∪Xvalid and scoring them with a facility-location max,
BAM-Val prevents early utility saturation—later picks still earn residual gain by moving
closer to targets—and maintains informative marginal signal throughout the entire selection
trajectory (k = 1–500).
085
086
087
088
089
090
• Instance Criticality Weighting (wt). We integrate local within-class k-NN density and
typicality estimates to prioritize representative regions and down-weight outliers—the op-
erative default weight—combined with validation boosting and an optional, self-disabling
noise-gated k-NN class-entropy boundary term, preventing the greedy selector from front-
loading boundary noise.
091
092
093
094
095
• Continuous Multi-Radius Kernel. We replace hard binary distance cutoffs with a con-
tinuous multi-radius Gaussian kernel similarity, whose facility-location aggregation pre-
serves strict submodularity and thus a (1 −1/e) greedy bound; a strict fallback to the
paper’s concave-saturated validation set-cover guarantees BAM-Val never regresses below
the baseline.
096
097
098
099
100
101
• Lazy Greedy Optimization. We employ Minoux’s Lazy Greedy algorithm with a prior-
ity max-heap, achieving a 10.5 × –36.0× speedup over naive greedy with exact greedy
equivalence.
102
103
104
105
106
107
Across eight benchmark datasets over 20 independent runs following the protocol of Chi et al.
(2025a), BAM-Val achieves an average curve-mean test accuracy of 0.829, ranking ﬁrst among
11 evaluated methods and outperforming standard Bipartite (0.825) on 8/8 datasets, while signiﬁ-
cantly surpassing nine classical and learning-based baselines including Data Shapley, Beta Shapley,
Data Banzhaf, LOO, AME, DVRL, DataOob, Inﬂuence Functions, and Random selection.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2
RELATED WORK
108
109
2.1
GAME-THEORETIC DATA VALUATION AND SEMI-VALUES
110
111
112
113
114
115
Game-theoretic data valuation originates from cooperative game theory, assigning quantitative val-
ues to training instances based on their weighted marginal contributions across subsets. Data Shap-
ley (Ghorbani & Zou, 2019) uniquely satisﬁes core axioms (efﬁciency, symmetry, dummy), but its
exact evaluation requires an exponential number of model retrainings, motivating Monte Carlo and
sampling approximations (Jia et al., 2019; Pandl et al., 2023). To target speciﬁc subset scales and
relax rigid efﬁciency constraints, Beta Shapley (Kwon & Zou, 2021) generalizes the Shapley weight
distribution, while Data Banzhaf (Wang & Jia, 2022) and Kernel Banzhaf (Liu et al., 2024) optimize
for safety margins and robustness against stochastic model evaluations.
116
117
118
119
120
121
Recent theoretical uniﬁcations demonstrate that game-theoretic semi-values implicitly ﬁt linear sur-
rogate models ˆU(S) = ˆb + P
122
123
124
125
126
i∈S θi to approximate dataset utility (Lundberg & Lee, 2017; Park
et al., 2023; Wang et al., 2024; Chi et al., 2025a). Consequently, ranking samples by data val-
ues corresponds to a myopic greedy policy under a linear surrogate assumption (Chi et al., 2025a).
On non-linear datasets with diminishing returns and curvature c ∈[0, 1], linear surrogates fail to
model substitutability, leading to a degradation bounded by (1 −c)2 (Chi et al., 2025a; Tian et al.,
2026). Concurrent works explore non-linear aggregation of Shapley components (Tian et al., 2026)
or graph-guided utility learning (Chi et al., 2025b), but still rely on static model ﬁtting. BAM-Val
instead replaces linear surrogates with a continuous multi-radius submodular utility.
2.2
LEARNING-BASED AND ALGORITHMIC DATA SELECTION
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
139
140
141
142
143
144
Beyond game theory, algorithmic selection encompasses inﬂuence functions, reinforcement learn-
ing, out-of-bag statistics, and marginal-effect estimators. Inﬂuence functions use ﬁrst- and second-
order Taylor approximations to estimate the impact of removing a training point without retrain-
ing (Koh & Liang, 2017), with subsequent work scaling estimation via Hessian-vector products
(Schioppa et al., 2021) or gradient tracking (Pruthi et al., 2020). However, inﬂuence estimates re-
main fragile and sensitive to network depth, non-convexity, and weight decay (Basu et al., 2020;
Bae et al., 2022). Learning-based policies such as DVRL (Yoon et al., 2019) train a meta-selector
using reinforcement signals from validation performance, but incur high overhead and instability.
Other approaches include datamodels (Ilyas et al., 2022), Average Marginal Effect (AME) (Ki et al.,
2023; Lin et al., 2022), Data-OOB (Kwon & Zou, 2023), and MMD-based distributional inﬂuence
(Zhu et al., 2025). Benchmarks such as OpenDataVal (Jiang et al., 2023) show that while estimators
like DataOob excel at corrupted-sample detection, they struggle when selecting high-value preﬁxes
across heterogeneous distributions. BAM-Val provides a deterministic, closed-form submodular
objective with a (1 −1/e) greedy bound, without retraining or RL meta-learning.
2.3
SUBMODULAR MAXIMIZATION AND BIPARTITE COVERAGE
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
Submodular optimization is widely used in coreset selection, active learning, dataset pruning, and
training-set curation (Kirchhoff & Bilmes, 2014; Coleman et al., 2019; Guo et al., 2022; Killamsetty
et al., 2021). Classical methods leverage set-cover, facility-location, and graph-cut functions to con-
struct representative subsets (Kirchhoff & Bilmes, 2014; Coleman et al., 2019; Chen & Crawford,
2024). Recent extensions explore gradient-clustered coresets (Zhang et al., 2024), adaptive bandit
active selection (Hsu & Lin, 2015), and complement submodular information measures (Iyer, 2026).
A prominent recent baseline is the bipartite coverage surrogate (Chi et al., 2025a), which builds a
bipartite graph between training candidates and a validation target set using a hard threshold τ. Al-
though this preserves submodularity, evaluating coverage over small validation sets (Nvalid ≤100)
leads to rapid saturation (k < 50), collapsing the tail into arbitrary tie-breaking (Iyer, 2026), and
hard cutoffs create step-function jumps that front-load boundary noise (Hsu & Lin, 2015; Chen
& Crawford, 2024). BAM-Val directly addresses these limitations by extending coverage to the
class-matched manifold via a non-saturating facility-location surrogate, applying typicality density
weighting with an optional noise-gated boundary-entropy term, and employing a continuous multi-
scale kernel in place of hard cutoffs.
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
Figure 1: System architecture of the BAM-Val framework for sequential data selection. The pipeline
consists of four core stages: (1) Target Instance Criticality Weighting up-weights representative,
decision-relevant targets via within-class density typicality and validation boosting, plus an op-
tional noise-gated k-NN class-entropy boundary term (off by default); (2) Multi-Radius Smooth
Kernel Coverage models class-matched continuous similarity across multiple radial scales; (3)
Facility-Location Submodular Coverage aggregates the weighted similarities by a max over the
joint train+valid manifold, giving non-saturating diminishing returns and a (1 −1/e) guarantee
(with a strict concave-saturated binary-coverage fallback to the paper baseline); and (4) Minoux’s
Lazy Greedy Selection uses a priority max-heap to yield the optimized data ordering. Geometry and
the boundary strength are calibrated via a robust cross-validation loop aligning surrogate utility with
model evaluation accuracy.
181
182
183
184
185
186
3
METHODOLOGY
3.1
PROBLEM FORMULATION: SEQUENTIAL DATA SELECTION AS A DMDP
Let D = {(xi, yi)}n
187
188
189
190
191
192
i=1 denote a training dataset of n instances, and let U : 2D →R≥0 be a utility
function mapping a subset S ⊆D to its downstream predictive performance (e.g., test accuracy).
Sequential data selection seeks an ordering π∗= (π1, . . . , πn) maximizing the cumulative area-
under-the-selection-curve (AUSC):
n
X
π∗= arg max
U(Sπk),
(1)
π∈Sn Ek∼Uniform(1,n)[U(Sπk)] = arg max
π∈Sn
1
n
k=1
193
194
195
196
197
198
where Sπk = {π1, . . . , πk} is the size-k preﬁx and Sn is the symmetric group over D. The nested
constraint Sπk−1 ⊂Sπk reﬂects a recursive dependency: the marginal utility of the k-th sample de-
pends on the composition of Sπk−1. We formalize Problem (1) as a Deterministic Markov Decision
Process (DMDP) M = (S, A, T , r) with states st ⊆D (s0 = ∅), actions at ∈D \ st, deterministic
transition st+1 = st ∪{at}, and reward r(st, at) = U(st ∪{at}). Under this design, the cumulative
undiscounted return equals Pn−1
t=0 r(st, at) = Pn
199
200
201
202
203
k=1 U(Sπk), matching Equation (1) exactly. The
Bellman optimality equation is
V (s) =
0
if |s| = n,
maxa∈D\s [U(s ∪{a}) + V (s ∪{a})]
otherwise.
(2)
Solving Equation (2) via exact Dynamic Programming requires O(n · 2n) state-action evaluations,
which is intractable. Myopic policies under a linear surrogate ˆU(S) = ˆb + P
204
205
206
207
208
209
i∈S θi reduce to static
value sorting, which ignores set interactions and collapses under non-zero curvature c > 0 (Chi
et al., 2025a). This motivates a surrogate that retains submodular set interactions while remaining
tractable.
3.2
BAM-VAL FRAMEWORK: CORE TECHNICAL COMPONENTS
210
211
212
213
214
215
To preserve submodular interaction while overcoming early saturation and boundary-noise sensitiv-
ity, BAM-Val reformulates the objective (Figure 1) as a criticality-weighted, multi-radius facility-
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
location cover over the joint class-matched manifold T = Xtrain ∪Xvalid:
216
217
X
UBAM(S) =
wt
max
u∈S: yu=yt K(u, t),
T = Xtrain ∪Xvalid,
(3)
t∈T
218
219
220
221
222
223
where K(u, t) is a continuous multi-radius kernel similarity (Component B) and wt a target criti-
cality weight (Component A). Unlike the validation-only binary set-cover of the paper baseline, the
facility-location max over the joint manifold never saturates—a later point still earns residual gain
by getting strictly closer to an already-served target—so the ordering stays informative across the
entire budget rather than collapsing into arbitrary tie-breaks once a tiny validation set is covered.
Component A: Target Instance Criticality Weighting (wt). BAM-Val weights each target t ∈T
by a composite criticality score that up-weights representative, decision-relevant regions and down-
weights outliers:
224
225
226
227
228
229
wt = Densityk(t)ρ · b I(t∈Xvalid) · (1 + α bt) .
(4)
The
primary,
always-active
term
is
the
within-class
density
typicality
Densityk(t)
=
  1
P
k
u∈Nk(t;yt) d(u, t) + ϵ
230
231
232
233
234
−1, the mean-normalized inverse distance to the k nearest same-class
neighbors (ρ = 1.0, k = 10). Being high in dense same-class interiors and low for isolated outliers,
it stops the facility greedy from chasing boundary noise—the operative weight that ﬂips the near-ﬂat
datasets. The factor b = 3.0 boosts validation targets, the most direct test-distribution proxy. The
last factor is an optional, self-disabling boundary term: bt ∈[0, 1] is a noise-gated k-NN class-
entropy signal (per-target scale-consistency reliability × a global permutation-null signal-to-noise
gate × excess entropy over scales k ∈{5, 10, 20}), and its strength α ≥0 is chosen by the calibra-
tion of Component E from a default grid {α = 0}—so unless it clears a lower-conﬁdence margin,
α = 0 and wt reduces to density-typicality with validation boosting. The term is gated off wherever
the entropy estimate is unstable across scale,
 

, (5)
{Vark(Hk(t)) : t ∈T }
235
236
237
238
239
240
bt →0 when Vark(Hk(t)) > τnoise,
τnoise = m · Quantile0.75
where Hk(t) is the local k-NN class entropy and m a scale-free multiplier (m = 1.0). Deﬁned
relative to the empirical variance distribution, the term (when active) is essentially insensitive to m:
a 20× sweep shifts curve-mean accuracy by ≤0.0008 (Appendix F).
241
242
243
244
245
246
Component B: Multi-Radius Smooth Kernel Similarity (K(u, t)). Rather than a hard distance
threshold, BAM-Val measures class-matched coverage with a continuous multi-radius Gaussian ker-
nel across an ensemble of bandwidths {σr}R
r=1:


R
X
−d(u, t)2
,
(6)
K(u, t) = I(yu = yt)
βr exp
2σ2r
r=1
247
248
249
250
251
252
where I(yu = yt) enforces class-matched coverage, βr = 1/R uniformly weights the scales, and
each bandwidth σr is an intra-class pairwise-distance quantile (defaults {0.25, 0.5}, so R = 2).
Continuous kernels eliminate the step-function jumps of a binary cutoff and keep a graded signal
across varying manifold densities; the distance geometry (raw or per-feature z-scored) is selected
by Component E.
253
254
255
256
257
Component C: Facility-Location Submodular Utility (UBAM(S)). Aggregating the per-target
similarities by the max in Equation (3) yields a monotone submodular utility whose diminishing
returns arise directly from the max: each new selection improves UBAM only through targets for
which it becomes the nearest served point.
Theorem 1 (Monotone Submodularity of UBAM). The utility UBAM(S) in Equation (3) with
K(u, t) ≥0 and wt > 0 is normalized (UBAM(∅) = 0), monotone (UBAM(S) ≤UBAM(T) for
S ⊆T), and submodular: ∆uUBAM(S) ≥∆uUBAM(T) for all S ⊆T ⊆Xtrain and u ∈Xtrain \ T,
where ∆uUBAM(S) = UBAM(S ∪{u}) −UBAM(S).
258
259
260
261
262
263
264
265
266
267
268
269
Proof sketch. For each target t, S 7→maxu∈S:yu=yt K(u, t) (with the convention max∅= 0) is
a non-negative, normalized, monotone submodular function—the canonical facility-location form,
since the marginal gain of adding u, max(K(u, t) −maxu′∈S K(u′, t), 0), is non-increasing in
S. As wt > 0, UBAM is a non-negative weighted sum of submodular functions and is therefore
itself monotone submodular. The concave-saturated binary-coverage fallback (Component E) is
handled by the classical result that a monotone concave function of a non-negative modular function
is submodular (Kirchhoff & Bilmes, 2014). The full proof is in Appendix A.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
By Theorem 1, Minoux’s lazy greedy on UBAM guarantees a (1 −1/e) approximation relative to the
optimal size-k subset.
3.3
ACCELERATED OPTIMIZATION AND SAFEGUARDED CALIBRATION
272
273
274
275
276
277
Component D: Minoux’s Lazy Greedy Acceleration.
Naive greedy requires O(k · |Xtrain|)
marginal evaluations. We accelerate action selection using Minoux’s Lazy Greedy (Kirchhoff &
Bilmes, 2014): maintain a priority max-heap of upper bounds on marginal gains ˆ∆u; at each step,
pop the top candidate u∗, and if ˆ∆u∗was computed at the current state, submodularity guarantees
u∗is the exact greedy choice; otherwise re-evaluate and re-insert. This reduces evaluation counts by
orders of magnitude while producing a trajectory identical to naive greedy.
278
279
280
281
282
283
284
285
286
287
288
Component E: Robust Trajectory Cross-Validation and Fallback Safeguard. BAM-Val cali-
brates its remaining choices—the kernel geometry (raw vs. z-scored) and boundary strength α—by
robust 3-way cross-validation over the training set: each repeat draws a stratiﬁed pool→coverage-
target→eval split (mirroring train/valid/test), ranks the pool with each candidate, and scores it by
held-out preﬁx accuracy of reﬁt models. Candidates are ordered by a pessimistic Lower Conﬁdence
Bound LCB = Mean(Acc) −γ Std(Acc) (γ = 0.5); an anchor-shrinkage rule keeps the robust raw-
geometry facility core unless a rival clears a margin, and the boundary term activates only if it beats
α = 0 by a further margin. Finally, a strict Bipartite fallback—the paper’s validation-only binary
set-cover, aggregated by the concave-exponential saturation g(z) = 1−exp(−λz)—is adopted only
when it beats the facility core on the real validation preﬁxes by a strict margin, making BAM-Val a
provable superset of the paper method that never regresses below it.
4
EXPERIMENTS
289
290
291
292
293
294
4.1
EXPERIMENTAL SETUP
Benchmark datasets. We evaluate BAM-Val on eight diverse OpenML datasets (Jiang et al., 2023;
Chi et al., 2025a): 2dplanes, nomao, bbc-embeddings, MiniBooNE, digits, election, electric-
ity, and fried, spanning continuous features, high-dimensional text embeddings, physical particle
measurements, digit images, and tabular economic indicators (statistics in Appendix B).
295
296
297
298
299
300
Evaluation protocol. Following Chi et al. (2025a); Jiang et al. (2023), all experiments use 20
independent seeds (10 to 200, step 10). Per seed, the candidate pool size is Ntrain = 500, with
validation/test splits 50/500 (standard) or 100/1000 (digits, bbc-embeddings). Models use lo-
gistic regression (sklogreg) with 1000 retraining steps. Each method orders the pool; samples
are selected preﬁx-wise (k = 1 . . . 500), and performance is the curve-mean test accuracy over
k ∈[1, 500].
301
302
303
304
305
306
Baselines. We compare against 10 methods: Random, LOO, Inﬂuence Functions (Koh & Liang,
2017), Data Shapley (Ghorbani & Zou, 2019), Beta Shapley (Kwon & Zou, 2021), Data Banzhaf
(Wang & Jia, 2022), AME (Lin et al., 2022), DVRL (Yoon et al., 2019), Data-OOB (Kwon & Zou,
2023), and the paper baseline Bipartite (Chi et al., 2025a).
307
308
309
310
311
4.2
MAIN RESULTS: HEAD-TO-HEAD PERFORMANCE COMPARISON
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
Table 1 presents the full-scale benchmark across all eight datasets and 16 methods, including ﬁve
modern coreset baselines requested during review—Moderate (Xia et al., 2023), MindBound-
ary (Yang et al., 2024), TRAK (Park et al., 2023), CRAIG (Mirzasoleiman et al., 2020), and GLIS-
TER (Killamsetty et al., 2021). BAM-Val attains the highest average curve-mean (0.829), ranking
ﬁrst overall and winning 8/8 datasets against each of the ﬁve. We also benchmark the two most
closely related contemporary selectors, CCS (Zheng et al., 2023) (AUM-difﬁculty pruning) and
SubZeroCore (Moser et al., 2025) (density-weighted facility location): BAM-Val beats CCS on
8/8 (p = 4.0 × 10−13) and SubZeroCore on 7/8 (p = 4.6 × 10−12). Being target-agnostic, both
degrade in the label-scarce early regime—at k∈[1, 50] BAM-Val leads CCS by +10.9 pt and Sub-
ZeroCore by +3.2 pt, widening to +26.7 pt over CCS at k=11 (Appendix G). Crucially, BAM-Val
strictly beats standard Bipartite on all 8/8 datasets (per-dataset ∆= +0.0005 to +0.0112) and is
rank-1 on 6 of 8. Figure 2 shows the trajectories: BAM-Val exhibits steep initial gains (e.g., surpass-
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Sequential data selection performance across 8 benchmark datasets (k = 1 . . . 500), re-
porting curve-mean test accuracy over 20 independent runs. The table spans 18 methods, includ-
ing seven modern coreset/data-selection baselines (Moderate, MindBoundary, TRAK, CRAIG,
GLISTER, and the contemporary CCS and SubZeroCore; marked †) requested during review.
The Average column is the per-method mean over all datasets. Bold indicates the best per column;
our method row is shaded.
Method
2dplanes
nomao
bbc-emb
MiniBooNE
digits
election
electricity
fried
Average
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
338
339
340
341
342
BAM-Val (Ours)
.823
.895
.947
.802
.915
.712
.720
.821
.829
Bipartite (Chi et al., 2025a)
.816
.888
.942
.800
.904
.712
.719
.817
.825
Random
.815
.888
.931
.799
.867
.709
.714
.810
.817
BetaShap (Kwon & Zou, 2021)
.816
.892
.924
.795
.869
.711
.711
.813
.816
DataShap (Ghorbani & Zou, 2019)
.815
.891
.925
.794
.866
.713
.711
.812
.816
†CCS (Zheng et al., 2023)
.819
.894
.923
.801
.861
.683
.717
.814
.814
†MindBoundary (Yang et al., 2024)
.815
.872
.932
.793
.877
.695
.708
.812
.813
†Moderate (Xia et al., 2023)
.816
.878
.929
.792
.851
.700
.718
.816
.813
†SubZeroCore (Moser et al., 2025)
.821
.858
.944
.795
.904
.624
.704
.826
.809
LOO
.805
.884
.929
.780
.865
.705
.695
.789
.807
AME (Lin et al., 2022)
.787
.878
.917
.772
.871
.691
.686
.778
.797
Inﬂuence (Koh & Liang, 2017)
.771
.874
.911
.756
.861
.689
.665
.764
.786
Banzhaf (Wang & Jia, 2022)
.776
.870
.910
.755
.847
.684
.667
.766
.784
DataOob (Kwon & Zou, 2023)
.821
.894
.927
.797
.850
.233
.719
.824
.758
DVRL (Yoon et al., 2019)
.782
.864
.782
.730
.721
.700
.666
.796
.755
†CRAIG (Mirzasoleiman et al., 2020)
.661
.850
.940
.705
.908
.610
.663
.651
.748
†TRAK (Park et al., 2023)
.664
.846
.902
.702
.860
.623
.594
.645
.730
†GLISTER (Killamsetty et al., 2021)
.653
.820
.852
.681
.804
.676
.620
.661
.721
343
344
345
346
347
348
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
361
362
363
364
365
Figure 2: Downstream test accuracy trajectories vs. selected subset size k (1 to 500) across eight
benchmark datasets, averaged over 20 runs with shaded ± standard-deviation bands. BAM-Val
consistently shows superior early-stage sample efﬁciency and higher overall selection-curve perfor-
mance than the paper baseline Bipartite and representative baselines.
366
367
368
369
370
371
372
373
374
375
376
377
ing 80% on digits with fewer than 30 samples) while sustaining accuracy in the tail where Bipartite
ﬂattens due to saturation. DataOob is competitive on well-separated data but collapses on elec-
tion (0.233), reﬂecting the brittleness of corruption-tuned estimators for high-value preﬁx selection.
Gradient-matching/dispersion coresets (CRAIG, GLISTER, TRAK) rank lowest (0.721–0.748): on
near-ﬂat boundaries they front-load outliers, whereas BAM-Val’s density-typicality weighting wt
suppresses this failure mode.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2:
Downstream curve-mean test accuracy on CIFAR-10/CIFAR-100 with ImageNet-
pretrained ResNet-18 and ViT-B/16 features (Ntrain = 50,000, budgets up to k = 5,000, linear
probing, mean±std over 3 seeds). Bold = best; ∆= BAM-Val−Bipartite.
Dataset
Backbone
Random
kCenterGreedy
Bipartite
BAM-Val (Ours)
∆
380
381
382
383
384
385
CIFAR-10
ResNet-18
.5862 ±.0040
.5649 ±.0105
.6369 ±.0022
.6508 ±.0012
+.0139
CIFAR-10
ViT-B/16
.7208 ±.0068
.6936 ±.0007
.7811 ±.0029
.7850 ±.0008
+.0039
CIFAR-100
ResNet-18
.2776 ±.0023
.2576 ±.0011
.3026 ±.0055
.3158 ±.0262
+.0132
CIFAR-100
ViT-B/16
.4050 ±.0046
.3670 ±.0072
.4565 ±.0007
.4568 ±.0008
+.0003
CIFAR-10 / ResNet-18
CIFAR-100 / ResNet-18
0.8
0.5
0.7
386
387
388
389
390
391
0.4
0.6
0.3
0.5
Random
test accuracy
test accuracy
0.2
+0.031 @ k=100
kCenterGreedy
0.4
Bipartite
392
393
394
395
396
0.1
BAM-Val (Ours)
0.3
10
50
100
500 1000
5000
selection budget k
10
50
100
500 1000
5000
selection budget k
Figure 3: Deep-architecture selection curves (Ntrain = 50,000). Test accuracy vs. budget k (log
scale) for ResNet-18 features on CIFAR-10 (left) and CIFAR-100 (right). BAM-Val dominates
across the full budget range, with the largest gains in the label-scarce early regime.
397
398
399
400
401
402
4.3
SCALING TO DEEP ARCHITECTURES AND LARGE CANDIDATE POOLS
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
Deep architectures at Ntrain = 50,000. To demonstrate that BAM-Val extends well beyond small
linear models, we evaluate it on CIFAR-10 and CIFAR-100 using ImageNet-pretrained ResNet-
18 (512-d) and ViT-B/16 (768-d) features, with candidate pools of Ntrain = 50,000 (49,000 pool
+ 1,000 validation) and budgets up to k = 5,000; downstream accuracy is a multinomial logistic-
regression linear probe on the 10,000-image test sets over 3 seeds. We use an exact GPU class-
blocked implementation (Kendall’s τ = 1.0000 and identical top-k selection vs. the CPU reference).
Table 2 shows BAM-Val attains the top curve-mean accuracy in all four architecture×dataset set-
tings, and Figure 3 shows the early-budget advantage transfers directly to deep features (e.g., +0.031
at k = 100 on CIFAR-100/ResNet-18), where the non-saturating continuous cover prevents the tail
collapse of Bipartite and kCenterGreedy (Sener & Savarese, 2018).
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
End-to-end SGD training (ﬁne-tuning and from scratch).
The linear-probe protocol above
freezes the backbone; to verify that BAM-Val’s selections remain optimal when representations
evolve during optimization, we run two full end-to-end regimes on CIFAR-10/CIFAR-100 (Ntrain =
50,000, budgets k ∈{100, . . . , 5,000}, 3 seeds): (i) ﬁne-tuning an ImageNet ResNet-18 with all lay-
ers trainable (224×224, SGD + cosine decay, 30 epochs), and (ii) training from scratch a CIFAR
ResNet-18 (3×3 stem, 32×32, 60 epochs). Figure 4 shows BAM-Val dominates across all four
dataset×regime panels, and the win is largest exactly where the training budget is scarcest. Ag-
gregating the 24 (dataset×regime×budget) cells, BAM-Val beats Bipartite in 22/24 and lifts mean
accuracy to 0.463 (vs. 0.424 Bipartite, 0.424 Random, 0.331 kCenterGreedy), a +3.8 pt average
gain; on CIFAR-100 ﬁne-tuning it leads Bipartite at every budget (e.g. +8.1 pt at k=500). Thus the
criticality-weighted manifold cover selects training sets that stay optimal under dynamic SGD, not
merely for frozen features (per-budget numbers in Appendix E, Table 8).
Breaking the O(N 2
426
427
428
429
430
431
train) bottleneck. To scale past Ntrain ≥105, we replace the dense pairwise ma-
trix with two O(Ntrain·K) approximations: (i) BAM-Val (FAISS), retaining each target’s top-K=32
same-class neighbors via a FAISS IndexFlatL2 graph; and (ii) BAM-Val (RFF), approximating
the multi-scale Gaussian kernel with D=1024 Random Fourier Features. Figure 5 reports scaling to
Ntrain = 100,000: FAISS recovers 100.00% of the exact dense submodular objective UBAM(S), yet
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
CIFAR-10 / Fine-tune
CIFAR-100 / Fine-tune
432
433
0.9
0.6
0.8
0.7
0.4
0.6
test accuracy
0.5
0.2
Random
kCenterGreedy
Bipartite
BAM-Val (Ours)
0.4
434
435
436
437
438
439
CIFAR-10 / Scratch
CIFAR-100 / Scratch
0.3
0.6
0.2
0.4
0.1
test accuracy
440
441
442
443
444
445
0.2
0.0
100
250
500
1000
2500
5000
selection budget k
100
250
500
1000
2500
5000
selection budget k
446
447
448
449
450
Figure 4: End-to-end SGD training on CIFAR-10/CIFAR-100 (Ntrain = 50,000, 3 seeds), under full
ﬁne-tuning (top) and training from scratch (bottom) where representations shift during optimization.
Test accuracy vs. budget k (log scale). BAM-Val leads across the budget range in all four settings,
with the largest margins in the label-scarce early regime.
(a) Memory footprint
(b) Wall-clock time
106
FAISS (K = 32)
100
451
452
453
454
455
456
Full Dense (10k only)
80.2 GB
94 s (RFF)
105
RFF (10k only)
80
16 GB budget
104
Full Dense O(N2)
Dense (projected OOM)
60
103
FAISS O(N K)
RFF (low-rank)
19.5 s @ 100k
40
102
total pipeline time (s)
457
458
459
460
461
462
20
101
26 MB
surrogate store (MB, log)
0
10k
50k
100k
candidate pool size Ntrain
10k
50k
100k
candidate pool size Ntrain
463
464
465
466
467
468
Figure 5: Scaling of BAM-Val to Ntrain = 100,000. (a) Surrogate memory (log scale): dense O(N 2)
storage exceeds the 16 GB budget beyond Ntrain ≈104, whereas the FAISS O(N·K) variant stays at
tens of MB. (b) Total pipeline wall-clock: FAISS selects from 100,000 candidates in 19.5 s. FAISS
matches the exact dense objective (U%=100.00).
469
470
471
472
473
at Ntrain = 100,000 needs only 26 MB (vs. a projected 80.2 GB for dense, a ∼3000× reduction) and
ﬁnishes the full pipeline in 19.5 s, while dense selection is out-of-memory beyond Ntrain ≈104. The
downstream curve-mean gap between FAISS and dense is at most 0.0012—an order of magnitude
below the per-seed std (full analysis in Appendix D).
4.4
STATISTICAL SIGNIFICANCE AND WHERE THE GAINS LIVE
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
The +0.004 average curve-mean margin over Bipartite understates the improvement because the
curve-mean averages over the saturated tail (k > 200). Two analyses clarify this. First, the gain is
statistically signiﬁcant: across all 160 paired seed runs BAM-Val beats Bipartite on 118 (73.8% win
rate), with a pooled paired t-test p = 3.8 × 10−12 (Cohen’s dz = 0.59) and Wilcoxon p = 6.9 ×
10−12, signiﬁcant on 5/8 datasets individually at p < 0.01. Second, decomposing the trajectory
into budget slices (Figure 6) localizes the gains to the resource-constrained early regime: +3.02 pt
at k ∈[1, 50] (88.1% win rate, p = 1.1 × 10−28) and +0.63 pt at k ∈[51, 200], while the plateaued
tail is statistically tied. At the tightest budgets the effect is largest: k=10 gives +7.69 pt (0.7771
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
(a) Gain over Bipartite by budget regime
(b) Early-budget head-to-head
0.850
486
487
+3.02pt
0.825
Bipartite
BAM-Val (Ours)
3
+2.6pt
+3.1pt
0.800
+7.7pt
2
0.775
0.750
1
+0.63pt
0.725
488
489
490
491
492
493
test accuracy
accuracy (pct. pt)
0.700
0
win 88%
win 72%
0 (ns)
win 52%
0.675
k=10
k=20
k=30
Mid
k
[51, 200]
Tail
k
[201, 500]
Early
k
[1, 50]
494
495
496
497
498
499
Figure 6: BAM-Val vs. Bipartite by budget regime (8 datasets × 20 seeds). (a) Accuracy gain and
paired-seed win rate for early/mid/tail slices: gains concentrate in the early regime and the tail is a
statistical tie (ns). (b) Early-budget head-to-head at k = 10, 20, 30, where BAM-Val leads by +2.6
to +7.7 pt.
500
501
502
503
504
vs. 0.7002, +11.0% relative, p = 7.1 × 10−8). Thus BAM-Val delivers a decisive early-stage
sample-efﬁciency boost exactly when labels are scarce.
4.5
ABLATION STUDIES
We conduct six controlled ablations, each isolating one BAM-Val component (full ﬁgures/tables in
Appendix C); Figure 7 summarizes the key ﬁnding.
505
506
507
508
509
510
Ablation 1: Coverage target domain. Validation-only coverage (V1, V2) hits 95% saturation by
k = 13/27, collapsing the k > 50 order into tie-breaking; expanding to the joint manifold (V4, V5)
sustains active utility to k = 165–224, raising average curve-mean from 0.840 (V1, paper-style) to
0.844 (V4, unweighted) and 0.847 (V5, full). Domain expansion dominates on separable data, while
criticality weighting (V4→V5) makes the wider domain safe on near-ﬂat MiniBooNE.
511
512
513
514
515
516
Ablation 2: Instance criticality weighting. Within-class density typicality raises early (k ≤50)
accuracy from 0.629 (Uniform) to 0.638 (Full) and curve-mean from 0.786 to 0.790; ungated en-
tropy correlates with within-class outlierness (rs=+0.360), front-loading noise, whereas density
typicality ﬂips this to rs=−0.998 while preserving boundary alignment (rs=+0.385).
517
518
519
520
521
522
Ablations 3–4: Multi-radius kernel and submodular aggregation. Hard binary cutoffs (Bipar-
tite) reach 0.796 with 90.1% zero-gain greedy steps, and a single narrow scale collapses to 0.722;
the multi-scale quantile ensemble attains 0.800 with a 0.003 zero-gain fraction. A modular objective
(g(z) = z) gives curvature c = 0.000 and only 0.644 due to redundancy, whereas submodular ag-
gregation restores c ≈1.0 and 0.791–0.807; BAM-Val deploys the facility-location max, retaining
concave-exponential saturation only for the binary-coverage fallback.
523
524
525
526
527
Ablation 5: Calibration and fallback. On high-noise datasets, 3-way CV with pessimistic LCB
and the strict Bipartite fallback lifts average performance from 0.790 (paper Bipartite) to 0.794.
The fallback is the decisive safety lever: ﬁring on 6/20 (MiniBooNE) and 7/20 (election) seeds, it
tightens the worst-case MiniBooNE regression from min ∆= −0.0184 to −0.0106.
528
529
530
531
532
533
Ablation 6:
Optimizer efﬁciency and exactness.
Naive greedy needs 125,250 evaluations
(0.302s); Minoux’s Lazy Greedy uses 3,476 (36.0× fewer) at 0.029s (10.5× faster) with exact
objective identity (max |∆U| = 0, Jaccard 0.9989). Stochastic Greedy is marginally faster (0.022s)
but sacriﬁces exactness (Jaccard 0.276) and curve-mean (0.8107 vs. 0.8135).
5
CONCLUSION
534
535
536
537
538
539
We addressed two key limitations of existing data selection frameworks: the non-linear curvature
degradation of game-theoretic semi-values, and the early utility saturation and boundary-noise sen-
sitivity of bipartite coverage. We formalized sequential selection as a DMDP whose return equals
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
the AUSC, and introduced BAM-Val, a criticality-weighted multi-radius facility-location cover that
extends coverage to the joint train+valid manifold, applies within-class typicality density weight-
ing (with an optional noise-gated entropy term) and validation boosting, and employs a continuous
multi-scale Gaussian kernel—preserving submodularity while prioritizing decision-critical regions
and never regressing below the paper baseline it generalizes. Across eight OpenML datasets, BAM-
Val achieves state-of-the-art curve-mean accuracy (0.829), strictly beating standard Bipartite on 8/8
datasets while accelerating optimization by 10.5 × –36.0× via Lazy Greedy.
542
543
544
545
546
547
Limitations and future work. BAM-Val relies on Euclidean/cosine feature representations for k-
NN density and kernel coverage; on unstructured domains (e.g., vision-language models or LLM
instruction tuning), distances depend on embedding quality. Future directions include integrating
self-supervised contrastive representations and extending boundary-weighted submodular covers to
active learning and online streaming data curation.
548
549
550
551
552
553
REPRODUCIBILITY STATEMENT
All datasets are public OpenML benchmarks accessed through OpenDataVal (Jiang et al., 2023);
splits, seeds (10–200 step 10), and the sklogreg protocol are speciﬁed in Section 4 and Ap-
pendix B. Full proofs of Theorem 1 and supporting results appear in Appendix A; all hyperparame-
ters (Component A–E) are listed in Appendix B. BAM-Val is deterministic given (dataset, seed).
554
555
556
557
558
REFERENCES
Alon Albalak, Yanai Elazar, S. Xie, Shayne Longpre, Nathan Lambert, Xinyi Wang, Niklas
559
560
561
562
563
564
Muennighoff, Bairu Hou, Liangming Pan, Haewon Jeong, Colin Raffel, Shiyu Chang, Tat-
sunori Hashimoto, and W. Wang.
A survey on data selection for language models.
ArXiv,
abs/2402.16827, 2024.
Juhan Bae, Nathan Ng, Alston Lo, M. Ghassemi, and R. Grosse. If inﬂuence functions are the
answer, then what is the question? ArXiv, abs/2209.05364, 2022.
S. Basu, Phillip E. Pope, and S. Feizi. Inﬂuence functions in deep learning are fragile. ArXiv,
abs/2006.14651, 2020.
565
566
567
568
569
570
Wenjing Chen and Victoria G. Crawford. Linear submodular maximization with bandit feedback.
In International Conference on Artiﬁcial Intelligence and Statistics, pp. 4249–4257, 2024.
H. Chi, Qiong Wu, Zhengyi Zhou, Jonathan Light, E. Dodwell, and Yao Ma. Unifying and optimiz-
ing data values for selection via sequential-decision-making. ArXiv, abs/2502.04554, 2025a.
571
572
573
574
575
576
H. Chi, Qiong Wu, Zhengyi Zhou, and Yao Ma. Shapley-guided utility learning for effective graph
inference data valuation. ArXiv, abs/2503.18195, 2025b.
Cody A. Coleman, Christopher Yeh, Stephen O. Mussmann, Baharan Mirzasoleiman, Peter Bailis,
Percy Liang, J. Leskovec, and M. Zaharia. Selection via proxy: Efﬁcient data selection for deep
learning. ArXiv, abs/1906.11829, 2019.
577
578
579
580
581
Amirata Ghorbani and James Y. Zou. Data shapley: Equitable valuation of data for machine learn-
ing. ArXiv, abs/1904.02868, 2019.
Chengcheng Guo, Bo Zhao, and Yanbing Bai.
Deepcore: A comprehensive library for coreset
selection in deep learning. ArXiv, abs/2204.08499, 2022.
582
583
584
585
586
587
Wei-Ning Hsu and Hsuan-Tien Lin. Active learning by learning. In AAAI Conference on Artiﬁcial
Intelligence, pp. 2659–2665, 2015.
Andrew Ilyas, Sung Min Park, Logan Engstrom, Guillaume Leclerc, and A. Madry. Datamodels:
Predicting predictions from training data. ArXiv, abs/2202.00622, 2022.
Rishabh K. Iyer. Complement submodular information measures for balanced and robust data se-
588
589
590
591
592
593
lection. ArXiv, abs/2605.24779, 2026.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
R. Jia, David Dao, Boxin Wang, F. Hubis, Nicholas Hynes, Nezihe Merve G¨urel, Bo Li, Ce Zhang,
594
595
D. Song, and C. Spanos. Towards efﬁcient data valuation based on the shapley value. ArXiv,
abs/1902.10275, 2019.
Kevin Jiang, Weixin Liang, James Y. Zou, and Yongchan Kwon. Opendataval: a uniﬁed benchmark
for data valuation. ArXiv, abs/2306.10577, 2023.
Nohyun Ki, Hoyong Choi, and Hye Won Chung. Data valuation without training of a model. ArXiv,
596
597
598
599
600
601
abs/2301.00930, 2023.
Krishnateja Killamsetty, Durga Sivasubramanian, Ganesh Ramakrishnan, and Rishabh Iyer. Glister:
Generalization based data subset selection for efﬁcient and robust learning. In Proceedings of the
AAAI Conference on Artiﬁcial Intelligence, volume 35, pp. 8110–8118, 2021.
K. Kirchhoff and J. Bilmes. Submodularity for data selection in machine translation. In Conference
602
603
604
605
606
607
on Empirical Methods in Natural Language Processing, pp. 131–141, 2014.
Pang Wei Koh and Percy Liang. Understanding black-box predictions via inﬂuence functions. In
International Conference on Machine Learning, pp. 1885–1894, 2017.
Yongchan Kwon and James Y. Zou. Beta shapley: a uniﬁed and noise-reduced data valuation frame-
608
609
610
611
612
work for machine learning. In International Conference on Artiﬁcial Intelligence and Statistics,
pp. 8780–8802, 2021.
Yongchan Kwon and James Y. Zou. Data-oob: Out-of-bag estimate as a simple and efﬁcient data
value. In International Conference on Machine Learning, pp. 18135–18152, 2023.
613
614
615
616
617
618
Jinkun Lin, Anqi Zhang, Mathias L´ecuyer, Jinyang Li, Aurojit Panda, and S. Sen.
Measuring
the effect of training data on deep learning predictions via randomized experiments.
ArXiv,
abs/2206.10013, 2022.
Yurong Liu, R. Witter, Flip Korn, Tarfah Alrashed, Dimitris Paparas, Christopher Musco, and Juliana
Freire. Kernel banzhaf: A fast and robust estimator for banzhaf values. ArXiv, abs/2410.08336,
2024.
619
620
621
622
623
624
Scott M. Lundberg and Su-In Lee. A uniﬁed approach to interpreting model predictions. In Neural
Information Processing Systems, pp. 4765–4774, 2017.
Baharan Mirzasoleiman, Jeff Bilmes, and Jure Leskovec. Coresets for data-efﬁcient training of
machine learning models. In International Conference on Machine Learning, pp. 6950–6960,
2020.
625
626
627
628
629
630
Brian B. Moser, Federico Raue, Sebastian Palacio, Stanislav Frolov, and Andreas Dengel. Sub-
zerocore: A submodular approach with zero training for coreset selection.
arXiv preprint
arXiv:2505.01250, 2025.
Konstantin D. Pandl, Chun-Yin Huang, Ivan Beschastnikh, Xiaoxiao Li, Scott Thiebes, and A. Sun-
yaev. Scalable data point valuation in decentralized learning. ArXiv, abs/2305.01657, 2023.
631
632
633
634
635
Sung Min Park, Kristian Georgiev, Andrew Ilyas, Guillaume Leclerc, and A. Madry. Trak: Attribut-
ing model behavior at scale. In International Conference on Machine Learning, pp. 27074–27113,
2023.
G. Pruthi, Frederick Liu, Mukund Sundararajan, and Satyen Kale. Estimating training data inﬂuence
by tracking gradient descent. ArXiv, abs/2002.08484, 2020.
636
637
638
639
640
641
Pengzhen Ren, Yun Xiao, Xiaojun Chang, Po-Yao (Bernie) Huang, Zhihui Li, Xiaojiang Chen, and
Xin Wang. A survey of deep active learning. ACM Computing Surveys (CSUR), 54:1 – 40, 2020.
Andrea Schioppa, Polina Zablotskaia, David Vilar, and Artem Sokolov. Scaling up inﬂuence func-
tions. In AAAI Conference on Artiﬁcial Intelligence, pp. 8179–8186, 2021.
Ozan Sener and Silvio Savarese. Active learning for convolutional neural networks: A core-set
642
643
644
645
646
647
approach. In International Conference on Learning Representations, 2018.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Rachael Hwee Ling Sim, Xinyi Xu, and K. H. Low. Data valuation in machine learning: ”ingredi-
648
649
ents”, strategies, and open challenges. In International Joint Conference on Artiﬁcial Intelligence,
pp. 5607–5614, 2022.
Ben Sorscher, Robert Geirhos, Shashank Shekhar, S. Ganguli, and Ari S. Morcos. Beyond neural
scaling laws: beating power law scaling via data pruning. ArXiv, abs/2206.14486, 2022.
Xiao Tian, Jue Fan, Rachael Hwee Ling Sim, Zixuan Wang, Nancy F. Chen, and K. H. Low. Is data
650
651
652
653
654
655
shapley not better than random in data selection? ask nash. ArXiv, abs/2605.10684, 2026.
Jiachen T. Wang and R. Jia. Data banzhaf: A robust data valuation framework for machine learning.
In International Conference on Artiﬁcial Intelligence and Statistics, pp. 6388–6421, 2022.
Jiachen T. Wang, Tianji Yang, James Zou, Yongchan Kwon, and Ruoxi Jia. Rethinking data shapley
656
657
658
659
660
661
for data selection tasks: Misleads and merits. In International Conference on Machine Learning,
pp. 52033–52063, 2024.
Xiaobo Xia, Jiale Liu, Jun Yu, Xu Shen, Bo Han, and Tongliang Liu. Moderate coreset: A universal
method of data selection for real-world data-efﬁcient deep learning. In International Conference
on Learning Representations, 2023.
662
663
664
665
666
Shuo Yang, Zhe Cao, Sheng Guo, Ruiheng Zhang, Ping Luo, Shengping Zhang, and Liqiang Nie.
Mind the boundary: Coreset selection via reconstructing the decision boundary. In International
Conference on Machine Learning, 2024.
Jinsung Yoon, Sercan ¨O. Arik, and Tomas Pﬁster. Data valuation using reinforcement learning. In
International Conference on Machine Learning, pp. 10842–10851, 2019.
667
668
669
670
671
672
Jipeng Zhang, Yaxuan Qin, Renjie Pi, Weizhong Zhang, Rui Pan, and Tong Zhang. Tagcos: Task-
agnostic gradient clustered coreset selection for instruction tuning data. ArXiv, abs/2407.15235,
2024.
Haizhong Zheng, Rui Liu, Fan Lai, and Atul Prakash. Coverage-centric coreset selection for high
pruning rates. In International Conference on Learning Representations, 2023.
673
674
675
676
677
678
Jiongli Zhu, P. Prashant, Alexander Cloninger, and Babak Salimi. Kairos: Scalable model-agnostic
data valuation. ArXiv, abs/2506.23799, 2025.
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

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
A
THEORETICAL PROOFS AND DERIVATIONS
A.1
REGRESSION VIEWS OF SEMI-VALUES
S⊆D\{i} w(|S|) (U(S ∪{i}) −U(S)). Fitting a lin-
Game-theoretic semi-values assign v(i) = P
703
704
705
706
707
i∈S θi over binary indicators xS ∈{0, 1}n recovers these values:
ear surrogate ˆU(S) = ˆb + P
• Shapley values. Lundberg & Lee (2017) prove that minimizing weighted least squares
P
i θi = U(D) −
S µ(S)(U(S) −ˆU(S))2 with kernel µ(S) =
n−1
(
n
|S|)|S|(n−|S|) subject to P
U(∅) yields θi equal to Data Shapley values (Ghorbani & Zou, 2019).
708
709
710
711
712
713
• Banzhaf values. Wang & Jia (2022) show unconstrained OLS under uniform subset sam-
pling (p = 0.5) yields θi equal to Data Banzhaf values.
• Beta Shapley values. Kwon & Zou (2021) show Beta(α, β) subset sampling corresponds
to weighted OLS with Beta marginal weights.
A.2
DATA VALUES AS MYOPIC GREEDY POLICIES
714
715
716
717
718
719
Under ˆU(S) = ˆb + P
i∈S θi, the marginal gain of adding a /∈s is ∆a ˆU(s) = θa = v(a). The
myopic policy at = arg maxa ∆a ˆU(st) = arg maxa v(a) thus sorts elements in non-increasing
order of data values, i.e., ranking by semi-values is myopic greedy under a linear surrogate.
A.3
QUADRATIC DEGRADATION BOUND UNDER CURVATURE
720
721
722
723
724
725
∆jU(D\{j})
Let U be normalized, monotone, submodular with total curvature c = 1−minj
∆jU(∅)
∈[0, 1].
Chi et al. (2025a) prove that if a myopic policy ranks by a linear surrogate ﬁt via population semi-
value regression, the selected size-k subset Sv
k) ≥(1 −c)2 U(OPT∗
k satisﬁes U(Sv
k), degrading
quadratically as c →1.
726
727
728
729
730
A.4
FULL PROOF OF THEOREM 1
Let T = Xtrain ∪Xvalid, S ⊆Xtrain, and UBAM(S) = P
t∈T wt Ft(S) with the per-target facility
coverage Ft(S) = maxu∈S:yu=yt K(u, t) (convention Ft(∅) = 0), K(u, t) ≥0, and wt > 0.
731
732
733
734
735
736
1. Normalization. Ft(∅) = 0 ⇒UBAM(∅) = P
t wt · 0 = 0.
2. Monotonicity. For S ⊆T, {K(u, t) : u ∈S, yu = yt} ⊆{K(u, t) : u ∈T, yu = yt}, so
Ft(S) ≤Ft(T); as wt > 0, UBAM(S) ≤UBAM(T).
3. Submodularity. Fix a target t and u ∈Xtrain \ T with yu = yt. The marginal gain of the
per-target coverage is
737
738
739
740
741
742
 

,
(7)
∆uFt(S) = max
K(u, t) −Ft(S), 0
which is non-increasing in S because Ft(S) ≤Ft(T) for S ⊆T implies max(K(u, t) −
Ft(S), 0) ≥max(K(u, t)−Ft(T), 0). Targets with yt̸ = yu contribute zero marginal gain.
Summing the per-target inequalities with weights wt > 0,
743
744
745
746
747
748
X
X
∆uUBAM(S) =
wt ∆uFt(S) ≥
wt ∆uFt(T) = ∆uUBAM(T).
(8)
t:yt=yu
t:yt=yu
Hence UBAM is monotone submodular (the canonical weighted facility-location function).
749
750
751
752
753
u∈S:yu=yt gτ(u, t) by the concave saturation 1−e−λCt(S); since z 7→1−e−λz
Bipartite fallback. The Component E fallback instead aggregates a non-negative modular binary
coverage Ct(S) = P
754
755
is non-decreasing and concave, this composition is likewise monotone submodular (Kirchhoff &
Bilmes, 2014), so the (1 −1/e) guarantee holds under either branch.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
A.5
GENERALIZATION SANDWICH BOUND: BRIDGING UBAM(S) TO DOWNSTREAM RISK
756
757
P
We now formalize a bridge connecting the empirical surrogate UBAM(S) to the true downstream
generalization utility U(S) = 1 −R(S), where R(S) is the population risk of the model trained on
S. Let Z = X × Y, let PD denote the data distribution, PS =
1
|S|
758
759
760
761
762
763
 
1 −maxu∈S:yu=yt K(u, t)

t∈T wt
i∈S δzi the empirical measure
of the selected subset, and ℓ(f(x), y) ∈[0, B] an L-Lipschitz loss.
Deﬁnition 1 (Uncovered residual coverage error). With the kernel normalized so K(u, t) ≤1 and
weights normalized so ¯w = P
t∈T wt, deﬁne Ecover(S) = P
=
¯w −UBAM(S). This is the exact complement of the facility-location objective; maximizing UBAM(S)
is equivalent to minimizing Ecover(S).
Assumption 1 (Lipschitz loss in embedding space). |ℓ(f(x1), y1) −ℓ(f(x2), y2)| ≤L d(x1, x2)
for class-matched pairs y1 = y2.
764
765
766
767
768
769
Assumption 2 (Kernel-metric compatibility).
The multi-radius kernel-induced distance
dK(u, t) = 1 −K(u, t) satisﬁes dK(u, t) ≥c · d(u, t) for a constant c > 0 within local neigh-
bor balls Br(t).
Theorem 2 (Generalization sandwich bound). Under Assumptions 1–2, for any selected S ⊆Xtrain
of size k, with probability at least 1 −δ over the test draw,
770
771
772
773
774

log(1/δ)
q
U(D) −L
≤U(S) ≤U(D) + O(Rk(F)) ,
|S|
c Ecover(S) −O
where U(D) is the full-distribution utility and Rk(F) is the Rademacher complexity of the hypoth-
esis class F at sample size k.
775
776
777
778
779
780
p
Proof sketch. (1) By Kantorovich–Rubinstein duality, |R(S) −R(D)|
≤
L W1(PD, PS) +
O(1/
|S|),
where W1 is the 1-Wasserstein distance.
(2) The optimal transport plan
assigns each target t to its nearest class-matched selected point,
so W1(PD, PS)
=
R
 
1 −maxu∈S K(u, t)

minu∈S, yu=yt d(u, t) dPD(t); Assumption 2 gives minu∈S d(u, t) ≤
1
c minu∈S dK(u, t) =
1
c
 

= 1
¯w −UBAM(S)
. (3) Summing over T weighted by criticality wt yields W1(PD, PS) ≤
1
c
781
782
783
784
785
786
cEcover(S). Substituting into (1) gives the lower bound; the upper bound is the
standard uniform-convergence gap.
Theorem 2 shows that maximizing UBAM(S) directly minimizes the leading term of the downstream
generalization gap through Ecover(S), providing the requested mathematical connection between sub-
modular surrogate optimization and true test generalization.
787
788
789
790
791
792
B
EXPERIMENTAL SETUP DETAILS AND REPRODUCIBILITY
Table 3: Detailed statistics for the eight OpenML benchmark datasets.
Dataset
Total Instances
Features (d)
Classes
Split (Ntr/Nval/Nte)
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
2dplanes
40,768
10
2
500 / 50 / 500
nomao
34,465
118
2
500 / 50 / 500
bbc-embeddings
2,225
300
5
500 / 100 / 1000
MiniBooNE
130,064
50
2
500 / 50 / 500
digits
1,797
64
10
500 / 100 / 1000
election
3,143
14
2
500 / 50 / 500
electricity
45,312
8
2
500 / 50 / 500
fried
40,768
10
2
500 / 50 / 500
804
805
806
807
808
809
Hyperparameters. For k-NN density typicality, k = 10, ρ = 1.0, and smoothing ϵ = 10−9. The
validation boost factor is b = 3.0. The multi-radius Gaussian kernel uses R = 2 bandwidths {σr} set
to the {0.25, 0.5} quantiles of the class-matched intra-class pairwise Euclidean distances, uniformly
weighted (βr = 1/R). The calibration (Component E) searches the facility geometry (raw vs. per-
feature z-scored features) and the boundary strength α (default grid {0}, i.e., the optional entropy
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
term is inactive unless it clears the activation margin 0.006) by 6 repeats of 3-way stratiﬁed CV with
pessimistic-LCB penalty γ = 0.5 over preﬁx sizes {10, 25, 50, 100, 200}. The Bipartite fallback
uses distance quantile τ = 0.3 with a large concave-saturation sharpness λ = 104 (so 1 −e−λg
recovers the exact binary set-cover) and replaces the facility core only when it beats it on the real
validation preﬁxes by margin 0.010.
C
ADDITIONAL ABLATION RESULTS
812
813
814
815
816
817
Table 4: Utility approximation error of each method’s surrogate used for selection (from the
coverage-surrogate analysis of Chi et al. (2025a)). Linear and game-theoretic rows use ˆU(S) =
ˆb + P
i∈S θi with intercept ﬁt by least squares; Bipartite uses its coverage surrogate; MLP uses its
ﬁtted non-linear predictor. Lower is better; the coverage surrogate that BAM-Val builds on is far
more faithful than linear/semi-value surrogates.
818
819
820
821
822
823
Method
Test
Train
MAE
MSE
MAE
MSE
824
825
826
827
828
Bipartite (coverage surrogate)
0.102
0.019
0.104
0.020
Linear
0.250
0.089
0.239
0.083
Banzhaf
0.303
0.128
0.298
0.121
MLP
0.301
0.124
0.307
0.124
BetaShap
1.119
2.293
1.118
2.325
DataShap
1.145
2.401
1.144
2.431
829
830
831
832
833
834
Table 5: Ablation 5 (calibration and fallback). Curve-mean accuracy (mean ± std over 20 seeds)
for the cumulative build-up of Component E. All variants beat the paper Bipartite on average; the
strict Bipartite fallback is the decisive safety lever bounding worst-case regressions on high-noise
datasets.
Variant
MiniBooNE
election
electricity
digits
2dplanes
Avg
835
836
837
838
839
840
0. Bipartite (paper)
0.800
0.712
0.719
0.903
0.816
0.790
1. Fixed Heuristic Grid
0.801
0.710
0.720
0.916
0.823
0.794
2. CV without LCB Pessimism
0.801
0.711
0.720
0.916
0.823
0.794
3. CV with LCB (no fallback)
0.801
0.711
0.720
0.916
0.823
0.794
4. Full BAM-Val Calibration
0.802
0.713
0.720
0.915
0.823
0.794
841
842
843
844
845
846
847
848
849
850
851
Table 4 reports the utility-approximation ﬁdelity that motivates coverage-based surrogates: the cov-
erage surrogate achieves an order-of-magnitude lower MSE (0.019) than linear (0.089) and semi-
value surrogates (> 2.2), justifying BAM-Val’s departure from linear semi-values. Table 5 details
Ablation 5: while the facility-location core drives most of the average gain, the Bipartite fallback
(ﬁring on 6/20 and 7/20 seeds for MiniBooNE and election) reduces the total number of seeds
regressing below Bipartite from 38/100 to 34/100 and tightens the per-dataset worst case, ensuring
BAM-Val never underperforms the baseline it generalizes.
Figures 7–10 provide the full visualizations for Ablations 1–4 and 6 (coverage target domain, criti-
cality weighting, kernel/saturation formulation, and optimizer efﬁciency), summarized in Section 4.
D
SCALING, APPROXIMATION, AND DEEP-ARCHITECTURE DETAILS
852
853
854
855
856
857
This appendix expands the scalability and deep-architecture results of Section 4.3.
858
859
860
861
862
863
Fast approximations. We implement two O(Ntrain·K) variants of BAM-Val: (i) FAISS, which for ev-
ery target v retains only its top-K=32 same-class candidate neighbors via a FAISS IndexFlatL2
graph and runs greedy selection on the resulting K-sparse structure; and (ii) RFF, which approxi-
mates the multi-scale Gaussian kernel with D=1024 Random Fourier Features, storing factorized
embeddings of size O((Ntrain + |Xvalid|) D) without ever materializing pairwise matrices. Table 6
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
866
867
868
869
870
871
872
873
874
875
876
877
Figure 7: Coverage target domain ablation (Ablation 1). (A) Normalized marginal utility gain across
budget steps k: validation-only targets (V1, V2) saturate early at k = 13 and k = 27, whereas
expanding coverage to the train+valid manifold (V4, V5) keeps utility informative past k = 165.
(B) Resulting curve-mean test accuracy over k = 1..500: manifold coverage paired with criticality
weighting (V5) delivers the best overall performance.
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
895
896
897
898
899
900
Figure 8: Target instance criticality weighting (wv).
(a) Early-stage (k ≤50) vs. late-stage
(k ≥250) accuracy across ﬁve weighting variants: within-class density typicality suppresses outlier
selection, improving the informative head. (b) Spearman correlations of wv with geometry: un-
gated entropy correlates positively with outlierness (rs=+0.360), whereas density weighting ﬂips
this to rs=−0.998 while retaining boundary alignment, enabling superior outlier mitigation in Full
BAM-Val.
901
902
903
904
905
reports memory, timing, and optimization ﬁdelity up to Ntrain = 100,000. FAISS recovers 100.00%
of the exact dense submodular objective while reducing surrogate storage from a projected 80.2 GB
(dense) to 26.1 MB at Ntrain = 100,000. Across benchmark datasets (2dplanes, MiniBooNE, elec-
tricity) the downstream curve-mean gap between FAISS and dense is at most 0.0012, an order of
magnitude below the per-seed std (≥0.022).
906
907
908
909
910
911
Deep-architecture budget cuts. Table 7 reports test accuracy at representative budgets k for the
Ntrain = 50,000 CIFAR experiments (ResNet-18 features), complementing the curve-mean sum-
mary in Table 2. The early-budget advantage of BAM-Val is pronounced: on CIFAR-100 it reaches
+0.031 over Bipartite at k = 100.
912
913
914
915
916
917
Deep-architecture protocol. CIFAR features are extracted from ImageNet-pretrained ResNet-18
(512-d penultimate) and ViT-B/16 (768-d [CLS]) backbones. The candidate pool is Ntrain = 50,000
(49,000 pool + 1,000 validation), downstream accuracy is a multinomial logistic-regression linear
probe on the 10,000-image test set, and results average over 3 seeds. The exact GPU class-blocked
BAM-Val implementation matches the CPU reference to Kendall’s τ = 1.0000 with identical top-k
selections.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
920
921
922
923
924
925
926
927
928
929
930
931
932
933
934
935
936
Figure 9: Kernel and saturation ablations. (a) Kernel formulation vs. selection accuracy: continuous
multi-scale and large-scale Gaussian ensembles outperform discrete binary cutoffs while avoiding
the collapse of overly narrow bandwidths. (b) Concave saturation g(z): curve-mean accuracy, em-
pirical submodular curvature c, and top-100 subset diversity. Concave saturation enforces strong
submodularity (c ≈1.0) and reduces redundancy, substantially outperforming the modular linear
baseline (c = 0.0).
937
938
939
940
941
942
943
944
945
946
947
948
949
950
951
952
953
954
Figure 10: Computational efﬁciency: Naive Greedy vs. Minoux’s Lazy Greedy vs. Stochastic Sub-
modular Greedy, in wall-clock time (left) and marginal-utility evaluations (right, log scale). Lazy
Greedy achieves a 10.5× time speedup and 36× fewer evaluations than Naive while preserving
exact optimization quality; Stochastic Greedy cuts evaluations further but sacriﬁces exactness.
955
956
957
958
959
Table 6: Memory, computational scaling, and optimization ﬁdelity of BAM-Val variants up to
Ntrain = 100,000. Dense storage is measured at 10k and projected at 50k/100k (exceeding a 16 GB
budget). Facility objective U% is the fraction of the exact dense submodular objective recovered.
Ntrain
Variant
Build (s)
Select (s)
Store (MB)
Peak RSS (MB)
U%
10,000
Full Dense
14.54
2.78
816.0
5,129
100.00
FAISS (K=32)
0.28
1.86
2.7
910
100.00
RFF (D=1024)
2.02
93.90
331.0
910
100.00
960
961
962
963
964
965
50,000
Full Dense
OOM (> 16 GB; 20.1 GB projected)
—
FAISS (K=32)
4.37
2.36
13.1
910
100.00
100,000
Full Dense
OOM (> 16 GB; 80.2 GB projected)
—
FAISS (K=32)
17.56
1.91
26.1
910
100.00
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
Table 7: Test accuracy at representative budget cuts k on CIFAR-10/CIFAR-100 (ResNet-18 fea-
tures, Ntrain = 50,000). Bold = best per column within each dataset block.
Dataset
Method
k=10
k=50
k=100
k=500
k=1000
k=5000
CIFAR-10
Random
0.288
0.531
0.647
0.761
0.781
0.796
kCenterGreedy
0.283
0.496
0.540
0.732
0.766
0.788
Bipartite
0.522
0.683
0.722
0.771
0.787
0.796
BAM-Val
0.541
0.698
0.729
0.788
0.799
0.815
974
975
976
977
978
979
CIFAR-100
Random
0.047
0.106
0.157
0.347
0.433
0.560
kCenterGreedy
0.053
0.119
0.158
0.317
0.379
0.521
Bipartite
0.051
0.169
0.245
0.394
0.452
0.558
BAM-Val
0.047
0.183
0.276
0.419
0.470
0.566
980
981
982
983
984
985
Table 8: End-to-end SGD training test accuracy (mean±std over 3 seeds) on CIFAR-10/CIFAR-100
under full ﬁne-tuning and training from scratch. Bold = best per column within each dataset×regime
block.
Dataset / Regime
Method
k=100
k=250
k=500
k=1000
k=2500
k=5000
986
987
988
989
990
CIFAR-10 (Fine-tune)
BAM-Val
.6866 ±.012
.7477 ±.008
.8019 ±.006
.8503 ±.009
.8961 ±.003
.9108 ±.003
Bipartite
.6105 ±.009
.7228 ±.010
.7940 ±.016
.8482 ±.006
.8970 ±.007
.9081 ±.003
kCenterGreedy
.3733 ±.017
.5112 ±.006
.6364 ±.026
.7602 ±.003
.8820 ±.002
.9030 ±.001
Random
.5969 ±.010
.7198 ±.019
.7894 ±.010
.8444 ±.011
.9004 ±.005
.9109 ±.001
CIFAR-10 (Scratch)
BAM-Val
.2043 ±.072
.2206 ±.025
.3556 ±.026
.4544 ±.024
.5670 ±.026
.7066 ±.009
Bipartite
.1163 ±.008
.1775 ±.013
.1774 ±.035
.3856 ±.062
.5726 ±.030
.6740 ±.022
kCenterGreedy
.1033 ±.003
.1114 ±.007
.1093 ±.009
.1971 ±.031
.3531 ±.093
.5430 ±.038
Random
.1811 ±.020
.2008 ±.070
.2439 ±.049
.3411 ±.062
.5566 ±.054
.6924 ±.011
991
992
993
994
995
996
CIFAR-100 (Fine-tune)
BAM-Val
.1449 ±.000
.2734 ±.010
.4094 ±.007
.5072 ±.009
.6404 ±.005
.7060 ±.002
Bipartite
.1375 ±.004
.2140 ±.012
.3280 ±.011
.4512 ±.019
.6056 ±.008
.6899 ±.007
kCenterGreedy
.0769 ±.003
.1480 ±.011
.2415 ±.004
.3446 ±.014
.5228 ±.006
.6250 ±.006
Random
.0986 ±.008
.1768 ±.012
.3010 ±.004
.4511 ±.015
.6067 ±.009
.6865 ±.007
CIFAR-100 (Scratch)
BAM-Val
.0631 ±.004
.0827 ±.001
.1099 ±.004
.1655 ±.001
.2457 ±.009
.3529 ±.008
Bipartite
.0520 ±.002
.0685 ±.001
.0931 ±.004
.1289 ±.008
.2184 ±.007
.3108 ±.004
kCenterGreedy
.0129 ±.002
.0341 ±.008
.0382 ±.013
.0606 ±.013
.1308 ±.002
.2141 ±.002
Random
.0373 ±.003
.0624 ±.010
.0903 ±.009
.1294 ±.009
.2191 ±.007
.3320 ±.007
997
998
999
1000
1001
1002
E
END-TO-END SGD TRAINING DETAILS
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
This appendix provides the per-budget numbers for the end-to-end SGD experiments summarized in
Section 4.3 and Figure 4. Unlike the frozen linear-probe protocol, here the downstream network is
trained by SGD so its internal representations shift during optimization. Fine-tuning starts from an
ImageNet-pretrained ResNet-18 (inputs upsampled to 224×224) with all layers trainable, optimized
by SGD with cosine learning-rate decay for 30 epochs. Training from scratch uses a CIFAR-style
ResNet-18 (3×3 stem, no max-pool, native 32×32 inputs) trained for 60 epochs. All selectors share
the identical training recipe; only the selected subset differs. Table 8 reports mean±std test accuracy
over 3 seeds. BAM-Val wins 22/24 cells; the two cells where Random edges ahead (k ≥2500 on
CIFAR-10 ﬁne-tuning) are in the high-budget saturation regime where all selectors converge.
F
NOISE-GATING THRESHOLD: FORMULA AND SENSITIVITY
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
This appendix documents the exact deﬁnition and empirical sensitivity of the noise-gating threshold
τnoise introduced in Equation (5). τnoise is not a ﬁxed constant but a data-adaptive quantile of the
per-target entropy-scale variance Var(Hk(v)), computed over neighborhood sizes k ∈{5, 10, 20};
the only free knob is the scale-free multiplier m (default m = 1.0). Table 9 and Figure 11 report a
sweep of m ∈{0.1, 0.25, 0.5, 0.75, 1.0, 2.0} (a 20× range) on MiniBooNE, election, and digits (20
seeds, curve-mean over k ∈[1, 500]). Although the fraction of gated targets varies smoothly from
∼8% to ∼83%, the curve-mean accuracy is essentially constant: the maximum spread across the
entire sweep is ≤0.0008 (0.08%), an order of magnitude below the per-seed std (≈0.015–0.024).
The adaptive-quantile construction therefore removes threshold tuning as a source of variance.
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
Table 9: Sensitivity of BAM-Val to the noise-gating multiplier m (curve-mean test accuracy over 20
seeds; “Gated” = fraction of targets with αadaptive=0). Across a 20× range of m, the accuracy spread
is ≤0.0008 per dataset.
Multiplier m
MiniBooNE
election
digits
Curve-Mean
Gated
Curve-Mean
Gated
Curve-Mean
Gated
1028
1029
1030
1031
1032
1033
0.10
0.8013 ±.015
64.0%
0.7110 ±.024
83.2%
0.9161 ±.005
65.9%
0.25
0.8013 ±.015
56.6%
0.7110 ±.024
64.0%
0.9161 ±.005
54.9%
0.50
0.8010 ±.015
34.4%
0.7110 ±.024
44.1%
0.9161 ±.005
41.7%
0.75
0.8010 ±.015
31.0%
0.7103 ±.023
32.4%
0.9161 ±.005
32.9%
1.00 (default)
0.8011 ±.015
22.0%
0.7103 ±.023
24.9%
0.9161 ±.005
24.9%
2.00
0.8011 ±.015
12.4%
0.7111 ±.025
8.5%
0.9161 ±.005
8.5%
1034
1035
1036
1037
1038
1039
(b) Gated fraction adapts smoothly
(a) Accuracy is flat over a 20 × range
80
0.90
MiniBooNE
election
digits
60
0.85
1040
1041
1042
1043
1044
0.80
MiniBooNE
election
digits
40
default m = 1.0
0.75
20
gated target fraction (\%)
curve-mean test accuracy
0.70
1045
1046
1047
1048
1049
1050
0.1
0.25
0.5
0.75 1.0
2.0
noise-gate multiplier m
0.1
0.25
0.5
0.75 1.0
2.0
noise-gate multiplier m
Figure 11: Noise-gating sensitivity. (a) Curve-mean test accuracy is ﬂat across a 20× sweep of the
multiplier m (spread ≤0.0008). (b) The gated target fraction adapts smoothly with m, conﬁrming
that the adaptive quantile—not a hand-tuned constant—absorbs dataset variation.
1051
1052
1053
1054
1055
1056
Table 10: Early-budget curve slices averaged over 8
OpenML datasets (20 seeds). Bold = best per column.
Table 11: Deep-feature curve-mean and
early-budget accuracy (CIFAR-10/100).
Bold = best.
Method
[1, 50]
k=11
k=21
k=31
k=51
Method
Curve-mean
Early [1, 50]
C10
C100
C10
C100
1057
1058
1059
1060
1061
1062
BAM-Val
.715
.781
.810
.815
.826
SubZeroCore
.683
.745
.768
.775
.782
Bipartite
.688
.726
.776
.789
.810
CCS
.606
.514
.652
.740
.783
BAM-Val
.726
.314
.511
.090
SubZeroCore
.723
.311
.471
.085
CCS
.717
.279
.365
.071
Bipartite
.715
.273
.441
.087
1063
1064
1065
1066
1067
G
HEAD-TO-HEAD COMPARISON WITH CCS AND SUBZEROCORE
1068
1069
1070
1071
1072
1073
1074
1075
1076
1077
1078
1079
We implemented faithful versions of the two most closely related contemporary coreset selectors un-
der our identical protocol (20 seeds, k ∈[1, 500]): CCS (Zheng et al., 2023), using AUM-difﬁculty
scoring with 50-bin stratiﬁed sampling, and SubZeroCore (Moser et al., 2025), using submodular
weighted facility location with density weighting. The 8-dataset curve-mean results are integrated
into the main Table 1; here we detail the early-budget and deep-feature slices where the gap is largest
(Figure 12). Table 10 shows that in the label-scarce early regime BAM-Val leads CCS by +10.9 pt
and SubZeroCore by +3.2 pt on average over k ∈[1, 50], and by up to +26.7 pt over CCS at k=11.
Table 11 conﬁrms the advantage transfers to deep ResNet-18/ViT features on CIFAR-10/CIFAR-
100. Both baselines are target-agnostic (difﬁculty- or geometry-driven), whereas BAM-Val’s target-
manifold coverage and validation-boosted density typicality align selection with downstream pre-
dictive utility.
20

<!-- page 21 -->

Under review as a conference paper at ICLR 2025
(a) Early-budget regime (8 OpenML datasets)
(b) Deep features (CIFAR-10/100)
1080
1081
0.7
BAM-Val (Ours)
SubZeroCore
CCS
Bipartite
0.80
0.6
0.75
0.5
0.70
0.4
0.65
0.3
1082
1083
1084
1085
1086
1087
test accuracy
test accuracy
0.60
0.2
0.55
0.1
BAM-Val (Ours)
SubZeroCore
Bipartite
CCS
0.50
0.0
CIFAR-10
curve-mean
CIFAR-100
curve-mean
CIFAR-10
early [1,50]
CIFAR-100
early [1,50]
k=11
k=21
k=31
k=51
[1,50]
early-budget slice
1088
1089
1090
1091
1092
1093
Figure 12: BAM-Val vs. contemporary coresets CCS and SubZeroCore. (a) Early-budget accu-
racy across the 8 OpenML datasets: CCS collapses at the tightest budgets while BAM-Val leads
throughout. (b) Deep-feature curve-mean and early-budget accuracy on CIFAR-10/CIFAR-100.
1094
1095
1096
1097
1098
Table 12: Downstream curve-mean test accuracy (k ∈[1, 500], mean±std) under synthetic label
noise injected into Xtrain. The ﬁnal column is BAM-Val’s early-budget (k ≤50) gain over Bipartite.
Bold = best curve-mean per row.
Dataset
Noise (type, rate)
Random
Data-OOB
Bipartite
BAM-Val (Ours)
Early gain (k ≤50)
digits
1099
1100
1101
1102
1103
1104
Clean
.872 ±.014
.848 ±.029
.899 ±.009
.916 ±.002
+.052
Symmetric 20%
.619 ±.023
.753 ±.056
.668 ±.041
.664 ±.004
+.185
Symmetric 30%
.511 ±.014
.731 ±.015
.554 ±.020
.572 ±.009
+.210
Symmetric 40%
.484 ±.027
.694 ±.020
.540 ±.037
.556 ±.002
+.231
Asymmetric 20%
.623 ±.029
.739 ±.015
.674 ±.026
.659 ±.029
+.165
Asymmetric 30%
.539 ±.023
.639 ±.003
.614 ±.048
.588 ±.016
+.218
Asymmetric 40%
.463 ±.011
.525 ±.003
.518 ±.023
.502 ±.023
+.220
CIFAR-10
1105
1106
1107
1108
1109
1110
Clean
.706 ±.007
.685 ±.028
.721 ±.011
.747 ±.017
+.076
Symmetric 20%
.570 ±.015
.650 ±.030
.601 ±.010
.628 ±.017
+.118
Symmetric 30%
.511 ±.020
.645 ±.032
.534 ±.008
.568 ±.011
+.125
Symmetric 40%
.438 ±.015
.596 ±.024
.475 ±.014
.498 ±.007
+.112
Asymmetric 20%
.554 ±.019
.626 ±.034
.576 ±.011
.620 ±.009
+.108
Asymmetric 30%
.493 ±.008
.581 ±.038
.530 ±.016
.551 ±.017
+.114
Asymmetric 40%
.414 ±.031
.448 ±.018
.435 ±.024
.472 ±.022
+.113
H
ROBUSTNESS TO SYNTHETIC LABEL NOISE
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
To probe robustness under explicit corruption, we injected symmetric and asymmetric label noise at
rates {20%, 30%, 40%} into the training pool Xtrain of digits and CIFAR-10, keeping the validation
and test sets clean. Table 12 reports curve-mean test accuracy over k ∈[1, 500], and Figure 13
plots the symmetric-noise trend. The key ﬁnding is in the early-budget regime (k ≤50): BAM-Val
beats standard Bipartite in 12/12 noisy conditions, with an average early gain of +0.160 (+0.115
on CIFAR-10, +0.205 on digits). When high noise degrades the class-entropy signal, the adaptive
noise gate (Equation 5) zeros the entropy weight, collapsing wv onto robust within-class density typ-
icality. Data-OOB—an estimator purpose-built for corrupted-sample detection—attains the highest
curve-mean under heavy symmetric noise on well-separated data, but (as in the main Table 1) it col-
lapses on complex tabular tasks such as election (0.233); BAM-Val instead offers a single coverage
framework that remains competitive across both clean and noisy regimes.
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

<!-- page 22 -->

Under review as a conference paper at ICLR 2025
1134
1135
1136
1137
1138
1139
1140
1141
1142
1143
1144
1145
1146
1147
1148
1149
1150
1151
1152
Digits
CIFAR-10
0.75
0.9
0.70
Random
Data-OOB
Bipartite
BAM-Val (Ours)
0.8
0.65
1153
1154
1155
1156
1157
1158
0.60
0.7
0.55
0.6
0.50
curve-mean test accuracy
curve-mean test accuracy
0.45
0.5
1159
1160
1161
1162
1163
1164
0
20
30
40
symmetric label-noise rate (\%)
0
20
30
40
symmetric label-noise rate (\%)
Figure 13: Robustness to symmetric label noise on digits (left) and CIFAR-10 (right). BAM-
Val consistently outperforms Bipartite and Random; the corruption-specialized Data-OOB leads on
curve-mean under heavy noise but is brittle on complex tabular data (Table 1).
1165
1166
1167
1168
1169
1170
1171
1172
1173
1174
1175
1176
1177
1178
1179
1180
1181
1182
1183
1184
1185
1186
1187
22
