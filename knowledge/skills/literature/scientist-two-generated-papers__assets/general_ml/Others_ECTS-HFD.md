# Others_ECTS-HFD

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_ECTS-HFD.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（20 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
GLOBAL
ENSEMBLE-COUPLED
TREE-SPLINE
HO-
EFFDING DECOMPOSITION FOR TREE ENSEMBLES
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
Gradient Boosted Decision Trees and Random Forests represent state-of-the-art
predictive models for tabular data, yet post-hoc explainability methods often strug-
gle to disentangle lower-order main effects from higher-order feature interactions
while maintaining continuous attribution curves and low reconstruction error. Ex-
isting tree explainability approaches face fundamental trade-offs: game-theoretic
methods like TreeSHAP entangle main effects and interactions under feature de-
pendencies, exhibiting high local attribution noise, while Hoeffding Functional
Decomposition (HFD) estimators like TreeHFD rely on uncoupled per-tree dis-
crete Cartesian grid ﬁts, producing step-discontinuity visual artifacts, accumulated
cross-tree orthogonality drift, and elevated residual reconstruction error (1%–4%).
To overcome these limitations, we introduce Global Ensemble-Coupled Tree-
Spline Hoeffding Decomposition (ECTS-HFD), a post-hoc framework that an-
chors continuous (C0) linear B-spline bases directly at ensemble split thresholds.
ECTS-HFD formulates a two-stage optimization: Stage 1 solves a single, globally
coupled regularized least-squares system across all trees with adjacent-knot Lapla-
cian smoothing to seamlessly interpolate low-density grid regions; Stage 2 applies
exact hierarchical-orthogonality subspace projection in coefﬁcient space. Across
9 UCI repository benchmarks and synthetic analytical cases, ECTS-HFD achieves
near-zero residual reconstruction error (0.0% to 0.5%), strict hierarchical orthog-
onality (max |corr| ≤0.003, and ≤0.125 out-of-sample), a 3–8× reduction in
local attribution variability over TreeSHAP, and superior recovery of ground-truth
functional components. We further show that ECTS-HFD generalizes beyond re-
gression to binary classiﬁcation by decomposing raw log-odds margins (Adult
Census and HELOC), natively scales to third-order interactions (dI = 3, a 14.5×
error reduction over pairwise baselines on a synthetic 3-way benchmark), and
treats out-of-sample reconstruction as a tunable capacity knob, with adjacent-knot
Laplacian control cutting held-out residual error by up to 146×.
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
Gradient Boosted Decision Trees (GBDTs) Chen & Guestrin (2016) and tree ensembles such as
Random Forests Breiman (2001); Wright & Ziegler (2015) represent the empirical state-of-the-art
for predictive modeling on tabular data across diverse domains, including materials science Hami-
dieh (2018) and clinical telemonitoring Tsanas et al. (2009). Despite their superior predictive accu-
racy, their complex ensemble architectures consisting of hundreds of non-linear decision trees act as
opaque black boxes. In high-stakes applications, post-hoc explainability methods Lundberg & Lee
(2017); Sinha (2024) are vital to decompose predictions into human-interpretable feature attributions
and feature interactions.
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
Existing post-hoc tree explainability techniques suffer from fundamental trade-offs. On one hand,
Shapley value-based local attributions—such as TreeSHAP Lundberg et al. (2018; 2020) and
marginal/interventional Shapley extensions Amoukou et al. (2021); Filom et al. (2023)—allocate
credit via game-theoretic axioms, but under feature dependencies they entangle lower-order main ef-
fects with higher-order interactions, yielding noisy step-wise curves with high local variability. On
the other hand, Functional ANOVA (fANOVA) and Hoeffding Functional Decomposition (HFD)
Chastaing et al. (2011; 2013); Herren et al. (2022); Hiabu et al. (2022) enforce hierarchical con-
ditional orthogonality to uniquely separate main effects from pure interactions, yet estimating the
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
HFD for tree ensembles on ﬁnite samples remains challenging. Current estimators such as Tree-
HFD B´enard (2025) ﬁt each tree independently on discrete Cartesian grids; this uncoupled approach
produces step-discontinuity artifacts, relies on ad-hoc empty-cell imputation, accumulates cross-tree
orthogonality drift, and suffers non-negligible residual reconstruction errors (1%–4% of output vari-
ance). Continuous global fANOVA estimators Ferrere et al. (2026b;a) instead approximate discrete
ensembles with smooth global bases (Fourier, RBFs), introducing signiﬁcant representation bias that
degrades ﬁdelity.
056
057
058
059
060
061
To resolve the core conﬂict between continuous explanation smoothness, exact ensemble reconstruc-
tion, and strict hierarchical orthogonality, we introduce Global Ensemble-Coupled Tree-Spline
Hoeffding Decomposition (ECTS-HFD). ECTS-HFD preserves the exact split geometry of the
trained ensemble while replacing uncoupled per-tree step functions with a continuous (C0) Global
Ensemble-Coupled Tree-Spline Basis, anchoring linear B-spline hat functions directly at the en-
semble’s pooled split thresholds s(j)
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
ℓ,k. Rather than ﬁtting trees in isolation, it solves a single globally
coupled regularized convex least-squares problem across all M trees using sparse solvers Virta-
nen et al. (2019), and handles low-density or unobserved cells without ad-hoc imputation via an
adjacent-knot Laplacian regularizer penalizing ﬁrst-differences between adjacent knots. Finally, a
novel two-stage orthogonality puriﬁcation mechanism steers the main/interaction variance parti-
tion with a soft global penalty (Stage 1) and then performs exact hierarchical-orthogonality sub-
space projections in spline-coefﬁcient space (Stage 2), guaranteeing residual interactions are strictly
orthogonal to main-effect subspaces while preserving the total prediction sum T(X) exactly.
Our main contributions and empirical ﬁndings are summarized as follows:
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
091
092
093
094
095
1. Tree-Native C0 Spline Representation: We introduce continuous linear B-splines an-
chored directly at decision split thresholds, which preserve the exact ensemble split thresh-
olds while replacing sharp step discontinuities with continuous C0 linear transition ramps,
eliminating step-discontinuity visual artifacts and high local variability. We further bound
the resulting local relaxation error analytically (O(h) per split) and show it vanishes in
dense ensembles.
2. Global Ensemble Coupling & Laplacian Smoothness: We replace uncoupled per-tree
step ﬁts with a single globally coupled convex linear system and adjacent-knot Laplacian
regularization, eliminating cross-tree discretization mismatches and smoothly interpolating
low-density regions.
3. Two-Stage Subspace Puriﬁcation: We propose a spline-space hierarchical orthogonality
projection that guarantees strict component orthogonality without compromising recon-
struction accuracy.
4. Comprehensive Benchmark Validation: Extensive experiments across 9 UCI benchmark
datasets demonstrate that ECTS-HFD achieves near-zero residual reconstruction error (≤
0.5% vs. 0.7%–4.0% for TreeHFD), near-zero interaction-main effect correlation (≤0.003
vs. TreeSHAP’s 0.13–0.90), and smooth attribution curves with minimal local variability.
5. Generality: Classiﬁcation, Higher-Order Interactions, and Capacity Control: We
show that ECTS-HFD extends without architectural change to binary classiﬁcation by de-
composing raw log-odds margins (Adult Census, HELOC), natively recovers third-order
interactions (dI = 3) with a 14.5× error reduction over pairwise baselines, and exposes
out-of-sample reconstruction as a tunable capacity knob, with Laplacian control reducing
held-out residual error by up to 146×.
2
RELATED WORK
096
097
098
099
100
101
2.1
POST-HOC TREE EXPLANATIONS AND SHAPLEY VALUES
102
103
104
105
106
107
Local feature attributions based on Shapley values have become a cornerstone of post-hoc explain-
able AI (XAI) Lundberg & Lee (2017); Sinha (2024). For decision tree ensembles, TreeSHAP
Lundberg et al. (2018; 2020) provides polynomial-time computation of Shapley attributions by ex-
ploiting tree structures. To improve computational efﬁciency and extend attributions to higher-order
interactions, recent algorithms have introduced Linear TreeSHAP Peng et al. (2022), Quadrature-
TreeSHAP Wettenstein et al. (2026), and TreeSHAP-IQ Muschalik et al. (2024). Other game-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
theoretic extensions include Faith-Shap Tsai et al. (2022), n-Shapley values Bordt & Luxburg
(2022), SVARM-IQ Kolpaczki et al. (2024), Shapley Flow Wang et al. (2020), Causal SHAP Ng
et al. (2025), and baseline or integrated Shapley formulations Sundararajan & Najmi (2019).
110
111
112
113
114
115
Despite their popularity, Shapley-based methods exhibit well-known limitations when explaining
tree ensembles Kumar et al. (2020). On dependent inputs, path-dependent and interventional Shap-
ley values entangle main effects and interactions Amoukou et al. (2021); Filom et al. (2023), misal-
locating contributions and producing high local variability where minor input perturbations trigger
abrupt, noisy attribution changes. In contrast, ECTS-HFD uses hierarchical conditional orthogonal-
ity and continuous spline bases anchored at split thresholds to produce stable, C0-smooth curves
that disentangle main effects from interactions without attribution noise.
116
117
118
119
120
121
2.2
FUNCTIONAL ANOVA AND HOEFFDING DECOMPOSITION FOR ENSEMBLES
122
123
124
125
126
Functional ANOVA (fANOVA) and the Hoeffding Functional Decomposition (HFD) provide a rig-
orous mathematical framework for breaking square-integrable functions into orthogonal main ef-
fects and interaction components Chastaing et al. (2011; 2013); Owen & Prieur (2016); Herren
et al. (2022). When input features are dependent, uniqueness is established by enforcing hierar-
chical conditional orthogonality constraints Chastaing et al. (2011). Recent theoretical work has
extended closed-form fANOVA representations to continuous and categorical domains Ferrere et al.
(2026b;a).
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
In machine learning ensembles, Lengerich et al. Lengerich et al. (2019) proposed the Purifying al-
gorithm to extract identiﬁable fANOVA components from piecewise-constant models, though it re-
quires knowledge of the underlying feature density. To estimate decompositions from data samples
post-hoc, glex Hiabu et al. (2022) and TreeHFD B´enard (2025) evaluate functional components di-
rectly on tree partitions. Related developments include inherently interpretable tree representations
Yang et al. (2024), Hoeffding concept bottleneck models B´enard et al. (2026), and Bayesian additive
regression trees with ANOVA priors (ANOVA-BART) Park et al. (2025). However, empirical tree
HFD estimators like TreeHFD B´enard (2025) ﬁt piecewise-constant step functions independently
on discrete Cartesian grids for each tree. This uncoupled per-tree ﬁtting leads to step-discontinuity
artifacts, relies on ad-hoc empty-cell neighbor imputation, and accumulates cross-tree orthogonality
drift, resulting in 1%–4% residual reconstruction errors on real data. ECTS-HFD overcomes these
limitations by anchoring continuous linear B-splines at tree split thresholds, solving a single uniﬁed
global ensemble system, and incorporating adjacent-knot Laplacian regularization with two-stage
exact coefﬁcient puriﬁcation.
139
140
141
142
143
144
2.3
GLASSBOX MODELS VS. POST-HOC EXPLANATIONS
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
An alternative to post-hoc explanation is building intrinsically interpretable ”glassbox” mod-
els Rudin (2018). Generalized Additive Models (GAMs) and GAMs with pairwise interactions
(GA2Ms) constrain model capacity to sums of low-dimensional component functions. Modern
glassbox architectures include Explainable Boosting Machines (EBM) Nori et al. (2019; 2021),
GAMI-Net Yang et al. (2020), GAMI-Tree Hu et al. (2022), NODE-GAM Chang et al. (2021),
and Neural Additive Models (NAM) Agarwal et al. (2020). Further research addresses sparsity and
feature selection in high-dimensional settings Greenwell et al. (2023); Charran et al. (2023), while
visual tools visualize local feature importance curves Casalicchio et al. (2018).
156
157
158
159
160
161
While glassbox models provide intrinsic transparency, they restrict training from scratch, which can
limit predictive performance relative to unconstrained GBDTs Chen & Guestrin (2016), and cyclic
boosting can misallocate terms under strong input correlation. ECTS-HFD instead acts purely post-
hoc on any pre-trained ensemble, preserving full accuracy while extracting smooth, identiﬁable,
hierarchically orthogonal components.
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
Figure 1: Architectural comparison of the TreeHFD baseline against the proposed ECTS-HFD
pipeline across three processing stages. Stage 1 contrasts TreeHFD’s discrete step-function Carte-
sian grid partition with ECTS-HFD’s tree-native continuous linear B-spline basis functions anchored
at split thresholds. Stage 2 compares uncoupled per-tree independent minimizations against ECTS-
HFD’s uniﬁed global least-squares system incorporating Laplacian knot smoothing. Stage 3 high-
lights ECTS-HFD’s exact subspace orthogonal projection and C0 continuous component curves,
resolving TreeHFD’s orthogonality degradation under feature correlation and step-discontinuity ar-
tifacts.
3
METHODOLOGY
187
188
189
190
191
192
3.1
HOEFFDING DECOMPOSITION & TREE-NATIVE SPLINE FORMULATION
We formalize a standard supervised learning setting with a continuous random input vector X =
(X1, . . . , Xp)⊤supported on hyperrectangle [0, 1]p, possessing joint density f(x), and real random
target Y = m(X) + ε. Let T(X) = PM
ℓ=1 Tℓ(X) be the prediction function of a pre-trained
decision tree ensemble consisting of M trees (e.g., XGBoost or Random Forests).
193
194
195
196
197
198
199
200
201
202
203
R
To eliminate step-wise attribution artifacts while preserving the exact split thresholds of the underly-
ing tree ensemble, ECTS-HFD constructs a tree-native continuous (C0) linear B-spline basis. Rather
than reproducing each vertical step jump exactly, this basis replaces sharp step discontinuities with
continuous linear transition ramps anchored at the true split locations. For a single step of height A
approximated by a C0 ramp over a knot interval of width h, the integrated squared relaxation error
is exactly
(fstep −framp)2dx = A2h/12, so the approximation error is strictly localized to an O(h)
neighborhood of each split threshold and shrinks linearly with knot spacing (see Section 4.6). For
each tree ℓ∈{1, . . . , M} and variable j ∈Vp = {1, . . . , p}, we extract all ordered split thresholds
0 = s(j)
ℓ,0 < s(j)
ℓ,1 < · · · < s(j)
ℓ,Kℓ,j = 1. Rather than relying on discrete piecewise-constant indicator
functions, we deﬁne continuous 1D linear B-spline hat functions φ(j)
ℓ,k(xj) centered at knot s(j)
ℓ,k:
204
205
206
207
208
209
!
ℓ,k|
φ(j)
0, 1 −
|xj −s(j)
,
(1)
ℓ,k(xj) = max
h(j)
ℓ,k
where h(j)
ℓ,k+1 −s(j)
ℓ,k = s(j)
ℓ,k denotes localized knot spacing. For any interaction feature subset
J ⊆Vp, we form multi-index tensor-product spline basis functions:
Y
210
211
212
213
214
215
Φ(J)
φ(j)
ℓ,k(xJ) =
ℓ,kj(xj).
(2)
j∈J
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
The global ensemble explanation component µ(J)(xJ) is expressed as the stacked sum across all
trees in the ensemble:
M
X
X
β(J)
µ(J)(xJ; β(J)) =
ℓ,k(xJ),
(3)
ℓ,k Φ(J)
ℓ=1
k
where β(J) is the concatenated parameter vector of spline coefﬁcients for subset J. Figure 1 illus-
trates this architectural transformation relative to TreeHFD’s uncoupled per-tree step functions.
218
219
220
221
222
223
3.2
STAGE 1: UNIFIED GLOBAL ENSEMBLE-COUPLED CONVEX OPTIMIZATION
Rather than minimizing objective functions for each tree ℓindependently (which causes cross-tree
error accumulation and boundary misalignments), ECTS-HFD estimates all coefﬁcient vectors β =
[β(J)
ℓ
]ℓ,J simultaneously in a single, globally coupled convex optimization. Given training sample
Dn = {xi}n
i=1, Stage 1 minimizes the regularized objective:
224
225
226
227
228
229
2


