# Interpretability_CP-GRASSMANN

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Interpretability）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Interpretability_CP-GRASSMANN.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CP-GRASSMANN: COUNTERFACTUAL-FREE CIR-
CUIT DISCOVERY VIA FLOW-MATCHING TRAJECTO-
RIES AND CP-TENSOR FACTORIZATION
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
Mechanistic interpretability aims to isolate sparse functional subgraphs (circuits)
explaining speciﬁc capabilities in Large Language Models (LLMs). However, cur-
rent neuron-level circuit discovery techniques face severe structural bottlenecks:
greedy single-neuron attribution that fails to capture non-linear multi-neuron gat-
ing logic, strict dependency on explicit hand-crafted counterfactual prompt pairs
(x′), unphysical off-manifold linear path integration, representation asymmetry
across attention and MLP subcomponents, and target-logit metric instability dur-
ing multi-hop reasoning. To overcome these limitations without relying on lossy,
high-overhead Sparse Autoencoders (SAEs), we propose CP-GRASSMANN,
a counterfactual-free, zero-reconstruction-error circuit tracing framework built
upon four core mathematical pillars: (1) Polar Energy-Basis Factorization (PE-
Basis) for attention heads; (2) Continuous Flow-Matching Activation Trajecto-
ries (CFM-Path) and retrieved on-manifold contrastive anchors; (3) CP-Tensor
Gradient Factorization (CP-Synergy) for higher-order interaction tensors; and (4)
Grassmannian Subspace Curvature Shift Metric (mGSC). On Meta-Llama-3.1-8B
across the complete Subject-Verb Agreement (SVA) benchmark (simple, rc,
within rc, nounpp), CP-GRASSMANN achieves target faithfulness (F ≥
0.8) with an average of only ∼101 MLP neurons in a counterfactual-free setting,
outperforming recent circuit-discovery baselines ACDC (∼388 nodes), EAP-GP
(∼308 nodes), Edge Pruning (∼85,098 nodes), RelP (∼144 nodes), and Inte-
grated Gradients (∼245 nodes), while preserving a 100× node sparsity advantage
over MLP output bases. Through controlled experiments, we further establish the
operating regime of each component: static anchor retrieval and continuous ﬂow-
matching (CFM) paths are complementary (structured vs. unstructured tasks), and
ﬁrst-order attribution is the quantitatively sufﬁcient default for empirical circuit
discovery.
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
Mechanistic interpretability aims to reverse-engineer the computational structures and subnetwork
circuits inside Large Language Models (LLMs) to explain how complex behaviors emerge from raw
parameter weights (Wang et al., 2022; Olsson et al., 2022; Meng et al., 2022; Dubey et al., 2024).
Understanding these internal mechanisms is vital for ensuring AI safety, alignment, and reliability in
real-world deployments. Standard approaches to circuit localization heavily rely on causal interven-
tions, such as activation patching (Heimersheim & Nanda, 2024; Pearl, 2001; Mueller et al., 2025),
or gradient-based path attribution techniques, such as Integrated Gradients (IG) (Sundararajan et al.,
2017) and Layerwise Relevance Propagation (LRP) (Bach et al., 2015).
042
043
044
045
046
047
Despite recent progress, current circuit discovery frameworks suffer from ﬁve fundamental structural
bottlenecks that restrict their ﬁdelity, efﬁciency, and real-world applicability:
048
049
050
051
052
053
1. Off-manifold linear path integration: Traditional path-based attribution methods com-
pute gradients along a straight-line interpolation between a clean activation state and a
counterfactual baseline.
As demonstrated in prior studies (Sanyal & Ren, 2021; Jeon
et al., 2023; Barkan et al., 2024), straight-line activation trajectories traverse unphysical,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
056
057
058
059
060
061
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
off-manifold regions where neural network representations were never trained, introducing
severe gradient noise and saturation artifacts (Zhang et al., 2025).
2. Strict dependency on explicit counterfactual prompt pairs (x′): Existing techniques
require hand-crafted, templatic counterfactual input pairs (x, x′) (e.g., singular vs. plural
subject-verb pairs) to deﬁne baseline states (Wang et al., 2022; Marks et al., 2024). This
severely limits circuit tracing on unstructured or non-templatic real-world datasets where
counterfactual counterparts do not naturally exist (Wu et al., 2023).
3. Representation asymmetry across transformer subcomponents: While pre-down pro-
jection MLP neurons possess an element-wise non-linear privileged basis (Geva et al.,
2020; Marks et al., 2024), multi-head attention layer outputs lack a canonical 1D scalar
privileged basis. To bypass this asymmetry, recent work turns to Sparse Autoencoders
(SAEs) (Cunningham et al., 2023; Gao et al., 2024; He et al., 2024; Lieberum et al., 2024;
Templeton et al., 2026) or Cross-Layer Transcoders (CLTs) (Dunefsky et al., 2024; Draye
et al., 2026). However, SAEs introduce non-zero reconstruction errors, feature absorption
and splitting (Chanin et al., 2024), and massive computational memory overheads.
4. Greedy single-component attribution: Standard attribution scores evaluate components
in isolation, missing non-linear multi-neuron co-dependent logic (e.g., AND/OR gating
logic) (Elhage et al., 2022; Edin et al., 2025). Exhaustive pairwise or higher-order Hessian
evaluation is computationally intractable due to O(N 2) or O(N 3) scaling loops.
5. Target-logit metric instability in multi-hop reasoning: Conventional circuit localization
metrics rely on ﬁnal target-logit differences (m = [M(x)]y −[M(x)]y′). In multi-step or
multi-hop reasoning tasks, intermediate representation layers update latent entity concepts
without immediately shifting output token logits, rendering target-logit gradients uninfor-
mative for middle-layer reasoning nodes.
073
074
075
076
077
078
To simultaneously resolve all ﬁve limitations without relying on lossy sparse dictionaries, we
introduce CP-GRASSMANN (CANDECOMP/PARAFAC Gradient-Flow Relative Attribution
on Subspace Superposition Manifolds and Neuron Networks), a counterfactual-free, zero-
reconstruction-error circuit tracing framework built upon four core mathematical principles:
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
1. Polar Energy-Basis Factorization (PE-Basis): Factorizes multi-head attention outputs
into scalar energy magnitudes et,h = ∥ot,h∥2 and unit directions ut,h = ot,h/∥ot,h∥2,
providing an exact 1D privileged basis for attention heads with zero reconstruction error
(Lrecon = 0) that natively aligns with pre-down MLP activations vl,i.
2. On-Manifold Path Integration via Contrastive Anchors & Flow-Matching Projection:
Replaces the arbitrary straight line to a hand-crafted counterfactual with an on-manifold
integration path from a retrieved contrastive anchor (or class-mean direction, using only
dataset labels) to the clean activation; when labels are unavailable, a ﬂow-matching pro-
jector (Lipman et al., 2022) keeps the interior path knots on-manifold, eliminating off-
manifold gradient artifacts without paired counterfactual prompts x′.
3. CP-Tensor Gradient Factorization (CP-Synergy): Constructs a 3rd-order co-gradient
interaction tensor T ∈RK×K×S over candidate components and path steps and factorizes
it via CANDECOMP/PARAFAC (CP) decomposition (Kossaiﬁet al., 2016; Ahn et al.,
2024), surfacing candidate synergistic hypergraph circuits (AND/OR gates) in O(K ·S ·R)
time without exhaustive pairwise Hessian loops.
4. Grassmannian Subspace Curvature Shift Metric (mGSC): Augments logit metrics with
the chordal (projection) distance on the Grassmannian manifold Gr(T, d) (Edelman et al.,
1998) between consecutive-layer hidden-state subspaces, capturing latent entity state tran-
sitions during multi-hop reasoning.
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
We evaluate CP-GRASSMANN on Llama-3.1-8B (Dubey et al., 2024) across the complete Subject-
Verb Agreement (SVA) benchmark (Marks et al., 2024). CP-GRASSMANN reaches Faithfulness
≥0.8 with an average of only 101 MLP neurons across all four tasks in a counterfactual-free set-
ting, outperforming Integrated Gradients (∼245 nodes), RelP (∼144 nodes), and the recent base-
lines ACDC, EAP-GP, and Edge Pruning, while preserving a 100× sparsity advantage over MLP
output bases. We further clarify the operating regime of each component: static anchor retrieval
and CFM paths are complementary (structured vs. unstructured tasks), and ﬁrst-order attribution
(R=0, λGSC=0) is the quantitatively sufﬁcient default for empirical circuit discovery.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2
RELATED WORK
108
109
We situate our work within three key literature threads: gradient-based path attribution, sparse fea-
ture dictionaries, and multi-neuron synergistic logic.
2.1
GRADIENT-BASED PATH ATTRIBUTION AND CAUSAL INTERVENTIONS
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
122
123
124
125
126
Circuit discovery seeks to identify computational subgraphs responsible for speciﬁc language
model behaviors (Wang et al., 2022; Conmy et al., 2023; Heimersheim & Nanda, 2024; Mueller
et al., 2025). Early techniques relied on causal mediation and activation patching (Pearl, 2001;
Goldowsky-Dill et al., 2023), which scale poorly due to combinatorial intervention spaces. To accel-
erate localization, Edge Attribution Patching (EAP) (Syed et al., 2023) introduced a ﬁrst-order linear
approximation, and variants such as EAP-IG (Hanna et al., 2024) add straight-line path integration
(Sundararajan et al., 2017) to address saturation. However, linear path integration between clean
inputs and counterfactual baselines suffers from severe off-manifold artifacts (Sanyal & Ren, 2021;
Jeon et al., 2023; Barkan et al., 2024), traversing unphysical activation regions. To mitigate satura-
tion, GradPath (EAP-GP) (Zhang et al., 2025) and local path integration (Yang et al., 2023) adjust
trajectories; exact/learned mask approaches include ACDC (Conmy et al., 2023) and Edge Pruning
(Bhaskar et al., 2024). Alternative non-path approaches include CD-T (Hsu et al., 2024), Boundless
DAS (Wu et al., 2023), LRP (Bach et al., 2015), Relevance Patching (RelP) (Jafari et al., 2025),
and interaction-aware backpropagation (GIM) (Edin et al., 2025), alongside critical evaluations of
faithfulness metrics (Miller et al., 2024). In contrast, CP-GRASSMANN integrates gradients along
on-manifold paths anchored by retrieved contrastive activations or, when labels are absent, a ﬁtted
ﬂow-matching manifold projector (Lipman et al., 2022), enabling strictly on-manifold attribution on
single prompts.
127
128
129
130
131
132
2.2
SPARSE DICTIONARY LEARNING AND FEATURE REPRESENTATIONS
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
To overcome polysemanticity, sparse dictionary learning has become a dominant paradigm. Sparse
Autoencoders (SAEs) map residual activations into overcomplete, monosemantic bases (Cunning-
ham et al., 2023; Marks et al., 2024; Templeton et al., 2026), with variants including JumpReLU
(Rajamanoharan et al., 2024b), Top-K (Gao et al., 2024), and Gated SAEs (Rajamanoharan et al.,
2024a), scaled across Llama Scope (He et al., 2024) and Gemma Scope (Lieberum et al., 2024);
Cross-Layer Transcoders (CLTs) (Dunefsky et al., 2024; Draye et al., 2026; Tsui et al., 2026) re-
place MLP sublayers with sparse features. However, SAEs and transcoders introduce non-zero
reconstruction errors, suffer feature absorption and splitting (Chanin et al., 2024), require immense
dictionary memory, and assume 1D linear geometry that fails for multi-dimensional representations
(Engels et al., 2024). Conversely, pre-down MLP activations already form a sparse, privileged basis
via element-wise non-linearities (Geva et al., 2020; Marks et al., 2024). CP-GRASSMANN elim-
inates lossy dictionaries via Polar Energy-Basis Factorization (PE-Basis), providing an exact 1D
privileged scalar basis for attention heads with zero reconstruction error (Lrecon = 0).
2.3
SYNERGISTIC CIRCUIT DISCOVERY AND MULTI-NEURON LOGIC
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
Greedy single-component attribution often misses synergistic, co-dependent feature combinations
(e.g., AND/OR gating logic) stemming from feature superposition (Elhage et al., 2022). Game-
theoretic attribution methods, such as the Shapley-Taylor Interaction Index (Sundararajan et al.,
2019) and Faith-Shap (Tsai et al., 2022), formalize feature interaction attributions, while weight-
based methods (Tsang et al., 2017) detect statistical interactions in feedforward layers. Higher-
order interactions have also been explored in hypergraph neural networks (Yang et al., 2022),
Kolmogorov-Arnold networks (Xiang et al., 2025), high-order spatial interaction convolutions (Rao
et al., 2022), arithmetic heuristic circuits (Nikankin et al., 2024), and neural additive tensor decom-
positions (Ahn et al., 2024).
156
157
158
159
160
161
However, calculating full pairwise or higher-order Hessian matrices incurs O(N 2) or O(N 3) com-
putational costs, rendering them impractical for large-scale circuit tracing. CP-GRASSMANN ad-
dresses this challenge by constructing a 3rd-order cross-gradient interaction tensor and factorizing
it via CANDECOMP/PARAFAC (CP) tensor decomposition (Kossaiﬁet al., 2016). This surfaces
candidate non-linear synergistic hypergraph circuits efﬁciently without exhaustive pairwise loops.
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
Figure 1: Architectural overview of CP-GRASSMANN for counterfactual-free neuron circuit dis-
covery, consisting of four core components: (1) Polar Energy-Basis Factorization decomposes atten-
tion outputs into scalar magnitudes and unit vectors to achieve zero reconstruction error and align
with MLP activations; (2) On-manifold path integration constructs activation paths from a single
prompt via a retrieved contrastive anchor (or class-mean direction) or a ﬁtted ﬂow-matching mani-
fold projector, avoiding unphysical off-manifold interpolation artifacts; (3) Grassmannian Subspace
Curvature Metric measures chordal (projection) Grassmann distances between consecutive layer
hidden-state subspaces to track latent multi-hop reasoning transitions; and (4) CP-Tensor Factoriza-
tion factorizes a third-order co-gradient interaction tensor along the trajectory to surface candidate
non-linear synergistic hypergraph circuits without exhaustive pairwise evaluation.
187
188
189
190
191
192
Additionally, by incorporating chordal (projection) subspace metrics on Grassmannian manifolds
(Edelman et al., 1998), our framework captures multi-hop latent representation transitions beyond
target-logit shifts.
3
METHODOLOGY
193
194
195
196
197
198
To address the key constraints of current circuit discovery methods, CP-GRASSMANN uniﬁes
four mathematical innovations into a single, counterfactual-free subnetwork tracing pipeline. An
architectural overview of the framework is illustrated in Figure 1.
3.1
POLAR ENERGY-BASIS FACTORIZATION (PE-BASIS) FOR ATTENTION LAYERS
199
200
201
202
203
Pre-down projection MLP activations vl,i possess an element-wise non-linear privileged basis (Geva
et al., 2020; Marks et al., 2024). In contrast, multi-head attention layer outputs ot,h ∈Rd for head
h at token position t lack a canonical element-wise privileged basis. Rather than training lossy
Sparse Autoencoders (Cunningham et al., 2023; He et al., 2024) or projecting onto adjacent MLP
dimensions, CP-GRASSMANN factorizes ot,h using a polar energy decomposition into a scalar
magnitude and a unit directional vector:
204
205
206
207
208
209
et,h = ∥ot,h∥2 ∈R≥0,
ut,h =
ot,h
∥ot,h∥2 + ϵ ∈Sd−1
(1)
where ϵ > 0 is a small numerical stabilization constant. The scalar magnitude et,h serves as a 1D
privileged scalar activation node for attention head h at token t. The original attention output vector
is reconstructed linearly as:
210
211
212
213
214
215
ot,h = et,h · ut,h
(2)
Because ut,h is held ﬁxed during node ablation, this factorization achieves exact linear reconstruc-
tion with zero reconstruction error (Lrecon = 0). PE-Basis provides a parameter-free, 1D privileged
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
scalar representation for attention heads that seamlessly aligns with pre-down projection MLP acti-
vations into a homogeneous 1D scalar node pool V = {vl,i} ∪{et,h}, avoiding feature splitting and
representation asymmetry without the computational overhead of SAE dictionaries. Our main SVA
circuits use the MLP-neuron pool {vl,i} for comparability with neuron-level baselines; PE-Basis
governs the attention nodes et,h when attention is added (Section 4.5).
218
219
220
221
222
223
3.2
ON-MANIFOLD PATH INTEGRATION VIA CONTRASTIVE ANCHORS AND
FLOW-MATCHING PROJECTION
Standard path attribution integrates gradients along a straight line between the clean activation v(x)
and a hand-crafted counterfactual v(x′), which requires a paired prompt x′ and traverses unphys-
ical, off-manifold regions (Sanyal & Ren, 2021; Zhang et al., 2025). CP-GRASSMANN instead
integrates along an on-manifold trajectory {vs}S
s=0 from a counterfactual-free baseline b = v0 to
vS = v(x), via the discretized curved-path integral
224
225
226
227
228
229
+
+
*
∂m
*
∂m
Z 1
S−1
X
, ˙v(τ)
dτ ≈
Attr(v) =
.
(3)
, vs+1 −vs
∂v
∂v
0
v(τ)
vs
s=0
230
231
232
233
234
The baseline b
=
v0 is obtained from the single prompt x through two complementary
counterfactual-free mechanisms. (a) Contrastive anchor retrieval (headline). Given category
label y, we retrieve an on-manifold baseline from a background corpus Dref of clean activations,
either as the nearest opposite-class activation by cosine similarity,
cos(v(x), z),
(4)
zanchor =
arg max
z∈Dref, label(z)̸=y
235
236
237
238
239
240
(b = zanchor), or as a denoised class-mean-difference (diffmean) baseline b = v(x) −(µy −µy′),
whose integration displacement v(x) −b = µy −µy′ is exactly the class-averaged “grammatical-
number direction”, removing per-example content noise. Because b is a real (or class-averaged)
activation drawn from the empirical distribution, the straight segment vs = b + s
S (v(x) −b) stays
inside the high-density region and is on-manifold by construction, so no ODE is needed and few
steps (S=6) sufﬁce.
241
242
243
244
245
246
(b) Flow-Matching manifold projection (label-free). When no category label is available (e.g.,
open-domain wiki), b is the per-position background mean and the interior knots are kept on-
manifold by a ﬁtted projector. We train a continuous-time Flow-Matching velocity ﬁeld vφ(z, τ)
(τ ∈[0, 1]) in a per-layer PCA latent over background activations z (Lipman et al., 2022), regressing
the optimal-transport velocity between a Gaussian prior p0 = N(0, I) and the empirical activation
distribution p1 = p(v):

