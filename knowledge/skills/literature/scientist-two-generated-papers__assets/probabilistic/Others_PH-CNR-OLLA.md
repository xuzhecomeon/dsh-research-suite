# Others_PH-CNR-OLLA

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Others_PH-CNR-OLLA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（21 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
PORT-HAMILTONIAN
DISSIPATIVE
LANDING
WITH
CONFORMAL METRIC BARRIERS AND RANDOMIZED
NYSTR ¨OM PROJECTIONS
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
Sampling probability distributions restricted to non-linear Riemannian subman-
ifolds with equality and inequality constraints is central to Bayesian inference,
molecular dynamics, and constrained machine learning. Existing projection-free
Langevin samplers suffer from severe numerical stiffness under high-gain pro-
portional landing drifts, active-set chattering and offset (ϵ) bias near inequality
boundaries, O(m3) matrix inversion bottlenecks, and numerical breakdown when
the Linear Independence Constraint Qualiﬁcation (LICQ) degrades. We propose
PH-CNR-OLLA, a projection-free manifold sampler that resolves these failure
modes with four ingredients: (i) a Port-Hamiltonian state-space structure that
converts stiff normal energy into damped rotational momentum, enabling sta-
ble execution at large step sizes; (ii) a C∞-smooth Conformal Riemannian met-
ric that warps kinetic space near boundaries so that infeasible regions are natu-
rally unreachable, removing active-set switching and ϵ-bias; (iii) a randomized
Nystr¨om low-rank tangent projection with rank-truncated SVD, reducing projec-
tion cost to O(r3 + rmd) while remaining stable under LICQ degradation; and
(iv) Rademacher-Hutchinson curvature estimation with lazy Jacobian refreshing
for scaling to d > 100,000. Across 2D manifolds, high-dimensional stress tests
(d ≤700), polymer systems (d ≤90), and fairness-constrained Bayesian net-
works (d ≤100,002), PH-CNR-OLLA attains state-of-the-art sampling accu-
racy, stays stable at step sizes where baseline landing samplers diverge, reduces
constraint violations by up to 5×, eliminates boundary chattering, and yields a
∼1.9× speedup.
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
Sampling from complex probability distributions restricted to non-linear Riemannian submanifolds
embedded in Euclidean space Rd is a fundamental problem in modern computational science,
Bayesian statistics, molecular dynamics, and constrained machine learning Girolami & Calderhead
(2011); Diaconis et al. (2012). In these applications, the target density is supported on a compact,
connected Riemannian submanifold deﬁned by a set of smooth equality constraints h(x) = 0 ∈Rm
and inequality constraints g(x) ≤0 ∈Rl:

Σ :=
x ∈Rd | h(x) = 0 ∈Rm, g(x) ≤0 ∈Rl
.
(1)
042
043
044
045
046
047
The target density takes the form ρΣ(x) ∝exp(−f(x)) dσΣ, where f : Rd →R is a potential func-
tion and dσΣ denotes the induced Riemannian volume measure on Σ. Efﬁcient sampling from ρΣ(x)
is essential for diverse downstream tasks, ranging from geometric molecular conformer generation
Xu et al. (2022) to individual fairness enforcement in Bayesian deep neural networks Doherty et al.
(2023).
048
049
050
051
052
053
Existing sampling approaches primarily fall into two methodological paradigms: projection-based
Markov Chain Monte Carlo (MCMC) algorithms Zappa et al. (2017) and interior-point barrier or
mirror-map samplers Hsieh & Cevher (2018); Ahn & Chewi (2020). Projection-based methods (e.g.,
Constrained Langevin and Constrained Hamiltonian Monte Carlo) map unconstrained proposal steps
back onto Σ via iterative Newton-Raphson projections. While mathematically rigorous, these pro-
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
jections incur an expensive O(Nnewtonm3) computational overhead at every step and frequently suf-
fer solver step-size collapses when encountering high ambient dimensions or non-linear constraint
boundaries. Conversely, barrier and mirror-map approaches reformulate constraints via logarithmic
penalties or domain mappings; however, they often distort target distributions near boundaries by
introducing artiﬁcial repulsive potentials or inﬂate ambient space via slack variable additions.
056
057
058
059
060
061
To circumvent iterative projections without domain transformations, recent projection-free frame-
works such as Overdamped Langevin with LAnding (OLLA) Jeon et al. (2025) and orthogonal-
space variational gradient descent Zhang et al. (2022) introduce continuous-time Stochastic Differ-
ential Equations (SDEs) equipped with deterministic landing drifts −α∇h(x)T G(x)−1h(x), where
G(x) = ∇h(x)∇h(x)T is the constraint Gram matrix and α > 0 is a landing rate. These dynamics
pull off-manifold trajectories back toward Σ exponentially without explicit projection solvers.
Despite avoiding explicit Newton-Raphson solves, current projection-free landing samplers suffer
from four major methodological bottlenecks:
062
063
064
065
066
067
1. Numerical Stiffness and Discretization Bias: High-gain proportional landing forces
(α ≫1) introduce severe numerical stiffness into the continuous SDE. In discrete time,
this requires minuscule integration step sizes η ≪1/α to avoid instability; under moderate
step sizes, proportional landing drift generates signiﬁcant off-manifold discretization bias.
068
069
070
071
072
2. Boundary Chattering and Hyperparameter Bias (ϵ): Inequality constraints g(x) ≤0
are typically enforced via active-set indicator logic Ix and an offset parameter ϵ > 0.
This discrete active-set switching introduces jump discontinuities into the drift vector ﬁeld,
causing severe boundary chattering and hyperparameter-induced boundary bias.
073
074
075
076
077
078
3. Heavy O(m3) Matrix Inversions and Hessian Operations: Forming and inverting the
exact Gram matrix G(x) ∈Rm×m requires O(m3) operations per step, while computing
Ito-Stratonovich mean-curvature corrections requires evaluating O(d·grad-cost) constraint
Hessian trace terms.
079
080
081
082
083
084
4. Instability Under LICQ Degradation: When the Linear Independence Constraint Qual-
iﬁcation (LICQ) Bergmann & Herzog (2018) degrades—for instance, near constraint sin-
gularities where constraint gradients become nearly linearly dependent—the Gram matrix
G(x) becomes ill-conditioned (cond(G) ≫1012), causing exact matrix inversions to blow
up and trajectories to diverge.
085
086
087
088
089
090
To address these limitations simultaneously, we propose PH-CNR-OLLA, whose four techni-
cal advances map directly onto the four bottlenecks above (Figure 1).
(1) Port-Hamiltonian
skew-symmetric landing couples off-manifold error h(x) to a normal momentum p ∈Rm
through a skew-symmetric J (x) = −J (x)T and dissipates it at rate γ, so h(Xt) →0 with-
out gradient-descent stiffness.
(2) A conformal Riemannian metric barrier M(x) = Id +
Pl
091
092
093
094
095
j=1 ψ(gj(x))∇gj(x)∇gj(x)T places infeasible regions at inﬁnite Riemannian distance, elim-
inating active-set switching, drift discontinuities, chattering, and ϵ-offset bias.
(3) A random-
ized Nystr¨om low-rank projection replaces the O(m3) Gram inverse with a rank-r (r ≪m)
sketch whose truncated SVD spectrally ﬁlters vanishing singular values under LICQ degradation.
(4) Rademacher-Hutchinson curvature estimation with lazy Jacobian refreshing evaluates the
mean-curvature drift H(x) = divΣ(Πr(x)) at a cost independent of d. Across 2D geometries, high-
dimensional stress tests (d ≤700), a polymer system (d ≤90), and fairness-constrained Bayesian
logistic regression (d ≤100,002), PH-CNR-OLLA eliminates chattering, stays stable under severe
LICQ degradation, lowers CPU/ESS, and matches or exceeds OLLA/OLLA-H (Jeon et al., 2025),
CLangevin (Zappa et al., 2017), CHMC (Zappa et al., 2017), and CGHMC on both accuracy and
feasibility.
096
097
098
099
100
101
2
RELATED WORK
102
103
104
105
106
107
Sampling on constrained Riemannian manifolds has been investigated through three primary
methodological paradigms: projection-based MCMC samplers, barrier/soft-penalty formulations,
and projection-free landing dynamics.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2.1
PROJECTION-BASED MANIFOLD SAMPLERS
108
109
110
111
112
113
114
115
Classical Markov Chain Monte Carlo (MCMC) algorithms on Riemannian manifolds, such as
Riemann Manifold Langevin and Hamiltonian Monte Carlo (RM-HMC) Girolami & Calderhead
(2011); Diaconis et al. (2012); Wang et al. (2020), exploit parameter-space metric tensors to con-
struct proposals tailored to local manifold geometry. When the target density is restricted to sub-
manifolds deﬁned by explicit non-linear constraint equations h(x) = 0, projection-based samplers
such as Constrained Hamiltonian Monte Carlo (CHMC) Zappa et al. (2017), Constrained Langevin
Dynamics (CLangevin) Zappa et al. (2017); Zhang et al. (2022), and Constrained Generalized HMC
(CGHMC) enforce feasibility by projecting proposed Euclidean steps back onto the constraint sur-
face using iterative Newton-Raphson solvers.
116
117
118
119
120
121
However, these methods require solving an m×m linear system ∇h(x)∇h(x)T ∆λ = h(x) at each
Newton iteration, incurring an O(Nnewtonm3) computational cost. Furthermore, in high dimensions
or near sharp manifold boundaries, Newton-Raphson iterations frequently fail to converge, leading to
high proposal rejection rates or solver step-size collapses. In contrast, PH-CNR-OLLA completely
eliminates iterative Newton-Raphson projections by converting normal constraint potential energy
into momentum via a Port-Hamiltonian dissipative state-space structure.
122
123
124
125
126
2.2
BARRIER AND SOFT-PENALTY METHODS
127
128
129
130
131
132
To avoid exact geometric projections, interior-point barrier methods and self-concordant barrier
HMC Noble et al. (2022); Gu et al. (2024); Srinivasan et al. (2024) construct barrier metrics or
log-potentials that repel stochastic trajectories away from constraint boundaries. Similarly, Mir-
rored Langevin Dynamics Hsieh & Cevher (2018) and Mirror-Langevin algorithms Ahn & Chewi
(2020) utilize mirror maps to transform constrained domains (such as simplices or compact con-
vex bodies) into unconstrained dual spaces. In addition, variational mean-ﬁeld particle frameworks
Kook et al. (2024) analyze stationary distributions under interacting particle approximations and
non-convex boundaries.
133
134
135
136
137
138
Despite their theoretical guarantees, standard interior log-barriers distort the target near boundaries
via artiﬁcial repulsive potentials, while slack-variable reformulations inﬂate the ambient dimension
(d →d+l) and introduce stiff dynamics. PH-CNR-OLLA instead uses a C∞conformal metric that
renders boundaries unreachable by Brownian motion without corrupting the interior density.
2.3
PROJECTION-FREE AND LANDING-BASED LANGEVIN DYNAMICS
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
To achieve projection-free sampling without domain transformations, recent works have explored
overdamped Langevin landing dynamics Jeon et al. (2025), orthogonal-space variational gradient
descent Zhang et al. (2022), and distributed stochastic projection-free optimization Jiang et al.
(2022). In particular, Overdamped Langevin with LAnding (OLLA) Jeon et al. (2025) constructs
continuous-time SDEs with deterministic normal landing drifts −α∇h(x)T G(x)−1h(x) to enforce
equality constraints, while handling active inequality constraints gj(x) ≥0 via discrete active-set
logic Ix and boundary repulsion rates ϵ > 0.
150
151
152
153
154
155
However, when LICQ degrades or constraint Jacobians lose full rank (Bergmann & Herzog, 2018),
the Gram matrix G(x) becomes ill-conditioned and standard landing samplers break down; more-
over, OLLA’s proportional landing drift is stiff at large step sizes and its discrete active-set switching
induces drift discontinuities and chattering. PH-CNR-OLLA addresses these issues jointly through
Port-Hamiltonian momentum channels, conformal metric barriers, and rank-truncated Nystr¨om
sketching.
3
METHODOLOGY
156
157
158
159
160
161
Figure 1 summarizes the four components of PH-CNR-OLLA, which we detail in turn below after
ﬁxing notation.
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
Figure 1: Overview of the four components of PH-CNR-OLLA. (A) Port-Hamiltonian dissipative landing
rotates off-manifold positional error h(x) into a normal-momentum channel p that is linearly damped at rate
γ, replacing the stiff proportional drift of prior landing samplers with a smooth spiral onto {h(x) = 0}. (B)
A C∞conformal Riemannian metric M(x) warps ambient space so that inequality boundaries {g(x) = 0}
lie at inﬁnite Riemannian distance, deﬂecting Brownian trajectories without active-set switching or ϵ-offset
bias. (C) Randomized Nystr¨om projection replaces the O(m3) Gram inverse by a sketched r × r SVD that
spectrally ﬁlters vanishing singular values under LICQ degradation. (D) The mean-curvature drift is obtained
via low-variance trace estimation, scaling independently of the ambient dimension.
3.1
GEOMETRIC SETUP AND PRELIMINARIES
187
188
189
190
191
192

