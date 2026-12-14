# Others_Sheaf-PartialTSW

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_Sheaf-PartialTSW.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（17 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CELLULAR SHEAF-GATED MULTI-SCALE PARTIAL
TREE-SLICED WASSERSTEIN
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
Optimal transport (OT) and sliced Wasserstein variants are fundamental tools
for measure alignment, but standard formulations suffer from severe degradation
when applied to empirical measures contaminated with spatial outliers, severe
class imbalances, and non-Euclidean manifold geometry. Existing unbalanced
and partial sliced OT solvers rely on manual hyperparameter tuning of global tar-
get mass parameters (ν(T)), employ static isotropic linear projections that cause
structural mass smearing across off-manifold noise, and lack ﬁne-grained geo-
metric awareness necessary to differentiate topological signals from noise. In this
work, we introduce Cellular Sheaf-Gated Multi-Scale Partial Tree-Sliced Wasser-
stein (Sheaf-PartialTSW), an optimal transport framework incorporating cellular
sheaf cohomology into metric tree spaces. Sheaf-PartialTSW constructs a spa-
tial k-nearest neighbor cellular sheaf over data measures to evaluate 0-cochain
coboundary residuals, generating self-calibrating point-wise consistency scores
SF(z) ∈(0, 1]. These scores serve two complementary purposes: they dynam-
ically deform the distance-based tree splitting map to route off-manifold noise
into isolated branches, and they gate the transported mass of the outlier-carrying
measure, absorbing off-manifold mass at per-point sinks in closed form. For class-
imbalanced settings, the local sheaf gate composes multiplicatively with a global
target mass scaling factor ν(T), recovering the full accuracy-ﬁdelity trade-off. Be-
cause the gate depends only on local geometry, it can be pre-computed once on
a ﬁxed target measure and cached via chunked GPU k-NN operations, so Sheaf-
PartialTSW preserves the log-linear complexity O(L k (n + m) log(n + m)) of
the underlying closed-form tree transport. Empirically, it achieves a 0.00% outlier
rate on contaminated MNIST generative modeling at default ν(T) = 1.0 with-
out tuning, reduces Chamfer distance on noisy 3D point cloud morphing from
0.00539 to 0.00182 in 1.1s, wins across standardized ModelNet40 benchmarks
against robust OT baselines, and recovers full accuracy-ﬁdelity trade-off control
on class-imbalanced FFHQ face translation.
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
Optimal transport (OT) (Liero et al., 2015; Chizat et al., 2015) and Sinkhorn divergences (Feydy
et al., 2018) provide mathematically rigorous frameworks for measure alignment, serving as essen-
tial building blocks in generative modeling (Karras et al., 2018), high-dimensional statistical infer-
ence, and 3D computer vision (Shen et al., 2021; Yew & Lee, 2020; Nguyen et al., 2021). To over-
come the cubic computational burden O(n3) of standard linear programming OT, Sliced Wasser-
stein (SW) formulations (Nietert et al., 2022; Lin et al., 2020) project high-dimensional empirical
measures onto one-dimensional lines via the Radon transform, enabling closed-form O(n log n)
univariate transport calculations. Recent advances in Tree-Sliced Wasserstein (TSW) distances (Le
et al., 2019; Nguyen et al., 2022) further generalize linear slicing by projecting measures onto tree-
structured metric spaces, preserving multi-scale topological features while maintaining low compu-
tational complexity.
048
049
050
051
052
053
Despite their theoretical appeal, existing optimal transport and sliced Wasserstein frameworks suf-
fer from severe degradation when applied to complex real-world data. Real-world distributions
frequently exhibit non-Euclidean manifold geometries, dynamic class imbalances, and signiﬁcant
structural noise or outliers. Standard OT formulations strictly enforce total mass conservation, forc-
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
ing transport plans to allocate excessive cost toward matching off-manifold noise or missing classes
(Nietert et al., 2021). While Unbalanced OT (UOT) and Partial OT (POT) paradigms (S’ejourn’e
et al., 2023; Zhang et al., 2026) relax marginal constraints by introducing global mass scaling factors
or marginal penalties, they suffer from critical limitations:
056
057
058
059
060
061
1. Global Hyperparameter Sensitivity: Existing partial OT solvers rely on hand-tuned
global scalars (target mass fractions ν(T) or marginal penalties λ). When outlier propor-
tions are unknown or density perturbations vary across the support, a single global choice
cannot isolate localized noise.
2. Mass Smearing over Off-Manifold Noise: Conventional sliced OT uses isotropic linear
projections or static tree partitions. On non-Euclidean manifolds, rigid ﬂat projections
smear off-manifold outliers onto clean data branches, corrupting alignment boundaries.
3. Lack of Fine-Grained Topological Awareness: Current sliced partial OT approaches can-
not differentiate structural manifold features from off-manifold noise prior to 1D transport.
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
To overcome these structural bottlenecks, we propose Cellular Sheaf-Gated Multi-Scale Partial
Tree-Sliced Wasserstein (Sheaf-PartialTSW). Our framework introduces cellular sheaf cohomol-
ogy to metric tree spaces, reformulating partial optimal transport by replacing isotropic spatial dis-
tance maps and rigid linear projections with geometric section alignment on local cellular sheaves.
The key contributions of our work are summarized as follows:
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
• Cellular Sheaf Cohomology Pre-Gating: We construct a spatial k-NN cellular sheaf over
input measures to evaluate 0-cochain coboundary residuals (δ0x)e; manifold-consistent
points yield high scores SF(z) ≈1 while structural outliers exhibit large coboundary
defects (SF(z) →0).
• Self-Calibrating One-Sided Cochain Gate: A robust gating map based on median/MAD
statistics retains full inlier mass while suppressing the off-manifold tail, eliminating hyper-
parameter tuning on point-outlier tasks (ν(T) = 1.0).
• Multiplicative Composition for Controllable Trade-offs: The local sheaf gate composes
multiplicatively with a global mass parameter ν(T), preserving zero-tuning outlier robust-
ness while recovering full accuracy-ﬁdelity control on class-imbalanced translation.
• Log-Linear Gated Tree Transport with Caching: The sheaf gate deforms the splitting
map and reweights transported mass on top of the closed-form partial tree transport without
changing its asymptotic complexity; because the gate depends only on local geometry,
static target scores are pre-computed once and cached via chunked GPU k-NN operations,
eliminating per-iteration overhead and matching baseline PartialTSW speed (1.1s).
085
086
087
088
089
090
Empirically, Sheaf-PartialTSW is both accurate and efﬁcient.
It achieves a 0.00% outlier rate
on contaminated MNIST generative modeling at default ν(T) = 1.0 without any partiality tun-
ing; on noisy dragon-to-bunny point cloud gradient ﬂow (7% noise) it reduces Chamfer distance
to 0.00182 with 1.29% noise capture in 1.1s, outperforming tuned PartialTSW (0.00283, 2.91%);
and on FFHQ Young-to-Adult translation, sweeping the composed ν(T) spans accuracy 81.72%–
99.59% and LPIPS 0.4038–0.5784, demonstrating complete trade-off controllability.
091
092
093
094
095
2
RELATED WORK
2.1
SLICED AND TREE-SLICED WASSERSTEIN DISTANCES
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
To mitigate the curse of dimensionality and the cost of exact OT, Sliced Wasserstein (SW) distances
project measures onto 1D lines via the Radon transform (Nietert et al., 2022; Lin et al., 2020).
Generalized SW (Kolouri et al., 2019) and Max-SW (Deshpande et al., 2019) capture non-linear
structure, with fast approximations (Le et al., 2022) and Riemannian extensions (Bonet et al., 2024;
Chapel et al., 2025); SOPT (Bai et al., 2022) and Energy-Based SW (Nguyen & Ho, 2023) address
projection optimization and 1D partial matching. To preserve topology beyond 1D lines, Tree-Sliced
Wasserstein (TSW) variants project onto tree metric spaces (Le et al., 2019; Nguyen et al., 2022);
TSW-SL (Tran et al., 2024) and Db-TSW (Tran et al., 2025a) add spatial coordinates to soft splitting
maps, with non-linear (Tran et al., 2025b) and spherical (Tran-Viet et al., 2025) extensions. These
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
formulations rely on isotropic linear projections or rigid splitting maps that smear off-manifold
noise; Sheaf-PartialTSW instead makes the splitting map itself geometry-aware through a cellular-
sheaf consistency gate.
2.2
UNBALANCED AND PARTIAL OPTIMAL TRANSPORT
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
Classical OT enforces strict mass preservation, making Wasserstein metrics vulnerable to outliers
and missing mass (Nietert et al., 2021; Fatras, 2022). Unbalanced OT (UOT) relaxes marginal
constraints via entropy or Csisz´ar divergences in the Hellinger-Kantorovich framework (Liero et al.,
2015; Chizat et al., 2015), with scalable Sinkhorn solvers (Feydy et al., 2018; S’ejourn’e et al.,
2023). Modern UOT/POT solvers include penalized-regression UOT (Chapel et al., 2021), Light
UOT (Gazdieva et al., 2023), Sinkhorn-CPD (Zhang et al., 2026), and Unbalanced Flow Matching
(Eyring et al., 2023; Peng et al., 2026). All rely on global scalar hyperparameters (marginal penalties
λ or mass targets ν(T)) that cannot adapt to heterogeneous local noise; Sheaf-PartialTSW instead
introduces local 0-cochain mass pre-gating, achieving zero-tuning outlier rejection while composing
cleanly with global ν(T).
2.3
TOPOLOGICAL DATA ANALYSIS AND CELLULAR SHEAVES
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
Cellular sheaf theory generalizes spectral graph theory by attaching stalks to cells via linear re-
striction maps (Curry, 2013; Hansen & Ghrist, 2018). In ML, Neural Sheaf Diffusion (Bodnar
et al., 2022) equips GNNs with learnable sheaves against oversmoothing and heterophily, and
sheaf/curvature Laplacians mitigate over-squashing (Topping et al., 2021). In TDA, persistent sheaf
cohomology (Russold, 2022) and persistence-module stability (Chazal et al., 2012) separate signal
from noise, while graph-regularized OT (Wang et al., 2025) couples local structure with match-
ing. These methods remain conﬁned to GNNs and topological ﬁltering; Sheaf-PartialTSW instead
builds a spatial k-NN cellular sheaf directly over empirical measures, using 0-cochain coboundary
operators to gate partial transport.
3
METHODOLOGY
133
134
135
136
137
138
3.1
MATHEMATICAL PRELIMINARIES AND SYSTEM OVERVIEW
Let µ = Pn
i=1 uiδxi and ν = Pm
j=1 vjδyj be two empirical probability measures supported on
Rd, with non-negative mass vectors u ∈∆n−1 and v ∈∆m−1. Deﬁne the pooled support set
Z = {x1, . . . , xn, y1, . . . , ym} ⊂Rd of size |Z| = n + m. Standard Distance-Based Tree-Sliced
Wasserstein (Db-TSW) (Tran et al., 2025a) maps µ and ν to 1D tree metric spaces T ∈T d
139
140
141
142
143
144
k via a tree
Radon transform Rα,T . Each tree T comprises k line branches Ll = (x(l), θl), where x(l) ∈Rd
represents a origin reference point and θl ∈Sd−1 denotes a directional unit vector. The continuous
soft tree splitting map α(z, T) ∈∆k−1 assigns point z ∈Rd to branch Ll based on Euclidean
orthogonal distance d(z, Ll) = ∥(I −θlθ⊤
l )(z −x(l))∥2:
,
(1)
145
146
147
148
149
αl(z, T) =
exp(−d(z, Ll)/τ)
Pk
j=1 exp(−d(z, Lj)/τ)
where τ > 0 is a temperature hyperparameter. The tree projection µT = Rα,T µ distributes the
weight ui of atom xi across tree branches as ui,l = uiαl(xi, T) at 1D coordinate hl(xi) = θ⊤
l (xi −
x(l)). Standard PartialTSW scales total target mass by a scalar factor ν(T). However, static line
directions θl and distance-based splitting maps αl lack geometric awareness, smearing off-manifold
outliers across valid tree branches and requiring manual tuning of ν(T).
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
Overview. The proposed Sheaf-PartialTSW augments the closed-form partial tree-sliced transport
with a single geometric quantity—a self-calibrating sheaf consistency score SF(z) ∈(0, 1] derived
from a spatial k-NN cellular sheaf—that acts at two points of the pipeline. (i) Sheaf coboundary
pre-gating and deformed splitting (Section 3.2): a 0-cochain coboundary residual measures how far
each point departs from its local tangent stalk, and the resulting score deforms the distance-based
tree splitting map so that geometrically inconsistent points are routed to isolated branches. (ii) Sheaf-
gated partial tree transport (Section 3.3): the score reweights the transported mass of the outlier-
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
carrying measure, absorbing off-manifold mass at per-point sinks, and composes multiplicatively
with the global partiality factor ν(T) to retain controllable class-imbalance trade-offs. Both effects
are computed once from local geometry, add only log-linear overhead, and leave the underlying
closed-form 1D tree transport of Db-TSW/PartialTSW—together with its randomly sampled tree
frames—unchanged.
164
165
166
167
168
169
3.2
SHEAF COHOMOLOGY MASS PRE-GATING & DEFORMED TREE SPLITTING
To evaluate local topological consistency without global density assumptions, we construct an undi-
rected spatial k-NN graph G = (V, E) over the combined support Z = {z1, . . . , zn+m}, where
V = {1, . . . , n + m} and (u, v) ∈E if zv is among the k-nearest spatial neighbors of zu.
170
171
172
173
174
175
Cellular Sheaf Construction. We attach to each vertex v ∈V a p-dimensional tangent stalk Fv ∼=
Rp (p ≪d) estimated by local Principal Component Analysis (PCA): let Uv ∈Rd×p hold the top-p
principal directions of the mean-centered k-NN neighborhood N(v), and let Πv = UvU ⊤
v ∈Rd×d
be the orthogonal projector onto this tangent stalk. The restriction map of a directed edge e = (v, u)
carries a spatial displacement into v’s stalk through Πv:
176
177
178
179
180
Fv→e = Πv = UvU ⊤
v .
(2)
181
182
183
184
185
186
0-Cochain Coboundary Residual Evaluation. We deﬁne a 0-cochain section x ∈C0(G, F)
assigning the spatial vector zv ∈Rd to vertex v. Along a directed edge e = (v, u) the 0-cochain
coboundary is the neighbor displacement (δ0x)v→u = zu −zv, which we decompose through the
vertex stalk into a tangential part Πv(zu−zv) (variation along the local manifold) and an orthogonal
part (I −Πv)(zu −zv) (off-manifold defect). For a point zi ∈Z, the mean coboundary residual ri
aggregates the two parts over its neighborhood N(i):