247
248
249
250
251
252
∥vφ(zτ, τ) −(z1 −z0)∥2
LFM(φ) = Eτ,z0,z1
,
zτ = (1 −τ)z0 + τz1.
(5)
2

 

b + s
Each interior knot of the straight segment is then projected back onto the data manifold, vs =
Πφ
S (v(x) −b)
253
254
255
256
257
, where Πφ applies a PCA-subspace projection plus a single Euler step of the
ﬁtted ﬂow vφ toward p1, with the correction sin(πs/S)-tapered to preserve the endpoints v0 = b,
vS = v(x) (for the anchors of (a), Πφ is the identity). Either trajectory keeps intermediate states
on the high-density manifold, eliminating off-manifold gradient artifacts without hand-crafted pairs
(x, x′).
258
259
260
261
262
263
Scope of the “counterfactual-free” claim. “Counterfactual-free” denotes the elimination of hand-
crafted per-prompt pairs (x, x′) that prior methods require (e.g., constructing “...is”↔“...are” for
every prompt (Wang et al., 2022; Marks et al., 2024)), not of label supervision: anchor retrieval
(Eq. 4) still uses dataset-level category labels (label(z)̸ = y or diffmean), drawing activations
from an unpaired corpus, whereas the ﬂow-matching path (Eq. 5) uses no labels at all and applies
when even labels are unavailable (open-domain wiki, Section 4.3).
3.3
CP-TENSOR FACTORIZATION FOR SYNERGISTIC HYPERGRAPH CIRCUITS
264
265
266
267
268
269
Greedy single-neuron selection fails when multiple neurons act as co-dependent non-linear logic
gates (e.g., AND/OR multiplexers) (Elhage et al., 2022; Edin et al., 2025). Evaluating the full
mixed second-order interaction ∂2m/∂vi∂vj via pairwise or 3rd-order Hessian matrices scales as
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
O(N 2) or O(N 3). CP-GRASSMANN instead selects the top K candidate nodes (K ≪N) by
1st-order attribution and, reusing the per-step path gradients gi(s) = ∂m/∂vi|vs already collected
during the integration of Eq. 3, builds a 3rd-order co-gradient interaction tensor T ∈RK×K×S
from their ℓ2-normalized trajectory proﬁles ˆgi(s) = gi(s)/∥gi∥2:
Ti,j,s = ˆgi(s) ˆgj(s).
(6)
272
273
274
275
276
277
This co-gradient outer product is an efﬁcient O(K2S) surrogate for the intractable second-order
interaction: neurons whose gradient proﬁles co-vary load onto the same factor. The tensor T is
factorized into R rank-1 components using CANDECOMP/PARAFAC (CP) decomposition via Al-
ternating Least Squares (ALS) (Kossaiﬁet al., 2016; Ahn et al., 2024):
R
X
T ≈
λr · (ar ◦ar ◦cr)
(7)
r=1
278
279
280
281
282
283
where ar ∈RK is the neuron interaction loading vector for factor r, and cr ∈RS is the path-
step proﬁle. Rank-1 factors on which many entries of ar are concurrently large (high participation
ratio) reveal candidate synergistic multi-neuron groups, which re-rank the corresponding nodes as
hypergraph edges in O(K · S · R) time, avoiding O(N 2) pairwise loops.
284
285
286
287
288
3.4
GRASSMANNIAN SUBSPACE CURVATURE SHIFT METRIC
In multi-hop reasoning, intermediate layers update latent entity representations without immediately
shifting target token logits at the model output. To track these latent transitions, CP-GRASSMANN
measures the chordal (projection) Grassmann distance between hidden representation subspaces
across consecutive layers (Edelman et al., 1998).
289
290
291
292
293
294
At layer l, the centered token hidden states Hl ∈RT ×d are orthonormalized by a thin QR factor-
ization H⊤
l
= QlRl, giving Ql ∈Rd×T whose columns span a T-dimensional subspace of Rd—a
point on the Grassmannian manifold Gr(T, d). The orientation shift between consecutive layer sub-
spaces is measured by the smooth chordal (projection) Grassmann distance:
T
X
sin2 θi,
(8)
dGr(Ql, Ql+1) = T −∥Q⊤
F =
l Ql+1∥2
295
296
297
298
299
300
i=1
pP
where θi are the principal angles between the subspaces; the distance vanishes when they align.
Unlike the geodesic distance
i θ2
i , this projection distance is differentiable and SVD-free (no
arccos) and requires no target token. The uniﬁed optimization metric m(x) combines the target-logit
difference mlogit(x) with the layer-wise Grassmannian curvature shift:
301
302
303
304
305
306
L−1
X
m(x) = mlogit(x) + λGSC
dGr(Ql, Ql+1)
(9)
l=0
This assigns attribution to intermediate neurons driving latent state transitions, enabling tracing
across multi-hop reasoning chains.
307
308
309
310
311
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND IMPLEMENTATION DETAILS
312
313
314
315
316
317
Target Model & Benchmark: We evaluate CP-GRASSMANN on Meta-Llama-3.1-8B (Dubey
et al., 2024) across the complete Subject-Verb Agreement (SVA) benchmark (Marks et al., 2024):
simple (simple clauses), rc (across relative clauses), within rc (within relative clauses), and
nounpp (across prepositional phrases). Each task uses 300 training pairs and 40 held-out evaluation
pairs.
318
319
320
321
322
323
Baselines & Feature Bases: We evaluate against Integrated Gradients (IG) (Sundararajan et al.,
2017) and Relevance Patching (RelP) (Jafari et al., 2025) across both pre-down projection MLP
activations and MLP outputs. We also evaluate an upper-bound variant of CP-GRASSMANN that
uses exact hand-crafted counterfactual prompt pairs (x′).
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
343
344
345
346
347
348
Figure 2: Comparison of circuit size versus logit-difference faithfulness across the four tasks of the
Subject-Verb Agreement benchmark (simple, rc, within rc, and nounpp) using Meta-Llama-
3.1-8B. CP-GRASSMANN achieves target faithfulness (F ≥0.8) with an average of approximately
101 nodes across tasks, outperforming RelP and Integrated Gradients baselines without requiring
hand-crafted counterfactual prompt pairs, while closely matching the performance of the paired
counterfactual upper bound.
349
350
351
352
353
354
Metrics: Following established evaluation protocols (Marks et al., 2024), we report Faithfulness
(F) and Completeness (C) using logit-difference metrics under dataset-mean ablation. We report
the minimum node count required to reach F ≥0.5 and F ≥0.8, as well as peak faithfulness.
4.2
MAIN RESULTS ON THE COMPLETE SVA BENCHMARK
355
356
357
358
359
360
Figure 2 and Table 1 summarize the main evaluation. CP-GRASSMANN achieves F ≥0.8 with
an average of only ∼101 MLP neurons, consistently outperforming RelP (∼144 nodes) and IG
(∼245 nodes) on MLP activations while eliminating hand-crafted counterfactual pairs (x′). Cru-
cially, it performs on par with the exact paired counterfactual upper bound (∼110 nodes), showing
that on-manifold anchor retrieval recovers the counterfactual gradient direction without paired data.
Our results also re-conﬁrm a 100× node sparsity advantage for pre-down MLP activations over
unprivileged MLP outputs (∼78, 790 nodes for IG outputs).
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
Comparison against state-of-the-art methods. We additionally implement ACDC (Conmy et al.,
2023) (via the attribution-patching surrogate (Syed et al., 2023)), EAP-GP (Zhang et al., 2025),
and Edge Pruning (Bhaskar et al., 2024) under our identical harness (Table 1, Figure 3a). CP-
GRASSMANN remains the sparsest overall, needing only ∼101 nodes for F ≥0.8 versus 308
(EAP-GP), 388 (ACDC), and 85,098 (Edge Pruning). EAP-GP and ACDC improve over vanilla IG
on some tasks but stay 3–4× denser on average; Edge Pruning attains high peak faithfulness (2.21)
yet selects tens of thousands of neurons, as its differentiable per-neuron gates lack strong node-level
pruning pressure under dataset-mean ablation.
4.3
STATIC ANCHOR RETRIEVAL VS. CONTINUOUS FLOW-MATCHING PATHS
372
373
374
375
376
377
CP-GRASSMANN offers two on-manifold path-integration mechanisms (Section 3.2): static con-
trastive anchor retrieval and continuous ﬂow-matching (CFM) manifold-projected path integration.
To clarify which mechanism is preferable, we run a controlled comparison across two regimes:
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 1: Main quantitative comparison on the complete SVA benchmark using Meta-Llama-3.1-
8B. Minimum nodes required to achieve Faithfulness F ≥0.5 and F ≥0.8, along with peak
faithfulness, are reported across all four tasks and averaged. We additionally benchmark three recent
circuit-discovery baselines requested during review under the identical harness: ACDC (Conmy
et al., 2023) (via attribution-patching surrogate (Syed et al., 2023)), EAP-GP (Zhang et al., 2025),
and Edge Pruning (Bhaskar et al., 2024). Best (sparsest) counterfactual-free result per block in bold.
Method
simple
rc
within rc
nounpp
Average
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
Minimum Nodes required to achieve Faithfulness F ≥0.50:
CP-GRASSMANN (Ours, Counterfactual-Free)
81
57
57
83
70
CP-GRASSMANN – diffmean anchor
129
104
82
114
107
CP-GRASSMANN – strict single-prompt
273
158
107
226
191
CP-GRASSMANN – paired CF upper bound (uses x′)
83
69
79
55
72
ACDC (Conmy et al., 2023)
499
259
500
160
354
EAP-GP (Zhang et al., 2025)
280
225
248
116
217
Edge Pruning (Bhaskar et al., 2024)
20,996
127,268
82,280
67,317
74,465
IG (MLP activations)
297
261
198
225
245
IG (MLP outputs)
41,323
54,260
38,057
51,598
46,310
RelP (MLP activations)
112
75
97
80
91
RelP (MLP outputs)
32,579
60,389
39,333
34,277
41,644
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
Minimum Nodes required to achieve Faithfulness F ≥0.80:
CP-GRASSMANN (Ours, Counterfactual-Free)
126
90
105
83
101
CP-GRASSMANN – diffmean anchor
129
104
118
185
134
CP-GRASSMANN – strict single-prompt
458
248
154
369
307
CP-GRASSMANN – paired CF upper bound (uses x′)
125
104
121
91
110
ACDC (Conmy et al., 2023)
499
395
500
160
388
EAP-GP (Zhang et al., 2025)
280
347
412
193
308
Edge Pruning (Bhaskar et al., 2024)
20,996
156,663
82,280
80,455
85,098
IG (MLP activations)
297
261
198
225
245
IG (MLP outputs)
62,362
97,455
56,946
98,398
78,790
RelP (MLP activations)
177
112
152
137
144
RelP (MLP outputs)
46,799
60,389
58,018
34,277
49,871
403
404
405
406
407
408
Peak Faithfulness (F):
CP-GRASSMANN (Ours, Counterfactual-Free)
1.21
1.82
1.21
2.02
1.56
RelP (MLP activations)
1.19
1.79
1.24
1.87
1.52
IG (MLP activations)
1.16
1.80
1.24
2.00
1.55
ACDC (Conmy et al., 2023)
1.13
1.70
1.14
1.83
1.45
EAP-GP (Zhang et al., 2025)
1.09
1.52
1.05
1.67
1.33
Edge Pruning (Bhaskar et al., 2024)
1.85
2.01
2.11
2.87
2.21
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
420
421
422
423
424
425
Figure 3: (a) CP-GRASSMANN attains the sparsest circuits (∼101 nodes for F ≥0.8, averaged
over SVA) against recent state-of-the-art baselines ACDC, EAP-GP, and Edge Pruning under an
identical evaluation harness. (b) Static contrastive anchor retrieval and continuous ﬂow-matching
(CFM) manifold-projected integration are complementary: static anchors are optimal on struc-
tured/templatic classiﬁcation tasks (simple, rc) where clean opposite-class pairs exist, whereas
CFM paths yield a 2× sparsity gain on unstructured open-domain generation (wiki) where discrete
category anchors do not exist. Both axes are log-scaled (lower is better).
426
427
428
429
430
431
structured templatic classiﬁcation with discrete category labels (simple, rc) and unstructured
open-domain next-token generation from Wikipedia (wiki, log P(y) metric, no discrete counter-
factual pairs). Results are reported in Table 2 and Figure 3b.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 2: Static contrastive anchor retrieval vs. CFM path integration across structured and un-
structured regimes on Meta-Llama-3.1-8B. On structured tasks, static anchors act as near-minimal
opposite-class pairs and single-step (S=1) integration sufﬁces; on unstructured generation, where
discrete category anchors do not exist, CFM integration projects the path onto the data manifold and
yields a 2× sparsity gain at F ≥0.5. Best per task in bold.
Regime / Task
Path Method
Min @ F ≥0.5
Min @ F ≥0.8
Peak F
434
435
436
437
438
439
Structured – simple
Static Contrastive Anchor
83
129
1.19
CFM path (S=1)
313
313
1.00
CFM path (S=20)
257
481
1.01
Structured – rc
Static Contrastive Anchor
93
93
1.80
CFM path (S=1)
2,275
5,208
1.19
CFM path (S=20)
6,373
15,263
1.13
Unstructured – wiki
440
441
442
443
444
445
Static Contrastive Anchor
241,635
450,630
1.00
CFM path (S=1)
140,698
553,649
1.00
CFM path (S=4)
119,738
499,351
1.00
446
447
448
449
450
Table 3: Comparison of hybrid attention-MLP circuit discovery across four attention representation
bases on simple and rc tasks. We report min nodes for F ≥0.5, F ≥0.8, peak F, and the
percentage of attention nodes among global top-K selected nodes.
Attention Basis Variant
min @ 0.5
min @ 0.8
Peak F
% Attn (K=100)
% Attn (K=500)
Variant A: PE-Basis (Ours)
136
230
1.40
2%–4%
2%
Variant B: Unfactored Head Vectors
2396
2396
1.50
89%–98%
80%–95%
Variant C: Raw Output Coordinates
613
959
1.38
3%–15%
5%–28%
Variant D: Attention SAEs (Llama-Scope 8x)
449,139
736,061
1.00
1%–2%
6%–19%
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
Findings. (i) On structured tasks, zanchor is a clean near-minimal pair isolating the target axis, so
the displacement ∆v = v(x) −zanchor already aligns with the causal direction and S=1 sufﬁces.
(ii) On unstructured generation, opposite-class labels do not exist and static retrieval degenerates to
content-noisy matching; CFM integration projects interior knots onto the data manifold, yielding
a 2× sparsity gain at F ≥0.5 (119,738 vs. 241,635). The mechanisms are thus complementary:
static retrieval maximizes efﬁciency when labels exist, CFM paths enable discovery on open-ended
text—explaining why strict single-prompt CFM is denser than anchors on structured SVA (Table 1).
4.4
ABLATION STUDY 1: INTEGRATION STEP GRANULARITY (S)
463
464
465
466
467
468
We evaluate trajectory integration steps S ∈{1, 2, 4, 6, 10, 16, 20}. Across 1-hop SVA tasks, aver-
age nodes for F ≥0.8 stay constant at 100 (S≤10) and 99 (S≥16), while runtime grows monotoni-
cally from 483s (S=1) to 705s (S=20). Because the retrieved on-manifold anchor is a near-minimal
pair, single-step integration (S=1) is as accurate as ﬁne multi-step Riemann sums on templatic tasks;
S=1–6 thus balances efﬁciency and accuracy.
4.5
ABLATION STUDY 2: PE-BASIS VS. ATTENTION REPRESENTATION BASES
469
470
471
472
473
Table 3 evaluates hybrid attention-MLP circuits across four attention bases. Variant A (PE-Basis) is
the sparsest, needing only 230 nodes on average for F ≥0.8 versus 959 for raw coordinates (C),
2,396 for unfactored head vectors (B), and 736,061 for Llama Scope Attention SAEs (D). PE-Basis
allocates only 2% of top-K nodes to attention heads, preventing feature splitting and leaving the
budget for task-critical MLP features.
474
475
476
477
478
479
4.6
ABLATION STUDY 3: WHEN DO CP-TENSOR SYNERGY (R>0) AND GRASSMANNIAN
CURVATURE (mGSC) HELP?
480
481
482
483
484
485
CP-Tensor synergy (R>0) and Grassmannian curvature (λGSC>0) target higher-order and multi-
hop phenomena. To test whether they yield quantitative gains beyond ﬁrst-order attribution, we
evaluate on two multi-hop / factual-recall benchmarks: counterfact (subject-attribute extrac-
tion) and twohop (2-hop city→country→capital).
Sweeping R ∈{0, 5, 10, 20} and
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 4: Multi-hop twohop benchmark (Meta-Llama-3.1-8B): CP-Tensor synergy (R>0) and
Grassmannian curvature (λGSC>0) vs. the ﬁrst-order baseline (R=0, λ=0). p-values are paired
t-tests over matched circuit-size budgets; neither component yields a signiﬁcant reduction at opera-
tional budgets (p > 0.05 throughout).
Conﬁguration
Min @ F ≥0.5
Min @ F ≥0.8
Peak F
488
489
490
491
492
493
R=0, λ=0 (ﬁrst-order baseline)
31,723
119,155
0.98
R=5–20, λ=0 (CP-synergy)
31,723
119,155
0.98
R=0, λ=0.05
19,837 (p=0.29)
119,211 (p=0.59)
0.99
R=0, λ=0.10
31,793 (p=0.43)
119,349 (p=0.37)
0.99
R=0, λ=0.20
19,944 (p=0.51)
119,583 (p=0.40)
1.00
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
Figure 4: Circuit evaluation under different activation ablation operators on the SVA benchmark.
Dataset-mean ablation (a) and on-manifold anchor ablation (b) preserve in-distribution activation
dynamics, where CP-GRASSMANN achieves target faithfulness (F ≥0.80) with substantially
smaller circuits than RelP and IG. In contrast, zero ablation (c) pushes activations off-manifold,
causing model degradation and near-zero faithfulness across circuit sizes.
505
506
507
508
509
510
λGSC ∈{0, 0.05, 0.1, 0.2}, we run paired t-tests (α=0.01) against the ﬁrst-order baseline over 26+
matched circuit-size budgets. Table 4 reports the twohop summary.
511
512
513
514
515
516
Findings and narrative re-framing. Across both counterfact and twohop and all ranks/λ
values, higher-order components yield no statistically signiﬁcant improvement at operational bud-
gets. On twohop, R>0 is a strict no-op for K ≥298, and the only signiﬁcant cells fall in
non-functional micro-budgets (K ≤29, F ≤0.07), matching the α=0.01 false-positive rate; on
counterfact, no rank yields ∆F > 0. We therefore re-frame CP-Tensor synergy and Grass-
mannian curvature as exploratory formulations for higher-order interaction and latent-state analysis,
and recommend ﬁrst-order attribution (R=0, λGSC=0) as the lightweight, sufﬁcient default. Sepa-
rately, we ﬁxed a scalability memory wall in SVD-initialized PARAFAC at K=500, R>6 (a dense
K2×K2 materialization needing ∼500 GB); init="random" reduces peak RAM to 0.30 GB
(Appendix B).
517
518
519
520
521
522
4.7
ABLATION STUDY 4: STABILITY ACROSS CIRCUIT EVALUATION OPERATORS
523
524
525
526
527
Figure 4 compares three ablation operators: Zero (v=0), Dataset-Mean (v=E[v]), and On-Manifold
Anchor (v=v(xanchor)). Zero ablation causes off-manifold model collapse (millions of nodes for all
methods), whereas both in-distribution operators preserve the ranking (CP-GRASSMANN < RelP
< IG), conﬁrming the sparsity advantage is robust and not a mean-ablation artifact. Reference-
corpus and distance-metric robustness are analyzed in Appendix C.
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
We introduced CP-GRASSMANN, a counterfactual-free, zero-reconstruction circuit discovery
framework that integrates gradients along on-manifold paths from retrieved contrastive anchors (or
ﬂow-matching-projected trajectories) on a homogeneous scalar node basis. On Meta-Llama-3.1-8B
across the complete SVA benchmark it reaches F ≥0.8 with only ∼101 MLP neurons without
hand-crafted counterfactual pairs, outperforming ACDC, EAP-GP, Edge Pruning, RelP, and IG—
with static anchors best for structured tasks, ﬂow-matching paths for unstructured generation, and
ﬁrst-order attribution (R=0, λGSC=0) the sufﬁcient default for principled on-manifold attribution on
neuron bases.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Dawon Ahn, Uday Singh Saini, E. Papalexakis, and Ali Payani. Neural additive tensor decompo-
sition for sparse tensors. Proceedings of the 33rd ACM International Conference on Information
and Knowledge Management, 2024.
Sebastian Bach, Alexander Binder, G. Montavon, Frederick Klauschen, Klaus-Robert M¨uller, and
542
543
544
545
546
547
W. Samek. On pixel-wise explanations for non-linear classiﬁer decisions by layer-wise relevance
propagation. PLoS ONE, 10, 2015.
Oren Barkan, Yehonatan Elisha, Yonatan Toib, Jonathan Weill, and Noam Koenigstein. Improv-
ing llm attributions with randomized path-integration. In Conference on Empirical Methods in
Natural Language Processing, pp. 9430–9446, 2024.
Adithya Bhaskar, Alexander Wettig, Dan Friedman, and Danqi Chen. Finding transformer circuits
548
549
550
551
552
553
with edge pruning. In Advances in Neural Information Processing Systems (NeurIPS), 2024.
David Chanin, James Wilken-Smith, Tom’avs Dulka, Hardik Bhatnagar, and Joseph Bloom. A
is for absorption: Studying feature splitting and absorption in sparse autoencoders.
ArXiv,
abs/2409.14507, 2024.
554
555
556
557
558
Arthur Conmy, Augustine N. Mavor-Parker, Aengus Lynch, S. Heimersheim, and Adri`a Garriga-
Alonso.
Towards automated circuit discovery for mechanistic interpretability.
ArXiv,
abs/2304.14997, 2023.
Hoagy Cunningham, Aidan Ewart, L. Smith, R. Huben, and Lee Sharkey. Sparse autoencoders ﬁnd
highly interpretable features in language models. ArXiv, abs/2309.08600, 2023.
559
560
561
562
563
564
Florent Draye, Abir Harrasse, V. Palit, Tung-Yu Wu, Jiarui Liu, Punya Syon Pandey, R. Wu,
Terry Jingchen Zhang, Zhijing Jin, and Bernhard Scholkopf. Clt-forge: A scalable library for
cross-layer transcoders and attribution graphs. ArXiv, abs/2603.21014, 2026.
Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey, Abhishek Kadian, Ahmad Al-Dahle, Aiesha
565
566
567
568
569
570
571
572
573
574
575
576
577
578
579
580
581
582
583
584
585
586
587
588
589
590
591
592
593
Letman, Akhil Mathur, A. Schelten, Amy Yang, Angela Fan, Anirudh Goyal, A. Hartshorn, Aobo
Yang, Archi Mitra, A. Sravankumar, A. Korenev, Arthur Hinsvark, Arun Rao, Aston Zhang,
Aur’elien Rodriguez, Austen Gregerson, Ava Spataru, Baptiste Rozi`ere, B. Biron, Binh Tang,
Bobbie Chern, Char lotte Caucheteux, Chaya Nayak, Chloe Bi, Chris Marra, Chris McConnell,
Christian Keller, C. Touret, Chunyang Wu, C. Wong, Cristian Canton Ferrer, Cyrus Nikolaidis,
Damien Allonsius, D. Song, D. Pintz, D. Livshits, David Esiobu, Dhruv Choudhary, Dhruv Maha-
jan, Diego Garcia-Olano, Diego Perino, Dieuwke Hupkes, Egor Lakomkin, Ehab A. AlBadawy,
E. Lobanova, Emily Dinan, E. Smith, Filip Radenovic, Frank Zhang, Gabriel Synnaeve, Gabrielle
Lee, Georgia Lewis Anderson, G. Nail, G. Mialon, Guanglong Pang, Guillem Cu-curell, Hailey
Nguyen, Hannah Korevaar, Hu Xu, Hugo Touvron, Iliyan Zarov, Imanol Arrieta Ibarra, Isabel M.
Kloumann, Ishan Misra, Ivan Evtimov, Jade Copet, Jaewon Lee, Jan Geffert, Jana Vranes, Jason
Park, Jay Mahadeokar, Jeet Shah, J. V. D. Linde, Jennifer Billock, Jenny Hong, Jenya Lee, Jeremy
Fu, Jianfeng Chi, Jianyu Huang, Jiawen Liu, Jie Wang, Jiecao Yu, Joanna Bitton, J. Spisak, Jong-
soo Park, Joseph Rocca, J. Johnstun, Joshua Saxe, Ju-Qing Jia, Kalyan Vasuden Alwala, K. Up-
asani, Kate Plawiak, Keqian Li, Kenneth Heaﬁeld, Kevin R. Stone, Khalid El-Arini, Krithika
Iyer, Kshitiz Malik, K. Chiu, Kunal Bhalla, Lauren Rantala-Yeary, L. Maaten, Lawrence Chen,
Liang Tan, Liz Jenkins, Louis Martin, Lovish Madaan, L. Malo, Lukas Blecher, Lukas Landzaat,
L. Oliveira, Madeline Muzzi, Ma hesh Pasupuleti, Mannat Singh, Manohar Paluri, Marcin Kardas,
Mathew Oldham, Mathieu Rita, Maya Pavlova, M. Kambadur, Mike Lewis, Min Si, Mitesh Ku-
mar Singh, Mona Hassan, Naman Goyal, Narjes Torabi, Nikolay Bash-lykov, Nikolay Bogoychev,
Niladri S. Chatterji, Olivier Duchenne, Onur cCelebi, Patrick Alrassy, Pengchuan Zhang, Pengwei
Li, Petar Vasi´c, Peter Weng, Prajjwal Bhargava, P. Dubal, Praveen Krishnan, Punit Singh Koura,
Puxin Xu, Q. He, Qingxiao Dong, R. Srinivasan, R. Ganapathy, Ramon Calderer, Ricardo Sil-
veira Cabral, Robert Stojnic, R. Raileanu, Rohit Girdhar, Rohit Patel, Romain Sauvestre, Ron nie
Polidoro, Roshan Sumbaly, Ross Taylor, Ruan Silva, Rui Hou, Rui Wang, S. Hosseini, Sa hana
Chennabasappa, Sanjay Singh, Sean Bell, S. Kim, Sergey Edunov, Shaoliang Nie, Sharan Narang,
S. Raparthy, Sheng Shen, Shengye Wan, Shruti Bhosale, Shun Zhang, Simon Vandenhende,
Soumya Batra, Spencer Whit-man, Sten Sootla, S. Collot, Suchin Gururangan, S. Borodinsky,
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
596
597
598
599
600
601
602
603
604
605
606
607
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
Tamar Herman, T. Fowler, Tarek Sheasha, Thomas Georgiou, Thomas Scialom, Tobias Speck-
bacher, Todor Mihaylov, Tong Xiao, Ujjwal Karn, Vedanuj Goswami, Vibhor Gupta, Vignesh Ra-
manathan, Viktor Kerkez, Vincent Gonguet, Virginie Do, Vish Vogeti, Vladan Petrovic, Weiwei
Chu, Wenhan Xiong, Wenyin Fu, Whit ney Meers, X. Martinet, Xiaodong Wang, X. Tan, Xinfeng
Xie, Xuchao Jia, Xuewei Wang, Yaelle Goldschlag, Yashesh Gaur, Yasmine Babaei, Yiqian Wen,
Yiwen Song, Yuchen Zhang, Yue Li, Yuning Mao, Zacharie Delpierre Coudert, Zhengxu Yan,
Zhengxing Chen, Zoe Papakipos, Aaditya K. Singh, Aaron Grattaﬁori, Abha Jain, A. Kelsey,
Adam Shajnfeld, Adi Gangidi, Adolfo Victoria, Ahuva Goldstand, A. Menon, Ajay Sharma,
Alex Boesenberg, Alex Vaughan, Alexei Baevski, Allie Fein-stein, Amanda Kallet, Amit San-
gani, Anam Yunus, Andrei Lupu, Andres Alvarado, A. Caples, Andrew Gu, Andrew Ho, Andrew
Poulton, Andrew Ryan, Ankit Ramchandani, Annie Franco, Aparajita Saraf, Arkabandhu Chowd-
hury, Ashley Gabriel, Ashwin R. Bharambe, Assaf Eisenman, Azadeh Yazdan, Beau James, Ben
Maurer, B. Leonhardi, Po-Yao (Bernie) Huang, Beth Loyd, Beto de Paola, Bhargavi Paranjape,
Bing Liu, Bo Wu, B. Ni, Braden Hancock, Bram Wasti, Brandon Spence, B. Stojkovic, Brian
Gamido, Britt Montalvo, Carl Parker, Carly Burton, Catalina Mejia, Changhan Wang, Changkyu
Kim, Chao Zhou, Chester Hu, Ching-Hsiang Chu, Chris Cai, C. Tindal, Christoph Feichtenhofer,
Damon Civin, D. Beaty, Daniel Kreymer, Shang-Wen Li, Danny Wyatt, David Adkins, David
Xu, Davide Testuggine, Delia David, Devi Parikh, Diana Liskovich, Didem Foss, Dingkang
Wang, Duc Le, Dustin Holland, Edward Dowling, Eissa Jamil, Elaine Montgomery, Eleonora
Presani, Emily Hahn, Emily Wood, Erik Brinkman, E. Arcaute, Evan Dunbar, Evan Smoth-ers,
Fei Sun, F. Kreuk, Feng Tian, Firat Ozgenel, Francesco Caggioni, Francisco (Paco) Guzm´an,
Frank J. Kanayet, Frank Seide, Gabriela Medina Florez, Gabriella Schwarz, Gada Badeer, Geor-
gia Swee, Gil Halpern, Govind Thattai, Grant Herman, Grigory Sizov, Guangyi Zhang, G. Laksh-
minarayanan, Hamid Shojanazeri, Han Zou, Hannah Wang, Han Zha, Haroun Habeeb, Harrison
Rudolph, Helen Suk, Henry Aspegren, Hunter Goldman, Igor Molybog, Igor Tufanov, Irina-
Elena Veliche, Itai Gat, J. Weissman, James Geboski, James Kohli, Japhet Asher, Jean-Baptiste
Gaya, Jeff Marcus, Jeff Tang, J. Chan, Jenny Zhen, J. Reizenstein, J. Teboul, J. Zhong, Jian Jin,
Jingyi Yang, Joe Cummings, J. Carvill, Jon Shepard, J. McPhie, J. Torres, Josh Ginsburg, Jun-
jie Wang, Kaixing(Kai) Wu, U. KamHou, Karan Saxena, Karthik Prasad, Kartikay Khandelwal,
Katay oun Zand, Kathy Matosich, K. Veeraraghavan, Kelly Michelena, Keqian Li, Kun Huang,
Kunal Chawla, Kushal Lakhotia, Kyle Huang, Lailin Chen, Lakshya Garg, A. Lavender, Leandro
Silva, Lee Bell, Lei Zhang, Liangpeng Guo, Licheng Yu, Liron Moshkovich, Luca Wehrstedt,
Madian Khabsa, Manav Avalani, M. Bhatt, M. Tsimpoukelli, Martynas Mankus, Matan Hasson,
M. Lennie, Matthias Reso, M. Groshev, M. Naumov, Maya Lathi, Meghan Keneally, M. Seltzer,
Michal Valko, Michelle Re-strepo, M. Patel, Mik Vyatskov, Mikayel Samvelyan, Mike Clark,
M. Macey, M. Wang, Miquel Jubert Hermoso, Mo Metanat, Mohammad Rastegari, Mun ish
Bansal, N. Santhanam, Natascha Parks, Natasha White, Navy ata Bawa, Nayan Singhal, Nick
Egebo, Nicolas Usunier, Nikolay Pavlovich Laptev, Ning Dong, Ning Zhang, Norman Cheng,
Oleg Chernoguz, O. Hart, Omkar Salpekar, Ozlem Kalinli, Parkin Kent, Parth Parekh, Paul
Saab, Pavan Balaji, Pe dro Rittner, Philip Bontrager, Pierre Roux, Piotr Doll´ar, Polina Zvyag-
ina, Prashant Ratanchandani, P. Yuvraj, Qian Liang, Rachad Alao, R. Rodriguez, RaﬁAyub,
Raghotham Murthy, Raghu Nayani, Rahul Mitra, Raymond Li, Rebekkah Hogan, Robin Bat-
tey, Rocky Wang, R. Maheswari, Russ Howes, Ruty Rinott, Sai Jayesh Bondu, Samyak Datta,
Sara Chugh, Sara Hunt, Sargun Dhillon, S. Sidorov, S. Pan, Saurabh Verma, Seiji Yamamoto,
Sharadh Ramaswamy, Shaun Lindsay, Sheng Feng, Shenghao Lin, Shengxin Zha, S. Shankar,
Shuqiang Zhang, Sinong Wang, Sneha Agarwal, Soji Sajuyigbe, Soumith Chintala, Stephanie
Max, Stephen Chen, Steve Kehoe, Steve Satterﬁeld, Sudarshan Govindaprasad, S. Gupta, Sung-
Bae Cho, Sunny Virk, Suraj Subramanian, Sy Choudhury, Sydney Goldman, Tal Remez, Tamar
Glaser, Tamara Best, Thilo Kohler, Thomas Robinson, Tianhe Li, Tianjun Zhang, Tim Matthews,
Timothy Chou, Tzook Shaked, Varun Vontimitta, Victoria O Ajayi, Victoria Montanez, Vijai Mo-
han, Vinay Kumar, Vishal Mangla, Vlad Ionescu, V. Poenaru, Vlad T. Mihailescu, V. Ivanov, Wei
Li, and Wenchen Wang. The llama 3 herd of models. In arXiv, 2024.
Jacob Dunefsky, Philippe Chlenski, and Neel Nanda. Transcoders ﬁnd interpretable llm feature
circuits. ArXiv, abs/2406.11944, 2024.
A. Edelman, T. Arias, and S.T. Smith. The geometry of algorithms with orthogonality constraints.
642
643
644
645
646
647
SIAM J. Matrix Anal. Appl., 20:303–353, 1998.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Joakim Edin, R’obert Csord’as, Tuukka Ruotsalo, Zhengxuan Wu, Maria Maistro, Jing Huang, and
648
649
Lars Maaløe. Correcting gradient-based circuit localization via interaction-aware backpropaga-
tion. In arXiv, 2025.
Nelson Elhage, Tristan Hume, Catherine Olsson, Nicholas Schiefer, T. Henighan, S. Kravec, Zac
Hatﬁeld-Dodds, R. Lasenby, Dawn Drain, Carol Chen, R. Grosse, Sam McCandlish, Jared Ka-
plan, Dario Amodei, M. Wattenberg, and Chris Olah.
Toy models of superposition.
ArXiv,
abs/2209.10652, 2022.
650
651
652
653
654
655
Joshua Engels, Isaac Liao, Eric J. Michaud, Wes Gurnee, and Max Tegmark. Not all language model
features are one-dimensionally linear. In International Conference on Learning Representations,
2024.
Leo Gao, Tom Dupr’e la Tour, Henk Tillman, Gabriel Goh, Rajan Troll, Alec Radford, I. Sutskever,
656
657
658
659
660
661
Jan Leike, and Jeffrey Wu. Scaling and evaluating sparse autoencoders. ArXiv, abs/2406.04093,
2024.
Mor Geva, R. Schuster, Jonathan Berant, and Omer Levy. Transformer feed-forward layers are
key-value memories. ArXiv, abs/2012.14913, 2020.
Nicholas Goldowsky-Dill, C. Macleod, L. Sato, and Aryaman Arora. Localizing model behavior
662
663
664
665
666
with path patching. ArXiv, abs/2304.05969, 2023.
Michael Hanna, Sandro Pezzelle, and Yonatan Belinkov. Have faith in faithfulness: Going beyond
circuit overlap when ﬁnding model mechanisms. ArXiv, abs/2403.17806, 2024.
Zhengfu He, Wentao Shu, Xuyang Ge, Lingjie Chen, Junxuan Wang, Yunhua Zhou, Frances Liu,
667
668
669
670
671
672
Qipeng Guo, Xuanjing Huang, Zuxuan Wu, Yu-Gang Jiang, and Xipeng Qiu. Llama scope: Ex-
tracting millions of features from llama-3.1-8b with sparse autoencoders. ArXiv, abs/2410.20526,
2024.
S. Heimersheim and Neel Nanda.
How to use and interpret activation patching.
ArXiv,
abs/2404.15255, 2024.
Aliyah R. Hsu, Georgia Zhou, Yeshwanth Cherapanamjeri, Yaxuan Huang, A. Odisho, Peter R
673
674
675
676
677
678
Carroll, and Bin Yu. Efﬁcient automated circuit discovery in transformers using contextual de-
composition. In International Conference on Learning Representations, 2024.
F. Jafari, Oliver Eberle, Ashkan Khakzar, and Neel Nanda.
Relp: Faithful and efﬁcient circuit
discovery via relevance patching. ArXiv, abs/2508.21258, 2025.
Giyoung Jeon, Haedong Jeong, and Jaesik Choi. Beyond single path integrated gradients for reliable
679
680
681
682
683
684
input attribution via randomized path sampling. 2023 IEEE/CVF International Conference on
Computer Vision (ICCV), pp. 2052–2061, 2023.
Jean Kossaiﬁ, Yannis Panagakis, and M. Pantic.
Tensorly: Tensor learning in python.
ArXiv,
abs/1610.09555, 2016.
685
686
687
688
689
Tom Lieberum, Senthooran Rajamanoharan, Arthur Conmy, Lewis Smith, Nicolas Sonnerat, Vikrant
Varma, J’anos Kram’ar, Anca Dragan, Rohin Shah, and Neel Nanda. Gemma scope: Open sparse
autoencoders everywhere all at once on gemma 2. ArXiv, abs/2408.05147, 2024.
Y. Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le. Flow matching for
generative modeling. ArXiv, abs/2210.02747, 2022.
Samuel Marks, C. Rager, Eric J. Michaud, Yonatan Belinkov, David Bau, and Aaron Mueller. Sparse
690
691
692
693
694
695
feature circuits: Discovering and editing interpretable causal graphs in language models. ArXiv,
abs/2403.19647, 2024.
Kevin Meng, David Bau, A. Andonian, and Yonatan Belinkov. Locating and editing factual associ-
ations in gpt. Advances in Neural Information Processing Systems 35, 2022.
Joseph Miller, Bilal Chughtai, and William Saunders. Transformer circuit faithfulness metrics are
696
697
698
699
700
701
not robust. ArXiv, abs/2407.08734, 2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Aaron Mueller, Atticus Geiger, Sarah Wiegreffe, Dana Arad, Iv’an Arcuschin, Adam Belfki, Yik Siu
702
703
Chan, Jaden Fiotto-Kaufman, Tal Haklay, Michael Hanna, Jing Huang, Rohan Gupta, Yaniv
Nikankin, Hadas Orgad, Nikhil Prakash, Anja Reusch, Aruna Sankaranarayanan, Shun Shao,
Alessandro Stolfo, Martin Tutek, Amir Zur, David Bau, and Yonatan Belinkov. Mib: A mecha-
nistic interpretability benchmark. ArXiv, abs/2504.13151, 2025.
Yaniv Nikankin, Anja Reusch, Aaron Mueller, and Yonatan Belinkov. Arithmetic without algo-
rithms: Language models solve math with a bag of heuristics. ArXiv, abs/2410.21272, 2024.
704
705
706
707
708
709
Catherine Olsson, Nelson Elhage, Neel Nanda, Nicholas Joseph, Nova Dassarma, T. Henighan,
Benjamin Mann, Amanda Askell, Yuntao Bai, Anna Chen, Tom Conerly, Dawn Drain, Deep
Ganguli, Zac Hatﬁeld-Dodds, Danny Hernandez, Scott Johnston, Andy Jones, John Kernion,
Liane Lovitt, Kamal Ndousse, Dario Amodei, Tom B. Brown, Jack Clark, Jared Kaplan, Sam
McCandlish, and Chris Olah. In-context learning and induction heads. ArXiv, abs/2209.11895,
2022.
710
711
712
713
714
715
J. Pearl. Direct and indirect effects. Probabilistic and Causal Inference, 2001.
Senthooran Rajamanoharan, Arthur Conmy, Lewis Smith, Tom Lieberum, Vikrant Varma, J’anos
Kram’ar, Rohin Shah, and Neel Nanda. Improving dictionary learning with gated sparse autoen-
coders. ArXiv, abs/2404.16014, 2024a.
716
717
718
719
720
Senthooran Rajamanoharan, Tom Lieberum, Nicolas Sonnerat, Arthur Conmy, Vikrant Varma, J´anos
Kram´ar, and Neel Nanda. Jumping ahead: Improving reconstruction ﬁdelity with jumprelu sparse
autoencoders. ArXiv, abs/2407.14435, 2024b.
Yongming Rao, Wenliang Zhao, Yansong Tang, Jie Zhou, S. Lim, and Jiwen Lu. Hornet: Efﬁcient
high-order spatial interactions with recursive gated convolutions. ArXiv, abs/2207.14284, 2022.
721
722
723
724
725
726
Soumya Sanyal and Xiang Ren. Discretized integrated gradients for explaining language models. In
Conference on Empirical Methods in Natural Language Processing, pp. 10285–10299, 2021.
Mukund Sundararajan, Ankur Taly, and Qiqi Yan. Axiomatic attribution for deep networks. In
International Conference on Machine Learning, pp. 3319–3328, 2017.
727
728
729
730
731
732
Mukund Sundararajan, Kedar Dhamdhere, and A. Agarwal. The shapley taylor interaction index. In
International Conference on Machine Learning, pp. 9259–9268, 2019.
Aaquib Syed, C. Rager, and Arthur Conmy. Attribution patching outperforms automated circuit
discovery. ArXiv, abs/2310.10348, 2023.
Adly Templeton, Tom Conerly, Jonathan Marcus, Jack Lindsey, Trenton Bricken, Brian Chen,
733
734
735
736
737
738
Adam Pearce, Craig Citro, E. Ameisen, Andy Jones, Hoagy Cunningham, N. Turner, C. Mc-
Dougall, M. MacDiarmid, A. Tamkin, Esin Durmus, Tristan Hume, Francesco Mosconi, C. D.
Freeman, T. Sumers, E. Rees, Joshua Batson, Adam S. Jermyn, Shan Carter, Chris Olah, and
T. Henighan. Scaling monosemanticity: Extracting interpretable features from claude 3 sonnet.
ArXiv, abs/2605.29358, 2026.
739
740
741
742
743
Che-Ping Tsai, Chih-Kuan Yeh, and Pradeep Ravikumar. Faith-shap: The faithful shapley interac-
tion index. J. Mach. Learn. Res., 24:94:1–94:42, 2022.
Michael Tsang, Dehua Cheng, and Yan Liu. Detecting statistical interactions from neural network
weights. ArXiv, abs/1705.04977, 2017.
Darin Tsui, Kunal Talreja, Daniel Saeedi, and Amirali Aghazadeh. Protein circuit tracing via cross-
744
745
746
747
748
749
layer transcoders. ArXiv, abs/2602.12026, 2026.
Kevin Wang, Alexandre Variengien, Arthur Conmy, Buck Shlegeris, and J. Steinhardt. Interpretabil-
ity in the wild: a circuit for indirect object identiﬁcation in gpt-2 small. ArXiv, abs/2211.00593,
2022.
Zhengxuan Wu, Atticus Geiger, Christopher Potts, and Noah D. Goodman. Interpretability at scale:
750
751
752
753
754
755
Identifying causal mechanisms in alpaca. ArXiv, abs/2305.08809, 2023.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
Jijun Xiang, Tao Wang, Pengxiang Wang, Cheng Chen, Nian Wang, Jiping Cao, and Qiying
756
757
Wang. Synergistic kolmogorov–arnold networks and ﬁdelity-gated transformer for hyperspec-
tral anomaly detection. Remote Sensing, 2025.
Peiyu Yang, Naveed Akhtar, Zeyi Wen, and Ajmal Saeed Mian. Local path integration for attribu-
tion. In AAAI Conference on Artiﬁcial Intelligence, pp. 3173–3180, 2023.
Tianchi Yang, Cheng Yang, Luhao Zhang, Chuan Shi, Maodi Hu, Huaijun Liu, Tao Li, and Dong
758
759
760
761
762
763
Wang. Co-clustering interactions via attentive hypergraph neural network. Proceedings of the 45th
International ACM SIGIR Conference on Research and Development in Information Retrieval,
2022.
Lin Zhang, Wenshuo Dong, Zhuoran Zhang, Shu Yang, Lijie Hu, Ninghao Liu, Pan Zhou, and
Di Wang. Eap-gp: Mitigating saturation effect in gradient-based automated circuit identiﬁcation.
ArXiv, abs/2502.06852, 2025.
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
Table 5: MIB circuit localization results for Llama 3.1 models, CMD scores (lower is better). Results
averaged over 3 random seeds.
Method
IOI
Arithmetic
MCQA
ARC (E)
ARC (C)
Average
812
813
814
815
816
817
Random Baseline
0.74
0.75
0.74
0.74
0.74
0.74
EAP (mean)
0.04
0.07
0.16
0.28
0.20
0.15
EAP (CF)
0.01
0.01
0.09
0.11
0.18
0.08
EAP-IG-inp. (CF)
0.01
0.00
0.14
0.11
0.22
0.10
EAP-IG-act. (CF)
0.01
0.00
0.13
0.30
0.37
0.16
NAP (CF)
0.29
0.28
0.32
0.69
0.69
0.45
NAP-IG (CF)
0.19
0.18
0.33
0.67
0.67
0.41
IFR
0.83
0.22
0.48
0.64
0.76
0.59
CP-GRASSMANN (Ours)
0.01
0.00
0.11
0.15
0.15
0.08
818
819
820
821
822
823
Table 6: Peak RAM and accuracy of PARAFAC initialization strategies (S=6). init="random"
resolves the O(K4) memory wall, reducing peak RAM at K=500 from ∼500 GB to 0.30 GB while
retaining a relative Frobenius error below 10−11.
K
R
init="svd" Peak RAM
init="random" Peak RAM
random Time (s)
Rel. Frobenius Err.
100
50
1.65 GB
0.09 GB
0.03
2.26 × 10−12
824
825
826
827
828
300
50
∼65 GB (OOM)
0.16 GB
0.17
5.12 × 10−12
500
50
∼500 GB (OOM)
0.30 GB
0.48
8.06 × 10−13
1000
50
∼8 TB (OOM)
0.92 GB
2.01
1.66 × 10−11
A
MECHANISTIC INTERPRETABILITY BENCHMARK (MIB) RESULTS
829
830
831
832
833
834
We evaluate CP-GRASSMANN on the circuit localization track of the Mechanistic Interpretability
Benchmark (MIB) (Mueller et al., 2025) using Llama 3.1 8B across ﬁve core tasks: Indirect Object
Identiﬁcation (IOI), Arithmetic, MCQA, ARC-Easy (E), and ARC-Challenge (C). Following MIB
protocols, we report Cumulative Model Deviation (CMD) scores, where lower scores indicate better
task-speciﬁc mechanism recovery.
835
836
837
838
839
840
As shown in Table 5, CP-GRASSMANN achieves state-of-the-art performance on MIB, tying for
best on IOI (0.01) and Arithmetic (0.00) and achieving an overall average CMD score of 0.08.
B
RESOLVING THE CP-TENSOR FACTORIZATION MEMORY WALL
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
The scalability memory wall noted in Section 4.6 arises from TensorLy’s default SVD initializa-
tion. When factorizing the 3rd-order interaction tensor T ∈RK×K×S, parafac(init="svd")
computes a truncated SVD of the step-mode unfolding of shape (S, K2).
TensorLy sets
full matrices = (n eigenvecs > min dim) with min dim = min(S, K2) = S; when-
ever the target rank exceeds S (e.g., R > 6 for S=6), this forces numpy.linalg.svd to materi-
alize the full dense right-singular matrix V ∈RK2×K2. At K=500 this requires (5002)2×8 bytes =
500 GB, and at K=1000 it requires 8 TB (MemoryError). init="randomized svd" does
not help, as its range-ﬁnder falls back to exact SVD on the reduced matrix, re-triggering the same
allocation.
Replacing init="svd" with init="random" eliminates the K2×K2 materialization entirely,
dropping peak RAM scaling from O(K4) to O(K2S) while preserving factorization accuracy (Ta-
ble 6). We have adopted this one-line ﬁx in our implementation.
852
853
854
855
856
857
C
REFERENCE CORPUS SIZE AND DISTANCE METRIC SENSITIVITY
858
859
860
861
862
863
Figure 5 assesses reference corpus size Nref ∈{25, 50, 100, 300, 1000} and retrieval distance met-
rics (Cosine, Euclidean, diffmean). While retrieval ﬁdelity cos(zanchor, x′) increases monotonically
from ∼0.69 (Nref = 25) to ∼0.84 (Nref = 1000), downstream circuit sparsity is remarkably stable:
even a small corpus (Nref = 25) recovers compact circuits (∼96–104 nodes for Cosine retrieval).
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
Figure 5: Impact of reference corpus size Nref and retrieval distance metrics on anchor ﬁdelity
and circuit sparsity across the nounpp and rc benchmark tasks. Panels (a) and (b) report the re-
trieval ﬁdelity measured by cosine similarity to true paired counterfactual activations, comparing
Cosine Distance, Euclidean Distance, and diffmean Class Mean against the clean baseline. Panels
(c) and (d) show the minimum node count required to achieve faithfulness of at least 0.8. Although
anchor retrieval ﬁdelity improves consistently with larger reference pools, downstream circuit spar-
sity is highly robust across corpus scales, conﬁrming that small reference pools sufﬁce for efﬁcient
counterfactual-free circuit discovery.
Cosine distance slightly outperforms Euclidean distance, while diffmean achieves the highest cosine
ﬁdelity to true counterfactuals (∼0.87–0.90).
889
890
891
892
893
894
D
ARCHITECTURAL GENERALIZATION ON GEMMA-2 MODELS
895
896
897
898
899
900
To verify architectural generalization beyond Llama 3.1, we evaluate CP-GRASSMANN on
Gemma-2-2B and Gemma-2-9B across the SVA benchmark, comparing MLP activation bases
against Gemma Scope SAE bases (16k and 65k latent widths) (Lieberum et al., 2024). Across
both Gemma-2 models, pre-down projection MLP activations consistently yield circuits ∼100×
sparser than MLP outputs, closing the gap with high-capacity SAEs while avoiding reconstruction
error.
E
CASE STUDIES ON SPECIALIZED TASKS
901
902
903
904
905
To demonstrate qualitative interpretability, we apply CP-GRASSMANN to four specialized tasks:
Multi-Hop State Capitals retrieval, Arithmetic Addition, Multilingual Antonyms, and User Model-
ing. To uncover attribute-sensitive neurons in a supervised manner, we compute the Area Under the
Receiver Operating Characteristic curve (AUROC) for each node v based on its attribution score
separation between positive and negative example classes:
906
907
908
909
910
911

