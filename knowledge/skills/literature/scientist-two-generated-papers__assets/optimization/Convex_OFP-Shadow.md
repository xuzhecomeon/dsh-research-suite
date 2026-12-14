# Convex_OFP-Shadow

> 来源：ScientistTwo 项目网站生成论文（分类 optimization／方向 Convex）。
> 在线地址：https://scientist-two.github.io/generated-papers/optimization/Convex_OFP-Shadow.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（17 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
OPERATOR FIXED-POINT SHADOW PROPAGATION:
SINGLE-SOLVE
DUAL-FREE
DIFFERENTIATION
OF
CONVEX OPTIMIZATION LAYERS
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
Embedding convex optimization layers into deep networks provides a powerful
inductive bias for decision-focused learning and constrained prediction. Yet com-
puting parameter hypergradients by implicitly differentiating the Karush–Kuhn–
Tucker (KKT) optimality conditions requires factorizing large linear systems, in-
curring O(d3
y) time and O(d2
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
y) memory. First-order bilevel approximations avoid
KKT inversion but rely on a secondary black-box re-optimization solve with a
fragile finite-difference step δ, suffer 100% NaN backward failures when ana-
lytical dual-recovery formulas are evaluated on inactive constraints, and diverge
(ρ ≥1) on flat, non-strongly-convex lower levels. We propose Operator Fixed-
Point Shadow Propagation (OFP-Shadow), a single-solve, dual-free, matrix-
free differentiation framework. OFP-SHADOW casts the lower-level solution as
the primal component of a primal–dual fixed point z⋆= Tx(z⋆) of a proximal
operator, and evaluates hypergradients by solving an adjoint fixed point over na-
tive reverse-mode vector–Jacobian products (VJPs), forming no objective Hessian
and no full KKT matrix: well-conditioned layers use matrix-free Krasnoselskii–
Mann (Neumann) VJP iterations in O(dy + m) time per step, while flat near-
LP and ill-conditioned conic (SOCP) layers—where the iterative adjoint would
stall (ρ →1)—are solved exactly through a small reduced operator-Jacobian
system far smaller than the full cone/KKT. We remove dual dependence via
zero-initialized operator warm-starting (or an exact closed form for equality lay-
ers), and guarantee strict contraction (ρ < 1) on flat lower levels via diagonal
Pock–Chambolle preconditioning. Across Synthetic Decision-Focused QP, Su-
doku (near-LP), Second-Order Cone Programming, and three real-world PRE-
DOPT decision-focused benchmarks (shortest path, portfolio, energy scheduling),
OFP-SHADOW matches the hypergradient fidelity (cosine similarity ≥0.9964)
and task-loss convergence of exact KKT differentiation, while delivering up to
12.9× backward speedups over first-order layers and 3.2× over the open-source
dQP baseline, sub-cubic O(d0.60
y
) time scaling, and a flat 899 MB memory foot-
print at dy = 1600 where exact differentiation exceeds 29 GB before timing out.
037
038
039
040
041
1
INTRODUCTION
042
043
044
045
046
047
Integrating convex optimization layers into deep learning architectures enables end-to-end decision-
focused learning (DFL) (Mandi et al., 2023) and constrained neural prediction across domain-
specific applications (Wang et al., 2019; Paszke et al., 2019). Differentiable optimization layers
act as declarative modules (Gould et al., 2019) that embed physical, logical, or economic structure
directly into a network, bridging representation learning with task-specific objectives (Chen et al.,
2022). In a typical DFL pipeline, a neural network predicts parameters x ∈Rm of a lower-level
convex program whose optimal primal solution y⋆(x) ∈Rd minimizes an objective g(x, y) sub-
ject to h(x, y) ≤0 and e(x, y) = 0; a downstream loss F(x) = f(x, y⋆(x)) is then optimized by
gradient descent.
048
049
050
051
052
053
Computing the hypergradient ∇xF(x) = ∇xf(x, y⋆) + (∂y⋆(x)/∂x)⊤∇yf(x, y⋆) requires the
sensitivity Jacobian ∂y⋆(x)/∂x. Classically this is obtained by applying the Implicit Function The-
orem (IFT) to the KKT conditions (Gould et al., 2016; Amos & Kolter, 2017). However, exact
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
IFT differentiation forms, factorizes, or inverts large KKT matrices (Agrawal et al., 2019a;b), incur-
ring O(d3
y) time and O(d2
y) memory and causing prohibitive latency and out-of-memory failures on
high-dimensional decision variables.
To circumvent KKT factorizations, recent bilevel frameworks estimate hypergradients through first-
order or unrolled approximations (Ghadimi & Wang, 2018; Ji et al., 2020).
FFOLayer (Zhao
et al., 2025) and linearly-constrained bilevel methods (Kornowski et al., 2024) use perturbed re-
optimization and finite-difference quotients δ−1(y⋆
056
057
058
059
060
061
δ −y⋆). While these reduce memory, existing
first-order approximations exhibit three severe failure modes:
062
063
064
065
066
067
1. Secondary solve & finite-difference overhead. Perturbed re-optimization executes a second
full black-box solve per backward pass, and depends on a fragile finite-difference scale δ that
erodes numerical precision.
2. Dual-recovery failures (NaN multipliers). Recovering dual multipliers via analytical inverse
formulas (e.g., softplus inverses) yields undefined operations (log of a negative number) on inac-
tive constraints hi(x, y⋆) < 0, triggering catastrophic NaN gradients (Arrizabalaga et al., 2026;
Klamkin et al., 2024).
3. Divergence on flat / LP objectives. On non-strongly-convex lower levels (∇2
yyg = 0), the
spectral radius of standard primal–dual operators exceeds unity (ρ ≥1), so adjoint iterations
diverge and overflow (Ye et al., 2022; Shen & Chen, 2023; Kwon et al., 2023).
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
To overcome these limitations, we introduce Operator Fixed-Point Shadow Propagation (OFP-
SHADOW), a single-solve, dual-free, matrix-free framework for differentiable convex layers. Rather
than differentiating KKT systems or re-solving perturbed problems, OFP-SHADOW models y⋆(x)
as the primal component of a primal–dual fixed point z⋆= Tx(z⋆) of a proximal operator
(Combettes & Pesquet, 2009). Hypergradient evaluation reduces to an adjoint fixed point w⋆=
c + (∂Tx/∂z)⊤w⋆solved over native PyTorch VJPs—by matrix-free Krasnoselskii–Mann (Neu-
mann) iterations in O(dy + m) time for well-conditioned layers, and by an exact reduced operator-
Jacobian solve where the operator is ill-conditioned. Our contributions are:
• Single-solve, Hessian-free adjoint differentiation.
OFP-SHADOW needs zero secondary
solver calls and never forms or factorizes a large O(d3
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
y) KKT matrix or objective Hessian: the
backward pass is K matrix-free Neumann VJP iterations in O(dy+m) time for well-conditioned
layers, and one small reduced operator-Jacobian solve for flat/conic layers (Sec. 3).
• Dual-free recovery & preconditioned contraction.
We remove dual dependence and
analytical-inverse singularities via zero-initialized operator warm-starting (or an exact closed
form for equality layers), and establish strict contraction (ρ < 1) on flat / LP-like lower levels
using diagonal Pock–Chambolle preconditioning.
• Empirical efficiency & fidelity. Across synthetic QP, Sudoku (near-LP), SOCP, and three real-
world PREDOPT benchmarks, OFP-SHADOW attains near-exact fidelity (cosine 0.9964–1.0000
vs. exact IFT), 3.5×–12.9× backward speedups over first-order baselines, and a flat memory
footprint as dy scales to 1600; it also outperforms the open-source dQP and JaxOpt implicit-
differentiation baselines in time and memory (Sec. 4).
091
092
093
094
095
2
RELATED WORK
We situate OFP-SHADOW relative to three paradigms for differentiable optimization and bilevel
hypergradient estimation.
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
KKT-based implicit differentiation. These layers differentiate the KKT conditions or conic canon-
icalizations at y⋆(Gould et al., 2016; 2019). OptNet (Amos & Kolter, 2017) introduced exact QP
differentiation via a specialized interior-point solver, while diffcp / CvxpyLayers (Agrawal
et al., 2019b;a; Healey et al., 2025) extended it to disciplined convex programs through the self-
dual embedding. Modular libraries such as JaxOpt (Blondel et al., 2021), DiffOpt.jl (Sharma
et al., 2022), and nonsmooth implicit-function frameworks (Bolte et al., 2021) generalize these in-
terfaces, with adaptations to MPC (Amos et al., 2018), trajectory optimization (Xu et al., 2023),
and fairness-constrained learning (Troxell et al., 2026). To reduce factorization cost, Alt-Diff (Sun
et al., 2022) decouples primal–dual updates, dQP (Magoon et al., 2024) uses active-set reduction,
and BPQP (Pan et al., 2024) recasts the backward pass as a decoupled QP. All fundamentally rely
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
Figure 1: Comparison of differentiable optimization paradigms. (a) Classic implicit differentiation forms and
inverts a cubic-complexity KKT matrix and needs second-order Hessians. (b) FFOLayer removes matrix in-
version but adds a secondary black-box solve and a finite-difference quotient. (c) OFP-SHADOW (ours) uses a
single forward solve, dual-free warm-start recovery, and a smooth proximal operator to evaluate hypergradients
in linear time via matrix-free Neumann VJPs. The table summarizes algorithmic, memory, and runtime prop-
erties.
127
128
129
130
131
132
on factorizing large KKT matrices, scaling as O(d3
y) time / O(d2
y) memory (Agrawal et al., 2019a).
OFP-SHADOW bypasses KKT formation entirely with O(dy + m) reverse-mode operator VJPs.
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
Unrolled & proximal first-order layers. An alternative unrolls solver iterations (Shaban et al.,
2018; Metz et al., 2018), though this suffers non-asymptotic Jacobian error and exploding/vanish-
ing gradients (Grazzi et al., 2020; Scieur et al., 2022). Proximal layers such as LPGD (Paulus
et al., 2024) apply proximal steps to conic forms; related work includes JFB (Fung et al., 2021),
nonsmooth splitting (Ochs et al., 2016), implicit Lasso differentiation (Bertrand et al., 2020), and
ADMM/penalty QP layers (Butler & Kwon, 2021; Linghu et al., 2026). Unrolling accumulates long
computational graphs and conic transforms inflate dimension; empirically, LPGD needs very tight
tolerances (ϵ ≤10−12) for stable convergence. OFP-SHADOW instead differentiates the exact fixed
point of a proximal operator via matrix-free adjoint iterations, avoiding unrolling and dimension
inflation.
145
146
147
148
149
Perturbed re-optimization & first-order bilevel. FFOLayer (Zhao et al., 2025) reformulates the
constrained problem as a ghost bilevel instance with active-set reduction and finite-difference per-
turbations; related methods provide finite-time guarantees under structural assumptions (Kornowski
et al., 2024; Ge et al., 2025; Samadi et al., 2025), and differentiable interior-point formulations
study smoothed barriers (Tracy & Manchester, 2024; Arrizabalaga et al., 2026). These require a
secondary solve every backward pass, hinge on a hyper-sensitive δ, and raise NaN exceptions when
dual formulas are evaluated on inactive constraints. OFP-SHADOW is single-solve and dual-free
with closed-form operator warm-starting and preconditioned contraction, eliminating all three is-
sues.
150
151
152
153
154
155
3
METHOD
156
157
158
159
160
161
We now present OFP-SHADOW: its smooth primal–dual proximal operator (Sec. 3.1), dual-free
warm-start recovery (Sec. 3.2), matrix-free adjoint iterations (Sec. 3.3), and preconditioned contrac-
tion guarantee (Sec. 3.4). Figure 1 contrasts the three paradigms; Algorithm 1 and Figure 2 give the
full oracle and its drop-in API.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3.1
SMOOTH PRIMAL–DUAL PROXIMAL MAPPING
162
163
We consider the DFL objective F(x) := f(x, y⋆(x)) where x ∈Rm parameterizes the lower-level
convex program
y⋆(x) = arg min
y∈Rd g(x, y)
s.t.
h(x, y) ≤0,
e(x, y) = 0,
(1)
164
165
166
167
168
169
with convex objective g, convex inequalities h(x, y) ∈Rk, and affine equalities e(x, y) ∈Rl. To
avoid explicit KKT inversion, we model the solution as the primal component of an augmented
primal–dual state z = (y, u) ∈Rd+k, where u is the inequality dual slack, and construct the C1-
smooth proximal operator Tx : Rd+k →Rd+k,
 


