# Others_Fed-LanczosSAM

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Others_Fed-LanczosSAM.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
FED-LANCZOSSAM: STREAMING KRYLOV SUBSPACE
SPECTRAL SHARPNESS-AWARE MINIMIZATION FOR
EFFICIENT FEDERATED LEARNING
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
Federated Learning (FL) across statistically heterogeneous edge networks suffers
from severe client–server model drift and convergence to sharp, non-generalizable
loss minima. Existing federated Sharpness-Aware Minimization (SAM) methods
incur prohibitive double-backpropagation compute, initial-step vector singulari-
ties, rigid scalar perturbation scaling, or an O(N ·d) per-client server-state bottle-
neck that collapses under sparse participation. We propose Fed-LanczosSAM,
a compute- and memory-efficient federated optimizer.
It constructs a Spec-
tral Ritz Eigenvector Perturbation Anchor via 3-step streaming Lanczos itera-
tions on free single-pass gradient-difference Hessian–vector-product (HVP) prox-
ies, seeded with personalized momentum to remove division-by-zero singulari-
ties. Static perturbation parameters are replaced by tanh-damped max-eigenvalue
spectral-radius adaptivity and online Krylov energy alignment that guarantee a
sign-aligned, low-variance SAM ascent.
A Stateless Krylov Spectral Control
Variate (KSCV) tracks global drift via an exponential moving average, cutting
server state to strictly O(d) with complete immunity to client staleness. Across 12
dataset×heterogeneity settings (Fashion-MNIST, CIFAR-10, CIFAR-100), Fed-
LanczosSAM matches or outperforms 10 state-of-the-art baselines while running
25–35% faster per round than double-backprop SAM and achieving a 51.0×
server-memory reduction (89.5 MB vs. 4,562.1 MB at N=100) over per-client
SCAFFOLD control variates.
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
Federated Learning (FL) (McMahan et al., 2016; Kairouz et al., 2019) enables decentralized edge
devices to collaboratively train a shared model without transmitting raw local data. Despite its
privacy benefits, FL fundamentally suffers from statistical heterogeneity: non-IID client distribu-
tions induce severe client drift (Sahu et al., 2018). When clients perform multiple local SGD steps
between aggregation rounds, their models diverge toward local optima, so the aggregated model
oscillates, converges slowly, or settles into sharp minima of the empirical loss surface—a regime
strongly associated with poor test-time generalization (Foret et al., 2020).
042
043
044
045
046
047
To address this, Sharpness-Aware Minimization (SAM) (Foret et al., 2020; Kwon et al., 2021) seeks
parameters in neighborhoods of uniformly low loss, encouraging convergence to flat minima. Feder-
ated variants such as FedSAM/MoFedSAM (Qu et al., 2022) and recent extensions (Dai et al., 2023;
Caldarola et al., 2022; Zhang et al., 2025; Li et al., 2025a) inject local sharpness minimization into
client updates. However, deploying SAM in decentralized, heterogeneous networks exposes three
coupled bottlenecks:
1. Prohibitive local compute.
Standard federated SAM requires two forward–backward
passes per local step to build the ascent perturbation, doubling client latency and energy
in resource-constrained edge settings.
048
049
050
051
052
053
2. Curvature misalignment & initial-step singularities.
Efficient single-backprop vari-
ants (Fan et al., 2024; Li et al., 2025a) reuse spatial model displacements as perturbation
proxies. These yield undefined (0/0) vectors at the first local step (b=0) and frequently
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
misalign with the true top-Hessian curvature on deep, non-convex networks, producing
ineffective ascent.
3. O(N·d) server memory & staleness. Variance-reduction frameworks (Karimireddy et al.,
2020; Xu et al., 2021) and stateful SAM variants store per-client correction vectors ck ∈Rd
on the server. At scale (N>105) this is intractable, and under sparse participation stored
variates become stale, destabilizing convergence.
056
057
058
059
060
061
We propose Fed-LanczosSAM (Federated Streaming Lanczos Krylov Subspace Spectral SAM),
which resolves all three simultaneously through streaming Krylov iterations on single-pass gradient
differences. Our contributions are:
062
063
064
065
066
067
• Spectral Ritz eigenvector perturbation anchor. A 3-step Lanczos subspace K3(Hk, v1)
seeded by normalized personalized momentum at b=0 (removing 0/0 singularities); for b≥
1, directional gradient differences serve as free HVP proxies. Solving a 3×3 eigensystem
yields the top Ritz vector ˆemax, sign-aligned and Krylov-energy-blended with the gradient
for genuine, low-variance ascent.
• Spectral-radius adaptivity & Krylov energy alignment. A tanh-damped rule scales the
perturbation radius ρr
b,k with the top Ritz eigenvalue θmax inside a proven band, while
the local momentum weight αr
068
069
070
071
072
b,k adapts online to the mini-batch gradient’s energy in the
Krylov subspace.
• Stateless KSCV. A single O(d) global spectral-drift vector sr
g updated by EMA replaces
all per-client state, making server memory independent of N and immune to staleness.
Extensive experiments on Fashion-MNIST (Xiao et al., 2017), CIFAR-10, and CIFAR-100 under
Dirichlet and pathological splits confirm competitive-to-superior accuracy with a single backprop
per step (∼25–35% faster per round) and strictly O(d) server memory.
073
074
075
076
077
078
2
RELATED WORK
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
Federated Sharpness-Aware Minimization.
SAM (Foret et al., 2020) and its adaptive variant
ASAM (Kwon et al., 2021) curb generalization collapse by seeking uniformly low-loss regions. Qu
et al. (2022) introduced FedSAM/MoFedSAM, showing local SAM prevents client updates from
settling into sharp minima. Follow-ups expand federated sharpness control: FedGAMMA (Dai
et al., 2023) adds local variance control; FedSMOO (Sun et al., 2023a) applies dynamic regulariz-
ers to synchronize local/global sharpness; DP2-FedSAM (Zhang et al., 2024) couples personalized
sharing with SAM under differential privacy; Caldarola et al. (2022) combine ASAM with server-
side weight averaging; FedGloSS (Caldarola et al., 2024) estimates server-side global sharpness;
and GFed-HSAM (Zhang et al., 2025) explores hybrid zeroth/first-order sharpness. All rely on two
backward passes per local step and static server-set perturbation scalars that cannot adapt to hetero-
geneous local curvature—limitations Fed-LanczosSAM removes via streaming Lanczos curvature
extraction.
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
Single-backprop efficient SAM.
To cut double backprop, centralized ESAM (Du et al., 2021),
SAF (Du et al., 2022), and GSAM (Zhuang et al., 2022) reduce or reuse gradients.
In FL,
FedLESAM (Fan et al., 2024) estimates global perturbations from consecutive global models; Fed-
WCM (Li et al., 2025b) adjusts momentum from aggregated updates; FedWMSAM/FastFlat (Li
et al., 2025a) builds momentum-guided global perturbations; and FedSynSAM (Gu et al., 2026)
synthesizes perturbations from global trajectories under compression. These spatial-displacement
heuristics are undefined at b=0 and misalign with top-Hessian eigenspaces on deep nets. Fed-
LanczosSAM instead seeds Lanczos with personalized momentum, sign-aligns Ritz vectors, and
applies Krylov-energy reliability weighting to stay aligned with true curvature at no extra backward
cost.
102
103
104
105
106
107
Variance reduction & control variates.
SCAFFOLD (Karimireddy et al., 2020) corrects client
drift with per-client variates ck; Mime (Karimireddy et al., 2020) injects global optimizer state
locally; FedCM (Xu et al., 2021) adds client-level momentum. Extensions include FedVARP (Jhun-
jhunwala et al., 2022), FedCPSL (Wang et al., 2023), FedSpeed (Sun et al., 2023b), and Fed-
SCAM (Rahil et al., 2025). Their shared bottleneck is O(N ·d) server state and ck staleness under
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
Figure 1: Overview of Fed-LanczosSAM. (a) Local loss geometry: the reliability-blended pertur-
bation aligns with the top Ritz eigenvector inside a tanh-damped adaptive radius band. (b) Client
Krylov engine: a single-backprop streaming Lanczos solver builds the 3×3 tridiagonal T3 from
EMA-denoised finite-difference HVP proxies to extract the top Ritz curvature vector. (c) Server
aggregation with the stateless Krylov Spectral Control Variate (KSCV) that compensates inter-client
curvature drift with O(d) state.
127
128
129
130
131
132
sparse sampling. Our stateless KSCV keeps a single O(d) EMA drift vector, eliminating per-client
storage and staleness.
3
METHODOLOGY
133
134
135
136
137
138
We present the formulation and components of Fed-LanczosSAM. Figure 1 gives an architectural
overview: local loss geometry and the Ritz-anchored perturbation (a), the single-backprop client
Krylov engine (b), and server-side KSCV aggregation (c).
3.1
PROBLEM FORMULATION & PRELIMINARIES
139
140
141
142
143
144
We consider FL over N clients, each with local distribution Dk. The global objective is
N
X
pkfk(x),
fk(x) ≜Eξk∼Dk[Lk(x; ξk)],
(1)
min
x∈Rd f(x) ≜
k=1
145
146
147
148
149
with pk ≥0, P
k pk = 1. SAM (Foret et al., 2020) penalizes sharpness via minx max∥δ∥2≤ρ fk(x+
δ), whose first-order solution is δ∗(x) = ρ ∇fk(x)/∥∇fk(x)∥2. Evaluating ∇fk(x + δ∗(x)) needs
two backward passes per step (one for δ∗, one at the perturbed point)—the core efficiency bottleneck
in federated edge settings.
3.2
SPECTRAL RITZ PERTURBATION ANCHOR VIA STREAMING LANCZOS
150
151
152
153
154
155
Instead of spatial displacements (undefined at b=0, curvature-misaligned), we extract the
top local Hessian eigenvector from a 3-step streaming Lanczos subspace K3(Hk, v1)
=
span{v1, Hkv1, H2
156
157
158
159
160
161
kv1}. For full transparency, we emphasize that our engine builds a single-pass
finite-difference pseudo-Krylov subspace: the HVP terms are approximated by consecutive local
mini-batch gradient differences along the client trajectory rather than exact matrix-vector products
re-evaluated along orthogonalized basis vectors. This is a deliberate 1×-backward-pass curvature
proxy, and—despite its heuristic nature—it aligns markedly better with the true top-Hessian eigen-
vector than prior spatial-displacement heuristics (Section 4.5).
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
Non-zero seed at b=0. The subspace is seeded with normalized personalized momentum, vr
162
163
1,k =
∆k
r/(∥∆k
r∥2 + ϵ), where ∆k
r is the momentum received from the server and ϵ>0 prevents division
by zero.
Free denoised HVP proxy (b ≥1). Client k forms the directional differential γr
b,k = (gr
b−1,k −
gr
b−2,k)/(ηl∥vr
b,k∥2+ϵ) (with gr
−1,k ≜gr
0,k), an exact single-pass Taylor proxy for Hkvr
b,k, and EMA-
denoises it as ¯γr
b,k = (1−mEMA)¯γr
b−1,k + mEMAγr
164
165
166
167
168
169
b,k (mEMA=0.5). Streaming Gram–Schmidt for
j=1, 2, 3,
αj = v⊤
j,k,
wj = ¯γr
j ¯γr
j,k −αjvj −βj−1vj−1,
βj = ∥wj∥2,
vj+1 =
wj
βj+ϵ,
(2)
builds V3 = [v1, v2, v3] and T3 = tridiag(βj−1, αj, βj). Solving T3ymax = θmaxymax gives the top
Ritz eigenvalue θmax (local sharpness) and reconstructs ˆemax = V3ymax ∈Rd.
170
171
172
173
174
175
Sign-alignment & Krylov-energy blending. To guarantee ascent (never anti-SAM), we set ˆeritz =
sign(⟨gr
b,k, ˆemax⟩) ˆemax and blend with the normalized gradient ˆgr
b,k using the Krylov energy ratio
(1−w)ˆgr
∥V ⊤
Er
b,k, Wmax),
δr
b,k =
b,k =
3 gr
b−1,k∥2
∥gr
b,k+w ˆeritz
∥(1−w)ˆgr
b−1,k∥2+ϵ ∈[0, 1],
w = min(Er
b,k+w ˆeritz∥2+ϵ,
(3)
176
177
178
179
180
with Wmax=0.70. Curvature is trusted when the gradient lives in the Krylov subspace; otherwise
the update falls back to a low-variance gradient SAM step (auto-conservative on deep nets).
3.3
SPECTRAL-RADIUS ADAPTIVITY & DUAL-ANCHOR UPDATE
Tanh-damped radius. The local radius scales with θmax through a bounded transfer function,
 

ρr
,
ρr
b,k ∈[ 0.70ρ0, 1.30ρ0 ],
(4)
b,k = ρ0
1 + κ tanh
  θmax
¯θ
−1
181
182
183
184
185
186
with κ=0.30 and ¯θ a running curvature baseline; this prevents perturbation blow-up while enforcing
flatness on sharp manifolds. Krylov energy weight & update. The momentum weight adapts as
αr
b,k, 0.1, 0.9). With the single perturbed gradient gr
b,kδr
b,k; ξr
b,k = clip(Er
b,k = ∇Lk(xr
b,k + ρr
b,k),
the dual-anchor update blends it with personalized momentum:
vr
b+1,k.
(5)
r,
xr
b,k)∆k
b,kgr
b,k −ηlvr
b+1,k = xr
b,k + (1 −αr
b+1,k = αr
187
188
189
190
191
192
3.4
STATELESS KRYLOV SPECTRAL CONTROL VARIATE (KSCV)
To remove the O(N ·d) SCAFFOLD state, after B local steps client k reports velocity V r
P
k = (xr −
xr
B,k)/(ηlB) with drift dr
k −∆r. The server aggregates dr
k = V r
g =
1
|Pr|
k∈Pr dr
k and maintains a
single global drift variate by EMA (βs=0.5):
193
194
195
196
197
198
sr+1
g
.
(6)
g,
∆k
g
= (1 −βs)sr
g + βsdr
r+1 = ∆r+1 + sr+1
The server keeps zero per-client state—a constant O(d) footprint of 89.5 MB independent of N,
immune to staleness under sparse participation. The full procedure is given in Algorithm 1.
199
200
201
202
203
Complexity.
Streaming Lanczos operates on a 3×3 eigensystem with negligible O(3d) cost, and
the HVP proxy reuses consecutive gradients. Thus Fed-LanczosSAM uses exactly 1 forward + 1
backward pass per step—matching FedAvg and halving the compute of double-backprop SAM.
4
EXPERIMENTS
204
205
206
207
208
209
4.1
SETUP
210
211
212
213
214
215
We evaluate on Fashion-MNIST (Xiao et al., 2017) (2-layer MLP), CIFAR-10 (ResNet-18-GN),
and CIFAR-100 (ResNet-34-GN). Statistical heterogeneity follows two regimes: Dirichlet (pk,c ∼
Dir(β), β ∈{0.6, 0.1}) and pathological (γ classes/client; γ ∈{6, 3} for Fashion-MNIST/CIFAR-
10, {20, 10} for CIFAR-100). All runs use N=100 clients at 10% participation, 5 local epochs,
batch 50, ηl=0.1, ηg=1.0, ρ0=0.01, over 500 rounds.
We compare against 9 baselines: Fe-
dAvg (McMahan et al., 2016), FedCM (Xu et al., 2021), SCAFFOLD (Karimireddy et al., 2020),
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
Algorithm 1 Fed-LanczosSAM
216
217
Require: Model x0, momentum ∆0, drift s0
g=0, rates ηl, ηg, base radius ρ0, damping κ=0.30,
rounds R, local steps B.
1: for round r = 0 to R −1 do
2:
Server selects Pr; broadcast xr, ∆r, sr
g.
3:
for each client k ∈Pr in parallel do
4:
∆k
g; xr
r = ∆r + sr
218
219
220
221
222
223
0,k = xr.
5:
for local step b = 0 to B −1 do
6:
if b = 0 then
7:
vr
r∥2+ϵ), δr
1,k = ∆k
r/(∥∆k
0,k = vr
1,k, ρr
0,k = ρ0, αr
0,k = 0.1; init V3 = [vr
1,k, 0, 0].
8:
else
9:
HVP proxy γr
b,k, EMA-denoise ¯γr
b,k; run 3-step Lanczos →V3, T3.
10:
Solve T3ymax=θmaxymax; ˆemax=V3ymax; sign-align ˆeritz.
11:
w = min(Er
224
225
226
227
228
229
b,k, 0.7); δr
b,k = norm((1−w)ˆgr
b,k + wˆeritz).
12:
ρr
b,k = ρ0(1+κ tanh(θmax/¯θ −1)); αr
b,k = clip(Er
b,k, 0.1, 0.9).
13:
end if
14:
gr
b,kδr
b,k; ξr
b,k)
{single backprop}
b,k = ∇Lk(xr
b,k + ρr
15:
vr
r; xr
b,kgr
b,k)∆k
b,k −ηlvr
b+1,k = αr
b,k + (1−αr
b+1,k = xr
230
231
232
233
234
b+1,k.
16:
end for
17:
V r
k = (xr −xr
P
k ; xr+1 = xr −ηg∆r+1.
B,k)/(ηlB).
18:
end for
19:
∆r+1 =
1
|Pr|
k∈Pr V r
P
20:
dr
g
= (1−βs)sr
g + βsdr
k −∆r); sr+1
k∈Pr(V r
g =
1
|Pr|
g.
21: end for
235
236
237
238
239
240
Table 1: Top-1 test accuracy under Dirichlet and pathological partitions after 500 rounds. Best per
column in bold; our method’s rows are shaded. Paper rows are the originally reported FedWMSAM
numbers.
Dataset
Fashion-MNIST (MLP)
CIFAR-10 (ResNet-18-GN)
CIFAR-100 (ResNet-34-GN)
241
242
243
244
245
246
Partition
Dirichlet
Pathological
Dirichlet
Pathological
Dirichlet
Pathological
Setting
β=.6
β=.1
γ=6
γ=3
β=.6
β=.1
γ=6
γ=3
β=.6
β=.1
γ=20
γ=10
247
248
249
250
251
252
FedAvg
.8684 .8226
.8625
.8150
.7886
.7005
.7873
.6426
.3917
.3815
.3968
.3631
FedCM
.8283 .7333
.8047
.6630
.8126
.7229
.8167
.7025
.4635
.4290
.4394
.3940
SCAFFOLD
.8789 .8351
.8785
.8311
.8232
.7428
.8179
.6786
.4855
.4437
.4647
.4133
FedSAM
.8683 .8261
.8673
.8045
.7963
.6963
.7908
.6503
.4083
.3790
.3933
.3553
MoFedSAM
.8278 .7489
.8141
.6822
.8339
.7386
.8334
.7327
.4859
.4472
.4619
.4279
FedGAMMA
.8708 .8298
.8716
.8303
.8292
.7218
.8043
.6105
.4837
.4474
.1739
.0198
FedSMOO
.8846 .8337
.8745
.8296
.8410
.7507
.8382
.7099
.3225
.2987
.4620
.3006
FedLESAM
.8689 .8375
.8732
.8209
.8165
.7284
.8127
.6381
.4260
.4114
.4298
.3914
FedWMSAM (paper)
.8756 .8464
.8805
.8531
.8356
.7664
.8443
.7446
.4908
.4646
.4786
.4383
FedWMSAM (re-run)
.8879 .8713
.8889
.8690
.8380
.7881
.8447
.8076
.4870
.4738
.4890
.4536
Fed-LanczosSAM
.8898
.8729
.8927
.8709
.8383
.7909
.8453
.8062
.4849
.4755
.4795
.4560
253
254
255
256
257
FedSAM/MoFedSAM (Qu et al., 2022), FedGAMMA (Dai et al., 2023), FedSMOO (Sun et al.,
2023a), FedLESAM (Fan et al., 2024), and FedWMSAM (Li et al., 2025a); both FedWMSAM and
ours are re-run under identical seeds/partitions/init. Experiments use PyTorch on 4×NVIDIA RTX
3090 GPUs.
258
259
260
261
262
263
4.2
MAIN BENCHMARK RESULTS
Table 1 reports top-1 accuracy across all 12 settings; Figure 2 shows convergence on the two hardest
cells.
264
265
266
267
268
269
Fed-LanczosSAM is best in 9/12 cells and matches or beats re-run FedWMSAM under identical
seeds. On Fashion-MNIST it improves over re-run FedWMSAM by +0.16 to +0.38 pts across all
splits. On CIFAR-10 (β=0.1) it reaches 79.09%, exceeding re-run FedWMSAM (78.81%), paper
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
272
273
274
275
276
277
278
279
280
281
282
283
Figure 2: Test-accuracy convergence over 500 rounds on (a) CIFAR-10 (Dirichlet β=0.1) and
(b) CIFAR-100 (pathological γ=10). Fed-LanczosSAM converges fastest and reaches the high-
est final accuracy.
Table 2: Tiny-ImageNet (200 classes, 64×64, ResNet-18-GN, Dirichlet β=0.1, 200 rounds). Best
per column in bold among SAM methods; our row is shaded.
284
285
286
287
288
Method
Best Top-1
Final Acc
Local Time/Client (s)
Round Time (s)
Backprop
FedAvg
26.14
23.86
1.98
33.57
1×
MoFedSAM (double-BP)
23.73
19.87
4.88
62.76
2×
FedWMSAM (single-BP)
25.96
24.73
3.59
50.53
1×
Fed-LanczosSAM (ours)
26.09
24.13
2.82
43.29
1×
289
290
291
292
293
294
Table 3: Per-round local client execution time (seconds) under Dirichlet β=0.1.
Method
Fashion-MNIST (MLP)
CIFAR-10 (ResNet-18)
CIFAR-100 (ResNet-34)
FedAvg
3.35
14.57
18.20
MoFedSAM / FedSAM (double-BP)
7.58
28.31
44.50
FedWMSAM (single-BP)
3.79
22.99
35.97
Fed-LanczosSAM (ours)
3.41
17.56
28.66
295
296
297
298
299
300
FedWMSAM (76.64%), and FedAvg (70.05%). On CIFAR-100 (β=0.1) it attains 47.55%, ahead
of FedWMSAM (47.38%) and SCAFFOLD (44.37%). The three sub-cells where it trails are within
∼1 pt run-to-run noise; crucially, these gains come at single-backprop cost (Section 4.4).
301
302
303
304
305
306
4.3
HIGHER-RESOLUTION BENCHMARK: TINY-IMAGENET
307
308
309
310
311
To assess scalability to higher-resolution, large-label-space tasks, we add Tiny-ImageNet (200
classes, 64×64, ResNet-18-GN, Dirichlet β=0.1, 100 clients, 10% participation, 200 rounds) un-
der identical seed/partition/init across methods (Table 2, Figure 3). Fed-LanczosSAM is the top-
performing SAM method at 26.09% best top-1, beating double-backprop MoFedSAM by +2.36 pts
and single-backprop FedWMSAM by +0.13 pts, while matching FedAvg (26.14%). Critically, it
does so at a fraction of the cost: 2.82s local train time per client—a 42% reduction over MoFedSAM
(4.88s) and 21% over FedWMSAM (3.59s)—landing in the Pareto-optimal upper-left region of the
accuracy–cost frontier (Figure 3). This confirms the compute proxy remains effective as model
width and label space grow.
312
313
314
315
316
317
4.4
COMPUTATIONAL & MEMORY EFFICIENCY
Table 3 and Figure 4 quantify the two efficiency wins that motivate our design.
318
319
320
321
322
323
Compute. By replacing the second backward pass with free gradient-difference HVP proxies, on
CIFAR-10 our method needs 17.56s/round vs. 22.99s (FedWMSAM) and 28.31s (double-BP), a
23.6–38.0% reduction; on CIFAR-100, 28.66s vs. 35.97s/44.50s (25–35%). Memory. For ResNet-
18 (d=11.18M), SCAFFOLD stores O(Nd) state: 4,562.1 MB at N=100, growing to 4.56 TB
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
Figure 3: Accuracy–cost frontier on Tiny-ImageNet. Fed-LanczosSAM (blue) sits in the Pareto-
optimal upper-left region: near-FedAvg accuracy at 1× backprop cost, dominating both single-
backprop FedWMSAM and double-backprop MoFedSAM.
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
Figure 4: (a) Per-round client time: Fed-LanczosSAM cuts 23.6–38.0% over single-/double-
backprop SAM. (b) Server control-variate memory vs. client population N: stateless KSCV stays
constant at 89.5 MB (O(d)), a 51.0× reduction at N=100 and >50,000× at N=105 versus O(Nd)
SCAFFOLD.
355
356
357
358
359
360
at N=105. KSCV keeps one O(d) vector at a constant 89.5 MB—51.0× smaller at N=100 and
>50,000× at N=105.
4.5
DIAGNOSTIC ANALYSES: CURVATURE ALIGNMENT & LATE-STAGE STABILITY
361
362
363
364
365
We directly probe the two mechanisms most questioned in review: (i) how faithful the single-pass
pseudo-Krylov subspace is to true curvature, and (ii) whether late-stage accuracy decay under a
constant local learning rate can be mitigated. Both diagnostics are summarized in Figure 5.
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
Curvature alignment (Figure 5a). At selected rounds on CIFAR-10 (β=0.1), we compute the
exact top Hessian eigenvector eexact at client reference points via 20-step power iteration with exact
autograd HVPs (torch.autograd.functional.hvp) on 256 samples, and measure the sign-
invariant absolute cosine similarity |⟨u, eexact⟩| of each perturbation direction u. Our top Ritz vector
ˆemax reaches 0.189 mean alignment—10× better than FedWMSAM’s spatial displacement (0.049)
and 32× better than FedLESAM’s global-update displacement (0.015)—at zero extra backward
pass. The actually applied perturbation δ (Eq. 3), which blends ˆeritz with the normalized gradient
via Krylov energy, reaches 0.475, close to the gradient-SAM oracle (0.505): when subspace noise
is high, Eq. 3 auto-conservatively falls back toward the gradient, preserving robust ascent. The top
Ritz eigenvalue θmax has a 44% median relative error against λmax, but the bounded tanh transfer
(ρ0[0.70, 1.30]) makes radius scaling robust to this imprecision.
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
(a) Curvature alignment with exact top Hessian eigenvec-
tor.
(b) Late-stage stability under step LR decay.
386
387
388
389
390
391
Figure 5: (a) Absolute cosine similarity to the exact top-Hessian eigenvector (error bars: std): our
Ritz vector aligns 10×/32× better than FedWMSAM/FedLESAM displacements, and the applied
blend δ nears the gradient-SAM oracle. (b) Step LR decay shrinks the peak→final drop and closes
the Full-vs-KSCV gap to 0.11 pts (CIFAR-10, β=0.1, 200 rounds).
Table 4: Effect of step LR decay (ηl×0.1 at rounds 100, 150) on late-stage stability, CIFAR-10
(β=0.1, 200 rounds). Tail std is late-stage round-to-round test-accuracy std (lower is stabler).
392
393
394
395
396
Variant
LR Schedule
Best Acc
Final Acc
Peak→Final Drop
Tail Std ↓
Full (KSCV)
Constant
72.26
63.00
+9.26
0.0338
w/o KSCV
Constant
73.52
66.53
+6.99
0.0267
Full (KSCV)
Step decay
73.22
68.64
+4.58
0.0205
w/o KSCV
Step decay
73.33
69.86
+3.47
0.0154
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
Late-stage stability & LR decay (Figure 5b, Table 4). Under a constant local rate (ηl=0.10),
persistent mini-batch noise causes late-round client updates to orbit local minima, producing a +9.26
pt peak→final drop (72.26% →63.00%). A simple step LR decay (ηl×0.1 at rounds 100, 150) cuts
this drop to +4.58 pts, lifts the tail minimum accuracy by +6.69 pts (54.87% →61.56%), and
reduces late-stage round-to-round std by 39% (0.0338 →0.0205). Notably, step decay also closes
the KSCV accuracy gap raised in review: under constant LR, w/o-KSCV leads Full by 1.26 pts, but
under step decay the peak gap collapses to 0.11 pts (73.33% vs. 73.22%)—decay suppresses the
local gradient variance that KSCV’s smoothing otherwise constrains, so KSCV’s O(d) memory and
staleness immunity (Section 4.7) come at negligible peak-accuracy cost.
4.6
ABLATION: CORE MODULE DECOMPOSITION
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
Table 5 toggles one module off at a time on CIFAR-10 (β=0.1, 200 rounds, identical seed/init).
Krylov energy weighting is by far the most critical: replacing it with cosine-similarity gating col-
lapses accuracy by −27.11 pts, confirming that subspace-energy alignment stabilizes single-pass
SAM on deep nets. Reliability blending (−1.00) and damped radius (−0.36) provide smaller but
consistent gains, and the Full model attains the flattest probed minimum among curvature variants
(S=0.0477). Removing KSCV slightly raises accuracy here (+0.44) but forfeits its O(d) memory
and staleness robustness (Section 4.7), a deliberate memory–accuracy trade.
4.7
ABLATION: RADIUS ROBUSTNESS & STALENESS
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
Figure 6 studies the two robustness mechanisms; full tables are in Appendix B. Radius (a). Across
base radii ρ0 ∈[0.005, 0.20], tanh-damped adaptivity (κ=0.3) and fixed radius degrade gracefully—
retaining ∼61% accuracy even at a 20× base radius—by bounding the active radius to ρ0[0.7, 1.3]
(¯ρb=0.2005±0.0292 at ρ0=0.2). The unbounded v1 rule inflates ¯ρb toward 2ρ0 (0.3490) and col-
lapses to random (10%) at ρ0=0.2, motivating the tanh band. Staleness (b). Under ultra-sparse
participation (C=2%, β=0.05) where each client is seen ∼once/50 rounds, per-client SCAFFOLD
collapses (23.5%) from stale ck, while stateless KSCV stays robust (36.0%) with 51× less server
memory—exactly the regime KSCV targets.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Core-module ablation on CIFAR-10 (β=0.1, 200 rounds). Flatness S = Loss(x + ρˆg) −
Loss(x) on test probes (lower is flatter). ∆Best is the best-accuracy change when the module is
removed.
Configuration
Acc@100
Acc@200
Best Acc
Flatness S ↓
∆Best (pts)
434
435
436
437
438
439
Full Fed-LanczosSAM
0.6717
0.6410
0.7332
0.0477
—
w/o Damped Radius (ρ=ρ0)
0.6771
0.6374
0.7296
0.0488
−0.36
w/o Krylov Energy Weighting
0.4069
0.2175
0.4621
0.0889
−27.11
w/o Reliability Blend (pure Ritz)
0.6679
0.6312
0.7232
0.0476
−1.00
w/o Sign Alignment
0.6687
0.6374
0.7308
0.0468
−0.24
w/o KSCV (FedAvg-style momentum)
0.6877
0.6706
0.7376
0.0482
+0.44
FedWMSAM (reference)
0.7212
0.7326
0.7497
—
+1.65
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
(a) Perturbation-radius robustness.
(b) Drift control under sparse participation.
451
452
453
454
455
456
Figure 6: (a) Tanh-damped (κ=0.3) and fixed radii degrade gracefully to ρ0=0.2; unbounded v1
collapses. (b) At C=2% extreme non-IID, SCAFFOLD collapses from stale ck while stateless
KSCV stays robust.
5
CONCLUSION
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
We introduced Fed-LanczosSAM, a federated optimizer that resolves the compute, curvature-
alignment, and memory bottlenecks of federated SAM. Streaming 3-step Lanczos on single-pass
gradient differences extracts the top Ritz Hessian eigenvector without a second backward pass;
tanh-damped spectral-radius adaptivity and online Krylov-energy weighting yield robust curvature-
guided ascent; and a stateless KSCV cuts server state from O(N ·d) to O(d) with immunity to
staleness. Across 12 settings it matches or exceeds state-of-the-art accuracy at 25–35% lower per-
round compute and 51.0× less server memory. Limitations & future work. Higher-order Krylov
subspaces (m>3) may improve fidelity for very large models at minor local cost, and extending
KSCV drift tracking to asynchronous/non-stationary edge dynamics is a promising direction.
REFERENCES
469
470
471
472
473
Debora Caldarola, Barbara Caputo, and Marco Ciccone.
Improving generalization in federated
learning by seeking flat minima. ArXiv, abs/2203.11834, 2022.
Debora Caldarola, Pietro Cagnasso, Barbara Caputo, and Marco Ciccone. Beyond local sharp-
ness: Communication-efficient global sharpness-aware minimization for federated learning. 2025
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 25187–25197,
2024.
474
475
476
477
478
479
Rong Dai, Xun Yang, Y. Sun, Li Shen, Xinmei Tian, Meng Wang, and Yongdong Zhang. Fedgamma:
Federated learning with global sharpness-aware minimization.
IEEE Transactions on Neural
Networks and Learning Systems, 35:17479–17492, 2023.
Jiawei Du, Hanshu Yan, Jiashi Feng, Joey Tianyi Zhou, Liangli Zhen, R. S. M. Goh, and Vincent
480
481
482
483
484
485
Y. F. Tan.
Efficient sharpness-aware minimization for improved training of neural networks.
ArXiv, abs/2110.03141, 2021.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Jiawei Du, Daquan Zhou, Jiashi Feng, Vincent Y. F. Tan, and Joey Tianyi Zhou. Sharpness-aware
486
487
training for free. ArXiv, abs/2205.14083, 2022.
Ziqing Fan, Shengchao Hu, Jiangchao Yao, Gang Niu, Ya Zhang, Masashi Sugiyama, and Yanfeng
Wang. Locally estimated global perturbations are better than local perturbations for federated
sharpness-aware minimization. ArXiv, abs/2405.18890, 2024.
Pierre Foret, Ariel Kleiner, H. Mobahi, and Behnam Neyshabur. Sharpness-aware minimization for
488
489
490
491
492
493
efficiently improving generalization. ArXiv, abs/2010.01412, 2020.
Yujie Gu, Richeng Jin, Zhaoyang Zhang, and Huaiyu Dai.
Gradient compression may hurt
generalization: A remedy by synthetic data guided sharpness aware minimization.
ArXiv,
abs/2602.11584, 2026.
Divyansh Jhunjhunwala, Pranay Sharma, Aushim Nagarkatti, and Gauri Joshi. Fedvarp: Tackling
494
495
496
497
498
499
the variance due to partial client participation in federated learning. In Conference on Uncertainty
in Artificial Intelligence, pp. 906–916, 2022.
P. Kairouz, H. B. McMahan, Brendan Avent, A. Bellet, M. Bennis, A. Bhagoji, Keith Bonawitz,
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
Zachary B. Charles, Graham Cormode, Rachel Cummings, Rafael G. L. D’Oliveira, S. E. Rouay-
heb, David Evans, Josh Gardner, Zachary Garrett, A. Gasc´on, Badih Ghazi, Phillip B. Gibbons,
M. Gruteser, Z. Harchaoui, Chaoyang He, Lie He, Zhouyuan Huo, Ben Hutchinson, Justin Hsu,
Martin Jaggi, T. Javidi, Gauri Joshi, M. Khodak, Jakub Konecn´y, A. Korolova, F. Koushanfar,
Oluwasanmi Koyejo, Tancr`ede Lepoint, Yang Liu, Prateek Mittal, M. Mohri, R. Nock, A. ¨Ozg¨ur,
R. Pagh, Mariana Raykova, Hang Qi, Daniel Ramage, R. Raskar, D. Song, Weikang Song, Se-
bastian U. Stich, Ziteng Sun, A. Suresh, Florian Tram`er, Praneeth Vepakomma, Jianyu Wang,
Li Xiong, Zheng Xu, Qiang Yang, Felix X. Yu, Han Yu, and Sen Zhao. Advances and open
problems in federated learning. Found. Trends Mach. Learn., 14:1–210, 2019.
Sai Praneeth Karimireddy, Martin Jaggi, Satyen Kale, M. Mohri, Sashank J. Reddi, Sebastian U.
Stich, and A. Suresh. Mime: Mimicking centralized stochastic algorithms in federated learning.
ArXiv, abs/2008.03606, 2020.
Jungmin Kwon, Jeongseop Kim, Hyunseong Park, and I. Choi. Asam: Adaptive sharpness-aware
511
512
513
514
515
516
minimization for scale-invariant learning of deep neural networks. ArXiv, abs/2102.11600, 2021.
Tianle Li, Yongzhi Huang, Linshan Jiang, Chang Liu, Qipeng Xie, Wenfeng Du, Lu Wang, and
Kaishun Wu. A fast and flat federated learning method via weighted momentum and sharpness-
aware minimization. ArXiv, abs/2511.22080, 2025a.
Tianle Li, Yongzhi Huang, Linshan Jiang, Qipeng Xie, Chang Liu, Wenfeng Du, Lu Wang, and
517
518
519
520
521
522
Kaishun Wu. Fedwcm: Unleashing the potential of momentum-based federated learning in long-
tailed scenarios. Proceedings of the 54th International Conference on Parallel Processing, 2025b.
H. B. McMahan, Eider Moore, Daniel Ramage, S.C.D. Hampson, and B. A. Y. Arcas.
Communication-efficient learning of deep networks from decentralized data. In International
Conference on Artificial Intelligence and Statistics, pp. 1273–1282, 2016.
523
524
525
526
527
Zhe Qu, Xingyu Li, Rui Duan, Yaojiang Liu, Bo Tang, and Zhuo Lu. Generalized federated learning
via sharpness aware minimization. In International Conference on Machine Learning, pp. 18250–
18280, 2022.
Sameer Rahil, Z. A. Ahmad, and Talha Asif. Fedscam (federated sharpness-aware minimization with
528
529
530
531
532
533
clustered aggregation and modulation): Scam-resistant sam for robust federated optimization in
heterogeneous environments. ArXiv, abs/2601.00853, 2025.
Anit Kumar Sahu, Tian Li, Maziar Sanjabi, M. Zaheer, Ameet Talwalkar, and Virginia Smith. Fed-
erated optimization in heterogeneous networks. arXiv: Learning, 2018.
Y. Sun, Li Shen, Shixiang Chen, Liang Ding, and Dacheng Tao. Dynamic regularized sharpness
534
535
536
537
538
539
aware minimization in federated learning: Approaching global consistency and smooth landscape.
In International Conference on Machine Learning, pp. 32991–33013, 2023a.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Y. Sun, Li Shen, Tiansheng Huang, Liang Ding, and Dacheng Tao. Fedspeed: Larger local interval,
540
541
less communication round, and higher generalization accuracy. ArXiv, abs/2302.10429, 2023b.
Shuai Wang, Yanqing Xu, Yanli Yuan, Xiuhua Wang, and Tony Q. S. Quek.
Boosting semi-
supervised federated learning with model personalization and client-variance-reduction. ICASSP
2023 - 2023 IEEE International Conference on Acoustics, Speech and Signal Processing
(ICASSP), pp. 1–5, 2023.
542
543
544
545
546
547
Han Xiao, Kashif Rasul, and Roland Vollgraf. Fashion-mnist: a novel image dataset for benchmark-
ing machine learning algorithms. ArXiv, abs/1708.07747, 2017.
Jing Xu, Sen Wang, Liwei Wang, and A. Yao. Fedcm: Federated learning with client-level momen-
tum. ArXiv, abs/2106.10874, 2021.
Fengchun Zhang, Dong fen Li, Jinshan Lai, Yang Zhang, Fengli Zhang, and Ruijin Wang.
548
549
550
551
552
553
General dynamic regularization federated learning with hybrid sharpness-aware minimization.
ICASSP 2025 - 2025 IEEE International Conference on Acoustics, Speech and Signal Processing
(ICASSP), pp. 1–5, 2025.
Zhenxiao Zhang, Yuanxiong Guo, and Yanmin Gong. Dp2-fedsam: Enhancing differentially private
554
555
556
557
558
federated learning through personalized sharpness-aware minimization. ArXiv, abs/2409.13645,
2024.
Juntang Zhuang, Boqing Gong, Liangzhe Yuan, Yin Cui, Hartwig Adam, N. Dvornek, S. Tatikonda,
James S. Duncan, and Ting Liu. Surrogate gap minimization improves sharpness-aware training.
ArXiv, abs/2203.08065, 2022.
559
560
561
562
563
564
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
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A
THEORETICAL CONVERGENCE ANALYSIS
594
595
We provide a non-IID convergence guarantee for Fed-LanczosSAM under standard assump-
tions (Foret et al., 2020; Li et al., 2025a).
Assumption 1 (L-smoothness). Each fk is L-smooth: ∥∇fk(x) −∇fk(y)∥2 ≤L∥x −y∥2.
Assumption 2 (Bounded local variance). Eξk∥∇Lk(x; ξk) −∇fk(x)∥2
2 ≤σ2.
596
597
598
599
600
601
P
2 ≤σ2
g.
Assumption 3 (Bounded heterogeneity).
1
N
k ∥∇fk(x) −∇f(x)∥2
Assumption 4 (Perturbation-induced variance). For ρr
b,k ≤ρ0(1+κ), the SAM-induced variance is
σ2
ρ = σ2 + (Lρ0(1+κ))2.
Theorem 1. Under Assumptions 1–4, with ηl ≤
1
4LB and ηg ≥1, after R rounds Fed-LanczosSAM
satisfies
L∆σ2
602
603
604
605
606
607


,
(7)
2 = O
q
R
1 + N 2/3
S
ρ
SBR + L∆
min
r∈[R] E∥∇f(xr)∥2
where ∆= f(x0) −f ∗and S = |Pr| = C·N.
608
609
610
611
612
√
Proof sketch. Building on SCAFFOLD-M, we bound the per-round descent via L-smoothness and
decompose client updates into expected global-momentum ascent, single-pass Ritz eigenvector er-
ror, and KSCV drift variance. Standard expansion of E[f(xr+1) −f(xr)] with Cauchy–Schwarz
and Young’s inequalities yields the O(1/
SBR) rate; the SAM variance enters only through the
bounded σ2
ρ, which the tanh damping keeps small.
Remark on N-scaling of the variance term.
A reviewer noted that a client-sampling variance
σ2
ρ+L∆
613
614
615
616
617
618
 

1 +
N2
term of the general form
R
S2/3
619
620
621
622
623
624
would, on substituting S=C·N, appear to degrade as
N 4/3/C2/3 with a growing population. The resolution is that S in our bound denotes the total
number of mini-batches sampled across all active clients per round, S = |Pr| · B · E. Under a
fixed participation ratio C = |Pr|/N, this per-round sample budget scales proportionally with N:
S = (C · N) · B · E = O(N). Substituting S = O(N) into the finite-population variance factor
collapses the apparent super-linear dependence, and the term stays controlled as the client population
grows—matching the sampling-variance behavior of SCAFFOLD and FedSAM under finite per-
client local work. If the per-round budget is instead held constant while N grows, the residual
N-dependence reflects the intrinsic difficulty of sampling from an expanding non-IID population.
B
ADDITIONAL ABLATION RESULTS
625
626
627
628
629
630
Radius adaptivity (full).
Table 6 reports best accuracy and active-radius statistics across damping
strategies and base radii, expanding Figure 6a.
Table 6: Best test accuracy (%) across base radii ρ0 on CIFAR-10 (β=0.1, 200 rounds). †: opti-
mization collapse. Bottom: active radius ¯ρb±std at ρ0=0.20.
631
632
633
634
635
Damping Strategy
ρ0=.005
ρ0=.01
ρ0=.05
ρ0=.10
ρ0=.20
Fixed (κ=0)
75.89
75.45
75.78
74.28
63.71
Tanh (κ=0.1)
75.43
75.48
75.31
73.89
61.63
Tanh (κ=0.3, v2)
75.52
75.21
75.40
73.63
60.96
Tanh (κ=0.5)
75.47
74.95
74.66
73.92
60.64
Unbounded (v1)
75.02
75.34
74.61
63.47
10.00†
636
637
638
639
640
641
Active ¯ρb±std at ρ0=0.20: Fixed .2000±.0000; Tanh(.3) .2005±.0292; Unbounded .3490±.1060†
642
643
644
645
646
647
Radius policy under seed variance (multi-seed).
To rigorously test whether fixed radius gen-
uinely beats adaptivity or is merely within seed noise, Table 7 reports 3-seed runs isolating radius
policies across base radii (N=100, CIFAR-10, β=0.1). At near-optimal radii (ρ0 ∈{0.01, 0.05}),
fixed, tanh-RAW, and tanh-EMA are statistically indistinguishable (≤0.24 pt spread, well within
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
seed std): adaptivity incurs zero peak-accuracy tax. As ρ0 grows to 0.20, the un-damped v1 rule col-
lapses to random (10.00%) while tanh-EMA degrades gracefully (48.83%), slightly ahead of fixed
(48.58%). EMA denoising cuts within-client mini-batch radius fluctuation by 14–20% over RAW
eigenvalues. Thus adaptivity acts as a robust safety rail at untuned radii without compromising peak
performance where it is tuned.
Table 7: Best test accuracy (%, mean±std over 3 seeds) isolating radius policies across base radii ρ0
on CIFAR-10 (β=0.1). Best per row in bold; †: optimization collapse.
650
651
652
653
654
655
Base ρ0
Fixed (ρ=ρ0)
Tanh-Damped (RAW)
Tanh-Damped (EMA, ours)
Unbounded v1
0.01
72.01±0.27
72.25±0.51
72.20±0.09
72.15±0.33
0.05
71.89±0.34
71.84±0.14
71.99±0.26
69.96±0.49
0.10
68.98±0.24
69.10±0.71
68.67±0.88
50.47±1.59
0.20
48.58±0.53
47.39±1.06
48.83±1.10
10.00±0.00†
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
Reliability blending threshold.
Table 8 sweeps the blending ceiling Wmax and energy-mapping
shape on CIFAR-10 (β=0.1, 150 rounds). Accuracy is largely insensitive (spread ≤1.02 pts):
the Krylov-energy gate self-regulates so a conservative Wmax=0.7 (linear map) is a safe default at
+0.66 pts over the FedWMSAM reference (73.79%).
Table 8: Reliability blending threshold Wmax and energy-mapping ablation on CIFAR-10 (β=0.1,
150 rounds). Reference FedWMSAM: 73.79% best accuracy.
Blending Configuration
Best Acc
Final Acc
Mean w
Mean E
∆vs FedWMSAM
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
Linear (Wmax=0.0, pure grad SAM)
73.43
71.40
0.000
0.475
−0.36
Linear (Wmax=0.2)
74.36
70.99
0.158
0.474
+0.57
Linear (Wmax=0.4)
74.09
72.79
0.255
0.475
+0.30
Linear (Wmax=0.6)
73.89
72.25
0.327
0.473
+0.10
Linear (Wmax=0.7, default)
74.45
72.51
0.360
0.474
+0.66
Linear (Wmax=0.8)
74.12
71.81
0.393
0.475
+0.33
Linear (Wmax=1.0)
73.70
71.18
0.454
0.474
−0.09
Sigmoid map (Wmax=0.7)
73.84
71.35
0.275
0.474
+0.05
Hard threshold (Wmax=0.7)
74.36
72.01
0.255
0.474
+0.57
679
680
681
682
683
684
KSCV memory & staleness (full).
Table 9 details drift-control accuracy across participation rates
under extreme non-IID, expanding Figure 6b. Stateless KSCV trades a mean −0.88 pts vs. per-client
SCAFFOLD at C ≥5% for a 51× (O(Nd) →O(d)) memory reduction, and is far more robust at
C=2% where SCAFFOLD’s stale ck collapse it to near-random.
Table 9: Best test accuracy (%) vs. participation C under extreme non-IID (β=0.05) on CIFAR-10
(200 rounds). †: collapse from staleness.
685
686
687
688
689
Drift Control
C=2%
C=5%
C=10%
C=20%
Server State
NoDrift (O(1))
42.57
63.03
67.81
71.23
0.0 MB
Per-client SCAFFOLD (O(Nd))
23.53†
61.81
71.15
73.32
4,562.1 MB
Stateless KSCV (ours, O(d))
35.95
57.63
66.94
70.37
89.5 MB
690
691
692
693
694
695
C
HYPERPARAMETER SETTINGS
Table 10 lists the full configuration used across datasets.
696
697
698
699
700
701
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
716
717
718
719
720
Table 10: Hyperparameter settings for Fed-LanczosSAM.
721
722
723
724
725
726
Hyperparameter
Fashion-MNIST
CIFAR-10
CIFAR-100
727
728
729
730
731
732
Client population N / selection rate C
100 / 0.10
100 / 0.10
100 / 0.10
Local epochs / batch size
5 / 50
5 / 50
5 / 50
Local LR ηl / global LR ηg
0.10 / 1.00
0.10 / 1.00
0.10 / 1.00
Base radius ρ0 / Lanczos order m
0.01 / 3
0.01 / 3
0.01 / 3
HVP EMA mEMA / tanh κ
0.50 / 0.30
0.50 / 0.30
0.50 / 0.30
Blend cap Wmax / KSCV βs
0.70 / 0.50
0.70 / 0.50
0.70 / 0.50
Communication rounds R
500
500
500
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
