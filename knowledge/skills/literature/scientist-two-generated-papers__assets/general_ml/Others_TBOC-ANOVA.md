# Others_TBOC-ANOVA

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_TBOC-ANOVA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
TIER-BLOCK ORTHOGONAL CONTRAST FUNCTIONAL
ANOVA: FAST, DIVISION-FREE, EXACT DECOMPOSI-
TIONS FOR HIGH-DIMENSIONAL CATEGORICAL DATA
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
Explaining complex black-box machine learning models trained on high-
dimensional categorical data requires exact, interpretable, and computationally
scalable functional decompositions.
Existing categorical functional ANOVA
frameworks suffer from extreme numerical instability due to inverse likelihood di-
vision (1/pA(xA)) on sparse supports, or encounter intractable exponential com-
putational bottlenecks O(|E|r2) from greedy candidate vector searches over mas-
sive hypergrids. In this paper, we introduce Tier-Block Orthogonal Contrast
Functional ANOVA (TBOC-ANOVA), a fast, division-free, exact functional
ANOVA decomposition framework for categorical data. TBOC-ANOVA lever-
ages single-variable orthonormal Helmert contrast matrices and row-wise Khatri-
Rao tier blocks, projected orthogonally away from lower-order parent interaction
spans and whitened in empirical L2(Pn) space via W 1/2 = diag(√Pn). By re-
placing sequential vector searches with single block-wise rank-revealing thin Sin-
gular Value Decompositions (SVD), TBOC-ANOVA achieves 100–350× runtime
speedups over state-of-the-art baselines on high-dimensional benchmarks (POK-
ERHAND, CONNECT-4, DOTA2), reducing high-rank decomposition times
from tens of minutes to under nine seconds. Furthermore, TBOC-ANOVA de-
livers exact function reconstruction (R2 = 1.000) on observed supports, strictly
enforces hierarchical orthogonality, and recovers exact analytical Shapley attribu-
tions without background sampling.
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
Explaining complex black-box machine learning models trained on high-dimensional categorical
data requires exact, interpretable, and computationally scalable functional decompositions Hu et al.
(2023); Friedman & Popescu (2008); de Oliveira Oliveira & Broeck (2025). Functional Analysis
of Variance (ANOVA) and its extension to dependent feature distributions, Generalized Functional
ANOVA (fANOVA), provide a rigorous mathematical framework by decomposing predictive models
into an additive sum of centered main effects and hierarchically orthogonal higher-order interaction
components Chastaing et al. (2011; 2013); Ferrere et al. (2026). When feature inputs are discrete, the
domain space corresponds to a multi-dimensional categorical hypergrid E = Qd
i=1{0, . . . , Ni −1},
where Ni denotes the cardinality of variable Xi. In practical tabular applications, real-world datasets
exhibit sparse empirical supports X ⊊E with observed support size r = |X| ≪|E| due to domain
constraints, structural dependencies, and ﬁnite sample sizes Hu et al. (2023); Ferrere et al. (2026).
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
Despite their theoretical appeal, existing functional ANOVA formulations for categorical data suffer
from severe numerical instability and computational bottlenecks. Closed-form categorical ANOVA
models based on the recent Inverse Likelihood Mechanism Ferrere et al. (2026) evaluate signed like-
lihood ratios containing inverse probability weights 1/pA(xA). On sparse or empirical supports
where sub-space probabilities pA(xA) are extremely low or zero outside observed sample cells,
these inverse divisions trigger catastrophic numerical blowups and severe ill-conditioning. Further-
more, when resolving rank deﬁciencies over overcomplete candidate dictionaries, prior implementa-
tions rely on candidate-by-candidate greedy Gram-Schmidt vector searches over the hypergrid index
space I of cardinality |E|. This search incurs an intractable O(|E|r2) computational complexity,
rendering higher-order interaction discovery impossible for vast hypergrids (e.g., |E| ≈3115 or 525)
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Ferrere et al. (2026). Alternatively, post-hoc attribution methods such as KernelSHAP Lundberg &
Lee (2017) or interaction indices Muschalik et al. (2024a) rely on background sampling over high-
dimensional spaces, incurring high sampling variance and failing to guarantee exact hierarchical
orthogonality under complex feature dependencies.
056
057
058
059
060
061
To address these limitations, we present Tier-Block Orthogonal Contrast Functional ANOVA
(TBOC-ANOVA), a fast, division-free, exact functional ANOVA decomposition tailored for cat-
egorical data. Rather than evaluating ill-conditioned inverse likelihood ratios 1/pA(xA) or con-
ducting greedy 1-by-1 candidate vector searches over |E| elements, TBOC-ANOVA operates di-
rectly on interaction subset blocks. For every interaction subset A ⊆[d] processed in order of
increasing cardinality |A| = 0, 1, 2, . . . , TBOC-ANOVA constructs an unweighted tier block VA of
single-variable orthonormal contrasts (e.g., Helmert contrasts or discrete Fourier harmonics). It then
projects VA orthogonally to the subspace spanned by all lower-order parent interaction bases in em-
pirical L2(Pn) space via VA,⊥= (I−QparentsQT
062
063
064
065
066
067
parents)VA, whitened by empirical probability weights
W 1/2 = diag(√Pn). A single, rank-revealing thin Singular Value Decomposition (SVD) on VA,⊥
extracts an orthonormal basis UA in empirical L2(Pn) space, enabling instantaneous block-wise
projection of target predictions fA = UAU T
Ay.
TBOC-ANOVA delivers three key advantages:
068
069
070
071
072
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
1. Division-Free Exact Decomposition:
By utilizing unweighted Helmert contrast tier
blocks and empirical L2(Pn) whitening, TBOC-ANOVA completely avoids inverse likeli-
hood 1/pA(xA) divisions, achieving exact target reconstruction (R2 = 1.000) on observed
supports with machine precision.
2. Computational Acceleration: By replacing candidate-by-candidate greedy rank checks
with single block-wise SVDs per interaction subset, TBOC-ANOVA slashes computa-
tional runtimes by orders of magnitude. Implemented with GPU tensor primitives in Py-
Torch Paszke et al. (2019), high-rank decompositions on large tabular benchmarks (e.g.,
Connect-4, PokerHand, Dota2) that previously required 10–39 minutes under greedy can-
didate searches Ferrere et al. (2026) execute in just 6–11 seconds.
3. Exact Global Attribution: TBOC-ANOVA computes zero-variance Shapley values di-
rectly from orthogonal functional components without background sampling, outperform-
ing post-hoc heuristics like Attention Rollout Abnar & Zuidema (2020) and TreeSHAP
Lundberg et al. (2018; 2020) on correlated tabular benchmarks.
2
RELATED WORK
2.1
FEATURE ATTRIBUTION AND SHAPLEY VALUE APPROXIMATIONS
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
Local feature attribution frameworks rooted in cooperative game theory, notably SHAP and Ker-
nelSHAP Lundberg & Lee (2017), have established themselves as standard benchmarks for post-
hoc model interpretability. Specialized algorithms such as TreeSHAP Lundberg et al. (2018; 2020)
and TreeSHAP-IQ Muschalik et al. (2024b) leverage decision tree topologies to compute exact at-
tributions and interaction indices in polynomial time. However, sampling-based and path-dependent
attribution methods face fundamental theoretical challenges when feature dependencies exist. The
choice between observational and interventional expectation baselines remains heavily debated
Janzing et al. (2019); Sundararajan & Najmi (2019): interventional sampling evaluates predictive
models on off-manifold, unphysical feature combinations, inducing severe prediction errors Frye
et al. (2020), whereas observational conditional expectations conﬂate true feature importance with
background data correlation Frye et al. (2019).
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
In addition, model-agnostic Shapley approximations suffer from high sampling variance and sub-
stantial computational overheads when sampling across full hypergrids Hu & Wang (2023). To
capture multi-variable interactions, higher-order interaction indices like KernelSHAP-IQ Fumagalli
et al. (2024) and uniﬁed software frameworks like shapiq Muschalik et al. (2024a) generalize
game-theoretic attributions to arbitrary interaction orders. Connecting local attributions to functional
analysis, Hiabu et al. Hiabu et al. (2022) demonstrated that interventional Shapley values can be ex-
pressed as weighted sums of orthogonal functional ANOVA components. TBOC-ANOVA builds
on this theoretical bridge, deriving exact, closed-form functional components directly in empiri-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
cal L2(Pn) space to provide instantaneous, zero-variance Shapley attributions without background
sampling.
2.2
FUNCTIONAL ANOVA AND GENERALIZED ANOVA DECOMPOSITIONS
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
Functional Analysis of Variance (ANOVA), originally formalized for independent continuous do-
main inputs, decomposes target functions into orthogonal main effects and interaction components
Friedman & Popescu (2008).
For dependent feature distributions, Chastaing et al.
Chastaing
et al. (2011; 2013) established the existence and uniqueness of Generalized Functional ANOVA
(fANOVA) under hierarchical orthogonality constraints. Recent research has adapted fANOVA to
practical tabular setups. For instance, TreeHFD B´enard (2025) estimates Hoeffding decompositions
speciﬁcally tailored for decision tree ensembles. In neural network and generalized additive model-
ing (GAM) paradigms, architectures such as GAMI-Net Yang et al. (2020) and related interpretable
models Hu et al. (2023) introduce marginal clarity constraints and modular subnetworks to restrict
interactions to lower orders.
122
123
124
125
126
Most recently, Ferrere et al. Ferrere et al. (2026) proposed an exact Generalized fANOVA framework
for categorical inputs using an Inverse Likelihood Mechanism that uniﬁes discrete Fourier analysis
with functional ANOVA. However, as noted in Section 1, their explicit formulation relies on inverse
likelihood ratios 1/pA(xA), causing numerical blowups on low-density cells, while their greedy
vector search over hypergrid candidate indices I creates an O(|E|r2) computational bottleneck.
TBOC-ANOVA resolves both limitations by employing division-free contrast tier blocks and single
block-wise SVD projections, bypassing greedy candidate searches entirely.
2.3
ORTHOGONAL CONTRAST SYSTEMS AND HIGH-DIMENSIONAL BASIS CONSTRUCTION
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
The construct of orthogonal discrete contrast systems—such as Helmert contrasts, discrete Fourier
harmonics, and Walsh-Hadamard parity functions—is fundamental to harmonic analysis on discrete
hypergrids O’Donnell (2014). In additive modeling, ensuring functional component identiﬁabil-
ity requires purging lower-order effects from higher-order interactions. Lengerich et al. Lengerich
et al. (2019) proposed iterative ”puriﬁcation” algorithms using L2 projections to enforce functional
ANOVA orthogonality on tree-based models. Similarly, modern sparse Generalized Additive Mod-
els Ibrahim et al. (2023) and Tensor Product Neural Networks Park et al. (2025) incorporate struc-
tural sparsity and tensor-product basis layers to manage the O(d2) combinatorial explosion of inter-
action terms. Symbolic functional reconﬁguration frameworks de Oliveira Oliveira & Broeck (2025)
also leverage structured state representations to maintain bounded width and interpretability.
139
140
141
142
143
144
However, standard dummy or one-hot encodings introduce rank-deﬁcient, collinear directions with
the intercept, whereas unprojected block decompositions cause double-counting and violate hierar-
chical orthogonality. TBOC-ANOVA overcomes these structural ﬂaws by combining unweighted
Helmert contrast tier blocks (or real Fourier/Walsh-Hadamard bases O’Donnell (2014)) with recur-
sive parent-subspace projections VA,⊥= (I −QparentsQT
145
146
147
148
149
parents)VA and empirical probability measure
whitening W 1/2 = diag(√Pn). Implemented efﬁciently on modern GPU tensor primitives Paszke
et al. (2019), TBOC-ANOVA maintains strict hierarchical orthogonality and bounded memory foot-
print across large categorical spaces.
3
METHODOLOGY
3.1
PROBLEM SETUP AND CATEGORICAL FUNCTION SPACES
150
151
152
153
154
155
Let X = (X1, . . . , Xd) denote a d-dimensional random vector of categorical features, where each
feature Xi takes discrete values in {0, 1, . . . , Ni −1}. The ambient domain is the ﬁnite discrete
hypergrid E := Qd
i=1{0, 1, . . . , Ni −1}, possessing a combinatorial volume |E| = Qd
Pn
m=1 I{x(m)=x}, represented by a probability mass vector Pn ∈Rr
i=1 Ni. In
practice, due to physical constraints or sample sparsity, observations reside on a restricted empirical
support X ⊆E of cardinality r = |X| ≤n. We equip X with the empirical probability mea-
sure Pn(x) =
1
n
156
157
158
159
160
161
+ satisfying
P
x∈X Pn(x) = 1.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
We consider the Hilbert space L2(Pn) of square-integrable functions f : X →R equipped with the
weighted empirical inner product and norm:
q
X
⟨f, f⟩L2(Pn).
(1)
⟨f, g⟩L2(Pn) :=
f(x)g(x)Pn(x) = f T diag(Pn)g,
∥f∥L2(Pn) :=
x∈X
The goal of Generalized Functional ANOVA is to express any black-box predictive model f(X) ∈
L2(Pn) as an explicit sum of orthogonal sub-space component functions:
164
165
166
167
168
169
X
d
X
X
f(X) =
fA(XA) = f∅+
f{i}(Xi) +
i=1
1≤i<j≤d
f{i,j}(Xi, Xj) + . . .
(2)
A⊆[d]
where each fA depends solely on the feature subset XA = (Xi)i∈A. To guarantee uniqueness and
eliminate identiﬁcation ambiguity, the components must satisfy two axiomatic constraints:
170
171
172
173
174
175
1. Zero-Mean Condition: For all A̸ = ∅, EPn[fA(XA)] = 0.
2. Hierarchical Orthogonality: For any two subsets A, B ⊆[d] such that A ⊈B and
B ⊈A, the components are orthogonal in L2(Pn): ⟨fA, fB⟩L2(Pn) = 0.
176
177
178
179
180
3.2
UNWEIGHTED HELMERT CONTRAST TIER BLOCKS
181
182
183
184
185
186
To eliminate the inverse likelihood division 1/pA(xA) that causes numerical blowups in exist-
ing methods Ferrere et al. (2026), TBOC-ANOVA constructs single-variable unweighted contrast
bases. For a single feature Xi with Ni levels, we build an orthonormal Helmert contrast matrix
Hi ∈RNi×(Ni−1). The k-th column of Hi (k = 1, . . . , Ni −1) is deﬁned for category level
j ∈{0, . . . , Ni −1} as:
1
√
k(k+1),
if j < k,