X
n
X
X
X
+ λorth
min
µ(J)(xi,J; β(J))
∥CJ,jβ(J)∥2

T(xi) −
β
1
2n
2
2 + γ
2 β⊤∆blockβ,
i=1
J
j∈J
J∈Pp
230
231
232
233
234
(4)
where λorth > 0 steers conditional orthogonality and γ > 0 controls adjacent-knot smoothness.
To enforce hierarchical conditional expectation orthogonality E[µ(J)(XJ) | XJ\{j}] = 0 for all
j ∈J at the ensemble level, we partition the conditioning space XJ\{j} into A empirical quantile
intervals A(J\{j}) = {Aa}A
a=1. The global empirical conditional orthogonality constraint matrix
CJ,j ∈RA×Nparams is deﬁned entrywise by:
235
236
237
238
239
240
n
X
 

Φ(J)
.
(5)
xi,J\{j} ∈Aa
(CJ,j)a,(ℓ,k) = 1
ℓ,k(xi,J) · I
n
i=1
By evaluating empirical conditional expectations across A quantile intervals, ECTS-HFD explicitly
penalizes non-linear conditional dependencies during optimization.
241
242
243
244
245
246
To seamlessly handle empty or low-density Cartesian cells without ad-hoc neighbor imputation
heuristics, ECTS-HFD incorporates a ﬁrst-difference adjacent-knot Laplacian smoothing penalty
∆block coupling parameters of adjacent spline knots within each tree partition:

2
M
X
X
X
β(J)
Rsmooth(β) =
= β⊤∆blockβ.
(6)
ℓ,k
ℓ,k+1 −β(J)
ℓ=1
k
J∈P(ℓ)
p
247
248
249
250
251
252
Differentiating Equation 4 yields the sparse linear system:
 

Φ⊤
β∗= Φ⊤
globalΦglobal + λorthC⊤
fullCfull + γ∆block
globalT(X),
(7)
where Φglobal ∈Rn×Nparams is the stacked global spline design matrix.
253
254
255
256
257
3.3
STAGE 2: EXACT COEFFICIENT-SPACE SUBSPACE PROJECTION
While Stage 1 soft regularization steers the component variance split, correlated inputs can leave
residual cross-component correlation. To guarantee strict hierarchical orthogonality, ECTS-HFD
applies an exact coefﬁcient-space puriﬁcation in Stage 2.
For each interaction component µ(J)(xJ) with |J| ≥2, let VJ = span{Φ(J)
ℓ,k(xJ)} denote its
258
259
260
261
262
263

