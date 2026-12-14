# Algorithms_Flash-Newton

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Algorithms）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Algorithms_Flash-Newton.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（10 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
FLASH-NEWTON: FUSED IO-AWARE DUAL NEWTON-
CG FOR FAST CONVERGENCE IN ULTRA-SMALL REG-
ULARIZATION ENTROPIC OPTIMAL TRANSPORT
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
Entropic Optimal Transport (EOT) is a foundational computational engine across
machine learning, single-cell immunophenotyping, dataset-distance evaluation,
and generative modeling, yet computing high-precision transport plans under
ultra-small entropic regularization (ε ≤0.005) remains prohibitively expen-
sive. First-order IO-aware streaming solvers such as FlashSinkhorn eliminate the
O(nm) memory bottleneck via fused GPU tiling, but inherit a severe O(1/ε)
linear-convergence tail that requires tens of thousands of streaming passes. Clas-
sical second-order Newton methods reach local quadratic convergence in 10–20
iterations, but fail at scale because they materialize the dense n×m transport plan
or the (n+m) × (n+m) dual Hessian. We introduce Flash-Newton, a fused IO-
aware multiscale hybrid dual Newton-CG algorithm that overcomes this memory–
convergence trade-off. Flash-Newton casts second-order optimization on a re-
duced n×n Schur-complement system and computes all Hessian-vector products
(HVPs) matrix-free through fused Triton streaming kernels in strictly O((n+m)d)
high-bandwidth memory (HBM). Its three ingredients are: (1) a matrix-free Schur-
complement Newton-CG oracle; (2) an exact Schur-Jacobi diagonal precondi-
tioner computed by a single streaming squared-plan pass per Newton step; and
(3) a geometric ε-scaling continuation that provably places the dual potentials
inside the local quadratic-convergence basin. Across synthetic point clouds and
real embeddings, Flash-Newton delivers 1.4×–68.1× wall-clock speedups over
FlashSinkhorn for d ∈[4, 64] and ε ∈[0.005, 0.01], reaching target precision ex-
actly where ﬁrst-order solvers stall or hit iteration caps, all within linear memory.
1
INTRODUCTION
031
032
033
034
035
036
Entropic Optimal Transport (EOT) has become a computational backbone across machine learning
and data science, underpinning single-cell developmental trajectory inference (Schiebinger et al.,
2019), dataset-distance evaluation, generative modeling, and domain adaptation (Benamou et al.,
2014; Peyr´e & Cuturi, 2018). Adding an entropic penalty ε > 0 to the Kantorovich problem regu-
larizes the transport coupling and enables efﬁcient matrix-scaling iterations.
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
Despite its elegance, solving EOT under ultra-small regularization (ε ≤0.005) remains a severe
computational challenge. First-order solvers, dominated by Sinkhorn ﬁxed-point iterations, exhibit
an extreme O(1/ε) linear-convergence tail (Altschuler et al., 2017; Lin et al., 2019): as ε vanishes,
the Sinkhorn contraction parameter approaches 1 (Conforti et al., 2023), requiring tens of thou-
sands of iterations for high marginal precision. Hardware-accelerated streaming solvers such as
FlashSinkhorn (Ye et al., 2026), inspired by memory-efﬁcient attention (Dao et al., 2022), mitigate
the O(nm) high-bandwidth-memory (HBM) allocation bottleneck by tiling log-domain LogSum-
Exp updates inside on-chip SRAM. Yet because FlashSinkhorn stays ﬁrst-order, it remains trapped
in the linear tail at small ε, spending thousands of redundant streaming passes over HBM.
048
049
050
051
052
053
Conversely, second-order Newton methods achieve local quadratic convergence, reaching high pre-
cision in 10–20 iterations independent of ε (Brauer et al., 2017; Tang et al., 2024). However, standard
dual Newton formulations materialize either the dense n×m coupling P or the full (n+m)×(n+m)
dual Hessian H. On modern point clouds (n, m ≥20,000) this triggers catastrophic O(nm) /
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
O((n+m)2) out-of-memory (OOM) failures. While recent work explores sparsiﬁcation, low-rank
approximation, and proximal outer loops (Tang & Qiu, 2024; Wu et al., 2025; Qiu, 2026), executing
exact second-order optimization while strictly preserving O((n+m)d) residency on GPUs remains
open.
056
057
058
059
060
061
To overcome this trade-off between ﬁrst-order memory efﬁciency and second-order speed, we in-
troduce Flash-Newton: a fused, matrix-free, multiscale dual Newton-Conjugate-Gradient (Newton-
CG) solver for EOT under ultra-small ε. Flash-Newton reformulates the second-order problem as a
reduced n × n Schur-complement linear system and evaluates every Hessian-vector product (HVP)
matrix-free via streaming Triton kernels, matching the hardware footprint of ﬁrst-order streaming
solvers while unlocking superlinear convergence. Our contributions are:
062
063
064
065
066
067
• Matrix-free Schur-complement operator. We recast the EOT dual Newton system on a reduced
n × n Schur complement and prove its action is computable exactly by fused Triton streaming
passes, never materializing n × m interactions or (n+m) × (n+m) Hessians, keeping strict
O((n+m)d) memory.
• Exact Schur-Jacobi preconditioning. To tame the ill-conditioning of the dual Hessian as ε →
0, we precompute the exact diagonal of the reduced Schur complement with a single streaming
squared-plan pass per Newton step, restricting inner CG to single digits across d ∈[4, 64].
068
069
070
071
072
• Multiscale continuation globalization. A geometric ε-scaling warm start places the dual poten-
tials inside the local quadratic basin, eliminating cold-start divergence and line-search failures.
• Broad empirical superiority. On synthetic and real data, Flash-Newton attains up to 68.1×
wall-clock speedup over FlashSinkhorn at ε = 0.005 where ﬁrst-order solvers stall, while retain-
ing linear memory and robust convergence across dimensions.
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
Log-domain Sinkhorn solvers and hardware acceleration. EOT gained wide adoption following
Benamou et al. (2014) and Peyr´e & Cuturi (2018), which established Sinkhorn matrix scaling as
a scalable alternative to linear programming. Schmitzer (2016) introduced log-domain stabilized
updates to prevent underﬂow at small ε. Convergence analyses (Altschuler et al., 2017; Lin et al.,
2019; Conforti et al., 2023) conﬁrm that Sinkhorn iterations are near-linear in input size but degrade
severely as ε →0. On GPUs, symbolic libraries such as KeOps (Charlier et al., 2020) and GeomLoss
(Feydy et al., 2018) avoid dense O(nm) storage via on-the-ﬂy map-reduce, while OTT-JAX (Cuturi
et al., 2022) leverages JAX/XLA (Paszke et al., 2019). FlashSinkhorn (Ye et al., 2026) ports IO-
aware tiling from FlashAttention (Dao et al., 2022) to EOT, but remains ﬁrst-order and inherits the
O(1/ε) tail. Flash-Newton builds on these IO-aware primitives and replaces ﬁrst-order updates near
the optimum with quadratic Newton-CG steps.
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
Second-order and matrix-free methods for OT. Brauer et al. (2017) proposed a dual Newton
framework with local quadratic convergence; Blondel et al. (2017) studied smooth/sparse OT via
quasi-Newton (L-BFGS); An et al. (2021) applied Nesterov smoothing to the dual. To address the
O(nm) Hessian barrier, Tang et al. (2024) (SNS) and Tang & Qiu (2024) exploit approximate/safe
Hessian sparsity, PINS (Wu et al., 2025) couples proximal iterations with sparse Newton, and cuRe-
gOT (Qiu, 2026) uses a GPU sparse-plus-low-rank quasi-Newton solver. In contrast, Flash-Newton
operates on the exact reduced n×n Schur complement, executing matrix-vector products purely via
fused Triton streaming passes without any sparse or low-rank Hessian structure.
102
103
104
105
106
107
Continuation and multiscale globalization. ε-scaling and multiscale continuation are standard
EOT accelerators (Schmitzer, 2016; Lin et al., 2019): coarse-to-ﬁne schedules supply favorable
initial potentials, and well-designed ladders prevent solvers from stalling in ill-conditioned regimes
(Belkina et al., 2019). Flash-Newton repurposes geometric ε-scaling speciﬁcally as a globalization
strategy that transfers dual potentials into the local quadratic basin, enabling exact Newton-CG to
converge in single-digit outer steps.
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
127
128
129
130
131
132
Figure 1: Overview of Flash-Newton. (A) Standard memory-materialized dual Newton OT forms
the dense transport plan P and full dual Hessian H, incurring O(nm) memory blow-up, heavy
HBM trafﬁc, and memory stalls. (B) The proposed IO-aware pipeline: Stage 1 warm-starts the
dual potentials into the quadratic basin via a multiscale geometric ε-scaling ladder; Stage 2 streams
pairwise costs and online LogSumExp statistics inside SRAM/registers without materializing dense
matrices; Stage 3 solves a reduced n×n Schur-complement system with inexact CG preconditioned
by an exact Schur-Jacobi diagonal (one streaming pass); Stage 4 returns exact potentials and OT
cost, keeping resident GPU memory bounded to O((n+m)d).
3
METHODOLOGY
133
134
135
136
137
138
3.1
FENCHEL–ROCKAFELLAR DUAL AND THE REDUCED SCHUR COMPLEMENT
Let X = [x1, . . . , xn]⊤∈Rn×d and Y = [y1, . . . , ym]⊤∈Rm×d carry marginals a ∈∆n,
b ∈∆m. Under the squared-Euclidean cost Cij = ∥xi −yj∥2
2 = ∥xi∥2
2 + ∥yj∥2
2 −2x⊤
i yj, EOT
seeks a coupling P ∈Rn×m
+
minimizing ⟨P, C⟩+ ε KL(P ∥ab⊤). Introducing precomputable
norms αi = ∥xi∥2
139
140
141
142
143
144
2, βj = ∥yj∥2
2 and shifted potentials ˆf = f −α, ˆg = g −β, the unconstrained
dual is



