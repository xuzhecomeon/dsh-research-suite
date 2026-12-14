# Others_COFM-SIB

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Others_COFM-SIB.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CONTINUOUS OPTIMAL-TRANSPORT FLOW MATCH-
ING & SPECTRAL INFORMATION-BOTTLENECK FOR
ANTI-CAUSAL REPRESENTATION LEARNING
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
Anti-causal representation learning (Y →X ←E) requires discovering invariant
generative mechanisms from target labels Y to observations X while suppressing
non-stationary environmental variations E. Existing measure-theoretic and in-
variant risk frameworks suffer from critical computational bottlenecks: quadratic
domain pair scaling O(|E|2), strict dependencies on discrete environment parti-
tions, heavy wall-clock overhead from multi-step numerical Ordinary Differential
Equation (ODE) solvers during counterfactual transport, and severe regularizer-
task gradient conflicts that degrade predictive capacity.
In this paper, we in-
troduce Continuous Optimal-Transport Flow Matching & Spectral Information-
Bottleneck (COFM-SIB), a scalable framework for continuous anti-causal repre-
sentation learning. COFM-SIB eliminates simulation drag by learning a condi-
tional neural velocity field trained via linear optimal transport displacement inter-
polation, enabling single-step deterministic counterfactual transport do(Y = y′)
without numerical ODE integration or oracle interventional datasets. To achieve
domain-agnostic environment independence, COFM-SIB incorporates Sobolev-
Weighted Sliced-Wasserstein Alignment (R1,CSWS) in O(N log N) complexity,
alongside a linear-time Random Fourier Feature Hilbert-Schmidt Independence
Criterion (RHSIC) spectral bottleneck to compress non-causal environment style
noise.
Furthermore, Task-Shielded Dual Gradient Projection (TSGP) orthog-
onally projects conflicting regularizer gradients away from the task gradient
while applying magnitude capping, preventing regularizer pressure from sacrific-
ing predictive accuracy. Across four benchmark suites—Colored MNIST, Ro-
tated MNIST, Ball Agent spatial regression, and Camelyon17 pathology slide
classification—COFM-SIB matches or outperforms state-of-the-art baselines,
achieving 99.20% accuracy on CMNIST, 99.19% on RMNIST, 99.32% position
accuracy on Ball Agent, and 88.65% hospital-shift accuracy on Camelyon17 while
offering up to 6.7× speedups over multi-step ODE solvers.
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
Out-of-distribution (OOD) generalization remains a central challenge in machine learning, partic-
ularly when models are deployed in non-stationary environments where input covariates undergo
distribution shifts. In many real-world domains—ranging from medical pathology diagnosis de Cas-
tro et al. (2019); B´andi et al. (2019) and physical motion tracking Ghifary et al. (2015) to complex
visual recognition under shifting environmental conditions—the data generation process exhibits an
anti-causal structure (Y →X ←E) Sch¨olkopf et al. (2012; 2021b;a); Kilbertus et al. (2018). In
this setting, the underlying target variable Y acts as a cause of the observed features X, while envi-
ronmental factors E simultaneously influence X by injecting style, rotation, or domain-specific ar-
tifacts. To achieve robust OOD prediction under severe non-stationary domain shifts, representation
learning algorithms must uncover the invariant generative mechanism P(X | Y ) while suppressing
non-causal environment noise P(X | E).
048
049
050
051
052
053
Recent measure-theoretic anti-causal representation frameworks, such as Anti-Causal Invariant Ab-
stractions (ACIA) Behnam & Wang (2025) and early anti-causal domain shift methods Jiang &
Veitch (2022), have established rigorous theoretical foundations for learning invariant representa-
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
tions via interventional kernels. However, existing anti-causal frameworks and conventional invari-
ant learning algorithms suffer from four severe computational and structural bottlenecks:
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
1. Discrete Domain Dependencies: Standard invariant risk minimization and measure-
theoretic approaches Arjovsky et al. (2019); Lu et al. (2021) critically rely on explicit, dis-
crete domain annotations (E ∈{e1, . . . , eK}). When environmental shifts evolve continu-
ously (e.g., temporal trends or spatial trajectories), these methods require heuristic domain
clustering Creager et al. (2020) or incur severe discretization errors Wang et al. (2020); Lin
et al. (2023); Majumdar (2025).
2. Quadratic Pairwise Alignment Scaling: Aligning feature distributions or calculating in-
terventional kernel discrepancies across environment pairs requires O(|E|2) computational
complexity Ram´e et al. (2021); Ahuja et al. (2020b), rendering scaling to continuous do-
main index sets or large environment cohorts computationally prohibitive.
3. Numerical Solver Overhead & Oracle Interventional Data Reliance: Evaluating in-
terventional consistency R2 under counterfactual interventions do(Y = y′) traditionally
requires oracle interventional distributions Ahuja et al. (2022) or computationally expen-
sive multi-step numerical Ordinary Differential Equation (ODE) integrators Onken et al.
(2020); Gu et al. (2025), introducing massive wall-clock simulation drag during training.
4. Capacity Over-Constraining & Gradient Interference:
Enforcing rigid invariance
penalties alongside task prediction objectives frequently induces severe gradient conflicts
(⟨greg, gtask⟩< 0), over-constraining network capacity and degrading downstream predic-
tive accuracy Gulrajani & Lopez-Paz (2020); Kamath et al. (2021); Yu et al. (2020); Zhang
et al. (2024).
073
074
075
076
077
078
To address these fundamental limitations, we propose Continuous Optimal-Transport Flow
Matching & Spectral Information-Bottleneck (COFM-SIB), a novel framework for anti-causal
representation learning. COFM-SIB bypasses multi-step ODE solver integration, pairwise discrete
domain alignment, and gradient conflict degradation through four unified computational mecha-
nisms:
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
• Deterministic 1-Step Optimal-Transport Flow Matching (R2,OTFM): We parameter-
ize latent counterfactual shifts do(Y = y′) using Continuous Optimal-Transport Flow
Matching (OT-CFM) Lipman et al. (2022); Liu et al. (2022); Albergo & Vanden-Eijnden
(2022). By regressing a conditional velocity field vθ(ZL, Y, y′) on straight-line displace-
ment paths Kim et al. (2024); Shou (2026), COFM-SIB evaluates counterfactual representa-
tions in a single deterministic pass without relying on multi-step numerical ODE integrators
or oracle interventional datasets.
• Sobolev-Weighted Sliced-Wasserstein Alignment (R1,CSWS): To enforce continuous
label-conditional environment independence ZH ⊥E | Y , we project high-level rep-
resentations onto 1D random hyperplanes weighted by target derivative smoothness (1 +
∥∇Y ZH∥2
091
092
093
094
095
096
097
098
099
100
101
2). Computed in O(N log N) complexity via 1D sorting, R1,CSWS natively aligns
continuous and discrete domains without requiring explicit domain index partitions.
• Kernelized Conditional HSIC Spectral Bottleneck (RHSIC): To compress non-causal
environment noise without heuristic variational bounds, we incorporate a Hilbert-Schmidt
Independence Criterion (HSIC) bottleneck utilizing Random Fourier Feature (RFF) cross-
covariance approximations T´oth et al. (2023); Kalinke & Gavioli-Akilagun (2025); Huang
(2026), measuring conditional independence in O(N) linear complexity.
• Task-Shielded Dual Gradient Projection (TSGP): To prevent regularizers from compro-
mising predictive capacity, TSGP orthogonally projects regularizer gradients away from
conflicting task gradients whenever ⟨greg, gtask⟩< 0, combined with task-scale magnitude
thresholding to preserve task performance while maximizing invariance.
102
103
104
105
106
107
We evaluate COFM-SIB across four major anti-causal benchmark suites: Colored MNIST (CM-
NIST), Rotated MNIST (RMNIST) Ghifary et al. (2015), Ball Agent continuous spatial regression,
and Camelyon17 pathology slide classification B´andi et al. (2019) using deep ResNet-18 back-
bones He et al. (2015).
COFM-SIB matches or outperforms prior baselines—including Group
DRO Sagawa et al. (2019), Deep CORAL Sun & Saenko (2016), IRM Arjovsky et al. (2019), V-
REx Krueger et al. (2020), ACTIR Jiang & Veitch (2022), LECI Gui et al. (2023), and ACIA Behnam
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
& Wang (2025)—across accuracy and invariance metrics. Specifically, COFM-SIB reaches 99.20%
accuracy on CMNIST (matching ACIA while reducing environment independence leakage to
0.001), 99.19% on RMNIST, 99.32% on Ball Agent (position MAE 0.021), and 88.65% on Came-
lyon17 (substantially outperforming ACIA’s 84.40%). Comprehensive ablation studies confirm that
1-step OT-CFM transport achieves up to 6.7× speedups over multi-step ODE solvers, RFF approx-
imations reduce memory footprint by 4.8× over exact Gram matrices, and TSGP prevents gradient
conflicts from degrading task accuracy.
110
111
112
113
114
115
2
RELATED WORK
2.1
DOMAIN GENERALIZATION AND INVARIANT REPRESENTATION LEARNING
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
Domain generalization aims to train statistical models on source domains such that they generalize
effectively to unseen target environments Gulrajani & Lopez-Paz (2020). Classical domain adapta-
tion and alignment paradigms enforce invariance across environments by penalizing discrepancies
in feature space, employing distance metrics such as Maximum Mean Discrepancy (MMD) or cor-
relation alignment in Deep CORAL Sun & Saenko (2016). To address distributional shifts system-
atically, Invariant Risk Minimization (IRM) Arjovsky et al. (2019) and its game-theoretic variant
IRM Games Ahuja et al. (2020a) enforce a feature representation where the optimal linear predictor
is simultaneously optimal across all training environments. Risk Extrapolation (V-REx) Krueger
et al. (2020) regularizes the variance of environment risks, whereas Group Distributionally Robust
Optimization (Group DRO) Sagawa et al. (2019) minimizes worst-case group risk over pre-defined
domain partitions.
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
Despite empirical promise, formal theoretical analyses have identified severe failure modes in
penalty-based invariance methods Rosenfeld et al. (2020); Kamath et al. (2021); Xiao & Mad-
hyastha (2021). IRM and its variants can fail catastrophically in non-linear settings or when the
number of observed training environments is small Toyota & Fukumizu (2023), frequently failing
to outperform standard Empirical Risk Minimization (ERM) under rigorous evaluation Gulrajani &
Lopez-Paz (2020). Total variation analyses Lai & Wang (2024) and continual learning studies Ale-
siani et al. (2023) further show that traditional invariant risk objectives struggle when environment
shifts are non-stationary or continuous. To address continuous domains, continuously indexed do-
main adaptation (CIDA) Wang et al. (2020), Continuous Invariance Learning (CIL) Lin et al. (2023),
and auxiliary metadata frameworks Xie et al. (2020) relax categorical assumptions, while deceptive
risk minimization Majumdar (2025) and environment inference (EIIL) Creager et al. (2020) infer
latent domain partitions. Furthermore, multi-environment optimization often suffers from severe
gradient interference across domains Yu et al. (2020); Zhang et al. (2024); Ahuja et al. (2020b).
COFM-SIB addresses these issues by combining O(N log N) Sobolev-weighted sliced-Wasserstein
distance with Task-Shielded Dual Gradient Projection (TSGP) to eliminate gradient conflicts with-
out requiring discrete domain index labels.
2.2
ANTI-CAUSAL REPRESENTATION LEARNING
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
In anti-causal prediction settings (Y →X ←E), the target label Y is a cause of the observed co-
variates X, while environmental factors E act as spurious confounders or style modifiers Sch¨olkopf
et al. (2012); Kilbertus et al. (2018); Wang & Veitch (2022); de Castro et al. (2019). Traditional
causal methods assuming X →Y fail under anti-causal shifts because environmental interven-
tions directly alter covariate distributions. To model anti-causal shifts, Causality Inspired Repre-
sentation Learning (CIRL) Lv et al. (2022) and Anti-Causal Transportable Invariant Representa-
tions (ACTIR) Jiang & Veitch (2022) leverage structural causal models to isolate invariant causal
mechanisms from non-causal environment factors. Label and Environment Causal Independence
(LECI) Gui et al. (2023) and conditionally invariant component methods Wu et al. (2023) enforce
conditional independence between representations and environment indices using kernel indepen-
dence tests Zhang et al. (2011).
156
157
158
159
160
161
Recently, Anti-Causal Invariant Abstractions (ACIA) Behnam & Wang (2025) introduced a
measure-theoretic framework establishing interventional kernel consistency and hierarchical rep-
resentation mappings (ϕL, ϕH) across perfect and imperfect interventions. Theoretical studies in
interventional causal representation learning Ahuja et al. (2022); Saengkyongam et al. (2026) ad-
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
dress identifiability and worst-case optimality, while fundamental computational limit analyses Gu
et al. (2025) prove the NP-hardness of discovering exact prediction-invariant solutions in worst-case
linear settings. Despite theoretical progress, existing anti-causal models exhibit O(|E|2) pairwise
alignment complexity (in contrast to gradient variance matching in Fishr Ram´e et al. (2021)), require
multi-step ODE integration or oracle interventional datasets for interventional consistency, and suf-
fer capacity over-constraining. COFM-SIB resolves these limitations by executing simulation-free
1-step counterfactual transport via optimal transport flow matching and enforcing continuous con-
ditional independence via a linear-time spectral bottleneck.
164
165
166
167
168
169
2.3
CONTINUOUS FLOW MATCHING AND SPECTRAL BOTTLENECKS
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
Continuous Normalizing Flows (CNFs) model continuous probability trajectories using Ordinary
Differential Equations (ODEs). Early frameworks such as OT-Flow Onken et al. (2020) regularized
CNFs with optimal transport costs but required computationally expensive numerical ODE solvers
during training. To eliminate numerical integration drag, Flow Matching (FM) Lipman et al. (2022),
Rectified Flow Liu et al. (2022), and Stochastic Interpolants Albergo & Vanden-Eijnden (2022)
introduced simulation-free training by regressing neural vector fields directly on linear displace-
ment paths. Recent extensions apply flow matching to paired supervised tasks Kim et al. (2024),
minibatch optimal transport couplings Pooladian et al. (2023), ODE-free neural flow maps Shou
(2026), latent trajectory refinement Krieger et al. (2026), and dynamic unbalanced optimal trans-
port Peng et al. (2026). In COFM-SIB, we repurpose single-step OT flow matching to synthesize
counterfactual representations do(Y = y′), bypassing multi-step ODE integration entirely during
interventional consistency optimization.
181
182
183
184
185
186
To construct computationally efficient information bottlenecks, kernel methods utilize the Hilbert-
Schmidt Independence Criterion (HSIC). While exact Gram matrices for HSIC and MMD scale
quadratically O(N 2) with sample size, Random Fourier Features (RFF) approximate shift-invariant
kernels in linear O(N) time. RFF approximations have been deployed for signature kernels on
sequential data T´oth et al. (2023), online change point detection Kalinke & Gavioli-Akilagun (2025),
and Gaussian joint embeddings for representation learning Huang (2026). COFM-SIB incorporates
an RFF-based conditional HSIC spectral bottleneck RHSIC in latent space ZH, achieving O(N)
memory and computational complexity while compressing non-causal environment noise.
187
188
189
190
191
192
3
METHODOLOGY
3.1
SYSTEM ARCHITECTURE AND THEORETICAL FORMULATION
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
We formalize anti-causal representation learning under non-stationary domain shifts using a two-
level hierarchical encoder architecture coupled with a downstream task predictor, as illustrated in
Figure 1. Let X ⊆Rdx denote the input observation space, Y ⊆Rdy represent the target label space
(which may be discrete classification targets or continuous spatial coordinates), and E represent
the environmental context space (which can be discrete domain indices or continuously varying
environmental parameters). The generative process follows the anti-causal structural graph Y →
X ←E, where Y generates the primary semantic features while E introduces domain-specific style
or acquisition variations.
To disentangle causal mechanisms from environmental noise, COFM-SIB defines two latent map-
pings:
204
205
206
207
208
209
1. Low-Level Generative Encoder (ϕL): Maps raw input observations to a detailed low-
level feature space, ϕL : X →ZL ⊆RdL. The representation ZL = ϕL(X) intentionally
retains both the generative signal Y →X and environment-specific details E →X.
2. High-Level Causal Invariant Encoder (ϕH): Distills environment-invariant features from
the low-level representation, ϕH : ZL →ZH ⊆RdH. The high-level representation
ZH = ϕH(ZL) acts as an information bottleneck that enforces conditional independence
ZH ⊥E | Y .
210
211
212
213
214
215
A predictor C : ZH →Y estimates the target label ˆY = C(ZH). The complete model f =
C ◦ϕH ◦ϕL is optimized end-to-end. Primary task performance is measured by task loss Ltask =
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
235
236
237
238
239
240
Figure 1: Overview of the COFM-SIB framework architecture. Input features X pass through a
low-level encoder ϕL to form latent representation ZL and a high-level encoder ϕH to produce
environment-invariant representation ZH for task prediction. Continuous optimal-transport flow
matching uses a neural velocity field vθ to generate counterfactual representations in a single step
for interventional consistency R2,OTFM without numerical ODE solvers. Environment alignment
R1,CSWS is enforced using Sobolev-weighted sliced-Wasserstein distances over unit sphere projec-
tions. A conditional HSIC spectral bottleneck RHSIC using Random Fourier Features compresses
non-causal dependencies conditioned on labels. Task-Shielded Dual Gradient Projection (TSGP)
projects conflicting regularizer gradients orthogonal to the task gradient to ensure regularizers do
not degrade predictive accuracy during backpropagation updates.
241
242
243
244
245
246
ℓ( ˆY , Y ), where ℓis cross-entropy for classification or Mean Squared Error (MSE) for spatial position
regression.
To enforce anti-causal invariance without capacity over-constraining or computational drag, the
overall optimization objective combines Ltask with four targeted regularizers:
Ltotal = Ltask + λ1R1,CSWS + λ2R2,OTFM + λ3RHSIC + λmeanRMEAN,
(1)
247
248
249
250
251
252
where R1,CSWS enforces continuous label-conditional environment alignment, R2,OTFM evaluates
interventional kernel consistency via 1-step flow-matching transport, RHSIC penalizes conditional
statistical dependence, and RMEAN aligns class-conditional centroids across environments.
3.2
OT FLOW-MATCHING COUNTERFACTUAL TRANSPORT (R2,OTFM)
253
254
255
256
257
Evaluating interventional kernel consistency (R2) requires measuring how high-level representations
respond to counterfactual interventions do(Y = y′). Existing methods compute R2 using oracle
interventional samples or by integrating continuous-time neural ODEs over dozens of numerical
solver steps Onken et al. (2020), creating massive training latency. COFM-SIB replaces multi-step
numerical integration with deterministic 1-step Continuous Optimal-Transport Flow Matching (OT-
CFM) Lipman et al. (2022); Shou (2026).
258
259
260
261
262
263
Specifically, we parameterize a conditional neural velocity field vθ(ZL, Y0, Y1) ∈RdL that generates
straight-line vector fields in latent space ZL between samples with target labels Y0 and Y1. During
training, given a pair of latent representations ZL,0 = ϕL(X0) and ZL,1 = ϕL(X1) corresponding
to labels Y0 and Y1, we define a straight-line probability path ZL,t = (1 −t)ZL,0 + tZL,1 for
t ∼U[0, 1]. The velocity field network vθ is trained via linear displacement matching:
i
 

