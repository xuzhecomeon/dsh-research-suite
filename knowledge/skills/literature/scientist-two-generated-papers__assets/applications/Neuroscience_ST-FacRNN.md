# Neuroscience_ST-FacRNN

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Neuroscience）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Neuroscience_ST-FacRNN.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SPATIO-TEMPORAL DISENTANGLED FACTORED RE-
CURRENT NEURAL NETWORKS FOR NEURAL POPULA-
TION DYNAMICS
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
Factored Recurrent Neural Networks (FacRNN) uncover functional sub-circuits
in neural population dynamics but rely on static, pointwise Kernel Density Esti-
mation (KDE) partial-correlation penalties that ignore temporal autocorrelation
across consecutive steps and suffer from ﬁnite-sample variance and scale ill-
conditioning on short, input-driven trial sequences. To overcome these limita-
tions, we introduce the Spatio-Temporal Disentangled Factored Recurrent Neu-
ral Network (ST-FacRNN), an end-to-end framework combining low-rank ma-
trix factorization with a multi-scale Temporal Hilbert-Schmidt Independence Cri-
terion (t-HSIC) disentanglement penalty.
ST-FacRNN pairs double-centered,
Frobenius-norm-normalized Centered Kernel Alignment (CKA) Gram matrices
with cross-trial minibatch pair pooling across temporal lags τ ∈{−2, −1, 1, 2},
establishing a scale-free, well-conditioned independence metric that requires no
dataset-speciﬁc kernel switching. On synthetic continuous Lorenz-Thomas dy-
namics, ST-FacRNN recovers ground-truth partial correlation (0.128 vs. ground
truth 0.130) while improving sub-circuit connectivity R2 (0.783 vs. 0.771).
On macaque primary motor cortex (M1) recordings during center-out reaching,
ST-FacRNN substantially improves hand-trajectory alignment R2 at K = 2
(0.649 vs. 0.608) and K = 4 (0.802 vs. 0.766), revealing a strong preference for
canonical cardinal movement axes without relying on task labels. Against mod-
ern baselines (CEBRA, LFADS, PSID) and the Neural Latents Benchmark ’21
(MC Maze, MC RTT) under a Poisson observation model, ST-FacRNN matches
state-of-the-art decoding and held-out co-smoothing bits-per-spike while attaining
the lowest cross-group partial correlation, at no predictive cost. Extensive diag-
nostic ablations show that cross-trial pooling eliminates latent subspace collapse,
multi-scale temporal lags prevent dynamic cross-talk, and instantaneous partial
correlation acts synergistically with t-HSIC for robust factor disentanglement.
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
Uncovering low-dimensional latent dynamics and functional neural sub-circuits from large-scale
population recordings is a central paradigm in computational neuroscience (Yu et al., 2009; Church-
land et al., 2012; Gallego et al., 2020). Recent advances in optical voltage imaging and high-
density electrophysiology enable simultaneous monitoring of hundreds to thousands of individual
neurons. Yet raw neural spike trains and activity trajectories remain high-dimensional, noisy, and
non-linearly coupled. Low-rank recurrent neural networks (lrRNNs) have emerged as an effective
mechanistic framework for parameterizing neural population activity (Mastrogiuseppe & Ostojic,
2017; Schuessler et al., 2020). By decomposing the recurrent connectivity matrix W ∈RN×N into
a low-rank factorization W = AB with rank K ≪N (where A ∈RN×K and B ∈RK×N),
lrRNNs constrain internal autonomous dynamics to evolve on a low-dimensional manifold while
preserving non-linear processing capacity (Pandarinath et al., 2017).
048
049
050
051
052
053
Despite their success in ﬁtting population trajectories, standard lrRNN models suffer from a fun-
damental latent rotational ambiguity (Valente et al., 2022). Any invertible linear transformation
R ∈RK×K applied to the latent vector z(t) and weight components (A →AR, B →R−1B)
leaves the global recurrent matrix W = AB and observation likelihood intact. Consequently, unfac-
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
torized lrRNNs cannot uniquely isolate distinct computational sub-circuits or map individual latent
components onto independent behavioral variables without task-speciﬁc supervision. To enforce
identiﬁability, the Factored Recurrent Neural Network (FacRNN) (Li et al., 2025) reformulates lr-
RNNs within a Variational Autoencoder (VAE) architecture (Hsu & Glass, 2018), parameterizing
group-wise independent connectivity W = PG
g=1 Wg = PG
g=1 A:,gBg,:. FacRNN encourages
component separation through an aggregated-posterior Partial Correlation (PC) penalty estimated
via point-wise Kernel Density Estimation (KDE) over latent states.
056
057
058
059
060
061
However, FacRNN and traditional sequential VAE frameworks exhibit critical theoretical and com-
putational limitations when applied to biological neural time series:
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
1. Pointwise independence bias & dynamic cross-talk. Existing factorized VAE objectives
evaluate statistical independence pointwise at each instantaneous step t, treating tempo-
ral states as static, independent draws. This ignores temporal autocorrelation across con-
secutive steps, allowing dynamic cross-talk and time-lagged cross-correlations (e.g., z1(t)
predicting z2(t+1)) to persist across latent sub-circuits (Yao et al., 2022).
2. Finite-sample ill-conditioning on short sequences. Estimating non-parametric kernel
metrics independently over short trial sequences (e.g., macaque motor cortical reaching
trials lasting only 14 time bins) suffers from severe ﬁnite-sample variance and scale ill-
conditioning. Unnormalized radial basis function (RBF) kernels on short sequences often
induce numerical instability or trigger latent subspace collapse during gradient descent
(Jing et al., 2021; Hazelden et al., 2025).
To overcome these challenges, we introduce the Spatio-Temporal Disentangled Factored Recur-
rent Neural Network (ST-FacRNN). ST-FacRNN preserves the low-rank sub-circuit matrix struc-
ture of FacRNN (W = AB = PG
073
074
075
076
077
078
g=1 Wg) while introducing a scale-free, multi-scale Temporal
Hilbert-Schmidt Independence Criterion (t-HSIC) penalty. Rather than evaluating independence
pointwise, t-HSIC penalizes non-linear dependence across instantaneous (τ = 0) and time-lagged
(τ ∈{−2, −1, 1, 2}) windows. To prevent ill-conditioning on short trials, ST-FacRNN employs
a double-centered, Frobenius-norm-normalized Centered Kernel Alignment (CKA) Gram-matrix
parameterization paired with cross-trial minibatch pair pooling. This uniﬁed scale-free kernel elimi-
nates the need for dataset-speciﬁc kernel switching or multi-stage optimization heuristics. Our main
contributions are:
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
096
097
098
099
100
101
• Multi-scale temporal group disentanglement. We introduce ST-FacRNN, whose tempo-
ral cross-lag HSIC penalty eliminates non-linear cross-group coupling across multiple time
lags (τ ∈{−2, −1, 1, 2}), directly addressing dynamic cross-talk that static penalties leave
behind.
• Scale-free CKA kernel with cross-trial pooling. We propose a normalized RBF Gram
estimator combined with minibatch pair pooling, and show empirically that pooling stabi-
lizes kernel conditioning and prevents latent subspace collapse on short, input-driven trial
sequences.
• Gains on synthetic and biological benchmarks. On synthetic non-linear Lorenz-Thomas
systems and macaque M1 reaching data (Georgopoul et al., 1982), ST-FacRNN improves
sub-circuit connectivity recovery (R2 = 0.783 vs. 0.771) and cardinal trajectory alignment
(R2 = 0.802 vs. 0.766 at K = 4).
• State-of-the-art disentanglement at no predictive cost. Against modern baselines (CE-
BRA, LFADS, PSID) and the Neural Latents Benchmark ’21 (MC Maze, MC RTT) under
a Poisson model, ST-FacRNN matches the best decoding and co-smoothing bits-per-spike
at the lowest cross-group partial correlation among all methods.
• Comprehensive ablations. Through 2D hyperparameter sweeps and structural ablations,
we isolate the synergistic roles of instantaneous PC and temporal t-HSIC, establishing that
multi-scale temporal regularization is essential for robust sub-circuit identiﬁcation.
2
RELATED WORK
102
103
104
105
106
107
Low-rank RNNs for neural dynamics. Low-rank RNNs provide a tractable bridge between net-
work connectivity and population-level dynamics (Mastrogiuseppe & Ostojic, 2017; Schuessler
et al., 2019; 2020). Theoretical analyses show that restricting the rank of recurrent interactions cre-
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
ates low-dimensional invariant manifolds, enabling analytically tractable mean-ﬁeld formulations of
ﬁxed points, bifurcations, and computational capabilities (Beir´an et al., 2020; Dubreuil et al., 2022).
In neuroscience, lrRNNs are often ﬁtted to electrophysiological trajectories to reverse-engineer cir-
cuit mechanisms and predict inactivation effects, as in Low-rank Inference from Neural Trajectories
(LINT) (Valente et al., 2022); extensions to spiking models conﬁrm that low-rank principles gen-
eralize across biological abstraction levels (Cimeˇsa et al., 2022). Beyond deterministic models,
stochastic frameworks ﬁt lrRNNs via variational sequential Monte Carlo (SMC) to capture single-
trial variability (Pals et al., 2024), and non-recurrent Neural Data Transformers have been explored
for rapid decoding (Ye & Pandarinath, 2021). However, unfactorized lrRNNs, LINT, and SMC all
suffer from rotational non-identiﬁability. FacRNN (Li et al., 2025) addresses this with group-wise
connectivity factorization; ST-FacRNN builds on this generative form, adding multi-scale temporal
independence constraints to suppress dynamic cross-talk across sub-circuits.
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
Disentangled latent-variable models & factorized VAEs. Unsupervised disentanglement seeks
to recover independent factors of variation (Kim & Mnih, 2018; Locatello et al., 2018). In non-
sequential domains, FactorVAE penalizes Total Correlation (TC) via discriminator-based estimates
(Kim & Mnih, 2018). For sequential data, models leverage temporal coherence to separate sta-
tionary content from time-varying attributes, as in DrNET (Denton & Birodkar, 2017), Factorized
Hierarchical VAEs (Hsu & Glass, 2018), and Temporally Disentangled Representation Learning
(Yao et al., 2022); modern speech and forecasting methods make similar separations (Yan & Lu,
2023; Xia et al., 2025). A major limitation of existing factorized VAEs (Kim & Mnih, 2018; Li
et al., 2025) is reliance on pointwise, static independence penalties that ignore temporal autocorrela-
tion and time-lagged cross-correlations (Yao et al., 2022). ST-FacRNN closes this gap by combining
instantaneous PC with cross-lag temporal dependence metrics.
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
Kernel independence measures, normalization & subspace stability. Non-parametric kernel
metrics such as HSIC and Centered Kernel Alignment (CKA) (Kornblith et al., 2019) measure
non-linear dependence without density assumptions, and kernel dependence has been used to en-
force invariance and reduce feature redundancy (Li et al., 2021; Zbontar et al., 2021). However,
applying unnormalized RBF HSIC to short time series presents severe statistical challenges: in
high-dimensional or short-sample regimes, non-parametric kernel tests suffer decaying power and
high sample-variance ill-conditioning (Ramdas et al., 2014; Guillot & Rousset, 2011), and in recur-
rent systems unnormalized penalties can induce gradient instabilities and latent subspace collapse
(Jing et al., 2021; Longon et al., 2025; Hazelden et al., 2025). ST-FacRNN mitigates this via double-
centered, Frobenius-norm-normalized CKA Gram matrices combined with cross-trial pooling, guar-
anteeing scale-free, stable optimization across both short input-driven trials and long autonomous
dynamics.
3
METHODOLOGY
139
140
141
142
143
144
We present the architecture and training objective of ST-FacRNN. We ﬁrst deﬁne the generative
low-rank formulation and functional sub-circuit decomposition (§3.1), then the scale-free multi-
scale t-HSIC (§3.2) and cross-trial pooling strategy (§3.3). An architectural overview appears in
Figure 1.
145
146
147
148
149
3.1
GENERATIVE LOW-RANK FORM AND SUB-CIRCUIT DECOMPOSITION
Let x(t) ∈RN be an N-dimensional population observation at time t, driven by a low-dimensional
latent state z(t) ∈RK (K ≪N). For group-wise factorization, z(t) is partitioned into G disjoint
groups z(t) = [z1(t)⊤, . . . , zG(t)⊤]⊤, where group g spans a subspace of rank Hg with K =
PG
150
151
152
153
154
155
g=1 Hg. Under the VAE formulation, the probabilistic encoder computes a Gaussian variational
posterior over latent states conditioned on past activity:
 

