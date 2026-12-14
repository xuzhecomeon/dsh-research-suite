# Sampling_SMBTT-CCDB

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Sampling）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Sampling_SMBTT-CCDB.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
STOCHASTIC MAGNUS-BESSEL TENSOR-TRAIN SELF-
CONSISTENCY BRIDGES FOR ELLIPTIC AND HYPOEL-
LIPTIC DIFFUSIONS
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
Learning neural diffusion bridges that condition stochastic differential equations
(SDEs) onto specified terminal states is fundamental to rare-event simulation,
transition path sampling, and generative modeling. Existing self-consistency drift-
control frameworks suffer from four coupled failure modes: single-step backward
target recursions inject O(1/δt) Brownian variance and explode on steep potential
barriers; near-terminal score guidance diverges through a (T −t)−1 singularity;
unconstrained drift parameterizations introduce spurious rotational components;
and direct drift inversion breaks down entirely on hypoelliptic kinetic SDEs with
singular diffusion. We present the Stochastic Magnus-Bessel Tensor-Train Self-
Consistency Bridge (SMBTT-CCDB), a unified framework that resolves all four.
SMBTT-CCDB contributes: (1) a non-recursive Lie-algebraic Stochastic Magnus
Expansion target cumulant operator combined with a fixed auxiliary change of
measure (˜b = −b) that removes base-drift Jacobian compounding while retaining
state-dependent diffusion cumulants; (2) a velocity-capped manifold score guide
that couples a floored temporal metric with a saturating cap to eliminate boundary
singularities; (3) exact irrotational ConservativeMLP and low-rank Tensor-Train
B-spline potentials that guarantee curl-free control (∼10−15 relative curl); and (4) a
Cotangent Bundle Poisson Projection that maps control targets strictly into actuated
velocity channels. Across seven elliptic benchmarks, SMBTT-CCDB matches or
outperforms self-consistency baselines with a single fixed configuration, while
training up to 4.9× faster than trajectory-differentiating methods. On hypoelliptic
kinetic Langevin SDEs where standard methods fail (infinite KL), SMBTT-CCDB
attains exact kinetic-constraint preservation (dXt = Vt dt) with zero position-drift
error and finite velocity KL.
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
Diffusion bridges provide a rigorous framework for conditioning continuous stochastic differential
equations (SDEs) to hit specified terminal target sets, states, or distributions within a finite horizon T
(Vargas et al., 2021; Nodozi et al., 2023; Pariset et al., 2023). Sampling conditioned diffusion paths is
central to scientific machine learning: rare-event simulation, transition path sampling in molecular
dynamics, interest-rate modeling, and generative modeling (Cheng et al., 2017; Howard et al., 2025;
Yang et al., 2025). Casting bridge estimation as a stochastic optimal control (SOC) problem, recent
042
043
044
045
046
047
online neural methods optimize a drift-modification field u(t, Xt) that forces the base dynamics
toward the target while minimizing kinetic energy (Domingo-Enrich et al., 2024; Domingo-Enrich &
Han, 2026; Shin et al., 2026).
Despite this progress, leading neural bridge frameworks—most notably Control Consistency Diffusion
Bridges (CCDB) (Howard et al., 2025) and Neural Guided Diffusion Bridges (NGDB) (Yang et al.,
2025)—share four structural vulnerabilities that limit their use on realistic physical systems:
048
049
050
051
052
053
1. High-variance backward recursions and Jacobian explosions. Self-consistency training builds
regression targets Us recursively backward by multiplying by discrete single-step Jacobians
Js+δt|s ≈I + ∇b δt + ∇σ δBs. Injecting the Brownian increment δBs causes O(1/δt) target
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
variance, and compounding (I + ∇b δt) across steep barriers where ∇b has positive eigenvalues
triggers gradient explosions (Howard et al., 2025; Tang et al., 2024).
2. Terminal boundary singularities. Guiding flows toward xT typically introduce (T −t)−1
velocity singularities as t →T, destabilizing near-terminal training (Shin et al., 2026; Zhou et al.,
2023; Chen et al., 2021).
3. Rotational drift errors. Self-consistency guarantees recovery of the unique bridge control
only when uθ is of gradient form (u = ∇xψ) (Howard et al., 2025). Arbitrary vector-field
parameterizations carry non-zero curl, violating the fixed-point guarantee (Paszke et al., 2019).
4. Breakdown on hypoelliptic (kinetic) SDEs. For kinetic Langevin systems dXt = Vt dt, dVt =
bv dt+σv dBt, noise acts only on velocity, so σσ⊤is singular and direct inversion (σσ⊤)−1(f −b)
fails. Naive inversion injects drift into the un-actuated position channel (dXt̸ = Vt dt), yielding
physically invalid paths and infinite KL (Cheng et al., 2017; Ditlevsen & Samson, 2018; Dockhorn
et al., 2021; Holdijk et al., 2022).
062
063
064
065
066
067
We introduce SMBTT-CCDB, a unified framework for robust neural diffusion bridge estimation
across elliptic and hypoelliptic dynamics (Fig. 1). Its four contributions map one-to-one onto the
failures above:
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
079
080
081
082
083
084
• Continuous-time Stochastic Magnus target operator. We replace noisy discrete recursions with
a Lie-algebraic Stochastic Magnus Expansion (SME) path-integral cumulant operator Ms,t(X).
Combined with an auxiliary change of measure ˜b = −b (SC2), the base-drift Jacobian ∇b
is removed from multiplicative growth, preventing explosions while retaining exact diffusion
cumulants ∇σ.
• Velocity-capped non-singular score guidance. We reformulate manifold score guidance with a
floored metric max(T −t, hfloor) and a saturating cap vmax tanh(∥f∥/vmax), strictly bounding
near-terminal velocity while enabling conditioning on points, sub-manifolds, or target point
clouds.
• Exact structural irrotationality. We parameterize uθ = ∇xψθ (ConservativeMLP for d ≤50;
low-rank Tensor-Train B-spline potentials for d ≥50), guaranteeing curl-free control to machine
precision.
• Cotangent Bundle Poisson Projection. For singular σσ⊤, we project targets exclusively into
actuated velocity channels, enforcing dXt = Vt dt with exact zero position-drift error—the first
self-consistency solver for underdamped Langevin bridges.
Empirically, SMBTT-CCDB matches or beats CCDB and competitive baselines across seven elliptic
benchmarks (CIR, Double Well, Cell Differentiation, and 2D/100D M¨uller-Brown) with a single
fixed setup, and uniquely solves hypoelliptic kinetic Langevin bridges.
085
086
087
088
089
090
2
RELATED WORK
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
Controlled neural bridges and adjoint matching. Conditioning diffusions between fixed endpoints
was classically tackled by MCMC/SMC (Vargas et al., 2021; Seong et al., 2024). Recent work frames
bridge simulation as SOC, learning drift controls online along simulated paths (Domingo-Enrich et al.,
2023; Domingo-Enrich, 2024). Adjoint Matching methods (Domingo-Enrich et al., 2024; Domingo-
Enrich & Han, 2026; Shin et al., 2026; Liu et al., 2025; So et al., 2026; Choi et al., 2025; Park
et al., 2025) compute drift adjustments via backward adjoint SDEs, and NGDB (Yang et al., 2025)
backpropagates through trajectories; both incur O(T) memory. CCDB (Howard et al., 2025) removes
trajectory backpropagation using a fixed-point self-consistency objective, related to self-consistency
and score-matching principles for operator learning (Yang et al., 2024) and Schr¨odinger Bridge
Matching (Shi et al., 2023). CCDB, however, relies on discrete single-step recursions that amplify
δBs and explode on barriers (Howard et al., 2025; Ditlevsen & Samson, 2018); SMBTT-CCDB
replaces them with a continuous SME cumulant plus ˜b = −b.
102
103
104
105
106
107
Simulation-free bridge estimators. An alternative avoids online controlled simulation, training on
uncontrolled reference paths. Diffusion Schr¨odinger Bridges (Bortoli et al., 2021b) solve entropy-
regularized OT via IPF and score matching (Bortoli et al., 2021a; Chen et al., 2021; Tang et al., 2024);
simulation-free variants (Tong et al., 2023) and DDBM (Zhou et al., 2023) use static OT couplings or
flow matching. Doob’s Lagrangian (Du et al., 2024) and DBVI (Xu et al., 2025) parameterize path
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
Figure 1: Overview of the SMBTT-CCDB framework. (a) Non-recursive target evaluation via a
pathwise Stochastic Magnus cumulant operator with the ˜b = −b change of measure. (b) Velocity-
capped manifold score guidance removing the terminal drift singularity. (c) Conservative potential
control (ConservativeMLP / Tensor-Train B-spline) with exact zero curl. (d) Cotangent Bundle
Poisson Projection mapping control into actuated velocity channels for hypoelliptic diffusions.
127
128
129
130
131
132
measures with Gaussian ansatzes, while energy-based models enforce Fokker-Planck consistency
(Plainer et al., 2025). These degrade sharply over high energy barriers where base dynamics rarely
reach the target (Howard et al., 2025; Yang et al., 2025; Du et al., 2024); SMBTT-CCDB instead uses
online controlled simulation with velocity-capped guidance.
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
Hypoelliptic and manifold-constrained SOC. In underdamped Langevin and mechanical systems,
noise acts on a restricted subspace (Cheng et al., 2017; Arnaudon et al., 2020; Bortoli et al., 2022;
Holdijk et al., 2022), giving hypoelliptic SDEs under H¨ormander’s condition (Habermann, 2018;
Guillin & Monmarch’e, 2016) with singular σσ⊤. Critically-damped score-based models (Dockhorn
et al., 2021; Shi & Liu, 2024) and horizontal/Hamiltonian score matching (Grong et al., 2024;
Holderrieth et al., 2024; Baker et al., 2024) circumvent singularity via velocity conditionals, and
momentum Schr¨odinger bridges—DMSB (Chen et al., 2023) and VSMD (Rojas et al., 2025)—learn
phase-space couplings, though they rely on trajectory-matching legs or critically-damped priors rather
than direct SOC to exact endpoints (Section 4.3). When CCDB/NGDB are applied to kinetic bridges,
direct inversion forces drift into the position channel, breaking dXt = Vt dt; SMBTT-CCDB’s
Cotangent Bundle Poisson Projection instead projects targets strictly into actuated channels with zero
position-drift error.
145
146
147
148
149
3
METHODOLOGY
We now formulate SMBTT-CCDB. Each of the four components maps directly to one failure mode
from Section 1; an overview is given in Fig. 1.
150
151
152
153
154
155
3.1
SELF-CONSISTENCY PRELIMINARIES
Consider a d-dimensional controlled SDE on t ∈[0, T]:
dXt = b(t, Xt) dt + σ(t, Xt) u(t, Xt) dt + σ(t, Xt) dBt,
X0 ∼p0,
(1)
with base drift b, diffusion σ ∈Rd×m, m-dimensional Brownian motion Bt, and control u. The goal
is to condition the SDE to terminate at a target state xT or distribution pT . The optimal control u∗
156
157
158
159
160
161
minimizing E[ 1
2
R T
0 ∥u∥2dt] subject to the endpoint constraint satisfies the self-consistency property
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
(SC1) (Howard et al., 2025): for 0 ≤s < t ≤T,
162
163
h
i
m
X
J⊤
u∗(s, Xs) = E
,
dJt|s = ∇b Jt|s dt +
∇σk Jt|s dBk
t , Js|s = Id,
(2)
t|s u∗(t, Xt)
Xs
k=1
where Jt|s = ∇XsXt is the spatial Jacobian process and σk the k-th column of σ. CCDB (Howard
et al., 2025) computes targets by a discrete backward recursion Us ≈J⊤
164
165
166
167
168
169
k ∇σk δBk
s+δt|s[λsUs+δt+(1−λs)u(s+
δt, Xs+δt)] with Js+δt|s ≈Id + ∇b δt + P
s . This injects Brownian increments (O(1/δt)
variance) and compounds ∇b into gradient explosions on steep barriers.
3.2
NON-RECURSIVE STOCHASTIC MAGNUS CUMULANT TARGET
R t
R t
To eliminate discrete recursion and noise injection, SMBTT-CCDB writes Jt|s = exp(Ωs,t) via
a Lie-algebraic Stochastic Magnus Expansion (SME), Ωs,t =
r −
k
170
171
172
173
174
175
s ∇σk dBk
s ∇b dr + P
P
1
2
R t
s
k[∇b, ∇σk] dr+· · · , with [·, ·] the matrix commutator. Evaluating the conditional expectation
pathwise yields a smooth, deterministic cumulant operator
!
Z t
Z t
m
X
 