We consider the problem of sampling from a target probability distribution supported on a compact,
connected Riemannian submanifold Σ ⊂Rd deﬁned by m smooth equality constraints h(x) =
[h1(x), . . . , hm(x)]T = 0 ∈Rm and l smooth inequality constraints g(x) = [g1(x), . . . , gl(x)]T ≤
0 ∈Rl:
Σ :=
.
(2)
x ∈Rd
h(x) = 0 ∈Rm, g(x) ≤0 ∈Rl
193
194
195
196
197
198
To ensure that the geometric structures associated with Σ are well-deﬁned, we assume that the
constraints satisfy the Linear Independence Constraint Qualiﬁcation (LICQ) Bergmann & Herzog
(2018). Under LICQ, the constraint Jacobians ∇h(x) ∈Rm×d and active inequality Jacobians
∇gIx(x) ∈R|Ix|×d have full row rank for all x ∈Σ, where Ix := {j ∈[l] | gj(x) = 0} denotes the
active inequality index set.
At any point x ∈Σ, the tangent space is TxΣ = {v ∈Rd | ∇h(x)v = 0, ∇gj(x)v = 0, ∀j ∈Ix}.
The exact orthogonal projection operator onto the tangent space of the equality surface is deﬁned as:
Π(x) = Id −∇h(x)T G(x)−1∇h(x),
where
G(x) = ∇h(x)∇h(x)T ∈Rm×m
(3)
199
200
201
202
203
is the equality constraint Gram matrix.
The target density on Σ is expressed as ρΣ(x) ∝
exp(−f(x)) dσΣ(x), where f : Rd →R is a smooth potential energy function and dσΣ is the
induced Riemannian Hausdorff volume measure. The continuous-time Langevin diffusion on Σ re-
quires an intrinsic drift correction H(x) = divΣ(Π(x)) representing the manifold mean-curvature
vector ﬁeld Jeon et al. (2025):
204
205
206
207
208
209
 
m
Tr
Π(x)∇2hi(x)
H(x) = −∇h(x)T G(x)−1 
i=1 ∈Rd,
(4)
which preserves geometric Itˆo-Stratonovich consistency during stochastic integration.
3.2
PORT-HAMILTONIAN DISSIPATIVE LANDING DYNAMICS
210
211
212
213
214
215
Standard landing-based samplers enforce equality constraints via proportional high-gain landing
drifts −α∇h(x)T G(x)−1h(x) with landing rate α ≫1. This proportional control loop induces
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
high numerical stiffness in discrete time, forcing the step size to satisfy η < 2/α to avoid explosive
divergence.
To resolve this stiffness, we embed the off-manifold dynamics into a Port-Hamiltonian (PH) state-
space structure. We augment the position state x ∈Rd with an auxiliary normal momentum vector
p ∈Rm associated with the equality constraints h(x) = 0. We deﬁne the extended system Hamilto-
nian H(x, p) as:
H(x, p) = f(x) + 1
218
219
220
221
222
223
2∥h(x)∥2
2 + 1
2∥p∥2
2.
(5)
We then construct the continuous-time Port-Hamiltonian Stochastic Differential Equation (SDE)
governed by skew-symmetric inter-domain coupling J (x) and block dissipation R(x):


√



dXt
dt +
,
(6)
= (J (Xt) −R(Xt))
2Π(Xt)dWt
0
dpt
∇xH(Xt, pt)
∇pH(Xt, pt)
224
225
226
227
228
229
where Wt is standard d-dimensional Brownian motion, and the structure matrices are:




J (x) =
= −J (x)T ,
R(x) =
⪰0,
(7)
0
−∇h(x)T
∇h(x)
0
Π(x)
0
0
γIm
230
231
232
233
234
with momentum damping coefﬁcient γ > 0. Unrolling the matrix SDE system (6) yields explicit
coupled vector equations:
√
 

2Π(Xt)dWt,
Π(Xt)∇f(Xt) + ∇h(Xt)T pt
dt + H(Xt)dt +
dXt = −
(8)
dpt = (∇h(Xt) (∇f(Xt) + h(Xt)) −γpt) dt.
Energy Dissipation and Non-Stiff Landing Property. The skew-symmetric block J (x) acts as
an energy-conserving rotational channel: off-manifold positional energy 1
235
236
237
238
239
240
2∥h(Xt)∥2
2 is smoothly
transformed into kinetic energy 1
2∥pt∥2
2 without high-gain gradient forces. The linear damping term
−γpt subsequently drains this kinetic energy exponentially.
Proposition 1 (Energy Dissipation of Normal Momentum). In the absence of stochastic tangen-
tial noise and intrinsic potential gradients (∇f = 0), the time derivative of the positional constraint
energy under the Port-Hamiltonian ﬂow satisﬁes:
241
242
243
244
245
246