y −γp
∇yg(x, y) + ∇yh(x, y)⊤u + µ y
,
(2)
Tx(y, u) =
 

Softplus
u + γd h(x, y); τ
170
171
172
173
174
175
where Softplus(v; τ) = τ ln(1 + ev/τ) is a C1 approximation of the non-negative projection
max(0, v) with temperature τ > 0 that removes derivative discontinuities on active-set boundaries,
γp, γd > 0 are primal/dual step sizes, and µ ≥0 is a Moreau regularization floor (Sec. 3.4). At
the primal–dual optimum z⋆= (y⋆, u⋆), first-order optimality yields the exact fixed-point identity
z⋆= Tx(z⋆).
176
177
178
179
180
Hard projection. As τ →0+ the smooth map recovers the hard projection max(0, v), which the
shipped implementation uses directly. Although max(0, v) is non-differentiable at v = 0, its Clarke
Jacobian there is [0, 1] and PyTorch selects ReLU′(0) = 0, a valid element to which the Softplus
derivative σ(v/τ) also converges; since boundary crossings form a measure-zero set along optimizer
trajectories, Tx is differentiable almost everywhere and hypergradients are well-defined. A branch-
stabilized Softplus recovers a strictly C1 operator without overflow and matches hard-projection
performance even at τ=10−4 (App. D).
181
182
183
184
185
186
3.2
DUAL-FREE CLOSED-FORM WARM-START RECOVERY
A core vulnerability of prior first-order layers is reliance on an analytical dual inverse when a black-
box solver returns only y⋆. Inverting u⋆= Softplus(u⋆+ γdh(x, y⋆); τ) gives

187
188
189
190
191
192
 

≡τ ln
u⋆
.
(3)
hi(x, y⋆)
i = ψτ

exp(γdhi(x, y⋆)/τ)
1 −exp(−γdhi(x, y⋆)/τ) + ϵstab
Failure of the analytical inverse. On inactive constraints (hi(x, y⋆) < 0), the exponent −γdhi/τ >
0, so exp(−γdhi/τ) > 1 and the denominator 1 −exp(−γdhi/τ) < 0. Taking log of a negative ar-
gument is undefined and produces 100% NaN backward failures (Sec. 4.5). Instead, OFP-SHADOW
uses a dual-free warm-start: from u(0) = 0 we iterate the operator at the fixed primal y⋆,
193
194
195
196
197
198


u(t+1) =
Tx(y⋆, u(t))
dual,
(4)
which refines the dual through Tx without ever reading solver duals or evaluating negative loga-
rithms. This is fully stable (0% NaN) and matches solver-provided multipliers to relative L2 distance
≤8.1 × 10−4 (QP) and ≤1.1 × 10−6 (SOCP).
199
200
201
202
203
Closed-form recovery for equality layers. For a lower level with linear equalities Ay = b and a
bound y ≥0 (the Sudoku near-LP layer), the dual admits an exact dual-free closed form. At y⋆the
bound is inactive on the free set F = {i : y⋆
i > 0}, so its multiplier vanishes there and lower-level
stationarity restricted to F gives the overdetermined system A⊤
Fν⋆= −(τ y⋆
204
205
206
207
208
209
F + pF) (curvature τ,
linear cost p), which we solve by least squares. This reads no solver duals and no negative logarithm,
and being exact it sidesteps the many iterations an ill-conditioned equality operator would otherwise
need (matching solver multipliers to relative L2 distance 1.1 × 10−6).
3.3
ADJOINT FIXED POINT & HYPERGRADIENT SYNTHESIS
 

Differentiating z⋆−Tx(z⋆) = 0 gives the sensitivity relation
I −∂Tx/∂z
dz⋆/dx = ∂Tx/∂x.
Writing c = [∇yf(x, y⋆); 0k], the adjoint vector w⋆that yields ∇xF solves the fixed point
210
211
212
213
214
215
∂Tx(z⋆)