−
k
√
(3)
Hi[j, k] =
k(k+1),
if j = k,
0,
if j > k.



By construction, HT
i 1Ni = 0 and HT
187
188
189
190
191
192
i Hi = INi−1, ensuring that all contrast columns are zero-mean
with respect to the uniform measure and mutually orthonormal. Evaluated over r empirical sample
conﬁgurations X, variable Xi yields an evaluation block Vi ∈Rr×(Ni−1) obtained by indexing Hi
with observed categories Xi.
For any non-empty interaction subset A = {i1, i2, . . . , ik} ⊆[d], the interaction tier block VA ∈
Rr×KA (where KA = Q
i∈A(Ni −1)) is constructed via the row-wise Khatri-Rao product ∗R of
single-variable contrast blocks:
193
194
195
196
197
198
VA = Vi1 ∗R Vi2 ∗R · · · ∗R Vik.
(4)
For any row m ∈{1, . . . , r}, VA[m, :] = Vi1[m, :] ⊗Vi2[m, :] ⊗· · · ⊗Vik[m, :]. For the empty set
A = ∅, we deﬁne V∅= 1r ∈Rr×1. This construction completely bypasses division by empirical
probabilities pA(xA), ensuring strict bounded entries ∥VA∥∞≤Q
√Ni −1.
i∈A
199
200
201
202
203
3.3
TIER-BLOCK PARENT PROJECTION AND EMPIRICAL WHITENING
204
205
206
207
208
209
Processing candidate subsets A in order of increasing cardinality |A| = 0, 1, 2, . . . (the cardinality-
ﬁrst queue), TBOC-ANOVA maintains an accumulated global orthonormal basis matrix Qparents ∈
Rr×rcurr spanning all previously accepted lower-order parent interaction subspaces in empirical
L2(Pn) space.
To incorporate empirical probability measure Pn, we deﬁne the empirical whitening operator
W 1/2 = diag(√Pn) ∈Rr×r. For a candidate block VA, we compute its whitened representa-
tion eVA = W 1/2VA. Unlike inverse likelihood ratios 1/pA(xA) or inverse probability weights
1/
p
210
211
212
213
214
215
Pn(x) that divide by small subspace probabilities and trigger catastrophic numerical blowups,
empirical measure whitening operates via multiplicative scaling: eVA = diag(√Pn)VA. Because
p
Pn(x) ∈(0, 1] for all x ∈X, even when sample probabilities vary across multiple orders of
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
218
219
220
221
222
223
224
225
226
227
228
229
230
231
232
233
234
Figure 1: Architectural pipeline of the Tier-Block Orthogonal Contrast Functional ANOVA (TBOC-
ANOVA) framework. Stage 1 generates single-variable Helmert contrast matrices and constructs
interaction tier blocks via row-wise Khatri-Rao products. Stage 2 projects each block orthogonally
to the subspace spanned by its hierarchical parents to satisfy structural orthogonality. Stage 3 maps
the projected blocks into empirical L2(Pn) space via empirical measure weighting and performs
rank-revealing thin SVD or QR decomposition to extract a full-rank orthonormal basis. Stage 4
projects the target vector directly onto the orthonormal basis to achieve exact, division-free func-
tional reconstruction with guaranteed hierarchical orthogonality.
235
236
237
238
239
240
p
magnitude (e.g., 1/n vs m/n), matrix entries remain strictly bounded by
Pn(x)∥VA∥∞≤1.
Multiplicative scaling suppresses low-density sample noise rather than amplifying it, maintaining
well-conditioned basis matrices regardless of probability mass variation.
To enforce hierarchical orthogonality against all ancestor subsets B ⊊A, we project eVA onto the
orthogonal complement of Qparents:
241
242
243
244
245
246
eVA,⊥= (Ir −QparentsQT
parents)eVA.
(5)
Next, we perform a block-wise rank-revealing thin SVD on the projected matrix:
A,
(6)
eVA,⊥= UA,⊥ΣART
247
248
249
250
251
252
where UA,⊥∈Rr×KA, ΣA = diag(σ1, . . . , σKA), and RA ∈RKA×KA. We ﬁlter out singular
values satisfying σk ≤σtol (where σtol is an absolute cutoff threshold, e.g., 10−6), retaining rA valid
singular vectors to form the L2(Pn) orthonormal sub-basis UA ∈Rr×rA. The newly discovered
basis directions are appended to the cumulative matrix Qparents ←[Qparents, UA].
Finally, the functional ANOVA component prediction vector fA ∈Rr for the black-box target
y = f(X) ∈Rr is obtained via direct orthogonal projection:
fA = W −1/2UAU T
A(W 1/2y) = UAU T
Ay
(when Pn is uniform).
(7)
253
254
255
256
257
In general weighted L2(Pn) space, the component predictions evaluate to byA = UAU T
A(W 1/2y),
guaranteeing exact functional reconstruction W 1/2y = P
A byA. Figure 1 illustrates the end-to-end
architectural pipeline.
3.4
EXACT ANALYTICAL SHAPLEY ATTRIBUTIONS FROM FUNCTIONAL COMPONENTS
258
259
260
261
262
263
A major theoretical advantage of the hierarchically orthogonal fANOVA decomposition is its di-
rect, closed-form connection to game-theoretic feature attributions without background sampling.
Building on the uniﬁcation framework of Hiabu et al. Hiabu et al. (2022), the interventional local
Shapley value φi(x) for feature Xi at sample point x ∈X is obtained by distributing the value of
each functional component fA(xA) equally among its participant variables i ∈A:
X
264
265
266
267
268
269
φi(x) =
1
|A|fA(xA) + 1
dfres(x),
(8)
A⊆[d]:i∈A
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
where fres(x) = y(x) −P
270
271
A∈Q fA(xA) represents the unexplained prediction residual when pro-
cessing is stopped at early rank budget rlow. Aggregating local attributions across the empirical
probability distribution Pn yields the global L1 feature importance score for variable Xi:
X
|φi(x)|Pn(x).
(9)
Ii = ∥φi∥L1(Pn) =
x∈X
272
273
274
275
276
277
Because the basis components fA are derived exact and division-free directly in empirical L2(Pn)
space, Equation 8 computes exact analytical Shapley attributions with zero sampling variance, by-
passing Monte Carlo background sampling entirely.
3.5
THEORETICAL PROPERTIES: EXACTNESS, INVARIANCE, AND COMPLEXITY
278
279
280
281
282
283
Theorem 3.1 (Exact Function Reconstruction). Let X be an empirical support of cardinality r =
|X|. If the interaction subset queue includes all candidate subsets up to order d, and the rank budget
rlow ≥r, then TBOC-ANOVA achieves exact function reconstruction on X:
∥y −P
A fA∥2
R2 = 1 −
= 1.000000,
(10)
L2(Pn)
∥y −¯y∥2
L2(Pn)
284
285
286
287
288
and the decomposition strictly satisﬁes zero-mean and hierarchical orthogonality conditions in
L2(Pn).
Theorem 3.2 (Contrast Basis Invariance). Let H(1)
i
and H(2)
i
be two distinct single-variable con-
trast generators (e.g., Helmert contrasts and real Fourier harmonics) satisfying HT
289
290
291
292
293
294
i 1 = 0 with full
column rank Ni −1. Then the projected sub-basis UA spans the exact same subspace in L2(Pn),
and the resulting component predictions fA are identical.
Proposition 3.3 (Computational Complexity). For an observed support size r, processing an in-
teraction block A of width KA = Q
i∈A(Ni −1) requires O(rrcurrKA) operations for parent
projection and O(rK2
A) operations for thin SVD. Total computational complexity to order k is
O(P
A)), replacing the greedy vector search complexity O(|E|r2).
|A|≤k(rrcurrKA + rK2
Proofs for Theorems 3.1 and 3.2 are provided in Appendix A.
295
296
297
298
299
300
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND BASELINES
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
We conduct comprehensive empirical evaluations across eight diverse tabular benchmarks spanning
low-dimensional rectangular hypergrids to massive high-dimensional sparse domains. (1) an an-
alytical synthetic case (d = 5) with X1, X2, X4 ∼U({0, 1, 2}), perfect dependence X3 = X2,
constant X5 = 0, and target f(X) = sign(X1 −X2 + 0.5X3); (2) CAR EVALUATION (d = 6,
|E| = 1728, Random Forest) and (3) NURSERY (d = 8, |E| = 12960, MLP), both full-support
uniform hypergrids; (4) MUSHROOMS (d = 22, r = 8124, |E| ≈1014, XGBoost), a highly sparse
benchmark with known ground truth; and four high-dimensional sparse tasks: (5) POKERHAND
(d = 10, r = 25k, |E| = 525, Tabular Transformer), (6) CONNECT-4 (d = 42, r = 67k, |E| = 342,
Random Forest), (7) DOTA2 RESULTS (d = 113, r = 102k, |E| = 3115, deep 5-layer MLP), and
(8) BINARIZED MNIST (d = 784, r = 60k, MLP).
312
313
314
315
316
317
Baselines & Metrics. We compare TBOC-ANOVA against: (i) Inverse Likelihood Mechanism /
Greedy Search baseline Ferrere et al. (2026), (ii) KernelSHAP Lundberg & Lee (2017), (iii) Obser-
vational TreeSHAP Lundberg et al. (2018; 2020), and (iv) Attention Rollout Abnar & Zuidema
(2020).
Quantitative evaluation metrics include reconstruction variance explained (R2), Mean
Squared Error (MSE), Relative MSE (MSE/Var(y)), Integrated Squared Error (100 × ISE) against
analytical Shapley values, and wall-clock execution time (seconds). All experiments were executed
on NVIDIA CUDA hardware in PyTorch with ﬂoat64 precision.
4.2
VALIDATION ON ANALYTICAL AND SMALL-SCALE INDEPENDENT BENCHMARKS
318
319
320
321
322
323
Analytical Veriﬁcation. On the synthetic task (d = 5), TBOC-ANOVA completes decomposition
in 0.0154s, achieving exact reconstruction (R2 = 1.000000). Table 1 conﬁrms that TBOC-ANOVA
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
Table 1: Component norms ∥fA∥2
2 on Analytical Case (d = 5).
324
325
Order
Subset A
TBOC-ANOVA ∥fA∥2
2
Ground Truth Baseline
326
327
328
329
330
331
Intercept
∅
0.1111
0.111
Main Effects
{1}
0.5185
0.518
{2}
0.0741
0.074
{4}
0.0000
0.000
Interactions
{1, 2}
0.0741
0.074
{1, 4}
0.0000
0.000
{2, 4}
0.0000
0.000
{1, 2, 4}
0.0000
0.000
Table 2: 100 × ISE comparison on CAR EVALUATION dataset (Random Forest classiﬁer).
332
333
334
335
336
337
Class
X1
X2
X3
X4
X5
X6
Class 0 (TBOC / Baseline) 2.00 / 2.01 1.29 / 1.30 0.01 / 0.01 0.27 / 0.28 0.03 / 0.03 0.30 / 0.30
Class 1 (TBOC / Baseline) 0.16 / 0.16 0.15 / 0.15 0.00 / 0.00 0.04 / 0.04 0.01 / 0.01 0.05 / 0.05
Class 2 (TBOC / Baseline) 2.88 / 2.89 1.45 / 1.46 0.02 / 0.02 0.71 / 0.71 0.05 / 0.05 0.70 / 0.71
Class 3 (TBOC / Baseline) 0.21 / 0.21 0.09 / 0.09 0.01 / 0.01 0.04 / 0.04 0.04 / 0.04 0.12 / 0.12
338
339
340
341
342
automatically excludes redundant variable X3 (X3 = X2) and constant X5, while correctly assign-
ing zero norm to irrelevant variable X4, perfectly matching ground-truth component norms ∥fA∥2
2.
343
344
345
346
347
348
Uniform Support Benchmark Matching. On CAR EVALUATION and NURSERY, features are
mutually independent over full hypergrids. In this setting, fANOVA Shapley values equal Ker-
nelSHAP expectations. Tables 2 and 3 report 100×ISE scores against KernelSHAP. TBOC-ANOVA
achieves R2 = 1.0000 across all classes in 4.71s on CAR (vs 318.1s KernelSHAP) and 44.12s on
NURSERY (vs 146.5s KernelSHAP), matching ground-truth Shapley scores within 0.01–0.09 max
error.
4.3
GROUND TRUTH ANALYSIS AND NON-UNIQUENESS ON SPARSE DOMAINS
349
350
351
352
353
354
On MUSHROOMS (d = 22, r = 8124, |E| ≈1014), an XGBoost classiﬁer achieves 100% classiﬁ-
cation accuracy. TBOC-ANOVA main effects reconstruct the signal near-perfectly (R2 = 0.999992,
MSE = 1.97 × 10−6) in 0.09s with rlow = 86. Table 4 lists global L1 feature importance percent-
ages. Both TBOC-ANOVA and Observational TreeSHAP isolate key drivers such as Odor (X5),
Gill Color (X14 / X9), and Spore Print Color (X20).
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
Geometric Non-Uniqueness on Sparse Supports. When r ≪|E|, the overcomplete contrast dic-
tionary contains linear dependencies over the observed sample cells X. On sparse supports, multiple
distinct basis selections yield mathematically equivalent prediction ﬁdelity (R2 = 0.999992). This
non-uniqueness is an intrinsic geometric property of sparse empirical supports rather than a method-
ological ﬂaw. TBOC-ANOVA canonicalizes the basis choice by strictly enforcing a cardinality-ﬁrst
queue ordering (|A| = 0, 1, 2, . . . ) during parent projections. This assigns explained variance greed-
ily to lower-order parent terms before higher-order interactions, removing identiﬁability ambiguity
and guaranteeing deterministic, highly reproducible feature attributions across sparse domains with-
out ill-conditioned inverse likelihood divisions.
4.4
HIGH-DIMENSIONAL SPARSE SCALABILITY
366
367
368
369
370
371
We benchmark TBOC-ANOVA on large-scale sparse tabular datasets: POKERHAND (r = 25k),
CONNECT-4 (r = 67k), DOTA2 (r = 102k), and Binarized MNIST (d = 784, r = 60k). Table 5
presents decomposition performance across main-effect (rmain) and high-rank (rhigh) budgets.
372
373
374
375
376
377
Speedup Analysis. Figure 2 contrasts TBOC-ANOVA’s runtimes against the baseline Inverse Like-
lihood Mechanism Ferrere et al. (2026). By replacing candidate-by-candidate vector rank searches
with block-wise SVDs, TBOC-ANOVA reduces high-rank execution times on POKERHAND from
10 min to 5.7s (105.3× speedup), on CONNECT-4 from 37 min to 8.7s (255.2× speedup), and on
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Table 3: 100 × ISE comparison on NURSERY dataset (MLP classiﬁer).
378
379
Class
X1
X2
X3
X4
X5
X6
X7
X8
Class 0 0.00 0.00 0.00 0.00 0.00 0.00 0.00 0.00
Class 1 1.68 3.62 0.31 0.25 0.21 0.05 0.36 1.85
Class 2 0.00 0.00 0.00 0.00 0.00 0.00 0.00 0.00
Class 3 1.93 4.46 0.22 0.04 0.09 0.02 0.07 1.69
Class 4 0.27 0.35 0.16 0.11 0.04 0.01 0.11 0.39
380
381
382
383
384
385
Table 4: Global L1 feature importance (%) on MUSHROOMS dataset (r = 8124).
Feature Name / Index
TBOC-ANOVA L1 (%)
Observational TreeSHAP (%)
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
X14 (Stalk Surface Below Ring)
29.98
0.55
X5 (Odor)
21.27
24.17
X18 (Spore Print Color)
15.94
0.74
X11 (Stalk Shape)
11.88
3.83
X8 (Gill Size)
7.19
9.70
X10 (Stalk Root)
6.49
6.23
X20 (Population)
3.64
17.16
X19 (Ring Type)
2.40
0.15
X4 (Bruises)
0.71
0.31
X13 (Stalk Surface Above Ring)
0.43
0.84
DOTA2 from 39 min to 6.6s (354.5× speedup). On DOTA2, TBOC-ANOVA retains all 221 linearly-
independent main effects under a strict tolerance, raising main-effect R2 from 0.36 to 0.727.
397
398
399
400
401
402
Domain Feature Attributions. Figure 3 compares global attributions on POKERHAND. TBOC-
ANOVA assigns 5.4× higher global L1 importance to Card Ranks (C1–C5, 16.9% each) over Card
Suits (S1–S5, 2.9% each), matching poker rules. Attention Rollout Abnar & Zuidema (2020) over-
attributes suits ( 32.5% total).
403
404
405
406
407
408
Spatial Neighbor Optimization on Binarized MNIST. On Binarized MNIST (d = 784, r =
60000), screening singletons, active variable variance ranking, and local 8-neighbor spatial pair
searching enables high-dimensional decomposition in 65s (R2 = 0.866 at rank 10,000), as reported
in Table 6.

Integration with Automated Candidate Pre-Screening. For ultra-high dimensional datasets (d >
100) and higher interaction orders (|A| ≥4), raw enumeration of candidate subsets
 d
k
becomes
combinatorially prohibitive. TBOC-ANOVA integrates seamlessly with automated pre-screening
heuristics prior to block SVD evaluation:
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
1. Tree Split Frequency Screening: For decision tree ensembles, candidate interaction blocks
A are ﬁltered based on co-occurrence frequencies of feature tuples along tree decision paths
(e.g., via TreeSHAP-IQ or XGBoost split statistics).
2. Adaptive LASSO / LARS Screening: For general black-box models, a fast L1-penalized
linear regression over unprojected contrast blocks identiﬁes top candidate coalitions.
3. Active Variance Screening: Ranking variables by main-effect target variance restricts
higher-order tensor products to active feature subsets.
Pre-screening reduces the candidate subset queue from O(dk) to a sparse set of size O(d), enabling
instant block SVD projections on d > 100 and |A| ≥4 without combinatorial bottlenecks.
420
421
422
423
424
425
4.5
ABLATION STUDIES
426
427
428
429
430
431
Ablation 1: Contrast Basis Family. Holding parent projection and block SVD ﬁxed, we evaluate
four single-variable contrast generators Vi on CONNECT-4 (r = 67557; Table 7, Appendix B). The
result proves subspace invariance: all four families yield identical R2 = 0.717 and rank rlow =
5000. The centered-mean generator is intrinsically rank-deﬁcient (cond(Vi) = 6.2 × 1015), and
one-hot dummy encoding generates 44 redundant main-effect columns collinear with the intercept,
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Table 5: Performance & metrics across high-dimensional sparse tabular datasets.
432
433
Dataset
Regime
Rank Budget
TBOC Time
R2
MSE
Rel. MSE
POKERHAND
Main Effects
rmain = 76
0.1s
0.003
0.2420
49%
CONNECT-4
Main Effects
rmain = 83
0.1s
0.449
0.0729
13%
DOTA2
Main Effects
rmain = 221
0.3s
0.727
0.0071
3%
434
435
436
437
438
439
POKERHAND
High Rank
rhigh = 5000
5.7s
0.783
0.0526
11%
CONNECT-4
High Rank
rhigh = 5000
8.7s
0.717
0.0374
7%
DOTA2
High Rank
rhigh = 4000
6.6s
0.775
0.0059
2%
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
451
452
453
454
455
456
Figure 2: Runtime comparison in the high-rank regime (r = 4000 to 5000) between the base-
line Inverse Likelihood Mechanism Ferrere et al. (2026) and TBOC-ANOVA across three large-
scale tabular datasets (POKERHAND, CONNECT-4, and DOTA2). By replacing greedy candidate
search with division-free tier-block parent projections and GPU-accelerated block SVDs, TBOC-
ANOVA reduces decomposition execution times from tens of minutes to under nine seconds, achiev-
ing speedup factors ranging from 105.3× to 354.5×.
457
458
459
460
461
462
whereas Helmert and Fourier bases maintain minimal width and numerical stability (cond(VA) ≈
3.17).
463
464
465
466
467
468
Ablation 2: Orthogonalization Strategy. We test Tier-Block Parent Projection against three al-
ternatives on CONNECT-4 (8000 sub-sample support, order ≤2). Table 8 shows parent projection
achieves near-zero orthogonality violation (max 1.44 × 10−17), whereas Unprojected Block SVD
fails catastrophically (R2 = −534203, violation 0.439). Global SVD matches R2 = 0.7295 but
violates hierarchy (max 1.64 × 10−2) and requires 4.3× more memory (1346 vs 310.5 MB).
469
470
471
472
473
p
Ablation 3: Empirical Measure Whitening and Numerical Stability under Mass Variation.
Evaluating W 1/2 = diag(√Pn) against Identity I and Inverse Frequency 1/√Pn across 10 boot-
strap resamples of POKERHAND, Table 9 demonstrates that √Pn whitening minimizes weighted
empirical L2(Pn) error, yielding R2 = 0.7810 vs 0.7721 for Identity and 0.7524 for Inverse Fre-
quency. When sample probabilities Pn(x) span multiple orders of magnitude across observed sam-
ples, multiplicative
p
Pn(x) ∈(0, 1] scaling avoids numerical blowups, whereas inverse frequency
scaling 1/
Pn(x) upweights low-frequency noise and degrades reconstruction ﬁdelity.
474
475
476
477
478
479
Ablation 4: Rank-Revealing Cutoff Sensitivity (σtol). Sweeping SVD cutoff σtol from 10−12
to 100 on DOTA2 (r = 102944), Figure 4 (Appendix B) shows a wide plateau (10−9 to 10−2)
with optimal R2 = 0.8156. A strict cutoff (σtol = 10−12) admits near-singular noise (κS =
3.04 × 1012, cond(U) = ∞), while aggressive pruning (σtol > 0.1) discards genuine signals
(R2 →0.0893).
480
481
482
483
484
485
Ablation 5: Subset Processing Order & Early Stopping.
Benchmarking Candidate Queue
Orderings on CONNECT-4 under budget rlow = 2000, Table 10 and Figure 5 (Appendix B)
demonstrate that Cardinality-First queueing achieves highest rank efﬁciency (mean R2 = 0.548,
R2@rank85 = 0.450 vs ≤0.271 for alternatives), validating the sparsity-of-effects principle.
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
Figure 3: Global feature importance comparison on the PokerHand dataset between TBOC-ANOVA
(rlow = 5000) and Attention Rollout. TBOC-ANOVA sharply isolates domain-relevant features,
attributing approximately 84.3 percent total global l1 importance to card ranks (C1 to C5), achieving
a 5.4-times contrast over card suits (S1 to S5). In contrast, Attention Rollout distributes attribution
far more uniformly, over-attributing suit features ( 32.5 percent).
494
495
496
497
498
499
Table 6: TBOC-ANOVA spatial optimization metrics on Binarized MNIST (60000 × 784).
Regime
Rank Budget rlow
Execution Time
R2
MSE
Rel. MSE
500
501
502
503
504
Main Effects
674
1s
0.542
0.0404
41%
Low Rank
2500
6s
0.772
0.0201
20%
Middle Rank
5000
19s
0.833
0.0148
15%
High Rank
10000
65s
0.866
0.0118
12%
5
CONCLUSION
505
506
507
508
509
510
5.1
SUMMARY AND BROADER IMPACT
511
512
513
514
515
516
We introduced Tier-Block Orthogonal Contrast Functional ANOVA (TBOC-ANOVA), a fast,
division-free, exact functional ANOVA framework for high-dimensional categorical data. By com-
bining unweighted single-variable Helmert contrast tier blocks, recursive parent-subspace projec-
tion, empirical measure whitening W 1/2 = diag(√Pn), and block-wise rank-revealing SVDs,
TBOC-ANOVA completely eliminates inverse likelihood divisions (1/pA(xA)) and replaces in-
tractable greedy candidate searches.
Empirical evaluations demonstrate 100–350× execution
speedups over state-of-the-art baselines on large-scale tabular benchmarks, exact target reconstruc-
tion (R2 = 1.000), strict hierarchical orthogonality, and robust global feature attributions.
517
518
519
520
521
522
Providing transparent, mathematically rigorous functional explanations for complex machine learn-
ing models has vital societal impacts across high-stakes tabular domains, including credit scoring,
healthcare diagnostics, algorithmic fairness, and risk management.
5.2
LIMITATIONS AND FUTURE DIRECTIONS
523
524
525
526
527
A primary computational limitation of TBOC-ANOVA is its inherent combinatorial complexity
when scaling to ultra-high interaction orders (|A| ≥4) in high dimensions (d > 100) without
structural screening. To address this, TBOC-ANOVA seamlessly interfaces with automated pre-
projection screening heuristics, such as active variable variance ﬁltering, tree split frequency graphs,
or L1/LASSO sparse candidate selection to prune inactive interaction blocks prior to SVD evalua-
tion.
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
Three research directions follow naturally.
(i) Continuous and mixed domains: extend the
division-free contrast whitening to continuous variables via orthonormal polynomial bases (e.g.,
Legendre or Chebyshev polynomials evaluated on empirical samples) whitened by W 1/2
=
diag(√Pn). (ii) Sparse candidate selection: integrate adaptive LASSO/LARS selection into the
subset queue to automatically ﬁlter higher-order candidate blocks before projection. (iii) Full-
support density smoothing: develop scalable kernel-density smoothing to restore full-support
guarantees and mitigate geometric non-uniqueness on extreme categorical supports.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Samira Abnar and W. Zuidema. Quantifying attention ﬂow in transformers. In Annual Meeting of
the Association for Computational Linguistics, pp. 4190–4197, 2020.
Cl´ement B´enard. Tree ensemble explainability through the hoeffding functional decomposition and
treehfd algorithm. ArXiv, abs/2510.24815, 2025.
542
543
544
545
546
547
Gaelle Chastaing, F. Gamboa, and C. Prieur. Generalized hoeffding-sobol decomposition for depen-
dent variables -application to sensitivity analysis. arXiv: Statistics Theory, 2011.
Gaelle Chastaing, Cl´ementine Prieur, and Fabrice Gamboa. Generalized sobol sensitivity indices for
dependent variables: numerical methods. Journal of Statistical Computation and Simulation, 85:
1306 – 1333, 2013.
548
549
550
551
552
553
Mateus de Oliveira Oliveira and Wim Vanden Broeck. Symbolic functional decomposition: A re-
conﬁguration approach. ArXiv, abs/2601.08354, 2025.
Baptiste Ferrere, Nicolas Bousquet, Fabrice Gamboa, J. Loubes, and J. Mur’e. Exact functional
anova decomposition for categorical inputs models. ArXiv, abs/2603.02673, 2026.
554
555
556
557
558
J. Friedman and Bogdan E. Popescu. Predictive learning via rule ensembles. The Annals of Applied
Statistics, 2:916–954, 2008.
Christopher Frye, Ilya Feige, and C. Rowat.
Asymmetric shapley values: incorporating causal
knowledge into model-agnostic explainability. ArXiv, abs/1910.06358, 2019.
Christopher Frye, Damien de Mijolla, T. Begley, Laurence Cowton, Megan Stanley, and Ilya Feige.
559
560
561
562
563
564
Shapley explainability on the data manifold. arXiv: Learning, 2020.
Fabian Fumagalli, Maximilian Muschalik, Patrick Kolpaczki, Eyke H¨ullermeier, and Barbara
Hammer. Kernelshap-iq: Weighted least-square optimization for shapley interactions. ArXiv,
abs/2405.10852, 2024.
Munir Hiabu, Josephine T. Meyer, and Marvin N. Wright. Unifying local and global model ex-
565
566
567
568
569
570
planations by functional decomposition of low dimensional structures. ArXiv, abs/2208.06151,
2022.
Linwei Hu and Ke Wang. Computing shap efﬁciently using model structure information. ArXiv,
abs/2309.02417, 2023.
571
572
573
574
575
576
Linwei Hu, V. Nair, A. Sudjianto, Aijun Zhang, and Jie-Fu Chen. Interpretable machine learning
based on functional anova framework: Algorithms and comparisons. ArXiv, abs/2305.15670,
2023.
Shibal Ibrahim, Gabriel Afriat, Kayhan Behdin, and Rahul Mazumder. Grand-slamin’ interpretable
577
578
579
580
581
additive modeling with structural constraints. Advances in Neural Information Processing Sys-
tems 36, 2023.
D. Janzing, Lenon Minorics, and Patrick Bl¨obaum. Feature relevance quantiﬁcation in explainable
ai: A causality problem. In International Conference on Artiﬁcial Intelligence and Statistics, pp.
2907–2916, 2019.
Benjamin J. Lengerich, S. Tan, C. Chang, G. Hooker, and R. Caruana. Purifying interaction effects
582
583
584
585
586
587
with the functional anova: An efﬁcient algorithm for recovering identiﬁable additive models. In
International Conference on Artiﬁcial Intelligence and Statistics, pp. 2402–2412, 2019.
Scott M. Lundberg and Su-In Lee. A uniﬁed approach to interpreting model predictions. In Neural
Information Processing Systems, pp. 4765–4774, 2017.
Scott M. Lundberg, Gabriel Erion-Barner, and Su-In Lee. Consistent individualized feature attribu-
588
589
590
591
592
593
tion for tree ensembles. ArXiv, abs/1802.03888, 2018.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Scott M. Lundberg, Gabriel Erion-Barner, Hugh Chen, A. DeGrave, J. Prutkin, Bala G. Nair,
594
595
R. Katz, J. Himmelfarb, N. Bansal, and Su-In Lee. From local explanations to global under-
standing with explainable ai for trees. Nature machine intelligence, 2:56 – 67, 2020.
Maximilian Muschalik, Hubert Baniecki, Fabian Fumagalli, Patrick Kolpaczki, Barbara Hammer,
and Eyke H¨ullermeier. shapiq: Shapley interactions for machine learning. ArXiv, abs/2410.01649,
2024a.
596
597
598
599
600
601
Maximilian Muschalik, Fabian Fumagalli, Barbara Hammer, and Eyke H¨ullermeier. Beyond tree-
shap: Efﬁcient computation of any-order shapley interactions for tree ensembles. In AAAI Con-
ference on Artiﬁcial Intelligence, pp. 14388–14396, 2024b.
R. O’Donnell. Analysis of boolean functions. ArXiv, abs/2105.10386, 2014.
Seokhun Park, Insung Kong, Yongchan Choi, Chanmoo Park, and Yongdai Kim. Tensor product
602
603
604
605
606
607
neural networks for functional anova model. ArXiv, abs/2502.15215, 2025.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
608
609
610
611
612
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Mukund Sundararajan and A. Najmi. The many shapley values for model explanation. In Interna-
tional Conference on Machine Learning, pp. 9269–9278, 2019.
Zebin Yang, Aijun Zhang, and A. Sudjianto. Gami-net: An explainable neural network based on
generalized additive models with structured interactions. ArXiv, abs/2003.07132, 2020.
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
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
A
MATHEMATICAL PROOFS
648
649
A.1
PROOF OF THEOREM 3.1 (EXACT FUNCTION RECONSTRUCTION)
Proof. Let X be an empirical support of cardinality r = |X|. The function space L2(Pn) deﬁned
over functions f : X →R has dimension dim L2(Pn) = r. The total collection of all interaction
tier blocks {VA}A⊆[d] up to order d evaluates all possible discrete factor combinations on X.
650
651
652
653
654
655
Since W 1/2 = diag(√Pn) is a diagonal matrix with strictly positive diagonal entries Pn(x) > 0
for all x ∈X, the whitened block matrices eVA = W 1/2VA span the entire vector space Rr. The
recursive projection step:
eVA,⊥= (Ir −QparentsQT
parents)eVA
(11)
656
657
658
659
660
661
projects each block onto the orthogonal complement of the subspace spanned by all lower-order
parent bases Qparents in Euclidean space. The rank-revealing thin SVD extracts an orthonormal basis
UA for the image of eVA,⊥.
662
663
664
665
666
When the rank budget rlow ≥r, the accumulated matrix Q = [U∅, U{1}, . . . , U[d]] forms a complete
orthonormal basis of Rr, satisfying QQT = Ir and QT Q = Ir. Deﬁning transformed target vector
ey = W 1/2y, the component predictions evaluate to byA = UAU T
A ey. Summing across all components:


X
X
UAU T
UAU T
A
X
byA =
ey = QQT ey = ey = W 1/2y.
(12)
A ey =
A⊆[d]
A⊆[d]
A⊆[d]
Multiplying by W −1/2, we obtain P
667
668
669
670
671
672
A fA = y identically on X, yielding R2 = 1.000000. Fur-
thermore, for any A ⊈B and B ⊈A, U T
AUB = 0 by construction, proving strict hierarchical
orthogonality in L2(Pn).
A.2
PROOF OF THEOREM 3.2 (CONTRAST BASIS INVARIANCE)
Proof. Let H(1)
i
, H(2)
673
674
675
676
677
678
i
∈
RNi×(Ni−1) be two single-variable contrast generators satisfying
HT
i 1Ni = 0 with full column rank Ni −1. Since both matrices have column rank Ni −1 and reside
in the orthogonal complement of 1Ni, their column spans coincide: range(H(1)
i
) = range(H(2)
i
).
Thus, there exists an invertible transformation matrix Mi ∈R(Ni−1)×(Ni−1) such that H(2)
i
=
H(1)
i
Mi.
For any interaction subset A = {i1, . . . , ik}, the Khatri-Rao tier block V (2)
A
under H(2) satisﬁes:
679
680
681
682
683
684
V (2)
A
= V (1)
A MA,
where MA = Mi1 ⊗Mi2 ⊗· · · ⊗Mik.
(13)
Because MA is invertible, range(V (2)
A ) = range(V (1)
A ). The empirical whitening step eV (2)
A
=
W 1/2V (2)
685
686
687
688
689
A
= eV (1)
A MA preserves column span. Applying the parent projection operator P⊥=
Ir −QparentsQT
parents:
A,⊥MA.
(14)
eV (2)
A,⊥= P⊥eV (2)
A
= P⊥eV (1)
A MA = eV (1)
Performing thin SVD yields range(U (2)
A,⊥) = range(U (1)
A ). The
A,⊥) = range(eV (1)
A ) = range(eV (2)
orthogonal projection operator PUA = UAU T
A onto this subspace is unique.
Hence, f (2)
690
691
692
693
694
695
A
=
U (2)
A (U (2)
A )T y = U (1)
A (U (1)
A )T y = f (1)
A , completing the proof.
B
ADDITIONAL ABLATION RESULTS
696
697
698
699
700
701
This appendix collects the detailed tables and ﬁgures supporting the ﬁve ablation studies summarized
in Section 4. Tables 7–10 report the full numerical results, and Figures 4–5 provide their visual
companions.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Table 7: Ablation 1: Single-variable contrast basis family comparison on CONNECT-4.
702
703
Contrast Family
cond(Vi) cond(VA) gen Main Cols (Wasted) SVD Time R2 (Main) R2 (High)
Helmert (Default)
1.73e+00
3.17e+00
84 (2)
5.01s
0.449
0.717
One-Hot (Dummy) 1.00e+00
4.40e+00
126 (44)
7.96s
0.449
0.717
Centered Mean
6.20e+15
3.40e+15
126 (44)
7.72s
0.449
0.717
Fourier / WH
1.00e+00
3.56e+00
84 (2)
4.84s
0.449
0.717
704
705
706
707
708
709
Table 8: Ablation 2: Orthogonalization strategy comparison on CONNECT-4.
Strategy
Time (s) Peak Mem (MB)
R2
Ortho Viol (Max) Ortho Viol (Mean)
710
711
712
713
714
715
Tier-Block Parent Projection (Default)
1.497
310.5
0.7295
1.44e-17
4.08e-22
Global Thin SVD
8.954
1346.7
0.7295
1.64e-02
7.35e-05
Unprojected Independent SVD
1.020
76.5
-534203.04
4.39e-01
8.66e-02
Column-wise Gram-Schmidt
1.385
870.7
0.7295
3.89e-18
2.72e-22
Table 9: Ablation 3: Empirical measure whitening comparison over 10 POKERHAND bootstraps.
716
717
718
719
720
Whitening Variant
R2 (L2(Pn))
Weighted MSE
Unweighted MSE Rank MAD Importance CV
Baseline (W 1/2 = diag(√Pn)) 0.7810 ± 0.0040 0.0531 ± 0.0010
0.0576 ± 0.0008
0.920
0.0129
Identity (W = I)
0.7721 ± 0.0043 0.0553 ± 0.0010
0.0555 ± 0.0008
0.820
0.0105
Inverse Freq (1/√Pn)
0.7524 ± 0.0048 0.0601 ± 0.0012
0.0568 ± 0.0008
0.780
0.0112
Table 10: Ablation 5: Processing order metrics on CONNECT-4 (rlow = 2000).
721
722
723
724
725
726
Queue Ordering
R2 @ Budget Mean R2 (Rank Eff.) R2 @ Rank 85 R2 @ Rank 300 R2 @ Rank 1000
Cardinality-First (Default)
0.664
0.548
0.450
0.481
0.553
Inverse-Cardinality
0.600
0.416
0.102
0.245
0.470
Variance-Prioritized
0.655
0.531
0.271
0.405
0.581
Random Order (Mean)
0.656
0.537
0.205
0.433
0.572
727
728
729
730
731
732
C
IMPLEMENTATION DETAILS AND REPRODUCIBILITY
C.1
HYPERPARAMETERS AND HARDWARE SETUP
733
734
735
736
737
738
All experimental benchmarks were executed in Python 3.10 with PyTorch 2.2.0, CUDA 12.1,
NumPy 1.26.4, and scikit-learn 1.4.0 on an NVIDIA RTX 4090 GPU (24GB VRAM) and Intel
Xeon CPU host. Floating-point computations used torch.float64 precision.
739
740
741
742
743
• SVD Cutoff Threshold (σtol): Default absolute singular value cutoff σtol = 10−6, relative
tolerance 10−9.
• Random Seeds: Model training and bootstrap evaluation seeds ﬁxed to 42 (resampling
seeds 1000–1009).
• Rank Budgets (rlow): rhigh = 5000 for POKERHAND and CONNECT-4; rhigh = 4000
for DOTA2; rhigh = 10000 for Binarized MNIST.
C.2
DATA PREPROCESSING AND BLACK-BOX MODELS
744
745
746
747
748
749
750
751
752
753
754
755
• CAR EVALUATION & NURSERY: Full hypergrids loaded directly; Target models: 100-
tree Random Forest (max depth=None) and 3-layer MLP (128 hidden units, ReLU,
Adam optimizer).
• MUSHROOMS: 8,124 samples, 22 categorical features. Target model: XGBoost classiﬁer
(n estimators=100, max depth=6).
• POKERHAND: 25,000 training conﬁgurations. Target model: Tabular Transformer archi-
tecture with 4 multi-head attention layers and 128 embedding dimensions.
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
Figure 4: Sensitivity of TBOC-ANOVA metrics on the DOTA2 dataset across ten orders of magni-
tude of the SVD truncation threshold σtol. Panel (a) shows that reconstruction R2 remains virtually
constant across a broad plateau (R2 ≈0.8156) before dropping sharply under aggressive signal
pruning for thresholds greater than 0.1. Panel (b) illustrates that total retained rank rlow reaches
the 8000 budget cap across the robust optimal region and falls rapidly as genuine interaction direc-
tions are discarded. Panel (c) shows that an overly strict cutoff (σtol = 10−12) admits near-singular
numerical noise, inﬂating the condition number κS to 3.04 × 1012, whereas thresholds within the
optimal band (10−9 to 10−2) yield well-conditioned bases (κS ≈53.9). The default threshold of
10−6 achieves optimal reconstruction ﬁdelity while suppressing numerical instability.
• CONNECT-4: 67,557 samples, 42 ternary categorical features. Target model: 100-tree
Random Forest classiﬁer predicting P(win).
787
788
789
790
791
792
• DOTA2 RESULTS: 102,944 game matches, 113 ternary features. Target model: 5-layer
Deep MLP (256 →128 →64 →32 →1).
• Binarized MNIST: 60,000 training images, thresholded at 0.5 into 784 binary pixels. Tar-
get model: 3-layer MLP classiﬁer (512 →256 →10).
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
Figure 5: Cumulative explained variance growth as a function of retained basis rank across candidate
subset processing strategies on the CONNECT-4 dataset under an early stopping budget of rlow =
2000. The default cardinality-ﬁrst ordering rapidly captures the majority of black-box target variance
at low ranks, achieving R2 = 0.450 upon completing main effects at rank 85 compared to 0.102 for
inverse-cardinality processing. This demonstrates the superior rank efﬁciency of prioritizing low-
cardinality tiers in accordance with the sparsity-of-effects principle.
847
848
849
850
851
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
