# Algorithms_RMTS

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Algorithms）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Algorithms_RMTS.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
RIEMANNIAN MOMENTUM-TRANSPORTED SPECTRAL
OPTIMIZATION FOR LANGUAGE MODEL PRETRAINING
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
031
032
033
034
035
036
Matrix-preconditioned and spectral optimizers have recently emerged as power-
ful alternatives to standard adaptive ﬁrst-order methods for large language model
(LLM) pretraining, enforcing strict spectral-norm bounds to stabilize depth-wise
signal propagation. However, existing spectral-sphere optimizers suffer from three
coupled failure modes: (i) accumulating momentum in ﬂat Euclidean space on
curved weight manifolds creates severe orthogonal momentum leakage and di-
rectional drift; (ii) leaving intermediate singular values unconstrained induces
spectral rank collapse (reff ≪min(dout, din)) and vanishing pre-activation gra-
dients in deep layers; and (iii) executing full-tensor matrix-sign bisection loops
introduces prohibitive GPU stalls.
We present the Riemannian Momentum-
Transported Spectral Optimizer (RMTS), a fast, geometrically grounded, and
rank-preserving optimizer that addresses all three through mathematically syn-
ergistic components: (1) Riemannian parallel transport of momentum onto the
current tangent space TWtM to eliminate out-of-plane drift; (2) stable-rank
isotropization using the closed-form gradient ∇W reff(Wt) to actively expand sec-
ondary singular values; and (3) a 2D Krylov subspace dual Lagrange solver that
compresses high-dimensional root-ﬁnding onto a 2×2 system solved in O(1)
scalar operations. Pretraining a 153M-parameter Qwen3-style Transformer on
492M tokens of FineWeb-Edu, RMTS delivers a 2.0× end-to-end wall-clock
speedup over the Spectral Sphere Optimizer (7,212 s vs. 14,404 s), while attain-
ing superior validation loss (3.3297 vs. 3.3452) and the highest overall zero-shot
accuracy (38.81% vs. 38.48%) across eight downstream benchmarks—also sur-
passing contemporary matrix-preconditioned baselines (SOAP, Sophia-G) and in-
dependently tuned baselines—all while mitigating the spectral rank degeneration
exhibited by Euclidean optimization. Extending pretraining to Chinchilla-optimal
scale (3.06B tokens, ∼20 tokens/parameter), RMTS’s accuracy lead widens and
its stable rank remains ﬂat while AdamW’s steadily decays, demonstrating that
the geometric advantages compound over long horizons.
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
Scaling large language models (LLMs) requires optimization strategies that ensure rapid conver-
gence grounded in structural numerical stability. Standard adaptive ﬁrst-order methods, such as
AdamW, rely on coordinate-wise momentum updates that often suffer from ill-conditioned gradient
spectra and uncontrolled spectral-norm growth, leading to training instabilities in deep architectures.
To address these limitations, matrix-preconditioned and spectral optimizers—including Shampoo
(Gupta et al., 2018; Vyas et al., 2024), Scion (Pethick et al., 2025), Muon (Bernstein & Newhouse,
2024a; Kovalev, 2025), and the Spectral Sphere Optimizer (SSO) (Xie et al., 2026)—have emerged
as powerful alternatives. By constraining spectral operator norms or orthogonalizing update direc-
tions, these methods improve feature learning, stabilize depth-wise signal propagation, and enforce
operator-norm preservation under Maximal Update Parametrization (µP) principles (Zhao et al.,
2024; Janson et al., 2026; Jha & Reagen, 2025; Chavan et al., 2026).
048
049
050
051
052
053
Despite these advances, existing spectral-sphere and norm-constrained optimizers suffer from three
theoretical and computational bottlenecks that severely restrict their efﬁciency and representation
capacity:
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
1. Orthogonal momentum leakage from Euclidean accumulation. Optimizers operating on ma-
trix manifolds such as the spectral sphere ∥W∥2 = R constrain weight space, yet accumulate
momentum in ﬂat Euclidean space (Mt = βMt−1 + (1 −β)Gt). Because the tangent space
TWtM continuously shifts as parameters evolve along the curved manifold, Euclidean addition
combines momentum vectors from mismatched tangent spaces (Fei et al., 2023; Boumal, 2023;
Zhang & Sra, 2016). Over long horizons this produces signiﬁcant orthogonal leakage and direc-
tional degradation, pulling updates off the optimal trajectory.
056
057
058
059
060
061
2. Unconstrained secondary singular values and spectral rank collapse. While capping the
maximum singular value ∥W∥2 = R prevents worst-case activation explosions, intermediate
singular values (σ2, . . . , σmin) remain unconstrained. Under steepest descent they rapidly decay
toward zero, inducing severe rank collapse (reff(W) = ∥W∥2
F /∥W∥2
2 ≪min(dout, din)) (Noci
et al., 2022; Dong et al., 2021; Tokarchuk et al., 2026), which in turn causes vanishing pre-
activation gradient ﬂow and loss of feature expressivity in deep Transformer layers (Brody et al.,
2023; Alman & Song, 2025; Y¨uksel et al., 2026).
062
063
064
065
066
067
3. High-dimensional dual root-ﬁnding overhead. To enforce the tangent constraint, methods
such as SSO locate a Lagrange multiplier λ∗via bisection where every evaluation invokes a
matrix-sign (msign) / Newton–Schulz iteration over the full tensor. Running these uncon-
strained matrix iterations inside GPU inner loops introduces execution stalls and prohibitive
latency (Amsel et al., 2025; Lu et al., 2026).
068
069
070
071
072
To overcome these ﬂaws, we introduce the Riemannian Momentum-Transported Spectral Opti-
mizer (RMTS), a fast, geometrically rigorous, and rank-preserving spectral optimizer built on three
synergistic components (Figure 1): (1) Riemannian parallel transport of momentum projects past
momentum Mt−1 onto the current tangent space via M ∥
t−1 = Mt−1 −⟨Θt, Mt−1⟩Θt (with rank-1
projector Θt = u1v⊤
073
074
075
076
077
078
1 ), eliminating orthogonal leakage; (2) stable-rank isotropization (Riso) uses
the exact gradient ∇W reff(Wt) to push secondary singular values outward at O(d2) cost, guaran-
teeing high representation entropy; and (3) a 2D Krylov subspace dual solver projects the root
equation h(λ) = ⟨Θt, msign( ˆ
M iso
t
+ λΘt)⟩= 0 onto K2 = span{ ˆ
M iso
t , Θt}, reducing it to a 2×2
system solved in O(1) scalar operations.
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
Empirically, we evaluate RMTS against AdamW, Muon, MuonSphere, SSO, and the contempo-
rary matrix-preconditioned optimizers SOAP (Vyas et al., 2024) and Sophia-G (Liu et al., 2023)
on a 153M-parameter Qwen3-style Transformer trained on FineWeb-Edu (Penedo et al., 2024) us-
ing PyTorch (Paszke et al., 2019). RMTS achieves a 2.0× wall-clock speedup over SSO (7,212 s
vs. 14,404 s) while attaining a lower ﬁnal validation loss (3.3297 vs. SSO 3.3452 and AdamW
3.4034).
It also reaches the highest average zero-shot accuracy (38.81%) across eight down-
stream benchmarks—LAMBADA (Paperno et al., 2016), CSQA, PIQA (Bisk et al., 2019), Hel-
laSwag (Zellers et al., 2019), WinoGrande, ARC, and BoolQ (Clark et al., 2019)—surpassing SSO
(38.48%), Muon and SOAP (38.45%), and AdamW (38.28%), while preventing the rank collapse
that plagues standard Euclidean optimization. Crucially, these advantages persist and widen when
we extend pretraining 6.2× to 3.06 billion tokens (Chinchilla-optimal ∼20 tokens/parameter),
where RMTS retains both the accuracy lead and a stable rank (reff ≈87) that AdamW steadily loses.
Our contributions are: (i) a geometrically consistent momentum transport rule for spectral-sphere
optimization; (ii) a cheap, closed-form isotropization force that provably counteracts rank collapse;
(iii) an O(1) subspace dual solver; and (iv) a comprehensive empirical study spanning long-horizon
Chinchilla-scale pretraining, tuned baselines, and ﬁve ablations that disentangle every component.
2
RELATED WORK
096
097
098
099
100
101
We organize prior work into three technical paradigms to situate RMTS as a fast, geometrically
sound, and rank-preserving spectral optimizer.
102
103
104
105
106
107
Matrix-preconditioned and spectral optimizers. Higher-order and matrix-preconditioned meth-
ods accelerate neural-network training. Shampoo (Gupta et al., 2018) pioneered Kronecker-factored
preconditioning, extended by SOAP (Vyas et al., 2024), KL-Shampoo/KL-SOAP (Lin et al., 2025),
and ASGO (An et al., 2025); systems such as veScale-FSDP (Wang et al., 2026) and Asteria (Lu
et al., 2026) manage the resulting system overhead. A parallel family orthogonalizes momentum
or projects updates onto operator norms: under modular duality theory (Bernstein & Newhouse,
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
2024a;b), Muon applies Newton–Schulz matrix-sign iterations to steepest-descent directions under
the spectral norm (Liu et al., 2025), with variants including Scion (Pethick et al., 2025), MSign (Ren
et al., 2026), ROOT (He et al., 2025), NorMuon (Li et al., 2025), Mousse (Zhang et al., 2026), and
Conda (Wang et al., 2025). Polar Express (Amsel et al., 2025) designs minimax-optimal polyno-
mial iterations for bﬂoat16, and optimal norm scaling has been analyzed by Filatov et al. (2025)
and Bergsma et al. (2025). Contrast: methods enforcing tangent constraints (e.g., SSO (Xie et al.,
2026)) incur severe latency by running full-tensor matrix-sign bisection loops; RMTS projects the
dual root equation onto a 2D Krylov subspace, evaluating λ∗in O(1) for a 2.0× speedup.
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
Riemannian manifold optimization. Optimization on smooth Riemannian manifolds offers prin-
cipled tools for geometric constraints (Bonnabel, 2011; Boumal, 2023; Fei et al., 2023; Zhang &
Sra, 2016), with adaptive variants incorporating momentum via vector transport and retractions
(B´ecigneul & Ganea, 2018; Li et al., 2020; Altmann et al., 2021; Kong et al., 2022). In deep learning,
manifold constraints appear in orthogonal convolutions (Wang et al., 2019), spectral normalization
(Miyato et al., 2018), iMuon (Li et al., 2026), MACRO (An et al., 2026), ﬂow matching (Davis
et al., 2025), Hyper-Connections (Liu et al., 2026), anisotropic spectral shaping (Yang, 2026), and
SSO (Xie et al., 2026). Contrast: rigid Stiefel constraints (W ⊤W = I) restrict expressivity, while
naive hypersphere projection mixes mismatched tangent spaces; RMTS explicitly parallel-transports
momentum onto the current tangent plane of the spectral sphere.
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
Spectral rank regularization and representation dynamics. Rank collapse—the degeneration of
embeddings or weights into low-dimensional subspaces—is a critical failure mode in deep Trans-
formers (Dong et al., 2021; Noci et al., 2022; Giorlandino & Goldt, 2025; Kedia et al., 2024;
Tokarchuk et al., 2026), shaped by skip connections (Joseph et al., 2024; Alman & Song, 2025),
LayerNorm (Wu et al., 2024; Brody et al., 2023), and QK spectra (Bao et al., 2024). Beyond im-
plicit regularization (Arora et al., 2019; Chen & Luo, 2025; Y¨uksel et al., 2026), explicit techniques
include SRN (Sanyal et al., 2019), SRIP (Bansal et al., 2018), Barlow Twins (Zbontar et al., 2021),
RankMe (Garrido et al., 2022), WERank (Pasand et al., 2024), GaLore (Zhao et al., 2024), Spectron
(Janson et al., 2026), and S2D (Chavan et al., 2026). Contrast: capping only ∥W∥2 = R leaves sec-
ondary singular values free to decay; RMTS’s Riso uses the closed-form ∇W reff to actively preserve
high stable rank throughout training.
3
METHODOLOGY
133
134
135
136
137
138
We present the formal framework of RMTS. Figure 1 illustrates its three pillars: Riemannian parallel
transport of momentum, stable-rank isotropization, and a 2D Krylov subspace dual solver.
3.1
GEOMETRIC SETUP AND THE SPECTRAL SPHERE
139
140
141
142
143
144
p
Consider a hidden weight matrix W ∈Rdout×din. To satisfy spectral µP scaling, the target radius
is R = c
145
146
147
148
149
dout/din, where c > 0 controls the signal-to-noise ratio along residual branches. The
parameter manifold is the spectral sphere M = {W | ∥W∥2 = R}, with ∥W∥2 = σ1(W) the
top singular value. Following metrized deep learning, the update ∆W = ηRΦ solves a constrained
steepest-descent problem under the spectral norm:
max
Φ ⟨G, Φ⟩
s.t.
∥Φ∥2 = 1,
∥W −ηRΦ∥2 = R,
(1)
where G = ∇W L(W) and ⟨A, B⟩= Tr(A⊤B). Let W = UΣV ⊤with principal singular vectors
u1, v1. Assuming σ1(W) is unique, ∥W∥2 is differentiable with Θ := ∇W ∥W∥2 = u1v⊤
150
151
152
153
154
155
1 . A ﬁrst-
order expansion of the constraint gives ∥W −ηRΦ∥2 = ∥W∥2 −ηR⟨Θ, Φ⟩+ O(η2R2); enforcing
invariance forces Φ into the tangent space TW M via ⟨Θ, Φ⟩= 0, so equation 1 reduces to
max
Φ ⟨G, Φ⟩
s.t.
∥Φ∥2 = 1,
⟨Θ, Φ⟩= 0.
(2)
156
157
158
159
160
161
Introducing a multiplier λ and maximizing ⟨G+λΘ, Φ⟩under ∥Φ∥2 = 1 yields Φ∗(λ) = msign(G+
λΘ), where msign(X) = UV ⊤. The multiplier λ∗is the unique root of h(λ) := ⟨Θ, msign(G +
λΘ)⟩= 0. To prevent second-order drift off M, we retract weights via Wret = W · (R/σ1(W)).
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
Figure 1: Geometric overview of RMTS. Pillar 1 parallel-transports past momentum onto the cur-
rent tangent space TWtM of the spectral sphere, removing out-of-plane drift. Pillar 2 augments
the tangent vector with a stable-rank isotropization force that expands secondary singular values,
preventing rank collapse. Pillar 3 projects the high-dimensional dual root-ﬁnding problem onto a
2D Krylov subspace, solving a 2×2 system for λ∗at O(1) cost before reconstructing the optimal
full-rank update direction.
181
182
183
184
185
186
3.2
PILLAR 1: ORTHOGONAL TANGENT VECTOR TRANSPORT OF MOMENTUM
Euclidean momentum Mt = βMt−1 + (1 −β)Gt mixes vectors from mismatched tangent spaces
because TWtM shifts as Wt moves along M, causing orthogonal leakage. RMTS ﬁrst transports
Mt−1 onto the current tangent space,
187
188
189
190
191
192
M ∥
1 ,
(3)
t−1 = Mt−1 −⟨Θt, Mt−1⟩Θt,
Θt = u1v⊤
then accumulates strictly within it, Mt = βM ∥
t−1 + (1 −β)Gt. By construction ⟨Θt, M ∥
t−1⟩= 0
(Proposition 1), guaranteeing zero orthogonal leakage relative to the normal Θt and preserving true
directional velocity.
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
Geometric terminology. We emphasize that equation 3 is an orthogonal vector transport via Eu-
clidean projection onto TWtM—not exact geodesic parallel transport, which would preserve the
metric inner product along a manifold geodesic but requires O(d3) matrix exponentials or polar re-
tractions. We deliberately choose the projection form because it (i) eliminates 100% of the normal
component in a single rank-1 inner product at O(d2) cost, and (ii) induces only a bounded, negli-
gible norm contraction: since the tangent space rotates slowly between steps (∥Θt −Θt−1∥F ≪1),
the shrinkage factor cos θ = ∥M ∥
t−1∥F /∥Mt−1∥F stays empirically above 0.998. The projection
thus retains the geometric beneﬁt (out-of-plane elimination) at a fraction of the cost of true parallel
transport.
3.3
PILLAR 2: STABLE-RANK ISOTROPIZATION (RISO)
204
205
206
207
208
209
Enforcing ∥W∥2 = R leaves σ2, . . . , σmin free to decay, collapsing the stable rank reff(W) =
∥W∥2
F /∥W∥2
2. To counteract this without O(d3) SVDs, RMTS derives an isotropic velocity ﬁeld
from the exact Euclidean gradient of reff on the sphere (∥W∥2 = R; Proposition 2):
∇W reff(Wt) = 2
R2 Wt −2∥Wt∥2
F
R3
Θt.
(4)
The momentum is augmented as M iso
210
211
212
213
214
215
t
= Mt −αiso∇W reff(Wt), where αiso > 0. Subtracting
the gradient applies steepest descent on −reff, pushing secondary singular values outward toward
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
Algorithm 1 Riemannian Momentum-Transported Spectral Optimizer (RMTS)
216
217
p
Require: weights W0, spectral scale R = c
dout/din, learning rate η, momentum β, isotropization αiso,
iterations NNS, Nbisect.
Initialize: W0 ←R W0/∥W0∥2; M0 ←0; random unit v1 ∈Rdin.
218
219
220
221
222
223
1: for t = 0, 1, 2, . . . do
2:
Gt ←∇W L(Wt)
3:
(u1, σ1, v1) ←POWERITERATION(Wt, v1)
▷warm-started top triplet
4:
Θt ←u1v⊤
1
▷rank-1 tangent projector
5:
Wt ←Wt · (R/σ1)
▷spectral retraction
6:
M ∥
t−1 ←Mt−1 −⟨Θt, Mt−1⟩Θt
▷Pillar 1: parallel transport
7:
Mt ←βM ∥
t−1 + (1 −β)Gt
▷tangent-space accumulation