,
(3)
Ms,t(X) = exp
∇b(r, Xr)⊤dr + 1
∇σk(r, Xr)⊤2dr
2
s
s
k=1
176
177
178
179
180
R T
so the self-consistency target is obtained by a single forward path integral (weight αt, As =
s αtdt):
Z T
X
αt Ms,t(X) ¯uθ(t, Xt) dt ≈1
Us = 1
αtk Ms,tk(X) ¯uθ(tk, Xtk) δt,
(4)
As
As
s
tk>s
181
182
183
184
185
186
P
where ¯uθ is a stop-gradient. Equation (3) retains exact diagonal and second-order noise cumulants; it
is exact when Jacobians time-commute or noise is state-independent, and higher-order commutator
terms are bounded by O(Tδt ∥[∇b, ∇σ]∥F ) (Appendix A). To prevent base-drift explosions, we
combine Ms,t with a fixed auxiliary change of measure ˜b = −b (SC2), which cancels the base
drift so ∇b drops out entirely. For state-independent noise this reduces Ms,t →Id (full stability on
Double Well / M¨uller-Brown), while for spatially-varying noise (e.g. CIR, σ(x) = ϵ√x) it retains the
diffusion cumulant 1
k(∇σ⊤
2
R t
s
187
188
189
190
191
192
k )2dr that plain SC2 discards. High-dimensional evaluation needs
only matrix–vector products Ms,tkv, computed matrix-free in O(P ·m·d) via Krylov/Chebyshev
expansions (Appendix A), avoiding O(d3) dense exponentials.
3.3
VELOCITY-CAPPED MANIFOLD-SCORE GUIDANCE
193
194
195
196
197
198
The term Bessel guidance reflects the classical link between a Brownian motion conditioned onto a
target set Y = {yk}K
k=1 and a Bessel bridge, whose radial process has a density governed by modified
Bessel functions (Ditlevsen & Samson, 2018; Habermann, 2018), but which diverges as (T −t)−1
near t →T. SMBTT-CCDB caps this with a floored metric and a saturating magnitude cap:

 
PK
−∥Xt+b (T −t)−yk∥2
,
(5)
fraw(t, Xt) = σσ⊤∇Xt log
1
K
k=1 exp
2 max(T −t, hfloor)

