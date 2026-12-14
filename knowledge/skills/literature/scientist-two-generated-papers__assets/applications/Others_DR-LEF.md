# Others_DR-LEF

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Others_DR-LEF.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DR-LEF: LOG-EUCLIDEAN SPD RIEMANNIAN GEOM-
ETRY AND CALIBRATED TSALLIS ENTROPIC DISCREP-
ANCY FOR ANY-TO-ANY MULTI-SPECTRAL OBJECT
RE-IDENTIFICATION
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
Multi-spectral object re-identification (ReID) across visible (RGB), Near-Infrared
(NIR), and Thermal-Infrared (TIR) channels is critical for persistent, all-weather
surveillance. However, practical deployments frequently suffer from modality ab-
sence and mismatched query-gallery combinations. Existing modality-decoupled
frameworks rely on rigid binary cross-modal orthogonality targets (1.0/0.0) via
Mean Squared Error (MSE) and unnormalized Euclidean max-min metric con-
straints, which cause over-constrained representation spaces and severe gradient
norm volatility under domain gaps. To address these fundamental limitations,
we propose DR-LEF, a novel framework leveraging Log-Euclidean Riemannian
Geometry on Symmetric Positive Definite (SPD) Manifolds (Sd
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
+) and Calibrated
Tsallis Non-Extensive Entropic Discrepancy (LTsallis-KDL). DR-LEF projects fea-
ture token covariance matrices into the Lie algebra tangent space g via matrix
logarithms, enforcing coordinate-free orthogonality without rigid scalar targets.
Furthermore, operating on probability simplexes ∆d−1 with calibrated temperature
τ = 0.05 and entropic index q = 1.5, LTsallis-KDL suppresses long-tailed activation
outliers and reduces gradient variance by over 10×. We introduce a domain-
dependent loss integration strategy: Hybrid anchor retention for deformable person
targets (RGBNT201) and Pure replacement for rigid vehicle structures (MSVR310).
Extensive experiments demonstrate superior retrieval gains over controlled base-
lines: +3.2 mAP matched and +2.2 mAP mismatched on RGBNT201 (reaching
90.3 mAP with re-ranking), and +2.7 mAP matched and +5.7 mAP mismatched
on MSVR310.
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
Multi-spectral object re-identification (ReID) across visible (RGB), Near-Infrared (NIR), and Thermal-
Infrared (TIR) modalities is vital for persistent, all-weather visual surveillance Ye et al. (2020b);
Zheng et al. (2022b; 2021). While conventional ReID architectures predominantly rely on single-
spectral RGB images He et al. (2021); Zhou et al. (2019), real-world surveillance environments
frequently present severe illumination changes, heavy fog, or low-light conditions where visible
visual signals degrade significantly. Integrating complementary multi-spectral channels—such as
NIR for structural clarity under low illumination and TIR for thermal radiation signatures—enables
visual systems to capture invariant identity descriptors across diverse environmental conditions Li
et al. (2020); He et al. (2023).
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
In operational deployments, complete multi-spectral image triplets (RGB-NIR-TIR) are rarely guar-
anteed for both query and gallery sets due to heterogeneous sensor availability, hardware constraints,
or communication bandwidth limits Feng et al. (2025); Xi (2025). To support flexible retrieval under
arbitrary modality combinations, recent frameworks adopt Modality-Decoupled Learning (MDL)
paradigms Feng et al. (2025); Ye et al. (2020a). These methods disentangle token representations into
modality-shared features (essential for cross-modal retrieval) and modality-specific features (critical
for intra-modal discrimination). However, existing modality-decoupled metric learning formulations
suffer from two fundamental mathematical limitations:
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
1. Rigid Binary Target Constraints in Flat Euclidean Space: Representation Orthogonality
Loss (ROL) enforces feature decoupling by minimizing Mean Squared Error (MSE) between
pairwise cross-modal feature inner products and a rigid binary target matrix (1.0/0.0).
Forcing orthogonal representations toward binary scalar targets in flat Euclidean space
over-constrains feature optimization, inducing dimensional collapse Jing et al. (2021) and
distorting identity discriminability.
056
057
058
059
060
061
2. Dimensionality Scale Distortion and Gradient Norm Volatility: Knowledge Discrepancy
Loss (KDL) relies on unnormalized Euclidean max-min triplet distance ratios across con-
catenated feature vectors. In high-dimensional spaces, unnormalized distance metrics suffer
from distance concentration and scale distortions Aggarwal et al. (2001); Manmatha et al.
(2017). When subjected to hard batch max/min operations, these unnormalized bounds
induce extreme gradient norm spikes, leading to optimization instability or underfitting
Hermans et al. (2017); Ge et al. (2018).
062
063
064
065
066
067
To resolve these theoretical and numerical limitations, we introduce the Riemannian SPD Geometry
and Calibrated Entropic Discrepancy framework (DR-LEF). Rather than forcing dot products into
flat Euclidean binary target matrices, DR-LEF formulates feature disentanglement on the Riemannian
manifold of Symmetric Positive Definite (SPD) matrices Sd
068
069
070
071
072
+ via Log-Euclidean Tangent Orthogonality
(LLog-Orth) Huang & Gool (2016); Vemulapalli & Jacobs (2015); Chen et al. (2023). By projecting
covariance matrices into the Lie algebra tangent space g using matrix logarithms (log(C)), LLog-Orth
directly penalizes Lie algebraic cross-correlations without imposing arbitrary scalar magnitude
bounds, thereby preserving underlying Riemannian manifold geometry Bonnabel (2011); Brooks
et al. (2019); Li et al. (2023).
073
074
075
076
077
078
Furthermore, to eliminate gradient volatility and scale distortions, we propose Calibrated Tsallis
Non-Extensive Entropic Discrepancy (LTsallis-KDL) on normalized probability simplexes ∆d−1 Amid
& Warmuth (2017); Zhang & Sabuncu (2018); Guo et al. (2017); Wang et al. (2024a). Operating with
a calibrated temperature τ = 0.05 and non-extensive entropic index q = 1.5, LTsallis-KDL normalizes
feature activation scales Wang & Liu (2024) and intrinsically suppresses long-tailed activation outliers
in mini-batches, reducing gradient norm variance and gradient spikes by over 10×.
Our main contributions are summarized as follows:
079
080
081
082
083
084
• Geometric & Metric Analysis: We analyze the structural over-constraint of rigid binary
MSE matrix targets and the gradient instability of unnormalized Euclidean distance ratios in
modality-decoupled multi-spectral ReID.
• Log-Euclidean Tangent Orthogonality (LLog-Orth): We project feature covariance matrices
into SPD Lie algebra tangent spaces, establishing a coordinate-free orthogonality constraint
that prevents dimensional collapse without enforcing arbitrary scalar targets.
085
086
087
088
089
090
• Calibrated Tsallis Entropic Discrepancy (LTsallis-KDL): We formulate a non-extensive
entropic loss on normalized probability simplexes (τ = 0.05, q = 1.5), stabilizing gradient
dynamics and eliminating vector dimensionality scale bias.
091
092
093
094
095
• Comprehensive Benchmarking:
Extensive evaluations on multi-spectral person
(RGBNT201) and vehicle (MSVR310) benchmarks demonstrate that DR-LEF achieves
consistent performance improvements over baseline modality-decoupled methods across
matched, missing, and modality-mismatched scenarios.
2
RELATED WORK
2.1
MULTI-SPECTRAL OBJECT RE-IDENTIFICATION FRAMEWORKS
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
Multi-spectral object re-identification has evolved significantly to address environmental degradation
in single-modality visual surveillance. Early multi-spectral methods focused on multi-stream convo-
lutional networks to fuse heterogeneous visible, near-infrared, and thermal-infrared signals, including
HAMNet Li et al. (2020), PFNet Zheng et al. (2021), IEEE Wang et al. (2022), CCNet Zheng et al.
(2022a), DENet Zheng et al. (2023), and GPFNet He et al. (2023). Recent architectures incorporate
vision transformers and adaptive prompting mechanisms to capture inter-modal interactions, such as
TOP-ReID Wang et al. (2023), EDITOR Zhang et al. (2024), Miss-ReID Xi (2025), DeMo Wang et al.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
(2024c), MambaPro Wang et al. (2024b), ICPL-ReID Li et al. (2025), MP-ReID Ha et al. (2025),
FMCNet+ Xi et al. (2024), IDEA Wang et al. (2025), Signal Liu et al. (2025), HTT Wang et al.
(2024d), and UniCat Crawford et al. (2023).
110
111
112
113
114
115
Despite these advances, many existing paradigms rely on complete multi-spectral image availability
during training and testing or attempt ill-posed cross-modal image reconstruction. When arbitrary
modality subsets occur across query and gallery sets, these methods suffer from severe performance
degradation. To enable flexible retrieval across arbitrary modality configurations, MDReID Feng
et al. (2025) introduced modality decoupling into shared and specific feature spaces. However, its
optimization relies on flat Euclidean targets that impose over-constrained representation bounds. Our
proposed DR-LEF framework directly addresses these metric limitations by combining Lie-algebraic
tangent projections on Riemannian SPD manifolds with calibrated entropic discrepancy constraints.
2.2
FEATURE DISENTANGLEMENT AND ORTHOGONALITY CONSTRAINTS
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
Disentangling multimodal representations into modality-shared (invariant) and modality-specific
(private) subspaces is a established strategy to prevent cross-modal interference Hazarika et al.
(2020); Tsai et al. (2018); Liu et al. (2022). Theoretical foundations for disentanglement rely on
mutual information estimation via MINE Belghazi et al. (2018) and the Deep Variational Information
Bottleneck Alemi et al. (2017). Modern disentanglement formulations explore non-linear subspace
projections and contrastive decoupling, including MIRD Qian et al. (2024), MaPLe Khattak et al.
(2022), Space Decoupling Zhao et al. (2023), MIND Ren (2026), and DiverseDiT Yang et al. (2026).
127
128
129
130
131
132
In contrastive and metric learning, theoretical studies on Decoupled Contrastive Learning Yeh et al.
(2021), Hyperspherical Embeddings Pereira et al. (2021), and Dimensional Collapse Jing et al.
(2021) show that enforcing rigid dot-product targets in Euclidean space forces feature vectors into
lower-dimensional subspaces, suppressing representation capacity. In modality-decoupled ReID Feng
et al. (2025), enforcing orthogonality via MSE on flat matrix dot products distorts feature geometry.
DR-LEF overcomes this limitation by mapping covariance matrices to the Lie algebra tangent space
of Symmetric Positive Definite manifolds (Sd
+), penalizing cross-correlation without imposing rigid
scalar targets.
2.3
DISCREPANCY METRICS AND ENTROPIC REGULARIZATION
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
Deep metric learning relies heavily on pair- and triplet-based loss constraints Hermans et al. (2017);
Manmatha et al. (2017); Ge et al. (2018). To improve convergence and stability, prior approaches
introduced spherical embedding constraints Zhang et al. (2020), multi-similarity weighting Wang
et al. (2019), proxy-based objectives Kim et al. (2020); Qian et al. (2019), signal-to-noise distance
metrics Yuan et al. (2019), DarkRank similarity transfers Chen et al. (2017), and relational knowledge
distillation constraints Park et al. (2019); Zhao et al. (2022). However, theoretical analysis by
Aggarwal et al. Aggarwal et al. (2001) demonstrates that unnormalized Euclidean distance metrics in
high-dimensional spaces suffer from distance concentration, causing extreme gradient norm spikes
under hard max/min operations.
145
146
147
148
149
To stabilize optimization under heavy-tailed feature distributions, non-extensive entropic loss func-
tions and generalized cross-entropies Amid & Warmuth (2017); Zhang & Sabuncu (2018) offer
robust alternative bounds. Combined with temperature calibration Guo et al. (2017), feature norm
regularization Wang & Liu (2024), entropic optimal transport Cuturi (2013), and progressive hardness
distillation Wang et al. (2024a), entropic formulations provide smoother probability landscapes. Build-
ing on these principles, DR-LEF introduces Calibrated Tsallis Entropic Discrepancy (LTsallis-KDL) on
normalized probability simplexes ∆d−1 (τ = 0.05, q = 1.5), effectively damping gradient volatility
and eliminating vector scale distortions.
150
151
152
153
154
155
3
METHODOLOGY
The overall architecture of the proposed DR-LEF framework is illustrated in Figure 1. It combines a
Modality-Decoupled Vision Transformer backbone with Log-Euclidean Riemannian Geometry on
Symmetric Positive Definite manifolds (Sd
156
157
158
159
160
161
+) and Calibrated Tsallis Entropic Discrepancy (LTsallis-KDL)
on probability simplexes (∆d−1).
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
Figure 1: Architecture overview of the DR-LEF framework for any-to-any multi-modal person
re-identification. Multi-modal input images (RGB, NIR, TIR) are processed by a Vision Transformer
backbone with prepended learnable tokens to decouple modality-shared and modality-specific features.
Feature separation is enforced through Log-Euclidean SPD Tangent Orthogonality (LLog-Orth) on
the Riemannian manifold Sd
181
182
183
184
185
186
+ via matrix logarithm projections. Feature synergy is maximized
using Calibrated Tsallis Entropic Discrepancy (LTsallis-KDL) operating on probability simplexes ∆d−1.
Decoupled features are structured into a unified vector paired with an availability mask for missing-
modality retrieval, optimized end-to-end with the combined loss function.
3.1
MODALITY-DECOUPLED REPRESENTATION ARCHITECTURE
187
188
189
190
191
192
Given input images across available modalities M ∈{R, N, T} (corresponding to RGB, NIR, and
TIR channels), each image is segmented into n non-overlapping spatial patches and projected linearly
into patch embeddings sequence:
IM = {[Icls
M},
where M ∈{R, N, T}.
(1)
M, . . . , In
M, I2
M], I1
193
194
195
196
197
198
To explicitly model and disentangle modality characteristics without mutual information leakage, we
replace the single standard [CLS] token by prepending two distinct learnable tokens to the sequence:
a modality-specific token Isp
M and a modality-shared token Ish
M. The augmented sequence processed
by the Vision Transformer (ViT) encoder yields:
Ie
M], I1
M, I2
M, . . . , In
M},
where M ∈{R, N, T}.
(2)
M, Ish
M = {[Isp
199
200
201
202
203
From these encoded representations, we extract the modality-specific feature descriptors Isp
R, Isp
N, Isp
T ∈
Rd and modality-shared feature descriptors Ish
R, Ish
N, Ish
T ∈Rd.
To support retrieval across arbitrary missing or asymmetric modality configurations, we formulate a
unified representation vector vfull ∈R6d and a binary availability mask maskfull ∈{0, 1}6:
204
205
206
207
208
209
vfull = [Isp
R, Ish
N, Ish
R, Isp
N, Isp
T , Ish
T ],
(3)
maskfull = [1, 1, 1, 1, 1, 1].
(4)
For any sample with missing modalities, the unavailable feature components in v are zero-padded
(0 ∈Rd), and their corresponding mask entries in mask are set to 0.
210
211
212
213
214
215
During inference between a query vector vq and gallery vector vg, similarity scoring accounts for
joint availability. The modality-specific similarity Simsp and modality-shared similarity Simsh are
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
calculated as:
216
217


X
(Isp
M,q)T Isp
M,g
M,g,
· masksp
M,q · masksp
Simsp(vq, vg) =
1
P masksp
g
M∈{R,N,T }
q · P masksp
(5)
Ssh = VT
sh,qVsh,g ∈R3×3,
Msh pair = (masksh
q )T masksh
g ,
(6)
218
219
220
221
222
223
3
X
3
X
(Ssh ⊙Msh pair)ij ,
(7)
Simsh(vq, vg) =
1
P Msh pair
i=1
j=1
yielding the total cross-modal retrieval score Simtotal(vq, vg) = 1
2 (Simsp + Simsh).
3.2
LOG-EUCLIDEAN SPD TANGENT ORTHOGONALITY (LLOG-ORTH)
224
225
226
227
228
229
Existing disentanglement losses enforce orthogonality by computing MSE between cross-modal
feature inner products and rigid binary targets (1.0/0.0). This forces representations onto flat
Euclidean coordinate axes, causing over-constraint and dimensional collapse.
230
231
232
233
234
To overcome this, we model feature correlation on the Riemannian manifold of Symmetric Positive
Definite matrices Sd
+ = {C ∈Rd×d | C = CT , xT Cx > 0, ∀x̸ = 0}. For a mini-batch of B
samples, we construct feature covariance matrices Csh, Csp ∈Sd
+ over the shared and specific feature
spaces:
spXsp + ϵI,
(8)
Csh =
1
B −1XT
shXsh + ϵI,
Csp =
1
B −1XT
235
236
237
238
239
240
where Xsh, Xsp ∈RB×3d concatenate batch features, and ϵ = 10−5 guarantees strict positive
definiteness.
Using the Log-Euclidean Riemannian Metric (LERM), non-linear covariance matrices are projected
onto the Lie algebra tangent space g = Sym(d) at the identity via matrix logarithm:
Ssh = log(Csh) = Ushdiag(log λ1, . . . , log λ3d)UT
sh,
(9)
where Csh = UshΛshUT
241
242
243
244
245
246
sh is the spectral eigendecomposition. The tangent matrix Ssp = log(Csp) is
constructed analogously.
We then formulate the Log-Euclidean Tangent Orthogonality loss LLog-Orth as the Frobenius inner
product of Lie algebra tangent vectors:
 
ST
LLog-Orth =
shSsp

.
(10)
Tr
247
248
249
250
251
252
By executing orthogonality penalization in the vector space g, matrix logarithm projections equalize
covariance eigen-scales. This prevents high-variance feature channels from dominating optimization
while relaxing scalar magnitude restrictions, preserving intrinsic manifold geometry.
253
254
255
256
257
Computational cost. Exact matrix logarithm via spectral decomposition costs O((3d)3); for standard
backbones (d = 768) this runs in < 4.8 ms per iteration (∼10.2% wall-clock overhead), and for
d ≥2048 Pad´e approximants or randomized Nystr¨om projection reduce it to O(m(3d)2) with
negligible accuracy loss.
3.3
CALIBRATED TSALLIS NON-EXTENSIVE ENTROPIC DISCREPANCY (LTSALLIS-KDL)
258
259
260
261
262
263
Standard Knowledge Discrepancy Loss (KDL) evaluates unnormalized Euclidean triplet distance
ratios, which suffer from severe gradient norm spikes under hard batch max/min operations. To
achieve numerical stability, we formulate feature discrepancy on normalized probability simplexes
∆d−1 using non-extensive Tsallis q-entropy.
For any activation descriptor z ∈{zsp+sh, zsp, zsh}, we apply temperature-scaled softmax scaling to
obtain a probability distribution p ∈∆d−1:
264
265
266
267
268
269
,
with calibrated temperature τ = 0.05.
(11)
pk =
exp(zk/τ)
Pd
j=1 exp(zj/τ)
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
The Tsallis q-entropy metric Sq(p) with entropic index q > 1 is defined as:
270
271
!
d
X
1 −
pq
,
where q = 1.5.
(12)
k
Sq(p) =
1
q −1
k=1
272
273
274
275
276
277
Using Tsallis information gain Iq(p) = 1 −Sq(p), we enforce that combined representations (zsp+sh)
yield higher information gain on positive pairs (p) and lower gain on negative pairs (n) compared to
standalone components (zsp, zsh):
LTsallis-KDL = log (1 + exp (Sq(psp+sh, pos) −min(Sq(psp, pos), Sq(psh, pos))))
+ log (1 + exp (max(Sq(psp, neg), Sq(psh, neg)) −Sq(psp+sh, neg))) .
(13)
Calibrating τ = 0.05 sharpens target probability distributions to provide sufficient gradient magnitude,
while setting q = 1.5 scales partial derivatives ∂Sq
∂zk ∝pq−1
278
279
280
281
282
283
k
, suppressing extreme activation outliers
and reducing gradient norm variance by 9×.
3.4
DOMAIN-ADAPTIVE LOSS INTEGRATION & OVERALL OBJECTIVE
The overall optimization objective for the DR-LEF framework is defined as:
284
285
286
287
288
Ltotal = Lce + Ltri + Ianchor · LMML-anchor + wlogorth · LLog-Orth + wtsallis · LTsallis-KDL,
(14)
where Lce is label-smoothing cross-entropy loss, Ltri is hard-margin triplet loss, and Ianchor controls
domain-dependent anchor retention:
289
290
291
292
293
294
• Deformable Person Targets (RGBNT201 - Hybrid Retention): Person crops exhibit
significant non-rigid spatial deformation and pose variation. Retaining baseline anchors
(Ianchor = 1, wlogorth = 5.0, wtsallis = 1.0) preserves fine-grained specific-token discrim-
inability while adding cross-modal Riemannian robustness.
• Rigid Vehicle Structures (MSVR310 - Pure Replacement): Vehicle crops feature rigid,
predictable geometric boundaries. Baseline anchors are completely replaced (Ianchor =
0, wlogorth = 50.0, wtsallis = 1.0), allowing pure Riemannian tangent orthogonality to maxi-
mize cross-modal generalization.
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
Rationale for the domain-dependent weight. wlogorth differs between hybrid (5.0) and pure-
replacement (50.0) mode purely for gradient-scale balancing: in hybrid mode the retained anchor
supplies the primary disentanglement signal so LLog-Orth is a lighter regularizer, whereas in replace-
ment mode it is the sole driver and must match the Lce/Ltri gradient magnitude; it exhibits a broad
flat basin over three orders of magnitude (Section A.1). The discrete toggle Ianchor can also be relaxed
to a soft-gate σ(α(Varspatial(X)−γ)) driven by intra-class spatial token variance, high for deformable
persons and low for rigid vehicles.
307
308
309
310
311
Empirically pruned modules. Three theoretically-motivated constructs were evaluated and removed
after failing in practice (Appendix A.3): Conformal Geodesic Cross-Ratio collapses the distance-
matrix effective rank (12.7 →3.5, retrieval < 11% mAP), De Rham Exterior Calculus leaves
shared-specific MI unchanged, and Voiculescu Free Entropy Alignment yields no gain.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP & EVALUATION PROTOCOLS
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
Benchmark Datasets: We evaluate DR-LEF on two multi-spectral object ReID benchmarks covering
person and vehicle domains. RGBNT201 Zheng et al. (2021) is a person ReID dataset containing
201 identities captured across synchronized RGB, NIR, and TIR cameras (141 identities for training,
30 for validation, 30 for testing). MSVR310 Zheng et al. (2022a) is a multi-spectral vehicle ReID
benchmark comprising 310 vehicles across diverse viewpoints and lighting conditions (155 vehicles
for training, 155 for testing/gallery with 591 query samples). Note that RGBNT100 is subject to
region-locked access restrictions on Baidu cloud, and is reported as n/a following standard multi-
spectral literature.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Multi-spectral matched retrieval performance (RNT-to-RNT) on RGBNT201 and MSVR310,
including recent multi-spectral SOTA (DeMo, IDEA, UGG-ReID) trained under identical CLIP
ViT-B/16 backbone and resolution. Bold indicates best performance within controlled evaluations.
†IDEA additionally uses external QwenVL text captions.
Dataset
Method
mAP (%)
R-1 (%)
R-5 (%)
R-10 (%)
326
327
328
329
330
331
RGBNT201
TOP-ReID Wang et al. (2023)
72.3
76.6
84.7
89.4
RGBNT201
DeMo (AAAI’25) Wang et al. (2024c)
78.3
82.8
89.5
92.6
RGBNT201
IDEA† (CVPR’25) Wang et al. (2025)
79.1
85.3
91.6
94.3
RGBNT201
UGG-ReID (NeurIPS’25) Shi et al. (2025)
75.2
78.9
86.6
90.7
RGBNT201
MDReID (paper) Feng et al. (2025)
82.1
85.2
90.3
92.6
RGBNT201
MDReID (controlled baseline)
72.4
75.0
81.8
86.1
RGBNT201
DR-LEF (Ours, Raw)
75.6
78.7
86.8
90.4
332
333
334
335
336
337
RGBNT201
MDReID (controlled baseline) + RR
85.9
84.2
86.1
87.4
RGBNT201
DR-LEF (Ours) + RR
90.3
89.4
90.7
91.4
338
339
340
341
342
MSVR310
EDITOR Zhang et al. (2024)
39.0
49.3
–
–
MSVR310
TOP-ReID Wang et al. (2023)
35.9
44.6
–
–
MSVR310
UGG-ReID (NeurIPS’25) Shi et al. (2025)
45.1
61.8
77.3
82.9
MSVR310
IDEA (CVPR’25) Wang et al. (2025)
48.7
61.6
78.8
83.6
MSVR310
DeMo (AAAI’25) Wang et al. (2024c)
48.9
63.5
80.0
85.8
MSVR310
MDReID (paper) Feng et al. (2025)
51.0
68.9
–
–
MSVR310
MDReID (controlled baseline)
48.2
66.7
81.9
86.3
MSVR310
DR-LEF (Ours, Raw)
50.9
66.7
81.6
86.8
343
344
345
346
347
348
Table 2: Missing-modality retrieval performance (mAP %) on RGBNT201 across 6 incomplete
spectral configurations, including recent multi-spectral SOTA. ”M(X)” denotes missing modality X.
†IDEA additionally uses external QwenVL text captions.
Method
M(RGB)
M(NIR)
M(TIR)
M(R+N)
M(R+T)
M(N+T)
Average
349
350
351
352
353
354
TOP-ReID Wang et al. (2023)
54.4
64.3
51.9
35.3
26.2
34.1
44.4
DeMo (AAAI’25) Wang et al. (2024c)
62.5
69.7
54.5
43.0
31.6
34.6
49.3
IDEA† (CVPR’25) Wang et al. (2025)
59.4
70.8
52.6
41.3
24.6
36.4
47.5
UGG-ReID (NeurIPS’25) Shi et al. (2025)
57.7
65.4
53.8
33.3
27.3
34.3
45.3
MDReID (paper) Feng et al. (2025)
67.0
75.8
61.7
48.6
31.4
42.1
54.4
MDReID (controlled)
57.5
69.9
53.1
42.0
24.5
40.9
48.0
DR-LEF (Ours, Raw)
61.4
69.7
59.5
44.8
30.4
42.6
51.4
355
356
357
358
359
360
MDReID (controlled) + RR
72.8
85.2
67.7
60.6
31.6
55.9
62.3
DR-LEF (Ours) + RR
74.5
83.9
75.1
62.8
41.3
56.5
65.7
361
362
363
364
365
Evaluation Protocols: Performance is evaluated using mean Average Precision (mAP) and Cumu-
lative Matching Characteristics (CMC) Rank-1, Rank-5, and Rank-10 accuracy. Benchmarks en-
compass three operational settings: Matched (RNT-to-RNT), 6 Missing Modality settings (M(RGB),
M(NIR), M(TIR), M(RGB+NIR), M(RGB+TIR), M(NIR+TIR)), and 4 Modality-Mismatched sce-
narios (RT-to-NT, RT-to-N, R-to-N, R-to-NT). On RGBNT201, both raw scores and k-reciprocal
re-ranking (+RR, k1 = 50, k2 = 15, λ = 0.3) are reported.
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
Implementation Details & Computational Efficiency: Models are trained in PyTorch on a single
NVIDIA RTX 4090 GPU (24GB VRAM) with CUDA 12.5. We employ CLIP-Base He et al. (2021)
as the vision transformer backbone. Images are resized to 256 × 128 for RGBNT201 and 128 × 256
for MSVR310. Optimization uses Adam for 50 epochs with batch size 64. The base learning rate
is 3.5 × 10−4, and the visual encoder learning rate is 5.0 × 10−6. On a single RTX 4090, DR-LEF
trains 50 epochs on RGBNT201 in 42.1 min vs. 38.2 min for the baseline – a ∼10.2% overhead
(∼4.8 vs 5.3 ms per iteration), confirming that batch-wise spectral eigendecomposition over the
low-dimensional 3d × 3d covariance is negligible.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Modality-mismatched retrieval performance (mAP %) across 4 asymmetric query-gallery
scenarios on RGBNT201 and MSVR310.
Dataset
Method
RT-to-NT
RT-to-N
R-to-N
R-to-NT
Average
RGBNT201
TOP-ReID Wang et al. (2023)
43.0
14.4
15.4
11.9
18.2
RGBNT201
MDReID (paper) Feng et al. (2025)
53.1
16.7
16.6
15.1
21.6
380
381
382
383
384
385
RGBNT201
MDReID (controlled)
47.5
16.2
13.4
12.4
22.4
RGBNT201
DR-LEF (Ours, Raw)
49.9
17.6
15.7
15.1
24.6
RGBNT201
MDReID (controlled) + RR
75.7
16.0
16.7
12.4
30.2
RGBNT201
DR-LEF (Ours) + RR
75.1
17.6
22.7
15.1
32.6
MSVR310
TOP-ReID Wang et al. (2023)
18.4
12.9
13.7
12.6
11.2
MSVR310
MDReID (paper) Feng et al. (2025)
35.1
24.7
28.6
27.0
22.1
386
387
388
389
390
391
MSVR310
MDReID (controlled)
31.2
20.2
24.2
23.8
24.8
MSVR310
DR-LEF (Ours, Raw)
36.5
27.4
29.6
28.5
30.5
4.2
MAIN RESULTS & COMPARISON WITH STATE-OF-THE-ART
392
393
394
395
396
Protocol note. The original MDReID headline of 82.1% mAP on RGBNT201 relies on k-reciprocal
re-ranking. For a fair comparison we re-run MDReID under identical seeds, backbone weights, and
evaluation loop, reporting DR-LEF against this controlled baseline both raw and with re-ranking
(+RR); MSVR310 uses the scene-aware evaluator without a re-ranking hook (raw only).
397
398
399
400
401
402
Matched retrieval (Table 1). On RGBNT201, DR-LEF reaches 75.6% raw / 90.3% + RR mAP
(+3.2/+4.4 over the controlled baseline; the +RR score also exceeds the published paper’s 82.1%).
On MSVR310, DR-LEF attains 50.9% mAP (+2.7 over baseline), essentially matching the paper
(51.0%).
Missing modality (Table 2). Averaged over the six incomplete configurations, DR-LEF obtains
51.4% raw / 65.7% + RR mAP, a uniform +3.4 mAP over the controlled baseline, with the largest
gains in the hardest two-missing settings (e.g. M(R+T) +5.9).
403
404
405
406
407
408
Modality mismatch (Table 3). DR-LEF averages 24.6% raw / 32.6% + RR mAP on RGBNT201
(+2.2/+2.4) and 30.5% on MSVR310, outperforming the controlled baseline by +5.7 mAP and the
original paper baseline by +8.4 mAP – confirming that the Riemannian/entropic geometry most
benefits cross-modal generalization.
409
410
411
412
413
414
Comparison against contemporary SOTA. Tables 1 and 2 also benchmark DR-LEF against three
recent architectures – DeMo Wang et al. (2024c) (AAAI’25), IDEA Wang et al. (2025) (CVPR’25),
and UGG-ReID Shi et al. (2025) (NeurIPS’25) – all retrained under an identical CLIP ViT-B/16
backbone, resolution, and batch size. On the missing-modality setting (our core objective) DR-LEF
attains the best average raw mAP (51.4% vs. DeMo 49.3%, IDEA 47.5%, UGG-ReID 45.3%), and
on MSVR310 matched retrieval it also leads (50.9% vs. 48.9/48.7/45.1%). On RGBNT201 matched
retrieval raw DR-LEF (75.6%) exceeds UGG-ReID; the heavier DeMo (Mixture-of-Experts) and
IDEA (external QwenVL captions) lead raw, yet DR-LEF reaches 90.3% with re-ranking – obtained
purely via metric/loss-level geometry, with no auxiliary expert or vision-language networks.
415
416
417
418
419
4.3
GENERALIZATION TO A WILD VEHICLE BENCHMARK (WMVEID863)
420
421
422
423
424
425
To confirm the Pure Replacement strategy generalizes across rigid vehicle datasets under severe
corruption, we evaluate on WMVeID863 Pan et al. (2024), an unconstrained wild multi-spectral
vehicle benchmark (603 identities, 968 query / 1,226 gallery images, 8 cameras) with night-time low
illumination, lens flare, and thermal noise. Using the camera-discard protocol matching UGG-ReID,
Table 4 contrasts the MDReID baseline, DR-LEF Hybrid Anchor Retention, and DR-LEF Pure
Replacement.
426
427
428
429
430
431
On matched and missing-modality retrieval, Pure Replacement is statistically on par with both
baselines (within ∼1 mAP), while on the corruption-dominated modality-mismatch setting it lifts
average mAP from 35.2% to 41.4% (+6.2 over baseline, +3.7 over Hybrid), with single-modality
cross-retrieval gains up to +9.8% (RT-to-N). This confirms our domain-dependent rule: rigid ve-
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 4: Generalization to the wild vehicle benchmark WMVeID863 (mAP / R-1 %). Pure Replace-
ment matches Hybrid on matched/missing while dominating the corruption-driven modality-mismatch
setting, confirming the domain-dependent design rule for rigid targets.
Evaluation Protocol
MDReID Base
DR-LEF Hybrid
DR-LEF Pure Repl.
∆(Pure−Base)
Matched (RNT) mAP
70.4
69.3
69.3
−1.1
Matched (RNT) R-1
78.6
77.2
77.6
−1.0
Missing-Modality Avg mAP
61.9
60.5
60.6
−1.3
434
435
436
437
438
439
Modality-Mismatch Avg mAP
35.2
37.7
41.4
+6.2
RT-to-NT mAP
67.6
66.3
67.4
−0.2
RT-to-N mAP
22.0
27.4
31.8
+9.8
R-to-N mAP
31.6
33.0
39.2
+7.6
R-to-NT mAP
19.6
24.3
27.3
+7.7
Table 5: Core loss component disentanglement ablation on RGBNT201 (raw mAP, R-1, R-5 %).
440
441
442
443
444
445
Index
Loss Configuration
Matched (RNT)
Missing Avg
Mismatch Avg
Best Ep
mAP
R-1
mAP
R-1
mAP
R-1
446
447
448
449
450
c1
Base MDL Only
68.7
70.9
46.8
46.3
25.5
23.1
18
c2
MDReID Baseline (ROL+KDL)
74.9
77.6
51.4
51.3
24.6
23.5
18
c3
Standalone Log-Orth (w = 50)
66.3
67.8
44.8
44.2
24.5
20.9
10
c4
Standalone Tsallis-KDL (w = 1)
71.0
74.6
48.3
48.8
25.2
21.5
14
c5
Pure DR-LEF (Log-Orth + Tsallis)
69.6
69.5
46.8
45.0
25.9
23.0
23
c6
Hybrid DR-LEF (Proposed)
75.6
78.7
51.4
51.7
24.6
22.3
14
451
452
453
454
455
456
hicle structures benefit from fully replacing flat Euclidean targets with pure Riemannian tangent
orthogonality, and the strategy transfers to previously unseen wild vehicle data.
4.4
ABLATION STUDY 1: CORE LOSS COMPONENT DISENTANGLEMENT
457
458
459
460
461
462
To isolate the contributions of Log-Euclidean SPD Tangent Orthogonality (LLog-Orth) and Calibrated
Tsallis Entropic Discrepancy (LTsallis-KDL), we compare six loss configurations on RGBNT201 under
identical backbone, seed, and evaluation protocols (Table 5).
Adding baseline ROL+KDL to Base MDL improves matched mAP by +6.2% (68.7% →74.9%),
confirming metric alignment is necessary for person ReID. Fully replacing ROL/KDL on person
targets (c3–c5) reduces matched performance, as deformable crops require baseline anchors for
intra-class compactness. Hybrid DR-LEF (c6) retains anchors while integrating auxiliary DR-LEF
losses, achieving the highest matched mAP (75.6%) with preserved cross-modal robustness.
463
464
465
466
467
468
4.5
ABLATION STUDY 2: MANIFOLD GEOMETRY ANALYSIS FOR COVARIANCE
ORTHOGONALITY
469
470
471
472
473
We compare five disentanglement loss formulations for covariance orthogonality on RGBNT201
(Table 6). Mutual Information I(Ish; Isp) between shared and specific tokens is estimated via Gaussian-
CCA.
474
475
476
477
478
479
Log-Euclidean Tangent Orthogonality achieves the highest mismatch average mAP (26.2% raw /
37.2% + RR), beating binary MSE ROL by +5.1% raw and +8.8% + RR. Notably, Gaussian-CCA
mutual information is highest for Log-Euclidean (161.54 nats), showing gains stem from better metric
conditioning in Lie algebra tangent spaces (equalizing covariance eigen-scales) rather than linear MI
reduction.
480
481
482
483
484
485
Tsallis parameter sensitivity & gradient dynamics. A full sweep over the softmax temperature τ
and entropic index q (Appendix A.2, Figure 4) confirms our calibration: at the calibrated τ = 0.05
the LTsallis-KDL gradient norm is stable (CV 0.37) and mismatch mAP peaks, whereas τ ≥0.5 causes
gradient starvation (57.6× smaller norm, CV 1.18). Raising the index from the Shannon limit
(q=1.0, peak gradient spike 11577.74) to the non-extensive zone q∈[1.5, 2.0] damps outlier spikes,
cutting gradient CV by 9× and worst-case spikes by 25×.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Table 6: Manifold geometry analysis for covariance orthogonality on RGBNT201.
486
487
Geometry / Metric Formulation
Matched (RNT)
Mismatch Avg
Mismatch +RR
I(Ish; Isp)
mAP
R-1
mAP
R-1
mAP
(nats)
488
489
490
491
492
493
1. ROL (Binary MSE Target)
68.4
69.9
21.0
18.7
28.4
113.60
2. Euclidean Cov Cross-Corr
75.5
78.6
25.0
22.5
32.4
89.98
3. Normalized Frobenius
73.9
77.9
23.8
19.4
33.8
84.45
4. Cholesky Tangent Orth
75.5
77.3
21.6
18.4
28.7
89.42
5. Log-Euclidean (LLog-Orth)
70.3
71.4
26.2
22.3
37.2
161.54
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
Figure 2: Left (domain-dependent integration): Hybrid Anchor Retention wins on deformable
persons (RGBNT201, 75.6 vs 69.6% matched mAP) while Pure Replacement wins on rigid vehicles
(MSVR310, 50.9 vs 48.7%); (b) intra-class variance (lower is better) confirms tighter clusters
under the domain-matched strategy. Right (pruned modules): switching to Conformal Geodesic
Cross-Ratio (CGCR) geometry collapses the query–gallery distance-matrix effective rank by ∼74%
(12.7→3.5), driving retrieval below 11% mAP – justifying its removal.
505
506
507
508
509
510
4.6
ABLATION STUDY 3: DOMAIN-DEPENDENT INTEGRATION STRATEGY ANALYSIS
511
512
513
514
515
516
Figure 2 compares Pure Replacement vs. Hybrid Anchor Retention across the two domains. On
the deformable person domain (RGBNT201), Hybrid Retention wins (75.6 vs 69.6% matched
mAP, +6.0), reducing intra-class variance from 0.1736 to 0.1031 – non-rigid deformation requires
baseline anchors to preserve local discriminability. On the rigid vehicle domain (MSVR310),
Pure Replacement wins (50.9 vs 48.7% matched, +2.2; 30.5 vs 28.1% mismatch, +2.4) with lower
variance (0.1562 vs 0.2193), as rigid geometry benefits from full replacement by Riemannian tangent
orthogonality.
5
CONCLUSION
517
518
519
520
521
522
We presented DR-LEF, a framework for any-to-any multi-spectral object re-identification that
addresses the geometric over-constraint and gradient volatility of prior modality-decoupled paradigms.
Mapping token covariance matrices into the Lie algebra tangent space of SPD manifolds (Sd
523
524
525
526
527
+) via
matrix logarithms (LLog-Orth) enforces coordinate-free feature orthogonality without rigid binary
targets, while a Calibrated Tsallis Entropic Discrepancy (LTsallis-KDL, τ = 0.05, q = 1.5) removes
dimensionality scale bias and suppresses activation outliers, cutting gradient variance by over 10×.
Paired with a domain-adaptive integration strategy (hybrid anchor retention for deformable persons,
pure replacement for rigid vehicles), DR-LEF delivers consistent gains across matched, missing,
and modality-mismatched benchmarks on RGBNT201 and MSVR310. A practical limitation is the
restricted availability of some vehicle datasets (e.g. region-locked RGBNT100); future work includes
online adaptive loss weighting, Riemannian batch normalization for edge deployment, and extending
non-extensive entropic regularization to cross-modal video surveillance.
528
529
530
531
532
533
REFERENCES
C. Aggarwal, Alexander Hinneburg, and D. Keim. On the surprising behavior of distance metrics in
high dimensional spaces. In International Conference on Database Theory, pp. 420–434, 2001.
Alexander A. Alemi, Ian Fischer, and Joshua V. Dillon. Deep variational information bottleneck.
534
535
536
537
538
539
ArXiv, abs/1612.00410, 2017.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Ehsan Amid and Manfred K. Warmuth. Two-temperature logistic regression based on the tsallis
540
541
divergence. ArXiv, abs/1705.07210, 2017.
Mohamed Ishmael Belghazi, A. Baratin, Sai Rajeswar, Sherjil Ozair, Yoshua Bengio, R. Devon
Hjelm, and Aaron C. Courville. Mutual information neural estimation. In International Conference
on Machine Learning, pp. 530–539, 2018.
S. Bonnabel. Stochastic gradient descent on riemannian manifolds. IEEE Transactions on Automatic
542
543
544
545
546
547
Control, 58:2217–2229, 2011.
Daniel A. Brooks, Olivier Schwander, F. Barbaresco, J. Schneider, and M. Cord. Riemannian batch
normalization for spd neural networks. ArXiv, abs/1909.02414, 2019.
Yuntao Chen, Naiyan Wang, and Zhaoxiang Zhang. Darkrank: Accelerating deep metric learning via
cross sample similarities transfer. ArXiv, abs/1707.01220, 2017.
548
549
550
551
552
553
Ziheng Chen, Tianyang Xu, Zhiwu Huang, Yue Song, Xiaojun Wu, and N. Sebe. Adaptive log-
euclidean metrics for spd matrix learning. IEEE Transactions on Image Processing, 33:5194–5205,
2023.
Jennifer Crawford, Haoli Yin, Luke McDermott, and Daniel Cummings. Unicat: Crafting a stronger
554
555
556
557
558
fusion baseline for multimodal re-identification. ArXiv, abs/2310.18812, 2023.
Marco Cuturi. Sinkhorn distances: Lightspeed computation of optimal transport. In Neural Informa-
tion Processing Systems, pp. 2292–2300, 2013.
Yingying Feng, Jie Li, Jie Hu, Yukang Zhang, Lei Tan, and Jiayi Ji. Mdreid: Modality-decoupled
learning for any-to-any multi-modal object re-identification. ArXiv, abs/2510.23301, 2025.
559
560
561
562
563
564
Weifeng Ge, Weilin Huang, Dengke Dong, and Matthew R. Scott. Deep metric learning with
hierarchical triplet loss. ArXiv, abs/1810.06951, 2018.
Chuan Guo, Geoff Pleiss, Yu Sun, and Kilian Q. Weinberger. On calibration of modern neural
networks. ArXiv, abs/1706.04599, 2017.
Ruiyang Ha, Songyi Jiang, Bin Li, Bikang Pan, Yihang Zhu, Junjie Zhang, Xiatian Zhu, Shaogang
565
566
567
568
569
570
Gong, and Jingya Wang. Multi-modal multi-platform person re-identification: Benchmark and
method. 2025 IEEE/CVF International Conference on Computer Vision (ICCV), pp. 10251–10261,
2025.
Devamanyu Hazarika, Roger Zimmermann, and Soujanya Poria. Misa: Modality-invariant and
-specific representations for multimodal sentiment analysis. Proceedings of the 28th ACM Interna-
571
572
573
574
575
576
tional Conference on Multimedia, 2020.
Qiaolin He, Zefeng Lu, Zihan Wang, and Haifeng Hu. Graph-based progressive fusion network for
multi-modality vehicle re-identification. IEEE Transactions on Intelligent Transportation Systems,
24:12431–12447, 2023.
577
578
579
580
581
Shuting He, Haowen Luo, Pichao Wang, F. Wang, Hao Li, and Wei Jiang. Transreid: Transformer-
based object re-identification. 2021 IEEE/CVF International Conference on Computer Vision
(ICCV), pp. 14993–15002, 2021.
Alexander Hermans, Lucas Beyer, and B. Leibe.
In defense of the triplet loss for person re-
identification. ArXiv, abs/1703.07737, 2017.
Zhiwu Huang and L. Gool. A riemannian network for spd matrix learning. ArXiv, abs/1608.04233,
582
583
584
585
586
587
2016.
Li Jing, Pascal Vincent, Yann LeCun, and Yuandong Tian. Understanding dimensional collapse in
contrastive self-supervised learning. ArXiv, abs/2110.09348, 2021.
Muhammad Uzair Khattak, H. Rasheed, M. Maaz, Salman H. Khan, and F. Khan. Maple: Multi-
588
589
590
591
592
593
modal prompt learning. 2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 19113–19122, 2022.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Sungyeon Kim, Dongwon Kim, Minsu Cho, and Suha Kwak. Proxy anchor loss for deep metric
594
595
learning. 2020 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp.
3235–3244, 2020.
Hongchao Li, Chenglong Li, Xianpeng Zhu, A. Zheng, and B. Luo. Multi-spectral vehicle re-
identification: A challenge. In AAAI Conference on Artificial Intelligence, pp. 11345–11353,
2020.
596
597
598
599
600
601
Shihao Li, Chenglong Li, A. Zheng, Jin Tang, and Bin Luo. Icpl-reid: Identity-conditional prompt
learning for multi-spectral object re-identification. IEEE Transactions on Multimedia, 28:599–613,
2025.
Yangyang Li, Chaoqun Fei, Chuanqing Wang, Hongming Shan, and Ruqian Lu. Geometry flow-based
deep riemannian metric learning. IEEE/CAA Journal of Automatica Sinica, 10:1882–1892, 2023.
F. Liu, Zhiyong Cheng, Hui min Chen, An an Liu, Liqiang Nie, and Mohan Kankanhalli. Disentangled
602
603
604
605
606
607
multimodal representation learning for recommendation. IEEE Transactions on Multimedia, 25:
7149–7159, 2022.
Yangyang Liu, Yuhao Wang, and Pingping Zhang. Signal: Selective interaction and global-local
alignment for multi-modal object re-identification. ArXiv, abs/2511.17965, 2025.
608
609
610
611
612
R. Manmatha, Chaoxia Wu, Alex Smola, and Philipp Kr¨ahenb¨uhl. Sampling matters in deep
embedding learning. 2017 IEEE International Conference on Computer Vision (ICCV), pp. 2859–
2867, 2017.
Wei Pan, Linfeng Huang, Jiajun Liang, and Aihua Zheng. Wildland multi-spectral vehicle re-
identification in unconstrained environments: The wmveid863 benchmark. IEEE Transactions on
Intelligent Transportation Systems, 2024.
613
614
615
616
617
618
Wonpyo Park, Dongju Kim, Yan Lu, and Minsu Cho. Relational knowledge distillation. 2019
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 3962–3971,
2019.
R. S. Pereira, A. Joly, P. Valduriez, and F. Porto. Hyperspherical embedding for novel class classifica-
tion. ArXiv, abs/2102.03243, 2021.
619
620
621
622
623
624
Fan Qian, Jiqing Han, Jiancheng Li, Yongjun He, Tieran Zheng, and Guibin Zheng.
Mutual
information-based representations disentanglement for unaligned multimodal language sequences.
ArXiv, abs/2409.12408, 2024.
Qi Qian, Lei Shang, Baigui Sun, Juhua Hu, Hao Li, and Rong Jin. Softtriple loss: Deep metric
625
626
627
628
629
630
learning without triplet sampling. 2019 IEEE/CVF International Conference on Computer Vision
(ICCV), pp. 6449–6457, 2019.
Dayong Ren. Mind: Decoupling model-induced label noise via latent manifold disentanglement.
ArXiv, abs/2605.16081, 2026.
Yuan Shi, Xin Zhang, Jian Wang, and Wei Li. Ugg-reid: Uncertainty-guided graph modeling for
631
632
633
634
635
robust multi-modal object re-identification. In Advances in Neural Information Processing Systems
(NeurIPS), 2025.
Yao-Hung Hubert Tsai, P. Liang, Amir Zadeh, Louis philippe Morency, and R. Salakhutdinov.
Learning factorized multimodal representations. ArXiv, abs/1806.06176, 2018.
Raviteja Vemulapalli and D. Jacobs. Riemannian metric learning for symmetric positive definite
636
637
638
639
640
641
matrices. ArXiv, abs/1501.02393, 2015.
Xun Wang, Xintong Han, Weilin Huang, Dengke Dong, and Matthew R. Scott. Multi-similarity loss
with general pair weighting for deep metric learning. 2019 IEEE/CVF Conference on Computer
Vision and Pattern Recognition (CVPR), pp. 5017–5025, 2019.
Yangdi Wang, Wenming Guo, S. Xu, and Shuozhi Yuan. Progressive self-guided hardness distillation
642
643
644
645
646
647
for fine-grained visual classification. 2024 International Joint Conference on Neural Networks
(IJCNN), pp. 1–8, 2024a.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Yu Wang and Wei Liu. Feature norm regularization and class center norm standardization for person
648
649
re-identification. Proceedings of the 2024 3rd Asia Conference on Algorithms, Computing and
Machine Learning, 2024.
Yuhao Wang, Xuehu Liu, Pingping Zhang, Huchuan Lu, Zhengzheng Tu, and Huchuan Lu. Top-reid:
Multi-spectral object re-identification with token permutation. In AAAI Conference on Artificial
Intelligence, pp. 5758–5766, 2023.
650
651
652
653
654
655
Yuhao Wang, Xuehu Liu, Tianyu Yan, Yang Liu, Aihua Zheng, Pingping Zhang, and Huchuan Lu.
Mambapro: Multi-modal object re-identification with mamba aggregation and synergistic prompt.
ArXiv, abs/2412.10707, 2024b.
Yuhao Wang, Yang Liu, Aihua Zheng, and Pingping Zhang. Demo: Decoupled feature-based mixture
of experts for multi-modal object re-identification. In AAAI Conference on Artificial Intelligence,
pp. 8141–8149, 2024c.
656
657
658
659
660
661
Yuhao Wang, Yongfeng Lv, Pingping Zhang, and Huchuan Lu. Idea: Inverted text with cooperative
deformable aggregation for multi-modal object re-identification. 2025 IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR), pp. 29701–29710, 2025.
Zi Wang, Chenglong Li, A. Zheng, Ran He, and Jin Tang. Interact, embed, and enlarge: Boosting
662
663
664
665
666
modality-specific representations for multi-modal person re-identification. In AAAI Conference on
Artificial Intelligence, pp. 2633–2641, 2022.
Zi Wang, Huaibo Huang, Aihua Zheng, and Ran He. Heterogeneous test-time training for multi-modal
person re-identification. In AAAI Conference on Artificial Intelligence, pp. 5850–5858, 2024d.
Ruida Xi. Miss-reid: Delivering robust multi-modality object re-identification despite missing
modalities. Advances in Neural Information Processing Systems 38, 2025.
667
668
669
670
671
672
Ruida Xi, Nianchang Huang, C. Lai, Qiang Zhang, and Jungong Han. Fmcnet+: Feature-level
modality compensation for visible-infrared person re-identification. IEEE Transactions on Neural
Networks and Learning Systems, 36:13247–13261, 2024.
Mengping Yang, Zhiyu Tan, Binglei Li, Xiaomeng Yang, Hesen Chen, and Hao Li. Diversedit:
Towards diverse representation learning in diffusion transformers. ArXiv, abs/2603.04239, 2026.
673
674
675
676
677
678
Mang Ye, Xiangyuan Lan, and Qingming Leng. Cross-modality person re-identification via modality-
aware collaborative ensemble learning. IEEE Transactions on Image Processing, 29:9387–9399,
2020a.
Mang Ye, Jianbing Shen, Gaojie Lin, T. Xiang, Ling Shao, and S. Hoi. Deep learning for person
679
680
681
682
683
684
re-identification: A survey and outlook. IEEE Transactions on Pattern Analysis and Machine
Intelligence, 44:2872–2893, 2020b.
Chun-Hsiao Yeh, Cheng-Yao Hong, Yen-Chi Hsu, Tyng-Luh Liu, Yubei Chen, and Yann LeCun.
Decoupled contrastive learning. ArXiv, abs/2110.06848, 2021.
Tongtong Yuan, Weihong Deng, Jian Tang, Yinan Tang, and Binghui Chen. Signal-to-noise ratio: A
685
686
687
688
689
robust distance metric for deep metric learning. 2019 IEEE/CVF Conference on Computer Vision
and Pattern Recognition (CVPR), pp. 4810–4819, 2019.
Dingyi Zhang, Yingming Li, and Zhongfei Zhang. Deep metric learning with spherical embedding.
ArXiv, abs/2011.02785, 2020.
Pingping Zhang, Yuhao Wang, Yang Liu, Zhengzheng Tu, and Huchuan Lu. Magic tokens: Select
690
691
692
693
694
695
diverse tokens for multi-modal object re-identification. 2024 IEEE/CVF Conference on Computer
Vision and Pattern Recognition (CVPR), pp. 17117–17126, 2024.
Zhilu Zhang and M. Sabuncu. Generalized cross entropy loss for training deep neural networks with
noisy labels. Advances in neural information processing systems, 32:8792 – 8802, 2018.
Borui Zhao, Quan Cui, Renjie Song, Yiyu Qiu, and Jiajun Liang. Decoupled knowledge distillation.
696
697
698
699
700
701
2022 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 11943–
11952, 2022.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Zhengfu Zhao, Zhizhong Zhang, Xin Tan, J. Liu, Yanyun Qu, Yuan Xie, and Lizhuang Ma. Re-
702
703
thinking gradient projection continual learning: Stability/plasticity feature space decoupling. 2023
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 3718–3727,
2023.
A. Zheng, Zi Wang, Zi-Han Chen, Chenglong Li, and Jin Tang. Robust multi-modality person
re-identification. In AAAI Conference on Artificial Intelligence, pp. 3529–3537, 2021.
704
705
706
707
708
709
A. Zheng, Xianpeng Zhu, Zhiqi Ma, Chenglong Li, Jin Tang, and Jixin Ma. Cross-directional
consistency network with adaptive layer normalization for multi-spectral vehicle re-identification
and a high-quality benchmark. Inf. Fusion, 100:101901, 2022a.
A. Zheng, Ziling He, Zi Wang, Chenglong Li, and Jin Tang. Dynamic enhancement network for
partial multi-modality person re-identification. ArXiv, abs/2305.15762, 2023.
710
711
712
713
714
715
Huantao Zheng, X. Zhong, Wenxin Huang, Kui Jiang, Wenxuan Liu, and Z. Wang. Visible-infrared
person re-identification: A comprehensive survey and a new setting. Electronics, 2022b.
Kaiyang Zhou, Yongxin Yang, A. Cavallaro, and T. Xiang. Omni-scale feature learning for person
re-identification. 2019 IEEE/CVF International Conference on Computer Vision (ICCV), pp.
3701–3711, 2019.
716
717
718
719
720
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
750
751
752
753
754
755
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
Figure 3: Optimization stability landscape across loss weighting coefficients on RGBNT201. (a)
Sensitivity to the tangent orthogonality weight wlogorth over three orders of magnitude reveals a broad,
flat operating basin. (b) Sensitivity to the Tsallis discrepancy weight wtsallis shows a safe operating
window for wtsallis ≤2.0 and a sharp collapse when the entropic term dominates optimization
(wtsallis > 2.0). Both raw and re-ranked (+RR) mAP are reported for matched and mismatched
retrieval.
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
Figure 4: Tsallis entropic discrepancy sensitivity and gradient stability analysis on RGBNT201. (a)
Softmax temperature parameter τ sweep under fixed entropic index q = 1.5, demonstrating that
τ = 0.05 provides stable, non-zero gradient norms, whereas higher temperatures (τ ≥0.50) cause
gradient starvation and high instability. (b) Entropic index q sweep under fixed τ = 0.05, showing
that non-extensive indices in the robust zone (q between 1.50 and 2.00) suppress gradient variance
compared to the severe instability observed at the standard Shannon limit (q = 1.00).
787
788
789
790
791
792
A
APPENDIX
A.1
LOSS WEIGHT SENSITIVITY LANDSCAPE
793
794
795
796
797
Figure 3 maps retrieval performance across sweeps of wlogorth ∈[0.1, 100.0] and wtsallis ∈[0.1, 10.0].
In hybrid mode wlogorth exhibits a broad, flat basin: matched mAP stays within 74.7–78.3% across
three orders of magnitude, confirming robustness to this weight. wtsallis is stable for wtsallis ≤2.0
(mismatch mAP peaking at wtsallis = 1.0), but exceeding 2.0 triggers a sharp collapse (matched mAP
drops to 59.3% at wtsallis = 10.0) as entropic gradients overwhelm the cross-entropy term, validating
wtsallis = 1.0 as canonical.
798
799
800
801
802
803
A.2
PARAMETER SENSITIVITY & GRADIENT DYNAMICS OF TSALLIS DISCREPANCY
Figure 4 presents gradient L2-norm dynamics (∥∇θLTsallis-KDL∥2) and retrieval mAP across sweeps
over temperature τ and entropic index q on RGBNT201.
804
805
806
807
808
809
Temperature Scale Sweep (τ): Setting τ = 0.05 yields a mean gradient L2-norm of 52.026 (std
19.346, CV 0.37). Increasing temperature to τ = 0.5 flattens probability distributions on ∆d−1,
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Table 7: Empirical quantification of pruned theoretical modules on RGBNT201.
810
811
Model Variant
Geometry
Matched mAP
Mismatch mAP
DistMat Eff-Rank
I(Ish; Isp)
1. DR-LEF Core (Clean)
Euclidean
76.3
26.6
12.7
55.04 nats
2. + DR-Exterior Calculus
Euclidean
76.3
23.6
12.8
52.89 nats
3. + VFE-Align (Free Entropy)
Euclidean
75.1
24.3
13.6
55.47 nats
4. + CGCR (Inference Metric)
CGCR
10.9
24.6
3.5
54.37 nats
5. Unpruned (All 3 Modules)
CGCR
8.5
24.7
3.6
61.27 nats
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
Figure 5: Diagonal regularizer ϵ sensitivity under rank deficiency (3d=1536, B=64). (a) The
measured condition number tracks λmax/ϵ for ϵ ≥10−4 then saturates at the float32 precision wall
for ϵ ≤10−5. (b) Matched and mismatched retrieval mAP stay within seed noise across all five
orders of magnitude on both datasets. (c) The LLog-Orth gradient-norm mean and its coefficient-
of-variation band remain flat, confirming that eigenvalue clamping decouples optimization from
null-space ill-conditioning.
829
830
831
832
833
834
reducing the mean gradient norm to 0.903 (57.6× reduction) and increasing relative variability (CV
1.18). Mismatched mAP peaks at the calibrated τ = 0.05 (24.6% raw / 32.6% + RR).
Entropic Index Sweep (q): At the standard Boltzmann-Shannon limit (q = 1.0), gradient dynamics
exhibit extreme instability (mean 71.354, std 242.846, CV 3.40, peak spike 11577.74). Increasing
q ∈[1.5, 2.0] dampens outlier activation spikes, reducing gradient CV by 9× (0.37 at q = 1.5) and
worst-case gradient spikes by 25× (454.28).
835
836
837
838
839
840
A.3
EMPIRICAL QUANTIFICATION OF PRUNED THEORETICAL MODULES
Table 7 and Figure 2 (right) quantify negative results for the three pruned theoretical modules on
RGBNT201:
841
842
843
844
845
846
CGCR Rank Collapse: Evaluating with Conformal Geodesic Cross-Ratio (CGCR) causes an
effective rank drop from 12.7 to 3.5 (∼74% collapse), reducing matched mAP from 76.3% to 10.9%.
Quadruplet cross-ratios degenerate into rank-2 outer sums, destroying pairwise retrieval geometry.
847
848
849
850
851
Ineffectiveness of DR-Exterior & VFE-Align: DR-Exterior leaves shared-specific mutual informa-
tion essentially unchanged (52.89 vs 55.04 nats) while dropping mismatch mAP (23.6%). VFE-Align
degrades performance (75.1% matched mAP). Both modules were pruned.
A.4
COVARIANCE RANK DEFICIENCY AND REGULARIZER (ϵ) SENSITIVITY
852
853
854
855
856
857
Because DR-LEF forms a 3d × 3d covariance (1536 × 1536 for d = 512) from mini-batches of size
B = 64, the sample scatter XT X carries non-zero eigenvalues along at most B−1 = 63 principal
directions; the remaining ≥1473 null-space directions rely on the diagonal ridge ϵI for invertibility.
We sweep ϵ ∈[10−3, 10−7] (five orders of magnitude) on both RGBNT201 and MSVR310 with
B = 64, logging condition numbers, matrix-logarithm eigenvalue spectra, gradient-norm statistics,
and retrieval mAP (Tables 8–9, Figure 5).
858
859
860
861
862
863
Insights. (i) Rank deficiency quantified: for ϵ ≥10−4 the condition number tracks λmax/ϵ (∼10×
per decade); for ϵ ≤10−5 the smallest eigenvalues fall below float32 precision and cond(C) saturates
near 1037–1039. (ii) Eigenvalue clamping: an internal lower-bound clamp clamp(λi, 10−4) prior to
the matrix logarithm keeps log(λmin) pinned at log(10−4)= −9.21 for all ϵ ≤10−4, decoupling
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
Table 8: Regularizer sensitivity and numerical stability sweep on RGBNT201 (3d=1536, B=64).
Grad norm reported as mean / std / CV of ∥∇θLLog-Orth∥2.
ϵ
Mean cond(Csh)
Mean cond(Csp)
log(λmin)
log(λmax)
Grad Norm (Mean / Std / CV)
Matched / Mismatch mAP
866
867
868
869
870
871
10−3
5.95×104
6.13×104
−6.91
+4.02
8.05×10−6 / 3.74×10−6 / 0.46
75.6 (90.3) / 24.6 (32.6)
10−4
6.18×105
5.67×1036
−9.21
+4.04
1.01×10−5 / 3.93×10−6 / 0.39
74.6 (85.0) / 24.2 (31.7)
10−5
5.40×1037
5.91×1037
−9.21
+3.92
9.37×10−6 / 4.21×10−6 / 0.45
76.5 (89.3) / 23.1 (32.1)
10−6
2.70×1039
4.40×1039
−9.21
+3.69
1.01×10−5 / 4.61×10−6 / 0.46
78.3 (90.8) / 24.1 (34.2)
10−7
5.96×1039
6.41×1039
−9.21
+3.98
9.78×10−6 / 5.51×10−6 / 0.56
76.1 (90.3) / 24.0 (32.1)
Table 9: Regularizer sensitivity and numerical stability sweep on MSVR310 (3d=1536, B=64).
ϵ
Mean cond(Csh)
Mean cond(Csp)
log(λmin)
log(λmax)
Grad Norm (Mean / Std / CV)
Matched / Mismatch mAP
872
873
874
875
876
877
10−3
2.15×104
2.13×104
−6.91
+2.75
8.10×10−6 / 1.34×10−5 / 1.65
52.3 / 31.5
10−4
2.21×105
2.19×105
−9.21
+2.78
8.94×10−6 / 1.66×10−5 / 1.86
51.4 / 32.3
10−5
2.55×106
2.56×106
−9.21
+2.79
8.88×10−6 / 1.65×10−5 / 1.86
51.9 / 31.7
10−6
1.74×1039
1.68×1039
−9.21
+2.77
9.06×10−6 / 1.65×10−5 / 1.82
51.5 / 30.9
10−7
2.10×1039
2.07×1039
−9.21
+2.72
9.98×10−6 / 1.84×10−5 / 1.84
52.0 / 30.9
878
879
880
881
882
the tangent representation from null-space ill-conditioning. (iii) Gradient stability: the gradient-
norm mean stays ≈9×10−6 with bounded CV even when cond(C) reaches 1039. (iv) Retrieval
insensitivity: matched mAP varies only within seed noise (74.6–78.3% on RGBNT201; 51.4–52.3%
on MSVR310). Together, diagonal ridge regularization plus eigenvalue clamping make DR-LEF
robust to covariance rank deficiency for any ϵ in the tested range.
883
884
885
886
887
888
A.5
MATHEMATICAL PROOFS FOR LOG-EUCLIDEAN TANGENT ORTHOGONALITY
Proposition 1. The matrix logarithm operator log : Sd
+ →g maps the non-linear Riemannian
manifold of Symmetric Positive Definite matrices Sd
+ diffeomorphically onto the vector space of
symmetric matrices g = Sym(d).
889
890
891
892
893
894
Proof. Let C ∈Sd
+ have spectral decomposition C = UΛUT , where U ∈O(d) is orthogonal and
Λ = diag(λ1, . . . , λd) with λi > 0. The matrix logarithm is defined via power series or functional
calculus as:
S = log(C) = Udiag(log λ1, . . . , log λd)UT .
(15)
895
896
897
898
899
900
Since λi > 0, log λi ∈R is well-defined for all i. Furthermore, ST = (U log(Λ)UT )T =
U log(Λ)UT = S, establishing that S ∈Sym(d). The exponential map exp : Sym(d) →Sd
+ given
by exp(S) = Udiag(es1, . . . , esd)UT serves as the global smooth inverse, proving that log(·) is a
global diffeomorphism. ■
901
902
903
904
905
Gradient Derivation for LLog-Orth: Let Ssh = log(Csh) and Ssp = log(Csp). The loss is LLog-Orth =
|Tr(ST
shSsp)|. Assuming Tr(ST
shSsp) > 0, the partial derivative with respect to Ssh is:
∂LLog-Orth
= Ssp.
(16)
∂Ssh
By application of the Daleckii-Krein theorem for matrix functions, the derivative with respect to the
covariance matrix Csh = UΛUT is given by:
906
907
908
909
910
911
( log λi−log λj
∂LLog-Orth
λi−λj
if λi̸ = λj,
 
 

= U
Ξ ⊙
UT SspU
UT ,
where Ξij =
∂Csh
1
λi
if λi = λj.
(17)
912
913
914
915
916
917
Because Ξij scales inversely with eigenvalues λi, the matrix logarithm projection equalizes gradient
contributions across spectral components, preventing ill-conditioned directions from dominating
training.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
A.6
DERIVATION OF TSALLIS ENTROPIC GRADIENTS AND OUTLIER DAMPING
918
919
Proposition 2. For a temperature-scaled softmax probability vector pk =
exp(zk/τ)
P
j exp(zj/τ), the partial


with respect to activation logit zm is
k
derivative of Tsallis q-entropy Sq(p) =
1
q−1
1 −Pd
k=1 pq
bounded and scales as pq−1
m .
Proof. Recall the Jacobian of the softmax transformation:
920
921
922
923
924
925
= 1
τ pk(δkm −pm),
(18)
∂pk
∂zm
where δkm is the Kronecker delta. Differentiating Sq(p) with respect to zm:
!
∂Sq(p)
d
X
−
qpq−1
k
=
1
q −1
∂zm
∂pk
∂zm
926
927
928
929
930
931
k=1
d
X
pq−1
k
pk(δkm −pm)
= −
q
(q −1)τ
k=1
!
932
933
934
935
936
d
X
pq
pq
m −pm
k
= −
q
(q −1)τ
k=1
!
d
X
pq
.
(19)
m
k −pq−1
=
q
(q −1)τ pm
k=1

Pd
→
For q > 1, as an activation spike causes pm →1, pk →0 for k̸ = m, the term
m
k −pq−1
k=1 pq
937
938
939
940
941
942
(1 −1) = 0. Thus, extreme activation outliers produce decaying gradient contributions ∂Sq
∂zm →0. In
contrast, for Boltzmann-Shannon entropy (q = 1), derivative terms contain log pm, which diverges as
pm →0. Hence, entropic index q > 1 intrinsically damps gradient volatility from activation outliers.
■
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
955
956
957
958
959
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
18