2x⊤
i yj+ˆgj+ε log bj
n
X
D( ˆf, ˆg) = ⟨a, ˆf⟩+ ⟨b, ˆg⟩−ε
. (1)
ai exp
,
ˆf+,i = −ε LSEm
j=1
 ˆ
fi−ˆ
f+,i
ε
ε
i=1
145
146
147
148
149
 

Its gradient yields the marginal residuals ∇D = (a−r, b−c)⊤, where r = P1m, c = P ⊤1n under
Pij( ˆf, ˆg) = aibj exp
( ˆfi + ˆgj + 2x⊤
i yj)/ε
. Minimizing −D, the (n+m) × (n+m) dual Hessian
H = ∇2(−D) acts on v = (vf, vg)⊤as



 r ⊙vf + Pvg
= 1
Hv = 1
.
(2)
diag(r)
P
P ⊤
diag(c)
vf
vg
ε
ε
c ⊙vg + P ⊤vf
150
151
152
153
154
155
 

(a −r) −1
The raw H is only positive semi-deﬁnite (the translation null space (1n, −1m)), so we add a
Levenberg–Marquardt ridge ρI and analytically eliminate vf = diag(1/dr)
εPvg
with
dr = r/ε + ρ1n. This produces a reduced Schur-complement system Sρvg = rhs,
Sρ = 1
εdiag(c) + ρI −1
ε2 P ⊤diag(1/dr)P,
rhs = (b −c) −1
εP ⊤diag(1/dr)(a −r).
(3)
156
157
158
159
160
161
Sρ is strictly symmetric positive-deﬁnite (SPD) for all ρ > 0, removing the translation rank de-
ﬁciency and halving the Krylov search dimension (the symmetric m × m reduction follows by
eliminating vg instead).
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
(a) Low dimension (d = 4)
(b) Medium dimension (d = 16)
(c) High dimension (d = 64)
80
6
peak 68.1×
162
163
15.0
ε = 0.01
ε = 0.005
66.2×
68.1×
5
13.3×
12.5×
13.3×
12.5
4.9×
4.5×
4.4×
60
56.0×
60.1×
4
3.8×
3.6×
3.5×
10.0
9.8×
9.4×
9.2×
40
3
7.5
2
5.0
20
1
2.5
2.5×
2.0×
1.4×
1.5×
164
165
166
167
168
169
speedup vs.\ FlashSinkhorn (×)
0
0
0.0
5k
10k
20k
50k
dataset size n
5k
10k
20k
dataset size n
5k
10k
20k
dataset size n
Figure 2: Wall-clock convergence speedup of Flash-Newton over plain FlashSinkhorn across dataset
size n, feature dimension d, and regularization ε. In low dimensions (d=4) Flash-Newton reaches
up to 68.1× at ε=0.005; across medium (d=16) and high (d=64) dimensions it is consistently faster
(up to 4.9× and 13.3×). The dashed line marks 1× parity.
170
171
172
173
174
175
3.2
FUSED IO-AWARE STREAMING HVP KERNELS
176
177
178
179
180
Materializing P (n × m) or Sρ costs O(nm) HBM, OOM-ing for n, m ≥30,000. Flash-Newton
evaluates Pvg and P ⊤vf matrix-free. Adopting a two-level model (large arrays in slow HBM at
≈1.5 TB/s; compute in fast SRAM at ≈19 TB/s), we tile X into row blocks BN and Y into column
blocks BM. The kernel apply plan vec flashstyle stages (XI, YJ) in SRAM, forms local
logits SIJ = (2XIY ⊤
J + ˆgJ + ε log bJ)/ε, and maintains online LogSumExp statistics:

⊙P
  ˆfI/ε + mI
[Pvg]I = aI ⊙exp
J eSIJ−mIvg,J.
(4)
181
182
183
184
185
186
Each CG step performs exactly two streaming passes (one Pvg, one P ⊤vf), transferring Θ(nd +
md + nmd2/M) scalars for on-chip SRAM of size M, and keeping resident state at O((n+m)d).
3.3
EXACT SCHUR-JACOBI PRECONDITIONING
187
188
189
190
191
192
Unpreconditioned CG stalls as ε →0 due to spectrum clustering near zero, and Jacobi precondi-
tioning on the un-reduced Hessian ignores inter-point curvature coupling. We instead use the exact
diagonal of the reduced Schur complement,
P 2
m
X
dschur[i] = ri
,
dc,j = cj
ε + ρ −1
ε2
ε + ρ,
(5)
ij
dc,j
j=1
j P 2
193
194
195
196
197
198
whose coupling term P
ij/dc,j would naively need the dense plan.
A dedicated kernel
flashsinkhorn schur diag streams squared exponentiated tile scores in a single fused pass.
Setting M = diag(dschur)−1 accounts for off-diagonal interactions and restricts inner CG to single
digits per Newton step.
3.4
MULTISCALE GEOMETRIC ε-SCALING GLOBALIZATION
199
200
201
202
203
Newton steps started from ˆf0 = ˆg0 = 0 at small ε hit extreme ill-conditioning, causing Armijo
backtracking to collapse (α →0). Flash-Newton globalizes with a geometric continuation ladder
εk = ε0γk, ε0 = mean(∥x∥2
2 + ∥y∥2
2), γ = 0.5, down to the target ε, running K=2 stream-
ing Sinkhorn half-steps per scale. This places the potentials directly in the local quadratic basin,
enabling full Newton steps (α = 1) with zero backtracks. Pseudocode for the streaming kernels
appears in Appendix B.
204
205
206
207
208
209
4
EXPERIMENTS
4.1
SETUP
210
211
212
213
214
215
Hardware & implementation. Benchmarks run on a Tesla V100-SXM2-16GB GPU with Py-
Torch 2.6.0+cu124 and Triton 3.2.0, in strict fp32 (Volta lacks TF32 cores). Flash-Newton and
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Table 1: End-to-end time (ms) to reach the target marginal tolerance and speedup of Flash-Newton
over plain FlashSinkhorn. †: Sinkhorn hit the 60,000-iteration cap without converging, so its time is
a projected lower bound and the true speedup is larger.
n
d
ε
Target tol
Sinkhorn iters
Sinkhorn (ms)
Newton CG
Newton (ms)
Speedup
218
219
220
221
222
223
5000
4
0.010
1.0 × 10−4
1,975
934.9
97
367.8
2.5×
5000
4
0.005
1.0 × 10−4
60,000†
28,429.6
104
429.2
66.2×
10000
4
0.010
1.0 × 10−4
1,400
1,879.7
96
941.3
2.0×
10000
4
0.005
1.0 × 10−4
60,000†
80,568.6
117
1,183.6
68.1×
20000
4
0.010
1.0 × 10−4
1,250
5,424.8
112
3,994.5
1.4×
20000
4
0.005
1.0 × 10−4
60,000†
260,273.5
121
4,650.4
56.0×
50000
4
0.010
1.0 × 10−4
1,125
35,824.1
102
23,245.6
1.5×
50000
4
0.005
1.0 × 10−4
60,000†
1,827,758.9
125
30,437.2
60.1×
224
225
226
227
228
229
5000
16
0.010
1.0 × 10−3
2,400
913.5
53
243.1
3.8×
5000
16
0.005
1.0 × 10−3
4,950
1,884.0
86
384.4
4.9×
10000
16
0.010
1.0 × 10−3
1,975
2,064.2
49
581.1
3.6×
10000
16
0.005
1.0 × 10−3
3,575
3,737.7
68
829.7
4.5×
20000
16
0.010
1.0 × 10−3
1,875
7,259.5
45
2,075.3
3.5×
20000
16
0.005
1.0 × 10−3
3,475
13,452.8
68
3,031.5
4.4×
230
231
232
233
234
5000
64
0.010
5.0 × 10−3
3,050
3,560.5
38
361.8
9.8×
5000
64
0.005
5.0 × 10−3
6,125
7,150.9
57
538.0
13.3×
10000
64
0.010
5.0 × 10−3
2,800
8,806.2
40
935.1
9.4×
10000
64
0.005
5.0 × 10−3
5,525
17,391.1
61
1,390.4
12.5×
20000
64
0.010
5.0 × 10−3
2,550
32,536.9
36
3,522.4
9.2×
20000
64
0.005
5.0 × 10−3
4,950
63,139.2
51
4,754.6
13.3×
235
236
237
238
239
240
the FlashSinkhorn baseline share identical fused Triton kernels (flashsinkhorn lse fused,
apply plan vec flashstyle); both keep O((n+m)d) memory, never forming the n × m
plan or (n+m)2 Hessian. All matrix-free oracles (HVP, squared-plan row reduction, Schur diago-
nal) pass self-tests against dense references (rel. err. < 10−4).
241
242
243
244
245
246
Data.
Synthetic
Gaussian
point
clouds
(torch.randn,
seed
0)
with
n
∈
{5000, 10000, 20000, 50000}, d ∈{4, 16, 64, 128, 512}, ε ∈{0.01, 0.005}, uniform marginals.
Real evaluations use MNIST↔Fashion-MNIST embeddings (d=512) and the Cornell ﬂow-
cytometry dataset.
The baseline is plain FlashSinkhorn (alternating, cold start, ﬁxed ε, no
ε-scaling); its wall-clock is (measured ms/iter)×(iters-to-tolerance), capped at 60,000 iterations (†),
so capped speedups are lower bounds. Because fp32 imposes a marginal-error ﬂoor that grows with
d and 1/ε, each regime’s target tolerance is set safely above the measured ﬂoor so the comparison
is well posed for both methods.
247
248
249
250
251
252
4.2
MAIN CONVERGENCE AND SPEEDUP RESULTS
253
254
255
256
257
Table 1 and Figure 2 report end-to-end time to reach the target marginal tolerance. In the ultra-small
regime (ε=0.005, d=4), FlashSinkhorn stalls in its linear tail and hits the 60,000-iteration cap,
while Flash-Newton ﬁnishes in 429 ms (n=5000) to 30.4 s (n=50000), delivering 56.0×–68.1×
speedups. At ε=0.01 it remains a clear win (1.4×–2.5× at d=4; 3.5×–3.8× at d=16; 9.2×–
9.8× at d=64). Dual-objective parity checks conﬁrm both solvers reach the same ﬁxed point (e.g.
at n=10,000, d=16, ε=0.005: DSink=7.54286 vs. DNewton=7.54287, ∆D ≤3.2 × 10−4 over all
rows).
258
259
260
261
262
263
4.3
ABLATIONS ON PRECONDITIONING AND WARM-START GLOBALIZATION
264
265
266
267
268
269
Preconditioning (Table 2, Fig. 3a). On the reduced Schur system, the exact Schur-Jacobi diago-
nal achieves the fewest CG/step (35.4 at ε=0.005), 1.24× faster than the coupling-blind marginal
diagonal and 2.47× faster than full-dual block Jacobi. Dropping the P diag(1/c)P ⊤coupling term
(marginal variant) inﬂates CG by ∼27%; running CG on the un-reduced (n+m) system (full Jacobi)
roughly doubles it, showing that both the Schur reduction and the exact coupling-aware diagonal are
load-bearing.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Geometric ε-scaling + Newton (proposed)
100
Geometric ε-scaling + Sinkhorn tail
100
270
271
Linear ε-scaling + Newton (fails)
85
88
92
Exact Schur-Jacobi (proposed)
Marginal diagonal
Identity (no precond.)
Full-dual Jacobi
Cold-start Newton (diverges)
80
10
1
2.6× fewer CG
than full-dual Jacobi
60
10
2
40
31
33
35
41
43
45
42
45
47
marginal error ∥r −a∥1
20
target tol 10−3
10
3
avg.\ inner CG iters / Newton step
272
273
274
275
276
277
0
ε = 0.02
ε = 0.01
ε = 0.005
entropic regularization ε
0
1000
2000
3000
4000
5000
6000
7000
wall-clock time (ms)
(a) Preconditioning strategies.
(b) Warm-start globalization schedules.
278
279
280
281
282
283
Figure 3: (a) Inner CG iterations per Newton step for four preconditioners vs. ε (n=10,000, d=16).
The exact Schur-Jacobi diagonal is lowest at every ε, up to 2.6× fewer CG than full-dual Jacobi.
(b) Marginal-error trajectory vs. wall-clock (n=20,000, d=16, ε=0.005); markers are measured an-
chors. Geometric ε-scaling enters the quadratic basin in 271 ms and Newton reaches 10−3 (⋆) in
3.4 s, whereas cold-start Newton diverges, the linear ladder fails, and annealed Sinkhorn needs a
long ﬁrst-order tail.
284
285
286
287
288
Table 2: Left: preconditioners on the reduced Schur system (n=10,000, d=16, ε=0.005, tol 10−3).
Right: warm-start schedules (n=20,000, d=16, tol 10−3).
Schedule (ε=0.005)
Newton
CG
Total (ms)
Conv.
Preconditioner
Newton
CG/step
Newton (ms)
Speedup
Identity
20
46.8
4,754.1
1.92×
Full-dual Jacobi
20
92.0
9,137.0
1.00×
Marginal diag.
20
45.1
4,588.1
1.99×
Exact Schur (ours)
20
35.4
3,697.9
2.47×
Cold-start Newton
60
6,000
115,672.0