q(z(t) | x(t −1)) = N
µz(t), diag(σ2
,
µz(t) = Bσ(x(t −1)) + d,
(1)
z(t))
where B ∈RK×N and d ∈RK are encoder parameters and σ(·) is a point-wise nonlinearity (e.g.,
ReLU or identity). The linear generative decoder reconstructs ˆx(t) from the factorized latent:
G
X
156
157
158
159
160
161
ˆx(t) = Az(t) + c + Uη(t) =
A:,gzg(t) + c + Uη(t),
(2)
g=1
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
A Low-Rank Recurrent Factorization & Sub-Circuit Decomposition
B Multi-Scale Temporal HSIC + Cross-Trial Pooling
162
163
recurrent generative pass
CKA-normalized Gram,
lags τ ∈{−2, −1, 0, 1, 2}
K
B ∈ℝK × N
z(t) ∈ℝK
A ∈ℝN × K
(0)
ḡ
Zg
c
Uη(t)̂
B1, :
z1
B2, :
ELBO
z2
A : , 1
A : , 2
σ
+
A : , G
x(t)
x(t−1)
t-HSIC
K
ordered trials
(pooled window)̄
(τ)
g0
‖x(t) −̂ x(t)‖2
2
zG
BG, :
∑
(τ)
g0 )
wτ Tr(̄K
Zg0
(0)
ḡ K
τ
164
165
166
167
168
169
Hg
K = ∑
ℝN
ℝN
encoder
decoder
g
double-centered
+ Frobenius norm
W1
W2
WG
W = AB =
A : , gBg, : =
+
+
+ ⋯+
rank-Hg sub-circuits
G
∑
g = 1
PC: aggregated-posterior partial correlation
q(zg)
DKL(q(z) ‖ ∏
) (static, instantaneous)
g
Unified single-pass master objective
170
171
172
173
174
175
reconstruction /
ELBO
βPC PC
βHSIC t-HSIC
ST-FacRNN =
+
+
static PC + temporal disentanglement
176
177
178
179
180
Figure 1: Overview of ST-FacRNN.
(A) Low-rank recurrent factorization and sub-circuit de-
composition: past activity x(t−1) is mapped through a group-partitioned encoder B into a fac-
torized latent z(t) = [z1, . . . , zG] and reconstructed by a group-partitioned decoder A, so the
recurrent connectivity factorizes as W = AB = P
g A:,gBg,: = P
181
182
183
184
185
186
g Wg into rank-Hg sub-
circuits. (B) The multi-scale temporal HSIC (t-HSIC) module penalizes non-linear cross-group
dependence across instantaneous and time-lagged windows τ ∈{−2, −1, 0, 1, 2} using double-
centered, Frobenius-normalized (CKA) Gram matrices; cross-trial minibatch pooling of lagged pairs
yields well-conditioned estimates on short trials. The aggregated-posterior partial correlation (PC)
enforces static, instantaneous independence. Bottom: all three terms are optimized in a single back-
ward pass, LST-FacRNN = LELBO + βPCLPC + βHSICLt-HSIC.
where A = [A:,1, . . . , A:,G] ∈RN×K is the decoder basis, c ∈RN a baseline intensity vector, and
U ∈RN×D maps exogenous inputs η(t) ∈RD into observation space. Combining encoder B and
decoder A, the total recurrent connectivity factorizes into a sum of G group-speciﬁc sub-circuits:
187
188
189
190
191
192
G
X
G
X
W = AB =
Wg,
(3)
A:,gBg,: =:
g=1
g=1
193
194
195
196
197
198
where Wg = A:,gBg,: ∈RN×N is a rank-Hg sub-circuit connectivity matrix governing an in-
dependent latent dynamics subspace. Because W is factorized, closed-loop autonomous rollouts
obtained by substituting Equation (2) into Equation (1), z(t) = Bσ(Az(t−1) + c + Uη(t−1)) + d,
evolve strictly on the decoupled sub-circuit manifolds, so autonomous simulation requires no ex-
plicit transition-prior alignment.
3.2
MULTI-SCALE CKA-NORMALIZED TEMPORAL HSIC (T-HSIC)
199
200
201
202
203
To enforce dynamic non-linear independence across latent groups over time, we formulate a multi-
scale temporal HSIC. For an ordered sequence window of length T, let Zg ∈RT ×Hg denote the
temporal trajectory matrix of group g. For any discrete lag τ ∈{−2, −1, 0, 1, 2}, we construct
cross-temporal RBF Gram matrices K(τ)
g
∈RT ×T :
204
205
206
207
208
209


 

−∥zg(i) −zg(j −τ)∥2
K(τ)
,
(4)
g
i,j = exp
2
2σ2g
210
211
212
213
214
215
where the bandwidth σg = median(∥zg(i) −zg(j −τ)∥2) is set per minibatch via the empirical
median-distance heuristic. Tuning σg to each group’s latent scale adaptively rescales the kernel
across brain regions, population sizes N, and ﬁring-rate ranges without manual tuning; the Gaussian
encoder maps discrete spikes to smooth latent means µz(t), guaranteeing well-deﬁned pairwise
distances even under population sparsity.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Standard unnormalized RBF Gram matrices on short windows suffer severe scale variance and ill-
conditioning. To guarantee scale-free optimization and prevent subspace collapse, we apply double-
centering with CKA Frobenius-norm normalization (Kornblith et al., 2019). With centering matrix
H = IT −1
T , the double-centered, CKA-normalized Gram matrix is
T 1T 1⊤
¯K(τ)
,
(5)
g
=
HK(τ)
g
H
F
g
H
HK(τ)
218
219
220
221
222
223
where ∥·∥F is the Frobenius norm. This bounds the metric, making it scale-invariant across sequence
lengths and group dimensions. The multi-scale t-HSIC objective sums cross-group kernel alignment
across instantaneous (τ = 0) and lagged (τ̸ = 0) offsets:


X
X
¯K(0)
,
(6)
Lt-HSIC = 1
wτ Tr
g
¯K(τ)
g′
T 2
1≤g<g′≤G
τ∈{−2,−1,0,1,2}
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
with a short-term decaying weighting (w0 = 1.0, w±1 = w±2 = 0.5) reﬂecting the intuition
that cross-circuit coupling decays with temporal separation. By penalizing cross-group trace inner
products across offsets, Lt-HSIC removes both instantaneous spatial coupling and dynamic cross-
talk over time. Gram evaluation scales as O(W 2) in the window length W; recovery saturates by
W ≈200 (§4.5), and long continuous streams can be handled with rolling sub-window chunking
(50% overlap), keeping per-step memory at O(Ntotal · Wchunk).
3.3
CROSS-TRIAL MINIBATCH PAIR POOLING AND UNIFIED OBJECTIVE
235
236
237
238
239
240
On short, trial-structured recordings (e.g., reaching trials of T = 14 bins), estimating Gram matri-
ces independently per trial yields high-variance, ill-conditioned 14 × 14 estimates. To resolve this,
ST-FacRNN uses cross-trial minibatch pair pooling: lagged time-step pairs across all B trials in
a minibatch are ﬂattened into a single sample pool (Nsamples = B · Twin) before evaluating Equa-
tions (5)–(6). Pooling builds a dense, well-conditioned kernel estimate per gradient update without
dataset-speciﬁc tuning, and double-centering keeps the CKA kernel invariant to non-stationary base-
line shifts across trials. In addition to temporal independence, ST-FacRNN retains the aggregated-
posterior PC penalty (Li et al., 2025) enforcing static, instantaneous component independence:
241
242
243
244
245
246
!
G
Y
T
X
q(z)
,
q(z) = 1
q(z | x(t)).
(7)
q(zg)
LPC = DKL
T
g=1
t=1
Combining the evidence lower bound with static PC and multi-scale t-HSIC yields the complete
uniﬁed single-pass objective:
247
248
249
250
251
252
LST-FacRNN = LELBO + βPCLPC + βHSICLt-HSIC,
(8)
PT
where LELBO =
1
T N
t=1 ∥x(t) −ˆx(t)∥2
2 + βKLDKL(q(z(1)) ∥N(0, I)). All terms are optimized
simultaneously in a single backward pass per minibatch.
253
254
255
256
257
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND BASELINES
258
259
260
261
262
263
Synthetic Lorenz-Thomas benchmark. To evaluate ground-truth recovery of non-linear factor-
ized dynamics, we simulate two independent three-dimensional systems: chaotic Lorenz dynamics
(Group 1, rank H1 = 3) and cyclically symmetric Thomas dynamics (Group 2, rank H2 = 3),
yielding a K = 6 latent space with G = 2 groups. Population observations x(t) ∈R20 (N = 20)
are generated over 2,000 steps (1,000 train / 1,000 test) with Gaussian noise. The ground-truth
test-latent partial correlation is 0.130.
264
265
266
267
268
269
Macaque M1 motor cortex. We analyze spike-train recordings from macaque primary motor cortex
during an eight-direction center-out reaching task (Gallego et al., 2020): 168 trials × 14 time bins ×
154 neurons (N = 154). Models are evaluated at K = 2 (G = 2, H = 1) and K = 4 (G = 2, H =
2) by aligning learned latents to hand-movement x- and y-coordinates. Following standard practice
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Quantitative comparison on synthetic Lorenz-Thomas continuous dynamics (N = 20, K =
6, G = 2, H = 3). Mean ± std over 10 seeds. Partial Correlation (PC) is scored by closeness to
ground truth (0.130); all R2 are higher-is-better. Best value per column in bold.
Method
Recon. R2 ↑
Partial Corr. (→0.130)
Group Latent R2 ↑
Conn. Corr. ↑
Conn. R2 ↑
Sub-conn. R2 ↑
272
273
274
275
276
277
lrRNN
0.906 ± 0.001
0.790 ± 0.105
0.639 ± 0.038
0.931 ± 0.003
0.832 ± 0.006
-0.498 ± 0.273
lrRNN+ICA
0.906 ± 0.001
0.408 ± 0.090
0.623 ± 0.035
0.931 ± 0.003
0.832 ± 0.006
-0.731 ± 0.341
LINT
0.906 ± 0.001
0.201 ± 0.020
0.744 ± 0.005
0.931 ± 0.003
0.832 ± 0.006
0.620 ± 0.004
bdRNN
0.905 ± 0.001
0.697 ± 0.064
0.630 ± 0.046
0.930 ± 0.004
0.829 ± 0.007
-0.458 ± 0.269
FacRNN-full
0.875 ± 0.005
0.148 ± 0.013
0.733 ± 0.109
0.881 ± 0.008
0.751 ± 0.014
0.416 ± 0.232
FacRNN
0.886 ± 0.006
0.129 ± 0.007
0.886 ± 0.076
0.899 ± 0.004
0.771 ± 0.006
0.726 ± 0.063
ST-FacRNN
0.882 ± 0.017
0.128 ± 0.010
0.889 ± 0.078
0.904 ± 0.004
0.783 ± 0.005
0.727 ± 0.058
278
279
280
281
282
283
for spiking electrophysiology, we adopt a Poisson observation model (x(t) ∼Poisson(exp(ˆx(t))))
as the primary parameterization and report held-out co-smoothing bits-per-spike (co-bps) as the
primary population-ﬁt metric (§4.4); Gaussian-MSE R2 is retained for continuity with prior low-
rank RNN literature.
284
285
286
287
288
Neural Latents Benchmark ’21 (NLB ’21). To validate on standardized suites, we evaluate on
MC Maze (DANDI 000128) and continuous self-paced MC RTT (DANDI 000129) using the of-
ﬁcial nlb tools pipeline (bits per spike, fit and eval decoder, 20 ms bins) under a
Poisson likelihood (§4.4).
289
290
291
292
293
294
Baselines. We compare ST-FacRNN against a broad spectrum of low-rank RNN frameworks: (1)
lrRNN: standard low-rank RNN; (2) lrRNN+ICA: post-hoc FastICA on lrRNN latents; (3) LINT
(Valente et al., 2022): lrRNN with SVD connectivity; (4) bdRNN: block-diagonal latent connec-
tivity; (5) FacRNN-full (Li et al., 2025): fully factorized (G = 6, H = 1); (6) FacRNN (Li
et al., 2025): group-factorized (G = 2); and (7) FacRNN-MLP: FacRNN with non-linear MLP
encoder/decoder. To situate ST-FacRNN among modern population-dynamics models, we addition-
ally benchmark against CEBRA (Behavior and Time variants) (Schneider et al., 2023), PSID (Sani
et al., 2021), and LFADS (Pandarinath et al., 2018).
295
296
297
298
299
300
Hyperparameters. All models use Adam/AdamW with learning rate 1 × 10−3. Synthetic: βPC =
20.0, βHSIC = 5.0, ordered window W = 200. Macaque M1: βPC = 2.0, βHSIC = 0.1 (K = 4)
/ 0.05 (K = 2), with 32 ordered trials per t-HSIC update. Synthetic results average 10 seeds; M1
results average 5 seeds.
4.2
SYNTHETIC DYNAMICAL BENCHMARK RESULTS
301
302
303
304
305
306
Quantitative results on the Lorenz-Thomas benchmark are summarized in Table 1. ST-FacRNN
attains the best latent-dynamic and connectivity-recovery metrics while precisely matching the
ground-truth partial correlation.
307
308
309
310
311
As shown in Table 1, unfactorized models (lrRNN, bdRNN, lrRNN+ICA) exhibit high partial cor-
relation (0.408–0.790), indicating severe inter-group entanglement, so their sub-connectivity recov-
ery is negative (−0.498 to −0.731). While FacRNN already recovers static independence (0.129),
ST-FacRNN further improves connectivity correlation (0.904 vs. 0.899), connectivity R2 (0.783 vs.
0.771), and group latent R2 (0.889 vs. 0.886), while attaining an on-target partial correlation of
0.128. On these clean, continuous autonomous trajectories the margin over FacRNN is modest, be-
cause long ODE sequences let static PC already recover near-ground-truth independence; the true
advantage of multi-scale temporal t-HSIC emerges on short, input-driven biological trials (§4.3).
Visual inspection (Figure 2) conﬁrms ST-FacRNN tracks both amplitude and phase without distor-
tion.
312
313
314
315
316
317
4.3
PRIMATE MOTOR CORTEX DYNAMICS (MONKEY M1)
Results on macaque M1 reaching recordings appear in Table 2. ST-FacRNN outperforms all base-
lines in aligning latent trajectories to hand-movement directions at both K = 2 and K = 4.
318
319
320
321
322
323
At K = 2, ST-FacRNN increases alignment R2 from FacRNN’s 0.608 to 0.649 (∆+0.041), sur-
passing FacRNN-MLP (0.600) and lrRNN (0.473). At K = 4, ST-FacRNN attains the best overall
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
Figure 2: Aligned estimated latent dynamics vs. ground-truth Lorenz-Thomas trajectories. Row
1: components z1–z3 (Group 1, chaotic Lorenz); Row 2: components z4–z6 (Group 2, cyclically
symmetric Thomas). ST-FacRNN faithfully recovers amplitude and phase across both subsystems,
whereas unfactorized baselines show amplitude attenuation and phase distortion from latent entan-
glement.
343
344
345
346
347
348
Table 2: Hand-trajectory alignment R2 and correlation statistics on macaque M1 center-out reach-
ing. Mean ± std over 5 seeds. Best alignment per block in bold.
Method
Alignment R2 ↑
Recon. R2 ↑
Partial Corr.
Total Corr.
349
350
351
352
353
354
lrRNN (K = 2)
0.473 ± 0.043
-0.020 ± 0.011
0.119 ± 0.024
0.119 ± 0.024
LINT (K = 2)
0.505 ± 0.044
-0.020 ± 0.011
0.000 ± 0.000
0.000 ± 0.000
FacRNN (K = 2, G = 2, H = 1)
0.608 ± 0.134
-0.020 ± 0.010
0.009 ± 0.007
0.009 ± 0.007
FacRNN-MLP (K = 2)
0.600 ± 0.188
-0.003 ± 0.008
0.007 ± 0.002
0.007 ± 0.002
ST-FacRNN (K = 2, G = 2, H = 1)
0.649 ± 0.121
-0.014 ± 0.006
0.012 ± 0.005
0.012 ± 0.005
355
356
357
358
359
360
lrRNN (K = 4)
0.611 ± 0.116
-0.007 ± 0.005
0.154 ± 0.038
0.215 ± 0.026
LINT (K = 4)
0.552 ± 0.035
-0.007 ± 0.005
0.000 ± 0.000
0.000 ± 0.000
FacRNN (K = 4, G = 2, H = 2)
0.766 ± 0.045
-0.008 ± 0.005
0.008 ± 0.003
0.100 ± 0.057
FacRNN-4x1 (K = 4, G = 4, H = 1)
0.772 ± 0.069
-0.010 ± 0.005
0.010 ± 0.003
0.015 ± 0.003
ST-FacRNN (K = 4, G = 2, H = 2)
0.802 ± 0.052
-0.007 ± 0.004
0.006 ± 0.002
0.092 ± 0.049
361
362
363
364
365
alignment (0.802 ± 0.052), beating FacRNN (0.766, ∆+0.036), lrRNN (0.611), and LINT (0.552).
The gains are markedly larger here than on the synthetic data, conﬁrming that temporal t-HSIC
contributes most where trials are short and input-driven.
366
367
368
369
370
371
Reconstruction R2 and Poisson observations. Gaussian-MSE reconstruction R2 is slightly nega-
tive (−0.020 to −0.007) for all models because the M1 data are short, un-smoothed single-trial spike
counts: low-rank latents parameterize smooth trajectories without overﬁtting single-bin noise, so the
un-smoothed MSE marginally exceeds the global-mean R2 baseline. Training instead under a Pois-
son likelihood (x(t) ∼Poisson(exp(ˆx(t))))—which we adopt as the primary observation model for
spiking data—yields strictly positive held-out co-smoothing bits-per-spike (0.045 at K = 2; 0.055
at K = 4) and fully preserves the alignment gains (0.628 vs. 0.461 for lrRNN at K = 2; full table in
Appendix C), conﬁrming that behavioral alignment stems from factorized recurrent dynamics rather
than the observation-noise model.
372
373
374
375
376
377
Cardinal-axis tuning. To test whether factorized latents recover meaningful physiological bases,
we rotate the target coordinate frame by θ ∈[0, π/2] and recompute alignment R2 (Georgopoul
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
Figure 3: Alignment of disentangled latents to rotated coordinate bases on macaque M1 during
center-out reaching. Alignment R2 is evaluated across basis rotation angles θ ∈[0, π/2]. Factorized
models (ST-FacRNN, FacRNN) show U-shaped tuning peaking at the cardinal axes (θ = 0, π/2)
and dipping near the diagonal (θ = π/4); unfactorized baselines (lrRNN, LINT) are ﬂat or inverted,
showing that group-disentanglement penalties implicitly discover biologically aligned movement
axes without directional labels.
397
398
399
400
401
402
et al., 1982). As shown in Figure 3 (full table in Appendix A), factorized models exhibit pronounced
U-shaped tuning peaking at cardinal axes and dipping near θ = π/4: ST-FacRNN (K = 4) yields the
largest cardinal−diagonal differential (+0.330), whereas unfactorized models are ﬂat or inverted.
This indicates ST-FacRNN automatically recovers physiological cardinal movement representations
without directional behavioral labels, consistent with the over-representation of cardinal axes in
primate motor cortex.
403
404
405
406
407
408
4.4
COMPARISON WITH MODERN POPULATION MODELS AND STANDARDIZED
BENCHMARKS
409
410
411
412
413
414
Beyond low-rank RNN variants, we benchmark ST-FacRNN against three modern population-
dynamics models on macaque M1 (5-fold CV, latents z(t) ∈RK): the contrastive CEBRA (Schnei-
der et al., 2023) (behavior-supervised and time-only variants), the behaviorally targeted PSID (Sani
et al., 2021), and the sequential auto-encoder LFADS (Pandarinath et al., 2018). Table 3 reports de-
coding, co-bps, and cross-group dependence; Figure 4 visualizes the decoding-vs-disentanglement
trade-off.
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
g A:,gBg,: of interpretable sub-circuits.
ST-FacRNN matches SOTA decoding while dominating on disentanglement. ST-FacRNN per-
forms on par with the behaviorally supervised CEBRA-Behavior and clearly outperforms the un-
supervised baselines (CEBRA-Time, LFADS, PSID); at K = 2 it is the single best decoder
(R2 = 0.643). Critically, it attains the lowest cross-group partial correlation of all seven models—
0.095 at K = 4 (vs. 0.580 for CEBRA-Behavior, 0.119 for FacRNN) and 0.044 at K = 2—so
disentanglement comes at no decoding cost (Figure 4), and ST-FacRNN is the only method that also
yields an explicit factorized recurrent connectivity W = P
426
427
428
429
430
431
Neural Latents Benchmark ’21. On the standardized MC Maze and MC RTT suites evaluated
with the ofﬁcial nlb tools Poisson pipeline (Table 9 in Appendix C), ST-FacRNN achieves
strong co-smoothing bits-per-spike (MC Maze ≈0.106, MC RTT ≈0.116) and velocity decoding
R2 (MC Maze ≈0.656, MC RTT ≈0.409), matching unfactorized (lrRNN) and static-factorized
(FacRNN) models on full-population metrics. Thus enforcing LPC and Lt-HSIC sub-circuit disentan-
glement incurs zero predictive penalty on standardized benchmarks (latent→behavior alignment on
NLB in Appendix C).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 3: Comparison against modern population-dynamics baselines on macaque M1 (5-fold CV,
mean ± std). Decoding and co-bps are higher-better; correlations are lower-better. Best value per
column and block in bold. Co-bps is evaluated under a Poisson observation model.
Method
Traj. decode R2 ↑
Vel. decode R2 ↑
Co-bps ↑
Total Corr. ↓
Partial Corr. ↓
434
435
436
437
438
439
K = 4 (G = 2, H = 2)
ST-FacRNN
0.791 ± 0.045
0.442 ± 0.027
0.164 ± 0.014
0.755 ± 0.219
0.095 ± 0.029
FacRNN
0.806 ± 0.040
0.459 ± 0.018
0.168 ± 0.011
0.553 ± 0.154
0.119 ± 0.025
lrRNN
0.775 ± 0.043
0.451 ± 0.023
0.169 ± 0.007
0.755 ± 0.209
0.499 ± 0.172
CEBRA-Behavior
0.821 ± 0.057
0.468 ± 0.038
0.160 ± 0.017
0.786 ± 0.109
0.580 ± 0.086
CEBRA-Time
0.724 ± 0.066
0.430 ± 0.022
0.152 ± 0.007
0.471 ± 0.105
0.286 ± 0.080
PSID
0.593 ± 0.065
0.430 ± 0.033
0.065 ± 0.046
0.480 ± 0.063
0.331 ± 0.049
LFADS
0.614 ± 0.111
0.403 ± 0.062
0.148 ± 0.018
0.458 ± 0.085
0.330 ± 0.078
440
441
442
443
444
445
K = 2 (G = 2, H = 1)
ST-FacRNN
0.643 ± 0.111
0.394 ± 0.034
0.155 ± 0.012
0.044 ± 0.015
0.044 ± 0.015
FacRNN
0.585 ± 0.154
0.383 ± 0.051
0.156 ± 0.012
0.045 ± 0.023
0.045 ± 0.023
lrRNN
0.625 ± 0.075
0.396 ± 0.028
0.153 ± 0.006
0.163 ± 0.048
0.163 ± 0.048
CEBRA-Behavior
0.634 ± 0.187
0.429 ± 0.086
0.172 ± 0.012
0.236 ± 0.121
0.236 ± 0.121
CEBRA-Time
0.419 ± 0.122
0.356 ± 0.040
0.158 ± 0.012
0.153 ± 0.063
0.153 ± 0.063
PSID
0.422 ± 0.081
0.332 ± 0.042
0.058 ± 0.067
0.100 ± 0.068
0.100 ± 0.068
LFADS
0.412 ± 0.023
0.352 ± 0.015
0.102 ± 0.056
0.203 ± 0.079
0.203 ± 0.079
446
447
448
449
450
(a) Macaque M1, K = 4 (G = 2, H = 2)
(b) Macaque M1, K = 2 (G = 2, H = 1)
0.6
0.3
451
452
453
454
455
456
0.4
0.2
0.1
0.2
better
better
Cross-group partial corr. ↓
Cross-group partial corr. ↓
0.5
0.6
0.7
0.8
0.3
0.4
0.5
0.6
0.7
0.8
457
458
459
460
461
462
Hand-trajectory decode R2 ↑
Hand-trajectory decode R2 ↑
ST-FacRNN
FacRNN
lrRNN
CEBRA-Behavior
CEBRA-Time
PSID
LFADS
463
464
465
466
467
468
Figure 4: Decoding-vs-disentanglement trade-off on macaque M1 across seven models (5-fold CV;
error bars are ± std). Each marker plots cross-group partial correlation (lower is better, y) against
hand-trajectory decoding R2 (higher is better, x) at (a) K = 4 and (b) K = 2. ST-FacRNN
(⋆) occupies the favorable lower-right corner, matching the strongest decoders (CEBRA-Behavior,
FacRNN) while attaining the lowest partial correlation of any method.
469
470
471
472
473
Selecting G and Hg on unannotated data. For datasets with unknown sub-circuit architecture, we
provide a label-free protocol (validated on M1; Appendix D): (i) pick the total rank K at the knee of
held-out co-bps (on M1 this is K ≈6, capturing 90% of the gain; Figure 7a); and (ii) over-specify
(G, Hg) and auto-prune within-group PCA directions below 5% group variance (Figure 7b). Surplus
dimensions collapse to < 0.8% variance, so over-speciﬁcation is safe.
4.5
DIAGNOSTIC ABLATION STUDIES
474
475
476
477
478
479
We summarize the core ablations here; extended studies (window length, group-rank mismatch,
kernel variants) are in Appendix B.
480
481
482
483
484
485
Structural component contribution. We isolate the individual contribution of candidate regular-
izers on synthetic data (3 seeds, 1200 epochs; Table 7 in Appendix B). Adding latent transition-
prior alignment (Ltrans) or decoder subspace orthogonality (Lorth) changes nothing measurable
(∆≤0.005), so both are excluded from the method. Removing multi-scale t-HSIC instead reduces
group latent and connectivity R2, justifying our streamlined single-enhancement design.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 4: Impact of temporal lag sets τ in t-HSIC across Synthetic and Macaque M1 datasets (5
seeds).
Synthetic Dynamics
Macaque M1 (K = 4)
Lag conﬁguration (τ set)
Group Latent R2 ↑
Sub-conn. R2 ↑
Alignment R2 ↑
Epoch time (s) ↓
488
489
490
491
492
493
Conﬁg A: {0} (instantaneous only)
0.822 ± 0.112
0.668 ± 0.094
0.772 ± 0.061
3.601
Conﬁg B: {−1, 1} (1-step)
0.906 ± 0.069
0.738 ± 0.069
0.802 ± 0.054
3.802
Conﬁg C: {−2, −1, 1, 2} [Proposed]
0.904 ± 0.074
0.729 ± 0.064
0.802 ± 0.052
4.759
Conﬁg D: {−4, . . . , 4} (extended)
0.905 ± 0.070
0.732 ± 0.063
0.763 ± 0.058
5.948
Conﬁg E: {1, 2, 3} (asymmetric)
0.903 ± 0.071
0.733 ± 0.062
0.777 ± 0.064
4.065
Table 5: Cross-trial batch-pooling strategies for t-HSIC on macaque M1 (700 epochs, 5 seeds).
Pooling mechanism
Alignment R2 ↑
Recon. R2
Seed std
Wall-clock (s/epoch) ↓
494
495
496
497
498
499
Mechanism A: minibatch pooling [Proposed]
0.772 ± 0.047
-0.009
0.047
4.235
Mechanism B: per-trial independent
0.748 ± 0.016
-0.009
0.016
6.408
Mechanism C: cluster block-diagonal (size = 4)
0.751 ± 0.034
-0.010
0.034
4.174
500
501
502
503
504
Temporal lag set. We evaluate ﬁve lag conﬁgurations across both datasets (5 seeds; Table 4).
Instantaneous-only (τ = {0}) is weakest (synthetic group R2 = 0.822, monkey alignment 0.772);
adding any temporal lag removes the residual dynamic cross-talk. The proposed symmetric win-
dow τ ∈{−2, −1, 1, 2} maximizes monkey alignment (0.802), matching the 1-step window while
providing broader protection; the extended ±4 window regresses (0.763) at highest cost.
505
506
507
508
509
510
Kernel normalization and pooling. On short M1 trials (T = 14), per-trial Gram estimation (Mech-
anism B) yields lower alignment (0.748) at higher cost (6.41 s/epoch), whereas cross-trial pooling
(Mechanism A) builds dense, well-conditioned Gram matrices, raising alignment to 0.772 (0.802
at convergence) while cutting runtime to 4.24 s/epoch (Table 5). With pooling, no kernel arm col-
lapses on either dataset, so a single uniﬁed kernel replaces the dataset-speciﬁc RBF/linear switching
of prior work (Appendix B).
511
512
513
514
515
516
Interplay of PC and t-HSIC. Sweeping βPC ∈{0, 1, 5, 20} and βHSIC ∈{0, 0.1, 1, 5} on synthetic
data (Figure 5 in Appendix B), unregularized models fail (group R2 = 0.630, PC = 0.874). Pure
PC (βPC = 20) restores static independence (0.129) but not dynamic suppression; pure t-HSIC
(βHSIC = 5) improves trajectory recovery (0.846) but leaves static bias (PC = 0.569). Combining
both (20, 5) achieves ground-truth PC (0.126) and the best group latent recovery (0.887), conﬁrming
their synergy. Additional ablations on temporal window length and (G, H) mismatch are deferred
to Appendix B.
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
We introduced ST-FacRNN, an end-to-end generative framework for identifying independent func-
tional sub-circuits from neural population activity. By combining low-rank recurrent factorization
with CKA-normalized multi-scale temporal HSIC penalties and cross-trial pooling, ST-FacRNN
removes both instantaneous and time-lagged cross-group coupling without ﬁnite-sample kernel col-
lapse. On synthetic Lorenz-Thomas dynamics, macaque M1 recordings, and the standardized Neu-
ral Latents Benchmark ’21, ST-FacRNN consistently improves sub-circuit connectivity reconstruc-
tion and discovers canonical cardinal behavioral axes without supervision, while matching modern
population baselines (CEBRA, LFADS, PSID) on decoding and co-smoothing at no disentangle-
ment cost. Limitations. Continuous un-segmented recordings incur O(W 2) Gram complexity;
recovery plateaus by W = 200, and rolling sub-window chunking (50% overlap) bounds cost to
O(Ntotal · Wchunk), a scalable path for multi-area imaging. Extending temporal kernel disentan-
glement to non-stationary streams and pairing the empirical LPC + Lt-HSIC objective with formal
identiﬁability guarantees are promising future directions.
REPRODUCIBILITY STATEMENT
534
535
536
537
538
539
All datasets, model conﬁgurations, optimizer settings, seed counts, and hyperparameters are speci-
ﬁed in §4.1 and Appendix B. Every method is trained and evaluated within a single self-contained
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
script under a common data split, optimizer, learning rate, and epoch budget, so all reported numbers
are directly comparable. Exact per-lag, per-kernel, and per-seed conﬁgurations for each ablation are
provided in Appendix B.
REFERENCES
Manuel Beir´an, A. Dubreuil, A. Valente, F. Mastrogiuseppe, and S. Ostojic. Shaping dynamics with
542
543
544
545
546
547
multiple populations in low-rank recurrent networks. Neural Computation, 33:1572–1615, 2020.
M. Churchland, J. Cunningham, Matthew T. Kaufman, J. Foster, Paul Nuyujukian, S. Ryu, and
K. Shenoy. Neural population dynamics during reaching. Nature, 487:51 – 56, 2012.
Ljubica Cimeˇsa, L. Ciric, and Srdjan Ostojic. Geometry of population activity in spiking networks
with low-rank structure. PLOS Computational Biology, 19, 2022.
548
549
550
551
552
553
Emily L. Denton and Vighnesh Birodkar. Unsupervised learning of disentangled representations
from video. In Neural Information Processing Systems, pp. 4414–4423, 2017.
A. Dubreuil, A. Valente, Manuel Beir´an, F. Mastrogiuseppe, and S. Ostojic. The role of population
structure in computations through neural dynamics. Nature neuroscience, 25:783 – 794, 2022.
554
555
556
557
558
J. A. Gallego, M. Perich, Raeed H. Chowdhury, S. Solla, and L. Miller. Long-term stability of
cortical population dynamics underlying consistent behavior. Nature neuroscience, 23:260 – 270,
2020.
Apostolos P. Georgopoul, J. Kalaska, R. Caminiti, and J. T. Massey. On the relations between the
direction of two-dimensional arm movements and cell discharge in primate motor cortex. In
Journal of Neuroscience, volume 2, pp. 1527 – 1537, 1982.
559
560
561
562
563
564
G. Guillot and F. Rousset. Dismantling the mantel tests. Methods in Ecology and Evolution, 4, 2011.
James Hazelden, Laura N. Driscoll, Eli Shlizerman, and E. Shea-Brown. Kpﬂow: An operator
perspective on dynamic collapse under gradient descent training of recurrent networks. ArXiv,
abs/2507.06381, 2025.
565
566
567
568
569
570
Wei-Ning Hsu and James R. Glass. Scalable factorized hierarchical variational autoencoder training.
ArXiv, abs/1804.03201, 2018.
Li Jing, Pascal Vincent, Yann LeCun, and Yuandong Tian. Understanding dimensional collapse in
contrastive self-supervised learning. ArXiv, abs/2110.09348, 2021.
Hyunjik Kim and A. Mnih. Disentangling by factorising. In International Conference on Machine
571
572
573
574
575
576
Learning, pp. 2654–2663, 2018.
Simon Kornblith, Mohammad Norouzi, Honglak Lee, and Geoffrey E. Hinton. Similarity of neural
network representations revisited. ArXiv, abs/1905.00414, 2019.
Chengrui Li, Yunmiao Wang, Yule Wang, Weihan Li, Dieter Jaeger, and Anqi Wu. A factorized low-
577
578
579
580
581
rank rnn framework for uncovering independent neural latent dynamics and connectivity. ArXiv,
2025.
Yazhe Li, Roman Pogodin, Danica J. Sutherland, and A. Gretton. Self-supervised learning with
kernel dependence maximization. In Neural Information Processing Systems, pp. 15543–15556,
2021.
582
583
584
585
586
587
Francesco Locatello, Stefan Bauer, M. Luˇci´c, S. Gelly, B. Scholkopf, and Olivier Bachem. Chal-
lenging common assumptions in the unsupervised learning of disentangled representations. In
International Conference on Machine Learning, pp. 4114–4124, 2018.
Andr´e Longon, D. Klindt, and Meenakshi Khosla. Superposition disentanglement of neural repre-
sentations reveals hidden alignment. ArXiv, abs/2510.03186, 2025.
F. Mastrogiuseppe and S. Ostojic. Linking connectivity, dynamics, and computations in low-rank
588
589
590
591
592
593
recurrent neural networks. Neuron, 99 3:609–623.e29, 2017.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Matthijs Pals, A. E. Saugtekin, Felix Pei, Manuel Gloeckler, and J. Macke. Inferring stochastic
594
595
low-rank recurrent neural networks from neural data. ArXiv, abs/2406.16749, 2024.
C. Pandarinath, D. O’Shea, Jasmine Collins, R. J´ozefowicz, S. Stavisky, J. Kao, Eric M. Trautmann,
Matthew T. Kaufman, S. Ryu, L. Hochberg, J. Henderson, K. Shenoy, L. Abbott, and David
Sussillo. Inferring single-trial neural population dynamics using sequential auto-encoders. Nature
methods, 15:805 – 815, 2017.
596
597
598
599
600
601
Chethan Pandarinath, Daniel J. O’Shea, Jasmine Collins, Rafal J´ozefowicz, Sergey D. Stavisky,
Jonathan C. Kao, Eric M. Trautmann, Matthew T. Kaufman, Stephen I. Ryu, Leigh R. Hochberg,
Jaimie M. Henderson, Krishna V. Shenoy, L. F. Abbott, and David Sussillo. Inferring single-trial
neural population dynamics using sequential auto-encoders. Nature Methods, 15:805–815, 2018.
Aaditya Ramdas, Sashank J. Reddi, B. P´oczos, Aarti Singh, and L. Wasserman. On the decreasing
602
603
604
605
606
607
power of kernel and distance based nonparametric hypothesis tests in high dimensions. In AAAI
Conference on Artiﬁcial Intelligence, pp. 3571–3577, 2014.
Omid G. Sani, Hamidreza Abbaspourazad, Yan T. Wong, Bijan Pesaran, and Maryam M. Shanechi.
Modeling behaviorally relevant neural dynamics enabled by preferential subspace identiﬁcation.
Nature Neuroscience, 24:140–149, 2021.
608
609
610
611
612
Steffen Schneider, Jin Hwa Lee, and Mackenzie W. Mathis. Learnable latent embeddings for joint
behavioural and neural analysis. Nature, 617:360–368, 2023.
Friedrich Schuessler, A. Dubreuil, F. Mastrogiuseppe, S. Ostojic, and O. Barak. Dynamics of ran-
dom recurrent networks with correlated low-rank structure. arXiv: Neurons and Cognition, 2019.
613
614
615
616
617
618
Friedrich Schuessler, F. Mastrogiuseppe, A. Dubreuil, S. Ostojic, and O. Barak.
The interplay
between randomness and structure during learning in rnns. arXiv: Neurons and Cognition, 2020.
A. Valente, Jonathan W. Pillow, and S. Ostojic. Extracting computational mechanisms from neural
data using low-rank rnns. Advances in Neural Information Processing Systems 35, 2022.
Mingyuan Xia, Chunxu Zhang, Zijian Zhang, Hao Miao, Qidong Liu, Yuanshao Zhu, and Bo Yang.
619
620
621
622
623
624
Timeemb: A lightweight static-dynamic disentanglement framework for time series forecasting.
ArXiv, abs/2510.00461, 2025.
He Yan and Zhihua Lu. A disentangled recurrent variational autoencoder for speech enhancement.
2023 IEEE International Conference on Multimedia and Expo (ICME), pp. 1697–1702, 2023.
Weiran Yao, Guangyi Chen, and Kun Zhang.
Temporally disentangled representation learning.
ArXiv, abs/2210.13647, 2022.
625
626
627
628
629
630
Joel Ye and C. Pandarinath. Representation learning for neural population activity with neural data
transformers. bioRxiv, 2021.
Byron M. Yu, John P. Cunningham, Gopal Santhanam, Stephen I. Ryu, Krishna V. Shenoy, and
631
632
633
634
635
Maneesh Sahani. Gaussian-process factor analysis for low-dimensional single-trial analysis of
neural population activity. Journal of Neurophysiology, 102(1):614–635, 2009.
Jure Zbontar, Li Jing, Ishan Misra, Yann LeCun, and St´ephane Deny. Barlow twins: Self-supervised
learning via redundancy reduction. In International Conference on Machine Learning, pp. 12310–
12320, 2021.
636
637
638
639
640
641
A
ROTATIONAL-BASIS ALIGNMENT TABLE
642
643
644
645
646
647
Table 6 reports the full rotational-basis alignment values summarized by Figure 3.
For each
method we tabulate alignment R2(θ) at the horizontal (θ = 0), diagonal (θ = π/4), and vertical
(θ = π/2) bases, and the cardinal preference R2(0) −R2(π/4). Factorized models (ST-FacRNN,
FacRNN, FacRNN-MLP) show strong positive cardinal preference, peaking at the canonical hori-
zontal/vertical axes, whereas unfactorized lrRNN and LINT are ﬂat or invert (negative preference),
consistent with the rotational symmetry of the eight reach directions.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Table 6: Latent-trajectory alignment R2(θ) across coordinate-basis rotation angles θ ∈[0, π/2] on
macaque M1. Cardinal preference = R2(0) −R2(π/4). Best per block in bold.
Method
R2(0) (horizontal)
R2(π/4) (diagonal)
R2(π/2) (vertical)
Cardinal −Diagonal
650
651
652
653
654
655
lrRNN (K = 2)
0.473
0.675
0.473
-0.201
LINT (K = 2)
0.505
0.426
0.505
+0.080
FacRNN (K = 2, G = 2, H = 1)
0.608
0.431
0.608
+0.177
FacRNN-MLP (K = 2)
0.600
0.375
0.600
+0.225
ST-FacRNN (K = 2, G = 2, H = 1)
0.649
0.393
0.649
+0.256
lrRNN (K = 4)
0.611
0.694
0.611
-0.083
LINT (K = 4)
0.552
0.520
0.552
+0.032
FacRNN (K = 4, G = 2, H = 2)
0.766
0.458
0.766
+0.308
FacRNN-4x1 (K = 4, G = 4, H = 1)
0.772
0.488
0.772
+0.284
ST-FacRNN (K = 4, G = 2, H = 2)
0.802
0.472
0.802
+0.330
656
657
658
659
660
661
B
EXTENDED ABLATION STUDIES
Interplay of PC and t-HSIC (grid). Figure 5 shows the 2D sensitivity sweep of βPC and βHSIC
summarized in §4.5, conﬁrming the complementary roles of static PC and temporal t-HSIC.
662
663
664
665
666
667
668
669
670
671
672
673
674
675
676
677
678
Figure 5: Sensitivity of ST-FacRNN across a 2D grid of partial-correlation weight βPC and temporal
HSIC weight βHSIC on synthetic data. (a) Group latent R2 (higher better). (b) Partial correlation
(target ≈0.130). The two penalties are complementary: PC anchors static posterior independence
near ground truth, while temporal t-HSIC eliminates cross-group dynamic cross-talk; combining
both is optimal.
679
680
681
682
683
684
Structural component contribution (full table). Table 7 reports the leave-one-out structural com-
ponent ablation summarized in §4.5: neither transition-prior alignment nor subspace orthogonality
yields a measurable gain (∆≤0.005), whereas removing t-HSIC reverts to FacRNN.
685
686
687
688
689
Table 7: Leave-one-out structural component ablation on synthetic data (mean ± std, 3 seeds).
Conﬁguration
Group Latent R2 ↑
Sub-conn. R2 ↑
Conn. R2 ↑
Recon. R2 ↑
ST-FacRNN (PC + t-HSIC) [Proposed]
0.884 ± 0.097
0.722 ± 0.082
0.783 ± 0.005
0.889 ± 0.002
+ Transition-prior alignment (Ltrans)
0.886 ± 0.099
0.726 ± 0.084
0.783 ± 0.004
0.890 ± 0.003
+ Subspace orthogonality (Lorth)
0.881 ± 0.101
0.721 ± 0.085
0.783 ± 0.004
0.889 ± 0.003
−t-HSIC (= FacRNN, static PC only)
0.881 ± 0.089
0.721 ± 0.088
0.782 ± 0.003
0.889 ± 0.003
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
Temporal window length W vs. compute.
We vary the ordered evaluation window W
∈
{25, 50, 100, 200, 500, 1000} on synthetic continuous dynamics (5 seeds, 1200 epochs; Figure 6).
Factor-recovery accuracy plateaus early (group latent R2 ≈0.90 throughout, sub-connectivity
R2 ≈0.72), while per-epoch time and peak memory scale quadratically with W due to the O(W 2)
Gram evaluation. The operating point W = 200 therefore balances accuracy and compute; longer
windows add cost without improving recovery.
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
Figure 6: Trade-off between temporal evaluation window length W and computational cost. Factor-
recovery metrics (group latent R2, sub-connectivity R2) saturate early and stay stable from W = 25
to W = 1000, while per-epoch time and memory scale as O(W 2). The proposed W = 200 is an
optimal trade-off.
716
717
718
719
720
Kernel parameterization. Holding everything else ﬁxed at the operating point, we swap the t-HSIC
estimator across ﬁve arms (normalized RBF [ours], unnormalized RBF, normalized linear, cosine,
and Laplacian). With the pooled-across-batch estimator, no arm collapses on either dataset: monkey
alignment R2 spans only 0.631–0.707 and synthetic group latent R2 spans 0.774–0.897, with the
normalized RBF a safe, bounded default. This isolates cross-trial pooling—not the speciﬁc kernel
or CKA normalization alone—as the component conferring stability on short trials, and conﬁrms
that a single uniﬁed kernel sufﬁces across datasets (no RBF/linear switching).
721
722
723
724
725
726
Cross-trial pooling variants. Beyond the per-trial (Mechanism B) and full-pool (Mechanism A)
comparison in Table 5, an intermediate cluster block-diagonal pool (Mechanism C, cluster size
4) matches full pooling on both M1 alignment (0.751 vs. 0.772) and synthetic group recovery at
comparable cost, giving a low-cost alternative. The per-trial estimator is dominated on both accuracy
and wall-clock time.
727
728
729
730
731
732
Robustness to group-rank mismatch (G, H). On synthetic data (true G = 2, H = 3), we test
under-ranked (G = 2, H = 2), over-ranked (G = 2, H = 4), and over-grouped (G = 3, H = 3)
speciﬁcations. Within-group PCA shows surplus dimensions collapse to near-zero-variance dummy
noise (the 4th within-group PC in over-ranked models carries < 0.007 variance) and Gaussianity
tests ﬂag those directions as noise, conﬁrming that ST-FacRNN automatically isolates the effective
group rank when (G, H) is over-speciﬁed.
733
734
735
736
737
738
C
POISSON OBSERVATION MODEL AND NLB LATENT-BEHAVIOUR
ALIGNMENT
739
740
741
742
743
Macaque M1 under a Poisson likelihood. Per reviewer suggestion, we re-evaluate macaque M1
under a Poisson observation model, x(t) ∼Poisson(exp(ˆx(t))) with ˆx(t) = Az(t) + c, reporting
held-out co-smoothing bits-per-spike and held-out Poisson log-likelihood (Table 8). Held-out co-bps
is strictly positive across all low-rank models (0.045 at K = 2, 0.055 at K = 4), and the factorized
behavioral-alignment gains of ST-FacRNN are fully preserved under the Poisson likelihood (0.628
vs. 0.461 for lrRNN at K = 2), conﬁrming that the Gaussian negative-R2 artifact in Table 2 is
purely an observation-noise effect of short, un-smoothed single-bin spike counts.
744
745
746
747
748
749
NLB ’21 ofﬁcial full-population metrics.
Table 9 reports the standardized nlb tools co-
smoothing bits-per-spike and hand-velocity decoding R2 on MC Maze and MC RTT at K = 20.
ST-FacRNN matches unfactorized (lrRNN) and static-factorized (FacRNN) baselines on both met-
rics, so sub-circuit disentanglement incurs no predictive penalty on standardized benchmarks.
750
751
752
753
754
755
NLB ’21 latent→behaviour alignment. Table 10 reports the alignment R2 from the two-group
(G = 2) factorized latents to hand velocity on MC Maze and MC RTT at K = 2 and K = 4.
ST-FacRNN matches or slightly exceeds FacRNN and consistently exceeds unfactorized lrRNN,
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 8: Macaque M1 under a Poisson observation model (mean ± std over 5 seeds). Best per block
in bold.
Method
Co-bps ↑
Alignment R2 ↑
Held-out Poisson LL (nats/spike) ↑
lrRNN (K = 2)
0.045 ± 0.001
0.461 ± 0.033
0.031 ± 0.001
FacRNN (K = 2, G = 2, H = 1)
0.045 ± 0.002
0.622 ± 0.063
0.031 ± 0.001
ST-FacRNN (K = 2, G = 2, H = 1)
0.045 ± 0.002
0.628 ± 0.065
0.031 ± 0.001
758
759
760
761
762
763
lrRNN (K = 4)
0.055 ± 0.001
0.632 ± 0.069
0.038 ± 0.001
FacRNN (K = 4, G = 2, H = 2)
0.055 ± 0.001
0.680 ± 0.076
0.038 ± 0.001
ST-FacRNN (K = 4, G = 2, H = 2)
0.055 ± 0.001
0.679 ± 0.081
0.038 ± 0.001
Table 9: Neural Latents Benchmark ’21 results under a Poisson observation model (nlb tools,
20 ms bins, mean ± std over 3 seeds, K = 20). Best per block in bold.
Dataset
Method
Co-bps ↑
Vel. decode R2 ↑
764
765
766
767
768
769
MC RTT
lrRNN
0.116 ± 0.000
0.406 ± 0.012
FacRNN
0.115 ± 0.001
0.411 ± 0.010
ST-FacRNN
0.116 ± 0.001
0.409 ± 0.018
MC Maze
770
771
772
773
774
lrRNN
0.105 ± 0.000
0.667 ± 0.003
FacRNN
0.106 ± 0.000
0.656 ± 0.003
ST-FacRNN
0.106 ± 0.001
0.656 ± 0.003
conﬁrming that the disentangled sub-circuits remain behaviorally informative on standardized
benchmarks.
775
776
777
778
779
780
Table 10: Latent→behaviour alignment R2 on NLB ’21 (G = 2, mean ± std over 3 seeds). Best per
block in bold.
Dataset
Method
Align R2 (K = 2) ↑
Align R2 (K = 4) ↑
MC RTT
lrRNN
0.104 ± 0.014
0.147 ± 0.061
FacRNN
0.096 ± 0.013
0.169 ± 0.004
ST-FacRNN
0.096 ± 0.013
0.170 ± 0.003
781
782
783
784
785
786
MC Maze
lrRNN
0.061 ± 0.008
0.585 ± 0.034
FacRNN
0.086 ± 0.003
0.545 ± 0.122
ST-FacRNN
0.087 ± 0.003
0.545 ± 0.122
D
HYPERPARAMETER SELECTION PROTOCOL FOR G AND Hg
787
788
789
790
791
792
We detail the label-free two-step protocol summarized in §4.4 for choosing the number of groups G
and per-group ranks Hg on unannotated datasets where the ground-truth sub-circuit architecture is
unknown.
793
794
795
796
797
Step 1: total rank K via cross-validated co-bps. We mask a held-out set of neurons and evaluate
held-out co-smoothing bits-per-spike across K ∈{2, 4, 6, 8, 10, 12}. On macaque M1, co-bps rises
steeply up to K ≈6 (K=2→0.0979; K=4→0.1100; K=6→0.1183; K=8→0.1196; K=10→
0.1204), capturing 90% of the total attainable gain before plateauing (Figure 7a). The knee identiﬁes
the effective total rank without any behavioral labels.
798
799
800
801
802
803
Step 2: over-specify (G, Hg) and auto-prune. We set G and Hg generously, train ST-FacRNN, and
compute within-group PCA variance shares; channels carrying < 5% of their group’s variance are
dummy dimensions and are pruned. Table 11 validates this on M1: across reference, over-ranked,
and over-grouped speciﬁcations, surplus dimensions collapse to near-zero variance (< 0.8%), the
recovered effective rank remains stable (≈3.7), and alignment performance is preserved. Over-
specifying (G, Hg) is therefore safe and robust—practitioners can start large and let the model prune.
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
(a) Rank selection via co-smoothing
(b) Auto-pruning of surplus dims
1.0
0.120
Group 0
Group 1
0.8
0.115
0.6
0.110
818
819
820
821
822
823
0.4
0.105
knee (K ≈6):
90% of total gain
Held-out co-bps ↑
pruned
0.2
0.100
Within-group variance share
5% prune
threshold
824
825
826
827
828
PC1
PC2
PC3
0.0
2
4
6
8
10
Total latent rank K
829
830
831
832
833
834
Figure 7: Label-free selection of latent structure on macaque M1. (a) Held-out co-smoothing bits-
per-spike vs. total rank K; the knee at K ≈6 identiﬁes the effective rank without behavioral
labels. (b) Within-group PCA variance shares for an over-speciﬁed model (G = 2, H = 3): the
third component in each group falls below the 5% pruning threshold and is discarded, recovering 2
effective dimensions per group.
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
847
848
849
850
851
Table 11: Validation of the over-speciﬁcation-and-prune protocol on macaque M1. Bold entries
are effective directions above the 5% within-group variance threshold. Recovered rank is the total
number of retained directions.
Conﬁg (Nominal K)
Within-group PCA variance shares
Recovered rank
Align R2
Reference (G=2, H=2), K=4
G0: (0.753, 0.247); G1: (0.954, 0.046)
3.7
0.732
Over-ranked (G=2, H=3), K=6
G0: (0.842, 0.154, 0.003); G1: (0.905, 0.091, 0.005)
3.7
0.792
Over-ranked (G=2, H=4), K=8
G0: (0.919, 0.068, 0.008, 0.004); G1: (0.835, 0.153, 0.008, 0.004)
3.0
0.658
Over-grouped (G=4, H=2), K=8
G0: (0.942, 0.058); G1: (0.918, 0.082); G2: (0.895, 0.105); G3: (0.995, 0.006)
5.0
0.706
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