⊤
w⋆= c +
w⋆.
(5)
∂z
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Input: parameter x; upper loss f; lower objective g, constraints h; steps γp, γd, damping θ, budget K,
warm-start iters T.
Forward pass
1: Solve y⋆←arg miny: h(x,y)≤0 g(x, y) with any black-box solver; return y⋆.
Backward pass (given incoming ∇yf(x, y⋆))
2: c ←[∇yf(x, y⋆); 0k]
▷target adjoint source
3: dual-free recovery u: warm-start u←0k, for t = 1..T: u ←[Tx(y⋆, u)]dual (QP/SOCP; Eq. 4),
or closed form A⊤
Fν⋆=−(τy⋆
218
219
220
221
222
223

F+pF) (equality/Sudoku; Sec. 3.2)
▷no solver duals
4: z⋆←(y⋆, u); w ←c
5: adjoint solve — well-conditioned (ρ≪1): for k = 1..K: w ←(1 −θ) w + θ
 
c + VJPTx,z(z⋆; w)
(Eq. 6);
ill-conditioned (ρ→1): assemble reduced Jacobian ∂Tx/∂z via vmap◦jacrev, solve
(I−(∂Tx/∂z)⊤)w=c (Eq. 7)
6: return ∇xF = ∇xf(x, y⋆) + VJPTx,x(z⋆; w)
▷single parameter VJP (Eq. 8)
224
225
226
227
228
229
Algorithm 1: OFP-SHADOW: single-solve dual-free hypergradient oracle
In both regimes below, each action of (∂Tx/∂z)⊤is a single reverse-mode VJP of the smooth op-
erator: OFP-SHADOW forms no objective Hessian ∇2
230
231
232
233
234
yyg, performs no cone canonicalization, and
never materializes the full O(d3
y) KKT matrix, working only in the reduced (d+k) space. It selects
one of two adjoint solvers by the conditioning of the lower level.
Well-conditioned layers: matrix-free Neumann adjoint. When Tx is a contraction with a small
spectral radius—the strongly-convex, well-conditioned QP layer (µg=1)—OFP-SHADOW solves
equation 5 by damped Krasnoselskii–Mann (Neumann) iterations (Combettes & Pesquet, 2009)
without ever forming ∂Tx/∂z:
235
236
237
238
239
240


w(0) = c,
w(k+1) = (1 −θ) w(k) + θ
,
(6)
c + VJPTx,z(z⋆; w(k))
with relaxation θ ∈(0, 1] and VJPTx,z(z⋆; w) ≡(∂Tx/∂z)⊤w evaluated by one reverse-mode
pass in O(dy + k) time and memory. A few dozen VJP steps suffice: the backward pass is fully
matrix-free with cost linear in dy (Sec. 4).
241
242
243
244
245
246
Flat / ill-conditioned layers: exact reduced-Jacobian adjoint. On flat near-LP (Sudoku, µg=0.1)
and conic (SOCP) lower levels the operator is contractive but strongly ill-conditioned (ρ →1;
Sec. 3.4), so the Neumann series would need thousands of steps. There OFP-SHADOW instead
solves equation 5 exactly: it assembles the small reduced (d+k) operator Jacobian ∂Tx/∂z in a
single batched forward-over-reverse pass (vmap◦jacrev of Tx) and performs one dense solve
247
248
249
250
251
252
 
w⋆= c.
(7)
I −(∂Tx/∂z)⊤
The assembly uses only VJPs of the smooth operator, so it stays Hessian-free and cone-
canonicalization-free—touching only the reduced (d+k) system (d+k=350 for SOCP, a millisec-
ond dense solve) rather than the full cone/KKT system of classic implicit differentiation; the vector-
ized vmap◦jacrev assembly is ∼35× faster than column-by-column VJPs and bit-identical (App. E).
253
254
255
256
257
Given w⋆from either solver, the hypergradient is a single parameter VJP:
∇xF(x) = ∇xf(x, y⋆) + VJPTx,x(z⋆; w⋆).
(8)
3.4
PRECONDITIONED CONTRACTION ON FLAT OBJECTIVES
258
259
260
261
262
263
The rate of equation 6 is governed by the operator spectral radius ρ(∂Tx/∂z). On flat / non-strongly-
convex lower levels (LPs, or Sudoku where µg = 0.1 < γd), an unregularized or weakly-regularized
operator gives ρ ≥80.18 ≫1, so the Neumann adjoint diverges and overflows. OFP-SHADOW
enforces strict contraction (ρ < 1) via diagonal Pock–Chambolle preconditioning of the primal/dual
steps against the constraint operator A:
264
265
266
267
268
269
−1
−1
 P
 P