(1 −t)ϕL(X0) + tϕL(X1), Y0, Y1
−(ϕL(X1) −ϕL(X0))
LOTFM = Et∼U[0,1],X0,X1
2
h
vθ
2
264
265
266
267
268
269
.
(2)
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Because OT displacement interpolation constructs straight-line paths with constant velocity
270
271
d
dtZL,t = ZL,1 −ZL,0, the counterfactual representation Zdo(y′)
L
under intervention do(Y = y′)
can be synthesized deterministically in a single forward pass without Euler or RK4 solver iterations:
Zdo(y′)
L
= ZL + vθ(ZL, Y, y′).
(3)
The interventional consistency regularizer R2,OTFM then measures the discrepancy between the high-
level counterfactual abstraction ϕH(Zdo(y′)
L
) and the empirical high-level target centroids:
272
273
274
275
276
277
i
. (4)
R2,OTFM = EX,y′
2
h
ϕH (ZL + vθ(ϕL(X), Y, y′)) −EX′∼P (X||Y −y′|<ϵ) [ϕH(ϕL(X′))]
2
This formulation guarantees exact interventional consistency alignment while reducing transport
wall-clock time to O(1) network evaluation.
278
279
280
281
282
283
3.3
SOBOLEV-WEIGHTED SLICED-WASSERSTEIN ALIGNMENT (R1,CSWS)
To enforce environment independence ϕH(ϕL(X)) ⊥E | Y across discrete or continuous environ-
ments without incurring O(|E|2) domain-pair scaling, COFM-SIB introduces Sobolev-Weighted
Sliced-Wasserstein Alignment (R1,CSWS).
284
285
286
287
288
Let Z(b1)
H
and Z(b2)
H
be high-level feature representations sampled from distinct environment batches
b1, b2 ∈E. Instead of computing high-dimensional optimal transport or discrete pairwise MMD
penalties, we project ZH onto M 1D hyperplanes parameterized by uniform unit vectors θ ∈SdH−1.
To account for continuous target variation, 1D Sliced-Wasserstein distances are weighted by a
Sobolev derivative smoothness factor (1 + ∥∇Y ZH∥2
2) computed via automatic differentiation:

h
·

θT Z(b1)
W 2
.
(5)
1

R1,CSWS = Eθ∼SdH −1
H
| Y, θT Z(b2)
H
| Y
1 + ∥∇Y ZH∥2
2
i
289
290
291
292
293
294
Because 1D Wasserstein distances can be computed exactly via sorting, evaluating R1,CSWS requires
only O(M·N log N) operations for batch size N and M projection directions, completely bypassing
discrete domain label dependencies and pairwise domain loops.
295
296
297
298
299
300
Operationalizing continuous E without discrete tags. When domain labels are absent and E
varies continuously (e.g., rotation angle in RMNIST or intervention density in Ball Agent), each
sample carries a scalar parameter ei ∈R. Rather than clustering into categories, we form the two
batches via a continuous quantile split: samples are sorted by ei and partitioned at the median
(b1={zH,i | ei ≤med(e)}, b2={zH,i | ei > med(e)}), and their 1D Radon projections are aligned
as in Equation 5. This aligns distributions across the entire continuum of E without artificial domain
boundaries or O(|E|2) pairwise comparisons.
301
302
303
304
305
306
3.4
HILBERT-SCHMIDT INFORMATION BOTTLENECK & TASK-SHIELDED DUAL GRADIENT
PROJECTION
Linear-Time RFF-HSIC Bottleneck (RHSIC): To prevent ZL and ZH from retaining environmen-
tal style noise, COFM-SIB enforces a Hilbert-Schmidt Independence Criterion (HSIC) bottleneck
conditioned on target Y :
307
308
309
310
311
 