(10)
Attrv(x+) > Attrv(x−)
AUROC(v) = Px+∼D+,x−∼D−
912
913
914
915
916
917
1. State Capitals Circuit: On the multi-hop reasoning query ”What is the capital of the state con-
taining Dallas?”, CP-GRASSMANN isolates a 23-neuron core circuit that clusters into six func-
tional groups: Capital (e.g., L20/N3520+), State (e.g., L19/N4478+), Dallas (e.g., L5/N8659+),
Texas (e.g., L21/N3093+), Say a capital (e.g., L17/N3663+), and Say Austin (e.g., L31/N4876+).
Causal activation steering (α ∈[−4, 4]) validates their functional roles: steering the single ”Say a
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
capital” neuron L23/N8079- ﬂips the model’s top output prediction from the capital (Austin) to the
state (Texas) across a majority of dataset examples.
2. Arithmetic Addition Circuit: On 10,000 two-digit addition prompts (x+y), supervised AUROC
scoring reveals monosemantic neurons for (x+y) mod 10 (e.g., L21/N10677 with AUROC ≥0.95
showing a modular diagonal attribution heatmap), mod2 parity (L21/N9178), and tens-digit sum
estimation ⌊(x + y)/10⌋(e.g., L28/N9549).
920
921
922
923
924
925
3. Multilingual Antonyms Circuit: On 54 prompts across 9 languages and 6 core concepts (big,
small, fast, slow, hot, cold), CP-GRASSMANN isolates language-speciﬁc neurons (L31/N8258 for
Chinese output), language-agnostic concept neurons (L16/N1694 for hot), and attribute axis neurons
(L14/N13885 for temperature).
4.
User Modeling Circuit:
On Wikipedia infobox demographic inference prompts, CP-
GRASSMANN isolates speciﬁc early-to-middle layer neurons encoding inferential beliefs about
user gender demographics prior to output generation.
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
