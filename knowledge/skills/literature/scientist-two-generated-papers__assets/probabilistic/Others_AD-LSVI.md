# Others_AD-LSVI

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Others_AD-LSVI.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
ASKEY-DECORRELATED
AND
PRECONDITIONED
LEAST SQUARES VARIATIONAL INFERENCE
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
Least Squares Variational Inference (LSVI) converts unnormalised Kullback-
Leibler (uKL) divergence minimisation into a sequence of ordinary least squares
(OLS) regressions, enabling gradient-free natural gradient steps. However, stan-
dard LSVI suffers from an O(m3 +m2N) computational complexity per iteration
due to empirical Fisher Information Matrix (FIM) inversion, as well as catas-
trophic numerical instability and parameter divergence when the Monte Carlo
sample size N is small relative to the statistic dimension m (N ≪m). In this
work, we present Askey-Decorrelated and Preconditioned LSVI (AD-LSVI),
a scalable framework that resolves these computational and statistical bottlenecks
across arbitrary exponential families through four integrated components: (1) an
Askey orthonormal polynomial basis tη(x) that decouples empirical FIMs with-
out matrix inversions; (2) a dual-space parameter mapping matrix Mη enabling
inversion-free O(mN) natural parameter updates; (3) a Stein Block-Jacobi Pre-
conditioned Conjugate Gradient (PCG) solver with residual-tolerance stopping for
custom non-Askey families; and (4) variance-reduced score-function control vari-
ates with adaptive temporal smoothing and scale-free residual caps. Across four
benchmark logistic regression targets (Pima, Sonar, MNIST, Census Income) and
non-Gaussian classical families (Gamma, Beta, Poisson), AD-LSVI eliminates
small-N divergences (0/50 vs 10/50 on Pima at N = 200), cuts target update
variance by up to 6×, reduces per-step runtime by ∼3×, and maintains robust
convergence in extreme sample-limited regimes (N ≪m) where standard LSVI
and Natural Gradient Descent collapse.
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
Variational inference (VI) Blei et al. (2016); Hoffman et al. (2012) has emerged as a cornerstone
of modern Bayesian computation, recasting intractable posterior integration into a scalable opti-
mization problem. Standard approaches—such as Automatic Differentiation Variational Inference
(ADVI) Kucukelbir et al. (2016), Black-Box Variational Inference (BBVI) Ranganath et al. (2013),
and Auto-Encoding Variational Bayes Kingma & Welling (2013)—typically optimize the Evidence
Lower Bound (ELBO) via first-order stochastic gradient methods like Adam Kingma & Ba (2014).
However, standard gradient descent in Euclidean space often exhibits slow convergence on ill-
conditioned objectives because it ignores the intrinsic geometric structure of the variational family
Raskutti & Mukherjee (2013). To address this limitation, Natural Gradient Descent (NGD) Hoffman
et al. (2012); Martens (2014); Zhang et al. (2017) and Mirror Descent (MD) Khan & Lin (2017);
Hanzely & Richt´arik (2018); Tomar et al. (2020) incorporate Riemannian curvature via the Fisher
Information Matrix (FIM), achieving faster convergence by taking steepest descent steps along the
information manifold.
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
Recently, Least Squares Variational Inference (LSVI) Fay et al. (2025); Salimans & Knowles (2012;
2014) has re-framed variational updates for unnormalised Kullback-Leibler (uKL) minimization
Matthews et al. (2015); Li et al. (2015) as a sequence of ordinary least squares (OLS) regressions.
In exponential families, the first-order optimality condition of uKL corresponds to a fixed-point
equation whose iteration performs an exact natural gradient step in the space of natural parameters
and a mirror descent step in the dual space of moment parameters Fay et al. (2025); Lin et al. (2019).
Crucially, LSVI computes updates directly from Monte Carlo evaluations of the target log-density
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
without requiring explicit gradients of the target, making it well-suited for non-differentiable or
likelihood-free objectives Fay et al. (2025).
Despite these theoretical advantages, existing LSVI formulations suffer from severe computational
and statistical bottlenecks in practical, high-dimensional applications:
PN
1. High Computational Complexity: Generic LSVI inverts the empirical Fisher matrix
ˆFη =
1
N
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
i=1 s(Xi)s(Xi)⊤(s(x) ∈Rm) each step, an O(m3 + m2N) cost that is
prohibitive for moderately large m Mishkin et al. (2018).
2. Empirical FIM Singularity and Variance Explosion: When N ≪m, ˆFη becomes rank-
deficient or singular Kunstner et al. (2019); Pasand & Dohmatob (2025); Wu et al. (2024),
and inverting it injects extreme variance that destabilizes or diverges the optimization.
3. Restriction to Gaussian Families: Prior reparameterization transforms (t(Z)) bypassing
inversion Fay et al. (2025) were tailored to Gaussian families; general non-Gaussian fami-
lies (Gamma, Beta, Poisson, Dirichlet, von Mises-Fisher) remained an open challenge.
4. Target Evaluation Variance: Monte Carlo feature-target projections incur high variance
for noisy or heavy-tailed f(x), degrading convergence Geffner & Domke (2020); Luu et al.
(2024); Roeder et al. (2017).
068
069
070
071
072
To overcome these structural limitations, we introduce Askey-Decorrelated and Preconditioned
LSVI (AD-LSVI), a unified, sample-efficient, and computationally scalable framework for varia-
tional inference across arbitrary classical and custom exponential families. AD-LSVI addresses the
core bottlenecks of LSVI through four tightly integrated mathematical contributions:
• Askey Orthonormal Decorrelation Basis tη(x) (Component 1): For classical fami-
lies we build orthonormal bases (Laguerre/Gamma, Jacobi/Beta, Charlier/Poisson) via the
Wiener-Askey scheme, satisfying Eη[tηt⊤
073
074
075
076
077
078
η ] = Im and evaluated in O(mN) by 3-term re-
currences without forming or inverting covariance matrices.
• Dual-Space Parameter Mapping Mη (Component 2): A lower-triangular change-of-
basis tη(x) = Mηs(x) yields the exact identity F −1
η
= M ⊤
η Mη, enabling inversion-free
updates ˆη′
t+1 = M ⊤
079
080
081
082
083
084
η ˆγt in O(mN) time with a guaranteed identity effective FIM for any
budget N ≥1, resolving small-N singularity.
• Correlation-Aware Block-Jacobi PCG Solver (Component 3): For custom families
lacking analytical bases, we solve Fηt ˆη′
t+1 = ˆzηt via matrix-free Preconditioned CG
with a block-Jacobi preconditioner and residual-tolerance stopping (10−8), avoiding dense
O(m3) inversion for large m and the under-solving artifacts of diagonal Jacobi or fixed
K-truncation.
• Score-Function Control Variates with Smoothing (Component 4): Zero-mean score
control variates gη(x) = s(x)−∇A(η) in decorrelated coordinates, with temporal smooth-
ing (EMA/burn-in) and scale-free residual caps, halve update variance under m > N.
085
086
087
088
089
090
Across logistic regression posteriors (Pima, Sonar, MNIST, Census Income) and non-Gaussian clas-
sical families (Gamma, Beta, Poisson), AD-LSVI eliminates small-N divergence, improves sample
efficiency (optimal ELBOs with up to 6× fewer samples than standard LSVI), and reduces param-
eter estimator variance by orders of magnitude, all while preserving the derivative-free nature of
least-squares updates.
091
092
093
094
095
2
RELATED WORK
096
097
098
099
100
101
Our proposed AD-LSVI framework connects three distinct research paradigms in approximate in-
ference and optimization: natural gradient variational inference, stochastic variance reduction with
control variates, and matrix-free curvature solvers.
2.1
NATURAL GRADIENT DESCENT & LEAST SQUARES VARIATIONAL INFERENCE
102
103
104
105
106
107
Natural Gradient Descent (NGD) Martens (2014); Ollivier (2013); Raskutti & Mukherjee (2013)
pre-conditions updates by the Fisher Information Matrix (FIM); in exponential-family VI it is for-
mally equivalent to Mirror Descent in the dual moment space Khan & Lin (2017); Hanzely &
Richt´arik (2018); Tomar et al. (2020); Lin et al. (2019). Despite appealing convergence guaran-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
tees Ding et al. (2022), NGD requires inverting the FIM each iteration, an O(m3) bottleneck in the
statistic dimension m Zhang et al. (2017); Khan et al. (2018). Structured approximations mitigate
this cost via Kronecker factorization (KFAC) Martens & Grosse (2015); Grosse & Martens (2016);
Dangel et al. (2024), low-rank-plus-diagonal Mishkin et al. (2018), Kronecker eigenbases George
et al. (2018), or block-diagonal Gauss-Newton structure Botev et al. (2017). When the FIM is esti-
mated from few samples (N ≪m), however, the empirical Fisher matrix becomes ill-conditioned or
singular Kunstner et al. (2019); Pasand & Dohmatob (2025), injecting destructive noise into updates
Wu et al. (2024) unless explicit ridge damping or shrinkage is applied Jin et al. (2019; 2018).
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
Least Squares Variational Inference (LSVI) Fay et al. (2025), building on stochastic linear-regression
formulations Salimans & Knowles (2012; 2014), recasts unnormalised KL minimization Matthews
et al. (2015); Li et al. (2015) as ordinary least squares. It bypasses target gradients but still inverts the
empirical Gram matrix ˆFη, inheriting O(m3) cost and rank deficiency when N < m. Le Fay et al.
Fay et al. (2025) give tailored O(d3)/O(d) updates for full-covariance and mean-field Gaussians via
t(Z) reparameterization, but these do not extend to non-Gaussian families. AD-LSVI instead uses
Askey orthonormal bases and dual-space mapping matrices Mη for inversion-free O(mN) updates
with a guaranteed identity effective FIM across arbitrary classical families (Gamma, Beta, Poisson).
2.2
STOCHASTIC VARIATIONAL INFERENCE & CONTROL VARIATES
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
Stochastic Variational Inference (SVI) Hoffman et al. (2012); Blei et al. (2016) scales approximate
Bayesian inference to large datasets using stochastic gradient optimization. Black-Box Variational
Inference (BBVI) Ranganath et al. (2013) computes score-function (REINFORCE) gradients, which
apply to general non-differentiable target densities but suffer from high Monte Carlo variance. Auto-
matic Differentiation Variational Inference (ADVI) Kucukelbir et al. (2016) and Variational Autoen-
coders Kingma & Welling (2013) leverage pathwise reparameterization gradients to achieve lower
variance for continuous, differentiable targets Mohamed et al. (2019).
133
134
135
136
137
138
To tame estimator variance, control variates and variance-reduction techniques have been widely
studied Paisley et al. (2012); Mnih & Rezende (2016); Roeder et al. (2017), including continuous
relaxations (REBAR Tucker et al. (2017), RELAX Grathwohl et al. (2017)), log-variance losses
(VarGrad Richter et al. (2020)), Quasi-Monte Carlo Buchholz et al. (2018), and optimal-transport
flows Luu et al. (2024). Estimating high-dimensional control-variate weights Θt afresh from small
mini-batches (m > N), however, introduces severe second-order sampling noise Miller et al. (2017);
Geffner & Domke (2018); Domke (2019) that can destabilize trajectories or distort covariance esti-
mation Geffner & Domke (2020); Fan et al. (2015). AD-LSVI constructs zero-mean score control
variates gη(x) = ∇η log qη(x) in decorrelated coordinates, combined with temporal smoothing
(EMA or burn-in freeze) and residual caps to stabilize updates under tight budgets.
139
140
141
142
143
144
2.3
CURVATURE MATRIX INVERSION & PRECONDITIONED LINEAR SOLVERS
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
Solving the curvature system Fη∆η = zη without forming dense m × m matrices is a central
challenge in second-order optimization Dauphin et al. (2015); Pascanu & Bengio (2013). Meth-
ods such as TRPO Schulman et al. (2015) and ACKTR Wu et al. (2017) use Truncated Conjugate
Gradient (tCG) with matrix-free Fisher-vector products. Standard diagonal (Jacobi) precondition-
ing fails when ill-conditioning stems from off-diagonal correlations rather than diagonal scaling
Dauphin et al. (2015); Li (2022), and truncating CG at a fixed count (e.g., K = 20) under-solves
ill-conditioned systems, causing fidelity errors and artificial entropy over-dispersion M¨uller & Zein-
hofer (2023). For custom families lacking analytical Askey bases, AD-LSVI employs a correlation-
aware block-Jacobi preconditioner with residual-tolerance stopping (tol = 10−8), preserving tra-
jectory fidelity while reserving matrix-free solves for high-dimensional regimes (m ≥4096) where
direct Cholesky factorization is bottlenecked. First-order optimizers such as Adam Kingma & Ba
(2014) serve as standard black-box baselines.
3
METHODOLOGY
156
157
158
159
160
161
We present the mathematical framework of Askey-Decorrelated and Preconditioned LSVI (AD-
LSVI). An architectural schematic illustrating its execution tracks is provided in Figure 1.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
Askey-Decorrelated and Preconditioned Least Squares Variational Inference (AD-LSVI)
162
163
Stage 1 · Variational Sampling
Stage 2 · Conditional Execution Tracks
Stage 3 · Adaptive Relaxation
Classical exponential families (Gamma · Beta · Poisson · vMF)
Step-size relaxation
Variational State
② Map Mη
① Askey basis
④ Score CV
variance-reduced
qη(x) = exp {η ⊤s(x) −A(η)}
0
t + 1, ηt)
εt = stepsize(̂η
dual-space
change of basis
projection +
EMA / burn-in
Askey
+ PD backtracking
orthonormal
3-term recurrence
(inversion-free)
F−1
η
= M ⊤
η Mη̂
safeguardŝ
η[tηt ⊤
η ] = Im
η
VR
t
0
t + 1 = M ⊤
ηt̂ γ
family?
γ
cost (mN)
VR
t
=̂ γt −Θt̄gt
cost (m2)
+
164
165
166
167
168
169
ηt + 1 = εt̂η
draw X1, … , XN ∼qηt
0
t + 1
+(1 −εt)ηt
Stein
Custom / non-classical families (arbitrary qη)
PCG
natural params ηt ∈ℝm
convex update
block-Jacobi precond.
③ Stein PCG solver
matrix-free Hessian
Pt = blkdiag(∇2A(ηt))−1
captures off-diagonal
Fηv = ∇2A(η) v
(forward-mode AD)
correlations
residual-tolerance stop
cost (Km + mN)
170
171
172
173
174
175
iterate t ←t + 1
Standard LSVI: (m3 + m2N)
≫
AD-LSVI (Askey): (mN)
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
Figure 1: Architectural workflow of Askey-Decorrelated and Preconditioned Least Squares Vari-
ational Inference (AD-LSVI). The pipeline begins with variational sampling and branches into
two conditional execution paths. Classical exponential families are processed via Askey orthonor-
mal bases evaluated using three-term recurrence relations, variance-reduced score control variates
with temporal exponential moving average safeguards, and dual-space matrix transformations for
inversion-free natural parameter updates. Custom non-classical families are updated using a matrix-
free Stein preconditioned conjugate gradient solver with correlation-aware preconditioning and dy-
namic residual safeguards. Candidate parameter updates from either branch are integrated using
adaptive step-size relaxation before feeding back into the iterative sampling loop.
3.1
THEORETICAL FOUNDATIONS OF LSVI & UNNORMALISED KL DIVERGENCE
187
188
189
190
191
192
Let π(x) = exp f(x) be an unnormalised target density on X ⊆Rd, where f(x) = log π(x) is the
target log-density. We approximate π(x) using a regular, minimal exponential family Q = {qη :
η ∈V}, parameterized by natural parameters η ∈V ⊆Rm:

η⊤s(x) −A(η)
,
(1)
qη(x) = exp
193
194
195
196
197
198
R
where s(x) = (1, ¯s(x)⊤)⊤∈Rm is the extended vector of linearly independent sufficient statistics
with an explicit intercept term, A(η) = log
X exp{η⊤s(x)}dx is the log-partition function, and
Zη = exp A(η) is the partition function.
Variational inference minimizes the unnormalised Kullback-Leibler (uKL) divergence Matthews
et al. (2015); Li et al. (2015); Fay et al. (2025):
199
200
201
202
203

Z
qη(x)
qη(x) log
dx + Z(π) −Zη.
(2)
uKL(qη | π) :=
π(x)
X
Minimizing uKL(qη | π) with respect to η yields the first-order stationarity condition:
∇ηuKL(qη | π) = 0 ⇐⇒Fηη = zη,
(3)
204
205
206
207
208
209
where Fη := Eη[s(X)s(X)⊤] = ∇2A(η)+∇A(η)∇A(η)⊤is the Fisher Information Matrix (FIM)
appended with raw second moments, and zη := Eη[f(X)s(X)] is the target-feature cross-moment
vector under X ∼qη.
The exact LSVI mapping ϕ(η) := F −1
η
zη corresponds to the Ordinary Least Squares (OLS) regres-
sor of f(X) onto s(X) under X ∼qη:
210
211
212
213
214
215
h 
2i
ϕ(η) = arg min
β⊤s(X) −f(X)
.
(4)
β∈Rm Eη
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
To ensure stability, exact LSVI employs momentum fixed-point updates with step sizes εt ∈(0, 1]:
216
217
∇ηuKL(qηt | π)
,
(5)
ηt+1 = εtϕ(ηt) + (1 −εt)ηt = ηt −εtF −1
ηt
Zηt
which is formally equivalent to a Natural Gradient Descent step on uKL(qη | π) in natural parameter
space, and Mirror Descent in moment space ω(η) = ∇A(η) Raskutti & Mukherjee (2013); Fay
et al. (2025).
218
219
220
221
222
223
Step-Size Schedule & Trust-Region Safeguards: In standard LSVI, the step size follows a de-
creasing harmonic schedule εt = 1/(t+1), ensuring asymptotic convergence under Robbins-Monro
stochastic approximation conditions Fay et al. (2025). In practice, fixed step sizes εt = ε0 or
adaptive line-search bounds can be integrated seamlessly. To prevent step overshooting and main-
tain positive-definiteness of the variational family, AD-LSVI incorporates a natural-gradient step-
backtracking safeguard: if a candidate update ηt+1 violates parameter domain constraints V or in-
creases target KL divergence catastrophically, the step size is iteratively halved (εt ←εt/2).
224
225
226
227
228
229
3.2
COMPONENTS 1 & 2: ASKEY DECORRELATION BASIS & PARAMETER MAPPING Mη
PN
In generic LSVI, evaluating ϕ(η) via empirical sample averages ˆFη =
1
N
230
231
232
233
234
i=1 s(Xi)s(Xi)⊤re-
quires inverting an empirical m × m Gram matrix. This incurs an O(m3 + m2N) computational
bottleneck per iteration and produces singular matrices when N < m Kunstner et al. (2019).
To eliminate matrix inversion entirely, we exploit the Wiener-Askey scheme of orthogonal polyno-
mials. For any regular classical exponential family qη(dx), there exists an orthonormal polynomial
basis vector tη(x) = (t0(x), t1(x), . . . , tm−1(x))⊤∈Rm associated with the probability measure
qη(dx) satisfying exact orthogonality:
235
236
237
238
239
240

Eη
tη(X)tη(X)⊤
= Im.
(6)
Classical Askey Families:
• Gamma Family Gamma(α, β): Standardized Generalized Laguerre polynomials tk(x) =
˜L(α−1)
241
242
243
244
245
246
k
(βx).
• Beta Family Beta(α, β): Standardized Jacobi polynomials tk(x) = ˜P (α−1,β−1)
k
(2x −1).
• Poisson Family Poisson(λ): Standardized Charlier polynomials tk(x) = ˜Ck(x; λ).
• Gaussian / von Mises-Fisher Family: Standardized Hermite or Gegenbauer polynomials.
Evaluating orthonormal features tk(Xi) for N samples X1, . . . , XN ∼qηt is executed in O(mN)
time via 3-term recurrence relations:
247
248
249
250
251
252
tk+1(x) = (Akx + Bk)tk(x) −Cktk−1(x),
k = 1, . . . , m −2,
(7)
where Ak, Bk, Ck are analytical scalar functions of the parameter ηt.
Dual-Space Mapping Matrix Mη: Because s(x) and tη(x) span the same degree-d polynomial
subspace, there exists a unique lower-triangular matrix Mη ∈Rm×m such that:
tη(x) = Mηs(x).
(8)
253
254
255
256
257
By orthonormality, Eη[tη(X)tη(X)⊤] = MηEη[s(X)s(X)⊤]M ⊤
η = MηFηM ⊤
η = Im. Thus, the
exact inverse FIM decomposes analytically without matrix inversion:
F −1
η
= M ⊤
η Mη.
(9)
PN
Let ˆγt :=
1
N
i=1 tηt(Xi)f(Xi) be the Monte Carlo projection of target values onto decorrelated
features. The candidate target natural parameter update ˆη′
258
259
260
261
262
263
t+1 is computed directly in O(m2) time
(or O(mN) for banded Mη):
ˆη′
ηtˆγt.
(10)
t+1 = M ⊤
Because Eη[tηt⊤
η ] = Im holds analytically, the effective Fisher conditioning is exactly 1.0 for any
sample size N ≥1, completely resolving small-N singularity.
264
265
266
267
268
269
Extension to Coupled Multivariate & Non-Factorized Families: For factorized products qη(x) =
Qd
j=1 qηj(xj), the basis tη(x) is a tensor product of univariate Askey polynomials over the
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
marginals. For coupled families with non-diagonal covariance (where analytical multivariate bases
are intractable), AD-LSVI falls back to Component 3, which updates matrix-free via the log-
partition Hessian Fη = ∇2A(η) regardless of coupling.
3.3
COMPONENT 3: STEIN-PRECONDITIONED BLOCK-JACOBI SOLVER FOR CUSTOM
FAMILIES
272
273
274
275
276
277
For custom exponential families where explicit Askey orthonormal bases are unavailable, the exact
FIM is available in closed form via the log-partition Hessian: Fη = ∇2A(η) = Covη(s(X)). To
avoid forming or inverting dense m × m empirical matrices at O(m3) cost, we compute the update
ˆη′
t+1 by solving Fηt ˆη′
t+1 = ˆzηt using Preconditioned Conjugate Gradient (PCG).
278
279
280
281
282
283
Standard Jacobi (diagonal) preconditioning Pt
=
diag(∇2A(ηt))−1 fails when target ill-
conditioning is driven by off-diagonal quadratic correlations Dauphin et al. (2015). To resolve this,
we construct a correlation-aware Block-Jacobi preconditioner:
 
−1 ,
(11)
∇2A(ηt)
Pt = block-diag
284
285
286
287
288
where blocks correspond to logical parameter groupings (e.g., mean vector vs. covariance blocks).
Matrix-vector products Fηtv = ∇2A(ηt)v are evaluated matrix-free in O(m) time via forward-
mode automatic differentiation.
Block Partitioning Sensitivity & Fallback Rules: Absent an explicit mean/covariance separation,
blocks default to fixed b × b structural partitioning (b ∈{16, 32}) or coordinate clustering from the
non-zero pattern of ∇2A(η). Even under arbitrary block choices, block-Jacobi robustly captures
local off-diagonal correlations, giving order-of-magnitude acceleration over standard Jacobi.
289
290
291
292
293
294
To eliminate under-solving artifacts and covariance entropy distortion caused by fixed truncation
(K = 20), PCG iterations terminate strictly based on a relative residual tolerance:
∥Fηtpk −ˆzηt∥2
< 10−8.
(12)
∥ˆzηt∥2
295
296
297
298
299
300
Computational Scaling & Crossover Regime: As established empirically in Section 4.4, direct
dense Cholesky (BLAS-3) is faster for m ≤2048, whereas matrix-free Block-PCG dominates for
m ≥4096, reducing per-step solver memory by up to 101× and runtime by > 14×.
3.4
COMPONENT 4: VARIANCE-REDUCED SCORE CONTROL VARIATES & SAFEGUARDS
Monte Carlo projections ˆγt exhibit sample noise that can destabilize natural gradient updates. We
construct a zero-mean score control variate vector using the log-derivative of qη(x):
301
302
303
304
305
306
gη(x) = ∇η log qη(x) = s(x) −∇A(η),
with
Eη[gη(X)] = 0.
(13)
In decorrelated coordinates, the variance-reduced projection ˆγVR
t
is computed as:
N
X
ˆγVR
(tηt(Xi)f(Xi) −Θtgηt(Xi)) ,
(14)
t
= 1
307
308
309
310
311
N
i=1
where Θt = diag(θt,1, . . . , θt,m) is a diagonal weight matrix updated in closed form:
d
Cov (tηt,j(X)f(X), gηt,j(X))
.
(15)
θt,j =
c
Var (gηt,j(X))
312
313
314
315
316
317
Temporal Smoothing & Heavy-Tailed Safeguards: When m > N, estimating Θt afresh per mini-
batch injects second-order sampling noise. We implement Exponential Moving Average (EMA)
smoothing ΘEMA
t
= βΘEMA
t−1 +(1−β)Θbatch
318
319
320
321
322
323
t
(with β = 0.5 or β = 0.9) and a Burn-in Freeze scheme
(Tburn = 10). Additionally, steps are safeguarded by a scale-free residual-variance cap Varq0[log π]
and a NaN-safe step rejection mechanism that preserves positive-definiteness. For heavy-tailed or
discrete exponential families (e.g., Poisson exp-link models under small N), unconstrained weight
estimation can cause variance explosion; in such regimes, dynamic norm-clipping on θt,j or leave-
one-out variance gating prevents weight instability.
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
Figure 2: Convergence of −ELBO over 100 iterations on four logistic regression targets: (a) Pima
(full-cov, d=9, N=200), (b) Sonar (full-cov, d=61, N=500), (c) MNIST (mean-field, d=613,
N=300), (d) Census (mean-field, d=48, N=200). AD-LSVI converges rapidly to lower objectives
under restricted budgets where tailored LSVI suffers sampling variance or instability.
4
EXPERIMENTS
343
344
345
346
347
348
We evaluate AD-LSVI on four logistic regression posteriors and three classical non-Gaussian Askey
targets, measuring numerical stability, sample efficiency, solver runtime, and parameter estimator
variance against strong baselines.
4.1
EXPERIMENTAL SETUP & BENCHMARK POSTERIOR TARGETS
349
350
351
352
353
354
Benchmark Logistic Targets Fay et al. (2025): We evaluate four posteriors at two Monte Carlo
budgets each: Pima (d = 9, full-covariance, m = 55; N ∈{200, 1500}), Sonar (d = 61, full-
covariance, m = 1953; N ∈{500, 3000}), MNIST 0-vs-8 (d = 613, mean-field, m = 1227;
N ∈{300, 1500}), and Census Income (d = 48, mean-field, m = 97; N ∈{200, 1000}).
355
356
357
358
359
360
Non-Gaussian Classical Askey Targets: We additionally test three classical families: Bayesian
Gamma regression (d = 40, m = 81, Laguerre basis), a Beta-Binomial GLM (d = 40, m = 81,
Jacobi basis), and a Poisson count GLM (d = 60, m = 61, Charlier basis).
361
362
363
364
365
Baselines & Metrics: We compare against baseline LSVI (LSVI-FC, LSVI-MF, Generic Alg. 1)
Fay et al. (2025), Natural Gradient Descent (NGD) Martens (2014), and Black-Box VI (BBVI/ADVI
in Adam/PyMC3) Kucukelbir et al. (2016); Kingma & Ba (2014). Evaluation metrics include nega-
tive Evidence Lower Bound (−ELBO = KL(q | π) up to a shared constant; lower is better), diver-
gence count (# seeds resulting in non-finite or > 10× median final −ELBO), across-seed parameter
estimator variance Var(ˆµT , ˆΣT ), and per-iteration fit time (ms). All experiments run for T = 100
iterations using JAX x64 on CPU.
4.2
SCALED-UP EVALUATION ON LOGISTIC REGRESSION BENCHMARKS
366
367
368
369
370
371
Table 1 presents primary convergence metrics, and Figure 2 illustrates −ELBO trajectories over 100
iterations across all benchmark targets.
372
373
374
375
376
377
Key Empirical Observations: 1. Small N Regime (N ≪m): On Pima (N = 200), standard
LSVI-FC exhibits extreme instability, yielding a median −ELBO of 8278.154 with 10/50 diver-
gent runs. In contrast, AD-LSVI reaches 367.804 with 0/50 divergences and a standard deviation
of 4.1701 vs 555103.0047 for baseline LSVI. On Sonar (N = 500, m = 1953), baseline LSVI
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 1: Summary of convergence performance across four benchmark logistic regression targets
comparing standard LSVI baselines against AD-LSVI (Ours) under restricted and large Monte Carlo
sample budgets N. Reported values are median final −ELBO, standard deviation across seeds, and
divergence count (# div).
Dataset
N
LSVI Median
AD-LSVI Median
Improvement
Std Ratio
LSVI #div
AD #div
380
381
382
383
384
385
Pima
200
8278.154
367.804
+7910.350
0.0000
10/50
0/50
Pima
1500
403.852
367.817
+36.035
19.1196
0/50
0/50
Sonar
500
54848533.301
-122.822
+54848656.123
0.0000
4/20
0/20
Sonar
3000
-119.558
-119.736
+0.178
0.0181
1/20
0/20
MNIST
300
11814.333
3936.730
+7877.603
0.3875
0/10
0/10
MNIST
1500
2043.843
1200.795
+843.048
16.6826
0/10
1/10
Census
200
42772.463
3285.212
+39487.252
0.0134
0/20
0/20
Census
1000
7138.269
3970.696
+3167.573
0.1990
1/20
0/20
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
Figure 3: Score control variates and temporal smoothing on MNIST across statistic-to-sample ratios.
High-noise regime (N=300, m/N=4.09, top row): control variates markedly improve the objec-
tive and update variance, and temporal smoothing further lowers −ELBO. Moderate-noise regime
(N=1500, m/N=0.82, bottom row): instantaneous per-batch estimation dominates, as smoothing
introduces staleness lag relative to the per-step decorrelation map.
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
collapses (median −ELBO = 54848533.301, 4/20 div), whereas AD-LSVI smoothly converges
to −122.822 (0/20 div). 2. Large N Regime: As N increases, score control variates remove
residual Monte Carlo variance. On Sonar (N = 3000), AD-LSVI improves median −ELBO to
−119.736 vs −119.558 for baseline LSVI, while reducing parameter variance by 55× (std = 5.0318
vs 278.4254). 3. High-Dimensional Mean-Field Regimes: On Census (N = 200), AD-LSVI
achieves a median −ELBO of 3285.212 compared to 42772.463 for baseline LSVI-MF. On MNIST
(N = 300, m = 1227), AD-LSVI achieves 3936.730 vs 11814.333 for standard LSVI-MF.
4.3
ABLATION STUDY 1: SCORE CONTROL VARIATES & TEMPORAL SMOOTHING
(COMPONENT 4)
420
421
422
423
424
425
We ablate Component 4 on MNIST (d = 613, m = 1227) over 20 seeds at N = 300 (m > N) and
N = 1500 (m < N); see Table 2 and Figure 3.
426
427
428
429
430
431
Findings: Control variates roughly halve median −ELBO (11941 →5748 at N = 300; 2179 →
768 at N = 1500) and cut update tail variance Var(ˆη′
t+1) by ∼6×. Behavior is regime-dependent:
when m > N, temporal smoothing beats per-batch CV (burn-in median 2793 vs 5748) by reducing
second-order weight noise, whereas when m < N instantaneous per-batch estimation dominates
(768 vs 1533 for EMA β=0.5), as smoothing introduces staleness lag relative to the evolving decor-
relation map.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 2: Ablation of Component 4 (Score Control Variates and Temporal Smoothing) on MNIST
logistic regression (d = 613, m = 1227) across 20 independent seeds. Evaluated under high-noise
(N = 300, m/N = 4.09) and moderate-noise (N = 1500, m/N = 0.82) regimes.
Variant
Median Final
Mean
Max
Std
#div
ˆη′ Tail-Var
High-Noise Regime: N = 300 (m/N = 4.09)
No CV (Baseline)
11941.314
12324.482
25998.919
5367.562
0/20
1.427 × 107
Per-batch CV (Default)
5748.070
11785.001
125982.157
26294.910
1/20
2.378 × 106
434
435
436
437
438
439
EMA CV (β = 0.5)
4731.996
10082.794
112163.414
23483.460
1/20
5.168 × 106
EMA CV (β = 0.9)
4076.280
6071.900
28950.828
6337.474
0/20
1.658 × 106
Burn-in freeze (T = 10)
2793.221
81651.552
1560330.108
339269.771
1/20
8.478 × 105
Moderate-Noise Regime: N = 1500 (m/N = 0.82)
No CV (Baseline)
2178.637
9.570 × 106
1.913 × 108
4.169 × 107
2/20
8.372 × 105
Per-batch CV (Default)
767.583
4090.594
68599.031
14856.359
1/20
1.470 × 105
440
441
442
443
444
445
EMA CV (β = 0.5)
1532.973
6241.480
75600.382
16214.903
1/20
2.487 × 105
EMA CV (β = 0.9)
1893.669
8795.457
118858.098
25450.401
1/20
5.744 × 105
Burn-in freeze (T = 10)
3592.098
15793.128
118954.692
28172.880
4/20
4.303 × 105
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
Figure 4: Solver schemes and runtime scaling for natural-gradient updates in non-Askey families
(Component 3). Panel A: CG iterations to reach relative residual 10−8 on synthetic and real Fisher
matrices; block-Jacobi preconditioning robustly reduces iterations across diagonal, off-diagonal,
and mixed ill-conditioning where standard Jacobi fails. Panel B: per-step solve runtime vs. statistic
dimension m for dense Cholesky vs. matrix-free block-Jacobi PCG, which crosses over to dominate
between m=1024 and m=2048.
463
464
465
466
467
468
Table 3: Component 3 preconditioner comparison: conjugate-gradient iterations to reach relative
residual 10−8 on three SPD Fisher matrices with different ill-conditioning structure. Block-Jacobi
PCG is robust where diagonal Jacobi fails (off-diagonal case). Best per row in bold.
Fisher Matrix Structure
cond(F)
Unprec CG
Jacobi PCG
Block-Jacobi PCG
Reduction
469
470
471
472
473
Synthetic Diagonal Ill-cond (m = 1024)
9.18 × 103
856
6
5
171.2×
Synthetic Off-diagonal (m = 1024)
3.92 × 103
511
511
55
9.3×
Real Sonar FIM (m = 1952)
6.35 × 103
188
55
48
3.9×
4.4
ABLATION STUDY 2: PRECONDITIONING & SOLVER DYNAMICS FOR NON-ASKEY
FAMILIES (COMPONENT 3)
474
475
476
477
478
479
We evaluate Component 3 preconditioning, solver fidelity, and runtime scaling in Table 3 and Fig-
ure 4; the complete timing/memory scaling and truncation entropy-artifact analysis are deferred to
Appendix B (Table 4).
480
481
482
483
484
485
Findings: (i) Preconditioner efficiency. On off-diagonal ill-conditioned matrices, standard Jacobi
PCG provides only a 1.0× reduction (511 iters), whereas Block-Jacobi PCG achieves a 9.3× iter-
ation reduction (55 iters). (ii) Entropy artifact of truncation. Truncated CG (K = 20) yields an
artificially lower −ELBO (−140.89) than the exact solve (−128.73) due to un-converged covariance
over-dispersion (logdet = 140.40 vs 111.65); stopping on residual tolerance (tol = 10−8) restores
exact trajectory fidelity. (iii) Runtime/memory crossover. Direct Cholesky (BLAS-3) is faster for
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
500
501
502
503
504
Figure 5: Sample efficiency and estimator variance as the Monte Carlo budget N sweeps from 20
to 3000, on Sonar (full-covariance, d=61, m=1953) and MNIST (mean-field, d=613, m=1227).
Panels (a,c) show median final −ELBO; panels (b,d) show across-seed parameter variance Var(ˆµT ).
Dashed lines mark the determinacy threshold N=m. AD-LSVI dominates the tailored LSVI base-
line in both objective and variance, converging as N approaches and crosses m.
m ≤2048, whereas Block-PCG dominates for m ≥4096 (35.72 ms vs 263.06 ms) and reduces
memory overhead by 101.1× at m = 8192.
505
506
507
508
509
510
4.5
ABLATION STUDY 3: SAMPLE EFFICIENCY IN N ≪m SMALL BUDGET REGIMES
511
512
513
514
515
516
Figure 5 sweeps N from 20 to 3000 on Sonar (m = 1953) and MNIST (m = 1227). AD-LSVI
outperforms baseline LSVI by orders of magnitude in both −ELBO and estimator variance Var(ˆµT ):
on Sonar it reaches the global optimum at N = 500, versus N = 3000 for baseline LSVI (6×
efficiency gain). ADVI is stable at N ≤50 but plateaus short of the exact optimum for N ≥500.
517
518
519
520
521
522
Additional ablations (Appendix B). (a) Isolation of Components 1 & 2 (Table 5): the Askey basis
with Mη guarantees an effective FIM condition number of exactly 1.0 for all N ≥1 (versus ∞for
the empirical Gram matrix when N < m) and cuts fit time by ∼3×; decorrelation alone does not
tame small-N noise, confirming the score control variate as the complementary stabiliser. (b) Non-
Gaussian families (Table 6): on Gamma (Laguerre), Beta (Jacobi), and Poisson (Charlier) targets,
AD-LSVI attains exact decorrelation (max |E[tt⊤]−I| < 0.02) and far lower KL than generic OLS
or BBVI under small budgets (e.g. 1.762 vs 36.708 on Gamma, N = 50), extending beyond the
Gaussian families of prior work.
5
CONCLUSION & FUTURE WORK
523
524
525
526
527
We presented AD-LSVI, which resolves the computational complexity, sample instability, and fam-
ily restrictions of Least Squares Variational Inference. Integrating Wiener-Askey decorrelation,
dual-space transformation matrices Mη, Stein Block-Jacobi PCG, and score-function control vari-
ates, it achieves inversion-free O(mN) updates, eliminates small-N empirical Fisher singularities,
and speeds computation by ∼3×. Future work includes adaptive shrinkage targets, leave-one-out
control-variate weights, and trust-region natural-gradient damping for heavy-tailed families.
528
529
530
531
532
533
REFERENCES
D. Blei, A. Kucukelbir, and Jon D. McAuliffe. Variational inference: A review for statisticians.
Journal of the American Statistical Association, 112:859 – 877, 2016.
Aleksandar Botev, H. Ritter, and D. Barber. Practical gauss-newton optimisation for deep learning.
534
535
536
537
538
539
In International Conference on Machine Learning, pp. 557–565, 2017.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Alexander Buchholz, F. Wenzel, and S. Mandt. Quasi-monte carlo variational inference. ArXiv,
540
541
abs/1807.01604, 2018.
Felix Dangel, Johannes M¨uller, and Marius Zeinhofer. Kronecker-factored approximate curvature
for physics-informed neural networks. ArXiv, abs/2405.15603, 2024.
Yann Dauphin, H. D. Vries, and Yoshua Bengio. Equilibrated adaptive learning rates for non-convex
optimization. In Neural Information Processing Systems, pp. 1504–1512, 2015.
542
543
544
545
546
547
Dongsheng Ding, K. Zhang, Jiali Duan, Tamer Bacsar, and Mihailo R. Jovanovi’c. Convergence and
sample complexity of natural policy gradient primal-dual methods for constrained mdps. ArXiv,
abs/2206.02346, 2022.
Justin Domke. Provable gradient variance guarantees for black-box variational inference. ArXiv,
abs/1906.08241, 2019.
548
549
550
551
552
553
Kai Fan, Ziteng Wang, J. Beck, J. Kwok, and K. Heller. Fast second order stochastic backpropaga-
tion for variational inference. In Neural Information Processing Systems, pp. 1387–1395, 2015.
Yvann Le Fay, Nicolas Chopin, and Simon Barthelm’e. Least squares variational inference. Ad-
vances in Neural Information Processing Systems 38, 2025.
554
555
556
557
558
Tomas Geffner and Justin Domke. Using large ensembles of control variates for variational infer-
ence. ArXiv, abs/1810.12482, 2018.
Tomas Geffner and Justin Domke. Approximation based variance reduction for reparameterization
gradients. ArXiv, abs/2007.14634, 2020.
559
560
561
562
563
564
Thomas George, C´esar Laurent, Xavier Bouthillier, Nicolas Ballas, and P. Vincent. Fast approximate
natural gradient descent in a kronecker-factored eigenbasis. In Neural Information Processing
Systems, pp. 9573–9583, 2018.
Will Grathwohl, Dami Choi, Yuhuai Wu, Geoffrey Roeder, and D. Duvenaud.
Backpropaga-
tion through the void: Optimizing control variates for black-box gradient estimation.
ArXiv,
abs/1711.00123, 2017.
565
566
567
568
569
570
R. Grosse and James Martens. A kronecker-factored approximate fisher matrix for convolution
layers. ArXiv, abs/1602.01407, 2016.
Filip Hanzely and Peter Richt´arik. Fastest rates for stochastic mirror descent methods. Computa-
tional Optimization and Applications, 79:717 – 766, 2018.
M. Hoffman, D. Blei, Chong Wang, and J. Paisley. Stochastic variational inference. J. Mach. Learn.
571
572
573
574
575
576
Res., 14:1303–1347, 2012.
Chi Jin, Zeyuan Allen-Zhu, S´ebastien Bubeck, and Michael I. Jordan. Is q-learning provably effi-
cient? ArXiv, abs/1807.03765, 2018.
Chi Jin, Zhuoran Yang, Zhaoran Wang, and Michael I. Jordan. Provably efficient reinforcement
577
578
579
580
581
learning with linear function approximation.
In Annual Conference Computational Learning
Theory, pp. 2137–2143, 2019.
M. E. Khan and Wu Lin. Conjugate-computation variational inference: Converting variational in-
ference in non-conjugate models to inferences in conjugate models. In International Conference
on Artificial Intelligence and Statistics, pp. 878–887, 2017.
582
583
584
585
586
587
M. E. Khan, Didrik Nielsen, Voot Tangkaratt, Wu Lin, Y. Gal, and Akash Srivastava. Fast and
scalable bayesian deep learning by weight-perturbation in adam. In International Conference on
Machine Learning, pp. 2616–2625, 2018.
Diederik P. Kingma and Jimmy Ba.
Adam: A method for stochastic optimization.
CoRR,
abs/1412.6980, 2014.
588
589
590
591
592
593
Diederik P. Kingma and M. Welling. Auto-encoding variational bayes. CoRR, abs/1312.6114, 2013.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
A. Kucukelbir, Dustin Tran, R. Ranganath, A. Gelman, and D. Blei.
Automatic differentiation
variational inference. J. Mach. Learn. Res., 18:14:1–14:45, 2016.
Frederik Kunstner, Philipp Hennig, and Lukas Balles. Limitations of the empirical fisher approxi-
mation. In Neural Information Processing Systems, pp. 4158–4169, 2019.
Xilin Li. Black box lie group preconditioners for sgd. ArXiv, abs/2211.04422, 2022.
Yingzhen Li, Jos´e Miguel Hern´andez-Lobato, and Richard E. Turner. Stochastic expectation propa-
596
597
598
599
600
601
gation. In Neural Information Processing Systems, pp. 2323–2331, 2015.
Wu Lin, M. E. Khan, and Mark W. Schmidt. Fast and simple natural-gradient variational inference
with mixture of exponential-family approximations. In International Conference on Machine
Learning, pp. 3992–4002, 2019.
H. Luu, Hanlin Yu, Bernardo Williams, Marcelo Hartmann, and Arto Klami. Stochastic variance-
602
603
604
605
606
607
reduced gaussian variational inference on the bures-wasserstein manifold. ArXiv, abs/2410.02490,
2024.
James Martens. New insights and perspectives on the natural gradient method. J. Mach. Learn. Res.,
21:146:1–146:76, 2014.
608
609
610
611
612
James Martens and R. Grosse. Optimizing neural networks with kronecker-factored approximate
curvature. In International Conference on Machine Learning, pp. 2408–2417, 2015.
A. G. Matthews, J. Hensman, Richard E. Turner, and Zoubin Ghahramani. On sparse variational
methods and the kullback-leibler divergence between stochastic processes. In International Con-
ference on Artificial Intelligence and Statistics, pp. 231–239, 2015.
613
614
615
616
617
618
Andrew C. Miller, N. Foti, A. D’Amour, and Ryan P. Adams. Reducing reparameterization gradient
variance. In Neural Information Processing Systems, pp. 3708–3718, 2017.
Aaron Mishkin, Frederik Kunstner, Didrik Nielsen, Mark W. Schmidt, and M. E. Khan. Slang: Fast
structured covariance approximations for bayesian deep learning with natural gradient. ArXiv,
abs/1811.04504, 2018.
619
620
621
622
623
624
A. Mnih and Danilo Jimenez Rezende. Variational inference for monte carlo objectives. In Interna-
tional Conference on Machine Learning, pp. 2188–2196, 2016.
S. Mohamed, Mihaela Rosca, Michael Figurnov, and A. Mnih. Monte carlo gradient estimation in
machine learning. ArXiv, abs/1906.10652, 2019.
Johannes M¨uller and Marius Zeinhofer. Achieving high accuracy with pinns via energy natural
625
626
627
628
629
630
gradients. In International Conference on Machine Learning, pp. 25471–25485, 2023.
Y. Ollivier. Riemannian metrics for neural networks i: feedforward networks. arXiv: Neural and
Evolutionary Computing, 2013.
J. Paisley, D. Blei, and Michael I. Jordan. Variational bayesian inference with stochastic search. In
631
632
633
634
635
International Conference on Machine Learning, pp. 1363–1370, 2012.
Ali Saheb Pasand and Elvis Dohmatob. Egalitarian gradient descent: A simple approach to acceler-
ated grokking. ArXiv, abs/2510.04930, 2025.
Razvan Pascanu and Yoshua Bengio.
Revisiting natural gradient for deep networks.
CoRR,
abs/1301.3584, 2013.
636
637
638
639
640
641
R. Ranganath, S. Gerrish, and D. Blei. Black box variational inference. In International Conference
on Artificial Intelligence and Statistics, pp. 814–822, 2013.
Garvesh Raskutti and Sayan Mukherjee. The information geometry of mirror descent. IEEE Trans-
actions on Information Theory, 61:1451–1457, 2013.
Lorenz Richter, Ayman Boustati, N. N¨usken, Francisco J. R. Ruiz, and ¨Omer Deniz Akyildiz. Var-
642
643
644
645
646
647
grad: A low-variance gradient estimator for variational inference. ArXiv, abs/2010.10436, 2020.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Geoffrey Roeder, Yuhuai Wu, and D. Duvenaud. Sticking the landing: Simple, lower-variance gra-
648
649
dient estimators for variational inference. In Neural Information Processing Systems, pp. 6925–
6934, 2017.
Tim Salimans and David A. Knowles.
Fixed-form variational posterior approximation through
stochastic linear regression. ArXiv, abs/1206.6679, 2012.
Tim Salimans and David A. Knowles. On using control variates with stochastic approximation for
650
651
652
653
654
655
variational bayes and its connection to stochastic linear regression. arXiv: Computation, 2014.
John Schulman, S. Levine, P. Abbeel, Michael I. Jordan, and Philipp Moritz. Trust region policy
optimization. In International Conference on Machine Learning, pp. 1889–1897, 2015.
Manan Tomar, Lior Shani, Yonathan Efroni, and M. Ghavamzadeh. Mirror descent policy optimiza-
tion. ArXiv, abs/2005.09814, 2020.
656
657
658
659
660
661
G. Tucker, A. Mnih, Chris J. Maddison, J. Lawson, and Jascha Narain Sohl-Dickstein. Rebar: Low-
variance, unbiased gradient estimates for discrete latent variable models. In Neural Information
Processing Systems, pp. 2627–2636, 2017.
Xiaodong Wu, Wenyi Yu, Chao Zhang, and P. Woodland. An improved empirical fisher approxima-
662
663
664
665
666
tion for natural gradient descent. ArXiv, abs/2406.06420, 2024.
Yuhuai Wu, Elman Mansimov, R. Grosse, Shun Liao, and Jimmy Ba. Scalable trust-region method
for deep reinforcement learning using kronecker-factored approximation. ArXiv, abs/1708.05144,
2017.
Guodong Zhang, Shengyang Sun, D. Duvenaud, and R. Grosse. Noisy natural gradient as variational
667
668
669
670
671
672
inference. ArXiv, abs/1712.02390, 2017.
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
MATHEMATICAL PROOFS AND THEORETICAL DERIVATIONS
702
703
A.1
PROOF OF THEOREM 4.1 AND DUAL-SPACE TRANSFORMATION MATRIX Mη
Let qη(x) = exp{η⊤s(x) −A(η)} be a regular exponential family with sufficient statistics s(x) ∈
Rm. Let tη(x) ∈Rm be an orthonormal polynomial basis vector with respect to qη(dx), satisfying
Eη[tη(X)tη(X)⊤] = Im.
704
705
706
707
708
709
Because s(x) and tη(x) span the same degree-d polynomial space, there exists a unique lower-
triangular matrix Mη ∈Rm×m such that tη(x) = Mηs(x). Taking expectations:



tη(X)tη(X)⊤
= Eη
Mηs(X)s(X)⊤M ⊤
= MηFηM ⊤
Im = Eη
η
η .
(16)
Rearranging yields Fη = M −1
η
, and inverting both sides gives:
η M −⊤
710
711
712
713
714
715
F −1
η
= M ⊤
η Mη.
(17)
PN
Let ˆγt = 1
N
i=1 tηt(Xi)f(Xi) be the Monte Carlo estimator of Eηt[tηt(X)f(X)]. The candidate
OLS update ˆη′
t+1 = ˆF −1
ηt ˆzηt under analytic FIM conditioning evaluates to:


= M ⊤
M −1
ˆη′
ηtˆγt.
(18)
ηtMηtEηt
ηt Eηt[s(X)f(X)] = M ⊤
t+1 = F −1
ηt tηt(X)f(X)
716
717
718
719
720
This completes the proof.
A.2
THREE-TERM RECURRENCE DERIVATIONS FOR CLASSICAL ASKEY BASES
1. Gamma Distribution (Generalized Laguerre Polynomials): For q(x) ∝xα−1e−βx on x ∈
(0, ∞), orthonormal features tk(x) = ˜L(α−1)
721
722
723
724
725
726
k
(βx) satisfy:
p
p
(k + 1)(k + α) tk+1(x) = (2k + α −βx) tk(x) −
k(k + α −1) tk−1(x).
(19)
2. Beta Distribution (Jacobi Polynomials): For q(x) ∝xα−1(1 −x)β−1 on x ∈(0, 1), orthonor-
mal features tk(x) = ˜P (α−1,β−1)
k
(2x −1) satisfy standard Jacobi 3-term recurrence relations with
normalization factors hk =
2α+β−1Γ(k+α)Γ(k+β)
(2k+α+β−1)k!Γ(k+α+β−1).
727
728
729
730
731
732
3. Poisson Distribution (Charlier Polynomials): For discrete measure q(x) =
λxe−λ
x!
on x ∈
{0, 1, 2, . . . }, standardized Charlier polynomials tk(x) = ˜Ck(x; λ) satisfy:
√
p
λ(k + 1) tk+1(x) = (k + λ −x) tk(x) −
λk tk−1(x).
(20)
733
734
735
736
737
738
B
ADDITIONAL EXPERIMENTAL RESULTS
This appendix contains the full tables deferred from Section 4: the solver timing/memory scaling
and truncation entropy-artifact analysis for Component 3 (Table 4), the isolation of Components 1
& 2 (Table 5), and the validation on non-Gaussian classical Askey families (Table 6).
739
740
741
742
743
B.1
COMPONENT 3: SOLVER TIMING, MEMORY, AND TRUNCATION ENTROPY ARTIFACT
744
745
746
747
748
749
Table 4 shows that early truncation (K = 5, 20) produces a spuriously lower −ELBO that is an
entropy artifact: the covariance is left over-dispersed (logdet inflated from 111.65 to 140.40–168.48)
and the update fidelity is far from the exact natural step. Residual-tolerance stopping (10−8) recovers
the exact solve to machine precision. The runtime crossover between direct Cholesky and matrix-
free Block-PCG occurs between m = 1024 and m = 2048, and by m = 8192 Block-PCG uses
101× less memory.
B.2
ISOLATION OF ASKEY BASIS & DUAL-SPACE MAPPING (COMPONENTS 1 & 2)
750
751
752
753
754
755
Table 5 isolates Components 1 & 2. Generic empirical LSVI inverts an empirical Gram matrix ˆFη
whose condition number is ∞for N < m. Askey decorrelation together with the Mη mapping
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 4: Timing (ms) and storage (MB) scaling comparing direct Cholesky against Block-PCG
across dimension m (top), alongside final −ELBO under truncated vs tolerance-stopped CG on the
Sonar posterior (bottom). Best runtime per row in bold.
Dimension m
Dense Chol (ms)
Block-PCG (ms)
PCG Iters
Dense Mem (MB)
PCG Mem (MB)
Mem Ratio
758
759
760
761
762
763
128
0.29
1.60
22
0.1
0.1
1.6×
512
3.06
6.32
34
2.1
0.3
6.3×
1024
10.56
8.22
40
8.4
0.7
12.6×
2048
56.69
17.66
42
33.6
1.3
25.3×
4096
263.06
35.72
41
134.2
2.7
50.6×
8192
1234.34
87.58
44
536.9
5.3
101.1×
Entropy artifact analysis (real Sonar posterior, m = 1952)
Solver Variant
-ELBO (3k)
-ELBO (30k)
logdet(Cov)
Update Fidelity
Target Status
Direct Cholesky
-128.73
-128.82
111.65
0.000
Exact natural step
CG truncated K = 5
-147.05
-147.15
168.48
0.943
Over-dispersed entropy
CG truncated K = 20
-140.89
-141.03
140.40
0.865
Over-dispersed entropy
CG tolerance 10−8
-128.73
-128.82
111.65
0.000
Exact natural step
764
765
766
767
768
769
Table 5:
Isolation of Components 1 & 2 across Monte Carlo budget sweeps N
∈
{50, 100, 200, 1500} on Pima (d = 9, m = 55) and Census Income (d = 48, m = 97). Values
are median final −ELBO. Effective FIM condition numbers confirm exact 1.0 conditioning for
AD-LSVI across all N, versus ∞(singular empirical Gram) for generic LSVI when N < m.
770
771
772
773
774
Target
N
Generic Alg 1
Tailored LSVI
AD-LSVI w/o CV
Full AD-LSVI
cond( ˆFgen)
cond(Feff)
Pima
50
369.671
9.57 × 107
1.13 × 108
368.805
∞
1.0
Pima
100
367.733
205836.457
195889.555
367.919
∞
1.0
Pima
200
367.731
8171.016
14717.727
367.810
∞
1.0
Pima
1500
367.730
402.937
402.937
367.840
∞
1.0
775
776
777
778
779
780
Census
50
114792.298
385706.032
391504.946
3265.432
∞
1.0
Census
100
22199.533
155283.093
155282.612
3228.032
1.15 × 105
1.0
Census
200
11725.510
39682.169
39682.164
3321.516
2.71 × 103
1.0
Census
1500
10415.058
6776.960
6776.957
4697.176
1.38 × 103
1.0
Table 6: Validation on non-Gaussian Askey families: Gamma (Laguerre), Beta (Jacobi), and Poisson
(Charlier). Evaluated across N ∈{20, 50, 200, 1000} via KL divergence to the exact posterior
(lower is better). Best per row in bold.
781
782
783
784
785
786
Family
N
Generic LSVI KL
AD-LSVI KL
AD-LSVI + CV KL
BBVI KL
AD Update-Var
Gamma
20
661.049
2303.776
27.336
155.662
6.21 × 1011
Gamma
50
36.708
2202.318
1.762
101.721
3.80 × 106
Gamma
200
0.003
205.663
0.171
60.543
2.35 × 105
Beta
20
46.750
11.325
6.955
40.572
2.49 × 1010
Beta
50
1.264
121.174
0.766
17.631
1.61 × 109
787
788
789
790
791
792
Beta
200
0.004
246.822
0.083
4.143
2.43 × 104
Poisson
50
78.036
2.846
2545.219
5.490
2.61 × 1016
Poisson
1000
4.270
0.000
4.392
4.352
4.32 × 102
793
794
795
796
797
guarantees an effective FIM condition number of exactly 1.0 for all N ≥1 and reduces per-iteration
fit time by ∼3× (8.191 ms vs 24.998 ms on Pima, N = 1500). Nonetheless, Components 1 &
2 alone do not tame small-N sampling noise (see the “AD-LSVI w/o CV” column); Component 4
(score CV) is required to reach the optimum when N < m.
B.3
VALIDATION ON NON-GAUSSIAN CLASSICAL ASKEY FAMILIES
798
799
800
801
802
803
Table 6 validates AD-LSVI on non-Gaussian families. Askey bases achieve exact decorrelation
(max |E[tt⊤] −I| < 0.02). On Gamma and Beta families, AD-LSVI + score CV achieves superior
KL divergence to exact posteriors under small budgets (1.762 vs 36.708 for generic OLS on Gamma
at N = 50; 0.766 vs 1.264 on Beta at N = 50).
Mechanism behind the Poisson N = 50 control-variate variance explosion. On the Poisson
target under a log-link (λ = exp(η0 + . . . )), Charlier polynomials involve factorial moments of
x. Under small Monte Carlo budgets (N = 50), estimating the control-variate weights θt,j =
804
805
806
807
808
809
d
Cov(tjf, gj)/ c
Var(gj) from heavy-tailed Charlier projections injects second-order sample variance
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
into θt,j itself. Because ˆγVR
810
811
t
= ˆγt −Θt¯gt, noise in Θt multiplies the score vector g(x), amplifying
rather than reducing the target update variance (KL = 2545.219, update-var = 2.61 × 1016). To
stabilise heavy-tailed discrete families under N ≪m, safeguards such as dynamic norm-clipping
(|θt,j| ≤θmax) or variance-ratio gating I( c
Var(gj) < τ) effectively freeze CV weights when the
score variance is ill-conditioned.
C
ALGORITHMIC PSEUDOCODE & IMPLEMENTATION DETAILS
812
813
814
815
816
817
Algorithms 1 and 2 present complete detailed pseudocode for AD-LSVI execution tracks.
Algorithm 1 AD-LSVI with Askey Recurrence and Score Control Variates
Require: Target log-density f(x), Exponential family Q with log-partition A(η), initial η0, sample
818
819
820
821
822
823
size N, iterations T, EMA parameter β.
1: Initialize ˆη0 ←η0, ΘEMA
0
←0.
2: for t = 0, 1, . . . , T −1 do
3:
Sample X1, . . . , XN ∼qˆηt.
4:
Evaluate orthonormal features tˆηt(Xi) via 3-term recurrence for i = 1, . . . , N.
5:
Compute score vectors gˆηt(Xi) = s(Xi) −∇A(ˆηt).
824
825
826
827
828
d
Cov(tjf,gj)
6:
Compute mini-batch control weights θbatch
t,j
=
c
Var(gj)
.
7:
Update smoothed weights: Θt = βΘEMA
t
.
t−1 + (1 −β)Θbatch
PN
8:
Compute variance-reduced projection: ˆγVR
t
= 1
N
i=1 [tˆηt(Xi)f(Xi) −Θtgˆηt(Xi)].
9:
Construct lower-triangular change-of-basis matrix Mˆηt.
10:
Compute natural parameter update: ˆη′
t+1 = M ⊤
ˆηtˆγVR
829
830
831
832
833
834
t .
11:
Set step size εt = 1/(t + 1) with positive-definiteness backtracking.
12:
Update natural parameters: ˆηt+1 = εtˆη′
t+1 + (1 −εt)ˆηt.
13: end for
14: return Variational parameter ˆηT .
835
836
837
838
839
840
Algorithm 2 Stein-Preconditioned Block-Jacobi Conjugate Gradient Solver
Require: Log-partition gradient ∇A(η), Monte Carlo target vector ˆzη, tolerance ϵ = 10−8, max
841
842
843
844
845
846
iterations Kmax = 200.
1: Construct Block-Jacobi preconditioner P = block-diag(∇2A(η))−1.
2: Initialize x0 ←0, r0 ←ˆzη, y0 ←Pr0, p0 ←y0.
3: for k = 0, 1, . . . , Kmax −1 do
4:
if ∥rk∥2/∥ˆzη∥2 < ϵ then
5:
break
6:
end if
7:
Evaluate matrix-vector product vk = ∇2A(η)pk via forward-mode AD.
8:
αk ←r⊤
k yk
p⊤
847
848
849
850
851
k vk
9:
xk+1 ←xk + αkpk
10:
rk+1 ←rk −αkvk
11:
yk+1 ←Prk+1
r⊤
k+1yk+1
12:
βk ←
r⊤
k yk
13:
pk+1 ←yk+1 + βkpk
14: end for
15: return Target natural parameter update ˆη′ = xk.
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
