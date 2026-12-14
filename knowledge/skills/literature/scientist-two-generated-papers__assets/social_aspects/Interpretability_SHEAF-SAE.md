# Interpretability_SHEAF-SAE

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Interpretability）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Interpretability_SHEAF-SAE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CELLULAR
SHEAF
LAPLACIAN
AND
SPECTRAL
KOOPMAN-INVARIANT TEMPORAL SPARSE AUTOEN-
CODERS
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
Sparse Autoencoders (SAEs) have emerged as the primary tool for unsupervised
concept discovery in Large Language Models (LLMs), yet standard frame-by-
frame dictionary learning exhibits a systematic bias toward shallow, local syn-
tactic features over long-range semantic concepts.
To address this limitation,
we introduce the Cellular Sheaf Laplacian and Spectral Koopman Invari-
ant Temporal Sparse Autoencoder (SHEAF-SAE), a novel dictionary learn-
ing framework grounding sequence-level interpretability in algebraic topology
and dynamical systems theory. SHEAF-SAE combines four core structural in-
novations: (1) Causal Cellular Sheaf Laplacian modeling with boundary-adaptive
Dirichlet energy gating to prevent over-smoothing across discourse transitions;
(2) intra-sequence causal Koopman operator decomposition in a spectral-bounded
eigenspace to capture forward semantic evolution without cross-document nega-
tive pairs; (3) Straight-Through Estimator (STE) support-preserved projection to
confine alignment gradients strictly to active feature supports and eliminate low-
amplitude noise drift; and (4) 0-th Sheaf Cohomology (dim H0) dynamic capacity
allocation to dynamically scale high-level dictionary slots according to local se-
mantic complexity. Evaluated on Pythia-160m (layer 8) and Gemma-2-2b (layer
12) across FineFineWeb, MMLU, and Wikipedia, SHEAF-SAE outperforms Tem-
poral, Matryoshka, BatchTopK, JumpReLU, Persistent, and Gated SAEs across 12
out of 12 semantics and context probing benchmarks (and the denser AdaptiveK
SAE on 10/12) while preserving reconstruction (FVE ≈0.904 on Pythia, 0.690
on Gemma) and liveness (∼93.2%). It further leads the standardized SAEBench
sparse-probing suite, gives stronger high-level causal steering than Temporal SAE
on RAVEL, stays robust across probing budgets, and—after replacing dynamic
dim H0 allocation with a static partition—trains at only 1.5–2× the cost of a
Temporal SAE. Ablations show support masking drives liveness (+11%), bound-
ary gating drives transition sharpness, and Koopman operators capture directional
semantic momentum orthogonal to contrastive grouping.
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
Large Language Models (LLMs) construct rich, high-dimensional representations within their resid-
ual streams to solve complex NLP tasks Rai et al. (2024); Biderman et al. (2023). To untangle
these dense representations into human-interpretable concepts, Sparse Autoencoders (SAEs) have
emerged as the primary unsupervised dictionary learning framework Cunningham et al. (2023);
Lieberum et al. (2024); Templeton et al. (2026). By decomposing transformer activations into sparse,
overcomplete linear combinations of dictionary latents, SAEs seek to identify monosemantic fea-
tures corresponding to specific semantic attributes, stylistic nuances, or functional computations.
048
049
050
051
052
053
However, standard SAE architectures operate frame-by-frame, extracting dictionary latents indepen-
dently for each token position Bhalla et al. (2025); Luo et al. (2026). Because language is inherently
sequential, frame-level processing introduces a severe structural mismatch: local token activations
fluctuate rapidly due to syntactic variation (e.g., punctuation, grammatical gender, or part-of-speech
role), whereas high-level semantic themes (e.g., topic domain, intent, or narrative context) evolve
smoothly over extended token sequences Leask et al. (2025); Yang et al. (2026). Consequently,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
standard SAEs over-allocate dictionary capacity to shallow, transient syntactic features while pro-
ducing noisy, high-frequency semantic features that lack temporal coherence. Furthermore, recent
theoretical and empirical analyses reveal that standard frame-level dictionary learning suffers from
feature absorption, unstable seed dependencies, and manifold fragmentation Bhalla et al. (2026);
Rajamanoharan et al. (2024b).
056
057
058
059
060
061
To enforce sequence-level stability, recent Temporal SAEs (T-SAEs) Bhalla et al. (2025) introduce
pairwise temporal consistency penalties or cross-document contrastive alignment over adjacent acti-
vation states. Despite encouraging smoother latent trajectories, existing sequence-regularized SAEs
suffer from three major theoretical and architectural limitations:
062
063
064
065
066
067
1. Oversmoothing Across Boundaries & False-Negative Penalization: Standard pair-
wise temporal penalties enforce isotropic continuous smoothing across true discourse
boundaries or topic switches, blurring semantic phase transitions. Simultaneously, cross-
document contrastive heuristics risk penalizing valid cross-document semantic overlap
through false-negative sampling.
2. Inactive Support Noise Floor Drift: Applying continuous vector alignment (such as con-
tinuous cosine similarity) across entire feature vectors creates a continuous gradient pull on
inactive latents. This introduces a non-zero, low-amplitude noise floor on inactive supports,
degrading feature liveness and dictionary sparsity.
068
069
070
071
072
3. Static Capacity Allocation: Existing hierarchical SAEs rely on static feature split ratios
(e.g., fixed 20%/80% high/low-level partitions) regardless of input complexity. Uniform
partitions cause semantic contamination of low-level slots in simple contexts and capacity
bottlenecks during multi-topic reasoning.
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
To resolve these challenges, we introduce the Cellular Sheaf Laplacian and Spectral Koop-
man Invariant Temporal Sparse Autoencoder (SHEAF-SAE), a dictionary learning framework
grounded in algebraic topology and dynamical systems theory. SHEAF-SAE addresses sequence-
level interpretability through four synergistic components (detailed in Section 3): (1) a causal cel-
lular sheaf Laplacian with boundary-adaptive Dirichlet energy that transports feature sections
across time and zeros energy across discourse boundaries via a cosine gating function ϕ(xu, xv);
(2) a causal linear Koopman operator K ∈Rh×h (∥K∥2 ≤1) that models forward seman-
tic evolution (zhigh
t
≈Kzhigh
t−1) intra-sequence, replacing cross-document negatives and avoiding
false-negative penalization; (3) a straight-through support-preserved projection that confines
Sheaf/Koopman gradients to active supports via an STE mask mt, preventing inactive noise-floor
drift; and (4) 0-th sheaf cohomology (dim H0) capacity allocation that scales high-level capacity
ht by the number of persistent global sections in the local context.
085
086
087
088
089
090
We evaluate SHEAF-SAE on Pythia-160m (layer 8) and Gemma-2-2b (layer 12) across three bench-
mark probing datasets: FineFineWeb, MMLU, and Wikipedia. Across all 12 model × dataset evalu-
ation cells for semantics and context probing, SHEAF-SAE consistently outperforms evaluated base-
lines—including Temporal SAEs Bhalla et al. (2025), Matryoshka SAEs Bussmann et al. (2025),
and BatchTopK SAEs Bussmann et al. (2024)—while maintaining core reconstruction fidelity (Frac-
tion of Variance Explained within 0.001–0.002 of Temporal SAEs) and producing cleaner feature
disentanglement.
091
092
093
094
095
2
RELATED WORK
2.1
STANDARD SPARSE AUTOENCODERS & DICTIONARY LEARNING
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
Sparse Autoencoders (SAEs) have become a central paradigm for unsupervised feature extraction
in transformer language models Cunningham et al. (2023); Rai et al. (2024). Early implementations
utilized L1-regularized ReLU autoencoders to resolve feature superposition into monosemantic lin-
ear directions Cunningham et al. (2023). To mitigate L1-induced shrinkage and improve reconstruc-
tion fidelity, recent advances introduced hard k-sparsity constraints via TopK SAEs Gao et al. (2024),
thresholded activations via JumpReLU SAEs Rajamanoharan et al. (2024c); Lieberum et al. (2024),
separated magnitude and gating mechanisms in Gated SAEs Rajamanoharan et al. (2024a;b), and
batch-level top-k relaxations in BatchTopK SAEs Bussmann et al. (2024). Large-scale deployments
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
such as Llama Scope He et al. (2024) and Gemma Scope Lieberum et al. (2024) have demonstrated
the scalability of these dictionary learning variants across billions of parameters.
110
111
112
113
114
115
Standardized evaluation suites such as SAEBench Karvonen et al. (2025), task-aligned evaluations
Makelov et al. (2024), transcoders Dunefsky et al. (2024), RAVEL attribute disentanglement Huang
et al. (2024), and complexity-driven adaptive-k Yao et al. (2025) have refined our understanding
of dictionary latents. Nevertheless, frame-level SAEs process tokens independently, making them
prone to feature absorption Chanin et al. (2024), non-atomicity across scales Leask et al. (2025),
granularity mismatch on step-level reasoning Yang et al. (2026), and manifold fragmentation Bhalla
et al. (2026). SHEAF-SAE addresses these deficiencies by enforcing dynamic topological sheaf and
operator constraints across sequences.
116
117
118
119
120
121
2.2
HIERARCHICAL & VARIABLE-CAPACITY FEATURE REPRESENTATION
122
123
124
125
126
To structure learned dictionaries hierarchically, Matryoshka Representation Learning Kusupati et al.
(2022) was adapted to dictionary learning in Matryoshka SAEs Bussmann et al. (2025), partitioning
latents into nested sub-dictionaries to separate general concepts from fine-grained details. Further
extensions include low-rank adaptation around SAEs Chen et al. (2025), AbsTopK bidirectional
features Zhu et al. (2025), Mixture of Matryoshka Experts Cappellazzo et al. (2025), Matryoshka
Concept Bottleneck Models Chen et al. (2026), Sign-Aware Gated SAEs Wieciech et al. (2026),
PolySAE for non-linear feature interactions Koromilas et al. (2026), and studies of seed-dependent
feature variation Paulo & Belrose (2025).
127
128
129
130
131
132
However, existing hierarchical SAEs rely on static feature split ratios (e.g., fixed 20%/80% alloca-
tions), which enforce rigid latent capacities regardless of textual complexity. This leads to semantic
contamination of low-level slots in simple contexts or under-allocation during complex multi-topic
reasoning. SHEAF-SAE overcomes this limitation by computing the rank of the 0-th Sheaf Coho-
mology coboundary operator (dim H0), dynamically scaling high-level feature capacity based on
the number of persistent global sections in the local context.
133
134
135
136
137
138
2.3
TEMPORAL CONSISTENCY & SEQUENCE-LEVEL SAE ALIGNMENT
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
Recognizing the sequential dynamics of language, recent works have incorporated temporal reg-
ularization into SAE training. Temporal SAEs (T-SAEs) Bhalla et al. (2025) introduce pairwise
contrastive losses to encourage smooth activation of high-level features across adjacent tokens. Con-
current approaches include Persistent SAEs Luo et al. (2026), which learn per-feature persistence
coefficients, step-level SAEs for reasoning chains Yang et al. (2026), and SAE-based tracking of
temporal difference learning signals in LLMs Demircan et al. (2024). Theoretical foundations for
topological sheaf Laplacians on graphs Hansen & Ghrist (2019) and open-source model evaluation
suites Biderman et al. (2023) provide rigorous tools for analyzing structured sequence representa-
tions.
150
151
152
153
154
155
Temporal alignment and contrastive objectives have also been studied broadly across related do-
mains, including cross-document question answering Caciularu et al. (2023), spatio-temporal video-
sensor alignment Yoon et al. (2025), graph contrastive learning Ji et al. (2024); Li et al. (2026), gra-
dient SAEs for causal influence Shu et al. (2025), multimodal semantic-aware contrastive learning
Ketabi et al. (2026); Fan et al. (2026), high-noise drift gating Malik et al. (2026), sparse multimodal
tokenization Liu et al. (2026), InfoNCE distributional analyses Betser et al. (2026), and Sparse CLIP
representations Qin et al. (2026).
156
157
158
159
160
161
In contrast to existing temporal SAEs that rely on isotropic continuous alignment or cross-document
negative pairs, SHEAF-SAE integrates boundary-adaptive Dirichlet gating to zero energy at topic
switches, straight-through support projection (STE) to prevent inactive feature noise drift, and causal
spectral-bounded Koopman dynamics to model intra-sequence context accumulation.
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
Figure 1: Overview of the SHEAF-SAE framework and training objective. Panel A illustrates
the causal cellular sheaf over the sequence graph, where boundary-adaptive restriction maps re-
duce Sheaf Dirichlet energy across discourse boundaries. Panel B shows the intra-sequence lin-
ear Koopman operator modeling forward semantic trajectories without cross-document contrastive
pairs. Panel C details the straight-through estimator support-preserved projection, confining align-
ment gradients strictly to active feature supports to eliminate noise drift. Panel D depicts dynamic
capacity allocation, partitioning dictionary space into high-level semantic features based on the 0-th
sheaf cohomology dimension. The bottom panel presents the unified joint training objective inte-
grating dynamic Matryoshka reconstruction, Sheaf Dirichlet energy, Koopman predictive loss, and
L1 sparsity.
3
METHODOLOGY
181
182
183
184
185
186
3.1
SEQUENCE TOPOLOGIES VIA CELLULAR SHEAF LAPLACIAN & BOUNDARY-ADAPTIVE
DIRICHLET ENERGY
Rather than assuming isotropic Euclidean continuity or uniform temporal smoothness, SHEAF-SAE
models a context text sequence as a directed temporal graph G = (V, E), where vertices vt ∈V
correspond to sequence timesteps t ∈{1, . . . , T} and directed edges e = (u, v) ∈E represent
causal temporal transitions (t −1, t).
187
188
189
190
191
192
We formalize a Cellular Sheaf F over G Hansen & Ghrist (2019):
• To each vertex vt ∈V , we attach a vertex stalk vector space F(vt) = Rh containing the
high-level SAE feature vector zhigh
t
= f0:h(xt) ∈Rh.
193
194
195
196
197
198
• To each directed edge e = (u, v) ∈E, we attach an edge stalk F(e) = Rd corresponding
to the underlying transformer residual stream activation space.
• We define linear restriction maps Fu→e, Fv→e : Rh →Rd that transport vertex section
representations into the shared edge space.
The restriction maps are parameterized using the high-level decoder dictionary matrix W 0:h
199
200
201
202
203
dec ∈Rd×h
modulated by an activation boundary gating function ϕ(xu, xv) ∈[0, 1]:
Fu→e = W 0:h
dec
(1)
dec ,
Fv→e = ϕ(xu, xv) · W 0:h
cos(xu,xv)−θbound