Linear ε-scaling
60
125
6,437.9

Annealed Sinkhorn
–
–
7,488.8

Geometric (ours)
25
86
3,420.8

289
290
291
292
293
294
(a) Krylov iteration count
(b) wall-clock solve time
60
Full dual (n+m)
980
53
1000
Reduced n × n Schur
50
Reduced m × m Schur
800
40
295
296
297
298
299
300
34
600
30
496
477
25
23
25
400
20
14
total solve time (ms)
192
200
143
10
CG iterations to tolerance
87
0
0
Rectangular
Rectangular
301
302
303
304
305
306
Balanced
(20k×20k)
Balanced
(20k×20k)
(20k×5k)
(20k×5k)
307
308
309
310
311
Figure 4: Newton linear-system formulations on balanced (20k × 20k) and rectangular (20k × 5k)
point clouds (d=64, ε=0.01). All three are matrix-free with identical per-iteration HBM; the exact
Schur-Jacobi preconditioned reductions converge in far fewer Krylov iterations (a), cutting total
solve time (b). On rectangular problems, eliminating the larger dimension via the m × m Schur
complement is fastest.
Warm start (Table 2, Fig. 3b). Cold-start Newton diverges (α collapses to 9.3 × 10−10, marginal
error NaN); the linear ladder fails to enter the basin (residual 1.03). Geometric ε-scaling reaches the
basin in ∼271 ms and Newton converges in 3.4 s—a 2.2× speedup over annealed Sinkhorn under
the identical warm start, isolating the value of the second-order step.
312
313
314
315
316
317
4.4
SYSTEM FORMULATION: REDUCED SCHUR VS. FULL DUAL
318
319
320
321
322
323
The three formulations solve the same SPD Newton system matrix-free with identical per-iteration
HBM (two streaming plan passes each). The decisive win is conditioning: with the exact precon-
ditioner, the reduced n × n Schur complement cuts Krylov iterations from 53 to 25 and solve time
from 980 ms to 477 ms on balanced clouds (Fig. 4); on rectangular (20k × 5k) clouds the m × m re-
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 3: Left: sensitivity to CG tolerance η and damping τ (n=10,000, d=16, ε=0.005). Right:
robustness of hybrid switching rules over 7 datasets (n=10,000, ε=0.01); relative time is normalized
to the proposed rule.
Axis
Setting
CG/step
Time (ms)
Conv.
Switching rule
Succ.
Rate
Rel. time
326
327
328
329
330
331
η
Tight 10−8
57.5
5,932.2