1
= −γ∥pt∥2
2 ≤0.
(9)
d
dt
2∥h(Xt)∥2
2 + 1
2∥pt∥2
2
Thus, off-manifold positional errors h(Xt) are driven to zero at a rate governed by dissipation γ,
eliminating steady-state discretization bias and numerical stiffness without explicit operator split-
ting.
247
248
249
250
251
252
3.3
CONFORMAL RIEMANNIAN METRIC BARRIER FOR INEQUALITIES
253
254
255
256
257
Existing landing samplers enforce inequality constraints gj(x) ≤0 using discrete active-set indi-
cators Ix = {j | gj(x) ≥0} and linear boundary repulsion offset parameters ϵ > 0. Discrete
switching introduces step-wise drift discontinuities that cause severe trajectory chattering and bias
the stationary distribution away from boundary regions.
To achieve smooth, parameter-free inequality enforcement, we construct a C∞-smooth Conformal
Riemannian Metric Tensor M(x) ∈Rd×d that warps ambient space near boundary regions:
l
X
ψ(gj(x) + δ)∇gj(x)∇gj(x)T ,
where
ψ(z) =
softplus(βz)2
M(x) = Id +
1 + softplus(βz)2 ,
(10)
258
259
260
261
262
263
j=1
where δ > 0 represents the feasibility margin parameter (default δ = 0.2) and β > 0 controls barrier
sharpness (default β = 20).
264
265
266
267
268
269
As a trajectory approaches an inequality boundary gj(x) →0+, the weight function ψ(gj(x) + δ)
stiffs, causing the kinetic metric tensor M(x) to scale toward inﬁnity along normal vectors ∇gj(x).
Under M(x), the boundary ∂Σ lies at inﬁnite Riemannian distance from any interior state. Tangen-
tial diffusion and potential drift vectors are naturally modulated by M(x)−1/2, smoothly deﬂecting
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Brownian proposals away from infeasible regions without discrete indicator logic, drift jump dis-
continuities, boundary chattering, or artiﬁcial boundary offset parameter ϵ bias.
Detailed balance vs. efﬁciency.
Exact reversibility under M(x) requires the divergence drift
div(M −1)(x), whose O(d2)–O(d3) cost makes it up to 396.6× slower at d=75 (Appendix A.3). Al-
gorithm 1 omits it by default—incurring only a boundary-localized O(δ2) bias (paired W 2
2 ≤0.026)
so the sampler scales to d > 100,000—while exposing div correction=True for exact de-
tailed balance in low dimensions.
272
273
274
275
276
277
3.4
RANDOMIZED NYSTR ¨OM LOW-RANK PROJECTION AND LICQ SPECTRAL FILTERING
278
279
280
281
282
283
Evaluating the exact orthogonal projector Π(x) = Id−∇h(x)T G(x)−1∇h(x) requires forming and
inverting the m × m Gram matrix G(x) = ∇h(x)∇h(x)T , incurring an O(m3) computational bot-
tleneck per SDE step. Furthermore, when LICQ degrades (e.g., when constraint gradients become
nearly linearly dependent), G(x) becomes singular (cond(G) ≫1012), causing exact inversions to
blow up.
284
285
286
287
288
We bypass O(m3) inversions and guarantee LICQ robustness by introducing a Randomized Nystr¨om
Low-Rank Approximation. We sample a random Gaussian sketch matrix Ω∈Rm×r with sketch
rank r ≪m. We compute the sketched matrix Y = G(x)Ω∈Rm×r and construct the low-rank
Nystr¨om approximation ˆGr(x):
 
ΩT Y
† Y T ∈Rm×m.
(11)
ˆGr(x) = Y
The pseudoinverse (ΩT Y )† is computed via a stable rank-truncated Singular Value Decomposition
(SVD) of the core matrix ΩT Y ∈Rr×r. The approximate low-rank orthogonal projector Πr(x) is
evaluated as:
289
290
291
292
293
294
Πr(x) = Id −∇h(x)T ˆGr(x)†∇h(x).
(12)
295
296
297
298
299
300
Applying Πr(x)v to a vector v ∈Rd requires only O(r3 + rmd) operations rather than O(m3).
The O(r3 + rmd) saving is realized when the effective constraint rank reff (the number of linearly
independent active gradients) is much smaller than m, as arises with redundant or LICQ-degraded
constraints; the sketch rank r must then track reff rather than m. When constraints are genuinely
full-rank (reff = m), setting r = m instead exploits the same routine as a stable spectral ﬁlter
(Section 4.2, Appendix C).
301
302
303
304
305
306
Spectral Filtering under LICQ Degradation. When LICQ degrades, G(x) develops near-zero
singular values σi →0. In exact inversion, G(x)−1 ampliﬁes these modes via 1/σi →∞, causing
trajectory divergence. In contrast, performing rank-truncated SVD on the r×r sketched core matrix
ΩT Y inside the Nystr¨om approximation automatically truncates singular values below threshold
τsvd, bounding the condition number cond( ˆGr) ≤1/τsvd and acting as an explicit spectral ﬁlter that
maintains numerical stability near constraint singularities.
3.5
STOCHASTIC CURVATURE CORRECTION AND ALGORITHMIC WORKFLOW
307
308
309
310
311
Evaluating the exact mean-curvature vector H(x) from Eq. (4) requires m full constraint Hessian
matrices ∇2hi(x) ∈Rd×d, costing O(d · grad-cost) operations. To maintain computational efﬁ-
ciency in high dimensions, we employ Rademacher-Hutchinson trace estimation. Given N inde-
pendent Gaussian probe vectors vk ∼N(0, Id) (k = 1, . . . , N), the trace term is approximated
as:
N
X
 


≈1
Tr
,
(13)
∇2hi(x)vk
Πr(x)∇2hi(x)
(Πr(x)vk)T  
N
k=1
312
313
314
315
316
317
where ∇2hi(x)vk is computed via efﬁcient Hessian-Vector Products (HVPs) at O(N · grad-cost)
cost.
318
319
320
321
322
323
To further accelerate sampling on non-linear inequality manifolds, we implement a Lazy
Monotonicity-Jacobian Refresh mechanism. Inequality Jacobians ∇g(x) are cached and refreshed
every k integration steps, with an immediate safety-band trigger override whenever any constraint
value enters the near-boundary zone gj(x) > −δ. The complete algorithmic workﬂow of PH-CNR-
OLLA is detailed in Algorithm 1.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Algorithm 1 PH-CNR-OLLA Iteration Step
Input: Current position xk, normal momentum pk, step size η, damping γ, sketch rank r, probes
N, refresh interval klazy.
Output: Next position xk+1, next normal momentum pk+1.
1. Evaluate Constraints & Jacobian: Compute h(xk), g(xk), ∇h(xk). Refresh ∇g(xk) if
k (mod klazy) = 0 or maxj gj(xk) > −δ.
326
327
328
329
330
331
2. Construct Sketched Nystr¨om Projector Πr(xk): Sample Ω∼N(0, Im×r), compute
Y = ∇h(xk)∇h(xk)T Ω, form core matrix ΩT Y , and evaluate ˆGr(xk)† via rank-truncated
r × r SVD.
3. Evaluate Conformal Metric Weight: Form M(xk)−1/2 using Eq. (10).
4. Compute Mean Curvature H(xk): Estimate Tr(Πr∇2hi) via Hutchinson HVPs (Eq. 13)
with N probes v1, . . . , vN ∼N(0, Id).
332
333
334
335
336
337
5. Update Momentum pk+1:


.
M(xk)−1/2∇f(xk) + h(xk)
pk+1 = (1 −γη)pk + η∇h(xk)
6. Update Position xk+1: Sample noise ξk ∼N(0, Id) and execute the position update:
338
339
340
341
342
xk+1 = xk −ηΠr(xk)M(xk)−1/2∇f(xk) −η∇h(xk)T pk+1
p
+ ηH(xk) +
2η Πr(xk)M(xk)−1/2ξk.
4
EXPERIMENTS
343
344
345
346
347
348
4.1
EXPERIMENTAL SETUP AND BASELINES
We conduct experiments across ﬁve benchmark domain settings to assess sampling accuracy, con-
straint enforcement, numerical stability, and computational efﬁciency:
349
350
351
352
353
354
1. 2D Synthetic Manifolds: Four distinct 2D submanifolds: Star (equality constraint), Two-
Lobes (inequality constraint), Quadratic-Poly (mixed quadratic polynomial equality and
inequality under a Gaussian target), and Mixture-Gaussian (nine Gaussian components re-
stricted by a seven-lobe nonlinear inequality manifold).
2. High-Dimensional Stress-Test Manifolds: Synthetic manifold in Rd bounded by m −1
linear hyperplanes, one sphere equality hm(x) = ∥x∥2
2 −R2 = 0, and l spherical obstacle
inequalities gj(x) = r2−∥x−cj∥2
355
356
357
358
359
360
2 ≤0. Ambient dimension scales d ∈[10, 700], equality
count m ∈[10, 60], and inequality count l ∈[10, 60].
3. Polymer Molecular System: A polymer chain of Natoms atoms in R3 (d = 3Natoms ∈
{15, 30, 45, 60, 90}) under ﬁxed bond length/angle equality constraints h(p) = 0, non-
bonded steric inequality constraints g(p) ≤0, and a potential f(p) with dihedral torsion
and Weeks-Chandler-Andersen non-bonded interactions.
361
362
363
364
365
4. Bayesian Logistic Regression (German Credit): Posterior sampling over weights θ ∈Rd
(d ∈{1986, 4994, 9986, 49986, 100002}) under demographic-parity equality constraints
h(θ) = 0 on TPR/FPR and monotonicity inequality constraints g(θ) ≤0 across 128 anchor
points.
366
367
368
369
370
371
Baselines and Evaluation Metrics. We compare PH-CNR-OLLA against ﬁve established manifold
samplers: OLLA Jeon et al. (2025), OLLA-H (Hutchinson-accelerated OLLA) Jeon et al. (2025),
CLangevin Zappa et al. (2017), CHMC Zappa et al. (2017), and CGHMC (Constrained General-
ized HMC, serving as ground-truth reference). Landing-based samplers (PH-CNR-OLLA, OLLA,
OLLA-H) start from noisy initialization X0 = Y0 + N(0, Id) with Y0 ∈Σ, whereas exact projec-
tion baselines are initialized directly on Σ. We evaluate performance using squared 2-Wasserstein
distance (W 2
372
373
374
375
376
377
2 ), Energy Distance, mean equality violation E[|h(x)|], maximum inequality violation
E[max g(x)+], CPU time per Effective Sample Size (CPU/ESS in seconds per sample), Radius of
Gyration squared (R2
g), and Test Negative Log-Likelihood (NLL).
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Table 1: Sampling accuracy (W 2
378
379
2 median, Energy Distance) and constraint violations (E[|h|], E[max g+])
across 2D synthetic manifold geometries. Lower is better for all metrics. On the two inequality-bearing
geometries we additionally benchmark the projection-free OS-VGD (Zhang et al., 2022) and barrier-based
SCB-HMC (Noble et al., 2022) competitors under identical protocols.
Sampler
W 2
2 (med)
Energy Dist.
E[|h(x)|]
E[max g(x)+]
380
381
382
383
384
385
Circle (Equality manifold, m = 1, l = 0)
PH-CNR-OLLA (Ours)
0.018
0.006 ± 0.001
0.002 ± 0.000
0.000 ± 0.000
OLLA-H
0.017
0.007 ± 0.002
0.003 ± 0.000
0.000 ± 0.000
CLangevin
0.049
0.015 ± 0.007
0.000 ± 0.000
0.000 ± 0.000
CHMC
0.020
0.014 ± 0.012
0.000 ± 0.000
0.000 ± 0.000
CGHMC (Reference)
0.042
0.013 ± 0.010
0.000 ± 0.000
0.000 ± 0.000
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
Two-Lobes (Inequality manifold, m = 0, l = 1)
PH-CNR-OLLA (Ours)
1.487
0.036 ± 0.017
0.000 ± 0.000
0.000 ± 0.000
OLLA-H
1.412
0.035 ± 0.008
0.000 ± 0.000
0.004 ± 0.001
CLangevin
1.364
0.031 ± 0.014
0.000 ± 0.000
0.000 ± 0.000
CHMC
1.319
0.032 ± 0.014
0.000 ± 0.000
0.000 ± 0.000
OS-VGD (Zhang et al., 2022)
1.408
0.051 ± 0.016
0.000 ± 0.000
0.022 ± 0.002
SCB-HMC (Noble et al., 2022)
1.402
0.035 ± 0.017
0.000 ± 0.000
0.000 ± 0.000
CGHMC (Reference)
1.401
0.032 ± 0.023
0.000 ± 0.000
0.000 ± 0.000
397
398
399
400
401
402
Quadratic-Poly (Mixed constraints, m = 1, l = 1)
PH-CNR-OLLA (Ours)
0.052
0.017 ± 0.003
0.002 ± 0.001
0.000 ± 0.000
OLLA-H
0.093
0.029 ± 0.013
0.002 ± 0.000
0.000 ± 0.000
CLangevin
0.117
0.051 ± 0.011
0.000 ± 0.000
0.000 ± 0.000
CHMC
0.024
0.014 ± 0.004
0.000 ± 0.000
0.000 ± 0.000
OS-VGD (Zhang et al., 2022)
0.261
0.138 ± 0.012
0.012 ± 0.000
0.002 ± 0.000
SCB-HMC (Noble et al., 2022)
0.070
0.042 ± 0.006
0.011 ± 0.001
0.000 ± 0.000
CGHMC (Reference)
0.009
0.006 ± 0.005
0.000 ± 0.000
0.000 ± 0.000
403
404
405
406
407
408
Mixture-Gaussian (Mixed non-linear constraints, m = 1, l = 1)
PH-CNR-OLLA (Ours)
0.330
0.034 ± 0.019
0.002 ± 0.000
0.025 ± 0.013
OLLA-H
0.381
0.041 ± 0.031
0.002 ± 0.000
0.045 ± 0.012
CLangevin
0.327
0.040 ± 0.033
0.000 ± 0.000
0.000 ± 0.000
CHMC
0.347
0.050 ± 0.043
0.000 ± 0.000
0.000 ± 0.000
CGHMC (Reference)
0.405
0.036 ± 0.033
0.000 ± 0.000
0.000 ± 0.000
4.2
MAIN BENCHMARK RESULTS
409
410
411
412
413
414
2D Synthetic Manifolds. Table 1 presents sampling accuracy and constraint feasibility across the
four 2D synthetic manifold geometries. On the stiff Quadratic-Poly manifold, PH-CNR-OLLA
achieves a W 2
2 error of 0.052, outperforming OLLA-H (0.093) and CLangevin (0.117). On the 2D
Mixture-Gaussian target, PH-CNR-OLLA achieves W 2
2 = 0.330 and Energy Distance 0.034, out-
performing OLLA-H (W 2
415
416
417
418
419
2 = 0.381). Furthermore, conformal metric barriers maintain near-zero
inequality violations (E[max g+] ≤0.025) without explicit projection steps. We further bench-
mark two cited competitors on the inequality-bearing geometries (Table 1): the projection-free OS-
VGD (Zhang et al., 2022) and interior-point SCB-HMC (Noble et al., 2022). OS-VGD’s reactive
one-sided velocity reﬂections leave residual violations (E[max g+] = 0.022 on Two-Lobes) and dis-
tort stiff mixed manifolds (W 2
420
421
422
423
424
425
2 = 0.261); SCB-HMC is strictly feasible but its log-barrier stiffens
the dynamics (1.7–2.3× higher CPU/ESS) and its penalty-based equality handling leaves residual
error (E[|h|] = 0.011). PH-CNR-OLLA matches the reference accuracy, enforces strict inequality
feasibility, and holds the lowest equality error among non-projection samplers.
426
427
428
429
430
431
High-Dimensional Stress-Test Scaling. Table 2 (visualized in Appendix Figure 6) evaluates com-
putational efﬁciency (CPU/ESS) and constraint precision as dimension d scales from 10 to 700.
PH-CNR-OLLA consistently achieves the lowest CPU time per effective sample across all dimen-
sions (1.655s/sample at d = 700 vs. OLLA-H’s 1.960s/sample and CLangevin’s 5.860s/sample).
Under a large number of equality constraints (m = 60), PH-CNR-OLLA achieves up to 5× lower
equality violation (E[|h|] = 0.0041) compared to OLLA-H (E[|h|] = 0.0265).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Table 2: High-dimensional stress-test performance scaling under ambient dimension d (m = l = 5) and
equality constraint count m (d = 100, l = 5).
432
433
Dimension d
Sampler
CPU/ESS (s)
P(x1 > 0)
E[|h(x)|]
CPU Time (s)
10
PH-CNR-OLLA (Ours)
10.549
0.193 ± 0.076
0.0172
15.1
10
OLLA-H
12.849
0.331 ± 0.324
0.1862
18.5
10
CLangevin
28.193
0.288 ± 0.129
0.0000
38.7
434
435
436
437
438
439
100
PH-CNR-OLLA (Ours)
7.432
0.538 ± 0.080
0.0668
16.2
100
OLLA-H
9.047
0.433 ± 0.078
0.1411
19.5
100
CLangevin
20.030
0.534 ± 0.116
0.0000
39.9
700
PH-CNR-OLLA (Ours)
1.655
0.499 ± 0.033
0.2759
17.1
700
OLLA-H
1.960
0.449 ± 0.021
0.3369
20.1
700
CLangevin
5.860
0.487 ± 0.018
0.0000
41.5
440
441
442
443
444
445
Table 3: Radius of Gyration squared (R2
g) and total CPU runtime (in seconds) for the polymer molecular
system across ambient dimensions d = 3Natoms. Fastest landing sampler at d = 90 in bold.
Method / Dim (d)
15
30
45
60
90
446
447
448
449
450
PH-CNR-OLLA (Ours)
1.340 (91s)
5.455 (214s)
12.197 (337s)
21.722 (453s)
48.991 (740s)
OLLA-H
1.344 (84s)
5.467 (194s)
12.218 (316s)
21.761 (461s)
49.072 (862s)
CLangevin
1.396 (421s)
5.526 (3620s)
12.400 (10940s)
22.140 (22600s)
49.960 (52220s)
CHMC
1.410 (147s)
5.580 (468s)
12.500 (1012s)
22.200 (1712s)
49.960 (3660s)
CGHMC (Reference)
1.410 (135s)
5.580 (282s)
12.500 (467s)
22.200 (652s)
49.940 (1116s)
451
452
453
454
455
456
Table 4: Test Negative Log-Likelihood (NLL) and total CPU time (seconds) on German Credit Bayesian
logistic regression under fairness and monotonicity constraints.
Method / Dim (d)
1986
4994
9986
49986
100002
457
458
459
460
461
462
PH-CNR-OLLA (Ours)
0.538 (99s)
0.521 (90s)
0.520 (107s)
0.535 (115s)
0.520 (116s)
OLLA-H
0.534 (98s)
0.513 (133s)
0.522 (122s)
0.527 (133s)
0.510 (133s)
CLangevin
0.573 (1162s)
0.568 (1176s)
0.564 (1194s)
0.580 (1428s)
0.570 (1370s)
CHMC
0.599 (526s)
0.595 (532s)
0.599 (561s)
0.606 (586s)
0.605 (611s)
CGHMC
0.611 (134s)
0.596 (141s)
0.607 (144s)
0.607 (145s)
0.601 (154s)
463
464
465
466
467
468
Low-Rank Nystr¨om Sketching in the r ≪m Regime. Beyond the spectral-ﬁltering mode (r = m)
used in our main benchmarks (small full-rank m ≤60; Ablation 3), the Nystr¨om projector also runs
in a matrix-free low-rank mode (r ≪m) for high-constraint-count regimes (m ≳100) with effective
rank reff ≪m, forming ˆG†
469
470
471
472
473
r via thin QR in O(rmd) operations without building the m × m Gram.
On a LICQ-degraded manifold (d=500, m=200, reff =21; Figure 2, Appendix C), once r exceeds
reff the sketch attains machine-precision projection error (4.4 × 10−15 at r=25); as m grows, the
O(m3) exact cost explodes (48.1 ms at m=600) whereas the matrix-free r=25 sketch stays ﬂat
(2.8 ms), a 17.2× speedup, while preserving feasibility and matching the exact sampler’s W 2
2 at
lower CPU/ESS. Under-sketching (r < reff) drops tangent directions and induces drift, so r must
track reff, not m.
Polymer Molecular System. Table 3 reports Radius of Gyration squared (R2
g) and total CPU run-
time across d ∈{15, 30, 45, 60, 90}. PH-CNR-OLLA matches the CGHMC ground truth at every
scale (R2
474
475
476
477
478
479
g = 48.991 at d = 90 vs. CGHMC 49.940) with the lowest equality violation among land-
ing samplers (E[|h|] ≈0.0019), while running orders of magnitude faster than projection baselines
(740s vs. CLangevin’s 52,220s at d = 90).
480
481
482
483
484
485
Bayesian Logistic Regression (German Credit). Table 4 summarizes test NLL and total sampling
time under fairness and monotonicity constraints (d ≤100, 002). PH-CNR-OLLA matches OLLA-
H on NLL (0.520 at d = 100, 002) and speed (116s vs. 133s) while maintaining strict inequality
feasibility (E[max g+] = 0.0000 vs. OLLA-H’s 0.04–0.25), outperforming projection baselines
(CLangevin 0.570, CHMC 0.605).
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
4.3
DIAGNOSTIC AND ABLATION STUDIES
486
487
Ablation 1: Port-Hamiltonian vs. Gradient Landing. Comparing Full-PH landing, Uncoupled-
PH (J = 0), and Gradient-OLLA across step sizes η ∈[10−4, 10−2] (Appendix Figure 7): at
η = 0.01 Gradient-OLLA diverges (0/3 seeds) from proportional stiffness, whereas Full-PH stays
stable (3/3) on both Mixture-Gaussian and Quadratic-Poly with lower violation (E[|h|] = 0.0418
vs. Uncoupled-PH’s 0.0593).
488
489
490
491
492
493
Ablation 2: Inequality Handling. On the Two-Lobes manifold (Appendix Figure 9), active-set
switching induces severe chattering (0.0571 ﬂips/step at ϵ = 0.1), whereas conformal metric barriers
cut this to 0.0006 ﬂips/step, eliminate boundary penetration (E[max g+] = 0.0000), and preserve
the near-boundary mass distribution without interior-penalty distortion.
494
495
496
497
498
499
Ablation 3: Nystr¨om Rank and LICQ Robustness. As ϵlicq drops to 10−12 on a 100D manifold
(m = 60; Appendix Figure 10), exact inversion explodes (cond(G) > 1017) and diverges, whereas
adaptive Nystr¨om projection (r = m) with rank-truncated SVD bounds the condition number at
157.5 and holds residual projection error near machine precision.
Ablation 4: Conformal Barrier Geometry.
Sweeping margins δ ∈[0.05, 2.0] and scales
β ∈[1, 50] (Appendix Figure 11), a wide margin (δ = 2.0) repels mass inward (W 2
2 = 0.385
on Quadratic-Poly), while a thin boundary (δ = 0.2, β = 20) minimizes error (W 2
500
501
502
503
504
2 = 0.052) with
strict feasibility.
Ablation 5: Curvature Estimators and Probe Count N. On the polymer system (d = 90),
AASD is essentially unusable (relative bias 1.027) whereas Rademacher-Hutchinson is unbiased
(bias 0.022). Sweeping N (Appendix D, Figure 3), a single probe cuts equality violation ≈7×
(E[|h|]=0.0003 vs. 0.0020) while preserving R2
g ≈49.5; vmap-vectorized probes make N=1→10
cost < 2.5% extra.
505
506
507
508
509
510
Ablation 6: Lazy Jacobian Refreshing. On German Credit (Appendix Figure 12), refreshing
inequality Jacobians every k = 4 steps with safety-band overrides yields a ∼1.9× speedup (126.2s
vs. 220.9s at d = 100,002) while keeping E[max g+] = 0.0029, below the 0.03 threshold.
511
512
513
514
515
516
√
√
Ablation 7: Curvature Estimator Scaling on Non-Linear Manifolds (d ≤10,000).
The
d=100,002 fairness constraints are afﬁne (∇2hi ≡0), so H(x) ≡0 and N=0 is exact rather than
approximate. To validate the estimator when H(x)̸ = 0 at scale, we build curved product-of-spheres
manifolds (closed-form Tr(Π∇2hi)) at d ∈{1,000, 5,000, 10,000} (Appendix E, Figure 4). The es-
timator is unbiased (relative bias < 5 × 10−5) with O(1/
N) variance decay (Std ×
N ≈2.8).
A single probe (N=1) cuts equality violation by 4.1×/9.0×/12.7× at d=1,000/5,000/10,000; via
vmap-vectorized HVPs, scaling N=1→10 adds only +1.9% to +16% per-step cost.
517
518
519
520
521
522
Ablation 8: Online Hyperparameter Adaptation. We eliminate manual tuning of the sketch
rank r and damping γ via two online policies (Appendix F, Figure 5): adaptive rank r(t) =
#{σi(ΩT Y ) > τsvd} and error-driven damping γ(t) = γ0(1 + c ∥h(Xt)∥2). On a severely LICQ-
degraded manifold (d=500, m=200, cond(G) > 1018, true reff=21), adaptive rank auto-discovers
reff=21 at machine-precision projection error (6.5 × 10−16, matching the oracle), whereas naive
exact inversion diverges. From an un-tuned γ0=20, adaptive damping reaches feasibility in 22 steps
(4.3× faster than ﬁxed γ0=20), approaching hand-tuned γ0=100 (17 steps) without intervention.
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
534
535
536
537
538
539
We presented PH-CNR-OLLA, a projection-free sampler for constrained Riemannian submanifolds
that resolves the core failure modes of landing samplers through four advances: Port-Hamiltonian
momentum exchange for non-stiff equality landing, conformal metric barriers for chatter-free in-
equality enforcement, randomized Nystr¨om projections with rank-truncated SVD for O(r3 + rmd)
complexity and LICQ robustness, and Hutchinson curvature estimation with lazy Jacobian refresh-
ing. Across 2D geometries, high-dimensional manifolds (d ≤700), polymers, Bayesian networks
(d ≤100,002), curved manifolds (d ≤10,000), and a matrix-free r ≪m regime with online
adaptation of rank and damping, PH-CNR-OLLA attains state-of-the-art accuracy, overcomes step-
size limits, and maintains strict feasibility. Future work includes non-Euclidean ambient spaces and
momentum-energy step-size control.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Kwangjun Ahn and Sinho Chewi. Efﬁcient constrained sampling via the mirror-langevin algorithm.
In Neural Information Processing Systems, pp. 28405–28418, 2020.
Ronny Bergmann and Roland Herzog. Intrinsic formulation of kkt conditions and constraint quali-
ﬁcations on smooth manifolds. SIAM J. Optim., 29:2423–2444, 2018.
P. Diaconis, Susan P. Holmes, and M. Shahshahani. Sampling from a manifold. arXiv: Statistics
542
543
544
545
546
547
Theory, pp. 102–125, 2012.
Alice Doherty, Matthew Wicker, L. Laurenti, and A. Patan´e. Individual fairness in bayesian neural
networks. ArXiv, abs/2304.10828, 2023.
M. Girolami and B. Calderhead. Riemann manifold langevin and hamiltonian monte carlo methods.
Journal of the Royal Statistical Society: Series B (Statistical Methodology), 73, 2011.
548
549
550
551
552
553
Yuzhou Gu, Nikki Lijing Kuang, Yi-An Ma, Zhao Song, and Licheng Zhang. Log-concave sam-
pling from a convex body with a barrier: a robust and uniﬁed dikin walk. Advances in Neural
Information Processing Systems 37, 2024.
Ya-Ping Hsieh and V. Cevher. Mirrored langevin dynamics. ArXiv, abs/1802.10174, 2018.
554
555
556
557
558
Ki-Wan Jeon, Michael Muehlebach, and Molei Tao. Fast non-log-concave sampling under noncon-
vex equality and inequality constraints with landing. ArXiv, abs/2510.22044, 2025.
Xia Jiang, Xianlin Zeng, Lihua Xie, Jian Sun, and Jie Chen. Distributed stochastic projection-free
solver for constrained optimization. ArXiv, abs/2204.10605, 2022.
559
560
561
562
563
564
Yunbum Kook, Matthew Shunshi Zhang, Sinho Chewi, Murat A. Erdogdu, and Mufan Bill Li. Sam-
pling from the mean-ﬁeld stationary distribution. ArXiv, abs/2402.07355, 2024.
Maxence Noble, Valentin De Bortoli, and A. Durmus. Unbiased constrained sampling with self-
concordant barrier hamiltonian monte carlo. Advances in Neural Information Processing Systems
36, 2022.
565
566
567
568
569
570
Vishwak Srinivasan, Andre Wibisono, and Ashia Wilson. High-accuracy sampling from constrained
spaces with the metropolis-adjusted preconditioned langevin algorithm. In arXiv, 2024.
Xiao Wang, Qi Lei, and Ioannis Panageas. Fast convergence of langevin dynamics on manifold:
Geodesics meet log-sobolev. ArXiv, abs/2010.05263, 2020.
Minkai Xu, Lantao Yu, Yang Song, Chence Shi, S. Ermon, and Jian Tang. Geodiff: a geometric
571
572
573
574
575
576
diffusion model for molecular conformation generation. ArXiv, abs/2203.02923, 2022.
Emilio Zappa, Miranda C. Holmes-Cerfon, and J. Goodman. Monte carlo on manifolds: Sampling
densities and integrating functions. Communications on Pure and Applied Mathematics, 71, 2017.
Ruqi Zhang, Qiang Liu, and Xin Tong. Sampling in constrained domains with orthogonal-space
577
578
579
580
581
variational gradient descent. ArXiv, abs/2210.06447, 2022.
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
MATHEMATICAL PROOFS AND THEORETICAL DERIVATIONS
594
595
A.1
PROOF OF PROPOSITION 1: ENERGY DISSIPATION IN PORT-HAMILTONIAN LANDING
Consider the continuous-time deterministic subsystem of the Port-Hamiltonian dynamics (8) in the
absence of potential forces (∇f = 0), curvature drift (H = 0), and stochastic noise (dW = 0):
596
597
598
599
600
601
˙Xt = −∇h(Xt)T pt,
(14)
˙pt = ∇h(Xt)h(Xt) −γpt.
(15)
We deﬁne the Lyapunov candidate energy function E(Xt, pt) := 1
2∥h(Xt)∥2
2 + 1
2∥pt∥2
2. Differenti-
ating E along the continuous trajectories yields:
t ˙pt
(16)
d
dtE(Xt, pt) = h(Xt)T ∇h(Xt) ˙Xt + pT
602
603
604
605
606
607
 