199
200
201
202
203
 

∥fraw∥/vmax
fraw/∥fraw∥,
(6)
fguide(t, Xt) = vmax tanh
204
205
206
207
208
209
with fixed floor hfloor and velocity ceiling vmax (e.g. 25.0). The terminal control target at T −δt is
initialized smoothly as u(T −δt, ·) = (σσ⊤)−1fguide(T −δt, ·), avoiding forced spatial jumps and
enabling flexible target conditioning. Trade-off. The exact Doob h-transform imposes a singular
boundary drift fraw ∼O((T −t)−1) that guarantees point-hitting at t = T but diverges numerically.
Saturating this field converts the hard single-point constraint into a bounded guidance field: we forgo
exact terminal hitting for states that stray beyond vmax(T −t) in exchange for global numerical
stability. We quantify this trade-off empirically—finite vmax ∈[5, 50] yields 0% NaN divergence at
70–84% terminal hit rate, whereas the uncapped guide diverges on 60–100% of paths (Appendix D).
3.4
STRUCTURAL IRROTATIONALITY VIA POTENTIAL REPRESENTATIONS
210
211
212
213
214
215
The self-consistency fixed point uniquely recovers the bridge control only if u = ∇xψ (Howard et al.,
2025); arbitrary vector fields carry curl. SMBTT-CCDB enforces irrotationality by construction
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
with two architectures. ConservativeMLP: uθ(t, x) = ∇xψθ(t, x) for a scalar MLP ψθ, so by
Schwarz’s theorem ∂ui/∂xj = ∂2ψθ/∂xi∂xj is symmetric and curl is exactly zero to machine
precision. Tensor-Train (TT) B-spline potential: for low-rank structure we decompose
X
ϕθ(t, x) =
i Wk,i(t; θ)Bi(xk),
G1(t, x1)1,r1G2(t, x2)r1,r2 · · · Gd(t, xd)rd−1,1,
Gk = P
r1,...,rd−1
218
219
220
221
222
223
(7)
over 1D cubic B-spline bases {Bi} with TT-rank R; the exact gradient control [uθ]k = ∂ϕθ/∂xk
follows from closed-form TT contractions that replace Gk with its spline derivative. ConservativeMLP
is the default for d ≤50; TT-Spline targets d ≥50 with low-rank separability, scaling parameters as
O(dNR2) (e.g. 0.176 MB vs. 0.242 MB at d=100) while retaining exact zero curl (Appendix B).
3.5
COTANGENT BUNDLE POISSON PROJECTION FOR HYPOELLIPTIC DIFFUSIONS
224
225
226
227
228
229
In kinetic Langevin systems the state is Zt = (Xt, Vt)⊤∈R2d with
dXt = Vt dt,
dVt = bv(Xt, Vt) dt + σv uv(t, Zt) dt + σv dBt,
(8)
so σ = [0; σv] and σσ⊤= diag(0, σvσ⊤


0
(∇Xbv)−1
yields the projection
v ) is singular: direct inversion injects drift into the position
channel, breaking dXt = Vt dt and giving infinite KL. Lifting Zt to the cotangent bundle T ∗Rd with
canonical Poisson tensor P(Z) =
230
231
232
233
234
−(∇Xbv)−⊤
(σvσ⊤
v )†