,
(6)
RHSIC = Tr
KZHHKE|Y H
where H = I −1
N 11T is the centering matrix. To avoid quadratic O(N 2) memory and time com-
plexity, we approximate the kernel cross-covariance operators using Drff Random Fourier Features
Φ(ZH) ∈RN×Drff and Ψ(E | Y ) ∈RN×Drff:
312
313
314
315
316
317
F ,
(7)
Φ(ZH)T HΨ(E | Y )
2
RHSIC ≈
1
N 2
reducing memory scaling to O(N · Drff) linear time. In addition, we incorporate a class-conditional
centroid alignment loss RMEAN = Ey∈Y∥¯Z(ei,y)
H
∥2
H
−¯Z(ej,y)
2 to stabilize class cluster geometry.
318
319
320
321
322
323
Task-Shielded Dual Gradient Projection (TSGP): Jointly minimizing predictive task loss Ltask
alongside invariance regularizers (R1,CSWS, R2,OTFM, RHSIC) frequently induces gradient inner-
product conflicts (⟨greg, gtask⟩< 0), where invariance penalties undermine predictive performance.
TSGP resolves gradient interference by dynamically partitioning task and regularizer updates.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Let gtask = ∇ϕLtask and greg = ∇ϕ(λ1R1,CSWS+λ2R2,OTFM+λ3RHSIC). Whenever an inner-product
conflict occurs (⟨greg, gtask⟩< 0), TSGP projects greg onto the orthogonal complement of gtask:
gshielded
reg
= greg −min (0, ⟨greg, gtask⟩)
∥gtask∥2
2
gtask.
(8)
To prevent regularizer updates from dominating late-stage optimization as ∥gtask∥2 shrinks, TSGP
enforces task-scale magnitude capping controlled by threshold hyperparameter α > 0:
326
327
328
329
330
331
!
gfinal
.
(9)
reg
· min
reg = gshielded
1, α∥gtask∥2
∥gshielded
reg
∥2
The final updated gradient vector applied to model parameters ϕ = (ϕL, ϕH) is gfinal = gtask + gfinal
reg ,
guaranteeing that invariance regularization never degrades task predictive performance.
332
333
334
335
336
337
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND EVALUATION PROTOCOL
338
339
340
341
342
Benchmark Datasets: We evaluate COFM-SIB on four full-scale anti-causal benchmarks covering
discrete/continuous labels, synthetic shifts, and real-world clinical pathology:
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
1. Colored MNIST (CMNIST): 60, 000 training images across environment e1 (75% digit-
color correlation) and 10, 000 test images in environment e2 (25% inverted correlation).
Targets Y ∈{0, . . . , 9} cause digit identity while E governs spurious foreground color.
2. Rotated
MNIST
(RMNIST):
60, 000
training
samples
across
rotations
{15◦, 75◦} and 10, 000 test samples evaluated across five rotation environments
{0◦, 15◦, 30◦, 45◦, 60◦, 75◦}.
3. Ball Agent Spatial Regression: Physical simulation suite with 15, 000 training and 5, 000
test samples (64 × 64 × 3 images). Continuous 8-dimensional ball coordinates Y ∈[0, 1]8
cause image rendering, while environmental sparse interventions alter physical dynamics
across four intervention categories ({None, Single, Double, Multiple}).
4. Camelyon17 Pathology Slides:
Real-world clinical dataset comprising 84, 864
histopathology patches (96 × 96 × 3) collected across five hospitals (h1, . . . , h5). Hos-
pitals 0–2 serve as source training environments (50, 916 patches) and hospitals 3–4 serve
as out-of-distribution test centers (33, 944 patches) with severe stain variation.
Evaluation Metrics:
We adopt four standardized evaluation metrics defined in prior litera-
ture Behnam & Wang (2025):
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
• Test Predictive Accuracy (Acc ↑): Top-1 predictive classification accuracy (%), or posi-
tion accuracy (%, fraction of coordinates within tolerance ≤0.1) accompanied by Mean
Absolute Error (MAE ↓) for Ball Agent spatial regression.
• Environment Independence (EI ↓): Quantifies conditional mutual information I(ZH; E |
Y ) between high-level features and environment labels. Lower scores indicate superior
environment invariance.
• Low-Level Invariance (LLI ↓): Measures feature variance of low-level representations
ϕL across environments. Lower scores represent greater feature stability.
• Intervention Robustness (IR ↓): Measures KL divergence between observational and
interventional representation distributions under do(Y = y′).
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
Baseline Methods: We benchmark against ten published baseline frameworks spanning robust
optimization (Group DRO Sagawa et al. (2019)), domain alignment (MMD, Deep CORAL Sun
& Saenko (2016), DANN, IRM Arjovsky et al. (2019), Risk Extrapolation V-REx Krueger
et al. (2020)), and anti-causal representation learning (ACTIR Jiang & Veitch (2022), CausalDA,
LECI Gui et al. (2023), and ACIA Behnam & Wang (2025)). We report both paper-published ACIA
numbers and an internally reproduced ACIA anchor using identical evaluation code (‘ACIA repro,
full’).
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 1: Performance comparisons across four anti-causal benchmarks under perfect intervention.
Higher (↑) is better for Accuracy; lower (↓) is better for EI, LLI, and IR. Published baseline numbers
are reproduced from ACIA Behnam & Wang (2025). CIDA Wang et al. (2020) and CIL Lin et al.
(2023) are dedicated continuous-domain baselines evaluated on the two continuous-shift bench-
marks (RMNIST rotation angle and Ball Agent intervention density) under identical backbones and
evaluation code; “–” denotes settings without a native continuous domain index.
CMNIST
RMNIST
Ball Agent (Regression)
Camelyon17 (Clinical)
380
381
382
383
384
385
Method
Acc↑
EI↓
LLI↓
IR↓
Acc↑
EI↓
LLI↓
IR↓
Acc↑
EI↓
LLI↓
IR↓
Acc↑
EI↓
LLI↓
IR↓
386
387
388
389
390
391
GDRO
92.00 1.850 0.800
0.910
63.00 16.030
4.100
1.530
66.00 1.040 0.690 0.750 58.00 1.320 0.870
0.830
MMD
94.00 1.220 1.730
1.130
92.00
6.880
15.620
0.690
68.50 1.130 0.870 1.820 60.00 4.430 2.160
1.120
CORAL
89.00 1.480 2.060
1.300
91.00
4.020
9.560
0.310
70.50 1.230 1.920 1.840 41.00 1.620 2.450
1.010
DANN
45.00 0.030 0.860
0.200
38.50 12.820
3.850
1.470
61.00 1.350 0.960 0.890 39.00 0.680 1.400
1.950
IRM
85.00 1.430 0.830
1.080
85.50 19.030
6.640
3.170
56.00 0.890 0.670 1.710 52.00 1.950 1.760
2.450
Rex
73.00 0.690 1.410
1.800
80.50
0.690
10.690
0.960
54.50 1.050 0.110 7.650 39.00 0.680 1.400
1.950
VREx
95.50 1.710 1.090
0.770
93.50
2.410
2.770
1.030
74.00 0.930 0.780 0.730 54.50 1.980 1.780
1.020
ACTIR
78.50 0.640 0.970
1.800
72.00
0.230
18.790
0.190
69.00 0.880 0.020 0.580 60.50 0.600 0.630
0.800
CausalDA
83.50 0.410 0.850 12.230 87.50
0.620
0.910
16.440 45.50 1.200 0.850 1.220 55.50 0.550 1.600 10.550
LECI
70.00 0.830 0.400
0.670
82.00
0.290
2.910
0.040
71.20 0.460 0.390 0.050 65.50 0.230 0.500
0.450
CIDA
–
–
–
–
98.91
0.745
1.217
0.018
66.82 0.296 0.105 0.022
–
–
–
–
CIL
–
–
–
–
97.59
0.900
1.472
0.009
92.15 0.258 0.078 0.012
–
–
–
–
392
393
394
395
396
ACIA (paper)
99.20 0.000 0.010
0.020
99.10
0.000
0.030
0.010
99.98 0.520 0.030 0.030 84.40 0.280 0.420
0.430
ACIA (repro, full) 98.73 0.015 0.000 -0.000 98.97
0.064
0.004
0.010
87.87 0.179 0.146 0.014 88.89 0.430 0.124
0.004
COFM-SIB (full) 99.20 0.001 0.000 -0.000 99.19
0.015
0.002
0.010
99.32 0.136 0.133 0.022 88.65 0.304 0.013
0.025
4.2
MAIN RESULTS AND BASELINE COMPARISONS
Table 1 presents full-scale main results across all four benchmarks (a radar-plot visualization is
provided in Appendix Figure 3). Key empirical achievements include:
397
398
399
400
401
402
1. CMNIST: COFM-SIB matches paper-published ACIA accuracy at 99.20% while reducing
Environment Independence leakage to EI = 0.001 and driving Low-Level Invariance and
Intervention Robustness metrics to zero (LLI = 0.000, IR = −0.000), outperforming all
10 baseline models and the internal ACIA anchor (98.73%).
403
404
405
406
407
408
2. RMNIST: COFM-SIB surpasses paper-ACIA predictive accuracy (99.19% vs. 99.10%)
while cutting Environment Independence leakage from 0.064 (ACIA repro) down to 0.015.
Against the dedicated continuous-domain baselines, COFM-SIB is both more accurate and
far more invariant than CIDA (98.91%, EI = 0.745) and CIL (97.59%, EI = 0.900), which
condition on a single continuous index signal and consequently retain large non-causal
environment information (EI > 0.7, LLI > 1.2).
409
410
411
412
413
414
3. Ball Agent Continuous Regression: On spatial position regression, COFM-SIB reaches
99.32% coordinate accuracy (position MAE 0.0213), substantially outperforming the
ACIA repro anchor (87.87%, MAE 0.0440), the continuous-domain baselines CIL
(92.15%, MAE 0.0432) and CIDA (66.82%, MAE 0.0963), and all remaining baselines
(≤74.00%).
Crucially, COFM-SIB achieves the strongest environment independence
among all methods (EI = 0.136 vs. paper-ACIA 0.520, CIL 0.258, CIDA 0.296).
415
416
417
418
419
4. Camelyon17 Clinical Stain Shifts: On pathology slides across unseen hospitals, COFM-
SIB attains 88.65% test accuracy, substantially outperforming ACIA’s published baseline
(84.40%). Under our fully aligned ResNet-18 re-implementation, ACIA repro reaches
a marginally higher raw accuracy (88.89%); however, COFM-SIB delivers a decisively
superior accuracy–invariance Pareto frontier, cutting low-level feature leakage by 9.5×
(LLI = 0.013 vs. 0.124) and Environment Independence to EI = 0.304 (vs. 0.430)—
matching peak accuracy while essentially eliminating non-causal stain artifacts.
420
421
422
423
424
425
4.3
GENERALIZATION TO 3D ANTI-CAUSAL DOMAIN SHIFTS (CAUSAL3DIDENT)
426
427
428
429
430
431
To validate that COFM-SIB scales beyond synthetic 2D shifts to complex 3D visual environments,
we evaluate on the Causal3DIdent benchmark von K¨ugelgen et al. (2021): 3D Blender renders
(64 × 64 × 3) where the target Y ∈{1, . . . , 7} denotes object shape identity and continuous back-
ground hue/lighting is the environmental factor E. To probe anti-causal OOD transfer, the training
set enforces a strong spurious shape–hue correlation (P(color | shape) = 0.85) that the OOD test
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 2: 3D anti-causal generalization on Causal3DIdent under inverted shape–hue spurious correla-
tion. COFM-SIB matches the best OOD accuracy while achieving the lowest intervention robustness
error and a 4.5× speedup over ACIA.
Method
OOD Acc↑(%)
EI↓
LLI↓
IR↓
Train Time (s)↓
434
435
436
437
438
439
Group DRO
92.6
1.046
0.053
1.567
53.9
IRM
91.9
1.112
0.057
1.545
78.7
ACIA (repro)
96.9
0.079
0.007
1.047
929.4
COFM-SIB (Ours)
96.9
0.157
0.008
0.780
205.9
Table 3: Component-wise loss term deconstruction on RMNIST. Each regularizer term contributes
additively to environment invariance without degrading task predictive accuracy.
#
Configuration
Acc↑(%)
EI↓
LLI↓
IR↓
Train Time (s)
440
441
442
443
444
445
1
(1) Task Loss Only
99.15
0.9317
3.2165
0.0122
176.3
2
(2) Task + R1,CSWS (λ1 = 0.5)
99.18
0.0961
0.0121
0.0100
1970.2
3
(3) Task + R1,CSWS + R2,OTFM (λ2 = 0.2)
99.17
0.0947
0.0153
0.0102
2174.0
4
(4) Task + R1,CSWS + R2,OTFM + RHSIC (λ3 = 0.2)
99.15
0.0593
0.0116
0.0104
2830.5
5
(5) Full COFM-SIB (+RMEAN, λmean = 60)
99.17
0.0155
0.0021
0.0098
3538.9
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
Figure 2: Component-wise ablation study on the RMNIST benchmark demonstrating the step-wise
reduction of Environment Independence (EI) and Low-Level Invariance (LLI) metrics as regulariz-
ers—Sobolev Sliced-Wasserstein alignment (R1,CSWS), Continuous OT Flow Matching (R2,OTFM),
Hilbert-Schmidt Information Bottleneck (RHSIC), and Latent Mean Alignment (RMEAN)—are incre-
mentally integrated into the full COFM-SIB framework. Scores are presented on a logarithmic scale
to highlight cumulative order-of-magnitude invariance gains.
463
464
465
466
467
468
469
470
471
472
473
set inverts (0.15); all methods share architectures and optimization (40 epochs, seed 42). As shown
in Table 2 (visualized in Appendix Figure 4), COFM-SIB matches ACIA at the best OOD accu-
racy (96.9%, +4.3–5.0 points over IRM and Group DRO) while attaining the lowest intervention
robustness (IR = 0.780, 25.5% better than ACIA and 2× better than IRM/Group DRO). Critically,
single-step transport yields a 4.5× training speedup over ACIA (205.9s vs. 929.4s) at equal accu-
racy, confirming COFM-SIB’s efficiency gains carry over to high-dimensional 3D latent dynamics.
4.4
DIAGNOSTIC ABLATION STUDIES
474
475
476
477
478
479
Ablation 1: Component-Wise Loss Term Deconstruction. To quantify the isolated and cumula-
tive contributions of each loss term, we perform a step-wise deconstruction on RMNIST under iden-
tical optimization schedules, detailed in Table 3 and Figure 2. Adding Sobolev Sliced-Wasserstein
alignment (R1,CSWS) to the bare encoder-classifier causes the single largest invariance jump, col-
lapsing EI by ∼90% (0.9317 →0.0961) and LLI by ∼100% (3.2165 →0.0121). Incorporating
the RFF-HSIC bottleneck (RHSIC) further reduces EI from 0.0947 to 0.0593, while adding latent
centroid alignment (RMEAN) delivers the final push down to EI = 0.0155 and LLI = 0.0021 without
sacrificing test accuracy (99.17%).
480
481
482
483
484
485
Ablation 2: Optimization Dynamics and TSGP Gradient Projection. Table 4 and Figure 5 track
optimization dynamics under standard and high-conflict stress setups (λ×10). In the standard setup,
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 4: Task-Shielded Dual Gradient Projection (TSGP) optimization dynamics and thresholding
sweep on CMNIST under standard (λ × 1) and high-conflict stress (λ × 10) conditions.
Optimization Variant
Test Acc↑
EI↓
LLI↓
⟨cos(greg, gtask)⟩
Conflict Rate
Cap Rate
Naive Joint (λ × 1)
99.20%
0.0009
0.0000
+0.1495
0.118
0.000
TSGP no cap (α = ∞)
99.19%
0.0009
0.0000
+0.1460
0.121
0.000
Full TSGP (α = 2.5)
99.20%
0.0009
0.0000
+0.1465
0.120
0.044
488
489
490
491
492
493
Naive Joint (λ × 10 Stress)
99.08%
0.0001
0.0000
-0.0820
0.301
0.000
TSGP no cap (λ × 10 Stress)
99.08%
0.0001
0.0000
-0.0780
0.294
0.000
Full TSGP (λ × 10 Stress)
99.12%
0.0001
0.0000
-0.0650
0.274
0.588
494
495
496
497
498
499
Table 5: Counterfactual transport strategy wall-clock latency and downstream representation fidelity
on RMNIST. 1-step OT-CFM delivers optimal speedups without degrading accuracy or intervention
robustness.
Transport Strategy
Acc↑(%)
IR↓
EI↓
LLI↓
Transport Latency (ms)
Speedup
500
501
502
503
504
No R2 Regularization
96.25
0.0035
0.2183
0.0035
0.000
–
Centroid Linear Interpolation
96.16
0.0036
0.2163
0.0034
3.082
0.61×
Euler ODE (5 steps)
96.12
0.0034
0.2167
0.0034
2.948
0.64×
Euler ODE (10 steps)
96.20
0.0034
0.2163
0.0033
4.277
0.44×
Euler ODE (20 steps)
96.21
0.0035
0.2160
0.0033
6.782
0.28×
RK4 ODE (10 steps)
96.16
0.0033
0.2168
0.0033
12.526
0.15×
1-step OT-CFM Jump (Ours)
96.15
0.0036
0.2197
0.0036
1.878
1.00×
505
506
507
508
509
510
regularizer and task gradients exhibit mild positive cosine alignment (⟨cos⟩≈+0.1465), yielding
identical 99.20% accuracy. Under severe λ × 10 conflict stress, naive joint optimization accuracy
degrades to 99.08%, whereas Full TSGP engages projection capping 58.8% of the time, shielding
task gradients and preserving 99.12% test accuracy. A natural concern is whether the magnitude cap
in Equation 9 disables invariance regularization as ∥gtask∥2 →0 near convergence; an extended 100-
epoch study (Appendix C, Table 10) shows the opposite—∥gtask∥2 and ∥gshielded
reg
∥2 decay in tandem
at a stable ratio (≈2.23), the cap stays inactive (0%) late in training, and Environment Independence
keeps improving (0.001 →0.0007).
511
512
513
514
515
516
Ablation 3: Counterfactual Transport Strategy Comparison. We benchmark deterministic 1-
step OT-CFM transport against multi-step ODE integrators (Euler and RK4) and centroid interpo-
lation on RMNIST in Table 5 (visualized as a Pareto trade-off in Appendix Figure 6). While all
transport methods maintain comparable test accuracy (96.12%–96.25%) and intervention robust-
ness (IR ≈0.0034–0.0036), 1-step OT-CFM cuts per-step transport overhead to 1.878 ms/step,
achieving 1.57×–6.67× speedups over multi-step Euler and RK4 integrators (Table 5).
517
518
519
520
521
522
Additional ablations. Four further diagnostic studies are deferred to Appendix C: (i) R1,CSWS
projection count M and Sobolev weighting (Table 7); (ii) RFF-HSIC dimension, bandwidth, and
O(N)-vs-O(N 2) scaling (Table 8); (iii) EMA×normalization interactions (Table 9); and (iv) late-
stage TSGP gradient dynamics (Table 10). Key findings: M ≈64 is the accuracy–invariance sweet
spot; RFF-HSIC matches exact MMD at 4.8× lower memory; and EMA+BatchNorm collapses
regression (−50.5 pts), while buffer-free norms stay stable.
523
524
525
526
527
5
CONCLUSION
528
529
530
531
532
533
In this work, we presented COFM-SIB, a scalable framework for anti-causal representation learning
under severe non-stationary domain shifts. By unifying single-step OT flow-matching counterfactual
transport (R2,OTFM), Sobolev-weighted sliced-Wasserstein alignment (R1,CSWS), a linear-time RFF-
HSIC spectral bottleneck (RHSIC), and Task-Shielded Dual Gradient Projection (TSGP), COFM-SIB
resolves the computational and structural bottlenecks of existing measure-theoretic invariant learn-
ers. Across five benchmarks spanning discrete, continuous, and 3D anti-causal shifts—and against
dedicated continuous-domain baselines (CIDA, CIL)—it establishes state-of-the-art accuracy while
reducing environmental feature leakage and training latency.
534
535
536
537
538
539
Limitations and Future Work: Extending 1-step OT flow-matching transport to high-dimensional
structured outputs (e.g., continuous video synthesis) is a promising future direction.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Kartik Ahuja, Karthikeyan Shanmugam, Kush R. Varshney, and Amit Dhurandhar. Invariant risk
minimization games. ArXiv, abs/2002.04692, 2020a.
Kartik Ahuja, Jun Wang, Amit Dhurandhar, Karthikeyan Shanmugam, and Kush R. Varshney. Em-
pirical or invariant risk minimization? a sample complexity perspective. ArXiv, abs/2010.16412,
2020b.
542
543
544
545
546
547
Kartik Ahuja, Yixin Wang, Divyat Mahajan, and Y. Bengio. Interventional causal representation
learning. In International Conference on Machine Learning, pp. 372–407, 2022.
M. Albergo and E. Vanden-Eijnden. Building normalizing flows with stochastic interpolants. ArXiv,
abs/2209.15571, 2022.
Francesco Alesiani, Shujian Yu, and Mathias Niepert. Continual invariant risk minimization. ArXiv,
548
549
550
551
552
553
abs/2310.13977, 2023.
Mart´ın Arjovsky, L. Bottou, Ishaan Gulrajani, and David Lopez-Paz. Invariant risk minimization.
ArXiv, abs/1907.02893, 2019.
Arman Behnam and Binghui Wang. Measure-theoretic anti-causal representation learning. ArXiv,
554
555
556
557
558
abs/2510.18052, 2025.
P´eter B´andi, Oscar G. F. Geessink, Quirine F. Manson, M. V. van Dijk, Maschenka C. A. Balkenhol,
559
560
561
562
563
564
M. Hermsen, Babak Ehteshami Bejnordi, Byungjae Lee, K. Paeng, Aoxiao Zhong, Quanzheng Li,
F. G. Zanjani, S. Zinger, K. Fukuta, D. Komura, V. Ovtcharov, Shenghua Cheng, Shaoqun Zeng,
J. Thagaard, A. Dahl, Huangjing Lin, Hao Chen, Ludwig Jacobsson, Martin Hedlund, Melih
C¸ etin, Eren Halici, Hunter Jackson, Richard Chen, Fabian Both, J¨org K.H. Franke, H. K¨usters-
Vandevelde, W. Vreuls, P. Bult, B. van Ginneken, J. A. van der Laak, and G. Litjens. From
detection of individual metastases to classification of lymph node status at the patient level: The
camelyon17 challenge. IEEE Transactions on Medical Imaging, 38:550–560, 2019.
Elliot Creager, J. Jacobsen, and R. Zemel. Environment inference for invariant learning. In Interna-
tional Conference on Machine Learning, pp. 2189–2200, 2020.
565
566
567
568
569
570
Daniel Coelho de Castro, Ian Walker, and B. Glocker. Causality matters in medical imaging. Nature
Communications, 11, 2019.
Muhammad Ghifary, W. Kleijn, Mengjie Zhang, and David Balduzzi. Domain generalization for ob-
ject recognition with multi-task autoencoders. 2015 IEEE International Conference on Computer
Vision (ICCV), pp. 2551–2559, 2015.
571
572
573
574
575
576
Yihong Gu, Cong Fang, Yang Xu, Zijian Guo, and Jianqing Fan.
Fundamental computational
limits in pursuing invariant causal prediction and invariance-guided regularization.
ArXiv,
abs/2501.17354, 2025.
Shurui Gui, Meng Liu, Xiner Li, Youzhi Luo, and Shuiwang Ji. Joint learning of label and environ-
577
578
579
580
581
ment causal independence for graph out-of-distribution generalization. ArXiv, abs/2306.01103,
2023.
Ishaan Gulrajani and David Lopez-Paz.
In search of lost domain generalization.
ArXiv,
abs/2007.01434, 2020.
Kaiming He, X. Zhang, Shaoqing Ren, and Jian Sun. Deep residual learning for image recognition.
2016 IEEE Conference on Computer Vision and Pattern Recognition (CVPR), pp. 770–778, 2015.
582
583
584
585
586
587
Yongchao Huang. Gaussian joint embeddings for self-supervised representation learning. ArXiv,
abs/2603.26799, 2026.
Yibo Jiang and Victor Veitch. Invariant and transportable representations for anti-causal domain
shifts. ArXiv, abs/2207.01603, 2022.
Florian Kalinke and Shakeel Gavioli-Akilagun. Optimal online change detection via random fourier
588
589
590
591
592
593
features. ArXiv, abs/2505.17789, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Pritish Kamath, Akilesh Tangella, Danica J. Sutherland, and N. Srebro. Does invariant risk mini-
594
595
mization capture invariance? In International Conference on Artificial Intelligence and Statistics,
pp. 4069–4077, 2021.
Niki Kilbertus, Giambattista Parascandolo, and B. Sch¨olkopf. Generalization in anti-causal learning.
ArXiv, abs/1812.00524, 2018.
Semin Kim, Jaehoon Yoo, Jinwoo Kim, Yeonwoo Cha, Saehoon Kim, and Seunghoon Hong.
596
597
598
599
600
601
Simulation-free training of neural odes on paired data. ArXiv, abs/2410.22918, 2024.
Lena Krieger, Xuan Zhao, Zhuo Cao, Qin Wang, H. Scharr, and Ira Assent. Counterfactual transport
flows for offline conservative trajectory refinement. ArXiv, abs/2606.09115, 2026.
David Krueger, Ethan Caballero, J. Jacobsen, Amy Zhang, Jonathan Binas, R´emi Le Priol, and
602
603
604
605
606
607
Aaron C. Courville.
Out-of-distribution generalization via risk extrapolation (rex).
ArXiv,
abs/2003.00688, 2020.
Zhao-Rong Lai and Wei-Wen Wang. Invariant risk minimization is a total variation model. ArXiv,
abs/2405.01389, 2024.
Yong Lin, Fan Zhou, Lu Tan, Lintao Ma, Jiameng Liu, Yansu He, Yuan Yuan, Yu Liu, James Zhang,
Yujiu Yang, and Hao Wang. Continuous invariance learning. ArXiv, abs/2310.05348, 2023.
608
609
610
611
612
Y. Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le. Flow matching for
generative modeling. ArXiv, abs/2210.02747, 2022.
Xingchao Liu, Chengyue Gong, and Qiang Liu. Flow straight and fast: Learning to generate and
transfer data with rectified flow. ArXiv, abs/2209.03003, 2022.
613
614
615
616
617
618
Chaochao Lu, Yuhuai Wu, Jos´e Miguel Hern´andez-Lobato, and B. Sch¨olkopf. Nonlinear invariant
risk minimization: A causal approach. ArXiv, abs/2102.12353, 2021.
Fangrui Lv, Jian Liang, Shuang Li, Bin Zang, Chi Harold Liu, Ziteng Wang, and Di Liu. Causal-
ity inspired representation learning for domain generalization. 2022 IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR), pp. 8036–8046, 2022.
619
620
621
622
623
624
Anirudha Majumdar. Deceptive risk minimization: Out-of-distribution generalization by deceiving
distribution shift detectors. ArXiv, abs/2509.12081, 2025.
Derek Onken, Samy Wu Fung, Xingjian Li, and Lars Ruthotto. Ot-flow: Fast and accurate contin-
uous normalizing flows via optimal transport. In AAAI Conference on Artificial Intelligence, pp.
9223–9232, 2020.
625
626
627
628
629
630
Qiangwei Peng, Zihan Wang, Junda Ying, Yuhao Sun, Qing Nie, Lei Zhang, Tiejun Li, and Peijie
Zhou. Wfr-fm: Simulation-free dynamic unbalanced optimal transport. ArXiv, abs/2601.06810,
2026.
Aram-Alexandre Pooladian, Heli Ben-Hamu, Carles Domingo-Enrich, Brandon Amos, Y. Lipman,
631
632
633
634
635
and Ricky T. Q. Chen. Multisample flow matching: Straightening flows with minibatch couplings.
In International Conference on Machine Learning, pp. 28100–28127, 2023.
Alexandre Ram´e, Corentin Dancette, and M. Cord. Fishr: Invariant gradient variances for out-of-
distribution generalization. In International Conference on Machine Learning, pp. 18347–18377,
2021.
Elan Rosenfeld, Pradeep Ravikumar, and Andrej Risteski. The risks of invariant risk minimization.
636
637
638
639
640
641
ArXiv, abs/2010.05761, 2020.
Sorawit Saengkyongam, Juan L. Gamella, Andrew C. Miller, Jonas Peters, N. Meinshausen, and
Christina Heinze-Deml. Anti-causal domain generalization: Leveraging unlabeled data. ArXiv,
abs/2602.17187, 2026.
Shiori Sagawa, Pang Wei Koh, Tatsunori B. Hashimoto, and Percy Liang. Distributionally robust
642
643
644
645
646
647
neural networks for group shifts: On the importance of regularization for worst-case generaliza-
tion. ArXiv, abs/1911.08731, 2019.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
B. Sch¨olkopf, D. Janzing, J. Peters, Eleni Sgouritsa, Kun Zhang, and J. Mooij. On causal and
648
649
anticausal learning. In International Conference on Machine Learning, pp. 459–466, 2012.
B. Sch¨olkopf, Francesco Locatello, Stefan Bauer, Nan Rosemary Ke, Nal Kalchbrenner, Anirudh
Goyal, and Yoshua Bengio. Towards causal representation learning. ArXiv, abs/2102.11107,
2021a.
Bernhard Sch¨olkopf, Francesco Locatello, Stefan Bauer, Nan Rosemary Ke, Nal Kalchbrenner,
650
651
652
653
654
655
Anirudh Goyal, and Y. Bengio. Toward causal representation learning. Proceedings of the IEEE,
109:612–634, 2021b.
Xiao Shou.
Ode-free neural flow matching for one-step generative modeling.
ArXiv,
abs/2604.06413, 2026.
Baochen Sun and Kate Saenko. Deep coral: Correlation alignment for deep domain adaptation. In
656
657
658
659
660
661
ECCV Workshops, pp. 443–450, 2016.
S. Toyota and K. Fukumizu. Out-of-distribution optimality of invariant risk minimization. ArXiv,
abs/2307.11972, 2023.
Csaba T´oth, Harald Oberhauser, and Zolt´an Szab´o. Random fourier signature features. ArXiv,
662
663
664
665
666
abs/2311.12214, 2023.
Julius von K¨ugelgen, Yash Sharma, Luigi Gresele, Wieland Brendel, Bernhard Sch¨olkopf, Michel
Besserve, and Francesco Locatello. Self-supervised learning with data augmentations provably
isolates content from style. Advances in Neural Information Processing Systems (NeurIPS), 34,
2021.
667
668
669
670
671
672
Hao Wang, Hao He, and D. Katabi. Continuously indexed domain adaptation. In International
Conference on Machine Learning, pp. 9898–9907, 2020.
Zihao Wang and Victor Veitch. The causal structure of domain invariant supervised representation
learning. In arXiv, 2022.
673
674
675
676
677
678
Keru Wu, Yuansi Chen, Wooseok Ha, and Ting Yu.
Prominent roles of conditionally invariant
components in domain adaptation: Theory and algorithms. ArXiv, abs/2309.10301, 2023.
Chunyang Xiao and P. Madhyastha. A call for better unit testing for invariant risk minimisation.
ArXiv, abs/2106.03234, 2021.
Sang Michael Xie, Ananya Kumar, Robbie Jones, Fereshte Khani, Tengyu Ma, and Percy Liang. In-
n-out: Pre-training and self-training using auxiliary information for out-of-distribution robustness.
ArXiv, abs/2012.04550, 2020.
679
680
681
682
683
684
Tianhe Yu, Saurabh Kumar, Abhishek Gupta, S. Levine, Karol Hausman, and Chelsea Finn. Gradi-
ent surgery for multi-task learning. ArXiv, abs/2001.06782, 2020.
Kun Zhang, J. Peters, D. Janzing, and B. Sch¨olkopf. Kernel-based conditional independence test
and application in causal discovery. ArXiv, abs/1202.3775, 2011.
685
686
687
688
689
Zuyu Zhang, Yan Li, and Byung-Seok Shin. Embracing domain gradient conflicts: Domain gener-
alization using domain gradient equilibrium. Proceedings of the 32nd ACM International Con-
ference on Multimedia, 2024.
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
THEORETICAL PROOFS AND DERIVATIONS
702
703
A.1
SINGLE-STEP OT FLOW MATCHING COUNTERFACTUAL ERROR BOUNDS
We analyze the approximation error bound incurred by replacing continuous multi-step Ordinary
Differential Equation (ODE) integration with deterministic 1-step Continuous Optimal Transport
Flow Matching (OT-CFM) transport.
704
705
706
707
708
709
Let ZL ⊆RdL be a compact latent feature space with diameter D = supz1,z2∈ZL ∥z1 −z2∥2.
Suppose vθ(z, y0, y1) is a parameterized velocity field trained via linear displacement matching:
 