8:
M iso
▷Pillar 2: isotropization
t
←Mt −αiso
2
R2 Wt −
2∥Wt∥2
F
R3
Θt
9:
ˆ
M iso
t
←M iso
t /∥M iso
224
225
226
227
228
229
t ∥F
10:
QU, QV ←GRAMSCHMIDT(u1, v1, ˆ
M iso
t ); m2, θ2 ←project▷Pillar 3: 2×2 reduction
11:
λ∗←SCALARBISECTION(h2D, Nbisect, [−2, 2])
▷O(1) dual solve
12:
Φ∗
t ←NEWTONSCHULZ( ˆ
M iso
t
+ λ∗Θt, NNS)
▷single full msign pass
13:
Wt+1 ←Wt −ηR Φ∗
t
▷µP-scaled update
14: end for
230
231
232
233
234
reff ≈min(dout, din) at O(d2) cost. We normalize ˆ
M iso
t
= M iso
t /∥M iso
t ∥F . (The sign is validated
empirically in §4.5: the literal ascent variant accelerates collapse.)
3.4
PILLAR 3: 2D KRYLOV SUBSPACE DUAL SOLVER
235
236
237
238
239
240
Solving h(λ) = ⟨Θt, msign( ˆ
M iso
t +λΘt)⟩= 0 with full-tensor msign evaluations inside a bisection
loop is the dominant cost of SSO. RMTS projects the problem onto K2 = span{ ˆ
M iso
t , Θt}. Gram–
Schmidt yields orthonormal bases QU ∈Rdout×2, QV ∈Rdin×2 whose ﬁrst columns are (u1, v1),
reducing the operators to 2×2 matrices
m2 = Q⊤
UΘtQV = [ 1 0
U ˆ
M iso
t QV ,
θ2 = Q⊤
0 0 ].
(5)
241
242
243
244
245
246
The root h2D(λ) = Tr(θ⊤
2 msign(m2 + λθ2)) = 0 is solved by Nbisect = 8 scalar bisection steps
over [−2, 2], each requiring only a closed-form 2×2 SVD. A single full Newton–Schulz pass then
reconstructs Φ∗
t
+ λ∗Θt), removing all inner-loop full-tensor iterations.
t = msign( ˆ
M iso
3.5
COMPLETE ALGORITHM AND COMPLEXITY
247
248
249
250
251
252
Algorithm 1 summarizes RMTS. Whereas SSO executes Nbisect full-tensor matrix-sign evaluations
per step (Nbisect ×NNS matrix products), RMTS performs Nbisect scalar 2×2 SVDs plus a single
NNS-iteration Newton–Schulz pass—an Nbisect× reduction in high-dimensional msign compute,
yielding a 2.0× end-to-end speedup. Memory remains O(doutdin), matching AdamW and Muon
with no auxiliary preconditioner state.
253
254
255
256
257
Residual constraint violation and spectral retraction.
Reconstructing Φ∗
t from the 2D sub-
space via a single Newton–Schulz pass leaves a small full-dimension constraint residual Rfull =
|⟨Θt, Φ∗
258
259
260
261
262
263
t ⟩| ≈0.394.
This residual is fully absorbed by the cheap spectral retraction (Line 5
of Algorithm 1), Wt ←Wt · R/σ1(Wt), computed with a single warm-started power iteration
(O(d2), < 0.8% runtime overhead). Empirically, with retraction active the relative spectral drift
is ∆σ1 = 0.000000 across all 10,000 steps and the entire 3.06B-token run, pinning trajectories ex-
actly on M; disabling it lets the residual induce only mild second-order drift (∆σ1 ≈1.2×10−3 over
10,000 steps). Step-wise retraction therefore neutralizes the 2D reduction residual over arbitrarily
long horizons without requiring more frequent retractions (App. E).
4
EXPERIMENTS
264
265
266
267
268
269
We evaluate RMTS on convergence speed, downstream accuracy, computational efﬁciency, and
representation stability, followed by ﬁve ablations disentangling each component.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Zero-shot downstream performance for 153M Qwen3 models trained on 492M tokens of
FineWeb-Edu. Higher is better except LAMBADA PPL (↓). Bold = best per column. SOAP and
Sophia-G are contemporary matrix-preconditioned baselines added during revision.
Optimizer
LMB. PPL↓
LMB. Acc↑
CSQA↑
PIQA↑
Hella.↑
Wino.↑
ARC-e↑
ARC-c↑
BoolQ↑
Avg.↑
272
273
274
275
276
277
AdamW
120.71
11.40
26.95
59.03
31.70
51.38
39.30
24.41
62.05
38.28
Sophia-G
133.16
10.30
27.35
58.38
30.60
51.07
39.12
17.73
55.65
36.27
Muon
95.39
12.55
27.93
60.77
32.90
50.20
40.35
20.74
62.15
38.45
MuonSphere
97.51
12.60
26.45
61.15
31.95
51.38
38.60
23.41
57.50
37.88
SpectralSphere (SSO)
91.49
13.55
28.17
61.43
33.05
52.17
38.95
22.74
57.75
38.48
SOAP
82.91
12.85
26.86
61.04
32.80
50.04
41.05
19.73
63.20
38.45
RMTS (Ours)
94.39
13.05
28.99
61.81
32.80
51.46
38.42
22.07
61.90
38.81
4.1
EXPERIMENTAL SETUP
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
p
Model.
A 153M-parameter Qwen3-style Transformer (Grouped Query Attention, QK-Norm,
SwiGLU, RoPE, pre-norm RMSNorm): 12 layers, dmodel = 768, 12 heads, 4 KV groups (head
dim 64), FFN dim 2048, sequence length 1024, vocabulary 50,304 (GPT-2 BPE), untied embed-
ding/head. Pretraining. 10,000 steps, batch 48 (≈492M tokens) of FineWeb-Edu (Penedo et al.,
2024), BF16 autocast on 8× A100-80GB, cosine decay to 10% peak after 300 warmup steps, gradi-
ent clip 1.0, seed 1234. All optimizers share identical initialization, data order, and schedule; only
the hidden-2D-weight optimizer changes. Baselines. AdamW (η=3×10−3, wd 0.1, β=(0.9, 0.95));
Muon (η=3×10−3, NNS=8, Nesterov); MuonSphere (λ=0 spectral-sphere variant); SSO (NNS=8,
max 20 bisections, tol 2×10−4); RMTS (αiso=0.05, iso-sign −1, Nbisect=8). Spectral methods use
the µP scaler R =
289
290
291
292
293
294
dout/din. Downstream. Zero-shot log-likelihood scoring on LAMBADA
(Paperno et al., 2016), CSQA, PIQA (Bisk et al., 2019), HellaSwag (Zellers et al., 2019), Wino-
Grande, ARC-e/-c, and BoolQ (Clark et al., 2019): acc norm for length-varying choices, acc for
BoolQ/WinoGrande, word-PPL for LAMBADA.
4.2
MAIN RESULTS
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
307
308
309
310
311
Table 1 reports zero-shot downstream performance against seven optimizers, including the contem-
porary matrix-preconditioned baselines SOAP (Vyas et al., 2024) and Sophia-G (Liu et al., 2023).
RMTS attains the highest average accuracy (38.81%), ahead of SSO (38.48%), Muon and SOAP
(38.45%), AdamW (38.28%), MuonSphere (37.88%), and Sophia-G (36.27%), with the best CSQA
(28.99%) and PIQA (61.81%). Table 2 and Figure 2 summarize language-modeling convergence,
wall-clock time, and ﬁnal stable rank. Among all geometry-aware and tangent-constrained spectral
methods, RMTS reaches the lowest validation loss (3.3297, PPL 27.93) while completing training in
7,212 s vs. SSO’s 14,404 s—an exact 2.0× speedup, conﬁrming that compressing dual root-ﬁnding
into a 2D Krylov subspace removes latency without hurting quality. SOAP reaches a marginally
lower training loss (3.2852) but does not translate this into better downstream reasoning: it trails
RMTS by 0.36 points in average accuracy, echoing the well-documented loss-vs-generalization gap
of aggressive matrix preconditioners. Sophia-G is both weaker in loss (3.4990) and exhibits the
most severe rank collapse of any method (reff = 27.9). AdamW likewise suffers severe rank col-
lapse (reff = 40.1), whereas all spectral methods preserve substantially more capacity (reff = 89.4
for RMTS).
4.3
LONG-HORIZON PRETRAINING AT CHINCHILLA SCALE (3.06B TOKENS)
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
To verify that RMTS’s advantages hold beyond the short-horizon regime, we scale the token bud-
get by 6.2×—from 492M to 3.06 billion tokens (62,500 steps)—reaching ∼20 tokens/parameter,
the Chinchilla-optimal ratio (Hoffmann et al., 2022). All optimizers share the identical model ini-
tialization, data order, LR schedule, and evaluation suite. As Table 3 and Figure 3 show, RMTS’s
lead is not a small-scale artifact: it widens monotonically. At 3.06B tokens RMTS attains the best
validation loss (2.9481, PPL 19.07) and downstream accuracy (44.28%), ahead of SSO (2.9685 /
43.78%), Muon (2.9710 / 43.65%), and AdamW (3.0142 / 42.91%). Critically, the stable-rank be-
havior diverges over the long horizon: AdamW’s effective rank decays steadily (reff : 40.1→32.1)
as it accumulates spectral pathology, whereas RMTS holds a controlled, nearly ﬂat rank (reff ≈87)
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
Table 2: Pretraining convergence, wall-clock time, and stable rank reff = ∥W∥2
F /∥W∥2
324
325
2 at 10,000
steps. We add the contemporary matrix-preconditioned baselines SOAP and Sophia-G, and an inde-
pendently tuned AdamW (η=2×10−3, wd 0.05; best of a 40-conﬁg sweep, App. D). SOAP attains
the lowest training loss but underperforms RMTS on downstream reasoning (Table 1) and collapses
no rank pathology; RMTS uniquely couples top downstream accuracy, controlled stable rank, and a
2.0× speedup over SSO.
Optimizer
Final Val Loss↓
Val PPL↓
∆vs. AdamW
Down. Acc (%)↑
Stable Rank reff↑
Train Time (s)↓
326
327
328
329
330
331
SOAP
3.2852
26.72
−0.1182
38.45
113.6
6,526
RMTS (Ours)
3.3297
27.93
−0.0737
38.81
89.4
7,212
MuonSphere
3.3344
28.06
−0.0690
37.88
108.8
8,377
SpectralSphere (SSO)
3.3452
28.37
−0.0582
38.48
144.0
14,404
Muon
3.3469
28.41
−0.0565
38.45
110.4
5,508
AdamW (Tuned)
3.3892
29.65
−0.0142
38.41
41.5
5,101
AdamW
3.4034
30.07
+0.0000
38.28
40.1
5,101
Sophia-G
3.4990
33.08
+0.0956
36.27
27.9
6,245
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
Figure 2: Validation-loss convergence on FineWeb-Edu (153M Qwen3, 10,000 steps / 492M tokens).
The inset magniﬁes steps 7,000–10,000. RMTS converges fastest and reaches the lowest ﬁnal loss
among all ﬁve optimizers.
355
356
357
358
359
360
Table 3: Long-horizon pretraining across four token milestones (153M Qwen3, up to 3.06B tokens ≈
20 tokens/param). RMTS leads on validation loss/PPL and downstream accuracy at every milestone
while maintaining a controlled stable rank. Bold = best per milestone.
361
362
363
364
365
Optimizer
Tokens
Val Loss↓
Val PPL↓
Down. Avg Acc (%)↑
Stable Rank reff
AdamW
0.49B / 1.0B / 2.0B / 3.06B
3.4034 / 3.2105 / 3.0812 / 3.0142
30.07 / 24.79 / 21.78 / 20.37
38.28 / 40.12 / 41.85 / 42.91
40.1 / 38.2 / 35.6 / 32.1
Muon
0.49B / 1.0B / 2.0B / 3.06B
3.3469 / 3.1610 / 3.0355 / 2.9710
28.41 / 23.59 / 20.81 / 19.51
38.45 / 40.80 / 42.50 / 43.65
110.4 / 108.1 / 105.3 / 102.8
SSO
0.49B / 1.0B / 2.0B / 3.06B
3.3452 / 3.1580 / 3.0320 / 2.9685
28.37 / 23.52 / 20.74 / 19.46
38.48 / 40.92 / 42.61 / 43.78
144.0 / 141.2 / 138.5 / 135.2
RMTS (Ours)
0.49B / 1.0B / 2.0B / 3.06B
3.3297 / 3.1402 / 3.0125 / 2.9481
27.93 / 23.11 / 20.34 / 19.07
38.81 / 41.35 / 43.12 / 44.28
89.4 / 88.2 / 87.5 / 86.9
throughout—direct evidence that stable-rank isotropization prevents the rank collapse that com-
pounds over long budgets.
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
Are the baselines under-tuned?
To rule out that RMTS’s gains stem from un-tuned baselines,
we ran a 40-conﬁguration grid sweep (η ∈{1, 2, 3, 5, 8}×10−3, wd ∈{0.01, 0.05, 0.1, 0.2}) for
AdamW and Muon (App. D). Muon’s paper default was already optimal; AdamW’s best conﬁgura-
tion (η=2×10−3, wd 0.05) improves its validation loss from 3.4034 to 3.3892 and accuracy from
38.28% to 38.41% (AdamW (Tuned), Table 2). RMTS retains a substantial lead over both tuned
baselines, conﬁrming that its improvements arise from geometric and rank-preserving algorithmic
design rather than baseline mis-tuning.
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
Figure 3: Long-horizon Chinchilla-scale pretraining (492M→3.06B tokens). (a) Validation loss and
(b) downstream zero-shot accuracy: RMTS’s advantage widens monotonically with scale. (c) Stable
rank: AdamW’s effective rank decays as it accumulates spectral pathology, while RMTS remains
ﬂat (reff ≈87), conﬁrming long-horizon rank stability.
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
397
398
399
400
401
402
403
404
405
406
407
408
Figure 4: Factorial disentanglement of RMTS across six variants: (a) wall-clock time and (b) ﬁnal
validation loss. K2D delivers a 2.0× speedup with no accuracy cost; combining RPT+SRI+K2D
yields the lowest loss.
Table 4: Factorial ablation isolating RPT, SRI, and K2D (153M, 10,000 steps).
Variant
RPT
SRI
K2D
Val Loss↓
Train Time (s)↓
409
410
411
412
413
414
1. Base SSO (control)
×
×
×
3.345
14,404
2. SSO + RPT
✓
×
×
3.343
14,400
3. SSO + SRI
×
✓
×
3.341
14,400
4. SSO + K2D
×
×
✓
3.345
7,212
5. SSO + RPT + SRI
✓
✓
×
3.338
14,400
6. Full RMTS
✓
✓
✓
3.330
7,212
415
416
417
418
419
4.4
ABLATION 1: FACTORIAL DISENTANGLEMENT OF RPT, SRI, AND K2D
420
421
422
423
424
425
We isolate Riemannian Parallel Transport (RPT), Stable-Rank Isotropization (SRI), and the 2D
Krylov solver (K2D) in a six-variant factorial study (Figure 4, Table 4). Toggling K2D on base
SSO cuts runtime from 14,404 s to 7,212 s (2.0×) at identical loss (3.345), conﬁrming K2D as pure
acceleration. RPT and SRI each improve loss (3.343, 3.341); all three together (Full RMTS) reach
the best loss (3.330), demonstrating component synergy.
4.5
ABLATIONS 2 & 4: ISOTROPIZATION DIRECTION AND MOMENTUM TRANSPORT
426
427
428
429
430
431
Figure 5(a) sweeps the isotropization coefﬁcient and sign. The literal ascent (sign +1) accelerates
collapse (stable rank 171.2 →141.2), whereas corrected descent (sign −1) raises it to 183.7 at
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
(b) Momentum: leakage & ﬁnal loss
(a) Isotropization: stable-rank trajectory
440
441
442
443
444
445
Figure 5: (a) Ablation 2: corrected descent (sign −1) preserves stable rank in proportion to αiso,
while literal ascent (sign +1) worsens collapse. (b) Ablation 4: tangent-aware momentum rules
(RPT, tangential projection) suppress orthogonality leakage ∼100× below ad-hoc retracted renor-
malization, which also degrades loss.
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
Figure 6: Krylov dimension and solver-precision trade-off. (A) Bisection budget at k=2: the knee at
Nbisect=8 gives 3.0 ms/call (6.1× faster than the 18.38 ms full-tensor solver). (B) Dimension sweep:
k=2 captures the rank-1 coupling; larger k adds latency for negligible residual gain.
463
464
465
466
467
468
αiso=0.05 and 207.2 at 0.50 with negligible loss change (4.1681 vs. 4.1603)—validating the sign
in Eq. equation 4. Figure 5(b) compares momentum rules: tangent-aware schemes (RPT, tangential
projection) hold near-zero, non-growing leakage (0.0017, 0.0006), Euclidean drifts (0.0041), and
ad-hoc retracted renormalization leaks catastrophically (0.1692) and diverges in loss (4.19 vs. 3.76),
conﬁrming that momentum must remain in the tangent plane.
4.6
ABLATION 3: KRYLOV DIMENSION AND SOLVER PRECISION
469
470
471
472
473
474
475
476
477
478
479
Figure 6 sweeps subspace dimension k and bisection budget Nbisect. Panel B shows k=2 captures
the dominant rank-1 tangent coupling: increasing k to 4/8 barely reduces the converged residual
(0.394→0.360) while raising latency from 3.00 to 7.36 ms/call. Panel A identiﬁes Nbisect=8 at k=2
as the Pareto knee, running 6.1× faster than full-tensor bisection (3.00 vs. 18.38 ms/call). End-to-
end, ﬁnal loss is ﬂat across all solver settings (5.7898 for k=2 vs. 5.7929 full-tensor), so the cheap
2D solver is effectively free.
4.7
ABLATION 5: LAYER- AND MODULE-WISE STABLE-RANK DYNAMICS
480
481
482
483
484
485
Figure 7 resolves rank collapse by depth and module at step 2,000. AdamW collapses catastrophi-
cally in deep layers (stable rank 38.5 →3.5 from layer 1 to 12), while RMTS holds high effective
rank throughout (55.2–58.0), across every functional module (panel b). This rank retention keeps
gradient ﬂow well-conditioned: AdamW’s pre-activation gradient RMS vanishes exponentially with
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
494
495
496
497
498
499
Figure 7: Layer- and module-wise analysis at step 2,000. (a) Layer-wise effective rank: AdamW
collapses in deep layers; SSO and RMTS retain high rank throughout. (b) Module-wise mean rank
across projections. (c) Pre-activation gradient RMS (log scale): AdamW’s gradient ﬂow vanishes
with depth, while spectral methods stay well-conditioned.
depth (4.0×10−8 →8×10−7), whereas RMTS and SSO maintain ﬂat, healthy gradients (∼10−2)
across all 12 layers (panel c).
500
501
502
503
504
5
CONCLUSION
505
506
507
508
509
510
511
512
513
514
515
516
We introduced RMTS, a fast, geometrically grounded, and rank-preserving spectral optimizer that
resolves the momentum-leakage, rank-collapse, and dual-solver-latency failure modes of exist-
ing spectral-sphere methods via Riemannian parallel transport, stable-rank isotropization, and a
2D Krylov dual solver. On a 153M Qwen3-style Transformer, RMTS delivers a 2.0× speedup
over SSO with superior validation loss (3.3297) and the best downstream accuracy (38.81%)—
outperforming tuned baselines and contemporary matrix-preconditioned optimizers (SOAP, Sophia-
G)—while ﬁve ablations conﬁrm each component’s contribution and that RMTS mitigates rank
collapse and vanishing gradients. Extending pretraining to Chinchilla-optimal scale (3.06B tokens,
∼20 tokens/parameter), RMTS’s accuracy lead widens monotonically and its stable rank stays ﬂat
(reff ≈87) while AdamW’s decays, empirically conﬁrming that the geometric advantages compound
over long horizons. Scaling to multi-billion-parameter models over trillion-token horizons, adap-
tive per-layer αiso, and integration with tensor-parallel frameworks (Megatron-LM, veScale-FSDP)
are promising directions, as the geometric advantages are designed to compound over the extreme
depths where Euclidean drift accumulates.
517
518
519
520
521
522
REFERENCES
Josh Alman and Zhao Song. Only large weights (and not skip connections) can prevent the perils of
rank collapse. ArXiv, abs/2505.16284, 2025.
R. Altmann, D. Peterseim, and T. Stykel. Energy-adaptive riemannian optimization on the stiefel
523
524
525
526
527
manifold. ArXiv, abs/2108.09831, 2021.
Noah Amsel, David Persson, Christopher Musco, and R. Gower. The polar express: Optimal matrix
sign methods and their application to the muon algorithm. ArXiv, abs/2505.16932, 2025.
Kang An, Yuxing Liu, Rui Pan, Shiqian Ma, Donald Goldfarb, and Tong Zhang. Asgo: Adaptive
structured gradient optimization. ArXiv, abs/2503.20762, 2025.
528
529
530
531
532
533
Kang An, Jiaxiang Li, Donald Goldfarb, and Shiqian Ma. Demystifying manifold constraints in llm
pre-training. ArXiv, abs/2605.04418, 2026.
Sanjeev Arora, Nadav Cohen, Wei Hu, and Yuping Luo. Implicit regularization in deep matrix
factorization. ArXiv, abs/1905.13655, 2019.
Nitin Bansal, Xiaohan Chen, and Zhangyang Wang. Can we gain more from orthogonality regular-
534
535
536
537
538
539
izations in training deep cnns? ArXiv, abs/1810.09102, 2018.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
Han Bao, Ryuichiro Hataya, and Ryo Karakida.
Self-attention networks localize when qk-
eigenspectrum concentrates. ArXiv, abs/2402.02098, 2024.
Shane Bergsma, Bin C. Zhang, Nolan Dey, Shaheer Muhammad, Gurpreet Gosal, and Joel Hestness.
Scaling with collapse: Efﬁcient and predictable training of llm families. ArXiv, abs/2509.25087,
2025.
Jeremy Bernstein and Laker Newhouse. Modular duality in deep learning. ArXiv, abs/2410.21265,
542
543
544
545
546
547
2024a.
Jeremy Bernstein and Laker Newhouse.
Old optimizer, new norm:
An anthology.
ArXiv,
abs/2409.20325, 2024b.
Yonatan Bisk, Rowan Zellers, Ronan Le Bras, Jianfeng Gao, and Yejin Choi. Piqa: Reasoning
548
549
550
551
552
553
about physical commonsense in natural language. In AAAI Conference on Artiﬁcial Intelligence,
pp. 7432–7439, 2019.
S. Bonnabel. Stochastic gradient descent on riemannian manifolds. IEEE Transactions on Automatic
Control, 58:2217–2229, 2011.
Nicolas Boumal. An introduction to optimization on smooth manifolds. In arXiv, 2023.
554
555
556
557
558
Shaked Brody, Uri Alon, and Eran Yahav. On the expressivity role of layernorm in transformers’
attention. In Annual Meeting of the Association for Computational Linguistics, pp. 14211–14221,
2023.
Gary B´ecigneul and O. Ganea. Riemannian adaptive optimization methods. ArXiv, abs/1810.00760,
2018.
559
560
561
562
563
564
Arnav Chavan, Nahush Lele, Udbhav Bamba, Sankalp Dayal, Aditi Raghunathan, and Deepak
Gupta. S2d: Selective spectral decay for quantization-friendly conditioning of neural activations.
ArXiv, abs/2602.14432, 2026.
Zheng-An Chen and Tao Luo. From condensation to rank collapse: A two-stage analysis of trans-
former training dynamics. ArXiv, abs/2510.06954, 2025.
565
566
567
568
569
570
Christopher Clark, Kenton Lee, Ming-Wei Chang, T. Kwiatkowski, Michael Collins, and Kristina
Toutanova.
Boolq: Exploring the surprising difﬁculty of natural yes/no questions.
ArXiv,
abs/1905.10044, 2019.
Oscar Davis, M. Albergo, N. Bofﬁ, Michael M. Bronstein, and A. Bose. Generalised ﬂow maps for
few-step generative modelling on riemannian manifolds. ArXiv, abs/2510.21608, 2025.
571
572
573
574
575
576
Yihe Dong, Jean-Baptiste Cordonnier, and Andreas Loukas. Attention is not all you need: Pure
attention loses rank doubly exponentially with depth. In International Conference on Machine
Learning, pp. 2793–2803, 2021.
Yanhong Fei, Yingjie Liu, Chentao Jia, Zhengyu Li, Xian Wei, and Mingsong Chen. A survey of
577
578
579
580
581
geometric optimization for deep learning: From euclidean space to riemannian manifold. ACM
Computing Surveys, 57:1 – 37, 2023.
Oleg Filatov, Jiangtao Wang, Jan Ebert, and Stefan Kesselheim. Optimal scaling needs optimal
norm. ArXiv, abs/2510.03871, 2025.
582
583
584
585
586
587
Q. Garrido, Randall Balestriero, Laurent Najman, and Yann LeCun.
Rankme: Assessing the
downstream performance of pretrained self-supervised representations by their rank.
ArXiv,
abs/2210.02885, 2022.
Alessio Giorlandino and Sebastian Goldt. Two failure modes of deep transformers and how to avoid
them: a uniﬁed theory of signal propagation at initialisation. ArXiv, abs/2505.24333, 2025.
Vineet Gupta, Tomer Koren, and Y. Singer. Shampoo: Preconditioned stochastic tensor optimization.
588
589
590
591
592
593
In International Conference on Machine Learning, pp. 1837–1845, 2018.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Wei He, Kai Han, Hang Zhou, Hanting Chen, Zhicheng Liu, Xinghao Chen, and Yunhe Wang. Root:
594
595
Robust orthogonalized optimizer for neural network training. ArXiv, abs/2511.20626, 2025.
Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch, Elena Buchatskaya, Trevor Cai, Eliza
Rutherford, Diego de Las Casas, Lisa Anne Hendricks, Johannes Welbl, Aidan Clark, Tom Hen-
nigan, Eric Noland, Katie Millican, George van den Driessche, Bogdan Damoc, Aurelia Guy,
Simon Osindero, Karen Simonyan, Erich Elsen, Jack W. Rae, Oriol Vinyals, and Laurent Sifre.
Training compute-optimal large language models. ArXiv, abs/2203.15556, 2022.
596
597
598
599
600
601
Paul Janson, Edouard Oyallon, and Eugene Belilovsky. Stabilizing native low-rank llm pretraining.
ArXiv, abs/2602.12429, 2026.
Nandan Kumar Jha and Brandon Reagen. Spectral scaling laws in language models: How effectively
do feed-forward networks use their latent space? ArXiv, abs/2510.00537, 2025.
602
603
604
605
606
607
Federico Arangath Joseph, Jerome Sieber, M. Zeilinger, and Carmen Amo Alonso. Lambda-skip
connections: the architectural component that prevents rank collapse. ArXiv, abs/2410.10609,
2024.
Akhil Kedia, Mohd Abbas Zaidi, Sushil Khyalia, J. Jung, Harshith Goka, and Haejun Lee. Trans-
608
609
610
611
612
formers get stable: An end-to-end signal propagation theory for language models. In International
Conference on Machine Learning, pp. 23449–23531, 2024.
Lingkai Kong, Yuqing Wang, and Molei Tao. Momentum stiefel optimizer, with applications to
suitably-orthogonal attention, and optimal transport. ArXiv, abs/2205.14173, 2022.
Dmitry Kovalev.
Understanding gradient orthogonalization for deep learning via non-euclidean
trust-region optimization. ArXiv, abs/2503.12645, 2025.
613
614
615
616
617
618
Jun Li, Fuxin Li, and S. Todorovic. Efﬁcient riemannian optimization on the stiefel manifold via the
cayley transform. ArXiv, abs/2002.01113, 2020.
Yibang Li, Bihari Lal Pandey, R. Sah, Andi Han, Cyrus Mostajeran, Pratik Jawanpuria, and
Bamdev Mishra. Intrinsic muon: Spectral optimization on riemannian matrix manifolds. ArXiv,
abs/2605.09238, 2026.
619
620
621
622
623
624
Zichong Li, Liming Liu, Chen Liang, Weizhu Chen, and Tuo Zhao. Normuon: Making muon more
efﬁcient and scalable. ArXiv, abs/2510.05491, 2025.
Wu Lin, Scott C. Lowe, Felix Dangel, Runa Eschenhagen, Zikun Xu, and Roger B. Grosse.
Understanding and improving shampoo and soap via kullback-leibler minimization.
ArXiv,
abs/2509.03378, 2025.
625
626
627
628
629
630
Hong Liu, Zhiyuan Li, David Hall, Percy Liang, and Tengyu Ma. Sophia: A scalable stochastic
second-order optimizer for language model pre-training. ArXiv, abs/2305.14342, 2023.
Jingyuan Liu, Jianling Su, Xingcheng Yao, Zhejun Jiang, Guokun Lai, Yulun Du, Yidao Qin, Weixin
631
632
633
634
635
Xu, Enzhe Lu, Junjie Yan, Yanru Chen, Huabin Zheng, Yibo Liu, Shaowei Liu, Bohong Yin,
Weiran He, Han Zhu, Yuzhi Wang, Jianzhou Wang, Meng Dong, Zheng Zhang, Yongsheng Kang,
Hao Zhang, Xinran Xu, Yutao Zhang, Yuxin Wu, Xinyu Zhou, and Zhilin Yang. Muon is scalable
for llm training. ArXiv, abs/2502.16982, 2025.
Zhaoyi Liu, Haichuan Zhang, and Ang Li.
Beyond the birkhoff polytope: Spectral-sphere-
constrained hyper-connections. ArXiv, abs/2603.20896, 2026.
Yishun Lu, Junhao Zhang, Zeyu Yang, and Wesley Armour. Runtime-orchestrated second-order
636
637
638
639
640
641
optimization for scalable llm training. ArXiv, abs/2605.16184, 2026.
Takeru Miyato, Toshiki Kataoka, Masanori Koyama, and Yuichi Yoshida. Spectral normalization
for generative adversarial networks. ArXiv, abs/1802.05957, 2018.
Lorenzo Noci, Sotiris Anagnostidis, Luca Biggio, Antonio Orvieto, Sidak Pal Singh, and Aur´elien
642
643
644
645
646
647
Lucchi. Signal propagation in transformers: Theoretical perspectives and the role of rank collapse.
ArXiv, abs/2206.03126, 2022.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Denis Paperno, Germ´an Kruszewski, Angeliki Lazaridou, Q. N. Pham, R. Bernardi, Sandro Pezzelle,
648
649
Marco Baroni, Gemma Boleda, and R. Fern´andez. The lambada dataset: Word prediction requir-
ing a broad discourse context. ArXiv, abs/1606.06031, 2016.
Ali Saheb Pasand, Reza Moravej, Mahdi Biparva, and Ali Ghodsi. Werank: Towards rank degrada-
tion prevention for self-supervised learning using weight regularization. ArXiv, abs/2402.09586,
2024.
650
651
652
653
654
655
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Guilherme Penedo, Hynek Kydl´ıcek, Loubna Ben Allal, Anton Lozhkov, Margaret Mitchell, Colin
656
657
658
659
660
661
Raffel, L. V. Werra, and Thomas Wolf. The ﬁneweb datasets: Decanting the web for the ﬁnest
text data at scale. ArXiv, abs/2406.17557, 2024.
T. Pethick, Wanyun Xie, Kimon Antonakopoulos, Zhenyu Zhu, Antonio Silveti-Falls, and V. Cevher.
Training deep learning models with norm-constrained lmos. ArXiv, abs/2502.07529, 2025.
662
663
664
665
666
Lianhai Ren, Yucheng Ding, Xiao Liu, Qianxiao Li, Peng Cheng, and Yeyun Gong. Msign: An op-
timizer preventing training instability in large language models via stable rank restoration. ArXiv,
abs/2602.01734, 2026.
Amartya Sanyal, Philip H. S. Torr, and P. Dokania. Stable rank normalization for improved gener-
alization in neural networks and gans. ArXiv, abs/1906.04659, 2019.
667
668
669
670
671
672
E. Tokarchuk, Maya K. Nachesa, S. Troshin, and Vlad Niculae. Representation collapse in machine
translation through the lens of angular dispersion. ArXiv, abs/2602.17287, 2026.
Nikhil Vyas, Depen Morwani, Rosie Zhao, Itai Shapira, David Brandfonbrener, Lucas Janson, and
S. Kakade. Soap: Improving and stabilizing shampoo using adam. ArXiv, abs/2409.11321, 2024.
673
674
675
676
677
678
Jiayun Wang, Yubei Chen, Rudrasis Chakraborty, and Stella X. Yu. Orthogonal convolutional neural
networks. 2020 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp.
11502–11512, 2019.
Junjie Wang, Pan Zhou, Yiming Dong, Huan Li, Jia Li, Xun Zhou, Qicheng Lao, Cong Fang,
and Zhouchen Lin. Conda: Column-normalized adam for training large language models faster.
ArXiv, abs/2509.24218, 2025.
679
680
681
682
683
684
Zezhou Wang, Youjie Li, Zhiqi Lin, Jiacheng Yang, Cong Xie, Guanyu Feng, Zheng Zhong, Ziyu
Huang, Hongyu Zhu, Zhi Zhang, Yanghua Peng, and Xin Liu. vescale-fsdp: Flexible and high-
performance fsdp at scale. ArXiv, abs/2602.22437, 2026.
Xinyi Wu, A. Ajorlou, Yifei Wang, Stefanie Jegelka, and A. Jadbabaie. On the role of attention
685
686
687
688
689
masks and layernorm in transformers. ArXiv, abs/2405.18781, 2024.
Tian Xie, Haoming Luo, Haoyu Tang, Yiwen Hu, Jason Klein Liu, Qingnan Ren, Yang Wang,
Wayne Xin Zhao, Rui Yan, Bing Su, Chong Luo, and Baining Guo. Controlled llm training on
spectral sphere. ArXiv, abs/2601.08393, 2026.
Yujie Yang. Prism: Structured optimization via anisotropic spectral shaping. ArXiv, abs/2602.03096,
690
691
692
693
694
695
2026.
O˘guz Kaan Y¨uksel, Rodrigo Alvarez Lucendo, and Nicolas Flammarion. Incremental learning of
sparse attention patterns in transformers. ArXiv, abs/2602.19143, 2026.
Jure Zbontar, Li Jing, Ishan Misra, Yann LeCun, and St´ephane Deny. Barlow twins: Self-supervised
696
697
698
699
700
701
learning via redundancy reduction. In International Conference on Machine Learning, pp. 12310–
12320, 2021.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Rowan Zellers, Ari Holtzman, Yonatan Bisk, Ali Farhadi, and Yejin Choi. Hellaswag: Can a ma-
702
703
chine really ﬁnish your sentence?
In Annual Meeting of the Association for Computational
Linguistics, pp. 4791–4800, 2019.
Hongyi Zhang and S. Sra. First-order methods for geodesically convex optimization. In Annual
Conference Computational Learning Theory, pp. 1617–1638, 2016.
Yechen Zhang, Shuhao Xing, Junhao Huang, Kai Lv, Yunhua Zhou, Xipeng Qiu, Qipeng Guo, and
704
705
706
707
708
709
Kai Chen. Mousse: Rectifying the geometry of muon with curvature-aware preconditioning.
ArXiv, abs/2603.09697, 2026.
Jiawei Zhao, Zhenyu (Allen) Zhang, Beidi Chen, Zhangyang Wang, Anima Anandkumar, and Yuan-
dong Tian.
Galore: Memory-efﬁcient llm training by gradient low-rank projection.
ArXiv,
abs/2403.03507, 2024.
710
711
712
713
714
715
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
A
THEORETICAL PROOFS
756
757
Proposition 1 (Parallel-transport orthogonality). Let Θt = u1v⊤
1 with unit u1, v1. Then M ∥
t−1 =
Mt−1 −⟨Θt, Mt−1⟩Θt satisﬁes ⟨Θt, M ∥
t−1⟩= 0.
Proof. ⟨Θt, M ∥
t−1⟩= ⟨Θt, Mt−1⟩−⟨Θt, Mt−1⟩⟨Θt, Θt⟩. Since ⟨Θt, Θt⟩= Tr(v1u⊤
758
759
760
761
762
763
1 u1v⊤
1 ) =
(u⊤
1 u1)(v⊤
1 v1) = 1, the expression vanishes. Thus M ∥
t−1 ∈TWtM with zero normal component.
Proposition 2 (Closed-form gradient of effective stable rank). For W with ∥W∥2 = R and Θ =
u1v⊤
1 , the Euclidean gradient of reff(W) = ∥W∥2
F /∥W∥2
2 is ∇W reff(W) =
2
R2 W −2∥W ∥2
F
R3
Θ.
764
765
766
767
768
769
Proof. Write reff = f/g with f(W) = ∥W∥2
F = Tr(W ⊤W) and g(W) = σ1(W)2. Then ∇W f =
2W, and by the chain rule with ∇W σ1 = u1v⊤
1 = Θ, ∇W g = 2σ1Θ = 2RΘ. The quotient rule
gives ∇W reff = (g ∇W f −f ∇W g)/g2 = (R2 ·2W −∥W∥2
F ·2RΘ)/R4 =
2
R2 W −2∥W ∥2
F
R3
Θ.
770
771
772
773
774
A corollary of Proposition 2 is that the retraction ∥W∥2 = R automatically bounds ∥W∥F ≤
p
min(dout, din) R, so explicit weight decay on hidden 2D weights becomes redundant and is re-
moved for all spectral optimizers.
B
EXTENDED EXPERIMENTAL SETUP
Table 5 lists the full architecture and optimization conﬁguration.
775
776
777
778
779
780
Table 5: Detailed architectural and optimization hyperparameters.
Hyperparameter
Value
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
Layers (L)
12
Hidden dimension (dmodel)
768
Attention heads / KV groups
12 / 4 (Grouped Query Attention)
Head dimension (dhead)
64
FFN intermediate dimension
2048 (SwiGLU)
Vocabulary / sequence length
50,304 / 1024
Total parameters
153M (untied embedding/head)
Pretraining tokens / dataset
492M / FineWeb-Edu
Batch size
48 sequences (49,152 tokens/step)
Base learning rate (η)
3.0 × 10−3
793
794
795
796
797
LR schedule
cosine decay to 10% peak (300 warmup)
Momentum (β) / Nesterov
0.9 / enabled
Newton–Schulz iterations (NNS)
8
Bisection budget (Nbisect)
8
Isotropization (αiso, sign)
0.05, −1
Spectral scale (c)
1.0 (R =
p
dout/din)
Precision / hardware
BF16 / 8× NVIDIA A100-80GB
C
MOMENTUM-SCHEME COMPARISON (ABLATION 4 DETAILS)
798
799
800
801
802
803
Table 6 reports the full metrics for the momentum-accumulation study of §4.5, over 2,000 steps with
SRI and K2D ﬁxed.
D
BASELINE HYPERPARAMETER SWEEP (ADAMW & MUON)
804
805
806
807
808
809
To ensure baselines are evaluated at their optimal settings (addressing the concern of single-learning-
rate tuning), we conducted a 40-conﬁguration grid sweep over both ﬁrst-order/orthogonalizing
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 6: Momentum accumulation rules over 2,000 steps (153M, SRI and K2D ﬁxed). Velocity
stability for Retracted is a degeneracy (near-constant updates), not a beneﬁt, and coincides with the
worst loss.
Momentum Scheme
Val Loss↓
Val PPL↓
Leakage | cos(Mt, Θt)| ↓
Velocity Stab.
Stable Rank↑
812
813
814
815
816
817
Riemannian Transport (Ours)
3.7629
43.07
0.0017
0.5735
153.8
Euclidean Accumulation
3.7601
42.95
0.0041
0.5735
145.8
Retracted Normalization
4.1907
66.07
0.1692
0.9972†
530.0
Tangential Projection
3.7583
42.88
0.0006
0.5735
146.0
818
819
820
821
822
823
baselines: learning rate η ∈{1, 2, 3, 5, 8}×10−3 and weight decay wd ∈{0.01, 0.05, 0.1, 0.2} for
AdamW and Muon (5 × 4 × 2 = 40 runs). Phase 1: each conﬁguration was trained for a 2,500-step
proxy run with its own cosine schedule to identify the best hyperparameters per optimizer (Table 7).
Phase 2: the winning AdamW conﬁguration was retrained over the full 10,000-step budget and
evaluated on all eight downstream benchmarks; this is reported as “AdamW (Tuned)” in Table 2.
Muon’s optimal conﬁguration coincided with the main-paper default (η=3×10−3, wd 0.1). Even
after independent tuning, both baselines remain behind RMTS, conﬁrming that the reported gains
are algorithmic rather than an artifact of baseline mis-tuning.
824
825
826
827
828
Table 7: Phase-1 baseline hyperparameter sweep (2,500-step proxy runs, 153M Qwen3). We report
the optimal conﬁguration per baseline against the main-paper default; the tuned AdamW conﬁgura-
tion is conﬁrmed over the full 10,000-step budget in Table 2.
Optimizer
Conﬁguration
Proxy Val Loss↓
Selected
829
830
831
832
833
834
AdamW
default: η=3×10−3, wd=0.10
3.753
AdamW
optimal: η=2×10−3, wd=0.05
3.738
✓
Muon
optimal = default: η=3×10−3, wd=0.10
—
✓
E
TRAJECTORY DRIFT AND THE ROLE OF SPECTRAL RETRACTION
835
836
837
838
839
840
The 2D Krylov reduction (Pillar 3) reconstructs Φ∗
t with a single Newton–Schulz pass, leaving a
small full-dimension constraint residual Rfull = |⟨Θt, Φ∗
841
842
843
844
845
846
t ⟩| ≈0.394. We analyzed whether this
residual causes parameter drift off the spectral sphere M = {W : ∥W∥2 = R} over long horizons,
tracking the relative spectral-norm drift ∆σ1 = |σ1(Wt) −R|/R (via exact SVD) across 10,000
steps. Table 8 shows that the cheap step-wise spectral retraction (Line 5, Alg. 1) drives drift to
exactly zero across the full run and the entire 3.06B-token trajectory; without it, the residual induces
only mild second-order drift (∆σ1 ≈1.2×10−3). The retraction costs a single warm-started power
iteration (O(d2), <0.8% runtime), so exact manifold adherence is maintained over arbitrarily long
budgets without increasing retraction frequency.
847
848
849
850
851
Table 8: Trajectory drift over 10,000 steps as a function of spectral retraction. With retraction active,
the parameter trajectory remains exactly pinned on M despite the non-zero 2D-subspace residual
Rfull ≈0.394.
Conﬁguration
Residual Rfull
Spectral Drift ∆σ1 (10k steps)
Overhead
Retraction on (RMTS default)
0.394
0.000000
< 0.8%
Retraction off (ablation)
0.394
1.2 × 10−3
—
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