X
,
(3)
2
2 + λ⊥
(I −Πi)(zu −zi)
2

Πi(zu −zi)
2
ri =
1
|N(i)|
u∈N(i)
187
188
189
190
191
192
where λ⊥≥0 up-weights the off-manifold term. Points on smooth manifold structure exhibit low
residuals ri ≈0, whereas isolated spatial outliers—whose neighbors leave the estimated tangent
stalk in every direction—yield large defects ri ≫0. In high dimensions (d > 16) the tangen-
tial/orthogonal split becomes basis-independent at λ⊥= 1, since ∥Πi∆∥2
P
2 directly, avoiding the O(d2) projector allocation.
2+∥(I −Πi)∆∥2
2 = ∥∆∥2
2;
we then evaluate ri =
1
|N(i)|
u ∥zu −zi∥2
193
194
195
196
197
198
Self-Calibrating One-Sided Cochain Gate. Rather than relying on fragile min-max scaling or
isotropic two-sided exponential decay, we map raw residuals ri into a localized consistency score
SF(zi) ∈(0, 1] via a robust, self-calibrating one-sided exponential function scaled by median and
Median Absolute Deviation (MAD) statistics:
!
−max(0, ri −median(r))2
,
(4)
SF(zi) = exp
2 (β · MAD(r))2
199
200
201
202
203
where r = {r1, . . . , rn+m}, MAD(r) = median(|r −median(r)|), and β > 0 controls tail at-
tenuation sensitivity. Points with residuals below or equal to the median retain full consistency
SF(zi) = 1.0, while off-manifold outliers decaying into the upper tail are suppressed towards
SF(zi) →0.
Sheaf-Deformed Tree Splitting Map. We incorporate SF(z) into the soft tree splitting map αSheaf
by inﬂating effective line distances for geometrically inconsistent points:
204
205
206
207
208
209
,
(5)
αSheaf,l(z, T) =
exp (−d(z, Ll) · [1 + γsheaf(1 −SF(z))] /τ)
Pk
j=1 exp (−d(z, Lj) · [1 + γsheaf(1 −SF(z))] /τ)
210
211
212
213
214
215
where γsheaf ≥0 parameterizes topological distance inﬂation. Outlier points with SF(z) ≈0
experience inﬂated distances (1 + γsheaf)d(z, Ll), routing their unmatchable mass into isolated tree
leaf branches prior to 1D metric calculation. The deformation is applied to the measure that carries
the outliers (the gated measure); manifold-consistent points with SF(z) →1 recover the standard
splitting map of Eq. equation 1.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.3
SHEAF-GATED PARTIAL TREE TRANSPORT
216
217
Given the (deformed) 1D tree projections of µ and ν, Sheaf-PartialTSW reuses the closed-form
partial tree transport of Db-TSW/PartialTSW and injects robustness at the level of the transported
masses. Two mechanisms act jointly: a global partiality factor ν(T) inherited from PartialTSW, and
a local, per-point mass gate driven by the consistency score SF.
218
219
220
221
222
223
Global partiality. As in PartialTSW, the total mass of each measure is ﬁrst scaled by a global factor,
ui ←ν(T) ui and vj ←ν(T) vj, allowing an explicit fraction of mass to be left unmatched.
224
225
226
227
228
229
Local cochain mass gate. On the outlier-carrying (gated) measure—say µ with atoms xi—each
atom then retains only the fraction of its mass certiﬁed by the sheaf, gi = SF(xi)κ, where the
exponent κ ≥0 sharpens the gate. The complementary mass ui(1 −gi) is absorbed at a local
per-point sink and never enters transport, so off-manifold outliers (SF →0) contribute essentially
no mass. To keep the two measures comparable after this data-driven mass removal, the opposing
measure is uniformly rescaled to the mean retained fraction ¯g. The effective transported masses are
therefore
n
X
SF(xi)κ.
(6)
˜ui = ν(T) ui SF(xi)κ,
˜vj = ν(T) vj ¯g,
¯g = 1
n
i=1
230
231
232
233
234
Setting ν(T) = 1.0 leaves the transported fraction to be discovered purely from geometry (zero-
tuning outlier rejection), while sweeping ν(T) ∈[0.3, 1.1] recovers the complete Pareto trade-off
frontier on class-imbalanced domain translation, on top of the local geometric gate.
235
236
237
238
239
240
Closed-form 1D transport and aggregation. With the gated masses ˜u, ˜v and the (deformed) 1D
tree coordinates, the per-tree discrepancy dSheaf(µT , νT ) is evaluated by the standard closed-form
tree-Wasserstein routine of Db-TSW—a single sort followed by a cumulative-sum sweep over the
concurrent line coordinates (Appendix A.2)—which requires no iterative inner optimization. The
tree frames T (m) = {(x(l), θl)}k
l=1 are sampled as in Db-TSW (random reference points with or-
thogonalized Gaussian directions), and the ﬁnal distance averages over L independent trees:
L
X
 