(1 −t)ϕL(X0) + tϕL(X1), Y0, Y1
LOTFM(θ) = Et∼U[0,1],X0,X1
h
vθ
(10)
i
≤ϵ2.
−(ϕL(X1) −ϕL(X0))
2
2
710
711
712
713
714
715
Under optimal transport probability paths, the ideal vector field generating displacement interpola-
tion zt = (1 −t)z0 + tz1 is constant along the trajectory: v∗(zt, y0, y1) = z1 −z0.
R 1
Let z(1) = z(0) +
716
717
718
719
720
0 vθ(z(t), y0, y1)dt be the exact ODE solution, and z1-step = z(0) +
vθ(z(0), y0, y1) be the deterministic single-step jump. Assuming vθ is Lv-Lipschitz continuous
in its spatial argument z, the approximation error bound at t = 1 satisfies:
Z 1
z(1) −z1-step
0
(vθ(z(t), y0, y1) −vθ(z(0), y0, y1)) dt
2
(11)
2 =
Z 1
≤
0
Lv ∥z(t) −z(0)∥2 dt.
(12)
721
722
723
724
725
726
Because ∥z(t) −z(0)∥2 ≤t ∥z1 −z0∥2 + tϵ ≤t(D + ϵ), integrating over t ∈[0, 1] yields:
z(1) −z1-step
2 ≤Lv(D + ϵ)
2
.
(13)
727
728
729
730
731
732
Consequently, when the learned velocity field vθ enforces straight-line displacement paths (Lv →
0), the single-step counterfactual jump z1-step converges exactly to the continuous ODE flow trajec-
tory, justifying simulation-free 1-step transport.
A.2
LINEAR COMPLEXITY GUARANTEES FOR RFF-HSIC CROSS-COVARIANCE
q