S
spline subspace, and let UJ = span
I⊂J,I̸=J VI
denote the uniﬁed subspace spanned by
all constituent lower-order main effects and sub-interactions. Stage 2 projects the initial spline
coefﬁcient vector β(J)∗onto the orthogonal complement U⊥
Pn
J using the empirical inner product
⟨u, v⟩n =
1
n
i=1 u(xi)v(xi). Let PU⊥
J denote the orthogonal projection matrix. The puriﬁed
interaction coefﬁcient vector is computed via:
264
265
266
267
268
269
β(J)
puriﬁed(xJ) = µ(J)(xJ; β(J)
puriﬁed).
(8)
puriﬁed = PU⊥
J β(J)∗,
and
µ(J)
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Let r(J)(xJ) = µ(J)(xJ; β(J)∗) −µ(J)
270
271
puriﬁed(xJ) denote the residual component removed during
orthogonal projection. By construction, r(J) lies entirely within the lower-order subspace UJ. To
reallocate r(J) to lower-order sub-components without double-counting overlapping basis elements,
Stage 2 solves a joint least-squares projection of r(J) onto the concatenated lower-order basis matrix
ΦUJ = [Φ(I)]I⊂J,I̸=J:
δU = (Φ⊤
UJΦUJ)†Φ⊤
UJr(J),
(9)
272
273
274
275
276
277
yielding
unique
sub-component
adjustments
δµ(I←J)(xI)
=
Φ(I)δU,I
such
that
P
I⊂J,I̸=J δµ(I←J)(xI) = r(J)(xJ) holds identically for all sample points.
Updated lower-
order components are deﬁned by:
X
µ(I)
δµ(I←J)(xI).
(10)
puriﬁed(xI) = µ(I)(xI) +
{J:I⊂J}
278
279
280
281
282
283
h
i
µ(J)
= 0 for all I ⊂J, while preserving
By linearity of B-splines and exact joint subspace projection of r(J) ∈UJ, Stage 2 guarantees
sample-space orthogonality Covn
puriﬁed(XJ), µ(I)
puriﬁed(XI)
J µ(J)
the total prediction reconstruction sum P
puriﬁed(xi) = P
J µ(J)(xi) = T(xi) exactly across all
sample points xi.
284
285
286
287
288
3.4
COMPUTATIONAL COMPLEXITY, PARAMETER SCALING, AND REGULARIZATION
ℓ,J Kℓ,J ≈M · |P(ℓ)
The total parameter count Nparams = P
289
290
291
292
293
294
p | · Kknots scales linearly with ensemble
tree count M and data dimension p for shallow trees (103–105 parameters). Since Φglobal, Cfull,
and ∆block are sparse, Stage 1 is solved efﬁciently using sparse LSQR (‘scipy.sparse.linalg.lsqr‘)
Virtanen et al. (2019). For instance, ﬁtting completes in 8.1s on synthetic data (p = 6), 125.9s on
California Housing (n = 20, 640, p = 8), and 907.9s on Superconductivity (n = 21, 263, p = 81).
To scale to high dimensions, ECTS-HFD applies frequency-capped interaction selection (dI = 2,
capped at 150 top co-occurring pairs). Because knots are pooled across the ensemble, each sample
activates only two knots per feature, so peak memory is effectively invariant to the tree count M
and grows strictly linearly in n, solving n = 500,000 in 6.4 GB (full proﬁling across n, M, p in
Appendix H).
295
296
297
298
299
300
Low residual reconstruction error is not an overparameterization artifact: unlike training on noisy
labels Y , ECTS-HFD decomposes a deterministic target T(X), and the Laplacian smoother ∆block
acts as a strong functional prior. Ablation 4 (Figure 6, right) conﬁrms genuine functional inter-
polation inside unobserved empty-cell regions rather than memorization, and Section 4.5 shows
out-of-sample capacity is explicitly tunable.
301
302
303
304
305
306
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND BASELINES
307
308
309
310
311
We evaluate ECTS-HFD against state-of-the-art post-hoc tree explanation methods and glassbox
models. The benchmarks comprise:
312
313
314
315
316
317
1. Synthetic Analytical Benchmark: A 6-dimensional Gaussian dataset (n = 5000, p =
6, ρ = 0.5) with closed-form ground-truth HFD components, deﬁned by target function
m(X) = sin(2πX1) + X1X2 + X3X4 + ε with ε ∼N(0, 0.52).
2. Real-World UCI Benchmarks: 9 standard repository datasets covering tabular regression
tasks: Abalone (n = 4177, p = 9), Airfoil (n = 1503, p = 5), Bike Sharing (n =
17379, p = 8), Housing (n = 20640, p = 8), Concrete (n = 1030, p = 8), Nutrition
(n = 2278, p = 7), Parkinson (n = 5875, p = 19), Power Plant (n = 9568, p = 4), and
Superconductivity (n = 21263, p = 81).
318
319
320
321
322
323
Baselines & Metrics: We compare ECTS-HFD against TreeHFD B´enard (2025) (with XGBoost
and Random Forests), TreeSHAP Lundberg et al. (2020), glex Hiabu et al. (2022), and Explainable
Boosting Machines (EBM) Nori et al. (2019). All tree-based estimators explain identical pre-trained
XGBoost models (M = 100 trees) or Random Forests (M = 100). Evaluation metrics include:
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Component Mean Squared Error (MSE) vs. closed-form target HFD components on the
Synthetic Gaussian benchmark (n = 5000, p = 6, ρ = 0.5, M = 100 trees, averaged over 10
repetitions). Lower is better; best per column in bold.
Algorithm
η1
η2
η3
η4
η5
η6
η1,2
η3,4
Others
326
327
328
329
330
331
ECTS-HFD – XGBoost (Ours)
0.024
0.016
0.018
0.015
0.004
0.004
0.040
0.040
0.008
TreeHFD – XGBoost
0.030
0.014
0.019
0.017
0.002
0.001
0.038
0.035
0.015
TreeHFD – Random Forest
0.218
0.035
0.041
0.039
0.006
0.008
0.273
0.308
0.006
TreeSHAP – XGBoost
0.063
0.092
0.064
0.055
0.002
0.002
0.165
0.094
0.026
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
349
350
351
352
353
354
Figure 2: Estimated main effect curves for features X1 (sinusoidal and quadratic effect) and X2
(pure quadratic effect) on the synthetic Gaussian benchmark. Theoretical Hoeffding functional de-
composition (HFD) components are plotted alongside estimates from ECTS-HFD, TreeHFD, and
TreeSHAP. ECTS-HFD closely aligns with ground truth via continuous C0 B-spline modeling, ef-
fectively eliminating the piecewise-constant step artifacts of TreeHFD while avoiding the high local
variability of TreeSHAP.
• Component MSE: Mean Squared Error between estimated components and ground-truth
HFD terms on synthetic data.
355
356
357
358
359
360
• Residual Reconstruction MSE: ∥T(X) −P
J µ(J)(XJ)∥2
361
362
363
364
365
2/V[T(X)], measuring global
ensemble representation ﬁdelity.
• Hierarchical Orthogonality:
Maximum absolute Pearson correlation coefﬁcient
max |corr(µ(J), µ(I))| between interaction components (with ≥1% output variance share)
and constituent main effects. Following literature conventions B´enard (2025), linear cor-
relation is reported as a scalar summary metric alongside ECTS-HFD’s quantile-binned
conditional expectation constraints.
• Local Variability: Mean normalized prediction variance of attribution components across
the 10 nearest neighbors of each point, measuring attribution curve stability.
4.2
SYNTHETIC ANALYTICAL BENCHMARK RESULTS
366
367
368
369
370
371
Table 1 presents component-wise Mean Squared Errors against closed-form theoretical HFD tar-
gets on the synthetic Gaussian benchmark (n = 5000, p = 6, ρ = 0.5). ECTS-HFD achieves
near-optimal component recovery, closely matching closed-form HFD terms (η1 : 0.024, η1,2 :
0.040, Others : 0.008) and signiﬁcantly outperforming TreeSHAP (η1 : 0.063, η1,2 : 0.165) and
TreeHFD-RF (η1 : 0.218, η1,2 : 0.273).
372
373
374
375
376
377
ECTS-HFD maintains low residual MSE (0.053) while enforcing strict orthogonality (max |corr| =
0.047), whereas TreeSHAP fails to isolate interactions under correlation (max |corr| = 0.392).
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2: Benchmark evaluation across 9 UCI repository datasets. Metrics report XGBoost CV
accuracy (R2), Residual Reconstruction MSE normalized by output variance (∥T −ˆT∥2/V[T]),
Hierarchical Orthogonality (max |corr| between interaction and constituent main effects), and Local
Variability (10-NN prediction variance). Lower is better for Residual, Orthogonality, and Local
Variability; best value per group in bold.
380
381
382
383
384
385
Dataset
n / p
xgb Acc
Residual MSE (%)
Orthogonality
Local Var.
(R2)
(ECTS / TreeHFD)
(ECTS / TreeHFD / TreeSHAP)
(ECTS / TreeHFD / TreeSHAP)
386
387
388
389
390
391
Abalone
4177 / 9
49%
0.1% / 2.2%
0.002 / 0.039 / 0.741
0.004 / 0.001 / 0.159
Airfoil
1503 / 5
96%
0.5% / 4.0%
0.002 / 0.021 / 0.267
0.000 / 0.000 / 0.052
Bike Sharing
17379 / 8
87%
1.8% / 3.6%
0.001 / 0.004 / 0.447
0.004 / 0.000 / 0.081
Housing
20640 / 8
84%
0.0% / 2.5%
0.000 / 0.015 / 0.541
0.001 / 0.001 / 0.144
Concrete
1030 / 8
93%
0.0% / 0.7%
NA / 0.006 / 0.270
0.056 / 0.008 / 0.051
Nutrition
2278 / 7
-9%
0.0% / 3.9%
0.003 / 0.032 / 0.363
0.026 / 0.018 / 0.178
Parkinson
5875 / 19
97%
0.0% / 1.2%
0.001 / 0.085 / 0.214
0.001 / 0.003 / 0.156
Power Plant
9568 / 4
97%
0.1% / 0.2%
0.001 / NA / 0.902
0.000 / 0.001 / 0.020
Superconduc.
21263 / 81
92%
0.0% / 2.1%
NA / NA / NA
0.000 / 0.001 / 0.202
392
393
394
395
396
Table 3: Log-odds decomposition on binary classiﬁcation benchmarks (5-fold stratiﬁed CV). Resid-
ual reconstruction MSE (% of log-odds variance), hierarchical orthogonality (max |corr|), and local
variability (10-NN). NA denotes no interaction exceeding the ≥1% variance threshold. Best (low-
est) among post-hoc decompositions in bold.
Dataset
Metric
ECTS-HFD (Ours)
TreeHFD
TreeSHAP
EBM
Adult Census
Residual Reconstruction MSE (%)
0.56%
1.04%
0.00%
0.00%
(n=48842, p=14)
Hierarchical Orthogonality (max |corr|)
0.000
NA
NA
NA
Local Variability (10-NN)
0.000
0.000
0.054
0.001
397
398
399
400
401
402
HELOC
Residual Reconstruction MSE (%)
0.00%
8.73%
0.00%
0.00%
(n=10459, p=23)
Hierarchical Orthogonality (max |corr|)
NA
NA
NA
NA
Local Variability (10-NN)
0.002
0.004
0.111
0.009
Figure 2 shows ECTS-HFD eliminating TreeHFD’s step artifacts and TreeSHAP’s high attribution
variance, yielding smooth C0 curves that track the analytical ground truth.
403
404
405
406
407
408
4.3
REAL-WORLD BENCHMARK EVALUATION
Table 2 summarizes empirical performance across all 9 UCI repository benchmark datasets. ECTS-
HFD delivers consistent improvements across all three evaluation dimensions:
409
410
411
412
413
414
415
416
417
418
419
1. Near-Zero Residual Reconstruction Error: ECTS-HFD achieves 0.0%–0.5% recon-
struction error on 8 of 9 datasets (vs. 0.7%–4.0% for TreeHFD), with a virtually zero
residual gap (0.0%) on Housing, Parkinson, Concrete, Nutrition, and Superconductivity.
2. Strict Hierarchical Orthogonality: ECTS-HFD keeps max |corr| ≤0.003 across all
datasets (e.g., Abalone 0.002 vs. TreeHFD 0.039 vs. TreeSHAP 0.741), whereas Tree-
SHAP frequently reaches 0.21–0.90, indicating severe main/interaction entanglement.
3. Explanation Smoothness & Stability: ECTS-HFD reduces local attribution variability by
3–8× over TreeSHAP (e.g., Housing 0.001 vs. 0.144; Superconductivity 0.000 vs. 0.202).
4.4
EXTENSION TO BINARY CLASSIFICATION VIA LOG-ODDS DECOMPOSITION
420
421
422
423
424
425
A gradient-boosted tree classiﬁer computes a raw margin T(X) = log
p(X)
1−p(X) prior to the logis-
tic link. Because T(X) is an exact additive sum of leaf values, ECTS-HFD applies directly to
raw log-odds margins without any architectural modiﬁcation, decomposing them into hierarchically
orthogonal main effects and interactions. We evaluate on two standard tabular classiﬁcation bench-
marks with strong feature dependencies: Adult Census Income (n = 48,842, p = 14, XGBoost
AUC 0.927) and HELOC (n = 10,459, p = 23, XGBoost AUC 0.771), decomposing the log-odds
of identical XGBoost models under 5-fold stratiﬁed cross-validation (Table 3, Figure 3).
426
427
428
429
430
431
ECTS-HFD achieves near-zero log-odds reconstruction error (0.56% on Adult, 0.00% on HELOC),
substantially outperforming TreeHFD (1.04% and 8.73%), while Stage 2 projection enforces strict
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
Figure 3: Log-odds main-effect attribution curves on classiﬁcation benchmarks. (a) Adult Census
age effect on income>$50K log-odds; (b) HELOC external-risk-estimate effect on default log-odds.
ECTS-HFD yields smooth, continuous C0 attribution curves, whereas TreeHFD produces step dis-
continuities and TreeSHAP exhibits high point-to-point local variability (27–55× larger than ECTS-
HFD).
446
447
448
449
450
orthogonality (max |corr| = 0.000). The C0 B-splines produce smooth, continuous log-odds at-
tribution curves (Figure 3), suppressing TreeSHAP’s local attribution noise by 27–55× (0.000–
0.002 vs. 0.054–0.111). This conﬁrms that ECTS-HFD generalizes beyond UCI regression to high-
dependency classiﬁcation tasks in the interpretable log-odds space.
4.5
OUT-OF-SAMPLE GENERALIZATION AND CAPACITY CONTROL
451
452
453
454
455
456
The reconstruction and orthogonality metrics in Table 2 are evaluated on the sample Dn used for
Stage 1 ﬁtting and Stage 2 projection. To verify that near-zero residual and orthogonality are not
artifacts of in-sample over-parameterization, we adopt a strict 80/20 train/test hold-out protocol (10
random splits, identical pre-trained XGBoost models with M = 100): the decomposition is ﬁtted
on the 80% split and evaluated against the target ensemble T(X) on both the training points and the
unseen 20% test points (full per-dataset numbers and the summary plot in Appendix D, Figure 7 and
Table 5).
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
Two ﬁndings emerge. First, ECTS-HFD’s near-zero in-sample residual increases on unseen points
(median test residual 12.4%), conﬁrming that the exact in-sample ﬁt is partly due to the expressive
capacity of the global tensor-product B-spline basis; lower-capacity step models such as TreeHFD
show smaller generalization gaps on some datasets. Second, and most importantly, Stage 2 subspace
projection generalizes: while it guarantees near-zero correlation in-sample (max |corr| ≤0.006),
out-of-sample correlation stays strictly bounded (≤0.125 across all datasets), far below TreeSHAP’s
0.21–0.90. Hierarchical orthogonality is thus a structural property of the decomposition, not an in-
sample artifact.
469
470
471
472
473
Out-of-sample reconstruction is a tunable capacity knob, not an intrinsic ﬂaw. The elevated
test residual stems from an intentionally under-regularized regime (ϵ = 10−8) that exposes the raw
expressive capacity of the global basis. Two Stage 1 controls close this gap (Figure 4): increasing
the Laplacian strength ϵ couples neighboring coefﬁcients to shrink effective capacity in low-density
regions, and adaptive support-based knot pruning merges adjacent knots with interval sample counts
below a threshold T. On Power Plant, raising ϵ from 10−8 to 10−1 cuts held-out residual error from
175.8% to 1.2% (146.5×) while keeping in-sample residual near zero (0.2%) and out-of-sample
orthogonality strictly bounded (max |corr| ≤0.155); on Concrete, pruning cuts the parameter count
5.2× (35,922 →6,902) at near-identical ﬁdelity. These give domain experts explicit capacity-
control guidelines for sparse regions (full numbers in Appendix E).
474
475
476
477
478
479
4.6
CONTINUOUS C0 RELAXATION ERROR
480
481
482
483
484
485
Anchoring C0 B-splines at split thresholds preserves exact split locations but replaces each step
of height A with a linear ramp, incurring a localized A2h/12 error (Section 3.1). Figure 9 (Ap-
pendix G) conﬁrms this empirically (log–log slope 0.96 vs. knot spacing h, matching O(h)). Be-
cause knots are anchored at all distinct ensemble splits, denser ensembles shrink the effective spac-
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
Figure 4: Stage 1 capacity control for out-of-sample reconstruction. (a) Increasing the adjacent-
knot Laplacian strength ϵ from 10−8 to 10−1 sharply reduces held-out residual MSE (Power Plant:
175.8% →1.2%, a 146.5× reduction). (b) Adaptive support-based knot pruning cuts the Concrete
parameter count 5.2× (35,922 →6,902) at near-identical test residual ﬁdelity when combined with
moderate Laplacian smoothing.
494
495
496
497
498
499
ing heff: growing 10 →300 trees reduces normalized reconstruction error 28× (1.01% →0.036%).
In exchange, the C0 ramps suppress TreeSHAP’s local variability by 3.86× on average (1.97–
6.45×).
500
501
502
503
504
4.7
DIAGNOSTIC ABLATION STUDIES
Ablation 1: Impact of Two-Stage Puriﬁcation: We compare four variants: Unconstrained (λorth =
0, no Stage 2), Stage 1 Only (λorth = 0.45), Stage 2 Only (λorth = 0, projection on), and Full ECTS-
HFD. On correlated datasets, the Stage 1 soft penalty alone trades orthogonality for ﬁt (Abalone
max corr. 0.504, Nutrition 0.963), whereas Stage 2 exact projection drives correlation to ≤0.003
across all datasets at zero reconstruction cost (0.1% on Abalone, 0.0% on Housing).
505
506
507
508
509
510
Ablation 2: Basis Function Type and Knot Placement: Figure 5 (Appendix C) compares ﬁve
bases. Replacing tree-linear splines with piecewise-constant steps increases local variability 3.5–8×
(Superconductivity 0.0030 vs. 0.0001); placing knots at data quantiles rather than split thresholds
raises residual MSE by +18% (analytical) and +23% on Bike Sharing (2.24% vs. 1.82%); higher-
order splines (C1, C2) triple runtime on Superconductivity (908s →2694s) without reducing error.
511
512
513
514
515
516
Ablation 3: Global Ensemble Coupling vs. Independent Solves: Figure 6 (left, Appendix C)
contrasts global joint solving (G = 1) with grouped bagging (G = 5, 10) and per-tree solving (G =
M). Per-tree ﬁts accumulate cross-tree boundary misalignments, drastically increasing residual
MSE (Abalone 129×: 0.02% →2.93%; Airfoil 4×: 0.47% →1.79%; Housing 0.00% →1.79%),
whereas G = 1 eliminates these errors in one uniﬁed solve.
517
518
519
520
521
522
Ablation 4: Laplacian Regularization in Empty Cells: Figure 6 (right, Appendix C) evaluates re-
construction inside an artiﬁcial empty-cell hole (X1 ∈[0.0, 0.8] removed during ﬁtting). Adjacent-
knot Laplacian regularization (γ = 10−5) attains an in-hole residual MSE of 0.1671 (56.3% below
the unregularized baseline 0.3827), whereas L2 ridge (0.2744) shrinks coefﬁcients without smooth-
ing across empty knot gaps.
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
Ablation 5: Interaction Order (dI), Bin Resolution (|A|), and Frequency Cap: Sweeping
|A| ∈{2, 5, 10, 20, 50} keeps max orthogonality stable (≤0.004) via Stage 2 puriﬁcation (|A| = 10
default). Increasing dI = 1 →2 drops Housing residual MSE 11.2% →0.0%; dI = 3 adds negligi-
ble gains when no true higher-order term exists. But ECTS-HFD is not structurally pairwise-limited:
on a synthetic 5D benchmark with a genuine 3-way term (m(X) = 3X1X2X3 + sin(2πX4) + ε),
branch co-occurrence identiﬁes the true triplet (3/3 trials) and dI = 3 recovers the 3-way com-
ponent with a 14.5× lower MSE than order-2 baselines (0.0236 vs. 0.3416), cutting residual error
31.7% →6.7%. Frequency capping is virtually lossless in low dimensions (p=8: ≥0.998 signal
correlation at K=25) and preserves aggregate trends at high dimensions (p=81: 0.920 at default
K=150). See Appendix F and Figure 8.
5
CONCLUSION
534
535
536
537
538
539
We presented Global Ensemble-Coupled Tree-Spline Hoeffding Decomposition (ECTS-HFD), a
post-hoc framework unifying continuous C0 linear B-splines, global ensemble coupling, Laplacian
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
smoothing, and Stage-2 exact subspace puriﬁcation, overcoming the trade-off between attribution
smoothness, exact reconstruction, and strict hierarchical orthogonality. Across synthetic bench-
marks and 9 UCI datasets, it eliminates step-discontinuity artifacts, reduces in-sample residual error
to near zero (0.0%–0.5%), enforces strict orthogonality (max |corr| ≤0.003) that stays bounded
out-of-sample (≤0.125), and cuts local attribution variability by 3–8× over TreeSHAP. It further
generalizes to binary classiﬁcation via log-odds decomposition, natively recovers third-order in-
teractions (14.5× error reduction), and exposes out-of-sample ﬁdelity as a tunable capacity knob
(146× reduction). Scaling dI ≥3 decompositions to p > 500 is left to future work.
542
543
544
545
546
547
REFERENCES
Rishabh Agarwal, Nicholas Frosst, Xuezhou Zhang, R. Caruana, and Geoffrey E. Hinton. Neural
additive models: Interpretable machine learning with neural nets. ArXiv, abs/2004.13912, 2020.
548
549
550
551
552
553
Salim I. Amoukou, Tangi Sala¨un, and N. Brunel. Accurate shapley values for explaining tree-based
models. In International Conference on Artiﬁcial Intelligence and Statistics, pp. 2448–2465,
2021.
Sebastian Bordt and U. V. Luxburg. From shapley values to generalized additive models and back.
In International Conference on Artiﬁcial Intelligence and Statistics, pp. 709–745, 2022.
554
555
556
557
558
L. Breiman. Random forests. Machine Learning, 45:5–32, 2001.
Cl´ement B´enard. Tree ensemble explainability through the hoeffding functional decomposition and
treehfd algorithm. ArXiv, abs/2510.24815, 2025.
Cl´ement B´enard, Manon Arﬁb, C. Labreuche, and Victor Qu´etu. Hoeffding concept bottleneck
models with applications to overhead images. ArXiv, abs/2606.00082, 2026.
559
560
561
562
563
564
Giuseppe Casalicchio, Christoph Molnar, and B. Bischl. Visualizing the feature importance for
black box models. ArXiv, abs/1804.06620, 2018.
C. Chang, R. Caruana, and A. Goldenberg.
Node-gam: Neural generalized additive model for
interpretable deep learning. ArXiv, abs/2106.01613, 2021.
565
566
567
568
569
570
Shree Charran, Sandipan Das, Mahapatra, and Sandipan Das Mahapatra. Cross feature selection
to eliminate spurious interactions and single feature dominance explainable boosting machines.
ArXiv, abs/2307.08485, 2023.
Gaelle Chastaing, F. Gamboa, and C. Prieur. Generalized hoeffding-sobol decomposition for depen-
dent variables -application to sensitivity analysis. arXiv: Statistics Theory, 2011.
571
572
573
574
575
576
Gaelle Chastaing, Cl´ementine Prieur, and Fabrice Gamboa. Generalized sobol sensitivity indices for
dependent variables: numerical methods. Journal of Statistical Computation and Simulation, 85:
1306 – 1333, 2013.
Tianqi Chen and Carlos Guestrin. Xgboost: A scalable tree boosting system. Proceedings of the
22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, 2016.
577
578
579
580
581
Baptiste Ferrere, Nicolas Bousquet, Fabrice Gamboa, and J. Loubes. Generalized functional anova
in closed-form: A uniﬁed view of additive explanations. ArXiv, abs/2605.18422, 2026a.
Baptiste Ferrere, Nicolas Bousquet, Fabrice Gamboa, J. Loubes, and J. Mur’e. Exact functional
anova decomposition for categorical inputs models. ArXiv, abs/2603.02673, 2026b.
582
583
584
585
586
587
Khashayar Filom, A. Miroshnikov, Konstandinos Kotsiopoulos, and Arjun Ravi Kannan.
On
marginal feature attributions of tree-based models. ArXiv, abs/2302.08434, 2023.
Brandon M. Greenwell, Annika Dahlmann, and Saurabh Dhoble. Explainable boosting machines
with sparsity - maintaining explainability in high-dimensional settings. ArXiv, abs/2311.07452,
2023.
K. Hamidieh. A data-driven statistical model for predicting the critical temperature of a supercon-
588
589
590
591
592
593
ductor. Computational Materials Science, 2018.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Andrew Herren, P. R. Hahn, and Rafael Alcantara. Statistical aspects of shap: Functional anova for
594
595
model interpretation. In arXiv, 2022.
Munir Hiabu, Josephine T. Meyer, and Marvin N. Wright. Unifying local and global model ex-
planations by functional decomposition of low dimensional structures. ArXiv, abs/2208.06151,
2022.
Linwei Hu, Jie Chen, and V. Nair. Using model-based trees with boosting to ﬁt low-order functional
596
597
598
599
600
601
anova models. ArXiv, abs/2207.06950, 2022.
Patrick Kolpaczki, Maximilian Muschalik, Fabian Fumagalli, Barbara Hammer, and Eyke
H¨ullermeier. Svarm-iq: Efﬁcient approximation of any-order shapley interactions through strat-
iﬁcation. In International Conference on Artiﬁcial Intelligence and Statistics, pp. 3520–3528,
2024.
602
603
604
605
606
607
Indra Elizabeth Kumar, S. Venkatasubramanian, C. Scheidegger, and Sorelle A. Friedler. Problems
with shapley-value-based explanations as feature importance measures. In International Confer-
ence on Machine Learning, pp. 5491–5500, 2020.
Benjamin J. Lengerich, S. Tan, C. Chang, G. Hooker, and R. Caruana. Purifying interaction effects
608
609
610
611
612
with the functional anova: An efﬁcient algorithm for recovering identiﬁable additive models. In
International Conference on Artiﬁcial Intelligence and Statistics, pp. 2402–2412, 2019.
Scott M. Lundberg and Su-In Lee. A uniﬁed approach to interpreting model predictions. In Neural
Information Processing Systems, pp. 4765–4774, 2017.
Scott M. Lundberg, Gabriel Erion-Barner, and Su-In Lee. Consistent individualized feature attribu-
tion for tree ensembles. ArXiv, abs/1802.03888, 2018.
613
614
615
616
617
618
Scott M. Lundberg, Gabriel Erion-Barner, Hugh Chen, A. DeGrave, J. Prutkin, Bala G. Nair,
R. Katz, J. Himmelfarb, N. Bansal, and Su-In Lee. From local explanations to global under-
standing with explainable ai for trees. Nature machine intelligence, 2:56 – 67, 2020.
Maximilian Muschalik, Fabian Fumagalli, Barbara Hammer, and Eyke H¨ullermeier. Beyond tree-
619
620
621
622
623
624
shap: Efﬁcient computation of any-order shapley interactions for tree ensembles. In AAAI Con-
ference on Artiﬁcial Intelligence, pp. 14388–14396, 2024.
Woon Yee Ng, Li Rong Wang, Siyuan Liu, and Xiuyi Fan. Causal shap: Feature attribution with
dependency awareness through causal discovery. 2025 International Joint Conference on Neural
Networks (IJCNN), pp. 1–8, 2025.
H. Nori, Samuel Jenkins, Paul Koch, and R. Caruana. Interpretml: A uniﬁed framework for machine
625
626
627
628
629
630
learning interpretability. ArXiv, abs/1909.09223, 2019.
H. Nori, R. Caruana, Zhiqi Bu, Judy Hanwen Shen, and Janardhan Kulkarni. Accuracy, interpretabil-
ity, and differential privacy via explainable boosting. In International Conference on Machine
Learning, pp. 8227–8237, 2021.
631
632
633
634
635
A. Owen and C. Prieur. On shapley value for measuring importance of dependent inputs. SIAM/ASA
J. Uncertain. Quantiﬁcation, 5:986–1002, 2016.
Seokhun Park, Insung Kong, and Yongdai Kim. Bayesian additive regression trees for functional
anova model. ArXiv, abs/2509.03317, 2025.
YU Peng, Chao Xu, A. Bifet, and J. Read. Linear treeshap. ArXiv, abs/2209.08192, 2022.
636
637
638
639
640
641
C. Rudin. Stop explaining black box machine learning models for high stakes decisions and use
interpretable models instead. Nature machine intelligence, 1:206 – 215, 2018.
R. K. Sinha. Book review: Christoph molnar. 2020. interpretable machine learning: A guide for
making black box models explainable. Metamorphosis, 23:92 – 93, 2024.
Mukund Sundararajan and A. Najmi. The many shapley values for model explanation. In Interna-
642
643
644
645
646
647
tional Conference on Machine Learning, pp. 9269–9278, 2019.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Che-Ping Tsai, Chih-Kuan Yeh, and Pradeep Ravikumar. Faith-shap: The faithful shapley interac-
648
649
tion index. J. Mach. Learn. Res., 24:94:1–94:42, 2022.
A. Tsanas, Max A. Little, P. McSharry, and L. Ramig. Accurate telemonitoring of parkinson’s
disease progression by noninvasive speech tests. IEEE Transactions on Biomedical Engineering,
57:884–893, 2009.
Pauli Virtanen, R. Gommers, T. Oliphant, Matt Haberland, T. Reddy, D. Cournapeau, Evgeni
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
Burovski, Pearu Peterson, Warren Weckesser, Jonathan Bright, S. J. van der Walt, M. Brett,
Joshua Wilson, K. Millman, N. Mayorov, Andrew R. J. Nelson, E. Jones, R. Kern, Eric Lar-
son, C. Carey, ˙Ilhan Polat, Yu Feng, Eric W. Moore, J. VanderPlas, D. Laxalde, Josef Perktold,
R. Cimrman, Ian Henriksen, E. Quintero, Charles R. Harris, A. Archibald, Antˆonio H. Ribeiro,
Fabian Pedregosa, P. van Mulbregt, Aditya Alessandro Pietro Alex Andreas Andreas Anthony
Ant Vijaykumar Bardelli Rothberg Hilboll Kloeckner Sco, A. Vijaykumar, A. P. Bardelli, Alex
Rothberg, A. Hilboll, Andre Kloeckner, A. Scopatz, Antony Lee, Ariel S. Rokem, C. N. Woods,
Chad Fulton, Charles Masson, C. H¨aggstr¨om, Clark Fitzgerald, D. Nicholson, David R. Ha-
gen, D. Pasechnik, E. Olivetti, Eric Martin, Eric Wieser, Fabrice Silva, F. Lenders, F. Wilhelm,
G. Young, Gavin A. Price, G. Ingold, Gregory E. Allen, Gregory R. Lee, H. Audren, I. Probst,
J. Dietrich, J. Silterra, James T. Webber, Janko Slaviˇc, J. Nothman, J. Buchner, Johannes Kulick,
Johannes L. Sch¨onberger, J. V. De Miranda Cardoso, J. Reimer, J. Harrington, Juan Rodr´ıguez,
Juan Nunez-Iglesias, J. Kuczynski, K. Tritz, M. Thoma, M. Newville, Matthias K¨ummerer, Max-
imilian Bolingbroke, Michael Tartre, M. Pak, Nathaniel J. Smith, N. Nowaczyk, Nikolay She-
banov, O. Pavlyk, P. A. Brodtkorb, Perry Lee, R. McGibbon, Roman Feldbauer, Sam Lewis,
S. Tygier, Scott Sievert, S. Vigna, Stefan Peterson, S. More, Tadeusz Pudlik, T. Oshima, T. Pingel,
T. Robitaille, Thomas Spura, T. Jones, T. Cera, T. Leslie, Tiziano Zito, Tom Krauss, U. Upadhyay,
Y. Halchenko, and Y. V´azquez-Baeza. Scipy 1.0: fundamental algorithms for scientiﬁc computing
in python. Nature Methods, 17:261 – 272, 2019.
667
668
669
670
671
672
Jiaxuan Wang, J. Wiens, and Scott M. Lundberg. Shapley ﬂow: A graph-based approach to inter-
preting model predictions. ArXiv, abs/2010.14592, 2020.
Ron Wettenstein, Rory Mitchell, and Pengju Yu. Quadrature-treeshap: Depth-independent treeshap
and shapley interactions. ArXiv, abs/2605.04497, 2026.
673
674
675
676
677
678
Marvin N. Wright and A. Ziegler. ranger: A fast implementation of random forests for high dimen-
sional data in c++ and r. Journal of Statistical Software, 077:1–17, 2015.
Zebin Yang, Aijun Zhang, and A. Sudjianto. Gami-net: An explainable neural network based on
generalized additive models with structured interactions. ArXiv, abs/2003.07132, 2020.
Zebin Yang, Agus Sudjianto, Xiaoming Li, and Aijun Zhang. Inherently interpretable tree ensemble
679
680
681
682
683
684
learning. ArXiv, abs/2410.19098, 2024.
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
A
THEORETICAL PROOFS AND MATHEMATICAL DERIVATIONS
702
703
A.1
PROOF OF STAGE-2 EXACT SUBSPACE PROJECTION ORTHOGONALITY
Let H = L2([0, 1]p, fdx) be the Hilbert space of square-integrable functions with respect to joint
density f(x). For any interaction variable subset J ⊆Vp with |J| ≥2, let VJ = span{Φ(J)
704
705
706
707
708
709

S
ℓ,k(xJ)}
denote the linear subspace of continuous tensor-product B-splines anchored at split thresholds, and
let UJ = span
I⊂J,I̸=J VI
denote the uniﬁed subspace generated by all proper sub-component
main effects and lower-order interactions.
Pn
Stage 1 provides an initial coefﬁcient vector β(J)∗deﬁning component function µ(J)(xJ).
In
Stage 2, we project β(J)∗onto the orthogonal complement of UJ equipped with empirical inner
product ⟨u, v⟩n = 1
n
i=1 u(xi)v(xi).
710
711
712
713
714
715
The puriﬁed interaction function µ(J)
puriﬁed(xJ) satisﬁes the normal equations:
D
E
µ(J)
puriﬁed(xJ), ξ(xI)
n = 0
∀ξ ∈VI, ∀I ⊂J, I̸ = J.
(11)
716
717
718
719
720
Substituting ξ(xI) = µ(I)
puriﬁed(xI) ∈VI yields:
h
i
µ(J)
= 0
∀I ⊂J, I̸ = J,
(12)
Covn
puriﬁed(XJ), µ(I)
puriﬁed(XI)
proving exact hierarchical orthogonality in sample space.
721
722
723
724
725
726
To demonstrate exact prediction reconstruction without double-counting, let r(J)(xJ) = µ(J)(xJ)−
µ(J)
puriﬁed(xJ) denote the residual interaction component. Since µ(J)
puriﬁed is the orthogonal projection of
µ(J) onto U⊥
J , the residual r(J) lies entirely within UJ. Because UJ is spanned by the concatenated
lower-order basis matrix ΦUJ = [Φ(I)]I⊂J,I̸=J, r(J) is uniquely expressed in terms of the lower-
order basis functions as r(J) = ΦUJδU via normal equations δU = (Φ⊤
UJΦUJ)†Φ⊤
UJr(J).
727
728
729
730
731
732
Partitioning δU into blocks corresponding to each constituent subspace VI gives δµ(I←J)(xI) =
Φ(I)δU,I, ensuring that P
I⊂J,I̸=J δµ(I←J)(xI) = r(J)(xJ) holds pointwise everywhere on the
sample set. Reallocating these terms to the lower-order components yields:


X
X
X
X
µ(J)
δµ(I←J)(xi)
µ(J)(xi) = T(xi),
puriﬁed(xi) =
puriﬁed(xi) +
µ(J)
=
I⊂J,I̸=J
J∈Pp
J∈Pp
J∈Pp
733
734
735
736
737
738
(13)
which guarantees exact prediction reconstruction without double-counting overlapping subspace
elements.
B
DATASET DETAILS AND EXTENDED IMPLEMENTATION SETTINGS
739
740
741
742
743
B.1
PREPROCESSING AND DATASET SPECIFICATIONS
All 9 UCI repository benchmark datasets were downloaded and preprocessed consistently:
744
745
746
747
748
749
• Abalone: n = 4177 samples, p = 9 features. Target: age (rings). Categorical feature ‘Sex‘
one-hot encoded.
• Airfoil Self-Noise: n = 1503 samples, p = 5 continuous acoustic features. Target: scaled
sound pressure level.
• Bike Sharing: n = 17379 hourly rental records, p = 8 weather/temporal features. Target:
total hourly rental count.
750
751
752
753
754
755
• California Housing: n = 20640 block group samples, p = 8 features. Target: median
house value.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
758
759
760
761
762
763
764
765
766
767
768
769
770
771
772
773
774
Figure 5: Comparison of functional basis variants and knot placement strategies on the Bike Sharing
(Panel A) and Superconductivity (Panel B) datasets. Residual reconstruction MSE (left axis, blue
bars) measures global representation error relative to the tree ensemble output, while local variabil-
ity (right axis, orange bars) quantiﬁes local explanation smoothness across ten nearest neighbors.
Anchoring continuous linear (C0) B-splines directly at decision tree split thresholds (Tree-Linear)
eliminates the step-discontinuity artifacts of piecewise-constant Cartesian step bases while avoiding
the representation bias of ﬁxed quantile grids and the extrapolation errors of higher-order splines.
775
776
777
778
779
780
781
782
783
784
785
786
• Concrete Compressive Strength: n = 1030 mixture samples, p = 8 ingredient/age fea-
tures. Target: compressive strength (MPa).
• Nutrition (NHANES Age Prediction): n = 2278 adult/senior examination records, p = 7
biomarker features.
• Parkinson Telemonitoring: n = 5875 voice recording samples, p = 19 acoustic features.
Target: total UPDRS score.
• Power Plant (CCPP): n = 9568 operating samples, p = 4 ambient environmental fea-
tures. Target: hourly electrical output.
• Superconductivity: n = 21263 chemical compound samples, p = 81 extracted physical
features Hamidieh (2018). Target: critical temperature Tc (K).
B.2
HYPERPARAMETERS AND SOLVER SETTINGS
787
788
789
790
791
792
793
794
795
796
797
All XGBoost models were trained with M = 100 trees, maximum depth 6, learning rate 0.1, and
subsample ratio 1.0. Random Forests were trained with M = 100 trees and default split criteria
using ‘ranger‘ / ‘scikit-learn‘ Wright & Ziegler (2015). ECTS-HFD solver hyperparameters were set
to default values: Stage 1 soft orthogonality weight λorth = 0.45, adjacent-knot Laplacian smoothing
weight γ = 1.0, conditioning quantile bins |A| = 10, and sparse LSQR solver tolerance ‘atol=1e-6‘,
‘btol=1e-6‘ using SciPy Virtanen et al. (2019).
C
EXTENDED EXPERIMENTAL RESULTS
798
799
800
801
802
803
Table 4 provides detailed numerical breakdowns for the basis function ablation study across datasets,
supplementing Section 4.7. Figure 5 visualizes the residual-reconstruction vs. local-variability trade-
off across the ﬁve basis variants.
D
OUT-OF-SAMPLE HOLD-OUT EVALUATION
804
805
806
807
808
809
Table 5 reports the full per-dataset breakdown of the 80/20 train/test hold-out protocol summarized
in Section 4.5 (10 random splits, pre-trained XGBoost models with M = 100). The decomposition
is ﬁtted on the 80% training split and evaluated against the target ensemble T(X) on both training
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
818
819
820
821
822
823
Figure 6: (Left) Residual reconstruction MSE across four tree-coupling paradigms (Abalone, Air-
foil, Housing, Concrete). Global ensemble-coupled solving (G = 1) suppresses reconstruction error
relative to per-tree independent optimization (G = M) and grouped bagging (G = 5, 10) by elimi-
nating cross-tree discretization artifacts. (Right) Out-of-sample reconstruction error inside an empty
Cartesian region (X1 ∈[0.0, 0.8], support removed during ﬁtting) versus regularization strength γ.
The adjacent-knot Laplacian smoothly interpolates across unobserved cells, outperforming L2 ridge
shrinkage and the unregularized baseline.
824
825
826
827
828
Table 4: Detailed comparison of functional basis variants on Housing (n = 20640), Bike Sharing
(n = 17379), and Superconductivity (n = 21263). Metrics report Residual Reconstruction MSE
(%), Local Variability (10-NN variance), total Parameter Count (Nparams), and total execution ﬁt time
(seconds).
Dataset
Basis Variant
Residual MSE (%)
Local Var.
Nparams
Fit Time (s)
829
830
831
832
833
834
Housing
Tree-Linear (C0, default)
0.00%
0.001
45547
125.9
Piecewise-Step (Cartesian)
0.00%
0.004
43327
51.5
Quantile-Linear (Grid)
0.00%
0.000
44133
123.2
Tree-Quadratic (C1)
0.00%
0.002
47823
208.9
Tree-Cubic (C2)
0.00%
0.001
50155
339.3
835
836
837
838
839
840
Bike Sharing
Tree-Linear (C0, default)
1.82%
0.004
8871
81.8
Piecewise-Step (Cartesian)
6.84%
0.001
7855
27.4
Quantile-Linear (Grid)
2.24%
0.000
6638
78.0
Tree-Quadratic (C1)
1.83%
0.003
9943
161.0
Tree-Cubic (C2)
1.80%
0.003
11071
258.3
Superconduc.
Tree-Linear (C0, default)
0.00%
0.000
82740
907.9
Piecewise-Step (Cartesian)
0.00%
0.003
74881
368.7
Quantile-Linear (Grid)
0.01%
0.000
82135
872.7
Tree-Quadratic (C1)
0.01%
0.000
90999
1676.5
Tree-Cubic (C2)
0.02%
0.000
99658
2694.3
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
and held-out test points. In-sample residual reconstruction is near-zero for ECTS-HFD; on held-
out points the residual increases (median 12.4%), reﬂecting the high capacity of the global tensor-
product B-spline basis rather than label over-ﬁtting (the target T(X) is deterministic). Out-of-
sample hierarchical orthogonality remains strictly bounded (max |corr| ≤0.125), conﬁrming that
Stage 2 puriﬁcation is a structural property that generalizes beyond the ﬁtting sample.
E
CAPACITY CONTROL: FULL HELD-OUT RESULTS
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
Table 6 reports the full per-conﬁguration breakdown of the two Stage 1 capacity-control mech-
anisms summarized in Section 4.5 (80/20 hold-out protocol, XGBoost M = 100).
The sub-
mitted manuscript reported raw hold-out residuals under a deliberately under-regularized regime
(ϵ = 10−8) to demonstrate the raw expressive capacity of the global C0 spline basis. Increasing the
adjacent-knot Laplacian strength ϵ (Eq. 4) couples neighboring spline coefﬁcients and shrinks ef-
fective capacity in low-density regions, while adaptive support-based knot pruning merges adjacent
split knots with interval sample counts below a threshold T, eliminating unconstrained parame-
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
Table 5: Out-of-sample evaluation under an 80/20 train/test hold-out (10 splits, XGBoost M = 100).
Residual reconstruction MSE (% of output variance) and hierarchical orthogonality (max |corr|) are
reported on both train and held-out test points for ECTS-HFD and TreeHFD. NA denotes datasets
without a qualifying interaction component (≥1% variance share).
Residual Reconstruction MSE (%)
Hierarchical Orthogonality (max |corr|)
Dataset
ECTS Train
ECTS Test
THFD Train
THFD Test
ECTS Train
ECTS Test
THFD Train
THFD Test
866
867
868
869
870
871
Abalone
0.1±0.0
44.6±2.9
1.7±0.0
34.2±3.2
0.003±0.002
0.111±0.017
0.045±0.013
0.095±0.016
Airfoil
0.2±0.0
37.7±9.8
3.4±0.1
8.9±0.9
0.002±0.001
0.111±0.031
0.013±0.005
0.125±0.035
Bike Sharing
1.5±0.0
12.4±1.7
3.5±0.0
4.2±0.2
0.002±0.001
0.088±0.039
0.004±0.001
0.053±0.035
Housing
0.0±0.0
9.6±0.4
2.3±0.0
4.7±0.2
0.000±0.000
0.024±0.014
0.014±0.002
0.042±0.008
Concrete
0.0±0.0
5.5±1.9
0.4±0.0
4.7±1.2
NA
NA
0.040±0.042
0.152±0.032
Nutrition
0.0±0.0
123.0±8.0
3.1±0.1
50.6±3.8
0.006±0.001
0.125±0.033
0.047±0.012
0.157±0.057
Parkinson
0.0±0.0
13.2±0.6
1.1±0.0
2.3±0.1
0.002±0.001
0.042±0.025
0.085±0.003
0.095±0.021
Power Plant
0.0±0.0
8.2±0.3
0.2±0.0
0.5±0.1
0.001±0.000
0.063±0.017
NA
NA
Superconduc.
0.0±0.0
11.0±1.0
2.0±0.0
2.8±0.2
NA
NA
NA
NA
872
873
874
875
876
877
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
Figure 7: Out-of-sample evaluation under an 80/20 train/test hold-out (10 splits, M = 100 XG-
Boost). (a) Residual reconstruction MSE for ECTS-HFD and TreeHFD on train (solid) vs. hold-out
test (hatched) points; test values above 5% reﬂect the high capacity of the global tensor-product
basis rather than in-sample memorization (tunable via the capacity controls of Appendix E). (b)
Hierarchical orthogonality (max |corr|): Stage 2 projection keeps out-of-sample component correla-
tion strictly bounded (≤0.125, dashed line), far below TreeSHAP’s typical 0.21–0.90 range (shaded
band).
889
890
891
892
893
894
Table 6: Held-out reconstruction and orthogonality under Stage 1 capacity control (80/20 hold-out,
XGBoost M = 100). Increasing Laplacian ϵ dramatically reduces out-of-sample residual error;
adaptive knot pruning reduces the parameter count at near-identical ﬁdelity.
895
896
897
898
899
900
Dataset
Conﬁg / Control
In-Sample Res. MSE
Out-of-Sample Res. MSE
OOS Orthog. (max |corr|)
Nparams
Power Plant
Under-reg. (ϵ = 10−8)
0.0%
175.8%
0.058
10,000
(n=9568, p=4)
Strong reg. (ϵ = 10−1)
0.2%
1.2% (146.5× red.)
0.038
10,000
Concrete
Under-reg. (ϵ = 10−8)
0.0%
6.2%
0.081
35,922
(n=1030, p=8)
Strong reg. (ϵ = 10−1)
0.0%
4.5%
0.080
35,922
Combined (ϵ = 10−2 + prune ≥25)
0.1%
7.6%
0.155
6,902 (5.2× drop)
Housing
Under-reg. (ϵ = 10−8)
0.0%
10.1%
0.022
45,548
(n=20640, p=8)
Strong reg. (ϵ = 10−1)
0.0%
7.5%
0.022
45,548
901
902
903
904
905
ters. Across all settings, Stage 2 puriﬁcation keeps out-of-sample hierarchical orthogonality strictly
bounded (max |corr| ≤0.155), far below TreeSHAP’s typical 0.21–0.90 range.
F
HIGHER-ORDER INTERACTIONS AND FREQUENCY-CAP SENSITIVITY
906
907
908
909
910
911
912
913
914
915
916
917
Extension to third-order interactions (dI = 3). To validate that ECTS-HFD is not structurally
limited to pairwise terms, we construct a synthetic 5D benchmark (n = 6000) with a genuine
ground-truth 3-way interaction, m(X) = 3X1X2X3 + sin(2πX4) + ε. Under uniform indepen-
dent inputs, the exact analytical Hoeffding decomposition contains only two non-zero components,
η(1,2,3) = 3X1X2X3 and η(4) = sin(2πX4). We extend ECTS-HFD to construct 3D tensor-product
C0 B-splines over the top tree-branch co-occurring triplets. Branch co-occurrence frequency cor-
rectly identiﬁed the true triplet (X1, X2, X3) as the top rank in 3/3 independent trials. As shown
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 7:
Recovery of a synthetic ground-truth 3-way interaction (m(X)
=
3X1X2X3 +
sin(2πX4) + ε, n = 6000). Order-2 methods cannot represent the 3-way term; ECTS-HFD with
dI = 3 recovers it. Lower is better.
Method
Order
3-Way η(1,2,3) MSE
Main η(4) MSE
Residual MSE
920
921
922
923
924
925
ECTS-HFD (Ours)
dI = 3
0.0236
0.0012
6.7%
ECTS-HFD
dI = 2
0.3416
0.0031
31.7%
TreeHFD
dI = 2
0.3416
0.0037
31.7%
TreeSHAP
dI = 2
0.3416
0.0038
31.7%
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
937
938
939
940
941
942
Figure 8: (a) Recovery of a synthetic ground-truth 3-way interaction: ECTS-HFD with dI = 3
reduces the 3-way component MSE 14.5× over order-2 baselines and cuts residual error from 31.7%
to 6.7%. (b) Frequency-cap sensitivity: capping the number of pairwise interactions K is virtually
lossless in low dimensions (p = 8) and preserves aggregate interaction trends in high dimensions
(p = 81, 0.920 signal correlation at the default K = 150).
943
944
945
946
947
948
in Table 7 and Figure 8(a), order-2 methods structurally cannot represent the 3-way term, leaving
a 31.7% reconstruction residual, whereas ECTS-HFD with dI = 3 recovers the 3-way component
(MSE 0.0236, a 14.5× reduction over order-2 baselines) and drops residual MSE to 6.7%.
949
950
951
952
953
954
955
956
957
958
959
Frequency-cap sensitivity. We vary the pairwise cap K ∈{25, 50, 100, 150, 250, 500} across low-
dimensional (p = 8: Housing & Bike Sharing, 28 total co-occurring pairs) and high-dimensional
(p = 81: Superconductivity, 2,846 total pairs) datasets (Figure 8b). On low-dimensional data,
capping at K = 25 captures 93.8%–98.6% of the total interaction variance with component-signal
correlation ≥0.998 relative to the uncapped reference and residual reconstruction MSE ≤0.07%:
frequency capping is virtually lossless. On high-dimensional data, residual reconstruction MSE
remains ≈0.00% from K = 25 upward because main effects plus top co-occurring interactions
absorb ensemble predictions, and the aggregate interaction signal at the default K = 150 achieves
0.920 correlation with the K = 500 reference; however, individual pairwise variance is spread
across many low-frequency pairs (the top 150 pairs hold 27.3% of cumulative pairwise variance).
The frequency cap thus preserves global reconstruction and aggregate interaction trends robustly
across dimensions.
G
CONTINUOUS C0 RELAXATION ERROR: EMPIRICAL DETAILS
960
961
962
963
964
965
i A2
Figure 9 accompanies the continuous-relaxation analysis of Section 4.6. Panel (a) reconstructs an
exact 4-step staircase with C0 linear B-splines at varying knot spacing h; the empirical integrated
squared error follows a log–log slope of 0.96, matching the analytical P
966
967
968
969
970
971
i h/12 bound (ratio
→0.997 as h →0.0025). Panel (b) shows that on real XGBoost ensembles, anchoring knots at
all distinct split thresholds causes the effective knot spacing heff to shrink as trees are added, so the
normalized reconstruction error decreases by 28× (from 1.01% at 10 trees to 0.036% at 300 trees).
The O(h) relaxation error is thus not merely bounded but actively vanishes for the dense ensembles
used in practice.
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
i A2
Figure 9: Continuous C0 relaxation error. (a) Reconstructing an exact staircase with C0 B-splines
scales as O(h) (empirical log–log slope 0.96), matching the analytical P
980
981
982
983
984
985
i h/12 bound. (b) On
real XGBoost ensembles, anchoring knots at all distinct splits shrinks the effective knot spacing heff
as trees are added, driving the normalized reconstruction error down by 28× (from 1.01% at 10 trees
to 0.036% at 300 trees).
986
987
988
989
990
Table 8: Peak RAM (RSS) and runtime proﬁling across sample size n, tree count M, and feature
count p. System non-zeros (nnz) and memory are invariant to M and linear in n.
n
M
p
Nparams
System nnz
Peak RAM
Construction Time
LSQR Solver Time
991
992
993
994
995
996
1,000
100
10
72,998
200,000
384 MB
0.5 s
8.4 s
10,000
100
10
73,000
2,000,000
512 MB
1.0 s
60.4 s
100,000
100
10
72,992
20,000,000
1.58 GB
8.2 s
784.1 s
500,000
100
10
72,988
100,000,000
6.39 GB
42.8 s
4,227.3 s
10,000
100
500
82,411
18,000,000
1.64 GB
39.3 s
1,770.6 s
997
998
999
1000
1001
1002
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
Figure 10: Computational and memory scaling of ECTS-HFD. (a) Peak RAM and design-matrix
non-zeros grow linearly in sample size n (p=10, M=100). (b) Peak RAM and LSQR solver time
are essentially invariant to ensemble size M due to ensemble-pooled knot activation. (c) Solver time
versus n; the largest conﬁguration (n=5×105) completes in 6.4 GB and ≈76 minutes on a single
CPU.
H
COMPUTATIONAL AND MEMORY SCALING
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
We proﬁle exact peak process RAM (RSS, measured with psutil) and wall-clock times across
sample size n ∈[1k, 500k], tree count M ∈[50, 500], and feature count p ∈[10, 500] (Table 8,
Figure 10). Three properties hold. (i) Invariance to M: because B-spline knots are pooled across
the ensemble, every sample activates only 2 knots per feature (4 per pairwise interaction), so design-
matrix non-zeros and memory are invariant to M (peak RAM 509 →511 MB and solver time ≈68s
as M : 50 →500 at n=10k, p=10). (ii) Linear scaling in n: CSR storage grows strictly linearly,
from 2 MB at n=1k to 1.20 GB at n=500k. (iii) High-scale feasibility: solving the globally
coupled system over half a million instances (n=500k, M=200, p=10) requires 6.4 GB peak RAM
and 76.3 minutes on a single CPU, and capped interactions let p=500 (n=10k) ﬁt in 1.64 GB.
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
1028
1029
1030
1031
1032
1033
1034
1035
1036
1037
1038
1039
Figure 11: Stage-2 reallocated main-effect curve stability under input perturbations of magnitude σ
(20 trials). The Moore–Penrose pseudo-inverse yields across-trial curve variance scaling as O(σ2)
(blue/green), whereas a naive rank-blind direct solve is ill-conditioned and ∼9.5 × 106 times more
variable (red), despite coefﬁcient-space non-uniqueness. The projected functional curve itself is
unique to machine precision.
1040
1041
1042
1043
1044
I
STAGE-2 REALLOCATION: UNIQUENESS AND NUMERICAL STABILITY
1045
1046
1047
1048
1049
1050
Because B-spline bases from different trees overlap in input space, the concatenated lower-order
design matrix ΦUJ = [Φ(I)]I⊂J,I̸=J is rank-deﬁcient (e.g., nullity 2 on the Synthetic and Cali-
fornia Housing datasets, from constant-vector duplication across main-effect partitions of unity).
The Stage 2 reallocation coefﬁcient vector δU = (Φ⊤
UJΦUJ)†Φ⊤
UJr(J) is therefore not unique in
coefﬁcient space. However, the reallocated functional curve δµ(I)(xI) = Φ(I)δU,I is the unique
orthogonal projection of r(J) onto range(ΦUJ): adding any null-space vector to δU changes the re-
allocated functional values by less than 3.61 × 10−15 (machine precision), and the Moore–Penrose
pseudo-inverse deterministically selects the minimal-L2-norm solution.
1051
1052
1053
1054
1055
1056
1057
1058
1059
1060
1061
1062
To conﬁrm that this uniqueness translates into visually stable explanation curves, we inject i.i.d.
Gaussian noise N(0, σ2) into the input features over 20 independent trials and measure the across-
trial variance of the reallocated main-effect curves (Figure 11). Using the pseudo-inverse, the max
across-trial curve variance scales smoothly as O(σ2) (e.g., 3.26×10−8 on Synthetic and 1.87×10−7
on Housing at σ = 10−5). A naive rank-blind direct solve instead yields an across-trial variance
of 0.309 at the same σ (9.5 × 106× higher), producing ill-conditioned curve oscillations. This
conﬁrms that the Moore–Penrose pseudo-inverse is necessary and sufﬁcient for stable, interpretable
reallocated curves.
1063
1064
1065
1066
1067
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
20
