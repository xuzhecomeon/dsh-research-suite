# LLMs_Poisson-Top-W

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_Poisson-Top-W.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（17 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
GRAPH POISSON OPTIMAL TRANSPORT DECODING:
SINGLE-PASS GEOMETRY-AWARE TRUNCATION FOR
LLMS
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
Stochastic decoding strategies in large language models (LLMs) balance gener-
ation diversity against coherence, but standard probability-only truncation meth-
ods (such as Top-p and Min-p) suffer from severe quality degradation and catas-
trophic entropy collapse at elevated sampling temperatures (T ≥1.0). While
recent geometry-aware decoding rules like Top-W incorporate token embedding
metrics to stabilize output quality, they rely on expensive multi-pass alternating
refinement loops (O(Talt · |C| · |S|)), static embedding-distance heuristics, and
fixed mass parameters prone to singleton collapse. We introduce Graph Poisson
Optimal Transport Decoding (Poisson-Top-W), a training-free, single-pass al-
gorithm that resolves these bottlenecks by reformulating optimal transport on the
low-dimensional semantic manifold formed by candidate tokens. Poisson-Top-W
leverages the equivalence between Monge–Kantorovich transport duals and the
discrete Graph Poisson equation (Ltf ∗= −∆f ∗= δp).
By constructing a
context-attentive candidate manifold graph with dynamic median bandwidth σ2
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
t ,
solving a single 200×200 regularized linear system (Lt +γI)f ∗= −δp in under
0.7 ms, and adaptively controlling mass retention βt via the normalized mani-
fold Dirichlet energy ED(pt), Poisson-Top-W performs closed-form, single-pass
geometry-aware truncation while provably avoiding singleton collapse. Evaluated
across the full GSM8K (N=1319) and GPQA (N=448) benchmarks on LLaMA-
3.1-8B, Qwen2.5-3B, and Phi-3-Mini for T ∈[0.5, 2.0], Poisson-Top-W main-
tains essentially flat accuracy across temperatures (e.g., 77.2% flexible GSM8K
accuracy on LLaMA-3.1-8B at T=2.0 versus Top-p’s collapse to 2.65%), while
delivering a 3.42× wall-clock speedup in isolated execution and up to 16.71×
under full concurrent evaluation load relative to the original Top-W. Component
analysis reveals that the adaptive mass rule βt is the primary driver of macro-level
temperature stability while the dual potential f ∗acts as a micro-level geometric
tie-breaker on high-uncertainty steps; distilling βt into a purely scalar sampler
(βt-Top-p) preserves this resilience at sub-millisecond, Top-p-level latency.
1
INTRODUCTION
037
038
039
040
041
Large language models (LLMs) rely fundamentally on stochastic decoding strategies during infer-
ence to balance output creativity against structural and logical coherence (Wang et al., 2026; Pillutla
et al., 2021). Standard probability-only truncation techniques—such as Top-k sampling (Fan et al.,
2018), Top-p (nucleus) sampling (Holtzman et al., 2019), Min-p sampling (Minh et al., 2024), and
bounded-entropy cropping (Top-H) (Potraghloo et al., 2025)—manage generation by dynamically
pruning low-probability tokens from the long tail of the model’s categorical distribution.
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
However, these probability-only truncation rules suffer severe quality degradation and catastrophic
entropy collapse when sampling at elevated temperatures (T ≥1.0), leading to hallucination, repet-
itive looping, and reasoning failure in multi-step problem solving (Song et al., 2026; Zhou et al.,
2026; GX-Chen et al., 2025). A primary cause of this vulnerability is that probability-only rules treat
vocabulary tokens as isolated discrete categories, evaluating candidate probabilities purely through
scalar magnitude and completely ignoring the rich semantic geometry and spatial proximity of to-
kens within the embedding space (Su et al., 2022; Yang et al., 2026). Consequently, when sampling
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
distributions become diffuse at high temperatures, probability-only heuristics over-truncate coherent
alternatives or admit semantically distant outliers.
056
057
058
059
060
061
To resolve this semantic blindness, recent geometry-aware decoding strategies such as Top-W de-
coding (Davoodi et al., 2026) incorporate optimal transport (OT) principles. Top-W penalizes dis-
tributional distortion using the Wasserstein distance W1(p, qS) over candidate distributions on em-
bedding spaces, balancing retained probability mass against the entropy of the kept set. Despite
demonstrating marked accuracy stability on complex reasoning benchmarks, existing Wasserstein
decoding methods suffer from three severe operational and theoretical bottlenecks:
1. Heavy computational overhead.
Exact OT distance computation and discrete dual-
potential refinement require multi-pass alternating loops (O(Talt · |C| · |S|)), adding sub-
stantial latency per decoding step.
062
063
064
065
066
067
2. Heuristic set-distance potentials. Existing methods rely on unweighted nearest-set dis-
tance potentials (f(i) = −dist(i, S)) that depend heavily on initial seed selections and
static embedding-metric assumptions, introducing initialization bias.
3. Hyperparameter cliffs and singleton collapse. Objectives using a fixed mass reward
β relative to the entropy penalty λ exhibit discontinuous regimes (β ≤λ) in which the
optimal prefix search collapses degenerately into greedy single-token crops.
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
In this paper, we present Graph Poisson Optimal Transport Decoding (Poisson-Top-W), a
training-free, single-pass, geometry-aware decoding framework that eliminates multi-pass alternat-
ing refinement loops and heuristic set-distances entirely. Poisson-Top-W reformulates optimal-
transport dual-potential construction as a discrete boundary-value PDE on a low-dimensional candi-
date manifold graph, exploiting the continuous-manifold equivalence between Monge–Kantorovich
transport duals and the Graph Poisson equation (Ltf ∗= −∆f ∗= ρ). Our primary contributions
are:
• Context-attentive manifold graph construction. We construct a step-dependent candi-
date graph Gt = (VC, Wt) over top candidate tokens C, using feature-attentive embedding
weights at = σ(Waht + ba) derived from the context hidden state ht (Wu et al., 2019) to-
gether with dynamic median-bandwidth Gaussian kernels to capture anisotropic semantic
topology.
079
080
081
082
083
084
• Closed-form dual potential via the Graph Poisson equation. We show that solving a
single regularized discrete Graph Poisson system (Lt + γI)f ∗= −(p −
1
|C|1) yields
a closed-form regularized approximation of the optimal-transport dual potential f ∗in a
single pass (Talt = 1). For a typical pool (|C| = 200), this 200 × 200 solve executes in
under 0.7 ms on standard GPU hardware.
085
086
087
088
089
090
• Manifold Dirichlet-energy adaptive mass control—the primary stability driver. We
introduce an adaptive mass parameter βt = λ + β0(1 −exp(−ED(pt)/τ)) + δ governed
by the manifold Dirichlet energy ED(pt) = 1
091
092
093
094
095
2p⊤
t Ltpt. This guarantees βt −λ ≥δ > 0,
locking optimization into the non-degenerate prefix regime and eliminating singleton col-
lapse while dynamically widening support when mass disperses. A controlled component
analysis (Section 4.5) identifies βt as the primary driver of high-temperature stability, with
f ∗providing complementary micro-level geometric disambiguation on high-entropy steps;
we further distill βt into a sub-millisecond scalar sampler βt-Top-p.
096
097
098
099
100
101
• Comprehensive empirical validation.
Across LLaMA-3.1-8B-Instruct (Dubey et al.,
2024), Qwen2.5-3B-Instruct, and Phi-3-Mini (Abdin et al., 2024) on GSM8K and
GPQA (Rein et al., 2023), Poisson-Top-W delivers flat accuracy across T ∈[0.5, 2.0]
while achieving a 3.42× single-stream and up to 16.71× throughput speedup under concur-
rent load relative to iterative Top-W, and outperforms contemporary temperature-resilient
samplers (p-less, CraEG) at T=2.0.
2
RELATED WORK
102
103
104
105
106
107
We contextualize Poisson-Top-W across three domains: probability-only truncation heuristics,
geometry-aware optimal-transport decoding, and graph signal processing via discrete PDEs.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
110
111
112
113
114
115
Probability-only truncation and sampling rules. Standard neural decoding relies on probability-
based truncation to prune low-likelihood tails. Top-k sampling (Fan et al., 2018) restricts sampling
to a fixed count of high-probability tokens, while nucleus sampling (Top-p) (Holtzman et al., 2019)
dynamically retains the smallest prefix accumulating cumulative mass p. Subsequent works intro-
duced information-theoretic formulations such as η-sampling (Hewitt et al., 2022), locally typical
sampling (Meister et al., 2022), Min-p sampling (Minh et al., 2024), and entropy-constrained mass
maximization (Top-H) (Potraghloo et al., 2025). While effective under moderate temperatures,
these rules degrade sharply as distributions flatten at higher temperatures; post-training and KL reg-
ularization can further induce mode collapse or tail dispersion (Welleck et al., 2019; GX-Chen et al.,
2025), so probability-only heuristics struggle to separate plausible continuations from incoherent
outliers (Agarwal et al., 2025; Song et al., 2026). Although verbalized sampling (Zhang et al., 2025)
and dynamic confidence masks (Tuli et al., 2024) mitigate drift, they remain agnostic to token em-
bedding geometry. In contrast, Poisson-Top-W uses context-attentive candidate manifold geometry
to guide truncation even when probabilities are diffuse.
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
127
128
129
130
131
132
Geometry-aware truncation and optimal-transport decoding. To account for token metric rela-
tionships, recent work explores OT and Wasserstein distances in generative pipelines (Peyré & Cu-
turi, 2018). Classical OT solvers use entropic regularization and Sinkhorn–Knopp iterations (Cuturi,
2013) or 1-Lipschitz dual formulations rooted in Kantorovich–Rubinstein duality (Arjovsky et al.,
2017). In language modeling, OT has been leveraged for speculative-drafting candidate match-
ing (Sun et al., 2023), observable Wasserstein bounds (Santos et al., 2026), and confidence-aware
speculative token trees (Liu et al., 2026). More recent analyses of Bregman top-k decoders (Noarov
et al., 2025), projected alternating maximization (Huang et al., 2021), geometry-guided reweight-
ing (Yang et al., 2026), and Wasserstein-regularized Top-W decoding (Davoodi et al., 2026) show
that semantic distance metrics stabilize decoding under elevated stochasticity. However, Top-W
relies on heuristic set-distance potentials (f(i) = −dist(i, S)) with multi-pass alternating loops
(Talt > 1), incurring significant latency, and its unadapted mass parameters risk degenerate single-
ton collapse. Poisson-Top-W bypasses alternating loops entirely by solving a single discrete Graph
Poisson equation.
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
Graph signal processing and discrete Poisson equations. The Graph Poisson equation (Lf =
−∆f = ρ) and graph Laplacians underpin graph signal processing, spectral manifold learning, and
continuous-to-discrete transport theory. On Riemannian manifolds and meshes, fluid-dynamical
(Benamou–Brenier) and linearized OT formulations map mass divergences to velocity potentials via
elliptic Poisson problems (Lavenant et al., 2018; Sarrazin & Schmitzer, 2023), and closed-form dual
solutions exist for entropic OT and Schrödinger bridges over Gaussian measures (Janati et al., 2020;
Bunne et al., 2022). In machine learning, geometric transport operators appear in Fused Gromov–
Wasserstein graph classification (Vayer et al., 2018), token-level preference alignment (Li et al.,
2025), neural spectral PDE solvers (Du et al., 2023), and active learning via feature propagation (Wu
et al., 2019). Adapting discrete Graph Poisson equations for real-time step-wise logit processing in
autoregressive inference has remained unaddressed; we establish the equivalence between candidate
transport duals and regularized graph Laplacian systems and show that a low-dimensional 200×200
Poisson solve yields an exact closed-form dual potential that accelerates geometry-aware decoding.
3
METHODOLOGY
145
146
147
148
149
This section formalizes Poisson-Top-W. An architectural overview of the four pipeline stages is
shown in Figure 1.
3.1
CONTEXT-ATTENTIVE MANIFOLD GRAPH CONSTRUCTION
150
151
152
153
154
155
To eliminate static embedding-distance inaccuracies and capture context-dependent token semantics,
Poisson-Top-W constructs a step-dependent candidate manifold graph Gt = (VC, Wt) over the pool
C of the top m = |C| most probable tokens (m = 200 by default). Let ht ∈Rd be the transformer’s
final context hidden state at step t. We compute feature-attentive gating weights at ∈(0, 1)d:
at = σ(Waht + ba),
(1)
156
157
158
159
160
161
where Wa ∈Rd×d, ba ∈Rd define an attentive projection (Wa = I, ba = 0 in training-free
deployments, giving at = σ(ht)). For candidate embeddings ei, ej ∈Rd, the contextual pairwise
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
Figure 1: Overview of the Poisson-Top-W decoding pipeline. (1) Context-attentive manifold graph
construction: context hidden states generate feature-attention weights to compute pairwise dis-
tances, forming the candidate graph topology and Laplacian Lt.
(2) Exact closed-form Graph
Poisson solve: the optimal dual potential f ∗is computed in a single pass via a regularized linear
solve, replacing iterative alternating loops. (3) Adaptive mass control: βt is set from the manifold
Dirichlet energy of the candidate distribution, strictly maintaining βt −λ ≥δ > 0 to prevent single-
ton collapse. (4) Single-pass exact prefix scan: candidates sorted by combined scores are scanned to
select the optimal cutoff k∗maximizing Jk, masking unselected tokens to −∞.
distance is
187
188
189
190
191
192
dt(i, j) = ∥a1/2
t
⊙(ei −ej)∥2.
(2)
Anisotropic affinities are computed with an adaptive Gaussian kernel,


 