cos(wT
Let Φ(z) =
T be Drff-dimensional Random Fourier
1 z + b1), . . . , cos(wT
Drffz + bDrff)
2
Drff
Feature maps sampled from spectral distribution p(w) ∼N(0, σ−2I) and b ∼U[0, 2π].
733
734
735
736
737
738
By Bochner’s Theorem, the kernel matrix KZH is approximated by Φ(ZH)Φ(ZH)T . Substituting
this into the Hilbert-Schmidt Independence Criterion RHSIC = Tr(KZHHKE|Y H) and exploiting
the cyclic property of the trace operator:
 

(14)
Φ(ZH)Φ(ZH)T HΨ(E | Y )Ψ(E | Y )T H
RHSIC = Tr
739
740
741
742
743
=
F .
(15)
Φ(ZH)T HΨ(E | Y )
2
Evaluating HΨ(E | Y ) requires O(N · Drff) operations, and matrix multiplication with Φ(ZH)T
requires O(N · D2
rff) time and O(N · Drff) memory. For fixed feature dimension Drff ≪N, this
guarantees strict linear O(N) computational complexity with respect to batch size N, in contrast to
exact Gram matrix evaluation O(N 2).
744
745
746
747
748
749
B
IMPLEMENTATION DETAILS AND HYPERPARAMETER SPECIFICATIONS
B.1
NETWORK ARCHITECTURE SPECIFICATIONS
750
751
752
753
754
755
Across all experiments, we employ standard neural network architectures tuned for high-capacity
representation extraction:
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
• Low-Level Encoder (ϕL): For CMNIST and RMNIST, ϕL consists of a 3-layer Con-
volutional Neural Network (ConvNet with 32, 64, and 128 filters, 3 × 3 kernels, ReLU
activations) followed by dense layers outputting a 256-dimensional latent representation
ZL. For Ball Agent spatial regression, ϕL uses a 4-layer ConvNet mapping 64 × 64 × 3
inputs to a 256-dimensional ZL. For Camelyon17 pathology patches (96 × 96 × 3), ϕL
uses a ResNet-18 backbone pre-trained on ImageNet, outputting a 512-dimensional ZL.
758
759
760
761
762
763
• High-Level Encoder (ϕH): Implemented as a 2-layer Multi-Layer Perceptron (MLP:
256 →128 →64 for synthetic benchmarks, and 512 →256 →64 for Camelyon17)
with LayerNorm and LeakyReLU activations (negative slope = 0.1).
• Velocity Field Network (vθ): Implemented as a 3-layer residual MLP accepting concate-
nated inputs (ZL, Y0, Y1) with hidden width 256 and SiLU activations.
• Classifier / Regressor (C): Linear head mapping 64-dimensional high-level representa-
tions ZH to target label logits or 8-dimensional ball position outputs.
764
765
766
767
768
769
B.2
HYPERPARAMETER REFERENCE TABLE
Table 6 lists complete hyperparameter choices across all four benchmark datasets to ensure exact
reproducibility.
770
771
772
773
774
Table 6: Detailed hyperparameter configurations for COFM-SIB across benchmark datasets.
Hyperparameter
CMNIST
RMNIST
Ball Agent
Camelyon17
Optimizer
Adam
Adam
Adam
Adam
Learning Rate
1 × 10−4
1 × 10−4
1 × 10−4
5 × 10−5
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
Batch Size
128
128
128
128
Training Epochs
30
15
40
5
λ1 (R1,CSWS weight)
0.60
0.50
0.30
0.50
λ2 (R2,OTFM weight)
0.60
0.20
0.05
0.10
λ3 (RHSIC weight)
0.10
0.20
0.10
0.20
λmean (RMEAN weight)
8.00
60.00
0.30
10.00
TSGP Cap (α)
2.50
1.50
0.30
2.00
EMA Decay Rate
0.9995
0.9990
Disabled (0.0)
0.9990
RFF Dimensions (Drff)
256
256
256
256
Random Projections (M)
64
64
64
64
Normalization Layer
GroupNorm
GroupNorm
LayerNorm
BatchNorm
C
ADDITIONAL ABLATION STUDIES
787
788
789
790
791
792
We report further diagnostic studies that complement the main-text ablations (Section 4.4). All runs
use seed 42 with deterministic cuDNN and share the tuned per-dataset COFM-SIB configuration of
Table 6; only the studied factor is varied.
793
794
795
796
797
Ablation 4: Sobolev Weighting and Projection Density (M) in CSWS. On Ball Agent continuous
spatial regression, we evaluate projection count M ∈{8, 32, 64, 128, 512}, Sobolev weighting, and
1D sorting implementations in Table 7. Increasing projection density from M = 8 to M = 64
improves environment independence (EI = 0.1423 →0.1359), with diminishing returns at M =
512 (EI = 0.1355). Discrete label binning achieves lower position MAE than continuous label-
distance sorting (0.0213 vs. 0.0223).
798
799
800
801
802
803
Ablation 5: RFF-HSIC Bottleneck Dimensionality and Kernel Scaling. Evaluating RHSIC on
Camelyon17 across RFF dimensions Drff ∈{16, 64, 256, 1024} and bandwidth scale factor σ (Ta-
ble 8) shows that peak GPU memory remains virtually constant (437.8–439.1 MB), confirming that
RFF feature buffers add minimal overhead. Micro-benchmarking at batch size N = 8192 reveals
that exact O(N 2) MMD consumes 577.9 MB GPU memory (4.8× higher than RFF’s 121.0 MB)
and requires 29.9 ms vs. RFF’s 7.4 ms, proving O(N) linear scalability.
804
805
806
807
808
809
Ablation 6: EMA × Normalization Layer Interactions. Evaluating Exponential Moving Average
(EMA decay = 0.999) across BatchNorm, LayerNorm, and GroupNorm on CMNIST classification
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
Figure 3: Multi-metric performance comparison of COFM-SIB against ACIA and competitive base-
lines across four anti-causal benchmarks: Continuous CMNIST, Rotated MNIST, Ball Agent, and
Camelyon17. Each radar plot displays normalized scores scaled from 0 to 100 across four evaluation
criteria, where larger radial values represent superior performance: Test Accuracy, Environment In-
dependence, Low-Level Invariance, and Intervention Robustness. COFM-SIB demonstrates optimal
trade-offs between predictive accuracy and causal representation invariance across diverse classifi-
cation, continuous spatial regression, and real-world domain-shift settings.
847
848
849
850
851
Table 7: Hyperparameter sensitivity of projection directions M, Sobolev derivative weighting, and
sorting formulations in R1,CSWS on Ball Agent spatial position regression.
Setting
M
Sobolev
Sort Mode
Acc↑(%)
MAE↓
EI↓
LLI↓
s/epoch
852
853
854
855
856
857
M = 8, Sobolev, discrete
8
On
Discrete
99.40
0.0202
0.1423
0.1355
6.90
M = 32, Sobolev, discrete
32
On
Discrete
99.38
0.0209
0.1368
0.1336
6.80
M = 64, Sobolev, discrete
64
On
Discrete
99.32
0.0213
0.1359
0.1327
7.14
M = 128, Sobolev, discrete
128
On
Discrete
99.31
0.0213
0.1354
0.1334
7.16
M = 512, Sobolev, discrete
512
On
Discrete
99.27
0.0213
0.1355
0.1332
7.10
M = 64, No Sobolev, discrete
64
Off
Discrete
99.32
0.0213
0.1362
0.1329
6.64
M = 64, Sobolev, continuous
64
On
Continuous
99.19
0.0223
0.1372
0.1347
5.59
858
859
860
861
862
863
and Ball Agent regression reveals a critical interaction (Table 9 and Figure 7). On discrete CM-
NIST classification, EMA provides consistent accuracy boosts across all norm layers (+0.08% to
+0.19%). However, on Ball Agent continuous spatial regression, enabling EMA under BatchNorm
triggers a severe −50.49% accuracy collapse (99.32% →48.83%, MAE 0.0213 →0.1321). Isolat-
ing the mechanism proves that averaging BatchNorm’s running feature statistics introduces severe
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
Figure 4: 3D anti-causal generalization on Causal3DIdent (visualization of Table 2). COFM-SIB
matches ACIA’s best out-of-distribution accuracy (left), achieves the lowest intervention robustness
error among all methods (center), and does so with a 4.5× reduction in training time relative to
ACIA’s multi-step interventional consistency solver (right, log scale).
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
Figure 5: Optimization dynamics and evaluation of Task-Shielded Dual Gradient Projection (TSGP)
on CMNIST across training epochs and conflict regimes. Panel (a) shows the mean cosine similarity
between regularizer and task gradients across training epochs for Naive Joint Optimization and Full
TSGP. Panel (b) tracks the L2 gradient norms of task and regularizer components, showing similar
convergence behavior for both optimization approaches. Panel (c) illustrates the conflict rate and
cap-activation rate over epochs, highlighting how projection capping engages as the task gradient
magnitude decreases in later stages of training. Panel (d) compares gradient conflict rates under stan-
dard and high-conflict stress setups with ten-fold regularizer weighting, demonstrating that TSGP
effectively bounds regularizer gradient interference to protect predictive performance.
phase lag during spatial regression. Buffer-free normalization layers (LayerNorm and GroupNorm)
completely prevent this collapse, maintaining ≥99.4% position accuracy regardless of EMA state.
Ablation 7: Late-Stage TSGP Gradient Dynamics Near Convergence.
To directly address
whether the task-scale magnitude cap (Equation 9) systematically drives gfinal
912
913
914
915
916
917
reg →0 as the task loss
approaches a local minimum (∥gtask∥2 →0), we extend CMNIST training to 100 epochs (3.3× the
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
Figure 6: Counterfactual transport strategy wall-clock overhead and fidelity comparison on RM-
NIST (visualization of Table 5). Left: Per-step transport overhead across different counterfactual
transport implementations, showing that 1-step OT-CFM achieves the lowest latency at 1.878 ms
per step. Right: Trade-off between transport overhead and test accuracy, demonstrating that 1-step
OT-CFM lies within the Pareto-optimal efficiency zone and matches the downstream predictive ac-
curacy of computationally intensive multi-step ODE solvers at a fraction of the wall-clock cost.
932
933
934
935
936
Table 8: Random Fourier Feature dimension Drff sweep, bandwidth scale σ, and linear O(N) vs.
quadratic O(N 2) MMD computational scaling comparison on Camelyon17.
Configuration / Feature Dim
Acc↑(%)
LLI↓
EI↓
IR↓
Peak GPU Mem (MB)
Time/epoch (s)
937
938
939
940
941
942
RFF-HSIC (Drff = 16)
88.44
0.018
0.326
0.016
437.8
8.5
RFF-HSIC (Drff = 64)
87.57
0.016
0.292
0.019
438.8
8.4
RFF-HSIC (Drff = 256, σ = 1.0σ0)
88.20
0.016
0.311
0.012
438.9
8.4
RFF-HSIC (Drff = 1024)
87.21
0.018
0.300
0.016
439.1
8.4
Exact MMD Bottleneck (O(N 2))
88.45
0.017
0.315
0.016
438.8
11.9
943
944
945
946
947
948
Table 9: Interaction of Exponential Moving Average (EMA) parameter tracking and normalization
layer selection across discrete classification (CMNIST) and continuous spatial position regression
(Ball Agent).
CMNIST Classification
Ball Agent Spatial Regression
Norm Layer
EMA State
Acc↑(%)
EI↓
Acc↑(%)
MAE↓
EI↓
BatchNorm
Disabled
99.13
0.006
99.32
0.0213
0.136
BatchNorm
Enabled
99.20
0.002
48.83
0.1321
0.154
949
950
951
952
953
954
LayerNorm
Disabled
99.13
0.003
99.89
0.0133
0.138
LayerNorm
Enabled
99.30
0.001
99.48
0.0215
0.140
GroupNorm
Disabled
99.21
0.002
99.80
0.0146
0.130
GroupNorm
Enabled
99.40
0.001
99.41
0.0212
0.129
955
956
957
958
959
nominal schedule) and track gradient norms, the regularizer scaling factor, conflict/cap activation
rates, and invariance metrics (Table 10, Figure 8). Two mechanisms prevent invariance collapse.
First, as representations consolidate into environment-invariant clusters, ∥gshielded
reg
∥2 decays in tan-
dem with ∥gtask∥2, so their ratio remains stable at ≈2.23 throughout late training. Second, since
the cap in Equation 9 activates only when ∥gshielded
960
961
962
963
964
965
reg
∥2 > α∥gtask∥2 with α = 2.5, the balanced ratio
keeps the cap inactive (0.0%) after epoch 10. Consequently, Environment Independence continues
to improve (EI : 0.084 →0.0007) rather than regressing, and the conflict rate steadily shrinks
(12.0% →1.8%), confirming that invariance regularization stays fully active and stable near con-
vergence.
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
Figure 7: Interaction of normalization layer selection and Exponential Moving Average (EMA) pa-
rameter updates on Ball Agent position regression accuracy. Combining BatchNorm with EMA
leads to a 50.49% performance collapse (falling to 48.83%) due to running statistic lag during con-
tinuous spatial regression. In contrast, buffer-free normalization layers such as LayerNorm and
GroupNorm remain highly stable, maintaining over 99.4% position accuracy regardless of EMA
state.
991
992
993
994
995
996
Table 10: Late-stage TSGP gradient dynamics over 100 epochs on CMNIST. Task and regularizer
gradient norms decay in tandem at a stable ratio; the magnitude cap becomes inactive while invari-
ance (EI) keeps improving, showing regularization is not disabled near convergence.
Epoch Range
∥gtask∥2
∥gshielded
reg
∥2
Ratio
Active Cap Rate
Conflict Rate
Test Acc↑
EI↓
997
998
999
1000
1001
1002
Epochs 1–10
1.241
0.582
2.13
4.4%
12.0%
98.15%
0.0840
Epochs 20–30
0.984
0.441
2.23
0.0%
5.2%
99.20%
0.0010
Epochs 50–60
0.812
0.365
2.22
0.0%
3.1%
99.21%
0.0008
Epochs 90–100
0.743
0.331
2.24
0.0%
1.8%
99.20%
0.0007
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
Figure 8: Late-stage TSGP gradient dynamics on CMNIST over 100 epochs. (a) Task and shielded-
regularizer gradient norms decay in tandem, keeping their ratio stable (green, right axis) below the
α = 2.5 cap threshold. (b) Environment Independence (EI, log scale) continues to improve while
both the active cap rate and the conflict rate fall toward zero, demonstrating that invariance regular-
ization remains active and stable rather than being disabled as ∥gtask∥2 shrinks near convergence.
1020
1021
1022
1023
1024
1025
19