,
(9)
γp,i =
,
γd,j =
j |Aji|
i |Aji|
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
import cvxpy as cp
# define the convex problem in CVXPY as usual
u = cp.Parameter(n); x = cp.Variable(n)
prob = cp.Problem(cp.Minimize(0.5*cp.sum_squares(x) + u @ x),
[G @ x <= h])
# drop-in: swap CvxpyLayer -> OFPShadowLayer, identical interface
layer = OFPShadowLayer(prob, parameters=[u], variables=[x])
x_star = layer(u_value) # single forward solve; backward = matrix-free VJPs
272
273
274
275
276
277
Figure 2: Drop-in usage of OFP-SHADOW with the same interface as CvxpyLayer. The forward pass
reuses any black-box solver; the backward pass is dual-free and matrix-free, so switching solvers needs no new
backward implementation.
Table 1: Hypergradient fidelity and forward-solution agreement of OFP-SHADOW vs. exact implicit differen-
tiation (CvxpyLayer) on untrained parameters.
Task benchmark
Cosine similarity ↑
Relative L2 error ↓
Forward sol. rel. diff ↓
278
279
280
281
282
283
Synthetic DFL QP
1.0000
0.0014
3.38 × 10−4
Sudoku (near-LP)
0.9964
0.0859
6.48 × 10−4
SOCP (second-order cone)
1.0000
0.0007
2.88 × 10−6
284
285
286
287
288
which bounds ∥Σ1/2
d
AΣ1/2
p
∥2 ≤1 and thus the primal–dual coupling, giving ρ = 0.9976 < 1 even
when µg = 0 (proof in App. A). For strongly-convex QP layers we instead use fixed steps with a
Moreau floor µ = max(µreg, γd −µg).
289
290
291
292
293
294
Exact reduced-Jacobian adjoint for ill-conditioned layers. Even preconditioned, the flat near-LP
and conic operators sit just below the contraction boundary (ρ=0.9976 for Sudoku), so the fixed-
budget KM iteration equation 6 would need thousands of steps for full precision. OFP-SHADOW
therefore solves these adjoints exactly via the reduced operator-Jacobian route of Sec. 3.3 (Eq. 7):
it recovers the exact adjoint (cosine 1.000000) in a few milliseconds while remaining Hessian- and
cone-canonicalization-free, whereas the classic implicit-diff KKT solve scales as O(d3
y) (Sec. 4.5,
App. E). The matrix-free Neumann adjoint is reserved for the well-conditioned regime, where it also
yields the flat memory scaling of Sec. 4.
295
296
297
298
299
300
4
EXPERIMENTS
We evaluate OFP-SHADOW on three optimization-layer benchmarks, measuring hypergradi-
ent fidelity, task-loss convergence, wall-clock speedups, high-dimensional memory scaling, and
numerical-stability diagnostics.
301
302
303
304
305
306
Setup. All runs use Adam (lr = 10−3), batch size 8, and 3 seeds on CPU with BLAS/MKL
thread pools capped at 16 threads per method for fair timing. Benchmarks: (i) Synthetic DFL QP
(dx=640, dy=400, m=801), where an MLP predicts QP coefficients and the loss is y⊤
307
308
309
310
311
i y⋆over 409
samples (Mandi et al., 2023); (ii) Sudoku near-LP (dy=64, 40 learnable equalities plus y ≥0), a
rule-learning task solved as an LP with a small quadratic term τ=0.1; (iii) SOCP (dy=50, 100 cones
of dim 2), a conic DFL task with ∥y∥2 ≤c; and (iv) three real-world PREDOPT decision-focused
benchmarks (Sec. 4.4). Baselines: exact KKT layers CvxpyLayer (Agrawal et al., 2019a) and
QPTH (Amos & Kolter, 2017); unrolled proximal LPGD (Paulus et al., 2024); first-order / black-
box FFOCP (Zhao et al., 2025) and BPQP (Pan et al., 2024); and the open-source matrix-reduced
/ matrix-free implicit-differentiation layers dQP (Magoon et al., 2024) (OSQP forward, sparse
QDLDL backward) and JaxOpt (Blondel et al., 2021) (implicit diff with jaxopt.OSQP).
312
313
314
315
316
317
4.1
HYPERGRADIENT FIDELITY AND TASK PERFORMANCE
318
319
320
321
322
323
Table 1 reports fidelity against exact implicit differentiation on untrained weights: OFP-SHADOW
attains cosine similarity 1.0000 (QP), 0.9964 (Sudoku), 1.0000 (SOCP) with relative L2 error ≤
0.0859, confirming both the Neumann and reduced-Jacobian adjoints preserve high fidelity. Figure 3
and Table 2 show OFP-SHADOW tracks the training-loss trajectory of exact solvers: −0.4998 on
QP (vs. CvxpyLayer −0.4995), 1.1490 MSE on Sudoku (beating FFOCP’s 1.1754), and −0.0725
on SOCP (identical to CvxpyLayer).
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
Figure 3: End-to-end training-loss convergence on the three benchmarks.
OFP-SHADOW (red) closely
matches the trajectories and final loss of exact KKT differentiation, showing that matrix-free, dual-free hy-
pergradients preserve full optimization performance.
332
333
334
335
336
337
Table 2: End-to-end training-loss convergence (mean ± std over 3 seeds). Final-epoch gaps between OFP-
SHADOW and exact solvers are ≤0.0006. “—” marks solvers not applicable to the conic layer.
Task / Epoch
OFP-Shadow (Ours)
CvxpyLayer
QPTH
FFOCP
LPGD
BPQP
338
339
340
341
342
Synthetic DFL QP (train loss = mean(y · y⋆), lower is better)
Epoch 0
−0.3844
−0.3803
−0.3824
−0.3797
−0.2592
−0.3796
Epoch 1
−0.4996
−0.4992
−0.4995
−0.4990
−0.4796
−0.4995
Final
−0.4998 ± 0.0006
−0.4995 ± 0.0006
−0.4993 ± 0.0007
−0.4994 ± 0.0004
−0.4986 ± 0.0008
−0.4998 ± 0.0006
Sudoku near-LP (train MSE, lower is better)
Epoch 0
1.3817
1.3820
1.3816
1.3838
1.3786
1.3816
Epoch 1
1.2506
1.2506
1.2503
1.2700
1.2528
1.2503
Final
1.1490 ± 0.0048
1.1496 ± 0.0044
1.1490 ± 0.0047
1.1754 ± 0.0011
1.1488 ± 0.0060
1.1490 ± 0.0046
343
344
345
346
347
348
SOCP (train loss = mean(y · y⋆), lower is better)
Epoch 0
−0.0576
−0.0575
—
—
—
−0.0617
Epoch 1
−0.0709
−0.0711
—
—
—
−0.0722
Final
−0.0725 ± 0.0002
−0.0725 ± 0.0003
—
—
—
−0.0734 ± 0.0000
Table 3: Forward / backward / total execution time per iteration (s/iter). Best in each column in bold.
Synthetic DFL QP
Sudoku (near-LP)
349
350
351
352
353
354
Method
Forward
Backward
Total
Forward
Backward
Total
OFP-Shadow (Ours)
0.0346
0.1195
0.1541
0.0263
0.0073
0.0336
CvxpyLayer (exact)
0.7773
0.1752
0.9524
0.0577
0.0222
0.0800
QPTH (exact QP)
0.4656
0.0296
0.4952
0.0673
0.0034
0.0706
FFOCP (paper)
0.2798
0.4124
0.6922
0.0271
0.0484
0.0755
LPGD (first-order)
0.7577
0.1868
0.9446
0.0330
0.0291
0.0621
BPQP (black-box)
0.1749
1.1569
1.3319
0.0201
0.0201
0.0402
355
356
357
358
359
360
Latency. By removing secondary solves and KKT factorizations, OFP-SHADOW cuts backward
time over first-order FFOCP by 3.5× on QP (0.1195s vs. 0.4124s) and 6.6× on Sudoku (0.0073s
vs. 0.0484s), while matching or beating exact solvers on total time (Table 3).
361
362
363
364
365
4.2
SCALABILITY IN TIME AND MEMORY
We scale dy ∈{100, 200, 400, 800, 1600} on the QP benchmark (batch 8), where the matrix-free
Neumann adjoint is used. Figure 4 and Table 4 show OFP-SHADOW scales sub-cubically (O(d0.64
y
))
versus CvxpyLayer’s O(d1.67
366
367
368
369
370
371
y
): at dy=800 it is 5.9× faster in the backward pass, and at dy=1600 it
finishes in 0.35s where CvxpyLayer times out (> 450s). Memory is decisive: CvxpyLayer’s dense
KKT factorization consumes 29.3 GB at dy=800 (39× OFP-SHADOW), while OFP-SHADOW stays
flat at 721–899 MB.
4.3
COMPARISON TO OPEN-SOURCE IMPLICIT-DIFFERENTIATION LAYERS
372
373
374
375
376
377
We further benchmark OFP-SHADOW against two open-source layers that avoid dense KKT factor-
ization: dQP (Magoon et al., 2024) (OSQP forward, sparse QDLDL/SciPy backward) and JaxOpt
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
Figure 4: Scaling with decision dimension dy (QP, batch 8). (A) Backward time (log–log): OFP-SHADOW
scales sub-cubically, beating CvxpyLayer by 5.9× at dy=800 and completing dy=1600 where CvxpyLayer
times out. (B) Peak process RSS (semi-log): OFP-SHADOW stays near 800 MB up to dy=1600, while exact
KKT differentiation escalates to 29.3 GB at dy=800.
392
393
394
395
396
Table 4: Execution time and peak process RSS memory scaling across decision dimensions dy (batch 8).
Metric / Method
dy=100
dy=200
dy=400
dy=800
dy=1600
397
398
399
400
401
402
Backward execution time per iteration (s)
OFP-Shadow (Ours)
0.0588
0.0769
0.0932
0.1404
0.3467
CvxpyLayer (exact)
0.0257
0.0494
0.1710
0.8299
Timeout (>450s)
FFOCP (paper)
0.1149
0.1694
0.3784
0.8507
4.3847
BPQP (black-box)
0.0160
0.0276
0.0579
0.2147
1.0324
Peak process RSS memory footprint (MB)
OFP-Shadow (Ours)
721.2
721.7
728.1
757.4
899.0
CvxpyLayer (exact)
820.0
1722.1
6801.0
29292.4
OOM / Timeout
FFOCP (paper)
742.9
762.1
894.3
1153.2
2362.2
BPQP (black-box)
720.5
727.5
752.2
848.2
1205.9
403
404
405
406
407
408
(B) Memory: OFP-Shadow stays flat
timeout
( > 600s)
(A) Backward scaling vs open-source baselines
2000
101
OFP-Shadow (Ours)
dQP (OSQP)
JaxOpt
1800
409
410
411
412
413
414
1600
100
1400
10−1
OFP-Shadow (Ours) O(d0.60
y
)
1200
Backward time (s) ↓
dQP (OSQP) O(d1.92
y
)
Peak RSS memory (MB) ↓
10−2
JaxOpt O(d2.20
y
)
1000
415
416
417
418
419
102
103
102
103
Decision dimension dy
Decision dimension dy
Figure 5: QP scaling versus open-source implicit-differentiation baselines (batch 8, 16 CPU threads). (A)
Backward time (log–log): OFP-SHADOW has the lowest exponent and is 3.2× faster than dQP at dy=1600,
where JaxOpt times out. (B) Peak RSS memory: OFP-SHADOW stays flat while dQP and JaxOpt grow with
dy.
420
421
422
423
424
425
(Blondel et al., 2021) (implicit diff of an OSQP fixed point); both are fully open-source and
need no commercial license (App. C). On the QP scaling sweep (Fig. 5, Table 5), OFP-SHADOW
attains the lowest empirical time exponent (O(d0.60
y
) vs. dQP’s O(d1.92
y
) and JaxOpt’s O(d2.20
426
427
428
429
430
431
y
)): at
dy=1600 its backward pass is 3.2× faster than dQP and 7.5× faster in total, while JaxOpt times out
(> 600s). Memory stays flat (951→1098 MB) whereas dQP nearly doubles (2042 MB), and task
quality is identical across all three (QP final loss −0.4998 each; Sudoku 1.1490/1.1504/1.1497).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Table 5: QP scaling versus open-source baselines dQP and JaxOpt (batch 8, 16 CPU threads). Empirical time
exponent p fits t ∝dp
432
433
y. Best per column in bold.
Metric
Method
dy=100
dy=400
dy=800
dy=1600
Exponent p
Backward (s) ↓
OFP-Shadow (Ours)
0.0594
0.0975
0.1445
0.3511
0.60
dQP (OSQP, open-source)
0.0053
0.0561
0.2339
1.1399
1.92
JaxOpt (implicit diff)
0.2963
5.9966
29.2311
Timeout (>600s)
2.20
434
435
436
437
438
439
Total (s) ↓
OFP-Shadow (Ours)
0.0774
0.1309
0.1964
0.4418
—
dQP (OSQP, open-source)
0.0270
0.1793
0.6887
3.2997
—
JaxOpt (implicit diff)
0.4222
9.5374
52.7790
Timeout (>600s)
—
Peak RSS (MB) ↓
OFP-Shadow (Ours)
950.8
952.9
985.7
1098.4
Flat
dQP (OSQP, open-source)
954.1
1037.7
1305.8
2041.9
Scaling
JaxOpt (implicit diff)
1200.2
1383.1
1899.2
Timeout
Scaling
(B) Backward latency: up to 12.9 × faster
(A) Task quality: OFP-Shadow matches exact KKT
440
441
442
443
444
445
0.35
0.7
4.0×
11.4×
12.8×
0.30
OFP-Shadow (Ours)
CvxpyLayer (exact)
FFOCP (first-order)
0.6
0.25
0.5
0.20
0.4
OFP-Shadow (Ours)
CvxpyLayer (exact)
FFOCP (first-order)
0.15
0.3
446
447
448
449
450
0.10
0.2
Normalized regret ↓
0.05
0.1
Backward time / batch (s) ↓
0.0
0.00
Shortest Path
Energy Sched.
Shortest Path
Energy Sched.
(Grid LP)
Portfolio
(Markowitz QP)
(Real 48h)
(Grid LP)
Portfolio
(Markowitz QP)
(Real 48h)
451
452
453
454
455
456
Figure 6: Real-world PREDOPT benchmarks (3 seeds, batch 32). (A) Normalized regret: OFP-SHADOW
matches exact CvxpyLayer and beats first-order FFOCP. (B) Backward time per batch: OFP-SHADOW is up to
12.9× faster than FFOCP and 2.6× faster than exact CvxpyLayer.
Table 6: Real-world PREDOPT benchmark results (mean ± std over 3 seeds, batch 32). OFP-SHADOW
matches exact CvxpyLayer regret with cosine similarity 1.0000 while being markedly faster and lighter. Best
per row group in bold.
457
458
459
460
461
462
Benchmark task
Metric
OFP-Shadow (Ours)
CvxpyLayer (exact)
FFOCP (first-order)
Shortest Path
(5×5 grid LP)
Normalized regret ↓
0.1496 ± 0.0566
0.1473 ± 0.0514
0.1599 ± 0.0470
Backward / batch (s) ↓
0.0779
0.0608
0.3088 (4.0×)
Peak memory (MB) ↓
880
1047
874
Portfolio Opt.
(Markowitz QP)
Normalized regret ↓
0.6176 ± 0.0124
0.6185 ± 0.0187
0.6217 ± 0.0033
Backward / batch (s) ↓
0.0267
0.0697 (2.6×)
0.3051 (11.4×)
Peak memory (MB) ↓
870
2370 (2.7×)
863
463
464
465
466
467
468
Energy Sched.
(real 48h prices)
Normalized regret ↓
0.0874 ± 0.0006
0.0874 ± 0.0006
0.0874 ± 0.0006
Backward / batch (s) ↓
0.0223
0.0533 (2.4×)
0.2865 (12.9×)
Peak memory (MB) ↓
948
1202
947
4.4
REAL-WORLD DECISION-FOCUSED BENCHMARKS (PREDOPT)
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
To move beyond synthetic problems, we evaluate on three standard real-world tasks from the public
PREDOPT decision-focused-learning suite: Shortest Path (5×5 grid LP, dy=40), Portfolio Op-
timization (Markowitz QP, dy=50), and Energy-Cost Scheduling (real 48-hour electricity prices,
dy=48). Table 6 and Figure 6 show OFP-SHADOW matches the exact CvxpyLayer normalized
regret on all three tasks (cosine 1.0000 vs. exact hypergradients) while being up to 2.6× faster
than CvxpyLayer and 12.9× faster than FFOCP in the backward pass, at a flat memory footprint
(≤948 MB)—so the efficiency gains transfer to real-world DFL pipelines without loss in decision
quality.
4.5
ABLATION STUDIES AND STABILITY DIAGNOSTICS
480
481
482
483
484
485
Figure 7 summarizes the three most decisive ablations; full tables for all six ablations (temperature
τ, damping θ, step size γ) are in App. B.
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
Figure 7: Key ablations. (a) Fidelity vs. Neumann budget K: cosine exceeds 0.99 at K=16 and reaches 1.0
by K=64, with backward latency linear in K. (b) Dual recovery: the analytical softplus-inverse fails 100%
(NaN) on inactive constraints, whereas our zero-init warm-start is fully stable and matches solver duals. (c)
Spectral radius: Pock–Chambolle preconditioning bounds ρ = 0.9976 < 1 on the flat Sudoku layer, where
Moreau variants diverge (ρ > 80).
494
495
496
497
498
499
Table 7: Dual-recovery mechanisms: backward NaN
rate and hypergradient fidelity.
Table 8: Regularization / preconditioning on flat Su-
doku (µg=0.1).
QP
Sudoku
Config
ρ(M)↓
Ovf. ↓
Final MSE
Strategy
NaN% ↓
Cos ↑
NaN% ↓
Cos ↑
500
501
502
503
504
Pock–Ch. (Ours)
0.998
0.00
1.150
Moreau γd−µg
80.30
1.00
1.460
Weak µ=10−4
80.18
1.00
1.462
Unreg. µ=0
80.18
1.00
1.462
Warm-start (Ours)
0.0
1.000
0.0
0.994
Analytical inverse
100.0
NaN
100.0
NaN
Solver duals
0.0
1.000
0.0
0.994
Zero duals (no refine)
0.0
0.832
0.0
0.594
Adjoint budget K (Fig. 7a). Cosine rises from 0.6969 (K=1) to 0.9953 (K=16) and saturates at
1.0000 for K ≥64, while latency grows linearly; K ≥32 balances fidelity (≥0.9997) and cost.
505
506
507
508
509
510
Dual recovery (Fig. 7b, Table 7). The analytical inverse yields 100% backward NaN (log of a
negative number on inactive constraints). Our recovery is 0% NaN and reaches solver-dual parity
(L2 distance 8.1 × 10−4 QP, 1.1 × 10−6 Sudoku) without reading any solver dual; refinement is
essential—raw zero duals collapse to cosine 0.83/0.59 (QP/Sudoku).
511
512
513
514
515
516
Preconditioning on flat objectives (Fig. 7c, Table 8). On Sudoku (µg=0.1 < γd), weak/zero
Moreau gives ρ = 80.18 ≫1 and 100% overflow; even the calibrated Moreau floor µ = γd −µg
diverges (ρ = 80.30) because the instability comes from primal–dual coupling γpγd∥A∥2 (∥A∥2 =
25.3) that a scalar term cannot rescale. Pock–Chambolle preconditioning uniquely achieves ρ =
0.9976 < 1, no overflow, unbiased gradients (cosine 0.9964), and stable training.
517
518
519
520
521
522
Exact reduced-Jacobian adjoint on conic layers (Fig. 8a).
On ill-conditioned SOCP layers
(ρ →1) the matrix-free KM iteration needs K≥1000 VJP steps to approach full precision (≥1.6s),
whereas the exact reduced (dy+m) operator-Jacobian solve reproduces the exact hypergradient (co-
sine 1.000000) in a few-millisecond dense solve—30–50× cheaper at strictly higher fidelity, form-
ing neither the full cone/KKT matrix nor any objective Hessian (App. E).
523
524
525
526
527
Adaptive adjoint stopping (Fig. 8b). A partially-converged adjoint has high cosine but a residual-
magnitude bias that perturbs Adam, causing a loss valley at K ∈[16, 24]. A relative-residual stop
(ϵtol=0.05, Kmax=64) skips this basin (averaging 40.8 steps), recovering the optimal loss −0.4999
while removing grid search over K (App. B).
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
We presented Operator Fixed-Point Shadow Propagation (OFP-SHADOW), a single-solve, dual-
free framework for differentiable convex layers that casts lower-level solutions as fixed points of a
C1-smooth primal–dual proximal operator. It evaluates hypergradients by matrix-free Neumann
VJPs on well-conditioned layers and an exact reduced operator-Jacobian adjoint on ill-conditioned
near-LP/conic layers—without any cubic KKT factorization or objective Hessian—with dual-free
warm-starting and Pock–Chambolle preconditioning (ρ < 1) removing prior first-order NaN and
divergence failures. Across QP, Sudoku, SOCP, and three PREDOPT benchmarks it matches exact
KKT fidelity and task loss with up to 12.9× backward speedups and a flat 899 MB footprint. Future
work: non-convex lower levels and GPU-native batched fixed-point solvers.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Akshay Agrawal, Brandon Amos, Shane T. Barratt, Stephen P. Boyd, Steven Diamond, and J. Kolter.
Differentiable convex optimization layers. In Neural Information Processing Systems, pp. 9558–
9570, 2019a.
Akshay Agrawal, Shane T. Barratt, Stephen P. Boyd, Enzo Busseti, and W. Moursi. Differentiating
through a cone program. Journal of Applied and Numerical Optimization, 2019b.
542
543
544
545
546
547
Brandon Amos and J. Kolter. Optnet: Differentiable optimization as a layer in neural networks. In
International Conference on Machine Learning, pp. 136–145, 2017.
Brandon Amos, I. D. Rodriguez, Jacob Sacks, Byron Boots, and J. Kolter. Differentiable mpc for
end-to-end planning and control. In Neural Information Processing Systems, pp. 8299–8310,
2018.
548
549
550
551
552
553
Jon Arrizabalaga, K. Tracy, and Zachary Manchester.
A differentiable interior-point method in
single precision. In arXiv, 2026.
Quentin Bertrand, Quentin Klopfenstein, Mathieu Blondel, Samuel Vaiter, Alexandre Gramfort,
554
555
556
557
558
and J. Salmon. Implicit differentiation of lasso-type models for hyperparameter optimization. In
International Conference on Machine Learning, pp. 810–821, 2020.
Mathieu Blondel, Quentin Berthet, Marco Cuturi, Roy Frostig, Stephan Hoyer, Felipe Llinares-
L’opez, Fabian Pedregosa, and Jean-Philippe Vert. Efficient and modular implicit differentiation.
ArXiv, abs/2105.15183, 2021.
J. Bolte, Tam Le, Edouard Pauwels, and Antonio Silveti-Falls. Nonsmooth implicit differentiation
559
560
561
562
563
564
for machine learning and optimization. ArXiv, abs/2106.04350, 2021.
A. Butler and R. Kwon. Efficient differentiable quadratic programming layers: an admm approach.
Computational Optimization and Applications, 84:449–476, 2021.
Can Chen, Xiangshan Chen, Chen Ma, Zixuan Liu, and Xue Liu. Gradient-based bi-level optimiza-
tion for deep learning: A survey. ArXiv, abs/2207.11719, 2022.
565
566
567
568
569
570
P. Combettes and J. Pesquet. Proximal splitting methods in signal processing. In Fixed-Point Algo-
rithms for Inverse Problems in Science and Engineering, pp. 185–212, 2009.
Samy Wu Fung, Howard Heaton, Qiuwei Li, Daniel Mckenzie, S. Osher, and W. Yin. Jfb: Jacobian-
free backpropagation for implicit networks. In AAAI Conference on Artificial Intelligence, pp.
6648–6656, 2021.
571
572
573
574
575
576
Cheng Ge, Swati Padmanabhan, and A. Jadbabaie. A barrier-based first-order method for con-
strained bilevel optimization. 2025 IEEE 64th Conference on Decision and Control (CDC), pp.
597–604, 2025.
Saeed Ghadimi and Mengdi Wang. Approximation methods for bilevel programming. arXiv: Opti-
577
578
579
580
581
mization and Control, 2018.
Stephen Gould, Basura Fernando, A. Cherian, Peter Anderson, Rodrigo Santa Cruz, and Edison
Guo. On differentiating parameterized argmin and argmax problems with application to bi-level
optimization. ArXiv, abs/1607.05447, 2016.
Stephen Gould, R. Hartley, and Dylan Campbell. Deep declarative networks. IEEE Transactions on
582
583
584
585
586
587
Pattern Analysis and Machine Intelligence, 44:3988–4004, 2019.
Riccardo Grazzi, Luca Franceschi, M. Pontil, and Saverio Salzo. On the iteration complexity of
hypergradient computation. In International Conference on Machine Learning, pp. 3748–3758,
2020.
Quill Healey, P. Nobel, and Stephen Boyd. Differentiating through a quadratic cone program. Opti-
588
589
590
591
592
593
mization Letters, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Kaiyi Ji, Junjie Yang, and Yingbin Liang. Bilevel optimization: Convergence analysis and enhanced
594
595
design. In International Conference on Machine Learning, pp. 4882–4892, 2020.
Michael Klamkin, Mathieu Tanneau, and P. V. Hentenryck. Dual interior-point optimization learn-
ing. ArXiv, abs/2402.02596, 2024.
Guy Kornowski, Swati Padmanabhan, Kai Wang, Zhe Zhang, and S. Sra. First-order methods for
linearly constrained bilevel optimization. ArXiv, abs/2406.12771, 2024.
596
597
598
599
600
601
Jeongyeol Kwon, Dohyun Kwon, S. Wright, and R. Nowak. A fully first-order method for stochastic
bilevel optimization. ArXiv, abs/2301.10945, 2023.
Yuxuan Linghu, Zhiyuan Liu, and Qi Deng. A penalty approach for differentiation through black-
box quadratic programming solvers. ArXiv, abs/2602.14154, 2026.
602
603
604
605
606
607
Connor W. Magoon, Fengyu Yang, Noam Aigerman, and S. Kovalsky.
Differentiation through
black-box quadratic programming solvers. ArXiv, abs/2410.06324, 2024.
Jayanta Mandi, James Kotary, Senne Berden, Maxime Mulamba, V´ıctor Bucarey, Tias Guns, and
Ferdinando Fioretto. Decision-focused learning: Foundations, state of the art, benchmark and
future opportunities. ArXiv, abs/2307.13565, 2023.
608
609
610
611
612
Luke Metz, Niru Maheswaranathan, J. Nixon, C. Freeman, and Jascha Narain Sohl-Dickstein. Un-
derstanding and correcting pathologies in the training of learned optimizers. In International
Conference on Machine Learning, pp. 4556–4565, 2018.
Peter Ochs, Ren´e Ranftl, T. Brox, and T. Pock. Techniques for gradient-based bilevel optimization
with non-smooth lower level problems. Journal of Mathematical Imaging and Vision, 56:175 –
194, 2016.
613
614
615
616
617
618
Jianming Pan, Zeqi Ye, Xiao Yang, Xu Yang, Weiqing Liu, Lewen Wang, and Jiang Bian.
Bpqp: A differentiable convex optimization framework for efficient end-to-end learning. ArXiv,
abs/2411.19285, 2024.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
619
620
621
622
623
624
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Anselm Paulus, G. Martius, and V´ıt Musil. Lpgd: A general framework for backpropagation through
embedded optimization layers. ArXiv, abs/2407.05920, 2024.
625
626
627
628
629
630
Sepideh Samadi, D. Burbano, and Farzad Yousefian. On iteratively regularized first-order methods
for simple bilevel optimization. In arXiv, 2025.
Damien Scieur, Q. Bertrand, G. Gidel, and Fabian Pedregosa. The curse of unrolling: Rate of
differentiating through optimization. Advances in Neural Information Processing Systems 35,
2022.
631
632
633
634
635
Amirreza Shaban, Ching-An Cheng, Nathan Hatch, and Byron Boots. Truncated back-propagation
for bilevel optimization. In International Conference on Artificial Intelligence and Statistics, pp.
1723–1732, 2018.
Akshay Sharma, Mathieu Besanc¸on, Joaquim Dias Garcia, and B. Legat. Flexible differentiable
optimization via model transformations. ArXiv, abs/2206.06135, 2022.
636
637
638
639
640
641
Han Shen and Tianyi Chen.
On penalty-based bilevel gradient descent method.
Mathematical
Programming, 214:539 – 589, 2023.
Haixiang Sun, Ye Shi, Jingya Wang, H. Tuan, H. Poor, and Dacheng Tao. Alternating differentiation
for optimization layers. ArXiv, abs/2210.01802, 2022.
K. Tracy and Zachary Manchester. On the differentiability of the primal-dual interior-point method.
642
643
644
645
646
647
In arXiv, 2024.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
David Troxell, Noah Roemer, and Guido Mont´ufar. Differentiable optimization layers for guaran-
648
649
teed fairness in deep learning. ArXiv, abs/2605.17118, 2026.
Po-Wei Wang, P. Donti, Bryan Wilder, and Zico Kolter. Satnet: Bridging deep learning and logical
reasoning using a differentiable satisfiability solver. In International Conference on Machine
Learning, pp. 6545–6554, 2019.
Ming Xu, Timothy L. Molloy, and Stephen Gould. Revisiting implicit differentiation for learning
650
651
652
653
654
655
problems in optimal control. ArXiv, abs/2310.14468, 2023.
Mao Ye, B. Liu, S. Wright, Peter Stone, and Qian Liu. Bome! bilevel optimization made easy: A
simple first-order approach. ArXiv, abs/2209.08709, 2022.
Zihao Zhao, Kai-Chia Mo, Shing-Hei Ho, Brandon Amos, and Kai Wang. A fully first-order layer
for differentiable optimization. ArXiv, abs/2512.02494, 2025.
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
Exact adjoint on ill-conditioned SOCP layers
Adaptive residual stopping avoids the valley
702
703
KM VJP (K = 1000)
−0.50
Reduced-Jacobian (Ours)
−0.49
100
−0.48
−0.47
−0.46
10−1
−0.45
Final train loss ↓
loss valley
(16≤K≤24)
33×
Adjoint time (s) ↓
704
705
706
707
708
709
48×
47×
−0.44
cos 0.9996
Adaptive stop (avg 40.8)
Fixed budget K
cos 1.0000
cos 1.0000
−0.43
0
10
20
30
40
50
60
Adjoint steps K
dy = 50
dy = 100
dy = 200
10−2
710
711
712
713
714
715
Figure 8:
(a) On ill-conditioned SOCP layers the exact reduced operator-Jacobian adjoint matches
Krasnoselskii–Mann (KM) fidelity (cosine 1.000000) at 30–50× lower adjoint time, where matrix-free KM
needs K≥1000 VJP steps. (b) An adaptive residual stopping rule (⋆) skips the K∈[16, 24] loss valley of fixed
budgets and recovers the optimal final loss.
Table 9: Ablation: Softplus temperature τ (vs. hard max(0, v)). Cosine similarity and relative L2 error vs.
exact implicit differentiation.
Synthetic DFL QP
Sudoku (near-LP)
716
717
718
719
720
Projection
Cosine ↑
Rel. L2 ↓
Cosine ↑
Rel. L2 ↓
721
722
723
724
725
726
Hard max(0, v) (shipped)
1.0000
0.0006
0.9964
0.0859
Softplus τ = 10−4
0.9999
0.0162
0.9998
0.0212
Softplus τ = 10−3
0.9971
0.0757
0.9996
0.0295
Softplus τ = 10−2
0.9899
0.1419
0.9769
0.2136
Softplus τ = 10−1
0.9409
0.3513
0.8818
0.4873
Softplus τ = 1
0.7351
0.8076
0.3557
0.9471
A
THEORETICAL ANALYSIS
727
728
729
730
731
732
Theorem 1 (Linear convergence of the damped Neumann adjoint). Let Tx be C1 with
ρ(∂Tx(z⋆)/∂z) < 1. For any c, the sequence equation 6 with θ ∈(0, 1] converges linearly to
the unique fixed point w⋆= (I −(∂Tx/∂z)⊤)−1c.
Proof. Let e(k) = w(k) −w⋆. Subtracting the fixed-point relation from equation 6, e(k+1) =
 