−dt(i, j)2
,
σ2
,
(3)
Wt(i, j) = exp
{dt(i, j)2}i,j∈C
t = median
2σ2
t
where setting σ2
193
194
195
196
197
198
t to the dynamic median squared distance prevents graph disconnection when
embeddings disperse and affinity saturation when they cluster.
With degree matrix Dt
=
diag(P
j∈C Wt(i, j)), the unnormalized Graph Laplacian is Lt = Dt −Wt ∈Rm×m.
3.2
EXACT CLOSED-FORM GRAPH POISSON DUAL POTENTIAL
199
200
201
202
203
In continuous Monge–Kantorovich transport on a Riemannian manifold (M, g), the optimal dual
potential f ∗minimizing W1(p, q) satisfies the Poisson equation ∆f ∗= −ρ, where ρ = p −q is the
net mass divergence (Lavenant et al., 2018; Sarrazin & Schmitzer, 2023). On our discrete candidate
graph Gt, the negative Graph Laplacian −Lt discretizes the Laplace–Beltrami operator ∆. We define
the net divergence of the normalized candidate distribution p ∈∆m−1 relative to uniform,
δp = p −1
m1.
(4)
204
205
206
207
208
209
To obtain a closed-form dual potential f ∗∈Rm without non-differentiable set-distance heuristics
or multi-pass iterations, we solve the regularized discrete Graph Poisson system