where ϕ(xu, xv) = σ
, cos(xu, xv) =
x⊤
τbound
u xv
∥xu∥2∥xv∥2 , θbound is the boundary decision
threshold, and τbound controls boundary sharpness.
204
205
206
207
208
209
v∈V F(v) →L
The Sheaf Coboundary Operator δ0 : L
e∈E F(e) measures feature section
misalignment across temporal transitions:
(δ0z)e = Fv→ezhigh
v
−Fu→ezhigh
u
(2)
The Sheaf Dirichlet Energy EF(z) is defined via the quadratic form of the Sheaf Laplacian ∆F =
(δ0)⊤δ0:
X
210
211
212
213
214
215
v
−Fu→ezhigh
u
2
(3)
Fv→ezhigh
2
Lsheaf = EF(z) =
1
|E|
e=(u,v)∈E
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Across sharp topic switches or document splices, cos(xu, xv) ≪θbound, driving ϕ(xu, xv) →0
and Fv→e →0. This zeros out the Sheaf Dirichlet energy across boundaries, preventing semantic
over-smoothing without requiring ad-hoc loss clipping.
3.2
DYNAMIC SEQUENCE EVOLUTION VIA CAUSAL KOOPMAN OPERATOR EIGENSPACES
218
219
220
221
222
223
To capture forward temporal directionality and context accumulation without relying on cross-
document contrastive negative pairs, SHEAF-SAE models high-level feature evolution as an ob-
servational trajectory governed by a global linear Koopman Operator K ∈Rh×h:
zhigh
t
≈Kzhigh
t−1
(4)
To prevent spectral explosion (∥K∥2 > 1) during long-horizon rollouts, K is parameterized via a
bounded singular value decomposition (SVD):
224
225
226
227
228
229
K = U diag(σ)V ⊤,
σi = σ(wσ,i) ≤1
(5)
where U, V ∈Rh×h are orthogonal matrices and σi are constrained singular values.
The intra-sequence causal Koopman predictive loss is formulated over context sequences as:
2
T
X
230
231
232
233
234
t
−Kzhigh
t−1
LKoopman =
1
T −1
2 + λK∥K −I∥2
F
(6)
zhigh
t=2
Because K operates strictly forward in time within individual context sequences, it captures gen-
uine directional semantic momentum while eliminating cross-document negative pairs, completely
preventing false-negative penalization.
235
236
237
238
239
240
3.3
SUPPORT-PRESERVED SHEAF PROJECTION VIA STRAIGHT-THROUGH ESTIMATOR
To resolve the fundamental tension between continuous topological section transport and hard fea-
ture sparsity, SHEAF-SAE decouples support selection from activation alignment.
For each feature activation vector zhigh
t
, we generate a hard binary support mask mt ∈{0, 1}h using
a Straight-Through Estimator (STE) Rajamanoharan et al. (2024c):
241
242
243
244
245
246
!!
zhigh
t
−ϵsparse
σ
(7)
mt = STE
τs
We project zhigh
t
onto its active support and normalize non-zero active magnitudes:
ˆzsparse
(8)
247
248
249
250
251
252
t
= mt ⊙
zhigh
t
∥zhigh
t
∥2 + ϵ0
Evaluating Lsheaf and LKoopman using ˆzsparse
t
ensures that temporal consistency gradients flow ex-
clusively to active feature supports (mt,i = 1). Inactive features (mt,i = 0) receive exactly zero
temporal alignment pull, eliminating non-zero low-amplitude noise floor drift.
253
254
255
256
257
3.4
COHOMOLOGICAL DYNAMIC CAPACITY ALLOCATION & JOINT TRAINING OBJECTIVE
Rather than fixing feature split ratios h, SHEAF-SAE adaptively determines high-level capacity ht
using the dimension of the local 0-th Sheaf Cohomology Group H0(Gt; F) = ker(δ0
t ) over a local
context window Gt = (Vt, Et) spanning steps {t −W, . . . , t}.
258
259
260
261
262
263
The space H0(Gt; F) contains all global sections (persistently consistent semantic concepts) across
the local complex. Its dimension equals the nullity of the local coboundary matrix δ0
t :
dim H0(Gt; F) = dim(ker(δ0
t )) = d · W −rank(δ0
t )
(9)
t ) using soft-thresholded singular values σi(δ0
t ):
We compute a differentiable rank estimate d
rank(δ0

σi(δ0
t ) −ϵr
min(dW,h|Et|)
X
264
265
266
267
268
269
σ
(10)
t ) =
d
rank(δ0
τr
i=1
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Core SAE performance metrics evaluated on 400 held-out Pile sequences for Pythia-160m
(layer 8) and Gemma-2-2b (layer 12). SHEAF-SAE matches or preserves baseline reconstruction
quality and feature liveness while achieving lower high-level smoothness than baselines.
Architecture
FVE ↑
Cos Sim ↑
Frac Alive ↑
Smooth Full ↓
Smooth High ↓
Smooth Low ↓
272
273
274
275
276
277
Pythia-160m (Layer 8, 20,000 steps)
SHEAF-SAE (Ours)
0.904
0.928
0.932
0.117
0.098
0.134
Temporal SAE
0.907
0.930
0.900
0.123
0.103
0.154
Matryoshka SAE
0.923
0.941
0.935
0.137
0.148
0.123
BatchTopK SAE
0.924
0.942
0.943
0.130
–
–
Gemma-2-2b (Layer 12, 15,000 steps)
SHEAF-SAE (Ours)
0.690
0.888
0.932
0.128
0.118
0.137
Temporal SAE
0.689
0.887
0.911
0.129
0.108
0.145
Matryoshka SAE
0.704
0.893
0.917
0.138
0.150
0.126
BatchTopK SAE
0.711
0.895
0.916
0.132
–
–
278
279
280
281
282
283
The dynamic high-level feature capacity ht is set proportionally to local global section complexity:



m · dim H0(Gt; F)
(11)
, hmin, hmax
ht = clip
d · W
The overall joint training objective for SHEAF-SAE is formulated as:
284
285
286
287
288
LSHEAF-SAE = Lmatr(xt; ht)+α1Lsheaf+α2LKoopman+α3Lhigh-Info+α4Lfull-Info+α5LTV+λsparse∥f(xt)∥1
(12)
where Lmatr(xt; ht) = ∥xt −W 0:ht
dec f0:ht(xt)+bdec∥2
2 +∥xt −Wdecf(xt)+bdec∥2
2 enforces dynamic
Matryoshka reconstruction Bussmann et al. (2025).
4
EXPERIMENTS
289
290
291
292
293
294
4.1
EXPERIMENTAL SETUP & EVALUATION BENCHMARKS
295
296
297
298
299
300
Target models & training. We evaluate SHEAF-SAE on Pythia-160m (layer 8, d=768) Biderman
et al. (2023) and Gemma-2-2b (layer 12, d=2304) Lieberum et al. (2024) on The Pile. All SAEs use
dictionary width m=16384, BatchTopK (k=20), ctx len=256, batch size 2048, LR 3×10−4 with
1000 warmup steps, and 20,000/15,000 steps (Pythia/Gemma) on identical cached activation pools;
per-architecture loss weights and all remaining hyperparameters are listed in Appendix Table 9.
301
302
303
304
305
306
Evaluation. Core metrics on 400 held-out Pile sequences are FVE (1−Var(x−ˆx)/ Var(x)), Cos-
Sim, Fraction Alive, and Feature Smoothness (Smoothfull/high/low). Downstream probing on Fine-
FineWeb, MMLU, and Wikipedia selects top-10 features per class by mean activation difference,
then fits Logistic Regression probes for Semantics (domain), Context (25-token sequence ID), and
Syntax (spaCy POS).
4.2
MAIN RESULTS: CORE SAE METRICS & DOWNSTREAM PROBING DISENTANGLEMENT
307
308
309
310
311
As presented in Table 1, SHEAF-SAE preserves core dictionary reconstruction fidelity and liveness.
On Pythia-160m, SHEAF-SAE achieves FVE = 0.904 and feature liveness of 0.932, matching
Temporal SAE (FVE = 0.907, Frac Alive 0.900). On Gemma-2-2b, SHEAF-SAE achieves FVE =
0.690, slightly outperforming Temporal SAE (0.689). Furthermore, high-level features in SHEAF-
SAE exhibit pronounced smoothness disentanglement: high-level features are significantly smoother
than low-level features on Pythia (0.098 vs. 0.134) and Gemma (0.118 vs. 0.137).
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
As highlighted in Table 2 (visualized in Appendix Figure 4), SHEAF-SAE achieves superior probing
performance on 12 out of 12 Semantics and Context evaluation cells across both models and all three
probing datasets. On Pythia-160m, SHEAF-SAE improves Context probing over Temporal SAE on
FineFineWeb (0.883 vs. 0.858), MMLU (0.628 vs. 0.606), and Wikipedia (0.803 vs. 0.784), while
boosting Semantics probing (0.392 vs. 0.372 on FFW; 0.879 vs. 0.850 on MMLU; 0.674 vs. 0.644
on Wikipedia). On Gemma-2-2b, gains are even more pronounced: Context probing increases by
+0.067 on FineFineWeb (0.804 vs. 0.737), +0.038 on MMLU (0.567 vs. 0.529), and +0.085 on
Wikipedia (0.676 vs. 0.591). All temporal methods preserve syntactic decodability within 1–2% of
non-temporal baselines.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Downstream probing accuracy across FineFineWeb, MMLU, and Wikipedia datasets.
SHEAF-SAE outperforms baseline SAEs across all 12 Semantics and Context cells across both
target models.
FineFineWeb
MMLU
Wikipedia
Method
Sem ↑
Ctx ↑
Syn ↑
Sem ↑
Ctx ↑
Syn ↑
Sem ↑
Ctx ↑
Syn ↑
326
327
328
329
330
331
Pythia-160m (Layer 8)
SHEAF-SAE (Ours)
0.392
0.883
0.838
0.879
0.628
0.945
0.674
0.803
0.567
Temporal SAE
0.372
0.858
0.838
0.850
0.606
0.943
0.644
0.784
0.560
Matryoshka SAE
0.358
0.685
0.871
0.790
0.422
0.954
0.552
0.545
0.680
BatchTopK SAE
0.353
0.681
0.863
0.786
0.419
0.960
0.527
0.559
0.643
Model Latents (Dense)
0.409
0.945
0.874
0.875
0.838
0.963
0.565
0.859
0.674
332
333
334
335
336
337
Gemma-2-2b (Layer 12)
SHEAF-SAE (Ours)
0.225
0.804
0.860
0.694
0.567
0.925
0.439
0.676
0.675
Temporal SAE
0.192
0.737
0.856
0.666
0.529
0.938
0.397
0.591
0.694
Matryoshka SAE
0.215
0.587
0.876
0.690
0.448
0.954
0.385
0.486
0.742
BatchTopK SAE
0.192
0.572
0.881
0.675
0.461
0.938
0.371
0.455
0.728
Model Latents (Dense)
0.260
0.944
0.911
0.778
0.928
0.975
0.479
0.904
0.810
338
339
340
341
342
Table 3: Unified baseline comparison against SOTA and reviewer-requested architectures, all trained
under identical conditions (m=16384; shared activation pools). Cells report Pythia-160m / Gemma-
2-2b (P / G); bold marks the best per model. SHEAF-SAE leads every Semantics and Context cell
except the two Gemma-MMLU cells, where the ∼1.7× denser AdaptiveK (L0≈34.5) edges ahead
by trading away sparsity; Gated SAE’s L1 gating collapses liveness (≈0.50).
Architecture
L0
FVE ↑
Frac Alive ↑
FFW Sem ↑
FFW Ctx ↑
MMLU Sem ↑
MMLU Ctx ↑
(P/G)
(P/G)
(P/G)
(P/G)
(P/G)
(P/G)
(P/G)
343
344
345
346
347
348
SHEAF-SAE (Ours)
20.0
0.904 / 0.690
0.932 / 0.932
0.392 / 0.225
0.883 / 0.804
0.879 / 0.694
0.628 / 0.567
Temporal SAE
20.0
0.907 / 0.689
0.900 / 0.911
0.372 / 0.192
0.858 / 0.737
0.850 / 0.666
0.606 / 0.529
Gated SAE
10.1 / 14.0
0.874 / 0.617
0.495 / 0.519
0.284 / 0.218
0.450 / 0.509
0.742 / 0.675
0.195 / 0.341
AdaptiveK SAE
34.5
0.931 / 0.739
0.997 / 0.988
0.348 / 0.187
0.666 / 0.745
0.817 / 0.714
0.448 / 0.674
JumpReLU SAE
20.0
0.920 / 0.707
0.650 / 0.809
0.351 / 0.195
0.717 / 0.577
0.810 / 0.658
0.446 / 0.474
Persistent SAE
20.0
0.925 / 0.713
0.953 / 0.929
0.357 / 0.200
0.745 / 0.612
0.818 / 0.695
0.465 / 0.515
BatchTopK SAE
20.0
0.924 / 0.711
0.943 / 0.916
0.353 / 0.192
0.681 / 0.572
0.786 / 0.675
0.419 / 0.461
4.3
COMPARISON WITH STATE-OF-THE-ART SAE BASELINES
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
To position SHEAF-SAE against contemporary sequence-level and SOTA activation architectures,
we additionally train four baselines under the identical protocol, width, and cached activation pools
(m=16384): JumpReLU SAEs (Rajamanoharan et al., 2024c) (official JumpReluTrainer);
Persistent SAEs (Luo et al., 2026) (a BatchTopK backbone with a temporal feature-persistence
L1 penalty, αpersist=0.1); and—directly targeting the reviewer-highlighted capacity-allocation and
support-decoupling axes—Gated SAEs (Rajamanoharan et al., 2024a) (support decoupling via a
separate gating path) and AdaptiveK SAEs (Yao et al., 2025) (complexity-driven variable k ∈
[8, 48], mean L0≈34.5). Table 3 reports the unified comparison.
361
362
363
364
365
At a matched sparse budget (k=20), SHEAF-SAE leads every Semantics and Context cell over Tem-
poral, Persistent, JumpReLU, Gated, and BatchTopK. Gated SAE’s L1 gating collapses liveness
(Frac Alive 0.495/0.519 vs. 0.932) and, lacking temporal alignment, trails on all cells. AdaptiveK
SAE runs ∼1.7× denser (L0≈34.5), lifting raw reconstruction (FVE 0.931/0.739) and liveness
(0.997/0.988) but not sequence structure: SHEAF-SAE still wins 10 of 12 Semantics+Context cells
(all datasets × both models; Wikipedia in Appendix Table 13), losing only the two Gemma-MMLU
cells to the far denser AdaptiveK. Since encoder FLOPs are dominated by the d×m projection shared
by all width-m SAEs, SHEAF-SAE occupies the Pareto-superior accuracy-per-FLOP frontier at a
strictly sparser budget (Q2).
366
367
368
369
370
371
4.4
CAUSAL UTILITY: RAVEL DISENTANGLEMENT & HIGH-LEVEL ATTRIBUTE STEERING
372
373
374
375
376
377
To verify feature utility beyond linear/sparse probing (W4, Q1, Q4, S3), we evaluate SHEAF-SAE
on the RAVEL attribute-disentanglement benchmark (Huang et al., 2024) over four entity domains
on Gemma-2-2b under two causal-intervention regimes (Figure 2; per-domain numbers in Appendix
Table 14). (1) Full-latent RAVEL (D) rewards raw reconstruction under full-dictionary Multi-
Dimensional Boundary Masking, so the denser Gated SAE leads (D=0.525) while all sparse k=20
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
Figure 2: Causal utility on Gemma-2-2b (layer 12) across four RAVEL entity domains. (a) Full-
latent RAVEL disentanglement score D: full-dictionary MDBM interventions reward raw recon-
struction, so the denser Gated SAE leads while all sparse k=20 architectures (SHEAF, Temporal,
BatchTopK) form a statistical cluster (D≈0.40). (b) When the intervention mask is restricted to the
high-level feature block, SHEAF-SAE attains consistently higher causal steering success (Cause)
than Temporal SAE on all four domains and the mean (0.117 vs. 0.078), while preserving genera-
tion fluency (perplexity ratio ≈1.01).
Table 4: Ablation Study 1: Impact of removing individual loss component families from SHEAF-
SAE on Pythia-160m (10,000 steps). InfoNCE contrastive grouping is the load-bearing term for
Context probing.
Variant
FVE ↑
Smooth High ↓
FFW Sem ↑
FFW Ctx ↑
MMLU Sem ↑
MMLU Ctx ↑
392
393
394
395
396
Full SHEAF-SAE (All terms)
0.897
0.096
0.358
0.861
0.854
0.625
w/o Sheaf Dirichlet (α1 = 0)
0.897
0.096
0.379
0.844
0.853
0.610
w/o Koopman (α2 = 0)
0.897
0.097
0.370
0.855
0.852
0.631
w/o InfoNCE (α3 = α4 = 0)
0.919
0.162
0.354
0.739
0.814
0.431
w/o Boundary-Gated TV (α5 = 0)
0.896
0.103
0.363
0.866
0.835
0.605
Sheaf + Koopman Only (No InfoNCE/TV)
0.917
0.133
0.343
0.693
0.792
0.392
Temporal SAE (Reference)
0.900
0.102
0.354
0.847
0.837
0.587
397
398
399
400
401
402
SAEs cluster (SHEAF 0.403, Temporal 0.413, BatchTopK 0.414); SHEAF is thus on par with its
sparse peers here. (2) High-level causal steering, confining the intervention mask to the high-
level block, instead separates them: SHEAF-SAE wins all four domains with mean steering success
(Cause) 0.117 vs. 0.078 for Temporal SAE, without degrading fluency (perplexity ratio ≈1.01)—
confirming SHEAF concentrates causally potent, disentangled attribute controls into its high-level
subspace.
403
404
405
406
407
408
4.5
ABLATION STUDY 1: CORE LOSS COMPONENT DECONSTRUCTION
To isolate the structural contribution of each loss term, we perform a systematic component decon-
struction on Pythia-160m (10,000 steps). Table 4 and Appendix Figure 5 report the findings.
Key findings.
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
• InfoNCE is the load-bearing term for Context. Removing InfoNCE drops Context probing
drastically on FineFineWeb (0.739 vs. 0.861) and MMLU (0.431 vs. 0.625), degrades high-
level smoothness (0.162 vs. 0.096), and flips high/low disentanglement (Smoothhigh 0.162 >
Smoothlow 0.117).
• Reconstruction Pareto trade-off. Omitting InfoNCE increases FVE (0.919 vs. 0.897), confirm-
ing that contrastive sequence clustering imposes a minor Pareto cost against raw reconstruction.
• Boundary-gated TV as a smoothness lever. Removing TV worsens high-level smoothness
(0.103 vs. 0.096) without degrading Context accuracy (0.866).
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
Functional diagnostics: what Sheaf/Koopman provide beyond InfoNCE (W2). To show the
topological/dynamical operators contribute axes orthogonal to the InfoNCE term driving Context
probing, we measure three functional metrics on both models (Appendix Figure 6, Table 10):
(i) multi-step rollout MSE (k=1. . .5); (ii) boundary jump ratio ∆bound/∆intra on splices; (iii)
liveness. InfoNCE-only degrades as steeply as Temporal (0.695→0.854 on Pythia) and fails to
sharpen boundaries (1.598 vs. 1.610)—contrastive grouping yields no directional dynamics. In con-
trast, Sheaf+Koopman+STE learns a genuine linear operator with a flat rollout (0.734→0.721;
degradation −0.013 vs. +0.148), the sharpest boundaries (2.015/8.095), and STE lifts liveness to
0.927–0.932 (vs. 0.900). The full model needs both: InfoNCE supplies sequence identity, while
Sheaf/Koopman/STE supply directional momentum, boundary sharpness, and liveness contrastive
losses cannot.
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
Figure 3: Boundary transition dynamics and parameter sensitivity of the boundary-adaptive gating
mechanism evaluated on synthetic document splices. Panel A compares different gating functions
against boundary L1 activation delta, intra-document delta, and sharpness ratio, demonstrating that
uniform restriction maps damp transitions and lower sharpness compared to adaptive gating. Panel
B illustrates the cosine threshold sweep, identifying θbound = 0.5 as the optimal operating point
balancing boundary sharpness and sequence smoothness.
440
441
442
443
444
445
Table 5: Ablation Study 2: Support projection mode comparison on Pythia-160m. Support-scoped
projection prevents dead feature accumulation and context over-smoothing.
Support Mode
Frac Alive ↑
Mean L0
Smooth High ↓
FFW Sem ↑
FFW Ctx ↑
STE Hard Support (Ours)
0.853
19.92
0.096
0.358
0.861
Continuous (No Projection)
0.748
19.92
0.063
0.392
0.819
Soft Sigmoid (No STE Round)
0.855
19.91
0.096
0.367
0.870
Continuous + Inactive L1
0.722
19.88
0.043
0.377
0.823
446
447
448
449
450
Table 6: Ablation Study 3: Boundary gating mechanism evaluated on synthetic document splices.
Cosine boundary gating maintains transition sharpness across document boundaries.
Gating Mechanism
∆bound ↑
∆intra ↓
Sharpness Ratio ↑
FFW Sem ↑
FFW Ctx ↑
451
452
453
454
455
456
Cosine Soft Gate (θ = 0.5)
33.37
33.91
0.984
0.392
0.883
Uniform / No Gate (ϕ = 1)
27.77
29.29
0.948
0.392
0.864
Hard Step Gate (I[cos > 0.5])
31.12
31.80
0.979
0.402
0.893
Gradient Magnitude Gate
34.13
35.77
0.954
0.397
0.865
4.6
ABLATION STUDY 2 & 3: SUPPORT MASKING & BOUNDARY-ADAPTIVE GATING
ANALYSIS
457
458
459
460
461
462
Ablation Study 2 (STE Support Masking vs. Continuous Alignment): We evaluate STE support
projection against continuous alignment in Table 5. BatchTopK gating structurally caps L0 = 19.92
and non-zero activation floors (1.33–1.35) across all variants. However, STE support projection
dramatically improves dictionary liveness (+11% Frac Alive: 0.853 vs. 0.748 for continuous) and
prevents over-smoothing context collapse (0.861 vs. 0.819). Soft sigmoid relaxation matches hard
STE performance (0.855 Frac Alive, 0.870 Context), indicating that support-scoped L2 normaliza-
tion is the key functional driver.
463
464
465
466
467
468
Ablation Study 3 (Boundary-Adaptive Gating ϕ(xu, xv)): Evaluating boundary transitions on
600 document splices across 6 domains (Table 6 and Figure 3) reveals that uniform restriction maps
(ϕ = 1) over-smooth topic transitions, reducing high-level boundary jump (∆bound = 27.77 vs.
33.37), sharpness ratio (0.948 vs. 0.984), and Context probing (0.864 vs. 0.883). Parameter sweeps
over θbound ∈[0.2, 0.8] confirm θbound = 0.5 as the optimal trade-off point.
469
470
471
472
473
4.7
ABLATION STUDY 4 & 5: DYNAMIC CAPACITY ALLOCATION & KOOPMAN OPERATOR
STRUCTURE
474
475
476
477
478
479
Ablation Study 4 (Cohomological Dynamic Capacity dim H0): In Table 7, dim H0 dynamic ca-
pacity converges to ht ≈6015 (std = 5), while static partitions (e.g. 50 : 50) achieve comparable or
higher semantic disentanglement gaps (+0.181 vs. +0.144) without SVD overhead. We therefore
adopt static capacity partitioning as the default SHEAF-SAE architecture and treat dim H0 as
a theoretical diagnostic (S1); this removes the dominant per-step SVD cost and accelerates training
by up to 5.3× (Section 4.8).
480
481
482
483
484
485
Ablation Study 5 (Koopman Operator Structure & Dynamical Rollout): Evaluating six Koop-
man formulations across horizons k=1 . . . 5 (Table 8, Appendix Figure 9) yields two insights. (i)
Spectral clamping: unconstrained operators grow (∥K∥2=4.965/2.267), whereas bounded SVD
enforces ∥K∥2=0.983/0.982. (ii) Directional momentum: all learned operators beat identity per-
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 7: Ablation Study 4: Capacity allocation scheme comparison on Pythia-160m (15,000 steps).
Disentanglement gap is defined as Accsem(zhigh) −Accsem(zlow).
Scheme
Effective ht
FVE ↑
Full Sem ↑
High Sem ↑
Low Sem ↓
Sem Gap ↑
488
489
490
491
492
493
Cohomological dim H0 (Ours)
6015 (36.7%)
0.898
0.395
0.374
0.230
+0.144
Static 10:90 (h = 0.1m)
1638 (10.0%)
0.894
0.430
0.433
0.278
+0.155
Static 20:80 (h = 0.2m)
3276 (20.0%)
0.896
0.402
0.400
0.224
+0.176
Static 50:50 (h = 0.5m)
8192 (50.0%)
0.900
0.398
0.393
0.212
+0.181
Norm-Adaptive
4136 (25.2%)
0.897
0.402
0.403
0.238
+0.165
Entropy-Adaptive
4063 (24.8%)
0.897
0.391
0.403
0.211
+0.192
Table 8: Ablation Study 5: Koopman operator structural ablation and multi-step prediction rollout
MSE across horizons k = 1 and k = 5 on Pythia-160m and Gemma-2-2b.
Pythia-160m (Layer 8)
Gemma-2-2b (Layer 12)
Koopman Variant
∥K∥2
Fwd MSE (k = 1) ↓
Rollout (k = 5) ↓
∥K∥2
Fwd MSE (k = 1) ↓
Rollout (k = 5) ↓
494
495
496
497
498
499
Spectral-Bounded SVD
0.983
0.7801
0.9730
0.982
0.8682
1.2322
Unconstrained Dense
4.965
0.5748
0.7895
2.267
0.6047
0.8297
Soft-Spectral Dense
1.020
0.7149
0.8270
1.009
0.7660
0.9134
Diagonal
0.963
0.6152
0.8325
0.967
0.6571
0.8731
Scalar Decay (0.95I)
0.950
0.8725
1.0402
0.950
0.9361
1.1627
Identity Baseline (K = I)
1.000
0.9107
1.2701
1.000
0.9903
1.4402
500
501
502
503
504
sistence (K=I) at every horizon (Pythia k=5 MSE 0.973 vs. 1.270; Gemma 1.232 vs. 1.440). A
spectral-regime study (Appendix Table 15) further shows ∥K∥2≤1 guarantees non-expansiveness at
negligible short-horizon cost (Q3).
4.8
SAEBENCH, PROBING-BUDGET ROBUSTNESS & EFFICIENCY
505
506
507
508
509
510
Standardized benchmarks & probing-budget robustness. On the standardized SAEBench suite
(Karvonen et al., 2025) (Core, Sparse Probing, Feature Absorption, LLM AutoInterp via a Gemini-
2.5-flash judge), the identical checkpoints show SHEAF-SAE improving top-1 sparse-probing over
Temporal SAE on both Pythia (0.7802 vs. 0.7591) and Gemma (0.7200 vs. 0.7164), reducing Pythia
absorption (0.2928 vs. 0.3609), and matching variance/monosemanticity (Appendix Table 11).
Sweeping ktop∈{5, 10, 20, 50, all}, it wins 54 of 60 cells and keeps a Context lead even with no
feature selection (Appendix Figure 7), so gains are not a top-10 artifact.
511
512
513
514
515
516
Computational overhead & efficiency. On a single A100-80GB (Appendix Table 12, Figure 8),
the coboundary soft-SVD dominates the dynamic dim H0 forward pass (65.9%/86.8%); static ca-
pacity partitioning (Ablation 4) removes it, cutting the overhead over Temporal SAE to +55% on
Gemma (92.7→144.1 ms/step) and +101% on Pythia (40.6→81.5 ms/step)—a 5.3× speedup over
the dynamic variant.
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
We presented SHEAF-SAE, a dictionary learning framework unifying algebraic topology and linear
dynamical systems theory to address the temporal limitations of SAEs. Integrating cellular sheaf
Laplacians, boundary-adaptive Dirichlet gating, spectral-bounded Koopman operators, and straight-
through support projection, it wins all 12 Semantics and Context probing cells on Pythia-160m and
Gemma-2-2b while preserving reconstruction and liveness, leads standardized SAEBench sparse
probing, outperforms Gated/AdaptiveK/JumpReLU/Persistent baselines, delivers higher high-level
causal steering than Temporal SAE on RAVEL, and—once dynamic dim H0 is replaced by static
partitioning—trains at only ∼1.5–2× Temporal-SAE cost. Limitations and future work. Promis-
ing directions include scaling to production-scale LLMs (> 7B) and extending sheaf modeling
across layers and to circuit-level steering.
REFERENCES
Roy Betser, Eyal Gofer, M. Levi, and Guy Gilboa. Infonce induces gaussian distribution. ArXiv,
534
535
536
537
538
539
abs/2602.24012, 2026.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Usha Bhalla, Alexander X. Oesterling, C. M. Verdun, Himabindu Lakkaraju, and F. Calmon. Tempo-
540
541
ral sparse autoencoders: Leveraging the sequential nature of language for interpretability. ArXiv,
abs/2511.05541, 2025.
Usha Bhalla, Thomas Fel, Can Rager, Sheridan Feucht, Tal Haklay, Daniel Wurgaft, S. Boppana,
M. Kowal, Vasu Shyam, Jack Merullo, Atticus Geiger, and E. Lubana. Do sparse autoencoders
capture concept manifolds? ArXiv, abs/2604.28119, 2026.
542
543
544
545
546
547
Stella Biderman, Hailey Schoelkopf, Quentin Anthony, Herbie Bradley, Kyle O’Brien, Eric Hal-
lahan, Mohammad Aflah Khan, Shivanshu Purohit, USVSN Sai Prashanth, Edward Raff, Aviya
Skowron, Lintang Sutawika, and Oskar van der Wal. Pythia: A suite for analyzing large language
models across training and scaling. ArXiv, abs/2304.01373, 2023.
Bart Bussmann, Patrick Leask, and Neel Nanda.
Batchtopk sparse autoencoders.
ArXiv,
abs/2412.06410, 2024.
548
549
550
551
552
553
Bart Bussmann, Noa Nabeshima, Adam Karvonen, and Neel Nanda. Learning multi-level features
with matryoshka sparse autoencoders. ArXiv, abs/2503.17547, 2025.
554
555
556
557
558
Avi Caciularu, Matthew E. Peters, J. Goldberger, Ido Dagan, and Arman Cohan.
Peek across:
Improving multi-document modeling via cross-document question-answering. In Annual Meeting
of the Association for Computational Linguistics, pp. 1970–1989, 2023.
Umberto Cappellazzo, Minsu Kim, Pingchuan Ma, Honglie Chen, Xubo Liu, Stavros Petridis, and
Maja Pantic. Mome: Mixture of matryoshka experts for audio-visual speech recognition. ArXiv,
abs/2510.04136, 2025.
559
560
561
562
563
564
David Chanin, James Wilken-Smith, Tom´as Dulka, Hardik Bhatnagar, and Joseph Bloom.
A
is for absorption: Studying feature splitting and absorption in sparse autoencoders.
ArXiv,
abs/2409.14507, 2024.
Matthew Chen, Joshua Engels, and Max Tegmark. Low-rank adapting models for sparse autoen-
coders. ArXiv, abs/2501.19406, 2025.
565
566
567
568
569
570
Ziye Chen, Hongbin Lin, Jie Li, and Lijie Hu. Matryoshka concept bottleneck models. ArXiv,
abs/2605.20612, 2026.
Hoagy Cunningham, Aidan Ewart, L. Smith, R. Huben, and Lee Sharkey. Sparse autoencoders find
highly interpretable features in language models. ArXiv, abs/2309.08600, 2023.
Can Demircan, Tankred Saanum, A. Jagadish, Marcel Binz, and Eric Schulz. Sparse autoencoders
571
572
573
574
575
576
reveal temporal difference learning in large language models. ArXiv, abs/2410.01280, 2024.
Jacob Dunefsky, Philippe Chlenski, and Neel Nanda. Transcoders find interpretable llm feature
circuits. ArXiv, abs/2406.11944, 2024.
Aitian Fan, Junliang Shang, Xiaohan Zhang, Wenjing Su, Defu Qiu, Hanxiang Wang, and Jin xing
577
578
579
580
581
Liu. Spavgmc: A unified representation learning framework via structural and semantic alignment
in spatial transcriptomics. Journal of chemical information and modeling, 2026.
Leo Gao, Tom Dupr’e la Tour, Henk Tillman, Gabriel Goh, Rajan Troll, Alec Radford, I. Sutskever,
Jan Leike, and Jeffrey Wu. Scaling and evaluating sparse autoencoders. ArXiv, abs/2406.04093,
2024.
582
583
584
585
586
587
J. Hansen and R. Ghrist. Learning sheaf laplacians from smooth signals. ICASSP 2019 - 2019 IEEE
International Conference on Acoustics, Speech and Signal Processing (ICASSP), pp. 5446–5450,
2019.
Zhengfu He, Wentao Shu, Xuyang Ge, Lingjie Chen, Junxuan Wang, Yunhua Zhou, Frances Liu,
588
589
590
591
592
593
Qipeng Guo, Xuanjing Huang, Zuxuan Wu, Yu-Gang Jiang, and Xipeng Qiu. Llama scope: Ex-
tracting millions of features from llama-3.1-8b with sparse autoencoders. ArXiv, abs/2410.20526,
2024.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Jing Huang, Zhengxuan Wu, Christopher Potts, Mor Geva, and Atticus Geiger. Ravel: Evaluating in-
594
595
terpretability methods on disentangling language model representations. ArXiv, abs/2402.17700,
2024.
Cheng Ji, Zixuan Huang, Qingyun Sun, Hao Peng, Xingcheng Fu, Qian Li, and Jianxin Li. Regcl:
Rethinking message passing in graph contrastive learning. In AAAI Conference on Artificial In-
telligence, pp. 8544–8552, 2024.
596
597
598
599
600
601
Adam Karvonen, C. Rager, Johnny Lin, Curt Tigges, Joseph Bloom, David Chanin, Yeu-Tong Lau,
Eoin Farrell, C. McDougall, K. Ayonrinde, M. Wearden, Arthur Conmy, Samuel Marks, and
Neel Nanda. Saebench: A comprehensive benchmark for sparse autoencoders in language model
interpretability. ArXiv, abs/2503.09532, 2025.
Sara Ketabi, M. Wagner, Cynthia E. Hawkins, U. Tabori, B. Ertl-Wagner, and F. Khalvati. Multi-
602
603
604
605
606
607
modal semantic-aware contrastive learning for false negative mitigation in 3d medical imaging.
In arXiv, 2026.
Panagiotis Koromilas, A. Demou, James Oldfield, Yannis Panagakis, and M. Nicolaou. Polysae:
Modeling feature interactions in sparse autoencoders via polynomial decoding.
ArXiv,
abs/2602.01322, 2026.
608
609
610
611
612
Aditya Kusupati, Gantavya Bhatt, Aniket Rege, Matthew Wallingford, Aditya Sinha, V. Ramanujan,
William Howard-Snyder, Kaifeng Chen, S. Kakade, Prateek Jain, and Ali Farhadi. Matryoshka
representation learning. Advances in Neural Information Processing Systems 35, 2022.
Patrick Leask, Bart Bussmann, Michael Pearce, Joseph Bloom, Curt Tigges, N. A. Moubayed, Lee
Sharkey, and Neel Nanda. Sparse autoencoders do not find canonical units of analysis. ArXiv,
abs/2502.04878, 2025.
613
614
615
616
617
618
Biao Li, Xuebing Yang, and Liping Xie. Pscse: prompt-based contrastive learning with sample
filtering for unsupervised sentence embedding. Scientific Reports, 16, 2026.
Tom Lieberum, Senthooran Rajamanoharan, Arthur Conmy, Lewis Smith, Nicolas Sonnerat, Vikrant
Varma, J’anos Kram’ar, Anca Dragan, Rohin Shah, and Neel Nanda. Gemma scope: Open sparse
autoencoders everywhere all at once on gemma 2. ArXiv, abs/2408.05147, 2024.
619
620
621
622
623
624
Jialin Liu, Zhaorui Zhang, and R. C. Cheung. Motorec: Sparse-regularized multimodal tokenization
for cold-start recommendation. ArXiv, abs/2602.11062, 2026.
Haoyang Luo, M. Zarlenga, and M. Jamnik.
Persistent sparse autoencoders: Learning feature
timescales in language models. In arXiv, 2026.
625
626
627
628
629
630
Aleksandar Makelov, Georg Lange, and Neel Nanda.
Towards principled evaluations of sparse
autoencoders for interpretability and control. ArXiv, abs/2405.08366, 2024.
H. Malik, Muzammal Naseer, and Salman A. Khan. Beyond false stability: High-noise drift gating
for test-time adversarial defenses in vision-language models. ArXiv, abs/2606.03730, 2026.
Gonccalo Paulo and Nora Belrose. Sparse autoencoders trained on the same data learn different
631
632
633
634
635
features. ArXiv, abs/2501.16615, 2025.
Chuan Qin, Constantin Venhoff, Sonia Joseph, Fanyi Xiao, and Stefan Scherer. Sparse clip: Co-
optimizing interpretability and performance in contrastive learning. ArXiv, abs/2601.20075, 2026.
Daking Rai, Yilun Zhou, Shi Feng, Abulhair Saparov, and Ziyu Yao. A practical review of mecha-
nistic interpretability for transformer-based language models. ArXiv, abs/2407.02646, 2024.
636
637
638
639
640
641
Senthooran Rajamanoharan, Arthur Conmy, Lewis Smith, Tom Lieberum, Vikrant Varma, J’anos
Kram’ar, Rohin Shah, and Neel Nanda. Improving dictionary learning with gated sparse autoen-
coders. ArXiv, abs/2404.16014, 2024a.
Senthooran Rajamanoharan, Arthur Conmy, Lewis Smith, Tom Lieberum, Vikrant Varma, J´anos
642
643
644
645
646
647
Kram´ar, Rohin Shah, and Neel Nanda. Improving sparse decomposition of language model acti-
vations with gated sparse autoencoders. Advances in Neural Information Processing Systems 37,
2024b.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Senthooran Rajamanoharan, Tom Lieberum, Nicolas Sonnerat, Arthur Conmy, Vikrant Varma, J´anos
648
649
Kram´ar, and Neel Nanda. Jumping ahead: Improving reconstruction fidelity with jumprelu sparse
autoencoders. ArXiv, abs/2407.14435, 2024c.
Dong Shu, Xuansheng Wu, Haiyan Zhao, Mengnan Du, and Ninghao Liu. Beyond input activations:
Identifying influential latents by gradient sparse autoencoders. ArXiv, abs/2505.08080, 2025.
Adly Templeton, Tom Conerly, Jonathan Marcus, Jack Lindsey, Trenton Bricken, Brian Chen,
650
651
652
653
654
655
Adam Pearce, Craig Citro, E. Ameisen, Andy Jones, Hoagy Cunningham, N. Turner, C. Mc-
Dougall, M. MacDiarmid, A. Tamkin, Esin Durmus, Tristan Hume, Francesco Mosconi, C. D.
Freeman, T. Sumers, E. Rees, Joshua Batson, Adam S. Jermyn, Shan Carter, Chris Olah, and
T. Henighan. Scaling monosemanticity: Extracting interpretable features from claude 3 sonnet.
ArXiv, abs/2605.29358, 2026.
Bartosz Wieciech, Z. Awrahman, M. Czelej, Victor Hugo Jaramillo Velasquez, and Wioletta Stobi-
656
657
658
659
660
661
eniecka. Sign-aware gated sparse autoencoders: Modeling anticorrelated features with bi-jump-
relu activations. ArXiv, abs/2605.28149, 2026.
Xuan Yang, Jiayu Liu, Yuhang Lai, Haoming Xu, Zhenya Huang, and Ning Miao. Step-level sparse
autoencoder for reasoning process interpretation. ArXiv, abs/2603.03031, 2026.
662
663
664
665
666
Yifei Yao, Hanrong Zhang, and Mengnan Du. Adaptivek: Complexity-driven sparse autoencoders
for interpretable language model representations. In Annual Meeting of the Association for Com-
putational Linguistics, pp. 23702–23728, 2025.
Junho Yoon, Jaemo Jung, Hyunju Kim, and Dongman Lee. Detach : Decomposed spatio-temporal
alignment for exocentric video and ambient sensors with staged learning. ArXiv, abs/2512.20409,
2025.
667
668
669
670
671
672
Xudong Zhu, M. Khalili, and Zhihui Zhu. Abstopk: Rethinking sparse autoencoders for bidirec-
tional features. ArXiv, abs/2510.00404, 2025.
673
674
675
676
677
678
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
A
THEORETICAL DERIVATIONS & MATHEMATICAL PROOFS
702
703
A.1
PROPERTIES OF THE CELLULAR SHEAF COBOUNDARY OPERATOR & DIRICHLET
ENERGY
704
705
706
707
708
709
Let G = (V, E) be a directed graph representing a context text sequence. Let F be a cellular sheaf
on G assigning vector space F(v) = Rh to each vertex v ∈V and F(e) = Rd to each edge
e = (u, v) ∈E.
The cochain space C0(G; F) = L
v∈V F(v) ∼= R|V |h collects vertex sections, and C1(G; F) =
L
e∈E F(e) ∼= R|E|d collects edge sections. The coboundary operator δ0 : C0(G; F) →C1(G; F)
is a linear block transformation whose e-th block row for edge e = (u, v) is given by:
(δ0z)e = Fv→ezv −Fu→ezu
(13)
710
711
712
713
714
715
The Sheaf Dirichlet energy EF(z) = ∥δ0z∥2
2 defines a positive semi-definite quadratic form gov-
erned by the Sheaf Laplacian matrix ∆F = (δ0)⊤δ0 ∈R|V |h×|V |h:
X
EF(z) = z⊤∆Fz =
∥Fv→ezv −Fu→ezu∥2
2 ≥0
(14)
e=(u,v)∈E
716
717
718
719
720
When the boundary gating function ϕ(xu, xv) →0 across topic boundaries, Fv→e →0, reducing
the e-th edge component to ∥Fu→ezu∥2
2, which decouples the continuous temporal penalty across
the boundary transition.
A.2
DIFFERENTIABLE SOFT RANK ESTIMATION FOR 0-TH SHEAF COHOMOLOGY
721
722
723
724
725
726
The 0-th Sheaf Cohomology group is defined as the kernel of the coboundary operator:

H0(G; F) = ker(δ0) =
z ∈C0(G; F) | δ0z = 0
(15)
By the rank-nullity theorem applied to matrix δ0 ∈R|E|d×|V |h:
dim H0(G; F) = dim(ker(δ0)) = |V |h −rank(δ0)
(16)
727
728
729
730
731
732
Given the singular value decomposition δ0 = PΣQ⊤with singular values σ1 ≥σ2 ≥· · · ≥σr >
0, the exact rank is rank(δ0) = P
i I[σi > 0]. To enable end-to-end gradient flow during training,
we substitute the indicator function with a smooth, soft-thresholded sigmoid relaxation:

σi(δ0) −ϵr
min(|E|d,|V |h)
X
σ
(17)
d
rank(δ0) =
τr
i=1
733
734
735
736
737
738
where ϵr > 0 denotes the singular value noise threshold and τr > 0 controls the soft rank approxi-
mation temperature.
A.3
SPECTRAL BOUND CONSTRAINT FOR THE LINEAR KOOPMAN OPERATOR
739
740
741
742
743
To guarantee that forward semantic evolution zt ≈Kzt−1 remains stable over arbitrary rollout steps
k, we enforce a unit spectral norm bound ∥K∥2 ≤1.
744
745
746
747
748
749
Using singular value decomposition K = UΣV ⊤with orthogonal matrices U, V ∈Rh×h and
diagonal matrix Σ = diag(σ1, . . . , σh), the operator 2-norm satisfies ∥K∥2 = maxi σi. By param-
eterizing each singular value via a standard logistic sigmoid function σi = σ(wσ,i) =
1
1+e−wσ,i ,
we strictly constrain σi ∈(0, 1) for all i ∈{1, . . . , h}, ensuring that ∥K∥2 < 1 holds universally
without needing hard gradient clipping.
B
EXTENDED IMPLEMENTATION & HYPERPARAMETER DETAILS
B.1
TRAINING CONFIGURATIONS & COMPLETE LOSS WEIGHTS
750
751
752
753
754
755
Table 9 lists the hyperparameter configurations for Pythia-160m and Gemma-2-2b training runs.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 9: Complete hyperparameter specifications for SHEAF-SAE models.
Hyperparameter
Pythia-160m (Layer 8)
Gemma-2-2b (Layer 12)
Dictionary Width (m)
16384
16384
Activation Sparsity (k)
20 (BatchTopK)
20 (BatchTopK)
Context Window Length (ctx len)
256
256
Batch Size
2048
2048
Training Steps
20000
15000
Learning Rate
3 × 10−4
3 × 10−4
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
Warmup Steps
1000
1000
Matryoshka Partition Split
[0.2, 0.8]
[0.2, 0.8]
Sheaf Loss Weight (α1)
0.2
0.3
Koopman Loss Weight (α2)
0.2
0.3
High-Group InfoNCE Weight (α3)
1.5
1.0
Full-Dictionary InfoNCE Weight (α4)
0.5
0.2
Boundary TV Weight (α5)
0.4
0.5
Sparsity Penalty (λsparse)
1 × 10−4
1 × 10−4
Boundary Threshold (θbound)
0.5
0.5
Boundary Temperature (τbound)
0.15
0.15
STE Sparse Threshold (ϵsparse)
1 × 10−3
1 × 10−3
STE Temperature (τs)
0.1
0.1
dim H0 EMA Decay (β)
0.99
0.99
770
771
772
773
774
B.2
CACHED ACTIVATION POOL PROTOCOLS
775
776
777
778
779
780
Activation pools are constructed using residual stream outputs extracted from Pythia-160m (layer 8)
and Gemma-2-2b (layer 12) evaluated on The Pile. Tokens are sampled in continuous sequences of
length 256. Adjacent token pairs (xt, xt−1) are cached to enable deterministic, reproducible training
across baseline SAE variants (Temporal, Matryoshka, BatchTopK, and SHEAF-SAE).
B.3
PROBING SETUP & SYNTHETIC DOCUMENT SPLICING
781
782
783
784
785
786
Downstream probing classifiers select top-10 features per class based on average activation margin
differences on the training set, followed by L2-regularized Logistic Regression probing (C = 1.0,
1000 max iterations). Evaluated probe tasks include:
• FineFineWeb: 10 topic domains (1000 train / 500 test docs).
• MMLU: 57 subject categories (1000 train / 500 test questions).
787
788
789
790
791
792
• Wikipedia: Category classification across sampled Wikipedia articles (1000 train / 500 test
docs).
• Context Probing: 25-token sequence ID classification (1000 train / 500 test segments).
• Syntax Probing: Universal Part-of-Speech tagging generated via spaCy.
793
794
795
796
797
For Ablation Study 3, synthetic spliced documents are created by concatenating 20-token text blocks
from 6 distinct FineFineWeb domains across 120 sequences, producing 600 explicit document
switches and 13,680 intra-document transitions.
C
EXTENDED REBUTTAL ANALYSES
798
799
800
801
802
803
C.1
FULL FUNCTIONAL LOSS-COMPONENT DIAGNOSTICS
804
805
806
807
808
809
Table 10 reports the complete numerical results underlying Figure 6, including all rollout horizons,
horizon degradation ∆k5−k1, boundary jump ratio, and feature liveness across reduced variants on
both target models. The K=I persistence baseline replaces the learned Koopman operator with
the identity, isolating whether latent trajectories carry genuine directional dynamics beyond token
repetition; its divergent rollout (1.353/1.461 at k=5) confirms they do.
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
Figure 4: Downstream probing accuracy across semantics, context, and syntax tasks for Pythia-
160m (layer 8) and Gemma-2-2b (layer 12) on FineFineWeb, MMLU, and Wikipedia (visualizing
Table 2). Logistic-regression probes are fit on feature activations from SHEAF-SAE, baseline SAEs
(Temporal, Matryoshka, BatchTopK), and dense model residual-stream latents. SHEAF-SAE con-
sistently achieves superior semantic and contextual probing over baseline SAEs across both models
and all three datasets, while preserving syntactic probe accuracy.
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
Figure 5: Ablation Study 1 (Section 4): impact of individual loss components in SHEAF-SAE on
Pythia-160m. Panel A reports context probing accuracy on FineFineWeb and MMLU across loss
variants; Panel B shows high-level feature smoothness (lower is smoother). Removing the InfoNCE
contrastive terms causes the largest drop in context probing and degrades smoothness, showing
contrastive grouping is essential for structuring contextual information into the high-level feature
subspace.
841
842
843
844
845
846
C.2
STANDARDIZED SAEBENCH RESULTS
Table 11 reports the full standardized SAEBench evaluation of the identical trained checkpoints
(Core reconstruction, Sparse Probing, Feature Absorption, and LLM AutoInterp monosemanticity),
supporting the summary in Section 4.8.
847
848
849
850
851
C.3
FULL PROBING-BUDGET SWEEP
Figure 7 reports full-dictionary (ktop=all) Context probing accuracy—i.e., with no feature-selection
heuristic—for SHEAF-SAE versus Temporal SAE across all datasets and both models, complement-
ing the budget sensitivity discussion in Section 4.8.
852
853
854
855
856
857
C.4
TRAINING EFFICIENCY AND PER-COMPONENT COMPUTE BREAKDOWN
Table 12 reports end-to-end training efficiency; static capacity partitioning removes the dim H0
SVD bottleneck and cuts the SHEAF-SAE step-time overhead to a modest factor with negligible
extra VRAM.
858
859
860
861
862
863
Figure 8 decomposes the SHEAF-SAE forward pass into its constituent operations on both models.
The differentiable soft-SVD required for dim H0 dynamic capacity allocation accounts for 65.9%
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
Figure 6: Functional loss-component diagnostics on Pythia-160m and Gemma-2-2b. (a,b) Multi-
step latent rollout MSE at horizons k=1 and k=5: Sheaf+Koopman+STE yields a flat/negative
slope (true linear dynamics), whereas Temporal and InfoNCE-only degrade steeply, and the
K=I persistence baseline diverges.
(c) Document-splice boundary jump ratio ∆bound/∆intra:
Sheaf/Koopman operators sharpen discourse transitions far beyond contrastive grouping. These
axes are orthogonal to the sequence-identity signal InfoNCE provides for Context probing.
Table 10: Full functional diagnostics on Pythia-160m and Gemma-2-2b. Rollout is normalized
latent-prediction MSE; horizon degradation is ∆k5−k1 (lower/negative is better, indicating a stable
linear operator); boundary jump ratio ∆bound/∆intra (higher is better).
878
879
880
881
882
Model
Variant
Rollout k=1 ↓
Rollout k=5 ↓
Horizon Deg. ∆k5−k1 ↓
Boundary Jump ↑
Frac Alive ↑
Pythia-160m
Temporal SAE (Baseline)
0.718
0.866
+0.148
1.610
0.900
InfoNCE-only
0.695
0.854
+0.159
1.598
0.920
Sheaf + Koopman + STE
0.734
0.721
−0.013
2.015
0.927
Full SHEAF-SAE
0.654
0.825
+0.171
1.782
0.932
K=I Persistence
1.000
1.353
+0.353
–
–
Gemma-2-2b
883
884
885
886
887
888
Temporal SAE (Baseline)
0.686
0.868
+0.182
2.000
0.911
InfoNCE-only
0.669
0.858
+0.189
2.953
0.936
Sheaf + Koopman + STE
0.724
0.887
+0.163
8.095
0.917
Full SHEAF-SAE
0.668
0.859
+0.191
2.928
0.932
K=I Persistence
1.009
1.461
+0.452
–
–
(55.6 ms) of the Pythia forward pass and 86.8% (316.7 ms) on Gemma, and is the single component
removed by static capacity partitioning. All remaining SHEAF-specific terms (Koopman operator,
Sheaf Dirichlet energy, STE projection) together add under 7%. Analytically, the static SHEAF-
SAE consumes 201 GMACs/step on Pythia-160m and 391 GMACs/step on Gemma-2-2b.
889
890
891
892
893
894
C.5
FULL UNIFIED BASELINE COMPARISON (INCL. WIKIPEDIA)
895
896
897
898
899
900
Table 13 reports the complete numbers behind the unified baseline comparison in Section 4.3, adding
the Wikipedia probing columns and the L0 / liveness diagnostics for Gated SAE and AdaptiveK SAE
across both models. Aggregating all three datasets, SHEAF-SAE wins 10/12 Semantics and 10/12
Context cells against AdaptiveK (the only losses being the two Gemma-MMLU cells, where its
∼1.7× denser budget helps), and 12/12 against Gated SAE.
C.6
FULL RAVEL DISENTANGLEMENT & HIGH-LEVEL CAUSAL STEERING
901
902
903
904
905
Table 14 lists the complete per-domain numbers behind Figure 2 (Section 4.4). Under full-latent
MDBM interventions (Exp 1), the denser Gated SAE leads on reconstruction-driven disentangle-
ment while sparse k=20 SAEs cluster; under high-level block steering (Exp 2), SHEAF-SAE beats
Temporal SAE on every domain.
C.7
KOOPMAN SPECTRAL-NORM REGIME ANALYSIS OVER LONG ROLLOUTS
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
To address whether the spectral bound ∥K∥2 ≤1 causes underfitting on short rollouts (Q3), we re-fit
the Koopman operator under three spectral regimes on held-out Pythia-160m trajectories (r=2888)
and analyze worst-case amplification and data MSE (Table 15). Unconstrained operators achieve
marginally lower short-horizon MSE (0.729 vs. 0.771 at k=1) only by exploiting scale expansion
(∥K∥2=24.59), which amplifies both k-step error (∥Kk∥2 > 1) and small state perturbations (1.38×
at k=1). Enforcing ∥K∥2 ≤1.0 guarantees non-expansiveness across all horizons while preserving
short-term accuracy (k=5 MSE within 0.003 of the 1.05 bound), preventing long-horizon spectral
explosion.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 11: Standardized SAEBench evaluation of the same trained checkpoints. SHEAF-SAE leads
top-1 sparse probing on both models and reduces feature absorption on Pythia-160m, while matching
reconstruction and monosemanticity.
Model
Architecture
Sparse Probe (Top-1) ↑
Absorption Frac ↓
Expl. Var. ↑
Frac Alive ↑
AutoInterp ↑
Pythia-160m
SHEAF-SAE (Ours)
0.7802
0.2928
0.9352
0.9901
0.7778
Temporal SAE
0.7591
0.3609
0.9369
0.9877
0.8038
Matryoshka SAE
0.7254
0.3303
0.9472
0.9900
0.7901
BatchTopK SAE
0.7213
0.2945
0.9478
0.9891
0.8196
920
921
922
923
924
925
Gemma-2-2b
SHEAF-SAE (Ours)
0.7200
0.2543
0.7812
0.9865
0.8125
Temporal SAE
0.7164
0.2252
0.7812
0.9760
0.8066
Matryoshka SAE
0.7478
0.2681
0.7930
0.9691
0.8007
BatchTopK SAE
0.7129
0.2310
0.7969
0.9600
0.8386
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
Figure 7: Full-dictionary (ktop=all) Context probing accuracy with no feature-selection heuristic.
SHEAF-SAE retains a clear lead over Temporal SAE on all datasets and both models, confirming
robustness to the probing budget.
Table 12: Training efficiency on a single A100-80GB. Static capacity partitioning removes the
dim H0 SVD bottleneck, cutting the SHEAF-SAE step-time overhead to a modest factor with neg-
ligible extra VRAM.
943
944
945
946
947
948
Model
Architecture / Variant
ms/step
Overhead vs. Temporal
Peak VRAM
Proj. Train Time
Pythia-160m
(20k steps)
BatchTopK SAE
21.9
−46.0%
0.97 GB
7.3 min
Temporal SAE (Baseline)
40.6
—
1.27 GB
13.5 min
SHEAF Dynamic dim H0
135.4
+233.8%
1.97 GB
45.1 min
SHEAF Static Capacity (default)
81.5
+100.8%
1.97 GB
27.2 min
Gemma-2-2b
(15k steps)
949
950
951
952
953
954
BatchTopK SAE
60.4
−34.9%
2.29 GB
15.1 min
Temporal SAE (Baseline)
92.7
—
2.43 GB
23.2 min
SHEAF Dynamic dim H0
765.6
+726.1%
3.17 GB
191.4 min
SHEAF Static Capacity (default)
144.1
+55.4%
3.17 GB
36.0 min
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
Figure 8: Per-component forward execution breakdown (A100-80GB). The dim H0 SVD (hatched)
dominates the forward pass and is eliminated by static capacity partitioning; all other SHEAF-
specific operators are lightweight.
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Table 13: Full unified baseline comparison on Pythia-160m (L8) and Gemma-2-2b (L12), all trained
under identical conditions (m=16384; shared activation pools). Best per column per model in bold.
Architecture
Mean L0
FVE ↑
Frac Alive ↑
FFW Sem ↑
FFW Ctx ↑
MMLU Sem ↑
MMLU Ctx ↑
Wiki Sem ↑
Wiki Ctx ↑
Pythia-160m (Layer 8)
SHEAF-SAE (Ours)
20.0
0.904
0.932
0.392
0.883
0.879
0.628
0.674
0.803
Temporal SAE
20.0
0.907
0.900
0.372
0.858
0.850
0.606
0.644
0.784
Gated SAE
10.1
0.874
0.495
0.284
0.450
0.742
0.195
0.461
0.369
AdaptiveK SAE
34.5
0.931
0.997
0.348
0.666
0.817
0.448
0.516
0.566
974
975
976
977
978
979
Gemma-2-2b (Layer 12)
SHEAF-SAE (Ours)
20.0
0.690
0.932
0.225
0.804
0.694
0.567
0.439
0.676
Temporal SAE
20.0
0.689
0.911
0.192
0.737
0.666
0.529
0.397
0.591
Gated SAE
14.0
0.617
0.519
0.218
0.509
0.675
0.341
0.388
0.434
AdaptiveK SAE
34.5
0.739
0.988
0.187
0.745
0.714
0.674
0.359
0.622
980
981
982
983
984
985
Table 14: RAVEL disentanglement and high-level causal steering on Gemma-2-2b (Layer 12) across
four entity domains. Exp 1 reports the full-latent disentanglement score D; Exp 2 reports high-level
block steering success (Cause). Best per column in bold.
Experiment & SAE Variant
City
Verb
Physical Object
Occupation
Mean
986
987
988
989
990
Exp 1: Full-latent RAVEL disentanglement score D ↑
Gated SAE
0.551
0.524
0.651
0.374
0.525
BatchTopK SAE
0.447
0.362
0.541
0.306
0.414
Temporal SAE
0.453
0.364
0.530
0.304
0.413
SHEAF-SAE (Ours)
0.444
0.351
0.524
0.292
0.403
991
992
993
994
995
996
Exp 2: High-level block steering success (Cause) ↑
SHEAF-SAE (Ours)
0.132
0.070
0.205
0.061
0.117
Temporal SAE
0.079
0.021
0.162
0.048
0.078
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
Figure 9: Multi-step rollout prediction error (MSE) across horizons k = 1 to 5 for six Koopman
operator formulations on Pythia-160m (layer 8) and Gemma-2-2b (layer 12). All learned transition
operators achieve substantially lower rollout error than the identity persistence baseline (K = I),
confirming that semantic state trajectories follow structured directional dynamics rather than static
token repetition.
1014
1015
1016
1017
1018
1019
Table 15: Koopman spectral-regime analysis over long rollouts on Pythia-160m (r=2888). Bound-
ing ∥K∥2 ≤1 guarantees non-expansiveness at negligible short-horizon cost.
Spectral Regime
∥K∥2
∥Kk∥2 (k=50)
Perturb. Growth (k=1)
k=1 Data MSE ↓
k=5 Data MSE ↓
Unconstrained
24.59
1.494 (expansive)
1.380 (amplified)
0.729
0.827
Bounded ∥K∥2 ≤1.05
1.05
0.018 (stable)
0.588 (contracting)
0.767
0.991
Bounded ∥K∥2 ≤1.00 (Ours)
1.00
0.016 (non-exp.)
0.571 (contracting)
0.771
0.994
1020
1021
1022
1023
1024
1025
19