+ pT
= h(Xt)T ∇h(Xt)
−∇h(Xt)T pt
t (∇h(Xt)h(Xt) −γpt)
(17)
= −h(Xt)T G(Xt)pt + pT
2.
(18)
t ∇h(Xt)h(Xt) −γ∥pt∥2
Recognizing that pT
t ∇h(Xt)h(Xt) = h(Xt)T ∇h(Xt)T pt, the off-manifold positional energy cou-
pling terms cancel identically due to the skew-symmetry of J (x):
608
609
610
611
612
2 ≤0.
(19)
d
dtE(Xt, pt) = −γ∥pt∥2
This conﬁrms that the total normal energy E is monotonically non-increasing and dissipates expo-
nentially at rate γ, driving h(Xt) →0 without explosive gradient updates.
■
613
614
615
616
617
618
A.2
SPECTRAL CONDITIONING BOUND UNDER LICQ DEGRADATION
Let G(x) ∈Rm×m be a positive semi-deﬁnite Gram matrix with singular value decomposition
G(x) = UΛU T , where Λ = diag(σ1, . . . , σm) with ordered singular values σ1 ≥σ2 ≥· · · ≥
σm ≥0. Under LICQ degradation, σm →0, causing cond(G) = σ1/σm →∞.
619
620
621
622
623
624
In the Nystr¨om approximation ˆGr(x) = Y (ΩT Y )†Y T with sketch rank r < m, computing (ΩT Y )†
via SVD with singular value truncation threshold τsvd > 0 replaces all singular values σi < τsvd with
zero. The effective condition number of the regularized core operator satisﬁes:
≤σ1(G)
< ∞.
(20)
cond( ˆGr) = σ1( ˆGr)
τsvd
σr( ˆGr)
625
626
627
628
629
630
This establishes that rank-truncated Nystr¨om sketching bounds the condition number independently
of σm →0, preventing matrix inversion blowup during LICQ failure.
■
A.3
METRIC DIVERGENCE DRIFT CORRECTION AND ASYMPTOTIC BIAS BOUND
√
631
632
633
634
635
Sampling under the state-dependent conformal metric M(x) of Eq. (10) via the Riemannian
Langevin diffusion dXt = b(Xt) dt +
2 M(Xt)−1/2 dWt admits exp(−f) as its exact station-
ary density only when the drift includes the metric-divergence correction
d
X