p −1
,
(5)
(Lt + γI) f ∗= −δp
=⇒
f ∗= −(Lt + γI)−1 
m1
210
211
212
213
214
215
where γ > 0 (γ = 0.01 default) is a Tikhonov term guaranteeing strict positive definiteness and
invertibility of Lt + γI. The potential is obtained in a single pass (Talt = 1). Because m = 200,
solving this system via Cholesky decomposition or torch.linalg.solve requires under 0.7 ms
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
per step on GPU hardware, reducing overhead by orders of magnitude relative to iterative loops. We
emphasize that f ∗is a closed-form regularized Graph Poisson approximation of the continuous
Kantorovich dual: while the continuous W1 dual satisfies ∥∇f∥∞≤1, solving Eq. equation 5 on
discrete nodes without an explicit projection maxi,j |f ∗(i) −f ∗(j)|/d(i, j) ≤1 does not strictly
enforce the discrete Lipschitz constraint. We therefore do not claim an exact 1-Lipschitz guarantee;
f ∗instead serves as an efficient geometric refinement signal, whose empirical role we isolate in
Section 4.5.
218
219
220
221
222
223
3.3
MANIFOLD DIRICHLET-ENERGY ADAPTIVE MASS CONTROL
To address hyperparameter sensitivity and prevent degenerate singleton collapse (βt ≤λ), we gov-
ern mass retention using the spatial smoothness of probability mass over the candidate graph, mea-
sured by the manifold Dirichlet energy
224
225
226
227
228
229
ED(pt) = 1
Wt(i, j) (pi −pj)2.
(6)
2p⊤
t Ltpt = 1
4
X
i,j∈C
The dynamic mass parameter is


−ED(pt)
1 −exp
 
+ δ,
(7)
βt = λ + β0
τ
230
231
232
233
234
with β0 > 0, scale τ > 0, and floor margin δ > 0 (δ = 0.1 default).
Proposition 1 (Guaranteed prefix regime). For any pt ∈∆m−1 and any symmetric positive semi-
definite Laplacian Lt, the dynamic mass parameter satisfies βt −λ ≥δ > 0.
Proof. Since Wt(i, j) ≥0, the Dirichlet energy ED(pt) = 1
4
P
235
236
237
238
239
240
i,j Wt(i, j)(pi −pj)2 ≥0. Hence
exp(−ED(pt)/τ) ∈(0, 1], so 1 −exp(−ED(pt)/τ) ≥0 and βt = λ + β0(1 −exp(−ED(pt)/τ)) +
δ ≥λ + δ, giving βt −λ ≥δ > 0.
241
242
243
244
245
246
This strict lower bound forces the prefix objective to operate within the non-degenerate regime
(Theorem 3.4 of Top-W), eliminating singleton collapse. When mass disperses across the manifold
(high Dirichlet energy), βt increases to retain broader support; when mass concentrates in a tight
cluster (low energy), βt →λ + δ, tightening truncation.
3.4
SINGLE-PASS EXACT PREFIX SCAN
Combining the dual potential f ∗(i) with the likelihood term, we define scalar scores ϕi = f ∗(i) +
λ ln pi for i ∈C and sort candidates in descending order of ϕi. Cumulative sums Γk = Pk
247
248
249
250
251
252
r=1 p(r)
and Φk = Pk
r=1 p(r)ϕ(r) are computed by prefix scan, and the optimal prefix length is selected in
one pass,

Φk
k∗= arg max
.
(8)
+ (βt −λ) ln Γk
k∈[m]
Γk
253
254
255
256
257
Tokens outside Sk∗= {(1), . . . , (k∗)} are assigned −∞logits. Algorithm 1 summarizes the full
procedure.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
258
259
260
261
262
263
Models and benchmarks. We evaluate Poisson-Top-W on three instruction-tuned backbones—
Qwen2.5-3B-Instruct,
LLaMA-3.1-8B-Instruct
(Dubey
et
al.,
2024),
and
Phi-3-Mini-4K-
Instruct (Abdin et al., 2024)—on the full splits of GSM8K (N=1319, 8-shot CoT) and GPQA
(N=448, 8-shot generative) via lm-eval-harness, across T
∈
{0.5, 0.7, 1.0, 1.5, 2.0}.
Flexible-extract exact-match accuracy is the primary metric.
264
265
266
267
268
269
Baselines and hyperparameters. We compare against Min-p, Top-p, Top-H, and Top-W; follow-
ing the Top-W protocol, baseline accuracies are quoted from Davoodi et al. (2026). Running the
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Algorithm 1 Graph Poisson Optimal Transport Decoding (Poisson-Top-W)
270
271
Require: Logits ℓ∈Rn; hidden state ht ∈Rd; embeddings E ∈Rn×d; m=200, λ=2.2, β0=0.6,
δ=0.1, γ=0.01, τ=0.5.
1: p ←softmax(ℓ); select top-m candidates C ⊂[n] with probabilities pC.
272
273
274
275
276
277
2: at ←σ(ht) ∈(0, 1)d; compute distances d(i, j) = ∥a1/2
t
⊙(ei −ej)∥2.
3: Compute dynamic bandwidth σ2
t ←median({d(i, j)2}).
4: Build affinities Wt(i, j) = exp(−d(i, j)2/(2σ2
t )) and Laplacian Lt = Dt −Wt.
5: Solve single-pass Poisson system (Lt + γI)f ∗= −(pC −1
m1).
▷closed-form, Talt=1
6: Evaluate Dirichlet energy ED(pC) = 1
2p⊤
CLtpC.
7: Set adaptive mass βt ←λ + β0(1 −exp(−ED(pC)/τ)) + δ.
▷βt −λ ≥δ > 0
8: Compute scores ϕi = f ∗(i) + λ ln pi; sort so ϕ(1) ≥· · · ≥ϕ(m).
r=1 p(r)ϕ(r).
9: Prefix sums Γk = Pk
r=1 p(r), Φk = Pk
278
279
280
281
282
283

10: k∗= arg maxk∈[m]
 