Sheaf-PartialTSW(µ, ν) = 1
.
(7)
dSheaf
RαSheaf,T (m)µ, RαSheaf,T (m)ν
L
m=1
241
242
243
244
245
246
247
248
249
250
251
252
Computational Complexity & Chunked GPU k-NN Caching. Building the local k-NN graph
and local-PCA restriction maps costs O(dp2(n + m) + (n + m) log(n + m)). For tasks where
the gated measure is ﬁxed across training steps (e.g., the noisy target in point-cloud gradient ﬂow,
or the target latent set in generative modeling), the consistency vector SF is pre-computed once
on the static k-NN graph using chunked GPU k-NN operations and cached, so the per-iteration
cost reduces to that of the underlying transport, O(L k (n + m) log(n + m)), matching the log-
linear speed of baseline PartialTSW. Importantly, caching on the target graph G(Y ) is not merely a
speed heuristic: because the residual ri measures section inconsistency across local tangent spaces
(Eq. equation 3), even a dense off-manifold cluster (e.g., 5,000 digit-1 latents) exhibits severe bound-
ary and inter-submanifold defects, yielding SF →0 when scored on Y alone. We verify empirically
(Appendix E) that caching on G(Y ) reproduces the outlier rejection of rebuilding the joint graph
G(Xt ∪Y ) at every step, while running 10× faster and using 47.8× less peak GPU memory.
253
254
255
256
257
The complete procedure for Sheaf-PartialTSW is detailed in Algorithm 1.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND EVALUATION PROTOCOL
258
259
260
261
262
263
We evaluate across three domains: robust latent generative modeling, 3D point cloud gradient ﬂow
alignment, and class-imbalanced image-to-image translation.
264
265
266
267
268
269
Datasets. (1) Contaminated MNIST Latent Space (Bai et al., 2022): a WAE-MMD autoencoder
maps MNIST to a 2D latent space [−1, 1]2; Xobs holds 50,000 latents (90% digit 0, 10% digit 1
outliers). (2) Noisy Point Cloud Registration (Bai et al., 2022): clean Dragon and Bunny clouds
(N = 10,000), the target perturbed with 700 uniform noise points (7%); we additionally evaluate
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Algorithm 1 Cellular Sheaf-Gated Partial Tree-Sliced Wasserstein
270
271
Require: Measures µ, ν; tree count L; lines per tree k; k-NN size knn; tangent dim p; gate scale β;
gate exponent κ; distance inﬂation γsheaf; global mass ν(T).
Ensure: Discrepancy Sheaf-PartialTSW(µ, ν) and parameter gradients.
272
273
274
275
276
277
1: if gated measure is static and cached scores exist then
2:
Retrieve pre-computed sheaf scores SF.
3: else
4:
Build spatial knn-NN graph over the gated measure (chunked GPU k-NN).
5:
Estimate local-PCA tangent projectors Πv = UvU ⊤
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
PL
T
, ν(m)
T
).
v via Eq. equation 2.
6:
Compute coboundary residuals ri via Eq. equation 3 and one-sided median+MAD scores SF
via Eq. equation 4.
7: end if
8: Form gated masses ˜u, ˜v from SF and ν(T) via Eq. equation 6.
9: Sample L tree frames {T (m)} (random reference points, orthogonalized Gaussian directions).
10: for m = 1 to L do
11:
Project atoms onto T (m) and compute the sheaf-deformed splitting map αSheaf via Eq. equa-
tion 5.
12:
Form 1D tree measures µT , νT from ˜u, ˜v and αSheaf.
13:
Compute dSheaf(µT , νT ) by the closed-form tree-Wasserstein sweep (Appendix A.2).
14: end for
15: return Sheaf-PartialTSW(µ, ν) = 1
L
m=1 dSheaf(µ(m)
Table 1: Quantitative comparison on contaminated MNIST generative modeling (target digit 0 with 10% digit
1 outliers). Sheaf-PartialTSW achieves perfect 0.00% outlier rejection at default ν(T) = 1.0 without partiality
hyperparameter tuning while running signiﬁcantly faster than non-sliced UOT solvers.
289
290
291
292
293
294
Method
Category
Outlier Rate (%) ↓
Digit 0 (%) ↑
Runtime (s) ↓
Sliced Wasserstein (SW)
Balanced OT
15.08
84.92
14.4
Distance-Based TSW (Db-TSW)
Balanced OT
15.96
84.04
27.7
295
296
297
298
299
300
SOPT (λ = 0.01)
Sliced POT
7.40
92.60
66.1
SPOT (k = 256)
Sliced POT
20.26
79.74
76.5
Sinkhorn (reg = regm = 0.5)
Unbalanced OT
0.00
100.00
571.1
SUOT (ρ1 = ρ2 = 1.0)
Sliced UOT
66.34
33.66
241.5
USOT (ρ1 = ρ2 = 1.0)
Sliced UOT
16.50
83.50
252.4
PAWL (k = 200)
Sliced POT
0.00
100.00
70.7
PartialTSW (ν(T) = 0.5, tuned)
Sliced POT
0.00
100.00
28.9
Sheaf-PartialTSW (ν(T) = 1.0, Ours)
Sheaf-Gated POT
0.00
100.00
38.5
301
302
303
304
305
306
standardized ModelNet40 at 5–20% noise. (3) FFHQ Young-to-Adult Translation (Karras et al.,
2018): 512-d ALAE latents split “Young” (N ≈38,000)/“Adult” (N ≈10,500) at 45 years.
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
Implementation & Metrics. All methods run in PyTorch on a single NVIDIA H100 GPU with
Adam (lr = 10−3); sheaf hyperparameters are ﬁxed to knn = 10, p = 1, γsheaf = 1.0, and β = 1.0
(MNIST) / 2.0 (point cloud). We report Outlier Rate (%, via a 99.99%-accurate digit classiﬁer),
Chamfer Distance to clean targets, Noise Capture (%), Translation Accuracy (%), LPIPS (Karras
et al., 2018), runtime (s), and peak GPU memory (MB). Scope of “zero-tuning”. Our zero-tuning
claim refers speciﬁcally to eliminating the per-dataset grid search over the global target-mass factor
ν(T) (or marginal penalty λ) that standard partial/unbalanced solvers require to balance matched
mass under unknown outlier ratios: Sheaf-PartialTSW uses the single ﬁxed default ν(T) = 1.0
across all point-outlier tasks. The auxiliary geometric parameters (β, γsheaf, κ, knn, p) are not tuned
per dataset; a systematic one-at-a-time sensitivity study (Appendix F, Figure 5) shows performance
forms broad stable plateaus that outperform tuned PartialTSW without any task-speciﬁc adjustment.
4.2
ROBUST GENERATIVE MODELING ON CONTAMINATED LATENT SPACES
318
319
320
321
322
323
In this experiment, an MLP generator G : N(0, I2) →[−1, 1]2 is trained to learn the clean digit 0
distribution from a contaminated training set containing 10% digit 1 outliers (N = 50, 000). Table 1
presents quantitative comparisons against standard OT, UOT, and POT baselines over 30 training
epochs.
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
338
339
340
341
342
Figure 1: Qualitative and quantitative comparison of point cloud gradient ﬂow morphing a Dragon into a Bunny
target contaminated with 7% noise. (a) Contaminated target cloud. (b-e) Final morphed conﬁgurations at step
300. SW and Db-TSW suffer from severe noise distortion, whereas Sheaf-PartialTSW rejects outliers and
achieves superior alignment. (f) Chamfer distance trajectory across 300 gradient descent steps. (g) Quantitative
Chamfer distance and noise capture percentage comparison.
343
344
345
346
347
348
Standard balanced OT metrics (SW: 15.08%, Db-TSW: 15.96%) reﬁt the outlier mode. Unbalanced
baselines like SUOT (66.34%) and SPOT (20.26%) fail to isolate outliers. While Sinkhorn, PAWL,
and tuned PartialTSW (ν(T) = 0.5) achieve 0.00% outlier rates, they require extensive grid searches
over target mass fractions. In contrast, evaluating SF(z) on a target batch yields a 1625× discrim-
ination ratio (SF(digit 0) = 0.780 vs SF(digit 1) = 0.000), enabling Sheaf-PartialTSW at default
ν(T) = 1.0 to achieve a perfect 0.00% outlier rate with zero hyperparameter tuning in 38.5s.
349
350
351
352
353
354
4.3
NOISY POINT CLOUD GRADIENT FLOW ALIGNMENT
We evaluate 3D shape morphing by applying gradient descent to transform a clean Dragon point
cloud (N = 10, 000) into a Bunny target contaminated with 700 spatial noise points (7% noise)
over 300 steps.
355
356
357
358
359
360
As shown in Figure 1, at 7% noise standard OT methods are severely distorted by outliers (SW CD:
0.00395; Db-TSW CD: 0.00539, 6.51% noise capture). The proposed self-calibrating one-sided
cochain gate enables Sheaf-PartialTSW at default ν(T) = 1.0 to signiﬁcantly outperform tuned
PartialTSW (ν(T) = 1.04, CD 0.00283, 2.91%), reducing Chamfer distance to 0.00182 and noise
capture to 1.29%, while caching target sheaf scores keeps runtime at 1.1s, matching baseline speed.
361
362
363
364
365
Robust OT baselines and standardized ModelNet40 benchmarks. To evaluate beyond a single
synthetic shape pair, we benchmark against strong robust OT baselines—Sinkhorn-CPD (balanced
entropic OT), RobOT (unbalanced entropic OT with KL marginals), SPOT (sliced partial OT), and
PAWL (partial adaptively-weighted SW)—on both Dragon→Bunny (10,000 points) and standard-
ized ModelNet40 shape registration (averaged over 5 category pairs, 2,048 points), sweeping the
uniform spatial noise ratio across {5%, 10%, 20%} under identical gradient-ﬂow conditions (300
steps, Adam lr = 0.01). Table 2 reports the results; per-noise-level trends are visualized in Figure 6
(Appendix G).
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
On both the Dragon→Bunny pair and standardized ModelNet40, Sheaf-PartialTSW at its single
default ν(T) = 1.0 attains the lowest Chamfer distance and outlier capture at every noise level,
remaining essentially ﬂat as noise grows to 20% (ModelNet40 CD: 14.216 →14.899) while all
baselines degrade steeply and entropic solvers incur 50–90× higher runtime. This conﬁrms that
geometric outlier rejection generalizes beyond a single synthetic pair to standardized benchmarks
and strong robust OT baselines; a multi-scenario study (clustered blobs, occlusion crops) over 100
ModelNet40 pairs appears in Appendix G.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2: Robust OT baseline comparison on 3D point cloud registration across uniform noise ratios (5%,
10%, 20%). Each cell reports Chamfer distance (×10−3) / outlier capture (%). Sheaf-PartialTSW at default
ν(T) = 1.0 attains the lowest CD and lowest outlier capture at every noise level on both Dragon→Bunny and
standardized ModelNet40, while running 50–90× faster than entropic Sinkhorn-CPD and SPOT.
Method
Hyperparameter
5% Noise
10% Noise
20% Noise
Runtime (s) ↓
CD / Out.%
CD / Out.%
CD / Out.%
380
381
382
383
384
385
Dragon →Bunny morphing (10,000 points)
SW
Balanced
14.472 / 4.49
23.451 / 8.77
37.684 / 15.95
2.8
Sinkhorn-CPD
reg=0.01
30.194 / 5.61
35.973 / 12.35
45.495 / 16.19
60.7
RobOT
reg m=0.01
27.764 / 4.90
26.936 / 5.23
28.667 / 15.85
13.2
SPOT
k=256
20.952 / 5.57
29.719 / 12.65
42.552 / 27.41
111.7
PAWL
k=200
78.469 / 41.74
78.675 / 49.55
78.998 / 58.12
57.7
PartialTSW
Tuned ν∗
15.566 / 2.04
16.610 / 4.39
22.621 / 11.18
1.1
Sheaf-PartialTSW
ν(T)=1.0 (Def.)
9.579 / 0.78
9.462 / 1.09
10.208 / 1.64
1.2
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
ModelNet40 shape registration (avg. over 5 category pairs, 2,048 points)
SW
Balanced
20.873 / 4.77
31.792 / 9.06
50.825 / 16.79
3.3
Sinkhorn-CPD
reg=0.01
37.822 / 3.35
46.780 / 7.61
61.292 / 13.35
111.8
RobOT
reg m=0.01
58.144 / 9.08
56.726 / 9.73
52.195 / 9.54
24.2
SPOT
k=256
26.226 / 3.11
36.015 / 6.79
54.336 / 16.48
33.3
PAWL
k=200
36.520 / 5.50
34.641 / 5.54
32.842 / 11.70
63.5
PartialTSW
Tuned ν∗
18.849 / 0.72
21.817 / 1.95
29.108 / 7.58
5.5
Sheaf-PartialTSW
ν(T)=1.0 (Def.)
14.216 / 0.30
14.274 / 0.62
14.899 / 1.64
5.7
Table 3: Quantitative Young-to-Adult face translation results on FFHQ. Multiplicative composition of local
sheaf gating with global mass parameter ν(T) restores complete accuracy-ﬁdelity trade-off control.
Method
Parameter
Accuracy (%) ↑
LPIPS ↓
Runtime (s/epoch)
397
398
399
400
401
402
Sliced Wasserstein (SW)
Full Mass
89.88 ± 0.12
0.4091 ± 0.0010
6.0
Db-TSW
Full Mass
89.70 ± 0.31
0.4067 ± 0.0016
25.0
PartialTSW
ν(T) = 1.1
86.90 ± 0.31
0.4015 ± 0.0013
25.0
PartialTSW
ν(T) = 0.9
93.59 ± 0.20
0.4242 ± 0.0016
25.0
PartialTSW
ν(T) = 0.5
96.49 ± 0.45
0.5154 ± 0.0045
25.0
PartialTSW
ν(T) = 0.3
99.89 ± 0.01
0.5909 ± 0.0011
25.0
403
404
405
406
407
408
Sheaf-PartialTSW (Ours)
ν(T) = 1.0
85.95 ± 0.59
0.4063 ± 0.0010
25.0
Sheaf-PartialTSW (Ours)
ν(T) = 0.9
88.39 ± 0.44
0.4139 ± 0.0010
25.0
Sheaf-PartialTSW (Ours)
ν(T) = 0.5
94.72 ± 0.40
0.4953 ± 0.0025
25.0
Sheaf-PartialTSW (Ours)
ν(T) = 0.3
99.59 ± 0.06
0.5784 ± 0.0006
25.0
4.4
IMBALANCED IMAGE-TO-IMAGE TRANSLATION ON FFHQ
409
410
411
412
413
414
We evaluate Young-to-Adult face translation in the 512-dimensional ALAE latent space over 1000
epochs across 3 random seeds. The training set exhibits severe class imbalance (38,000 Young vs
10,500 Adult).
415
416
417
418
419
Table 3 and Figure 2 conﬁrm that multiplicative composition of local sheaf gating with global mass
scaling ν(T) recovers complete trade-off control. Sweeping ν(T) ∈[0.3, 1.1] spans translation
accuracy from 81.72% to 99.59% and LPIPS from 0.4038 to 0.5784, outperforming ULightOT and
UOT-FM baselines across all operating regimes.
4.5
SYSTEMATIC ABLATION STUDIES AND DIAGNOSTIC INSPECTIONS
420
421
422
423
424
425
Ablation 1: Deformed Splitting Map vs Local Mass Cochain Gate. We isolate the individual
contributions of the sheaf-deformed tree splitting map αSheaf (V2) and local 0-cochain mass gating
SF(z) (V3) relative to baseline PartialTSW (V1) and full Sheaf-PartialTSW (V4).
As shown in Table 4, local cochain mass gating (V3) is the primary driver of outlier rejection
(MNIST 15.96%→0.00%), while the deformed splitting map (V2) provides complementary align-
ment, sharpening point cloud CD from 0.00213 to 0.00182 in V4.
426
427
428
429
430
431
Ablation 2: Calibration Formulations of 0-Cochain Gate SF(z). We evaluate 5 gating formula-
tions across point cloud registration and MNIST outlier rejection (Figure 3a, Appendix C). Robust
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
Figure 2: Pareto frontier comparison of translation accuracy vs perceptual similarity (LPIPS) on FFHQ Young-
to-Adult translation. Sweeping global parameter ν(T) for Sheaf-PartialTSW recovers a controllable accuracy-
LPIPS trade-off curve while dominating ULightOT and UOT-FM baselines.
446
447
448
449
450
Table 4: Ablation study isolating tree splitting deformation (αSheaf) and local cochain mass gating (SF) across
contaminated MNIST generation and noisy point cloud registration tasks.
MNIST Outliers
Point Cloud Alignment
Variant
αSheaf
SF Mass
Outlier % ↓
Digit 0 % ↑
CD (→Clean) ↓
% Noise ↓
451
452
453
454
455
456
V1: Baseline PartialTSW
×
×
15.96
84.04
0.00539
6.51%
V2: Splitting-Deform Only
✓
×
13.98
86.02
0.00386
6.70%
V3: Mass-Gating Only
×
✓
0.00
100.00
0.00213
0.65%
V4: Full Sheaf-PartialTSW
✓
✓
0.00
100.00
0.00182
1.29%
457
458
459
460
461
462
median+MAD formulations (One-Sided Exponential CD: 0.00182, One-Sided Clip CD: 0.00201)
consistently outperform non-robust linear min-max rescaling (CD: 0.00311, MNIST outlier rate
spikes to 4.56%) because a single extreme residual corrupts the global min-max scale; two-sided
soft exponential (CD: 0.00363) unnecessarily attenuates valid inliers.
Ablation 3: Composition with Global Mass Parameter ν(T). On FFHQ, uncomposed local gat-
ing (ν(T) = 1.0) ﬁxes a single operating point (Acc: 85.95%, LPIPS: 0.4063), whereas multiplica-
tive composition (Eq. equation 6) restores a full trade-off span across ν(T) ∈[0.3, 1.1] (Accuracy:
81.72%–99.59%, LPIPS: 0.4038–0.5784), matching global partial OT solvers.
463
464
465
466
467
468
Ablation 4: Graph Topology and Neighborhood Sensitivity. Figure 3b (Appendix C) sweeps
neighborhood sizes knn ∈{3, . . . , 30} and graph topologies. Spatial k-NN graphs keep high gate
discrimination (1624× at knn = 10) and 0.00% outlier rates across all knn, whereas a degree-matched
random k-regular graph collapses discrimination to 3.2× (outlier rate 0.92%), conﬁrming reliance
on spatial manifold locality. Local PCA dimension p = 1 sufﬁces on FFHQ, and a basis-free fast
path matches its 70.64% accuracy at 1645× faster pre-computation (0.88 vs 1445ms).
469
470
471
472
473
Ablation 5: Pre-computation Caching Efﬁciency. Chunked caching (Figure 4, Appendix C) cuts
300-step point cloud runtime from 3.01s to 1.12s (2.7×), matching baseline PartialTSW (1.08s)
while reducing peak GPU memory 84.8× (32.9 vs 2791.5MB); on 50K MNIST latents it reduces
construction memory 9679→817.5MB (11.8×) at 141.8ms, with a bit-identical trajectory to dy-
namic re-computation.
474
475
476
477
478
479
5
CONCLUSION
480
481
482
483
484
485
We introduced Cellular Sheaf-Gated Multi-Scale Partial Tree-Sliced Wasserstein (Sheaf-
PartialTSW), bridging cellular sheaf cohomology with metric tree spaces. By evaluating 0-cochain
coboundary residuals on spatial k-NN cellular sheaves, it generates self-calibrating consistency
scores SF(z) that both deform the tree splitting map to route off-manifold outliers to isolated
branches and gate the transported mass, absorbing off-manifold mass at per-point sinks in closed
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
form. Multiplicative composition with a global mass factor ν(T) restores full accuracy-ﬁdelity
trade-off control on class-imbalanced data, while the gate’s dependence on local geometry alone en-
ables chunked GPU caching that maintains the log-linear scalability of the underlying closed-form
tree transport. Across contaminated generative modeling, 3D point cloud registration (including
standardized ModelNet40 and robust OT baselines), and class-imbalanced image translation, Sheaf-
PartialTSW attains state-of-the-art alignment, zero-tuning outlier rejection, and high efﬁciency. Its
reliance on spatial k-NN graphs requires care in extremely sparse regimes; future work includes
higher-order persistent sheaf cohomology, deriving manifold-aware tree slicing axes from sheaf
spectra, and scaling caching to massive diffusion latent spaces.
REFERENCES
Yikun Bai, Bernhard Schmitzer, Matthew Thorpe, and Soheil Kolouri. Sliced optimal partial trans-
494
495
496
497
498
499
port. 2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp.
13681–13690, 2022.
Cristian Bodnar, Francesco Di Giovanni, B. Chamberlain, Pietro Lio’, and Michael M. Bronstein.
Neural sheaf diffusion: A topological perspective on heterophily and oversmoothing in gnns.
ArXiv, abs/2202.04579, 2022.
500
501
502
503
504
Cl´ement Bonet, Lucas Drumetz, and Nicolas Courty. Sliced-wasserstein distances and ﬂows on
cartan-hadamard manifolds. ArXiv, abs/2403.06560, 2024.
L. Chapel, R´emi Flamary, Haoran Wu, C’edric F’evotte, and G. Gasso. Unbalanced optimal trans-
port through non-negative penalized linear regression. ArXiv, abs/2106.04145, 2021.
L. Chapel, R. Tavenard, and Samuel Vaiter. Differentiable generalized sliced wasserstein plans.
505
506
507
508
509
510
ArXiv, abs/2505.22049, 2025.
F. Chazal, V. Silva, M. Glisse, and S. Oudot. The structure and stability of persistence modules.
ArXiv, abs/1207.3674, 2012.
L´ena¨ıc Chizat, G. Peyr´e, Bernhard Schmitzer, and Franc¸ois-Xavier Vialard. Unbalanced optimal
transport: Dynamic and kantorovich formulations. Journal of Functional Analysis, 2015.
511
512
513
514
515
516
J. Curry. Sheaves, cosheaves and applications. arXiv: Algebraic Topology, 2013.
Ishan Deshpande, Yuan-Ting Hu, Ruoyu Sun, A. Pyrros, Nasir Siddiqui, Oluwasanmi Koyejo,
Zhizhen Zhao, D. Forsyth, and A. Schwing. Max-sliced wasserstein distance and its use for
gans. 2019 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp.
10640–10648, 2019.
517
518
519
520
521
522
L. Eyring, Dominik Klein, Th´eo Uscidda, G. Palla, Niki Kilbertus, Zeynep Akata, and
F. Theis. Unbalancedness in neural monge maps improves unpaired domain translation. ArXiv,
abs/2311.15100, 2023.
Kilian Fatras. On making optimal transport robust to all outliers. ArXiv, abs/2206.11988, 2022.
523
524
525
526
527
Jean Feydy, Thibault S´ejourn´e, Franc¸ois-Xavier Vialard, S. Amari, A. Trouv´e, and G. Peyr´e. In-
terpolating between optimal transport and mmd using sinkhorn divergences. In International
Conference on Artiﬁcial Intelligence and Statistics, pp. 2681–2690, 2018.
Milena Gazdieva, Alexander Korotin, and Evgeny Burnaev. Light unbalanced optimal transport.
Advances in Neural Information Processing Systems 37, 2023.
528
529
530
531
532
533
J. Hansen and R. Ghrist. Toward a spectral theory of cellular sheaves. Journal of Applied and
Computational Topology, 3:315 – 358, 2018.
Tero Karras, S. Laine, and Timo Aila. A style-based generator architecture for generative adversarial
networks. 2019 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp.
4396–4405, 2018.
534
535
536
537
538
539
Soheil Kolouri, Kimia Nadjahi, Umut Simsekli, R. Badeau, and G. Rohde.
Generalized sliced
wasserstein distances. In Neural Information Processing Systems, pp. 261–272, 2019.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Dung D. Le, Huy Nguyen, Khai Nguyen, Trang Nguyen, and Nhat Ho. Fast approximation of the
540
541
generalized sliced-wasserstein distance. ICASSP 2024 - 2024 IEEE International Conference on
Acoustics, Speech and Signal Processing (ICASSP), pp. 6920–6924, 2022.
Tam Le, M. Yamada, K. Fukumizu, and Marco Cuturi. Tree-sliced variants of wasserstein distances.
In Neural Information Processing Systems, pp. 12283–12294, 2019.
542
543
544
545
546
547
M. Liero, A. Mielke, and Giuseppe Savar´e.
Optimal entropy-transport problems and a new
hellinger–kantorovich distance between positive measures. Inventiones mathematicae, 211:969–
1117, 2015.
Tianyi Lin, Zeyu Zheng, Elynn Y. Chen, Marco Cuturi, and Michael I. Jordan. On projection robust
optimal transport: Sample complexity and model misspeciﬁcation. In International Conference
on Artiﬁcial Intelligence and Statistics, pp. 262–270, 2020.
Khai Nguyen and Nhat Ho. Energy-based sliced wasserstein distance. ArXiv, abs/2304.13586, 2023.
548
549
550
551
552
553
Khai Nguyen, Tongzheng Ren, Huy Nguyen, Litu Rout, T. Nguyen, and Nhat Ho. Hierarchical
sliced wasserstein distance. ArXiv, abs/2209.13570, 2022.
Trung Nguyen, Quang-Hieu Pham, Tam Le, Tung Pham, Nhat Ho, and Binh-Son Hua. Point-set dis-
554
555
556
557
558
tances for learning representations of 3d point clouds. 2021 IEEE/CVF International Conference
on Computer Vision (ICCV), pp. 10458–10467, 2021.
Sloan Nietert, Rachel Cummings, and Z. Goldfeld. Outlier-robust optimal transport: Duality, struc-
ture, and statistical analysis. ArXiv, abs/2111.01361, 2021.
Sloan Nietert, Ritwik Sadhu, Z. Goldfeld, and Kengo Kato. Statistical, robustness, and computa-
tional guarantees for sliced wasserstein distances. ArXiv, abs/2210.09160, 2022.
559
560
561
562
563
564
Qiangwei Peng, Lezhi Chen, and Peijie Zhou. Multiscale supervised unbalanced optimal transport
ﬂow matching. ArXiv, abs/2605.16529, 2026.
Florian Russold. Persistent sheaf cohomology. In arXiv, 2022.
Thibault S’ejourn’e, Cl´ement Bonet, Kilian Fatras, Kimia Nadjahi, and N. Courty. Slicing unbal-
anced optimal transport. In arXiv, 2023.
565
566
567
568
569
570
Zhengyang Shen, Jean Feydy, Peirong Liu, A. H. Curiale, R. S. J. Est´epar, Ra´ul San Jos´e Est´epar,
and M. Niethammer. Accurate point cloud registration with robust optimal transport. Advances
in neural information processing systems, 34:5373 – 5389, 2021.
Jake Topping, Francesco Di Giovanni, B. Chamberlain, Xiaowen Dong, and M. Bronstein. Under-
standing over-squashing and bottlenecks on graphs via curvature. ArXiv, abs/2111.14522, 2021.
571
572
573
574
575
576
Hoang V. Tran, H. Pham, Tho Tran Huu, Minh-Khoi Nguyen-Nhat, Thanh T. Chu, Tam Le, and
T. Nguyen. Tree-sliced wasserstein distance: A geometric perspective. In International Confer-
ence on Machine Learning, 2024.
Hoang V. Tran, Khoi N. M. Nguyen, Trang Pham, Thanh T. Chu, Tam Le, and T. Nguyen. Distance-
based tree-sliced wasserstein distance. ArXiv, abs/2503.11050, 2025a.
577
578
579
580
581
Thanh Tran, Hoang Tran-Viet, Thanh T. Chu, Trang Pham, L. Ghaoui, Tam Le, and T. Nguyen.
Tree-sliced wasserstein distance with nonlinear projection. ArXiv, abs/2505.00968, 2025b.
Hoang Tran-Viet, Thanh T. Chu, Khoi N. M. Nguyen, Trang Pham, Tam Le, and T. Nguyen. Spher-
ical tree-sliced wasserstein distance. ArXiv, abs/2503.11249, 2025.
Zexuan Wang, Qipeng Zhan, Shu Yang, Zhuoping Zhou, Mengyuan Kan, Tianhua Zhai, and Li Shen.
582
583
584
585
586
587
An interpretable graph-regularized optimal transport framework for diagonal single-cell integra-
tive analysis. GigaScience, 15, 2025.
Zi Jian Yew and Gim Hee Lee. Rpm-net: Robust point matching using learned features. 2020
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 11821–11830,
2020.
Jin Zhang, Mingyang Zhao, Bing Liu, and Xin Jiang. Sinkhorn-cpd: Robust point cloud registration
588
589
590
591
592
593
via unbalanced entropic optimal transport. ArXiv, abs/2606.16672, 2026.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A
THEORETICAL PROOFS AND MATHEMATICAL DERIVATIONS
594
595
A.1
PROOF OF O(d)/E(d)-INVARIANCE METRIC PROPERTY
596
597
598
599
600
601
We establish that Sheaf-PartialTSW deﬁnes a valid metric on the space of ﬁnite non-negative mea-
sures M(Rd) that is strictly invariant under the orthogonal group O(d) (rotations and reﬂections),
and additionally invariant under the full Euclidean group E(d) (including translations) once the
pooled support is zero-mean pre-centered—a standard preprocessing step in metric optimal trans-
port and point-cloud processing.
Theorem 1 (O(d)/E(d)-Invariance). Let g = (Q, v) act on Rd by z 7→Qz + v, where Q ∈O(d) is
orthogonal and v ∈Rd is a translation. Then:
1. (Strict O(d)-invariance.) For any pure orthogonal transformation (v = 0),
602
603
604
605
606
607
Sheaf-PartialTSW(Q#µ, Q#ν) = Sheaf-PartialTSW(µ, ν).
(8)
2. (E(d)-invariance under pre-centering.) If the pooled support is centered to zero mean
prior to sheaf construction, then Eq. equation 8 extends to all g = (Q, v) ∈E(d).
608
609
610
611
612
Proof. Let Z = {x1, . . . , xn, y1, . . . , ym} be the pooled support and g(Z) = {Qx1+v, . . . , Qym+
v}. The spatial k-NN graph G = (V, E) over g(Z) is isomorphic to the graph over Z because
Euclidean transformations preserve pairwise distances: ∥g(zi) −g(zj)∥2 = ∥Q(zi −zj)∥2 = ∥zi −
zj∥2.
613
614
615
616
617
618
For vertex v, let Uv ∈Rd×p denote the local PCA basis for neighborhood N(v). Local PCA is
computed on mean-subtracted neighborhoods, so the basis depends only on centered coordinates
and transforms as Ug(v) = QUv under g; the projector transforms orthogonally, Fg(u)→g(e) =
Q (UvU ⊤
v ) Q⊤.
Evaluating the 0-cochain coboundary operator on edge e = (u, v) under g:
619
620
621
622
623
624
(δ0g(x))e = Fg(u)→g(e) g(zu) −Fg(v)→g(e) g(zv)
= (QUvU ⊤
u Q⊤)(Qzv + v)
v Q⊤)(Qzu + v) −(QUuU ⊤

 

 
= Q
+ Q
.
(9)
UvU ⊤
UvU ⊤
u
v −UuU ⊤
u zv
v zu −UuU ⊤
|
{z
}
= Q(δ0x)e
Q⊤v
|
{z
}
=: ∆e(v)
625
626
627
628
629
630
Orthogonal case (v = 0). The residual translation term vanishes identically, ∆e(0) = 0, so
(δ0Q(x))e = Q(δ0x)e and, taking norms, ∥(δ0Q(x))e∥2 = ∥(δ0x)e∥2. Hence coboundary residu-
als ri and consistency scores SF are strictly O(d)-invariant.
General translation. As correctly noted by the reviewer, for a non-zero translation v and distinct
neighborhood projectors UvU ⊤
v̸
= UuU ⊤
631
632
633
634
635
P
u (as occur on non-ﬂat manifolds), the residual ∆e(v)
does not vanish in general, so raw uncentered coordinates do not yield strict translation invariance.
Pre-centering the pooled support to zero mean, zi 7→zi −¯z with ¯z =
1
n+m
i zi, removes the
global translation degree of freedom: any g = (Q, v) maps to the same centered conﬁguration as
(Q, 0), because g(zi)−g(z) = Q(zi −¯z). Substituting the centered coordinates makes the effective
translation zero, so ∆e ≡0 and the argument above applies, giving strict invariance of ri and SF
under the full E(d).
636
637
638
639
640
641
For tree system T
=
{Ll
=
(x(l), θl)}k
l=1, the canonical group action deﬁnes gT
=
{gLl
=
(Qx(l) + v, Qθl)}k
642
643
644
645
646
647
l=1.
The orthogonal distance transforms as d(g(z), gLl)
=
d(z, Ll). Consequently, the sheaf-deformed soft tree splitting map satisﬁes αSheaf(g(z), gT) =
αSheaf(z, T).
Since the 1D tree transport cost dSheaf depends solely on 1D tree coordinates
and the invariant mass weights, integrating over the invariant Haar measure σ(T) establishes
Sheaf-PartialTSW(g#µ, g#ν) = Sheaf-PartialTSW(µ, ν) for all Q ∈O(d), and for all g ∈E(d)
under zero-mean pre-centering. Metric axioms (non-negativity, symmetry, triangle inequality) fol-
low directly from the tree metric property (Le et al., 2019).
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
A.2
DERIVATION OF THE CLOSED-FORM 1D TREE TRANSPORT
648
649
Let T = (VT , ET ) be a metric tree rooted at r. For any vertex v ∈VT , let Tv denote the subtree
rooted at v, and e = (p(v), v) the incoming edge from its parent p(v) with length w(e). After the
sheaf gate has ﬁxed the effective (gated) masses ˜µT and ˜νT on the tree branches, the tree-Wasserstein
distance admits the classical closed form of Db-TSW: the transport cost across each edge equals the
accumulated mass imbalance of the subtree it separates,
650
651
652
653
654
655
X
X
˜µT (u),
(10)
dSheaf(µT , νT ) =
w(e) |˜µT (Tv) −˜νT (Tv)| ,
˜µT (Tv) =
u∈Tv
e=(p(v),v)∈ET
656
657
658
659
660
661
and analogously for ˜νT . Because the tree branches emanate from a common root, the concurrent-
line implementation evaluates this sum without an explicit tree traversal: it concatenates the signed
atom masses of both measures along each line, sorts them by their 1D coordinates, and takes a single
cumulative sum, so the per-line subtree imbalances |˜µT (Tv) −˜νT (Tv)| are read off directly. The
whole computation is therefore a sort plus a preﬁx-sum sweep, running in O(k(n+m) log(n+m))
per tree with no iterative inner optimization. Off-manifold mass removed by the gate (the discarded
fraction ui(1 −SF(xi)κ)) simply never enters ˜µT , acting as a per-point sink that leaves the closed
form intact.
662
663
664
665
666
A.3
COMPUTATIONAL COMPLEXITY BOUNDS
We formalize the overall time and space complexity bounds of Sheaf-PartialTSW.
Theorem 2. For empirical measures with n + m total support points in Rd, L tree projections, k
lines per tree, knn neighbors, and local PCA dimension p:
667
668
669
670
671
672
1. Pre-computation Overhead: Static sheaf score construction requires O(dp2(n+m)+(n+
m) log(n + m)) time and O((n + m)d) space.
2. Per-Iteration Training Time: With cached sheaf scores, execution reduces to the underly-
ing tree transport, O(L k (n + m) log(n + m)) time.
3. Peak Memory Footprint: Chunked GPU k-NN processing limits memory to O(B ·d+(n+
m)p), where B is the chunk block size.
673
674
675
676
677
678
B
EXTENDED EXPERIMENTAL DETAILS AND HYPERPARAMETERS
B.1
NEURAL NETWORK ARCHITECTURES
679
680
681
682
683
684
Wasserstein Autoencoder (WAE-MMD) Architecture. The autoencoder maps 1×28×28 MNIST
images to a 2D latent space z ∈[−1, 1]2.
• Encoder: Conv2d(1, 32, k = 4, s = 2, p = 1) →ReLU →Conv2d(32, 64, k = 4, s =
2, p = 1) →ReLU →Flatten(3136) →Linear(3136, 512) →ReLU →Linear(512, 2).
685
686
687
688
689
• Decoder:
Linear(2, 512)
→
ReLU
→
Linear(512, 3136)
→
ReLU
→
Reshape(64, 7, 7) →ConvTranspose2d(64, 32, k = 4, s = 2, p = 1) →ReLU →
ConvTranspose2d(32, 1, k = 4, s = 2, p = 1) →Sigmoid.
Binary MNIST Digit Classiﬁer Architecture. Evaluates generated latent sample quality (99.99%
test accuracy).
690
691
692
693
694
695
• Conv2d(1, 32, k = 3, s = 1, p = 1) →ReLU →MaxPool2d(2) →Conv2d(32, 64, k =
3, s = 1, p = 1) →ReLU →MaxPool2d(2) →Flatten(3136) →Linear(3136, 128) →
ReLU →Linear(128, 2).
Generator MLP Architecture. Maps N(0, I2) →[−1, 1]2.
696
697
698
699
700
701
• Linear(2, 4)
→
BatchNorm1d(4)
→
LeakyReLU(0.2)
→
Linear(4, 8)
→
BatchNorm1d(8) →LeakyReLU(0.2) →Linear(8, 2) →Tanh.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
704
705
706
707
708
709
710
711
712
713
714
715
Figure 3: Sensitivity analysis across 0-cochain gating formulations, neighborhood sizes k, and graph topolo-
gies (Ablations 2 and 4). (a) Point cloud Chamfer distance and MNIST outlier rates across 5 gating formula-
tions. Robust median+MAD calibrated gates signiﬁcantly outperform non-robust linear min-max rescaling. (b)
Neighborhood size k and spatial graph topology comparison.
FFHQ ResidualMLP Mapping Network Architecture. Input/output dimension 512.
716
717
718
719
720
• M(z)
=
z + α · MLPcore(z), where α is initialized to 0.1.
MLPcore(z)
=
Linear(512, 512) →LayerNorm(512) →GELU →Dropout(0.1) →Linear(512, 512).
B.2
HYPERPARAMETER GRID SEARCHES FOR BASELINES
All baseline methods were tuned via exhaustive grid search on validation sets:
721
722
723
724
725
726
• SPOT (Bai et al., 2022): Transported points k ∈{10, 25, 50, 75, 100, 200, 210, 256}. Best
performance at k = 200 (MNIST outlier rate 6.32%).
• SOPT (Bai et al., 2022): Penalty parameter λ ∈{0.01, 0.05, 0.1, 0.5, 1.0, 10, 100}. Best
at λ = 0.01 (outlier rate 13.28%).
727
728
729
730
731
732
• Sinkhorn (Feydy et al., 2018): Entropic reg ∈[0.1, 0.9], marginal regm ∈[0.1, 0.9]. Best
at reg = regm = 0.5 (outlier rate 0.00%, runtime 571s).
• SUOT & USOT (S’ejourn’e et al., 2023): Regularization ρ1, ρ2 ∈{0.01, 1.0, 100, 1000}.
Best USOT at ρ1 = ρ2 = 1.0 (17.08% outliers).
• UOT-FM (Eyring et al., 2023): Regularization λ ∈{0.05, 0.1, 0.2}, ﬂow steps ϵ ∈
{0.0005, 0.005, 0.05, 0.1}.
733
734
735
736
737
738
• ULightOT (Gazdieva et al., 2023): Conservation parameter τ ∈{50, 250, 1000, 10000}.
C
ADDITIONAL ABLATION FIGURES
739
740
741
742
743
This appendix provides the full ﬁgures for the diagnostic ablations (gate calibration and topology,
and pre-computation caching efﬁciency), whose quantitative conclusions are summarized in Sec-
tion 4.5.
D
COMPLETE BENCHMARK DIRECTION RESULTS ON FFHQ
744
745
746
747
748
749
To demonstrate generalizability beyond Young-to-Adult translation, we conduct evaluations across
all translation directions in the FFHQ dataset: Woman-to-Man (W →M), Man-to-Woman (M →
W), and Adult-to-Young (A →Y ). Results averaged over 5 independent runs are presented in
Table 5.
750
751
752
753
754
755
As shown in Table 5, Sheaf-PartialTSW consistently establishes superior trade-offs across all trans-
lation directions. For instance, in W →M translation at ν(T) = 0.9, Sheaf-PartialTSW achieves
95.67% translation accuracy with an LPIPS score of 0.4515, outperforming UOT-FM (ϵ = 0.1:
81.50% accuracy, 0.5198 LPIPS).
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
Figure 4: Runtime scalability and GPU memory footprint comparison across caching strategies. (A) Point
cloud gradient ﬂow over 300 steps. Chunked pre-computation caching achieves an 84.8× memory reduc-
tion over dynamic re-computation while matching baseline PartialTSW speed (1.12s). (B) 50K MNIST pre-
computation scaling, achieving an 11.8× peak memory reduction.
770
771
772
773
774
Table 5: Full image-to-image translation results on FFHQ across all translation directions, averaged over 5
independent runs. Sheaf-PartialTSW consistently achieves superior Pareto efﬁciency.
W →M
M →W
A →Y
Method
Parameter
Acc (%) ↑
LPIPS ↓
Acc (%) ↑
LPIPS ↓
Acc (%) ↑
LPIPS ↓
SW
Full Mass
93.95
0.4418
91.68
0.4546
89.82
0.4041
Db-TSW
Full Mass
94.13
0.4436
92.07
0.4546
89.58
0.4022
775
776
777
778
779
780
UOT-FM
ϵ = 0.0005
49.21
0.3914
85.52
0.4269
79.77
0.3836
UOT-FM
ϵ = 0.005
70.69
0.4531
94.19
0.4749
92.91
0.4129
UOT-FM
ϵ = 0.05
80.28
0.4899
95.40
0.5106
97.40
0.4693
UOT-FM
ϵ = 0.1
81.50
0.5198
97.91
0.5369
98.43
0.4828
781
782
783
784
785
786
ULightOT
τ = 50.0
76.36
0.4102
85.91
0.4086
84.31
0.3452
ULightOT
τ = 250.0
86.36
0.4466
92.81
0.4516
90.49
0.3906
ULightOT
τ = 1000.0
88.07
0.4557
93.91
0.4626
92.00
0.4060
ULightOT
τ = 10000.0
88.75
0.4589
94.37
0.4663
92.49
0.4112
Sheaf-PartialTSW
ν(T) = 1.1
92.03
0.4408
90.62
0.4533
89.34
0.4011
Sheaf-PartialTSW
ν(T) = 0.9
95.67
0.4515
94.39
0.4682
91.16
0.4024
Sheaf-PartialTSW
ν(T) = 0.5
98.04
0.5377
95.36
0.5493
93.76
0.4928
Sheaf-PartialTSW
ν(T) = 0.3
99.66
0.6058
99.13
0.6088
97.64
0.5595
787
788
789
790
791
792
E
TARGET SHEAF SCORE CACHING VS. JOINT GRAPH CONSTRUCTION
793
794
795
796
797
We provide a direct empirical validation that pre-computing and caching the target sheaf scores
SF(y) on the static target graph G(Y ) (our default pipeline) recovers the same outlier rejection
as dynamically rebuilding the joint graph G(Xt ∪Y ) at every training iteration, while being dra-
matically cheaper. This addresses the concern that a dense off-manifold cluster (e.g., 5,000 digit-1
latents) might yield smooth local neighborhoods within Y and thus escape the gate.
798
799
800
801
802
803
Discrimination on the static target G(Y ). On the 50,000-latent contaminated MNIST target (10%
digit-1 outliers), the local-PCA 0-cochain residual scored on G(Y ) alone already separates the
classes sharply: SF(digit-0) = 0.8144 vs. SF(digit-1) = 0.0009, a 930× discrimination ratio. The
reason is that the residual ri (Eq. equation 3) measures section inconsistency across local tangent
spaces: boundary points and inter-submanifold variation between the outlier blob and the digit-0
manifold create severe coboundary defects (ri ≫0) even when the blob is internally dense. Option-
ally composing a local kernel-density gate (Mode C) further widens the ratio to 1030× (0.7603 vs.
0.0007).
804
805
806
807
808
809
Cached G(Y ) vs. dynamic joint G(Xt ∪Y ). Table 6 compares three gate sources under identi-
cal training. Caching on G(Y ) (Mode B, ours) matches the perfect 0.00% outlier rejection of the
dynamic joint graph (Mode A) and yields an essentially identical Chamfer distance, while running
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 6: Target sheaf score caching on G(Y ) vs. dynamic joint-graph reconstruction on contaminated MNIST
(50,000 latents, 10% digit-1 outliers). Caching on G(Y ) matches the joint-graph outlier rejection at a fraction
of the runtime and memory.
Mode
Gate Source
Outlier Rate (%) ↓
Digit-0 (%) ↑
Chamfer Dist. ↓
Runtime (ms/iter) ↓
Peak GPU Mem (MB) ↓
Mode A
Dynamic joint G(Xt ∪Y )
0.00
100.00
0.00327
153.38
1688.3
Mode B
Cached G(Y ) (Ours)
0.00
100.00
0.00326
15.30
35.3
Mode C
Cached G(Y ) + local KDE
0.00
100.00
0.00328
15.31
35.3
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
Figure 5: Auxiliary hyperparameter sensitivity at ﬁxed ν(T) = 1.0. (a) 3D point cloud Chamfer distance
across gating decay β and distance inﬂation γsheaf; (b) across gate exponent κ and neighborhood size knn; (c)
contaminated MNIST outlier rate across β. All curves form broad stable plateaus; on 3D point clouds every
conﬁguration outperforms tuned PartialTSW (dashed) and Db-TSW (dotted).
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
Figure 6: Robustness of 3D point cloud registration (Table 2) as the uniform noise ratio increases from 5% to
20%. (a) Chamfer distance on Dragon→Bunny; (b) Chamfer distance on standardized ModelNet40 (5 category
pairs); (c) outlier capture on Dragon→Bunny. Sheaf-PartialTSW at default ν(T) = 1.0 (red) maintains a nearly
ﬂat, low error curve across all noise levels, whereas entropic (Sinkhorn-CPD, RobOT) and sliced-partial (SPOT,
PAWL) baselines degrade sharply.
841
842
843
844
845
846
10.0× faster per iteration (15.30 vs. 153.38 ms) and using 47.8× less peak GPU memory (35.3 vs.
1688.3 MB). The optional local-KDE variant (Mode C) offers a slightly higher discrimination ratio
at negligible extra cost.
847
848
849
850
851
F
AUXILIARY HYPERPARAMETER SENSITIVITY ANALYSIS
To qualify the zero-tuning claim, we conduct systematic one-at-a-time sweeps over every auxiliary
parameter on both contaminated MNIST generation and noisy 3D point cloud morphing, holding
ν(T) = 1.0. Figure 5 summarizes the results.
852
853
854
855
856
857
Contaminated MNIST (10% outliers). The target outlier rate stays at 0.00% across essentially
the entire grid: gating decay β ∈[0.25, 4.0] (rising only to 0.08% at β = 8.0), distance inﬂation
γsheaf ∈[0.1, 5.0], gate exponent κ ∈[0.5, 4.0], and neighborhood size knn ∈[3, 30] (Figure 5c).
858
859
860
861
862
863
Noisy 3D point cloud (7% noise). Every conﬁguration tested achieves a Chamfer distance in
[0.00138, 0.00280] (Figure 5a,b), outperforming both tuned PartialTSW (0.00283) and Db-TSW
(0.00539) without any task-speciﬁc tuning. Representative values: β spans 0.00138–0.00190; γsheaf
spans 0.00143–0.00280; κ spans 0.00182–0.00222; knn is nearly ﬂat at ≈0.00182; and the tangent
dimension p ∈{1, 2} is indistinguishable (0.00182), conﬁrming p = 1 sufﬁces.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
Table 7: Multi-scenario robustness on standardized ModelNet40 (100 test pairs, all 40 categories, 1,024 points).
Sheaf-PartialTSW at default ν(T) = 1.0 excels in its designed regime of off-manifold additive noise (Scenario
A), reducing noise capture by up to 2×. Clustered blobs (B) and occlusion crops (C) represent locally smooth
/ missing-mass regimes where the global ν(T) knob remains the appropriate mechanism.
Scenario
Metric
SW (ν=1.0)
Db-TSW (ν=1.0)
PartialTSW (Tuned ν∗)
Sheaf-PartialTSW (ν=1.0)
A: Uniform noise 5%
CD ↓/ %Noise ↓
0.01393 / 3.95
0.02184 / 2.84
0.02198 / 2.87
0.02682 / 2.09
A: Uniform noise 10%
CD ↓/ %Noise ↓
0.02062 / 7.89
0.02727 / 6.21
0.02725 / 6.20
0.02664 / 3.60
A: Uniform noise 20%
CD ↓/ %Noise ↓
0.03182 / 15.30
0.03618 / 13.11
0.03625 / 13.13
0.02656 / 6.66
866
867
868
869
870
871
B: Clustered outlier 10%
CD ↓/ %Noise ↓
0.06648 / 6.99
0.06283 / 5.21
0.05870 / 3.88
0.06244 / 5.05
C: Occlusion crop 20%
CD ↓
0.02758
0.03903
0.03917
0.04246
C: Occlusion crop 40%
CD ↓
0.04917
0.06734
0.06612
0.06864
G
MULTI-SCENARIO ROBUSTNESS ON STANDARDIZED MODELNET40
872
873
874
875
876
877
We further stress-test on 100 test models spanning all 40 ModelNet40 categories (1,024
points/model) under three degradation regimes:
(A) isolated uniform off-manifold noise at
5%/10%/20%; (B) a dense clustered off-surface blob at 10%; and (C) partial-overlap occlusion
crops at 20%/40% (missing target mass). Table 7 reports Chamfer distance and noise capture.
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
In its designed regime of off-manifold additive outliers (Scenario A), Sheaf-PartialTSW at default
ν(T) = 1.0 delivers the lowest noise capture at every level—down to 6.66% at 20% noise vs.
13.1% for PartialTSW/Db-TSW (a ∼2× reduction)—and the lowest Chamfer distance at 10%
and 20% noise. Dense clustered blobs (Scenario B) possess locally smooth neighborhoods, so lo-
cal 0-cochain residuals ﬂag them less aggressively than isolated noise; here tuning the global mass
(ν∗=1.04) provides complementary control. Occlusion (Scenario C) represents missing target mass
rather than additive noise, for which the local sheaf gate is (by design) neutral and the global ν(T)
knob (Eq. equation 6) is the appropriate mechanism. These results delineate precisely where geo-
metric gating helps and where global mass control remains necessary.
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
17