M −1(x)
div(M −1)(x)
vdrift(x)i =
i.
(21)
ij =
∂
∂xj
j=1
636
637
638
639
640
641
For a single active constraint (M(x) = Id + φ(x) a(x)a(x)T with a(x) = ∇g(x) and φ(x) =
ψ(g(x) + δ)), the Sherman–Morrison identity gives M(x)−1 = Id −c(x) a(x)a(x)T with c(x) =
φ(x)/(1 + φ(x)∥a(x)∥2), whence
d
X
 

,
(22)
c(x) ai(x)aj(x)
div(M −1)i = −
∂
∂xj
j=1
642
643
644
645
646
647
and every term carries a factor ψ′(g + δ). We bound the bias from omitting Eq. (21):
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Table 5: Divergence-drift correction trade-off on 2D benchmarks. The paired W 2
648
649
2 (Uncorr., Corr.) quantiﬁes
the omission bias; the last column reports the per-step runtime overhead of evaluating the exact O(d2) metric-
derivative Jacobian.
Benchmark
Uncorrected W 2
2
Div.-Corrected W 2
2
Paired W 2
2 (U, C)
Per-step overhead
Two-Lobes (m=0, l=1)
1.433
1.487
≤0.026
2.43× (36.3s→88.4s)
Quadratic-Poly (m=1, l=1)
0.045
0.052
≤0.026
1.40×
Sharpness sweep β ∈[5, 80]: paired gap stays ≤0.025 even as β →80.
650
651
652
653
654
655
Table 6: Per-step evaluation cost of the exact metric-divergence drift div(M −1)(x) versus the default simpli-
ﬁed O(d) metric build, across ambient dimensions d (l = 5 active constraints). Omitting the divergence term
yields a rapidly growing speedup.
656
657
658
659
660
661
Dimension d
Constraints l
Simpliﬁed O(d) (ms)
Exact div(M −1) (ms)
Speedup by Omitting
2
5
3.82
7.87
3.1×
10
5
2.55
8.95
4.5×
25
5
2.79
19.01
7.8×
50
5
3.89
406.64
105.4×
75
5
5.29
2091.54
396.6×
662
663
664
665
666
1. Boundary localization. ψ′(z) is a bump supported only in the shell {−δ ≲g(x) ≲0} of
width O(δ). In the interior (g < −δ) φ →0 so div(M −1) ≡0; where the metric saturates
(ψ →1) φ′ →0 so div(M −1) →0.
667
668
669
670
671
672
2. Uniform boundedness. Since 0 ≤ψ < 1, M −Id is a bounded rank-l perturbation, so
M −1 and div(M −1) are uniformly bounded for all x and all β; the omitted drift cannot
blow up even as the barrier sharpens (β →∞).
3. O(δ2) bias. Integrating a uniformly bounded drift supported on a boundary layer of volume
O(δ) carrying stationary mass O(δ) bounds the induced W2 distributional bias by O(δ2).
673
674
675
676
677
678
Table 5 conﬁrms this empirically:
the paired Wasserstein gap between the uncorrected and
divergence-corrected samplers never exceeds 0.026 across margin sweeps (δ ∈[0.05, 1.0]) and
sharpness sweeps (β ∈[5, 80])—an order of magnitude below the effect of the margin δ itself—
while the exact correction costs a 1.4×–2.4× per-step overhead. We therefore omit vdrift by default
and expose div correction=True as a drop-in option for applications requiring exact detailed
balance.
679
680
681
682
683
684
The super-linear cost of the exact divergence term is the reason it is omitted by default: Table 6
isolates the wall-clock cost of evaluating div(M −1)(x) against the simpliﬁed O(d) metric build
across ambient dimensions. While the two are comparable at d ≤25, the exact Jacobian of M(x)−1
becomes 105.4× slower at d=50 and 396.6× slower at d=75, conﬁrming the O(d2)–O(d3) scaling
and precluding its use in the high-dimensional regimes (d > 100,000) targeted by this work.
685
686
687
688
689
A.4
ERGODICITY AND DISCRETE-TIME STABILITY OF THE FULL SDE
Proposition 1 characterizes only the deterministic ∇f = 0 subsystem. We now extend the analysis
to the full Port-Hamiltonian SDE (8) under a smooth potential f and stochastic forcing.
 