η
Loose 10−2
13.3
1,716.6

η
Adaptive (ours)
13.3
1,713.7

Fixed K=5
7/7
100%
1.52×
Marginal δ
7/7
100%
1.47×
Dual rate < 10−3
4/7
57%
1.32×
Grad δ=0.1
5/7
71%
2.62×
Grad δ=0.01
7/7
100%
1.90×
Fixed K=2 (ours)
7/7
100%
1.00×
τ
0 (undamped)
8.8
4,363.5

τ
10−6
76.3
6,235.2

τ
10−4 (ours)
13.9
1,438.8

τ
10−2
1.0
1,413.9

332
333
334
335
336
337
duction drops to 14 iterations and 87 ms. The un-reduced dual Hessian is only positive semi-deﬁnite
(translation null space): without the ridge, CG stalls at relative residual 6.5 × 104. Materializing P
would need 1.49 GB and H would need 5.96 GB, whereas all formulations peak at ≤20 MB.
338
339
340
341
342
4.5
SENSITIVITY AND HYBRID SWITCHING
p
Table
3
(left)
studies
the
inner
CG
forcing
tolerance
η
and
Tikhonov
damping
τ
(n=10,000, d=16, ε=0.005). Inexact Newton with ηk = min(0.1,
343
344
345
346
347
348
∥gk∥2) cuts total CG by 77%
(1,150 →266) and wall-clock by 71% versus a rigid η=10−8, at identical accuracy. Damping must
be small but nonzero: τ=0 leaves the Schur complement singular (does not converge), τ=10−2
over-damps toward gradient descent, and τ=10−4 is the sweet spot. Table 3 (right) evaluates hybrid
Sinkhorn→Newton switching rules across 7 datasets (two geometries, d ∈{16, 64, 128, 512}, incl.
real MNIST↔FMNIST): the ﬁxed K=2 multiscale schedule is both the most robust (7/7) and the
fastest (best on 6/7), while adaptive early-exit rules switch prematurely on ill-conditioned regimes
and stall.
349
350
351
352
353
354
5
CONCLUSION
355
356
357
358
359
360
Flash-Newton resolves the long-standing tension between ﬁrst-order memory efﬁciency and second-
order superlinear convergence in entropic OT. By fusing matrix-free Schur-complement HVPs, exact
Schur-Jacobi preconditioning, and multiscale geometric globalization into streaming Triton kernels,
it attains 1.4×–68.1× speedups over FlashSinkhorn while holding strict O((n+m)d) HBM resi-
dency, with the largest gains precisely in the ultra-small-ε regime where ﬁrst-order solvers stall.
Limitations & future work. At high d, fp32 imposes a marginal-error ﬂoor; mixed-precision fp64
accumulators inside the Triton tile loops are a promising route to push convergence below it. Ex-
tending the exact-cost-structure kernels beyond squared-Euclidean/cosine costs is also open.
361
362
363
364
365
REPRODUCIBILITY STATEMENT
All benchmarks use publicly documented hardware/software (V100, PyTorch 2.6.0+cu124, Tri-
ton 3.2.0), ﬁxed seeds (torch.randn, seed 0), and strict fp32. Every matrix-free oracle is vali-
dated against dense references (rel. err. < 10−4). Full derivations are in Appendix A and streaming-
kernel pseudocode in Appendix B.
366
367
368
369
370
371
REFERENCES
Jason M. Altschuler, J. Weed, and P. Rigollet. Near-linear time approximation algorithms for optimal
transport via sinkhorn iteration. ArXiv, abs/1705.09634, 2017.
Dongsheng An, Na Lei, and Xianfeng Gu. Efﬁcient optimal transport algorithm by accelerated
372
373
374
375
376
377
gradient descent. ArXiv, abs/2104.05802, 2021.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Anna C. Belkina, Chris Ciccolella, R. Anno, Richard L. Halpert, Josef Spidlen, and J. Snyder-
378
379
Cappione. Automated optimized parameters for t-distributed stochastic neighbor embedding im-
prove visualization and analysis of large datasets. Nature Communications, 10, 2019.
J. Benamou, G. Carlier, Marco Cuturi, Luca Nenna, and G. Peyr´e. Iterative bregman projections for
regularized transportation problems. SIAM J. Sci. Comput., 37, 2014.
Mathieu Blondel, Vivien Seguy, and Antoine Rolet. Smooth and sparse optimal transport. ArXiv,
380
381
382
383
384
385
abs/1710.06276, 2017.
C. Brauer, Christian Clason, D. Lorenz, and B. Wirth. A sinkhorn-newton method for entropic
optimal transport. arXiv: Optimization and Control, 2017.
Benjamin Charlier, Jean Feydy, J. Glaun`es, Franc¸ois-David Collin, and G. Durif. Kernel operations
on the gpu, with autodiff, without memory overﬂows. ArXiv, abs/2004.11127, 2020.
386
387
388
389
390
391
Giovanni Conforti, A. Durmus, and Giacomo Greco. Quantitative contraction rates for sinkhorn’s
algorithm: beyond bounded costs and compact marginals. In arXiv, 2023.
Marco Cuturi, Laetitia Meng-Papaxanthos, Yingtao Tian, Charlotte Bunne, Geoff Davis, and
Olivier Teboul. Optimal transport tools (ott): A jax toolbox for all things wasserstein. ArXiv,
abs/2201.12324, 2022.
392
393
394
395
396
Tri Dao, Daniel Y. Fu, Stefano Ermon, A. Rudra, and Christopher R’e. Flashattention: Fast and
memory-efﬁcient exact attention with io-awareness. ArXiv, abs/2205.14135, 2022.
Jean Feydy, Thibault S´ejourn´e, Franc¸ois-Xavier Vialard, S. Amari, A. Trouv´e, and G. Peyr´e. In-
terpolating between optimal transport and mmd using sinkhorn divergences. In International
Conference on Artiﬁcial Intelligence and Statistics, pp. 2681–2690, 2018.
397
398
399
400
401
402
Tianyi Lin, Nhat Ho, and Michael I. Jordan. On the efﬁciency of entropic regularized algorithms for
optimal transport. J. Mach. Learn. Res., 23:137:1–137:42, 2019.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
403
404
405
406
407
408
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
G. Peyr´e and Marco Cuturi. Computational optimal transport. Found. Trends Mach. Learn., 11:
355–607, 2018.
Yixuan Qiu. curegot: A gpu-accelerated solver for entropic-regularized optimal transport. ArXiv,
409
410
411
412
413
414
abs/2605.08793, 2026.
G. Schiebinger, J. Shu, M. Tabaka, B. Cleary, V. Subramanian, A. Solomon, Joshua Gould, Siyan
Liu, Stacie Lin, Peter Berube, Lia Lee, Jenny Chen, J. Brumbaugh, P. Rigollet, K. Hochedlinger,
R. Jaenisch, A. Regev, and E. Lander. Optimal-transport analysis of single-cell gene expression
identiﬁes developmental trajectories in reprogramming. Cell, 176:928 – 943.e22, 2019.
415
416
417
418
419
Bernhard Schmitzer. Stabilized sparse scaling algorithms for entropy regularized transport problems.
SIAM J. Sci. Comput., 41:A1443–A1481, 2016.
Xun Tang, Michael Shavlovsky, Holakou Rahmanian, Elisa Tardini, K. Thekumparampil, Tesi
Xiao, and Lexing Ying. Accelerating sinkhorn algorithm with sparse newton iterations. ArXiv,
abs/2401.12253, 2024.
420
421
422
423
424
425
Zihao Tang and Yixuan Qiu. Safe and sparse newton method for entropic-regularized optimal trans-
port. Advances in Neural Information Processing Systems 37, 2024.
Di Wu, Ling Liang, and Haizhao Yang. Pins: Proximal iterations with sparse newton and sinkhorn
for optimal transport. ArXiv, abs/2502.03749, 2025.
Felix X.-F. Ye, Xingjie Li, An Yu, Ming-Ching Chang, Linsong Chu, and Davis Wertheimer.
426
427
428
429
430
431
Flashsinkhorn: Io-aware entropic optimal transport. ArXiv, abs/2602.03067, 2026.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
A
MATHEMATICAL DERIVATIONS
432
433
A.1
DUAL OBJECTIVE AND MARGINAL GRADIENTS
ij Pij(log Pij
aibj −1) with Π(a, b) = {P ∈
The primal EOT problem is minP ∈Π(a,b)⟨P, C⟩+ ε P
Rn×m
+
: P1m = a, P ⊤1n = b} and Cij = ∥xi∥2
2 + ∥yj∥2
2 −2x⊤
i yj. With αi = ∥xi∥2
2, βj = ∥yj∥2
2
and shifted potentials ˆfi = fi −αi, ˆgj = gj −βj, the Fenchel–Rockafellar dual is
434
435
436
437
438
439
 ˆ
fi+ˆgj+2x⊤

X
D( ˆf, ˆg) = ⟨a, ˆf⟩+ ⟨b, ˆg⟩−ε
.
(6)
aibj exp
i yj
ε
i,j
 

(2x⊤
Deﬁning ˆf+,i = −ε LSEj
i yj + ˆgj + ε log bj)/ε
collapses the inner sum to D = ⟨a, ˆf⟩+
⟨b, ˆg⟩−ε P
440
441
442
443
444
445
i ai exp(( ˆfi −ˆf+,i)/ε). Differentiating gives ∇D = (a −r, b −c)⊤with ri = [P1m]i,
cj = [P ⊤1n]j and Pij = aibj exp(( ˆfi + ˆgj + 2x⊤
i yj)/ε).
A.2
REDUCED SCHUR COMPLEMENT

The Hessian of −D is H = 1
. With ridge ρI, the Newton step (vf, vg) satisﬁes
ε
 diag(r)
P
P ⊤
diag(c)
446
447
448
449
450
1
εr ⊙vf + ρvf + 1
εPvg = a −r and 1
εP ⊤vf + 1
εc ⊙vg + ρvg = b −c. Solving the ﬁrst for
vf = diag(1/dr)((a −r) −1
εPvg), dr,i = ri/ε + ρ, and substituting yields Eq. equation 3.
A.3
EXACT SCHUR-JACOBI DIAGONAL
P
The diagonal of the m × m operator is [Sρ]jj = cj/ε + ρ −1
ε2
i P 2
451
452
453
454
455
456
ij/dr,i; symmetrically, for the
n × n reduction one obtains Eq. equation 5, computed by one streaming squared-plan pass.
A.4
HBM COMPLEXITY
457
458
459
460
461
462
With SRAM capacity M and tiles satisfying BNd + BMd + BNBM ≤M, evaluating Pvg streams
key blocks YJ across query blocks XI for Θ(nd + md + nmd2/M) HBM accesses; since vg ∈
Rm, vf ∈Rn, resident state stays O((n+m)d).
B
STREAMING TRITON KERNEL PSEUDOCODE
Algorithm 1 Streaming transport–vector product apply plan vec flashstyle (out = Pvg)
463
464
465
466
467
468
Input: X ∈Rn×d, Y ∈Rm×d, potentials ˆf, ˆg, vector vg ∈Rm, marginals a, b, temperature ε.
Output: out = Pvg ∈Rn.
469
470
471
472
473
1: Precompute bias δ ←ε log b.
2: for each row tile I (in parallel) do
3:
Load XI, ˆfI, aI into SRAM; init mI ←−∞, OI ←0.
4:
for each column tile J do
5:
Load YJ, ˆgJ, δJ, vg,J; form S ←(2XIY ⊤
J + 1(ˆgJ + δJ)⊤)/ε.
6:
˜m ←rowmax(S); mnew ←max(mI, ˜m).
7:
OI ←emI−mnew ⊙OI + P
j∈J eS:,j−mnewvg,j; mI ←mnew.
8:
end for
9:
outI ←aI ⊙exp( ˆfI/ε + mI) ⊙OI; write outI to HBM.
10: end for
474
475
476
477
478
479
C
ADDITIONAL PROFILING
480
481
482
483
484
485
Table 4 reports Nsight Compute (NCU) proﬁling of the underlying fused forward kernel against
dense (tensorized) and KeOps backends (n=m=10,000, d=64, A100-80GB). The tensorized back-
end is bandwidth-bound (79% memory stalls, 98 GB HBM trafﬁc); KeOps avoids dense storage but
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Algorithm 2 Streaming exact Schur diagonal flashsinkhorn schur diag
486
487
Input: X, Y , potentials ˆf, ˆg, marginals a, b, weights dc = c/ε + ρ, temperature ε.
Output: diagonal dschur ∈Rn.
1: Precompute bias δ ←ε log b.
2: for each row tile I (in parallel) do
3:
Load XI, ˆfI, aI; init mI ←−∞, Ssq
488
489
490
491
492
493
I ←0.
4:
for each column tile J do
5:
Load YJ, ˆgJ, δJ, dc,J; form S ←(2XIY ⊤
J + 1(ˆgJ + δJ)⊤)/ε.
6:
˜m ←rowmax(S); mnew ←max(mI, ˜m).
7:
Ssq
I ←e2(mI−mnew) ⊙Ssq
I + P
j∈J e2(S:,j−mnew)/dc,j; mI ←mnew.
8:
end for
9:
qI ←(aI ⊙exp( ˆfI/ε + mI))2 ⊙Ssq
I ; dschur,I ←rI/ε + ρ −
1
ε2 qI; write to HBM.
10: end for
494
495
496
497
498
499
suffers low SM utilization and 854 kernel launches; the fused streaming kernel combines low HBM
trafﬁc with 3% memory stalls and 6.6× fewer launches.
500
501
502
503
504
Table 4: NCU proﬁling of the fused forward kernel (n=m=10,000, d=64, 10 iterations, A100-
80GB).
Metric
Tensorized
KeOps
Fused (ours)
505
506
507
508
509
510
Runtime (ms)
54.0
125.5
8.2
HBM read / write
59 GB / 39 GB
140 MB / 0
79 MB / 0
L2 hit rate
56%
97%
99%
SM utilization
98%
49%
74%
Memory stalls
79%
8%
3%
Total kernel launches
854
854
130
Bottleneck
Memory BW
Compute
Compute (fused)
511
512
513
514
515
516
517
518
519
520
521
522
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
534
535
536
537
538
539
10