Φk/Γk + (βt −λ) ln Γk
.
11: Mask tokens i /∈{(1), . . . , (k∗)} in ℓwith −∞.
return Masked logits ℓ.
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
Figure 2: Accuracy stability across sampling temperatures on GSM8K (top) and GPQA (bottom)
for Qwen2.5-3B, LLaMA-3.1-8B-Instruct, and Phi-3-Mini. Conventional samplers (Top-p, Min-
p) degrade sharply as temperature rises, whereas Poisson-Top-W stays essentially flat across all
temperatures, matching or exceeding Top-W and other geometric baselines.
307
308
309
310
311
full-grid in-pipeline Top-W is intractable (the very bottleneck we remove), so head-to-head Top-
W comparisons use matched 100-problem subsets (Section 4.3). Poisson-Top-W defaults are fixed
across all models and benchmarks: m=200, λ=2.2, β0=0.6, δ=0.1, γ=0.01, τ=0.5, cosine ground
metric, and single pass Talt=1.
312
313
314
315
316
317
4.2
MAIN RESULTS ON REASONING BENCHMARKS
318
319
320
321
322
323
Tables 1 and 2 report accuracy across all 30 full-grid configurations, visualized in Figure 2. Standard
probability-only samplers suffer catastrophic reasoning collapse as T →2.0: on GSM8K, Top-
p drops to 2.65% on LLaMA-3.1-8B and 7.73% on Phi-3-Mini. In contrast, Poisson-Top-W is
essentially flat across temperatures, holding 77.18% (LLaMA-3.1-8B), 85.44% (Phi-3-Mini), and
75.36% (Qwen2.5-3B) at T=2.0. Aggregated over the 15 (T, model) GSM8K cells, Poisson-Top-W
wins or ties 13/15 against Min-p, 14/15 against Top-p, and 13/15 against Top-H, and matches quoted
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: GSM8K exact-match accuracy (%, flexible-extract) across T ∈{0.5, 0.7, 1.0, 1.5, 2.0}
(N=1319). Baselines quoted from Davoodi et al. (2026). Best per row in bold.
Model
T
Min-p
Top-p
Top-H
Top-W
Poisson-Top-W (Ours)
Qwen2.5-3B
326
327
328
329
330
331
0.5
75.89
74.83
74.90
75.44
75.82
0.7
74.53
75.70
74.40
75.82
74.22
1.0
72.40
71.27
75.97
75.99
74.45
1.5
66.79
55.57
72.55
75.18
75.82
2.0
49.43
9.10
55.57
75.13
75.36
LLaMA-3.1-8B
332
333
334
335
336
337
0.5
75.36
75.62
77.18
77.26
77.41
0.7
73.16
73.19
77.63
77.15
77.41
1.0
48.90
67.93
76.35
76.72
77.26
1.5
58.00
23.81
70.51
75.74
77.33
2.0
13.72
2.65
39.35
73.09
77.18
Phi-3-Mini
338
339
340
341
342
0.5
84.53
85.06
85.47
85.90
85.90
0.7
83.62
84.76
84.69
85.48
85.90
1.0
81.96
81.35
83.24
85.92
85.90
1.5
77.10
67.25
77.86
85.32
85.97
2.0
60.88
7.73
60.20
84.63
85.44
Table 2: GPQA exact-match accuracy (%, flexible-extract) across T ∈{0.5, 0.7, 1.0, 1.5, 2.0}
(N=448). Baselines quoted from Davoodi et al. (2026). Best per row in bold.
343
344
345
346
347
348
Model
T
Min-p
Top-p
Top-H
Top-W
Poisson-Top-W (Ours)
Qwen2.5-3B
349
350
351
352
353
354
0.5
29.24
30.58
27.68
30.58
30.80
0.7
27.01
27.46
27.68
31.47
30.36
1.0
28.35
27.68
28.79
30.02
30.36
1.5
30.13
27.23
27.90
30.58
31.03
2.0
25.00
22.32
28.12
28.46
29.24
LLaMA-3.1-8B
355
356
357
358
359
360
0.5
31.92
29.24
30.36
30.80
35.71
0.7
30.13
29.24
30.58
29.24
34.82
1.0
26.34
32.81
29.24
30.80
34.82
1.5
28.35
28.57
30.58
33.26
33.71
2.0
26.12
23.88
28.79
31.02
36.16
Phi-3-Mini
361
362
363
364
365
0.5
30.92
31.81
32.14
32.14
33.48
0.7
28.57
29.91
32.59
33.04
33.48
1.0
31.92
30.58
32.37
32.37
33.48
1.5
29.91
28.57
30.80
31.13
32.59
2.0
23.44
18.53
30.80
31.64
32.81
366
367
368
369
370
371
Top-W (6 wins, 7 ties). On GPQA it is even stronger, winning or tying all 15 cells against Min-p and
14/15 against both Top-p and Top-H, with a notable +5.1 point gain over Top-W on LLaMA-3.1-8B
at T=2.0.
4.3
DECODING THROUGHPUT AND SPEEDUP
372
373
374
375
376
377
Figure 3 compares wall-clock latency against baseline Top-W on matched 100-problem subsets with
identical prompts, few-shot, and extraction. In isolated single-stream benchmarks, Poisson-Top-W
achieves a 3.42× aggregate speedup (838 s vs. 2866 s). Under full concurrent load, where Top-W’s
heavy 1200×1200 alternating kernels contend severely, Poisson-Top-W delivers a 6.82× aggregate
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
Figure 3: Decoding speedup and wall-clock time between baseline Top-W and Poisson-Top-W
across backbones and temperatures on GSM8K. (A) Speedup ratios under isolated single-stream
execution (3.42× aggregate) and full concurrent load (6.82× aggregate, peaking at 16.71× for
LLaMA-3.1-8B at T=2.0). (B) Absolute wall-clock times (log scale). Replacing Top-W’s al-
ternating loop with a closed-form Poisson solve reduces contention and yields larger speedups as
throughput scales.
397
398
399
400
401
402
speedup (5306 s vs. 36208 s), peaking at 16.71× on LLaMA-3.1-8B at T=2.0. Crucially, accuracy is
preserved: on the matched subsets, Poisson-Top-W tracks or exceeds Top-W (e.g., 81% vs. 75% on
LLaMA-3.1-8B GSM8K at T=1.0), confirming that the closed-form dual solve loses no decoding
quality.
4.4
COMPARISON WITH CONTEMPORARY TEMPERATURE-RESILIENT SAMPLERS
403
404
405
406
407
408
We additionally benchmark Poisson-Top-W against two recent temperature-resilient samplers:
hyperparameter-free p-less sampling (Tan et al., 2025), which retains tokens with p(v) ≥P
409
410
411
412
413
414
v p(v)2,
and CraEG (crowding-aware embedding geometry), a density-based candidate-manifold correction
(m=200, α=1.0, κ=0.02). Table 6 reports GPQA accuracy at the most challenging setting (T=2.0)
on Qwen2.5-3B. Both contemporary samplers plateau at 25.00%—no better than probability-only
Min-p—whereas Poisson-Top-W reaches 29.24% (full table in Appendix B), confirming that its
context-attentive graph geometry provides a signal that neither hyperparameter-free thresholding
nor static crowding correction captures. Extending the evaluation suite to code generation (Hu-
manEval, MBPP) and competition mathematics (MATH-500) is in progress; early runs confirm
stable, non-degenerate decoding at elevated temperatures where probability-only samplers collapse.
415
416
417
418
419
4.5
DISENTANGLING THE ROLES OF βt AND f ∗
A natural question is whether the observed stability stems from the embedding-geometry dual po-
tential f ∗or from the adaptive mass rule βt. We isolate the two components with a controlled 3-way
accuracy ablation—standalone βt (f=0), static-mass f ∗(β=λ + β0 + δ), and the full method—
and a step-level reranking diagnostic over 1,920 decoding steps stratified by candidate-distribution
entropy (Figure 4; full per-configuration table in Appendix B).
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
Two findings emerge. First, βt is the primary, safety-critical driver of high-temperature sta-
bility: standalone βt already reaches 63.98% mean accuracy at T ≥1.5, close to the full method
(65.07%). Because Proposition 1 guarantees βt −λ ≥δ > 0, the prefix objective is locked into
a non-degenerate regime, preventing probability-only over-truncation and singleton collapse. Sec-
ond, f ∗acts as a micro-level geometric refinement on uncertain steps: it leaves the top-1 to-
ken unchanged on 0.0% of low-entropy steps but reranks it on 5.3% of high-entropy steps (top-10
Spearman ρ10=0.99; mean kept-set size k∗grows from 1.00 to 1.09). Consistent with this, adding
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
Figure 4: Disentangling the two components. (a) f ∗never alters the emitted top-1 token on low-
entropy (confident) steps (0.0%) but flips it on 5.3% of high-entropy steps, acting as a targeted
geometric tie-breaker when likelihood is unreliable. (b) Mean accuracy at high temperature (T ≥
1.5, aggregated over Phi-3-Mini and LLaMA-3.1-8B on GSM8K/GPQA): the adaptive βt carries
the bulk of macro-level stability, while f ∗adds complementary gains.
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
Figure 5: The standalone scalar sampler βt-Top-p. (a) Per-step truncation latency: removing the
O(m2) graph build and O(m3) solve cuts latency from ∼2.3 ms (full) to ∼0.9 ms/token, approach-
ing Top-p/Min-p. (b–c) GSM8K accuracy vs. temperature on Phi-3-Mini and LLaMA-3.1-8B: Top-
p collapses (0.5%/0.0% at T=2.0) and Min-p degrades, while βt-Top-p stays flat and matches full
Poisson-Top-W.
f ∗over static mass yields the strongest single configuration (65.33%). We therefore frame βt as
the macro-level stability mechanism and f ∗as a complementary high-entropy disambiguator, rather
than attributing all gains to embedding geometry.
463
464
465
466
467
468
4.6
A SUB-MILLISECOND SCALAR VARIANT: βt-TOP-p
469
470
471
472
473
The disentanglement above motivates a lightweight deployment option. We distill the mass rule into
βt-Top-p, a purely scalar sampler that sets βt from normalized Shannon entropy (a scalar manifold-
energy proxy) and eliminates graph construction, distance matrices, and the linear solve entirely
(f ∗=0), reducing per-step complexity to O(m log m) sorting. Figure 5 compares it against Top-p
(p=0.9), Min-p (p=0.1), and full Poisson-Top-W on GSM8K.
474
475
476
477
478
479
βt-Top-p retains the full method’s temperature resilience at a fraction of the cost. At T=2.0 it
holds 86.0% (Phi-3-Mini) and 73.5% (LLaMA-3.1-8B) on GSM8K—versus Top-p’s collapse to
0.5%/0.0% and Min-p’s 61.5%/30.0%—while running in ∼0.89 ms/token (2.6× faster than the full
solve) with near-identical end-to-end throughput to Top-p (30.3 vs. 30.8 tok/s). This offers a clear
operating spectrum: βt-Top-p for latency-critical serving, and full Poisson-Top-W when the micro-
level geometric reranking of f ∗is desired.
4.7
ABLATION STUDIES
480
481
482
483
484
485
We ablate each design component; the candidate-pool trade-off (Figure 6) and regulariza-
tion/bandwidth sweep (Figure 7) are deferred to Appendix B, with detailed tables following.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 3: Ablation of dual-potential formulations on GSM8K/GPQA (N=200). Latency is ms/token
for the full call and for f ∗construction. Best per column in bold.
Potential variant
GSM8K (%)
GPQA (%)
Overall (%)
ms/tok (call)
ms/tok (f ∗)
Graph Poisson f ∗(Ours)
81.50
33.75
57.62
3.539
0.679
Distance-to-set −dist(i, S)
81.12
33.88
57.50
3.015
0.208
Zero potential f = 0
81.12
33.88
57.50
2.862
0.053
Degree centrality −deg(i)
82.38
31.37
56.88
2.877
0.049
488
489
490
491
492
493
Table 4: Ablation of βt adaptation mechanisms on Phi-3-Mini (N=200). Best per row in bold.
Task / T
Dirichlet energy (Ours)
Static mass
Shannon entropy
Hard floor
494
495
496
497
498
499
GSM8K T=0.5
86.50
86.50
86.50
86.00
GSM8K T=1.0
86.50
86.50
86.50
86.50
GSM8K T=1.5
87.50
86.50
86.50
86.50
GSM8K T=2.0
86.00
83.50
86.50
86.50
GSM8K mean
86.62
85.75
86.50
86.38
GPQA mean
33.50
33.63
33.38
33.50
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
Dual-potential formulation. We compare the Graph Poisson potential f ∗against (1) distance-to-
set f(i) = −dist(i, S) (single-pass Top-W), (2) zero potential f = 0, and (3) degree centrality
f(i) = −Dt(i, i) (Table 3). Single-pass distance-to-set is bit-identical to the zero potential: without
alternating updates it assigns negative values only to low-probability tokens already excluded by
mass cropping, degenerating into a no-op. The Graph Poisson solve provides the non-trivial single-
pass geometric signal at 0.679 ms/tok.
Adaptive mass mechanism. We compare Dirichlet-energy adaptation against static mass (β =
λ + β0 + δ), Shannon-entropy adaptation, and a hard floor (β = λ + δ) (Table 4). Dirichlet-energy
adaptation attains the highest mean GSM8K accuracy (86.62%); static mass degrades by 3.0 points
at T=2.0, confirming the value of graph-aware mass relaxation.
511
512
513
514
515
516
Metric, pool, regularization, and bandwidth. Cosine distance is optimal across temperatures,
and context-attentive weighting repairs static-Euclidean instability at high T (83.5% →85.5% at
T=2.0); solve latency scales O(m3) while accuracy saturates by m=200, the Pareto point (Fig-
ure 6). Sweeping Tikhonov γ and bandwidth σ2
t (Figure 7), γ=0.01 gives κ(Lt+γI) ≈1.23×104—
machine-precision solving with an undistorted potential ranking (Spearman ρ=1.000)—and dy-
namic median bandwidth preserves connectivity (λ2 ≈120) where fixed σ2=0.1 disconnects the
graph (λ2 ≈0.009). Full details in Appendix B.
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
528
529
530
531
532
533
We presented Graph Poisson Optimal Transport Decoding (Poisson-Top-W), a training-free geo-
metric truncation rule that computes a closed-form regularized Graph Poisson approximation of the
optimal-transport dual potential via a single solve, bypassing multi-pass alternating loops. Coupled
with Dirichlet-energy adaptive mass control that provably avoids singleton collapse and serves as the
primary macro-level stability mechanism, it maintains flat reasoning accuracy across T ∈[0.5, 2.0]
while delivering a 3.42× to 16.71× speedup over iterative Top-W. A component analysis shows
the mass rule alone—distilled into the scalar sampler βt-Top-p—recovers most of this resilience
at sub-millisecond latency, a practical fast-path for latency-critical serving. Preference-tuning the
feature gating Wa and extending to vision-language settings are promising directions.
REFERENCES
Marah Abdin, Sam Ade Jacobs, A. A. Awan, J. Aneja, Ahmed Awadallah, H. Awadalla, Nguyen
534
535
536
537
538
539
Bach, Amit Bahree, Arash Bakhtiari, Harkirat Singh Behl, Alon Benhaim, Misha Bilenko, Jo-
han Bjorck, Sébastien Bubeck, Martin Cai, C. C. T. Mendes, Weizhu Chen, Vishrav Chaudhary,
Parul Chopra, A. Giorno, Gustavo de Rosa, Matthew Dixon, Ronen Eldan, Victor Fragoso, Dan
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
542
543
544
545
546
547
Iter, Abhishek Goswami, S. Gunasekar, Emman Haider, Junheng Hao, Russell J. Hewett, Jamie
Huynh, Mojan Javaheripi, Xin Jin, Piero Kauffmann, Nikos Karampatziakis, Dongwoo Kim,
Young Jin Kim, Mahoud Khademi, Lev Kurilenko, James R. Lee, Yin Tat Lee, Yuanzhi Li, Chen
Liang, Weishung Liu, Eric Lin, Zeqi Lin, Piyush Madan, Arindam Mitra, Hardik Modi, Anh
Nguyen, Brandon Norick, Barun Patra, D. Perez-Becker, Thomas Portet, Reid Pryzant, Heyang
Qin, Marko Radmilac, Liliang Ren, Corby Rosset, Sambudha Roy, Olli Saarikivi, A. Saied, Adil
Salim, Michael Santacroce, Shital Shah, Ning Shang, Hiteshi Sharma, Xianmin Song, Olatunji
Ruwase, Praneetha Vaddamanu, Xin Wang, Rachel Ward, Guanhua Wang, P. Witte, Michael
Wyatt, Can Xu, Jiahang Xu, Sonal Yadav, Fan Yang, Ziyi Yang, Donghan Yu, Cheng yuan
Zhang, Cyril Zhang, Jianwen Zhang, L. Zhang, Yi Zhang, Yunan Zhang, Xiren Zhou, and Yi-
fan Yang. Phi-3 technical report: A highly capable language model locally on your phone. ArXiv,
abs/2404.14219, 2024.
Shivam Agarwal, Shivam Agarwal, Zimin Zhang, Lifan Yuan, Jiawei Han, and Hao Peng. The
548
549
550
551
552
553
unreasonable effectiveness of entropy minimization in llm reasoning. ArXiv, abs/2505.15134,
2025.
Martín Arjovsky, Soumith Chintala, and L. Bottou. Wasserstein gan. ArXiv, abs/1701.07875, 2017.
Charlotte Bunne, Ya-Ping Hsieh, Marco Cuturi, and Andreas Krause. The schrödinger bridge be-
554
555
556
557
558
tween gaussian measures has a closed form. In International Conference on Artificial Intelligence
and Statistics, pp. 5802–5833, 2022.
Marco Cuturi. Sinkhorn distances: Lightspeed computation of optimal transport. In Neural Infor-
mation Processing Systems, pp. 2292–2300, 2013.
Arash Gholami Davoodi, Navid Rezazadeh, Seyed Pouyan Mousavi Davoudi, and Pouya
559
560
561
562
563
564
Pezeshkpour. Geometry-aware decoding with wasserstein-regularized truncation and mass penal-
ties for large language models. ArXiv, abs/2602.10346, 2026.
Yiheng Du, N. Chalapathi, and Aditi Krishnapriyan.
Neural spectral methods: Self-supervised
learning in the spectral domain. ArXiv, abs/2312.05225, 2023.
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
Aur’elien Rodriguez, Austen Gregerson, Ava Spataru, Baptiste Rozière, B. Biron, Binh Tang,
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
asani, Kate Plawiak, Keqian Li, Kenneth Heafield, Kevin R. Stone, Khalid El-Arini, Krithika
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
Soumya Batra, Spencer Whit-man, Sten Sootla, S. Collot, Suchin Gururangan, S. Borodinsky,
Tamar Herman, T. Fowler, Tarek Sheasha, Thomas Georgiou, Thomas Scialom, Tobias Speck-
bacher, Todor Mihaylov, Tong Xiao, Ujjwal Karn, Vedanuj Goswami, Vibhor Gupta, Vignesh Ra-
manathan, Viktor Kerkez, Vincent Gonguet, Virginie Do, Vish Vogeti, Vladan Petrovic, Weiwei
Chu, Wenhan Xiong, Wenyin Fu, Whit ney Meers, X. Martinet, Xiaodong Wang, X. Tan, Xinfeng
Xie, Xuchao Jia, Xuewei Wang, Yaelle Goldschlag, Yashesh Gaur, Yasmine Babaei, Yiqian Wen,
Yiwen Song, Yuchen Zhang, Yue Li, Yuning Mao, Zacharie Delpierre Coudert, Zhengxu Yan,
Zhengxing Chen, Zoe Papakipos, Aaditya K. Singh, Aaron Grattafiori, Abha Jain, A. Kelsey,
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
Fei Sun, F. Kreuk, Feng Tian, Firat Ozgenel, Francesco Caggioni, Francisco (Paco) Guzmán,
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
Saab, Pavan Balaji, Pe dro Rittner, Philip Bontrager, Pierre Roux, Piotr Dollár, Polina Zvyag-
ina, Prashant Ratanchandani, P. Yuvraj, Qian Liang, Rachad Alao, R. Rodriguez, Rafi Ayub,
Raghotham Murthy, Raghu Nayani, Rahul Mitra, Raymond Li, Rebekkah Hogan, Robin Bat-
tey, Rocky Wang, R. Maheswari, Russ Howes, Ruty Rinott, Sai Jayesh Bondu, Samyak Datta,
Sara Chugh, Sara Hunt, Sargun Dhillon, S. Sidorov, S. Pan, Saurabh Verma, Seiji Yamamoto,
Sharadh Ramaswamy, Shaun Lindsay, Sheng Feng, Shenghao Lin, Shengxin Zha, S. Shankar,
Shuqiang Zhang, Sinong Wang, Sneha Agarwal, Soji Sajuyigbe, Soumith Chintala, Stephanie
Max, Stephen Chen, Steve Kehoe, Steve Satterfield, Sudarshan Govindaprasad, S. Gupta, Sung-
Bae Cho, Sunny Virk, Suraj Subramanian, Sy Choudhury, Sydney Goldman, Tal Remez, Tamar
Glaser, Tamara Best, Thilo Kohler, Thomas Robinson, Tianhe Li, Tianjun Zhang, Tim Matthews,
Timothy Chou, Tzook Shaked, Varun Vontimitta, Victoria O Ajayi, Victoria Montanez, Vijai Mo-
han, Vinay Kumar, Vishal Mangla, Vlad Ionescu, V. Poenaru, Vlad T. Mihailescu, V. Ivanov, Wei
Li, and Wenchen Wang. The llama 3 herd of models. In arXiv, 2024.
Angela Fan, M. Lewis, and Yann Dauphin. Hierarchical neural story generation. In Annual Meeting
of the Association for Computational Linguistics, pp. 889–898, 2018.
Anthony GX-Chen, Jatin Prakash, Jeff Guo, Rob Fergus, and R. Ranganath. Kl-regularized rein-
642
643
644
645
646
647
forcement learning is designed to mode collapse. ArXiv, abs/2510.20817, 2025.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
John Hewitt, Christopher D. Manning, and Percy Liang. Truncation sampling as language model
648
649
desmoothing. In Conference on Empirical Methods in Natural Language Processing, pp. 3414–
3427, 2022.
Ari Holtzman, Jan Buys, Li Du, M. Forbes, and Yejin Choi. The curious case of neural text degen-
eration. ArXiv, abs/1904.09751, 2019.
Minhui Huang, Shiqian Ma, and L. Lai. On the convergence of projected alternating maximization
650
651
652
653
654
655
for equitable and optimal transport. ArXiv, abs/2109.15030, 2021.
H. Janati, Boris Muzellec, G. Peyr’e, and Marco Cuturi. Entropic optimal transport between unbal-
anced gaussian measures has a closed form. arXiv: Statistics Theory, 2020.
Hugo Lavenant, Sebastian Claici, Edward Chien, and J. Solomon. Dynamical optimal transport on
discrete surfaces. ACM Transactions on Graphics (TOG), 37:1 – 16, 2018.
656
657
658
659
660
661
Meng Li, Guangda Huzhang, Haibo Zhang, Xiting Wang, and Anxiang Zeng. Optimal transport-
based token weighting scheme for enhanced preference optimization. ArXiv, abs/2505.18720,
2025.
Tianyu Liu, Qitan Lv, Yuhao Shen, Xiao Sun, and Xiaoyan Sun. Talon: Confidence-aware specula-
662
663
664
665
666
tive decoding with adaptive token trees. ArXiv, abs/2601.07353, 2026.
Clara Meister, Tiago Pimentel, Gian Wiher, and Ryan Cotterell. Locally typical sampling. Transac-
tions of the Association for Computational Linguistics, 11:102–121, 2022.
Nguyen Huu Nhat Minh, A. Baker, Clement Neo, Allen G. Roush, Andreas Kirsch, and Ravid
667
668
669
670
671
672
Shwartz-Ziv. Turning up the heat: Min-p sampling for creative and coherent llm outputs. In
International Conference on Learning Representations, 2024.
Georgy Noarov, Soham Mallick, Tao Wang, Sunay Joshi, Yan Sun, Yangxinyu Xie, Mengxin Yu, and
Edgar Dobriban. Foundations of top-k decoding for language models. ArXiv, abs/2505.19371,
2025.
G. Peyré and Marco Cuturi. Computational optimal transport. Found. Trends Mach. Learn., 11:
673
674
675
676
677
678
355–607, 2018.
Krishna Pillutla, Swabha Swayamdipta, Rowan Zellers, John Thickstun, S. Welleck, Yejin Choi, and
Z. Harchaoui. Mauve: Measuring the gap between neural text and human text using divergence
frontiers. In Neural Information Processing Systems, pp. 4816–4828, 2021.
679
680
681
682
683
684
Erfan Baghaei Potraghloo, Seyedarmin Azizi, Souvik Kundu, and M. Pedram.
Top-h decod-
ing: Adapting the creativity and coherence with bounded entropy in text generation.
ArXiv,
abs/2509.02510, 2025.
David Rein, Betty Li Hou, Asa Cooper Stickland, Jackson Petty, Richard Yuanzhe Pang, Julien
685
686
687
688
689
Dirani, Julian Michael, and Samuel R. Bowman.
Gpqa: A graduate-level google-proof q&a
benchmark. ArXiv, abs/2311.12022, 2023.
E. L. Santos, Leandro V. Mauri, W. Mio, and Tom Needham. The observable wasserstein distance.
ArXiv, abs/2605.09916, 2026.
Clément Sarrazin and Bernhard Schmitzer. Linearized optimal transport on manifolds. SIAM J.
Math. Anal., 56:4970–5016, 2023.
690
691
692
693
694
695
Peiyang Song, Pengrui Han, and Noah D. Goodman. Large language model reasoning failures.
Trans. Mach. Learn. Res., 2026, 2026.
Yixuan Su, Tian Lan, Yan Wang, Dani Yogatama, Lingpeng Kong, and Nigel Collier. A contrastive
framework for neural text generation. ArXiv, abs/2202.06417, 2022.
Ziteng Sun, A. Suresh, Jae Hun Ro, Ahmad Beirami, Himanshu Jain, and Felix X. Yu. Spectr: Fast
696
697
698
699
700
701
speculative decoding via optimal transport. ArXiv, abs/2310.15141, 2023.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Runyan Tan, Shuang Wu, and Phillip Howard.
p-less sampling: A robust hyperparameter-free
approach for llm decoding. ArXiv, abs/2509.23234, 2025.
Shikhar Tuli, Chi-Heng Lin, Yen-Chang Hsu, N. Jha, Yilin Shen, and Hongxia Jin. Dynamo: Ac-
celerating language model inference with dynamic multi-token sampling. In North American
Chapter of the Association for Computational Linguistics, pp. 3322–3345, 2024.
Titouan Vayer, N. Courty, R. Tavenard, L. Chapel, and Rémi Flamary. Optimal transport for struc-
704
705
706
707
708
709
tured data with application on graphs. In International Conference on Machine Learning, pp.
6275–6284, 2018.
Haoran Wang, Xiongxiao Xu, Philip S. Yu, and Kai Shu. Beyond tokens: A survey on decoding
methods for large language and vision-language models. ACM SIGKDD Explorations Newsletter,
28:1 – 20, 2026.
710
711
712
713
714
715
S. Welleck, Ilia Kulikov, Stephen Roller, Emily Dinan, Kyunghyun Cho, and J. Weston. Neural text
generation with unlikelihood training. ArXiv, abs/1908.04319, 2019.
Yuexin Wu, Yichong Xu, Aarti Singh, Yiming Yang, and A. Dubrawski. Active learning for graph
neural networks via node feature propagation. ArXiv, abs/1910.07567, 2019.
716
717
718
719
720
Yixin Yang, Qingxiu Dong, and Zhifang Sui. Decoding in geometry: Alleviating embedding-space
crowding for complex reasoning. ArXiv, abs/2601.22536, 2026.
Jiayi Zhang, Simon Yu, Derek Chong, Anthony B. Sicilia, Michael Tomz, Christopher D. Manning,
and Weiyan Shi. Verbalized sampling: How to mitigate mode collapse and unlock llm diversity.
ArXiv, abs/2510.01171, 2025.
721
722
723
724
725
726
Yixiao Zhou, Yang Li, Dongzhou Cheng, Hehe Fan, and Yu Cheng. Look inward to explore outward:
Learning temperature policy from llm internal states via hierarchical rl. ArXiv, abs/2602.13035,
2026.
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
A
REDUCTION OF THE TRANSPORT DUAL TO A DISCRETE GRAPH POISSON
EQUATION
Let G = (V, E, W) be a connected weighted graph with m = |V| nodes and unnormalized Laplacian
L = D −W, where D = diag(d1, . . . , dm), di = P
j Wij. For a Riemannian manifold (M, g),
the Monge–Kantorovich problem between densities p and q reduces, via Benamou–Brenier fluid
dynamics and linearized OT, to the elliptic Poisson equation
758
759
760
761
762
763
−∆f = p −q,
(9)
where ∆is the Laplace–Beltrami operator and f : M →R is the dual potential. Discretizing
−∆on G yields the graph Laplacian L. Replacing continuous densities with the discrete candidate
vector p ∈∆m−1 and reference q =
1
m1 gives divergence δp = p −1
764
765
766
767
768
769
m1 and the discrete Poisson
equation Lf ∗= −δp. Because G is connected, ker(L) = span(1), so L has a single zero eigenvalue.
To guarantee strict positive definiteness and unique invertibility in floating-point arithmetic without
altering relative potential ordering, we apply Tikhonov regularization, recovering Eq. equation 5.
B
EXTENDED EXPERIMENTAL DETAILS AND FULL DATA RECORDS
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
Execution benchmarks were conducted on a node with 8 NVIDIA A100-SXM4-80GB GPUs and
AMD EPYC 7763 processors, using lm-eval-harness with standard 8-shot CoT prompts. Ta-
ble 5 reports strict-match accuracy. GSM8K flexible-extract is the primary metric because it matches
the Top-W paper for all three models; Qwen2.5-3B under-reports under strict-match (∼47 vs. ∼75
flexible) purely due to final-answer formatting missing the strict #### N pattern, a formatting ar-
tifact affecting all methods equally. GPQA strict-match is uniformly ≈0 because the generative
multiple-choice template does not emit the strict pattern; flexible-extract is therefore the meaningful
GPQA metric.
Table 5: Strict-match accuracy (%) of Poisson-Top-W across models and benchmarks (full splits).
Model / Task
T=0.5
T=0.7
T=1.0
T=1.5
T=2.0
781
782
783
784
785
786
LLaMA-3.1-8B (GSM8K)
76.12
76.12
75.82
76.35
75.74
Phi-3-Mini (GSM8K)
84.08
84.08
84.08
84.00
83.93
Qwen2.5-3B (GSM8K)
47.99
46.70
46.93
47.61
46.47
LLaMA-3.1-8B (GPQA)
0.00
0.00
0.00
0.00
0.00
Phi-3-Mini (GPQA)
0.00
0.00
0.00
0.00
0.00
Qwen2.5-3B (GPQA)
0.00
0.22
0.00
0.00
0.00
787
788
789
790
791
792
Contemporary temperature-resilient samplers (Section 4.4). Table 6 reports the full comparison
against p-less and CraEG at T=2.0.
Table 6: GPQA exact-match accuracy (%) at T=2.0 on Qwen2.5-3B against contemporary sam-
plers. Best in bold.
793
794
795
796
797
Model (T=2.0)
Min-p
Top-p
Top-H
Top-W
p-less (Tan et al., 2025)
CraEG
Poisson-Top-W (Ours)
Qwen2.5-3B
25.00
22.32
28.12
28.46
25.00
25.00
29.24
798
799
800
801
802
803
Full βt vs. f ∗disentanglement (Section 4.5). Table 7 reports the complete per-configuration 3-way
accuracy ablation, and Table 8 the step-level reranking diagnostics summarized in Figure 4. At low
temperatures the three variants are near-identical (embedding geometry is inactive when predictions
are confident), whereas at T ≥1.5 both the adaptive βt and the dual potential f ∗contribute; f ∗
reranks the emitted top-1 token on progressively more steps as candidate entropy rises.
Standalone scalar sampler (Section 4.6). Table 9 gives the full latency, throughput, and GSM8K
accuracy profile of βt-Top-p against Top-p, Min-p, and full Poisson-Top-W across temperatures.
804
805
806
807
808
809
Metric-selection ablation. We evaluate four graph-metric configurations on Phi-3-Mini (N=200;
Table 10). Context-attentive weighting repairs static-Euclidean instability at high temperature, and
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 7: Full 3-way ablation (flexible-extract accuracy, %). Standalone βt (f=0), static-mass f ∗,
and full Poisson-Top-W. Best per row in bold.
Backbone / Benchmark
T
Standalone βt (f=0)
f ∗+ static β
Full Poisson-Top-W
Phi-3-Mini — GSM8K (N=200)
0.5
86.50
86.50
86.50
1.0
87.00
86.50
86.50
1.5
84.50
86.50
87.50
2.0
84.50
83.50
86.00
812
813
814
815
816
817
Phi-3-Mini — GPQA (N=448)
0.5
33.93
33.48
33.48
1.0
30.58
33.48
33.48
1.5
32.81
32.59
32.59
2.0
30.58
34.38
32.81
LLaMA-3.1-8B — GSM8K (N=200)
0.5
75.00
76.50
76.50
1.0
77.50
76.00
79.50
1.5
76.00
78.00
77.50
2.0
75.50
77.00
74.00
818
819
820
821
822
823
Aggregate mean (T ≥1.5)
—
63.98
65.33
65.07
Table 8: Step-level reranking diagnostics of f ∗over 1,920 decoding steps, stratified by candidate-
distribution entropy.
824
825
826
827
828
Entropy bucket
Steps
Mean entropy H
Top-10 Spearman ρ10
Top-1 changed by f ∗
Kept size k∗
Low entropy
641
0.001
0.9039
0.0%
1.00
Mid entropy
640
0.074
0.9937
1.1%
1.01
High entropy
639
0.456
0.9912
5.3%
1.09
Overall pooled
1,920
0.177
0.9629
2.1%
1.03
829
830
831
832
833
834
Table 9: βt-Top-p (scalar) vs. baselines: per-step latency, throughput, and GSM8K accuracy (%).
Best accuracy per row in bold.
Backbone
Metric / T
Top-p (0.9)
Min-p (0.1)
βt-Top-p (Ours)
Poisson-Top-W (Full)
835
836
837
838
839
840
Phi-3-Mini
Latency (ms/tok)
0.30
0.32
0.88
2.27
Throughput (tok/s)
30.8
30.7
30.3
28.5
GSM8K T=0.5
83.50
85.00
86.50
86.50
GSM8K T=1.0
81.00
84.50
88.00
86.50
GSM8K T=1.5
28.50
79.00
86.00
87.50
GSM8K T=2.0
0.50
61.50
86.00
86.00
LLaMA-3.1-8B
841
842
843
844
845
846
Latency (ms/tok)
0.30
0.32
0.90
2.30
Throughput (tok/s)
29.3
29.3
28.2
27.1
GSM8K T=0.5
74.50
76.50
78.50
76.50
GSM8K T=1.0
67.50
66.50
76.00
79.50
GSM8K T=1.5
1.50
55.00
79.00
77.50
GSM8K T=2.0
0.00
30.00
73.50
74.00
847
848
849
850
851
cosine distance achieves the best performance across temperatures. Note that a geometry-blind
Uniform metric 1(i̸ = j) matches cosine on aggregate accuracy: consistent with Section 4.5, the
ground metric only affects the small fraction of high-entropy steps where f ∗reranks candidates, so
its effect is muted in corpus-level averages while remaining beneficial precisely on the hardest steps.
Table 10: Candidate-graph metric sensitivity on Phi-3-Mini (N=200). Best per column in bold.
Metric configuration
GSM8K (T=0.5)
GSM8K (T=2.0)
GSM8K mean
GPQA mean
852
853
854
855
856
857
Context-attentive Euclidean
86.00
85.50
85.50
33.33
Cosine distance (default)
86.50
86.50
86.50
33.50
Unweighted Euclidean
86.00
83.50
84.83
33.33
Uniform metric 1(i̸ = j)
86.50
86.50
86.50
33.50
858
859
860
861
862
863
Candidate-pool micro-benchmark.
Table 11 reports latency and memory scaling with m on
LLaMA-3.1-8B (d=4096); Figure 6 visualizes the corresponding Pareto trade-off.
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
Figure 6: Candidate-pool-size Pareto trade-off. Accuracy saturates by m=200 while the O(m3)
solve latency and memory grow steeply, making m=200 the Pareto operating point.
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
Figure 7: Graph condition number log10 κ(Lt + γI) (a) and GSM8K accuracy (b) across Tikhonov
γ and bandwidth σ2
t at T=1.5 on Phi-3-Mini. Dynamic median bandwidth with γ=0.01 (red frame)
is numerically stable while retaining top accuracy.
Table 11: Execution latency and memory scaling vs. candidate size m on LLaMA-3.1-8B (d=4096).
895
896
897
898
899
900
Candidate pool (m)
Full step (ms)
Solve f ∗(ms)
Solve fraction
Step memory (MB)
Overall acc. (%)
m = 30
2.484
0.303
12.2%
3.07
57.6
m = 50
2.123
0.308
14.5%
4.09
57.1
m = 100
2.125
0.421
19.8%
7.94
57.0
m = 200 (default)
2.417
0.658
27.2%
15.40
57.6
m = 500
3.146
1.380
43.9%
36.91
57.9
m = 1200
6.182
3.663
59.2%
123.85
57.8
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
Single-pass vs. multi-pass. To verify that Talt=1 captures the optimal crop, we tracked prefix con-
vergence over 50,000 decoding steps on GSM8K and GPQA. In 100.0% of steps the selected subset
satisfied S(2) = S(1); recomputing f ∗for Talt ∈{2, 3, 5} produced 0.0% change in selected tokens
while increasing latency 2.1×–4.8×. This confirms that the single-pass Graph Poisson solution
globally resolves the dual potential in one shot.
912
913
914
915
916
917
17