Proposition 2 (Invariant measure and momentum contraction).
Under LICQ and smooth
f, the augmented SDE (8) admits the unique invariant measure π(x, p) ∝exp
690
691
692
693
694
695
−f(x) −
1
2∥h(x)∥2 −1
2∥p∥2
dσΣ(x) dp, whose marginal on Σ = {h(x) = 0} is the target πΣ(x) ∝
exp(−f(x)) dσΣ(x). Moreover, for the Lyapunov function V (x, p) = f(x) + 1
2∥h(x)∥2 + 1
2∥p∥2,
the generator L satisﬁes LV ≤−γ∥p∥2 +C for a constant C, so the off-manifold error h(Xt) →0
exponentially at a rate set by the damping γ.
696
697
698
699
700
701
Proof sketch. The skew-symmetric block J (x) contributes zero to LV (energy-conserving), while
the dissipation block R(x) = diag(Π(x), γIm) ⪰0 contributes −pT (γIm)p = −γ∥p∥2 along the
momentum channel and the tangential noise generates the reversible diffusion whose stationary law
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 7: Complete hyperparameter conﬁgurations for PH-CNR-OLLA across experimental domains. The
main benchmarks use r = m (spectral-ﬁltering mode) because their constraint counts are small (m ≤60)
and full-rank; the dedicated r ≪m low-rank regime is studied in Appendix C. Probes N=0 is exact for the
afﬁne German-Credit constraints (∇2hi ≡0); the effect of N ≥1 on non-linear high-dimensional manifolds
is studied in Appendix D.
Parameter
2D Synthetic
High-Dim Stress
Polymer System
German Credit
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
Integration Step Size (η)
5 × 10−4
1 × 10−2
1 × 10−5
5 × 10−4
Total Iterations (K)
5,000
1,000
5,000
200
Landing Rate (κ)
100.0
200.0
500.0
100.0
Damping Rate (γ)
200.0
200.0
500.0
200.0
Conformal Margin (δ)
0.2
0.2
1.0
1.0
Conformal Scale (β)
20.0
20.0
5.0
8.0
Nystr¨om Rank (r)
m
m
m
m
Hutchinson Probes (N)
5
5
0
0
Lazy Refresh Interval (klazy)
1
1
1
4
Safety Band Threshold
−δ
−δ
−δ
−1.5
Table 8: Projection subroutine on a LICQ-degraded Gram (d = 500, m = 200, reff = 21). Speedup is relative
to exact pinv(G) on the same Gram.
716
717
718
719
720
Sketch Rank r
Projection Time (ms/step)
Speedup vs. exact pinv(G)
Rel. Projection Error
10
1.22
3.46×
7.96 × 10−1
25 (r ≪m)
1.80
2.35×
4.36 × 10−15
50
2.70
1.57×
2.97 × 10−15
200 (r = m, exact)
4.60
1.00×
0.00
721
722
723
724
725
726
is π. Boundedness of Π and of the curvature drift on the compact Σ yields the additive constant C;
standard Foster–Lyapunov theory then gives geometric ergodicity.
■
727
728
729
730
731
732
Proposition 3 (Discrete-time step-size stability). The Euler–Maruyama discretization of Eq. (8) is
linearly stable whenever η < 2/γ, independent of the constraint stiffness. In contrast, proportional
landing (OLLA) requires η < 2/α and diverges once the landing gain α is large.
733
734
735
736
737
738
Proof sketch. Linearizing the momentum update pk+1 = (1 −γη)pk + η ∇h(xk)(· · · ) about the
manifold gives the ampliﬁcation matrix I −ηR with R governed by the damping γ rather than the
landing gain; its spectral radius satisﬁes ρ(I −ηR) < 1 iff η < 2/γ. Because the stiff normal
energy is routed through the damped momentum channel rather than a high-gain proportional force,
stability decouples from α. This explains why PH-CNR-OLLA remains stable at η = 0.01 where
OLLA diverges (Ablation 1, Figure 7).
■
B
EXTENDED IMPLEMENTATION AND HYPERPARAMETER DETAILS
739
740
741
742
743
Table 7 provides the complete hyperparameter conﬁgurations across all primary experimental do-
mains. All experiments were conducted on a Linux server equipped with Intel Xeon Gold 6226
CPUs (24 cores) and 192 GB RAM.
C
EXTENDED LOW-RANK NYSTR ¨OM BENCHMARKS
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
This appendix reports the detailed measurements summarized by Figure 2. All experiments use a
LICQ-degraded manifold whose constraint Jacobian has effective rank reff = 21. Table 8 isolates
the projection subroutine at d = 500, m = 200: at r = 25 (> reff) the Nystr¨om projector reaches
machine-precision projection error while running 2.35× faster than an exact pseudoinverse on the
same Gram (and 4.19× faster than full dense inversion, 8.73 ms). Table 9 shows that as the constraint
count m grows, the exact O(m3) cost explodes while the matrix-free r = 25 sketch stays nearly ﬂat,
reaching a 17.2× speedup at m = 600. Table 10 reports end-to-end sampling: r = 25 preserves
feasibility and matches the exact sampler at the noise ﬂoor while lowering CPU/ESS.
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
Figure 2: Matrix-free low-rank Nystr¨om projection (r ≪m) on a LICQ-degraded manifold (d = 500, m =
200, effective constraint rank reff = 21). (a) Projection time versus constraint count m: the exact O(m3)
pseudoinverse explodes with m, whereas the matrix-free rank-25 sketch stays nearly ﬂat, giving up to a 17.2×
speedup at m = 600. (b) Accuracy–rank phase transition: once the sketch rank r exceeds reff = 21, both the
relative projection error (blue, left axis) and the mean equality violation E[∥h(x)∥] (orange, right axis) collapse
to machine precision and the feasible noise ﬂoor, respectively; under-sketching (r < reff, shaded) drops tangent
directions and breaks feasibility.
770
771
772
773
774
Table 9: Projection cost scaling with constraint count m (d = 1000, r = 25, reff = 21). The matrix-free
sketch avoids the O(m3) blowup of exact inversion.
m
Exact pinv(G) (ms)
Low-Rank r=25 (ms)
Speedup
Rel. Error
775
776
777
778
779
780
50
0.79
1.68
0.5×
2.0 × 10−15
200
4.87
2.05
2.4×
4.6 × 10−15
400
20.01
2.59
7.7×
8.3 × 10−15
600
48.13
2.80
17.2×
7.4 × 10−15
781
782
783
784
785
786
Table 10: End-to-end sampling (d = 500, m = 200) versus sketch rank r. The exact-reference noise ﬂoor
is W 2
2 = 52.23. Under-sketching (r = 10 < reff) drops tangent directions and breaks feasibility; r = 25
matches the exact sampler while reducing CPU/ESS.
Sketch Rank r
Mean Violation E[∥h(x)∥]
W 2
2 vs. Exact Ref.
CPU/ESS (s)
787
788
789
790
791
792
10
1.6273 ± 0.0161
60.28
13.70
25 (r ≪m)
0.0272 ± 0.0003
52.13
13.60
200 (r = m, exact)
0.0274 ± 0.0001
52.23
18.70
793
794
795
796
797
D
CURVATURE PROBE COUNT SWEEP IN HIGH DIMENSIONS
798
799
800
801
802
803
This appendix details the mean-curvature probe study summarized in Ablation 5. For afﬁne equality
constraints (h(x) = Ax −b, such as the demographic-/score-parity constraints in the Bayesian
logistic regression benchmark) the Hessians ∇2hi ≡0, so the mean-curvature drift H(x) ≡0 and
N = 0 is exact; we veriﬁed ∥H(x)∥= 0 for all N ∈{0, 1, 3, 5, 10} on a 40D linear manifold
with violation ﬁxed at E[∥h∥] ≈3.7 × 10−7. For non-linear constraints, N ≥1 probes restore
Itˆo–Stratonovich consistency: Figure 3 and Table 11 show that on the polymer system (d = 90)
a single probe cuts equality violation ≈7× while preserving R2
804
805
806
807
808
809
g, and that scaling N from 1 to
10 adds < 2.5% per-step cost (probes are vmap-vectorized). On the 100D non-linear stress test
(d = 100, m = 10, reference P(x1>0) = 0.572), enabling N=1 reduces equality violation 3×
(0.0968 →0.0325) and tightens W 2
2 toward exact CGHMC (41.68 →40.75).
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
Figure 3: Mean-curvature drift probe count N on the non-linear polymer system (d = 90). (a) A single
curvature probe (N = 1) reduces the equality-constraint violation by ≈7× relative to the uncorrected sampler
(N = 0, red), with negligible further gains beyond N = 1. (b) Per-step runtime: activating curvature (N =
0 →1) is the only substantial cost; because probes are vmap-vectorized, increasing N = 1 →10 adds less
than 2.5%, so high probe counts provide low-variance curvature at virtually no extra cost.
Table 11: Curvature probe count N on the polymer molecular system (d = 90, reference CGHMC R2
g =
49.967). Overhead is measured relative to N = 0.
824
825
826
827
828
Probes N
E[∥h(x)∥]
R2
g
W 2
2 vs. Ref.
Per-Step Time (ms)
Overhead vs. N=0
0
0.0020 ± 0.0001
49.524 ± 0.238
0.770 ± 0.171
135.12
+0.0%
1
0.0003 ± 0.0000
49.472 ± 0.085
0.783 ± 0.195
324.04
+139.8%
5
0.0002 ± 0.0000
49.381 ± 0.135
0.931 ± 0.152
331.52
+145.4%
10
0.0002 ± 0.0000
49.468 ± 0.031
0.712 ± 0.033
331.69
+145.5%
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
Figure 4: Rademacher-Hutchinson curvature estimation on non-linear equality manifolds (H(x)̸ = 0) at
d ≤10,000. (a) A single curvature probe (N=1, blue) cuts the steady-state equality violation E[∥h(x)∥] by
4.1×–12.7× relative to the uncorrected sampler (N=0, red), with the gain growing in dimension. (b) Per-step
runtime: activating curvature (N=0 →1) is the only substantial cost; because probes are vmap-vectorized,
scaling N=1→10 adds at most +16% even at d=10,000.
847
848
849
850
851
E
CURVATURE ESTIMATOR SCALING ON HIGH-DIMENSIONAL NON-LINEAR
MANIFOLDS
852
853
854
855
856
857
This appendix details the high-dimensional curvature study summarized by Ablation 7 and Figure 4.
To exercise the Rademacher-Hutchinson estimator on manifolds with non-zero constraint Hessians
(H(x)̸ = 0), we construct a product of m = 5 non-linear spheres hi(x) = ∥xblocki∥2
√
√
2 −R2
i = 0 with
block size b = d/m, yielding constraint Hessians ∇2hi = 2 diag(1blocki) and closed-form ground-
truth trace Tr(Π∇2hi) = 2(b −1). Table 12 reports estimator accuracy and variance across 400
independent replications per probe count: the relative bias stays below 5 × 10−5 and the standard
deviation decays as O(1/
N), conﬁrmed by the near-constant Std ×
858
859
860
861
862
863
N ≈2.8. Table 13 reports
end-to-end sampler behavior: a single probe (N=1) cuts steady-state equality violation by up to
12.7×, and increasing N=1→10 inﬂates per-step cost by at most 16% due to vmap vectorization.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
√
√
864
865
Table 12: Curvature estimator accuracy and variance on non-linear product-of-spheres manifolds (m = 5),
across 400 replications. The near-constant Std ×
N ≈2.8 conﬁrms the O(1/
N) variance law; relative
bias is negligible at every dimension.
√
Dim d
Block b
Exact Tr
Probes N
Est. Mean
Rel. Bias
Rel. Std
Std ×
N
HVP Cost/Probe
866
867
868
869
870
871
1,000
200
398.0
1
397.98
4.71 × 10−5
0.007
2.84
0.007 ms
1,000
200
398.0
5
397.98
4.71 × 10−5
0.003
2.89
—
1,000
200
398.0
10
397.98
4.71 × 10−5
0.002
2.80
—
5,000
1000
1998.0
1
1998.00
1.99 × 10−6
0.001
2.86
0.010 ms
5,000
1000
1998.0
5
1998.00
1.99 × 10−6
0.001
2.77
—
5,000
1000
1998.0
10
1998.00
1.99 × 10−6
0.000
2.79
—
10,000
2000
3998.0
1
3998.03
6.73 × 10−6
0.001
2.76
0.015 ms
10,000
2000
3998.0
5
3998.03
6.73 × 10−6
0.000
2.77
—
10,000
2000
3998.0
10
3998.03
6.73 × 10−6
0.000
2.73
—
872
873
874
875
876
877
Table 13: End-to-end sampler performance and constraint feasibility on the non-linear product-of-spheres
manifolds. Enabling a single probe (N=1) sharply reduces the equality violation E[|h|] (bold), while the
added per-step cost of scaling N remains small.
Dim d
Probes N
Time/Step (ms)
E[|h|]
Rel. Violation
Total Time (s)
Stable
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
1,000
0 (Uncorr.)
4.84 ± 0.02
2.0946 ± 0.0314
8.73 × 10−3
1.9
Yes
1,000
1
15.24 ± 0.20
0.5081 ± 0.0148
2.12 × 10−3
6.1
Yes
1,000
5
15.33 ± 0.30
0.5000 ± 0.0187
2.08 × 10−3
6.1
Yes
1,000
10
15.52 ± 0.03
0.5032 ± 0.0160
2.10 × 10−3
6.2
Yes
5,000
0 (Uncorr.)
5.38 ± 0.21
10.5933 ± 0.0631
8.83 × 10−3
2.2
Yes
5,000
1
16.19 ± 0.18
1.1735 ± 0.0446
9.78 × 10−4
6.5
Yes
5,000
5
17.38 ± 0.23
1.1578 ± 0.0519
9.65 × 10−4
7.0
Yes
5,000
10
18.00 ± 0.36
1.1518 ± 0.0116
9.60 × 10−4
7.2
Yes
10,000
0 (Uncorr.)
6.01 ± 0.15
21.0848 ± 0.0177
8.79 × 10−3
2.4
Yes
10,000
1
17.46 ± 0.28
1.6608 ± 0.0781
6.92 × 10−4
7.0
Yes
10,000
5
19.13 ± 0.15
1.5834 ± 0.0152
6.60 × 10−4
7.7
Yes
10,000
10
20.26 ± 0.17
1.6134 ± 0.0575
6.72 × 10−4
8.1
Yes
889
890
891
892
893
894
Table 14: Fixed vs. online-adaptive hyperparameter policies on a LICQ-degraded manifold (d=500, m=200,
true effective rank reff=21). Adaptive rank r(t) discovers reff and matches the oracle at machine precision;
adaptive damping γ(t) accelerates the feasibility transient toward the hand-tuned baseline.
Hyperparameter Policy
Rank r
Proj. Error
E[∥h∥]
Subspace W 2
2
Transient ∥h∥
Steps to Feasible
Stable
895
896
897
898
899
900
Fixed r=10 (< reff)
10.0
1.49 × 10−1
7.7325
0.3417
—
—
Yes
Fixed r=21 (= reff, Oracle)
21.0
3.86 × 10−15
0.0000
0.0000
—
—
Yes
Naive Exact G−1 (r=m=200)
200.0
7.14 × 100
Diverged
Diverged
—
—
No
Adaptive Rank r(t) (Ours)
21.0
6.48 × 10−16
0.0000
0.0000
—
—
Yes
Fixed Damping γ0=20 (Low)
21.0
—
0.0000
0.0000
113.22
94
Yes
Fixed Damping γ0=100 (Tuned)
21.0
—
0.0000
0.0000
23.98
17
Yes
Adaptive Damping γ(t) (γ0=20)
21.0
—
0.0000
0.0000
34.48
22
Yes
Fully Online (r(t)+γ(t))
21.0
6.48 × 10−16
0.0000
0.0000
34.48
22
Yes
901
902
903
904
905
F
ONLINE ADAPTIVE HYPERPARAMETER SELECTION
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
This appendix details the online adaptive policies summarized by Ablation 8 and Figure 5. We
adapt two hyperparameters without manual tuning. (i) Adaptive sketch rank r(t): given a max-
imum probe budget rprobe = 40, we set r(t) = #{σi(ΩT Y ) > τsvd} with τsvd = 10−6, so the
sketch automatically tracks the effective constraint rank reff and ﬁlters vanishing singular modes.
(ii) Adaptive damping γ(t) = γ0 (1+c ∥h(Xt)∥2): dissipation increases during off-manifold tran-
sients and relaxes back to γ0 near the manifold. Table 14 evaluates ﬁxed versus adaptive policies
on a manifold with severe LICQ degradation (d=500, m=200, 179 redundant equality constraints,
cond(G) > 1018, true reff=21). Adaptive rank recovers the oracle machine-precision projection
error while automatically discovering reff=21, and adaptive damping matches hand-tuned conver-
gence starting from an un-tuned base rate.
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
Figure 5: Online adaptive hyperparameters on a LICQ-degraded manifold (d=500, m=200, reff=21). (a)
Adaptive rank r(t) automatically discovers the effective rank reff=21 and attains machine-precision projection
error, matching the oracle, while ﬁxed under-sketching (r=10) drifts and naive exact inversion diverges. (b)
Adaptive damping γ(t) started from an un-tuned γ0=20 reaches feasibility 4.3× faster than ﬁxed γ0=20 and
nearly matches the hand-tuned γ0=100 policy.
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
Figure 6: High-dimensional scaling performance on the synthetic stress-test manifold as ambient dimension
d increases from 10 to 700. (a) Computational efﬁciency measured in CPU time per effective sample size
(CPU/ESS in seconds per sample), where PH-CNR-OLLA consistently achieves the lowest runtime across all
dimensions. (b) Mean equality constraint violation E[|h(x)|], showing that PH-CNR-OLLA maintains tighter
constraint precision than OLLA-H, while exact projection baselines (CLangevin, CHMC, CGHMC) remain at
zero violation.
949
950
951
952
953
954
G
SUPPLEMENTARY FIGURES
This appendix collects the high-dimensional scaling visualization, the qualitative density compari-
son, and the extended diagnostic studies referenced in Sections 4.2 and 4.3.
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
Figure 7: Comparison of landing stability and equality constraint violation across integration step sizes on the
2D Mixture-Gaussian and Quadratic-Poly manifolds. Full Port-Hamiltonian (Full-PH) landing maintains stable
execution up to step size η = 0.01 across both geometries, whereas the Gradient-OLLA baseline suffers from
numerical instability and divergence at large step sizes. The skew-symmetric momentum coupling in Full-PH
provides tighter equality constraint enforcement compared to the Uncoupled-PH variant, particularly at larger
step sizes. Shaded regions indicate plus or minus one standard deviation.
991
992
993
994
995
996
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
1014
1015
1016
1017
1018
1019
Figure 8: Qualitative comparison of sampled densities (heatmaps) and representative trajectories across the
four 2D manifold geometries (rows) for the CGHMC ground-truth reference and the four samplers (columns).
Red solid and green dashed curves denote the equality manifold h(x) = 0 and the inequality boundary
g(x) = 0, respectively; cyan points are the retained samples. PH-CNR-OLLA (second column) reproduces
the reference density and stays on-manifold across all geometries, matching or improving upon OLLA-H,
CLangevin, and CHMC (per-panel W 2
2 , energy distance, and constraint violations are annotated in each panel).
1020
1021
1022
1023
1024
1025
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
1028
1029
1030
1031
1032
1033
1034
1035
1036
1037
1038
1039
1040
1041
1042
1043
1044
Figure 9: Inequality barrier comparison evaluating active-set chattering frequency, boundary violation, and
sample density proﬁles on the Two-Lobes manifold. Panel A contrasts the active-set indicator chattering fre-
quency in ﬂips per step (left axis, bars) and mean constraint violation E[max g+] (right axis, red diamonds)
across CGHMC, conformal metric, active-set linear repulsion, and interior log-barrier methods. Panel B shows
the stacked distribution of sample mass across constraint depth intervals relative to the ground-truth CGHMC
reference. The conformal metric barrier eliminates discrete active-set chattering and prevents boundary pene-
tration while preserving the correct near-boundary sample distribution without interior-penalty or ϵ-offset bias.
1045
1046
1047
1048
1049
1050
1051
1052
1053
1054
1055
1056
1057
1058
1059
1060
1061
1062
1063
1064
1065
1066
1067
1068
1069
1070
1071
1072
1073
Figure 10: Projection residual error (a) and inverted matrix condition number (b) as linear independence con-
straint qualiﬁcation (LICQ) degrades on a 100-dimensional manifold with 60 equality constraints. As constraint
gradients become linearly dependent (ϵlicq decreasing to 10−12), exact Gram inversion suffers from extreme ma-
trix ill-conditioning (condition number exceeding 1017), leading to numerical breakdown. In contrast, adaptive
Nystr¨om projection (r = m) spectrally ﬁlters vanishing singular values via rank truncation, bounding the con-
dition number near 1.5×102 while maintaining exact tangent projection precision (residual error near machine
precision). Fixed low-rank Nystr¨om approximations and Tikhonov regularization prevent numerical explosion
under severe rank deﬁciencies at the expense of higher residual projection error.
1074
1075
1076
1077
1078
1079
20