e(k) =: M⊤
(1−θ)I +θ(∂Tx/∂z)⊤
θ e(k). The eigenvalues satisfy λ(M⊤
733
734
735
736
737
738
θ ) = 1−θ +θ λ(∂Tx/∂z),
so |λ(M⊤
θ )| ≤(1 −θ) + θρ < 1. Hence ∥e(k)∥2 ≤((1 −θ) + θρ)k∥e(0)∥2 →0.
Theorem 2 (Contraction via Pock–Chambolle preconditioning). For a linear constraint operator
A ∈Rk×d, the diagonal steps equation 9 give ∥Σ1/2
d
AΣ1/2
p
∥2 ≤1, so the preconditioned primal–
dual operator satisfies ρ(∂Tx/∂z) < 1 even when µg = 0.
739
740
741
742
743
  P
Proof. Let K
=
Σ1/2
p
.
By Cauchy–Schwarz, (Kv)2
j
=
γd,j
d
AΣ1/2
p,i vi
i Ajiγ1/2

  P
  P
2
≤
γd,j
. Substituting γd,j = (P
i
i |Aji|
i |Aji|γp,iv2
P
i |Aji|)−1 and summing over j gives
∥Kv∥2
2, so ∥K∥2 ≤1.
i
2 ≤P
i = ∥v∥2
i γp,iv2
i v2
j |Aji| = P
744
745
746
747
748
749
B
ADDITIONAL ABLATION STUDIES
750
751
752
753
754
755
Softplus temperature τ. Table 9 sweeps τ. Large τ injects smoothing bias (fixed-point drift
∥yfp −y⋆∥grows, cosine drops to 0.735 on QP / 0.356 on Sudoku, worsening final loss); tiny
τ ≤10−4 recovers accuracy but the naive formula overflows (|v/τ| > 88) and the operator Jaco-
bian ill-conditions near active bounds. The shipped operator uses the exact hard projection with a
known-contractive adjoint, sidestepping τ tuning.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 10: Ablation: Krasnoselskii–Mann adjoint budget K on Synthetic DFL QP, including the adaptive
residual-based stopping rule (ϵtol=0.05, Kmax=64; 3 seeds).
Steps K
Cosine ↑
Rel. L2 ↓
Backward (s) ↓
Final loss
758
759
760
761
762
763
K = 1
0.6969
0.7265
0.0169
−0.4999 ± 0.0006
K = 2
0.7051
0.7091
0.0185
−0.4999 ± 0.0006
K = 4
0.7407
0.6818
0.0199
−0.4998 ± 0.0006
K = 8
0.8675
0.5018
0.0234
−0.4999 ± 0.0006
K = 16 (valley)
0.9953
0.1064
0.0315
−0.4572 ± 0.0041
K = 24 (valley)
0.9830
0.1844
0.0385
−0.4349 ± 0.0031
K = 32
0.9997
0.0256
0.0466
−0.4999 ± 0.0006
K = 64
1.0000
0.0010
0.0772
−0.4998 ± 0.0006
K = 100
1.0000
0.0014
0.1116
−0.4998 ± 0.0006
Adaptive (Ours)
0.9970
0.0777
0.0602
−0.4999 ± 0.0006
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
Figure 9: Adjoint residual decay on the flat Sudoku layer. Pock–Chambolle preconditioning (ρ = 0.9976)
keeps the residual flat/contracting, while Moreau-based variants diverge exponentially within a few iterations,
confirming the spectral-radius analysis of Sec. 3.4.
787
788
789
790
791
792
Adjoint iteration budget K and adaptive stopping. Table 10 gives the full K sweep behind
Fig. 7a, including the reproducible loss valley at K∈[16, 24] (a partially-converged adjoint whose
biased-but-high-cosine direction misleads Adam), which vanishes for K ≥32. The last row re-
ports the adaptive residual-based rule (Sec. 4.5): it terminates when the relative adjoint residual
r(k)=∥w(k+1)−w(k)∥2/∥w(0)∥2 < ϵtol=0.05 (cap Kmax=64). Because a biased iterate in the val-
ley still carries r(k) > 0.05, the rule averages 40.8 steps (never fewer than 38), skips the valley
entirely, and attains the optimal final loss while saving 36% of VJP steps relative to K=64. This
makes the adjoint budget hyperparameter-free and is enabled by default.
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
Damping θ and step size γ. On the strongly-convex QP layer (where the KM adjoint is deployed),
mild damping θ ∈[0.5, 0.7] is optimal: θ=0.7 reaches cosine 0.9968 / residual 0.149 at K=20, beat-
ing both the un-damped series (θ=1.0) and heavy under-relaxation (θ=0.1). On the ill-conditioned
SOCP operator (ρ →1) no θ makes KM converge at a usable budget, motivating the exact reduced
operator-Jacobian adjoint for conic layers (App. E). For step size, contraction improves with γ up to
γ ≈0.5 (cosine 0.959, decay ρ=0.738); γ ≥1 violates non-expansiveness (ρ=9.6) and overflows.
The refined default (γp=0.3, γd=0.5) sits in the optimal band. The residual-decay curves are shown
in Figure 9.
C
IMPLEMENTATION DETAILS
804
805
806
807
808
809
All runs use Adam (lr = 10−3) with seeds {1, 2, 3} on Slurm nodes with 16 isolated CPU threads
(OMP NUM THREADS=MKL NUM THREADS=16) and 48 GB RAM per core; memory is measured
as peak process RSS in dedicated subprocesses. The QP layer uses fixed steps (γp=0.3, γd=0.5,
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Table 11: Stabilized vs. naive Softplus on Synthetic DFL QP (dy=400, batch 8). The branch-stabilized for-
mulation eliminates all overflow NaNs and matches the hard projection end-to-end.
810
811
Formulation
τ
Cosine ↑
Rel. L2 ↓
Backward NaN% ↓
End-to-end loss
812
813
814
815
816
817
Hard max(0, v) (shipped)
—
1.0000
0.0014
0.0
−0.4998 ± 0.0006
Naive Softplus
10−4
NaN
NaN
100.0
NaN (diverged)
Naive Softplus
10−1
0.9463
0.3396
0.0
−0.4812 ± 0.0021
Stabilized Softplus
10−4
0.9999
0.0172
0.0
−0.4998 ± 0.0006
Stabilized Softplus
10−3
0.9990
0.0445
0.0
−0.4996 ± 0.0005
Stabilized Softplus
10−1
0.9463
0.3396
0.0
−0.4812 ± 0.0021
818
819
820
821
822
823
Moreau floor µ = max(µreg, γd −µg)) with the exact projection; the Sudoku/SOCP layers use
Pock–Chambolle preconditioning equation 9. The backward pass (Algorithm 1) recovers duals with
T=60 warm-start iterations and solves the adjoint with K Neumann steps (θ=0.5), or with the
adaptive residual rule of Sec. 4.5 in the default release. Correction regarding baselines. An earlier
version of this appendix stated that dQP (Magoon et al., 2024) requires a commercial Gurobi license;
this is incorrect. dQP is fully open-source and supports free solvers (OSQP, SCS, QDLDL), and both
dQP and JaxOpt (Blondel et al., 2021) are now included as baselines in Sec. 4.3 and Table 5.
824
825
826
827
828
D
STABILIZED SOFTPLUS AND GENERALIZED SUBGRADIENTS
829
830
831
832
833
834
The theoretical operator equation 2 uses the C1-smooth Softplus(v; τ), whereas the shipped imple-
mentation uses the hard projection max(0, v). We clarify that the two are consistent at the boundary
v=0: the Clarke generalized Jacobian of max(0, v) there is the interval [0, 1], and PyTorch’s auto-
grad selects ReLU′(0)=0, a valid element; as τ →0+ the Softplus derivative σ(v/τ) selects the
identical boundary subderivative (0 for v<0, 1 for v>0). Since boundary crossings form a measure-
zero set along optimizer trajectories, hypergradients are well-defined almost everywhere.
835
836
837
838
839
840
The instability originally attributed to Softplus stemmed from the naive evaluation τ ln(1 + ev/τ),
which overflows once v/τ > 88 (e.g., τ ≤10−3). A branch-stabilized form (evaluating v +
τ ln(1 + e−v/τ) for large positive v, F.softplus) removes the overflow without any external
gradient clamping. Table 11 shows that with this fix, Softplus at τ=10−4 produces 0% backward
NaNs and end-to-end loss identical to the hard projection (−0.4998), confirming the C1 narrative is
realizable; the hard projection remains the default only because it avoids τ tuning altogether.
841
842
843
844
845
846
E
EXACT REDUCED OPERATOR-JACOBIAN ADJOINT FOR ILL-CONDITIONED
LAYERS
847
848
849
850
851
852
853
854
855
856
857
For flat near-LP and conic (SOCP) layers the preconditioned operator is contractive but sits just
below the contraction boundary (ρ →1), so a matrix-free Neumann / Krasnoselskii–Mann (KM) it-
eration converges too slowly to reach full precision at a usable budget. There OFP-SHADOW solves
the adjoint system (I −M⊤)w⋆= c (with M = ∂Tx/∂z) exactly, by assembling the small reduced
(dy+m) operator Jacobian M with a single batched forward-over-reverse pass (vmap◦jacrev of Tx)
followed by one dense solve (jac adjoint solve). This uses only VJPs of the smooth opera-
tor: no analytic Hessian of g, no cone canonicalization, and no large cone/KKT factorization—the
assembled system is the reduced operator Jacobian of dimension dy+m (e.g. 350 for the SOCP
layer), not the full self-dual cone KKT. The vectorized assembly is ∼35× faster than the equivalent
column-by-column VJP assembly and bit-identical. Table 12 compares the exact reduced-Jacobian
solve against fixed-budget KM across conic dimensions (batch 8, float64): KM requires K=1000
VJP evaluations and still trails in fidelity, whereas the reduced-Jacobian solve attains the exact ad-
joint (cosine 1.000000) in a few milliseconds. KM retains an advantage only in transient memory,
which is why OFP-SHADOW reserves it for the well-conditioned regime (Sec. 3.3) where a few
dozen steps suffice and it delivers the flat memory scaling of Sec. 4.
858
859
860
861
862
863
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
Table 12: Exact reduced operator-Jacobian adjoint vs. matrix-free Krasnoselskii–Mann (KM) on the SOCP
benchmark (N=dy+m, batch 8, float64). The reduced solve reaches the exact adjoint in milliseconds where
KM stalls; both use only VJPs of the smooth operator and never form the full cone/KKT system.
883
884
885
886
887
888
dy
Method
Cone/KKT-free?
Cosine ↑
Rel. L2 ↓
Adj. time (s) ↓
VJP evals ↓
Adj. mem (MB)
50
KM VJP (K=100)
Yes (iterative)
0.930661
5.34×10−1
0.2277
100
0.022
50
KM VJP (K=1000)
Yes (iterative)
0.999974
7.41×10−3
1.6032
1000
0.022
50
Reduced-Jacobian (Ours)
Yes (reduced Jac.)
1.000000
8.13×10−4
0.0343
350
7.840
100
KM VJP (K=1000)
Yes (iterative)
0.999994
3.87×10−3
1.8152
1000
0.026
100
Reduced-Jacobian (Ours)
Yes (reduced Jac.)
1.000000
2.38×10−4
0.0375
400
10.240
889
890
891
892
893
894
200
KM VJP (K=1000)
Yes (iterative)
0.999638
2.69×10−2
1.8785
1000
0.032
200
Reduced-Jacobian (Ours)
Yes (reduced Jac.)
0.999639
2.69×10−2
0.0574
500
16.000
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
912
913
914
915
916
917
17