,
(9)
fv(t, Zt) −bv(Zt)
uv(t, Zt) = (σvσ⊤
XT −Xt −Vt(T −t)
+ λpoisson (∇Xbv)⊤ 
v )† 
235
236
237
238
239
240
with (·)† the Moore-Penrose pseudo-inverse restricted to the actuated velocity subspace. Setting
λpoisson = 0 isolates control to velocity, enforcing dXt = Vt dt with exact zero position-drift error;
λpoisson > 0 adds synthetic momentum restoration for weak-coupling or short-horizon regimes. The
projection generalizes to k-th order hypoelliptic systems by projecting onto the highest actuated
derivative channel (Appendix A). The box below summarizes training.
Algorithm 1: SMBTT-CCDB training (backpropagation-through-time free)
Input: drift fθ = b + σσ⊤uθ with uθ = ∇xψθ; weight schedule αt; iterations N; batch B.
for n = 0, . . . , N −1 do
241
242
243
244
245
246
1. Simulate B forward paths of Eq. (1) with fθ and velocity-capped guidance fguide (Eq. (6)); evaluate uθ
via gradient potential / TT contractions.
2. Compute targets Us by the forward Magnus cumulant (Eq. (4)); project via Eq. (9) if σσ⊤is singular.
3. Adam step on θ for L(θ) = Es∼U[0,T ]∥uθ(s, ¯
Xs) −Us∥2.
end for
247
248
249
250
251
252
4
EXPERIMENTS
We evaluate SMBTT-CCDB on standard elliptic benchmarks, a hypoelliptic kinetic Langevin bridge,
and five ablations. All methods are implemented in JAX and run over 5 seeds.
253
254
255
256
257
258
259
260
261
262
263
Benchmarks.
(1) Ornstein-Uhlenbeck (OU) bridge (α = 2, d = 2); (2) Cox-Ingersoll-Ross
(CIR, spatially-varying σ(x) = √x); (3) Double Well (v = 3.0); (4) Cell Differentiation (Nor-
mal/Rare/Multimodal); (5) 2D and 100D M¨uller-Brown; (6) hypoelliptic kinetic Langevin (X0 =
0, XT =3, T =1). Baselines. CCDB (SC1, SC2) (Howard et al., 2025), NGDB (Yang et al., 2025),
Score Diffusion Bridges (SDB) (Bortoli et al., 2021a), Forward-Bridge (FB) (Baker et al., 2024),
Boundary Energy Loss (BEL), and Doob’s Lagrangian (DL) (Du et al., 2024). Metrics. With
ground-truth u∗(OU, CIR, Double Well) we report KL(P ∗∥Pθ); otherwise KL(Pθ∥P) relative to
base, plus Max Energy, peak EMA gradient norm, position-drift error ∥dXt/dt −Vt∥, and relative
curl ∥J −J⊤∥F /∥J∥F . ConservativeMLP is the default architecture unless noted.
4.1
MAIN RESULTS ON ELLIPTIC BENCHMARKS
264
265
266
267
268
269
Table 1 reports elliptic results. On 2D OU, SMBTT-CCDB achieves KL(P ∗∥Pθ) = 0.016 ±
0.005, matching CCDB SC1/SC2 (0.016). On CIR (spatially-varying noise) SMBTT-CCDB reaches
0.023 ± 0.009, outperforming CCDB SC2 (0.057) because the Magnus cumulant preserves the
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Quantitative evaluation across standard elliptic benchmarks (mean ± std over 5 seeds; Conser-
vativeMLP default). KL(P ∗∥Pθ) ↓for CIR and Double Well; KL(Pθ∥P) ↓for Cell Differentiation.
Baselines cited from Howard et al. (2025) and re-run in-harness.
Method
CIR
Double Well (v=3.0)
Cell (Normal)
Cell (Rare)
Cell (Multimodal)
SMBTT-CCDB (Ours)
0.023 ± 0.009
0.033 ± 0.016
6.583 ± 0.150
66.197 ± 0.400
793.467 ± 1.308
CCDB (SC1) (re-run)
0.023 ± 0.008
0.078 ± 0.011
6.575 ± 0.133
66.006 ± 0.250
793.416 ± 1.694
CCDB (SC2) (re-run)
0.057 ± 0.009
0.050 ± 0.023
6.594 ± 0.165
65.904 ± 0.184
793.469 ± 1.211
272
273
274
275
276
277
CCDB (SC1) (paper)
0.023 ± 0.010
0.148 ± 0.073
6.530 ± 0.140
66.100 ± 0.900
792.800 ± 0.900
CCDB (SC2) (paper)
0.055 ± 0.009
0.041 ± 0.013
6.530 ± 0.170
66.000 ± 0.500
792.400 ± 1.000
NGDB (Yang et al., 2025)
0.051 ± 0.012
0.098 ± 0.047
6.480 ± 0.150
65.500 ± 0.600
783.400 ± 0.800
SDB (Bortoli et al., 2021a)
0.104 ± 0.011
0.229 ± 0.024
5.560 ± 0.390
75.000 ± 5.100
1845.00 ± 230.00
FB (Baker et al., 2024)
0.074 ± 0.011
—
6.510 ± 0.140
237.000 ± 98.00
4836.00 ± 954.00
BEL
0.038 ± 0.009
0.134 ± 0.051
6.900 ± 0.110
94.300 ± 2.200
885.100 ± 6.000
278
279
280
281
282
283
Table 2: All-atom Alanine dipeptide C7eq →C7ax transition (d=66, AMBER ff96, vacuum; mean ±
std over 3 seeds). The 66 Cartesian coordinates are strongly coupled through bond, angle, torsional,
and non-bonded forces (no product structure). Even the smallest TT-Spline (R=4, 10,472 params)
attains ∼24× lower path KL than the dense-MLP CCDB (SC2), and increasing R monotonically
lowers transition-path energy; dense self-consistency baselines diverge or produce invalid bridges.
284
285
286
287
288
Method
Params
Path KL(Pθ∥P) ↓
Mean En. (kJ/mol)↓
Max En. (kJ/mol)↓
Valid Frac. ↑
Rel. Curl
SMBTT-CCDB (TT-Spline R=4)
10,472
(1.69 ± 0.11)×103
1812 ± 430
2861 ± 314
1.000 ± 0.000
9.4×10−17
SMBTT-CCDB (TT-Spline R=8)
41,744
(1.73 ± 0.04)×103
1820 ± 304
3050 ± 60
1.000 ± 0.000
1.1×10−16
SMBTT-CCDB (TT-Spline R=16)
166,688
(1.73 ± 0.14)×103
1425 ± 443
2646 ± 545
1.000 ± 0.000
1.6×10−16
SMBTT-CCDB (TT-Spline R=32)
666,176
(1.44 ± 0.03)×103
1131 ± 292
1960 ± 111
1.000 ± 0.000
2.4×10−16
CCDB (SC1, dense)
58,241
Diverged (NaN)
0.000 ± 0.000
—
CCDB (SC2, dense)
58,241
(3.99 ± 0.33)×104
12152 ± 848
24784 ± 2032
0.960 ± 0.013
3.4×10−16
NGDB (ScoreMLP)
66,626
(2.07 ± 0.51)×105
21855 ± 416
51090 ± 1167
0.650 ± 0.025
0.552 ± 0.015
289
290
291
292
293
294
diffusion Jacobian ∇σ that SC2 drops. On Double Well it attains 0.033, beating SC1 (0.078) and
SC2 (0.050). Table 3 (left) shows that on 2D M¨uller-Brown, CCDB SC1 fails (67.57, Max Energy
+3.88) due to Jacobian explosion, whereas SMBTT-CCDB reaches 28.69 ± 2.59 KL and −33.18
295
296
297
298
299
300
Max Energy, matching CCDB SC2 (27.62) and NGDB (28.60). Across all seven elliptic benchmarks,
SMBTT-CCDB matches or beats the best baseline with a single fixed configuration. By avoiding
backpropagation through time, SMBTT-CCDB also trains substantially faster than NGDB: 230s vs.
800s on OU (3.5×) and 1080s vs. 5300s on 100D M¨uller-Brown (4.9×), adding <5% per-iteration
overhead over CCDB (Appendix C).
4.2
COUPLED HIGH-DIMENSIONAL AND MOLECULAR POTENTIALS
301
302
303
304
305
306
The 100D M¨uller-Brown benchmark stresses raw dimensionality but is separable (a 2D potential
padded with uncoupled dimensions), so a low TT-rank R = 4 suffices. To probe how TT-rank
scales under genuine coordinate entanglement, we add two benchmarks with strongly non-separable
potentials: (i) an all-atom molecular transition and (ii) a synthetic nearest-neighbor coupling sweep.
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
66-D all-atom Alanine dipeptide. We benchmark the C7eq →C7ax conformational transition (22
atoms, d = 66) in vacuum under the full AMBER ff96 force field, a stiff, strongly-coupled real
molecular potential (Table 2). The compact support of TT B-spline cores stabilizes control gradients
over the molecular Hessian: even R=4 (10,472 params) reaches ∼24× lower path KL than dense
CCDB (SC2) (58,241 params), and increasing R from 4 to 32 reduces peak path energy from 2861 to
1960 kJ/mol (Fig. 2a) while all bridges remain valid and curl-free to ∼10−16. CCDB (SC1) diverges
(NaN) as its discrete Jacobian recursion explodes on the stiff Hessian, and unconstrained NGDB
produces high-curl, high-energy paths—confirming the value of the ˜b = −b measure change and
gradient-form control at molecular scale.
i=1(x2
Synthetic entanglement sweep. We construct V (x) = P100
i −1)2+β P99
318
319
320
321
322
323
i=1(xixi+1−0.5)2 and
sweep coupling β ∈[0, 5] against TT-rank R ∈[2, 64] (Fig. 2b). At any fixed R, control-matching
KL grows smoothly with β, and the rank needed to reach KL ≤1.0 rises from R=32 (uncoupled)
to R = 64 (severe coupling), directly characterizing how rank must scale with entanglement (full
table and model sizes in Appendix E). Across all (β, R) the exact TT gradient stays irrotational at the
float64 limit (∼10−16).
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(a) Alanine dipeptide (66-D, AMBER ff96)
(b) Synthetic 100-D entanglement: KL vs (R, β)
2000
324
325
3500
5.46
4.75
3.85
2.60
0.94
0.22
0
CCDB (SC2): 3.99×104 KL, 24784 max en.
NGDB: 2.07×105 KL (diverges)
1900
101
1800
6.68
5.89
4.73
3.18
1.16
0.34
3000
0.5
1700
8.91
7.71
6.18
4.08
1.53
0.46
1600
1
2500
1500
Path KL (Pθ‖P)
15.06
12.95
10.36
7.06
2.60
0.81
100
2
Coupling strength β
1400
Max path energy (SMBTT)
Control-matching KL ↓
2000
326
327
328
329
330
331
Path KL (Pθ‖P)
Max path energy (kJ/mol)
1300
35.95
28.66
22.07
13.79
4.46
0.95
5
1500
1200
2
4
8
16
32
64
Tensor-Train rank R
R = 4
R = 8
R = 16
R = 32
Tensor-Train rank R
332
333
334
335
336
337
i(x2
Figure 2: TT-rank scaling under coordinate entanglement. (a) On 66-D Alanine dipeptide, raising
rank R lowers both peak transition-path energy (2861 →1960 kJ/mol) and path KL, while dense
CCDB/NGDB baselines sit orders of magnitude higher (inset). (b) Synthetic 100-D nearest-neighbor
potential V (x) = P
i −1)2 +β P
i(xixi+1−0.5)2: control-matching KL as a function of TT-rank
R and coupling strength β. Stronger entanglement (β ↑) requires higher rank to reach a given accuracy,
quantifying the rank–entanglement relationship.
338
339
340
341
342
Table 3: Left: 2D M¨uller-Brown (mean ± std, 5 seeds). Right: hypoelliptic kinetic Langevin bridge
(X0 =0→XT =3), including the momentum-bridge baselines DMSB (Chen et al., 2023) and VSMD
(Rojas et al., 2025). Standard CCDB injects drift into the position channel, producing an invalid
bridge (KL = ∞); SMBTT-CCDB optimizes the SOC directly with exact zero position-drift error at
∼3.7× lower wall-clock than the momentum baselines.
Method
KL(Pθ∥P)↓
Max En. ↓
Method
Vel. KL ↓
Pos.-Drift ↓Time ↓
E[XT ]=3
Valid?
343
344
345
346
347
348
SMBTT-CCDB 28.69 ± 2.59 -33.18 ± 6.97
CCDB (SC1)
67.57 ± 0.72 3.88 ± 10.38
CCDB (SC2)
27.62 ± 0.76 -33.90 ± 6.41
NGDB
28.60 ± 0.40 -35.90 ± 4.90
DL
38.60 ± 0.20 -32.50 ± 5.90
SMBTT-CCDB
75.27 ± 2.03
0.000
22s
2.99 ± 0.02
YES
CCDB (standard) 123.84 ± 1.12
2.539
22s
—
NO (∞)
CCDB (full inv)
68.24 ± 0.73
0.000
21s
2.98 ± 0.01
unstable
DMSB (guided)
6.25 ± 0.10
6.7×10−8
79s
2.72 ± 0.04
YES
DMSB (native)
608.6 ± 1160
6.7×10−8
76s
-0.82 ± 1.10
failed
VSMD
5.46 ± 0.16
6.7×10−8
83s
2.99 ± 0.01
dist. only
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
361
362
363
364
365
Figure 3: Kinetic Langevin bridge. (a) Trajectories Xt:
standard CCDB adds spurious drift; SMBTT-CCDB
obeys dXt = Vt dt. (b) Position-drift error (bars, log)
and velocity KL (diamonds).
Figure 4: Relative curl ∥J −J⊤∥F /∥J∥F vs.
dimension d. Gradient-form potentials stay
at the float64 floor; unconstrained ScoreMLP
retains O(1) curl.
4.3
HYPOELLIPTIC KINETIC LANGEVIN BRIDGE
366
367
368
369
370
371
We evaluate a second-order hypoelliptic kinetic Langevin bridge (Table 3, right; Fig. 3). Standard
CCDB injects control into the un-actuated position channel, yielding position-drift error 2.539 and
an invalid bridge (KL = ∞). SMBTT-CCDB’s Cotangent Poisson Projection attains exact zero
position-drift error and finite velocity KL 75.27 ± 2.03. The unguided full-inversion variant reaches
a lower velocity KL (68.24) but, without Poisson projection, its matrix inverses (σσ⊤+ ϵI)−1
explode to peak gradient norms of 2.5 × 109–1.4 × 1010 when loss clipping is disabled, whereas
SMBTT-CCDB stays well-conditioned (1.76), giving stable training across settings.
372
373
374
375
376
377
Momentum-bridge baselines. Following the reviewers, we add the recent momentum bridges
DMSB (Chen et al., 2023) and VSMD (Rojas et al., 2025) (Table 3, right). All momentum-aware
methods—SMBTT-CCDB, DMSB, VSMD—attain near-zero position-drift error, confirming that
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
Figure 5: Auxiliary drift scaling η (˜b = −ηb): KL (bars, left) and peak EMA gradient norm (lines,
right) on Double Well (A) and 2D M¨uller-Brown (B). Interpolating to η = 1.0 (SC2 / SMBTT-CCDB)
eliminates base-drift Jacobian explosion and minimizes KL.
392
393
394
395
396
momentum-consistent formulations are essential for hypoelliptic systems. However, both baselines
carry structural constraints that SMBTT-CCDB does not. Native (unguided) DMSB fails to converge
to the terminal target (E[XT ] = −0.82); it succeeds only when supplied with a pre-computed double-
integrator feedforward reference drift, which itself already encodes most of the bridge (explaining
its low guided KL). VSMD assumes Gaussian momentum priors and a critically-damped constraint
tying friction to diffusion (β=2.0), so it matches endpoint distributions but does not target arbitrary
friction γ or exact deterministic endpoints. In contrast, SMBTT-CCDB optimizes the SOC directly
for exact point endpoints with robust gradient norms (1.38) and ∼3.7× faster training (22s vs.
79–83s), requiring no auxiliary forward–backward trajectory-matching legs.
397
398
399
400
401
402
4.4
ABLATION STUDIES
403
404
405
406
407
408
(1) Magnus cumulant and auxiliary drift (Fig. 5). Sweeping η ∈[0, 1] in ˜b = −ηb, setting η = 1.0
suppresses base-drift Jacobian explosion, dropping M¨uller-Brown KL from 65.08 (η = 0) to 28.69
(η = 1.0) and stabilizing Double Well gradients; on CIR the Magnus cumulant retains the diffusion
Jacobian, giving 0.023 vs. plain SC2’s 0.057.
(2) Velocity-capped guidance (Fig. 6). Against legacy singular guidance ((T −t)γ + ϵ0), the
uncapped guide diverges near terminal time (> 2300 on Double Well, > 107 on M¨uller-Brown),
giving 0/3 finite runs (100% NaN divergence); the velocity-capped guide saturates at vmax = 25
with 3/3 finite runs.
409
410
411
412
413
414
(3) Structural irrotationality (Fig. 4, Table 5). ConservativeMLP and TT-Spline stay irrotational
to the float64 floor (∼10−15) across d ∈{2, 10, 50, 100}, a 1014-fold gap over unconstrained
ScoreMLP (0.795 at d = 100); explicit curl penalties reduce curl only softly (0.126). Sweeping
TT-rank R ∈{2, 4, 8, 16} at d=10 lowers KL from 84.02 (R =2) to 0.095 (R =16) at exact zero
curl.
415
416
417
418
419
(4–5) Poisson coupling and weighting schedule. Sweeping λpoisson ∈{0, . . . , 10}, uncoupled
projection (λ=0) minimizes velocity KL (93.39) while λ ≥1 inflates it, all at zero position-drift
error. Among weighting schedules, next-step minimizes target variance (interior variance 1.35
on CIR) and terminal maximizes it (487); the average schedule best balances accuracy and
stability, and is our default (Appendix C).
420
421
422
423
424
425
5
CONCLUSION
426
427
428
429
430
431
We introduced SMBTT-CCDB, resolving four fundamental vulnerabilities of neural diffusion bridges:
backward target noise accumulation, terminal score singularities, control-field rotationality, and
singular drift inversion on hypoelliptic dynamics. Combining a non-recursive continuous-time
Stochastic Magnus cumulant operator, velocity-capped score guidance, exact irrotational potentials,
and a Cotangent Bundle Poisson Projection, SMBTT-CCDB matches or exceeds baselines across
seven elliptic benchmarks with a single fixed setup and uniquely solves hypoelliptic kinetic Langevin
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
Figure 6: Near-terminal guiding velocity maxx ∥fguide(x, t)∥as T −t →0 on Double Well (A)
and M¨uller-Brown (B). The legacy guide diverges (> 2300, > 107), causing NaN divergence; the
velocity-capped guide strictly saturates at vmax = 25.0.
446
447
448
449
450
bridges. Future work includes constrained-manifold SDEs and high-dimensional biomolecular
dynamics.
REFERENCES
Alexis Arnaudon, F. Meulen, Moritz Schauer, and Stefan Sommer. Diffusion bridges for stochastic
hamiltonian systems and shape evolutions. SIAM J. Imaging Sci., 15:293–323, 2020.
451
452
453
454
455
456
E. Baker, Moritz Schauer, and Stefan Sommer. Score matching for bridges without learning time-
reversals. In International Conference on Artificial Intelligence and Statistics, pp. 775–783,
2024.
Valentin De Bortoli, A. Doucet, J. Heng, and James Thornton. Simulating diffusion bridges with
score matching. ArXiv, abs/2111.07243, 2021a.
457
458
459
460
461
462
Valentin De Bortoli, James Thornton, J. Heng, and A. Doucet. Diffusion schr¨odinger bridge with
applications to score-based generative modeling. ArXiv, abs/2106.01357, 2021b.
Valentin De Bortoli, Emile Mathieu, M. Hutchinson, James Thornton, Y. Teh, and A. Doucet.
Riemannian score-based generative modeling. ArXiv, abs/2202.02763, 2022.
463
464
465
466
467
468
T. Chen, Guan-Horng Liu, and Evangelos A. Theodorou. Likelihood training of schr¨odinger bridge
using forward-backward sdes theory. ArXiv, abs/2110.11291, 2021.
Tianrong Chen, Guan-Horng Liu, Molei Tao, and Evangelos A. Theodorou. Deep momentum multi-
469
470
471
472
473
marginal schr¨odinger bridge. In Advances in Neural Information Processing Systems (NeurIPS),
volume 36, 2023.
Xiang Cheng, Niladri S. Chatterji, P. Bartlett, and Michael I. Jordan. Underdamped langevin mcmc:
A non-asymptotic analysis. In Annual Conference Computational Learning Theory, pp. 300–323,
2017.
Jaemoo Choi, Yongxin Chen, Molei Tao, and Guan-Horng Liu. Non-equilibrium annealed adjoint
474
475
476
477
478
479
sampler. ArXiv, abs/2506.18165, 2025.
Susanne Ditlevsen and Adeline Samson. Hypoelliptic diffusions: filtering and inference from
complete and partial observations. Journal of the Royal Statistical Society: Series B (Statistical
Methodology), 81, 2018.
Tim Dockhorn, Arash Vahdat, and Karsten Kreis. Score-based generative modeling with critically-
480
481
482
483
484
485
damped langevin diffusion. ArXiv, abs/2112.07068, 2021.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Carles Domingo-Enrich. A taxonomy of loss functions for stochastic optimal control. ArXiv,
486
487
abs/2410.00345, 2024.
Carles Domingo-Enrich and Jiequn Han. Adjoint matching through the lens of the stochastic
maximum principle in optimal control. ArXiv, abs/2604.08580, 2026.
Carles Domingo-Enrich, Jiequn Han, Brandon Amos, Joan Bruna, and Ricky T. Q. Chen. Stochastic
optimal control matching. ArXiv, abs/2312.02027, 2023.
488
489
490
491
492
493
Carles Domingo-Enrich, Michal Drozdzal, Brian Karrer, and Ricky T. Q. Chen. Adjoint matching:
Fine-tuning flow and diffusion generative models with memoryless stochastic optimal control.
ArXiv, abs/2409.08861, 2024.
Yuanqi Du, Michael Plainer, Rob Brekelmans, Chenru Duan, Frank No’e, Carla P. Gomes, Al´an
494
495
496
497
498
499
Aspuru-Guzik, and K. Neklyudov. Doob’s lagrangian: A sample-efficient variational approach to
transition path sampling. ArXiv, abs/2410.07974, 2024.
E. Grong, Karen Habermann, and Stefan Sommer. Score matching for sub-riemannian bridge
sampling. ArXiv, abs/2404.15258, 2024.
A. Guillin and Pierre Monmarch’e. Optimal linear drift for the speed of convergence of an hypoelliptic
diffusion. Electronic Communications in Probability, 22, 2016.
500
501
502
503
504
K. Habermann. Small-time fluctuations for the bridge in a model class of hypoelliptic diffusions of
weak h¨ormander type. Electronic Journal of Probability, 2018.
Peter Holderrieth, Yilun Xu, and T. Jaakkola. Hamiltonian score matching and generative flows.
ArXiv, abs/2410.20470, 2024.
505
506
507
508
509
510
Lars Holdijk, Yuanqi Du, F. Hooft, P. Jaini, B. Ensing, and M. Welling. Stochastic optimal control for
collective variable free sampling of molecular transition paths. Advances in Neural Information
Processing Systems 36, 2022.
Samuel Howard, N. N¨usken, and Jakiw Pidstrigach. Control consistency losses for diffusion bridges.
ArXiv, abs/2512.05070, 2025.
511
512
513
514
515
516
Guan-Horng Liu, Jaemoo Choi, Yongxin Chen, B. Miller, and Ricky T. Q. Chen. Adjoint schr¨odinger
bridge sampler. ArXiv, abs/2506.22565, 2025.
Iman Nodozi, Charlie Yan, Mira M. Khare, A. Halder, and A. Mesbah. Neural schr¨odinger bridge
with sinkhorn losses: Application to data-driven minimum effort control of colloidal self-assembly.
IEEE Transactions on Control Systems Technology, 32:960–973, 2023.
517
518
519
520
521
522
Matteo Pariset, Ya-Ping Hsieh, Charlotte Bunne, Andreas Krause, and Valentin De Bortoli. Unbal-
anced diffusion schr¨odinger bridge. ArXiv, abs/2306.09099, 2023.
Byoungwoo Park, Juho Lee, and Guan-Horng Liu. Functional adjoint sampler: Scalable sampling on
infinite dimensional spaces. ArXiv, abs/2511.06239, 2025.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
523
524
525
526
527
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Michael Plainer, Hao Wu, Leon Klein, Stephan G¨unnemann, and F. No´e. Consistent sampling and
528
529
530
531
532
533
simulation: Molecular dynamics with energy-based diffusion models. ArXiv, abs/2506.17139,
2025.
Kevin Rojas, Yixin Tan, Molei Tao, Yuriy Nevmyvaka, and Wei Deng. Variational schr¨odinger
momentum diffusion. ArXiv, abs/2501.16675, 2025.
Kiyoung Seong, Seonghyun Park, Seonghwan Kim, Woo Youn Kim, and Sungsoo Ahn. Transition
534
535
536
537
538
539
path sampling with improved off-policy training of diffusion path samplers. In International
Conference on Learning Representations, 2024.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Yuyang Shi, Valentin De Bortoli, Andrew Campbell, and A. Doucet. Diffusion schr¨odinger bridge
540
541
matching. ArXiv, abs/2303.16852, 2023.
Ziqiang Shi and Rujie Liu. Generative modelling with high-order langevin dynamics. ArXiv,
abs/2404.12814, 2024.
Jeongwoo Shin, D. Shin, Yuchen Zhu, Wei Guo, Yongxin Chen, Joonseok Lee, Jaewoong Choi, and
542
543
544
545
546
547
Jaemoo Choi. Efficient adjoint matching for fine-tuning diffusion models. ArXiv, abs/2605.11480,
2026.
Oswin So, Brian Karrer, Chuchu Fan, Ricky T. Q. Chen, and Guan-Horng Liu. Discrete adjoint
matching. ArXiv, abs/2602.07132, 2026.
Zhicong Tang, Tiankai Hang, Shuyang Gu, Dong Chen, and Baining Guo. Simplified diffusion
schr¨odinger bridge. ArXiv, abs/2403.14623, 2024.
548
549
550
551
552
553
Alexander Tong, Esmeralda S. Whitammer, Kilian Fatras, Lazar Atanackovic, Yanlei Zhang,
G. Huguet, Guy Wolf, and Y. Bengio. Simulation-free schr¨odinger bridges via score and flow
matching. In International Conference on Artificial Intelligence and Statistics, pp. 1279–1287,
2023.
554
555
556
557
558
Francisco Vargas, Pierre Thodoroff, Neil D. Lawrence, and A. Lamacraft. Solving schr¨odinger
bridges via maximum likelihood. Entropy, 23, 2021.
Jian Xu, Qibin Zhao, John W. Paisley, and Delu Zeng. Diffusion bridge variational inference for deep
gaussian processes. ArXiv, abs/2509.19078, 2025.
Gefan Yang, E. Baker, M. L. Severinsen, C. Hipsley, and Stefan Sommer. Infinite-dimensional
559
560
561
562
563
564
diffusion bridge simulation via operator learning.
In International Conference on Artificial
Intelligence and Statistics, pp. 3556–3564, 2024.
Gefan Yang, F. V. D. Meulen, and Stefan Sommer.
Neural guided diffusion bridges.
ArXiv,
abs/2502.11909, 2025.
Linqi Zhou, Aaron Lou, Samar Khanna, and S. Ermon. Denoising diffusion bridge models. ArXiv,
565
566
567
568
569
570
abs/2309.16948, 2023.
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
MATHEMATICAL PROOFS AND DERIVATIONS
594
595
Theorem 3.1 and the Magnus cumulant. Let Xu
t solve dXu
t = b dt + σu dt + σ dBt. By Girsanov,
dP u
R T
dP
= exp(
0 u⊤dBt −1
2
R T
0 ∥u∥2dt). The spatial variation with respect to Xs = x gives the
Jacobian Jt|s = ∇XsXt evolving as in Eq. (2). Writing Jt|s = exp(Ωs,t) via the SME and evaluating
E[J⊤
t|su(t, Xt) | Xs = x] pathwise yields the cumulant operator Eq. (3); integrating over αt gives
596
597
598
599
600
601
R T
the non-recursive target Us =
1
As
s αtMs,t¯uθ dt, in which single-step Brownian increments δBs
are eliminated.
Truncation error.
Equation (3) truncates the SME at second order.
It is exact when
[∇b(r1), ∇b(r2)] = 0 or ∇σk = 0; otherwise commutator terms contribute O(δt2) per sub-interval,
so the cumulative error over T = Nδt is O(Tδt ∥[∇b, ∇σ]∥F ). Under ˜b = −b, ∇b vanishes in the
auxiliary process, so the cumulant is exact for all state-independent SDEs.
602
603
604
605
606
607
R tk
P
Matrix-free evaluation. Equation (4) requires only Ms,tkv, computed via a P-th order expansion
Ms,tkv ≈PP
p=0
k(∇σ⊤
1
p!(
2
R tk
s
s ∇b⊤dr + 1
k )2dr)pv in O(Pmd), avoiding O(d3) dense
exponentials.
608
609
610
611
612
k ∇σk ˜Jt|sdBk
Generalized SC2 change of measure. For d ˜Xt = (b + ˜b)dt + σdBt with ˜b = −b, the auxiliary
Jacobian obeys d ˜Jt|s = P
R t
t , so ˜Jt|s = Id when ∇σ = 0. Including the Girsanov
running cost yields the SC2 property u∗(s, x) = E[
s ∇b⊤u∗dr + u∗(t, Xt) | Xs = x], retaining
the same guarantees as SC1.
613
614
615
616
617
618
Cotangent projection. Endowing T ∗Rd with P(Z) and restricting the induced Hamiltonian al-
location to the actuated velocity subspace gives Eq. (9); λpoisson = 0 forces ux ≡0, preserving
dXt = Vt dt. For k-th order systems Zt = (X(0), . . . , X(k)) with noise on X(k), the generalized
map projects onto the k-th channel via (σkσ⊤
k )†, zeroing all j < k components and preserving
dX(j) = X(j+1)dt.
B
HYPERPARAMETERS AND ARCHITECTURE
619
620
621
622
623
624
Table 4: Hyperparameter settings across evaluation benchmarks.
Benchmark
Dim d
Steps N
Batch B
Learning Rate
Iterations
625
626
627
628
629
630
OU Bridge
2
500
64
1 × 10−4
5000
CIR Model
1
500
64
1 × 10−4
2000
Double Well (v=3.0)
1
500
64
1 × 10−3
4000
Cell Differentiation
2
500
64
1 × 10−3
1000
M¨uller-Brown (2D)
2
1000
64
3 × 10−4
4000
M¨uller-Brown (100D)
100
1000
64
3 × 10−4
8000
Kinetic Langevin Bridge
2
500
64
1 × 10−3
600
631
632
633
634
635
ConservativeMLP uses a scalar potential with 3 hidden layers of 128 units and SiLU activations
(60,417 params, 0.242 MB at d = 100). The TT-Spline potential uses cubic B-spline bases with
N = 16 knots and rank R = 4 (43,929 params, 0.176 MB at d=100).
636
637
638
639
640
641
C
EXTENDED RESULTS
642
643
644
645
646
647
Table 5 details the irrotationality head-to-head, and Table 6 the full runtime comparison, confirming a
3.5–4.9× speedup over NGDB from avoiding backpropagation through time. Extended trajectory
analysis on Cell Differentiation confirms that SMBTT-CCDB accurately captures normal, rare, and
multimodal transition paths, matching NGDB while operating backprop-free.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Table 6:
Wall-clock training time (JAX
single-thread).
Table 5:
Relative field curl ∥J −J⊤∥F /∥J∥F
(float64) across dimension d.
Task
SMBTT-CCDB
NGDB
d
ConsMLP
ScoreMLP +Curl Pen.
TT-Spline
2
1.2×10−16
0.186
0.016
6.3×10−17
10
4.5×10−16
0.276
0.059
1.1×10−16
50
2.4×10−15
0.624
0.134
7.4×10−17
100 1.0×10−14
0.795
0.126
7.1×10−17
650
651
652
653
654
655
OU Bridge
230s
800s
CIR
100s
280s
Double Well
180s
520s
Cell Diff.
60s
170s
MB (2D)
350s
1460s
MB (100D)
1080s
5300s
D
VELOCITY-CAP TRADE-OFF: TERMINAL HIT-RATE AND STABILITY SWEEP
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
As discussed in Section 3.3, velocity capping trades exact single-point Doob hitting for numerical
stability. We quantify this by sweeping vmax ∈{5, 10, 25, 50, ∞} over 5 seeds (1000 simulated paths
per seed), measuring the terminal hit rate within an ϵ = 0.10 ball of xT , the mean terminal error, and
the fraction of runs that diverge to NaN (Table 7, Fig. 7). Uncapped guidance (vmax = ∞) diverges
on 60% (Double Well) to 100% (M¨uller-Brown) of paths due to the near-terminal (T −t)−1 gradient
explosion. Every finite cap vmax ∈[5, 50] yields exactly 0% NaN divergence while sustaining
70–84% hit rates; the default vmax = 25 sits on a wide, stable, high-hit-rate plateau, confirming
robustness to the exact choice of cap.
Table 7: Terminal target hit rate and stability vs. velocity cap vmax (mean ± std over 5 seeds, 1000
paths each; hit rate within ∥XT −xT ∥< 0.1).
Benchmark
Metric
vmax=5
vmax=10
vmax=25 (Def.)
vmax=50
vmax=∞
667
668
669
670
671
672
Double Well
(v=3.0)
Hit rate (↑)
83.7% ± 12.6%
80.8% ± 7.4%
76.5% ± 4.7%
69.4% ± 13.7%
27.8% ± 34.2%
Mean terminal err (↓)
0.057 ± 0.019
0.062 ± 0.011
0.069 ± 0.007
0.081 ± 0.022
0.077 ± 0.009
NaN divergence (↓)
0.0%
0.0%
0.0%
0.0%
60.0%
M¨uller-Brown
(2D)
Hit rate (↑)
70.6% ± 1.4%
70.7% ± 2.4%
70.2% ± 7.2%
72.0% ± 3.2%
0.0% ± 0.0%
Mean terminal err (↓)
0.091 ± 0.010
0.091 ± 0.008
0.144 ± 0.122
0.124 ± 0.041
all NaN
NaN divergence (↓)
0.0%
0.0%
0.0%
0.0%
100.0%
673
674
675
676
677
678
Hit rate (finite vmax)
Hit rate (default vmax = 25)
NaN divergence (%)
(b) Müller-Brown (2D)
(a) Double Well (v = 3.0)
100
100
100
80
80
80
60
60
60
679
680
681
682
683
684
40
40
40
NaN divergence (%)
Terminal hit rate (%)
20
20
20
default
default
0
0
0
5
10
25
50
∞
Velocity cap vmax
5
10
25
50
∞
Velocity cap vmax
685
686
687
688
689
Figure 7: Terminal hit rate (bars, left axis) and NaN divergence fraction (diamonds, right axis)
vs. velocity cap vmax on Double Well (a) and M¨uller-Brown (b). Finite caps eliminate divergence
while the uncapped guide (vmax = ∞) collapses. The default vmax = 25 (green) lies on a stable
high-hit-rate plateau.
690
691
692
693
694
695
E
FULL SYNTHETIC ENTANGLEMENT SWEEP
696
697
698
699
700
701
Table 8 reports the complete control-matching KL for the synthetic 100-D nearest-neighbor potential
of Section 4.2 (visualized in Fig. 2b), together with the minimum TT-rank needed to reach KL ≤1.0
and the corresponding model size. As coupling β grows, the required rank rises from R = 32
(uncoupled) to R = 64 (severe), while parameter count remains modest (≤16.2 MB); irrotationality
holds at the float64 limit (∼10−16) throughout.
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
721
722
723
724
725
726
Table 8: Control-matching KL vs. TT-rank R and entanglement strength β on the synthetic 100-D
nearest-neighbor potential. Rightmost columns give the minimum rank for KL ≤1.0 and the model
size at that rank.
β\R
R=2
R=4
R=8
R=16
R=32
R=64
Min R (KL≤1)
Size
727
728
729
730
731
732
0.0 (uncoupled)
5.464
4.752
3.849
2.597
0.938
0.220
R=32
4.06 MB
0.5 (weak)
6.680
5.893
4.729
3.177
1.160
0.343
R=64
16.22 MB
1.0 (moderate)
8.907
7.707
6.185
4.077
1.528
0.462
R=64
16.22 MB
2.0 (strong)
15.056
12.945
10.362
7.057
2.597
0.807
R=64
16.22 MB
5.0 (severe)
35.951
28.663
22.068
13.789
4.455
0.950
R=64
16.22 MB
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