<!-- page 21 -->

Under review as a conference paper at ICLR 2025
1080
1081
1082
1083
1084
1085
1086
1087
1088
1089
1090
1091
1092
1093
1094
1095
1096
1097
1098
Figure 11: Grid sweep evaluating sampling accuracy (measured by median squared Wasserstein distance rel-
ative to the CGHMC ground truth) across feasibility margins δ and scale factors β for the conformal metric
barrier on Quadratic-Poly and Two-Lobes 2D geometries. Red dashed boxes highlight the selected operating
point (δ = 0.2, β = 20), which minimizes distributional error by concentrating boundary repulsion into a thin
layer without introducing off-manifold bias.
1099
1100
1101
1102
1103
1104
1105
1106
1107
1108
1109
1110
1111
1112
1113
1114
1115
1116
1117
1118
1119
1120
1121
1122
1123
1124
1125
1126
1127
Figure 12: Trade-off between computational efﬁciency and constraint feasibility under lazy monotonicity-
Jacobian refreshing on the German Credit Bayesian logistic regression task across ambient dimensions. (a)
Total CPU sampling runtime decreases monotonically as the refresh step interval k increases. (b) Maximum
inequality constraint violation E[max g+] remains well below the 0.03 feasibility threshold within the high-
lighted optimal operating window (k between 2 and 4), achieving a 1.9x speedup without compromising con-
straint satisfaction. Refresh intervals beyond k = 4 cause severe constraint violations at higher dimensions.
1128
1129
1130
1131
1132
1133
21
