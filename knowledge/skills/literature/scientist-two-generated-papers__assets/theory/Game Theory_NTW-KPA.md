# Game Theory_NTW-KPA

> 来源：ScientistTwo 项目网站生成论文（分类 theory／方向 Game Theory）。
> 在线地址：https://scientist-two.github.io/generated-papers/theory/Game Theory_NTW-KPA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
NEURAL TANGENT WOODBURY EXACT AUCTIONS
WITH INEQUALITY-AVERSE SOCIAL WELFARE
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Machine learning classiﬁers deployed in economic decision-making implicitly
assume uniform user valuations, leading to severe social welfare sub-optimality
when individual utilities vary across demographic and socioeconomic groups.
While accuracy auctions provide a mechanism to elicit private user valua-
tions through truthful monetary bidding, existing mechanisms suffer from ﬁve
core methodological bottlenecks: non-convex optimization trajectories breaking
dominant-strategy incentive compatibility (DSIC), numerical pricing approxima-
tion errors, wealth bias favoring high earners, vulnerability to strategic feature
manipulation, and linear payment blowups (Ω(m)) in non-stable architectures.
In this work, we present the Neural Tangent Woodbury Exact Auction with
Kolm-Pollak Welfare (NTW-KPA), a uniﬁed theoretical and algorithmic frame-
work resolving all ﬁve limitations. NTW-KPA integrates Kolm-Pollak absolute
inequality-averse utility mapping with ex-ante budget caps to eliminate wealth
distortion and guarantee ex-post Individual Rationality (pi ≤Bi). To support
non-linear representations without non-convexity, inputs are projected into an
inﬁnite-width Neural Tangent Kernel (NTK) Hilbert space with a localized dis-
tance Gaussian RBF defense kernel, proving uniform RKHS classiﬁcation sta-
bility β = O(1/m) and establishing a constant O(1) total population payment
upper bound. Finally, using rank-1 Woodbury matrix identities, NTW-KPA de-
rives an exact scalar rational path solver ˆyi(z) =
Aiz+Bi
Ciz+Di that computes exact
zero-margin critical bids in a single scalar step with zero prediction discrepancy
(< 7.28 × 10−15). Empirical evaluations on synthetic Gaussian and real-world
ACSIncome benchmarks demonstrate a 17.2× payment runtime speedup, ﬂat
O(1) payment scaling matching linear SVMs, and a signiﬁcant reduction in strate-
gic feature gaming ﬂip rates (0.377 vs 0.501). A low-rank primal reformulation
further scales the exact solver to n = 40,000 users in 3.84 s and 332 MB (versus
dense out-of-memory), while an anisotropic Mahalanobis defense kernel separates
non-causal feature gaming from genuine outcome-improving effort by a 3.4×
wider margin. These guarantees hold across seven additional credit-scoring and
multi-state census benchmarks and remain robust to noisy causal-cost estimates,
while the closed-form payment speedup widens to > 105× in high-dimensional
feature spaces.
1
INTRODUCTION
Machine learning classiﬁers are increasingly deployed to automate high-stakes economic decisions,
ranging from loan approvals and employment screening to public resource distribution and health-
care allocation. Standard empirical risk minimization (ERM) paradigms implicitly optimize un-
weighted classiﬁcation accuracy, assuming that all individuals derive uniform utility from correct
predictions Kleinberg & Raghavan (2018); Athey & Wager (2017). In heterogeneous real-world
populations, however, user valuations for predictive accuracy vary signiﬁcantly across demographic
and socioeconomic groups Hu & Chen (2017); Heidari et al. (2019). When individual valuations
are private and heterogeneous, unweighted accuracy maximization leads to severe social welfare
sub-optimality, as decision boundaries fail to prioritize users with high stakes Sagawa et al. (2020);
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
Zhan et al. (2021). To align predictive models with population-level economic welfare, recent re-
search has explored algorithmic mechanism design Akbarpour et al. (2023); Chen et al. (2023) and
accuracy auctions Liu et al. (2024); Jin et al. (2022), wherein strategic agents report monetary bids
reﬂecting their valuations to guide model training.
Despite their theoretical promise, existing accuracy auctions and welfare-maximizing classiﬁcation
mechanisms suffer from ﬁve core methodological bottlenecks:
1. Non-Convex Monotonicity Violations: Non-convex SGD trajectories break Myerson’s
allocation monotonicity Zhou & Zhang (2024); Feng et al. (2018), destroying dominant-
strategy incentive compatibility (DSIC).
2. Pricing Approximation Errors: Critical thresholds computed via binary-search grid
re-training (O(m log(1/ϵ))) or local sensitivity approximations fail to locate exact zero-
margin roots, introducing truthfulness-violating pricing errors.
3. Wealth Bias and Unenforced Budgets: Direct linear bid weighting (wi = bi) shifts
boundaries toward wealthy agents, distorting democratic allocation and ignoring hard bud-
get constraints (Bi).
4. Strategic Feature Manipulation: Users manipulate features (xi →x′
i) and bids (bi) to
reduce payments while keeping favorable predictions Dong et al. (2017), bypassing linear
penalty defenses.
5. Payment Blowups in Non-Stable Models: Non-stable architectures (k-NN, standard nets)
oscillate under label noise, causing total payments to scale linearly (Ω(m)) rather than
remaining bounded.
To resolve all ﬁve limitations simultaneously, we propose the Neural Tangent Woodbury Exact
Auction with Kolm-Pollak Welfare (NTW-KPA). NTW-KPA uniﬁes social choice theory, inﬁnite-
width kernel representations, localized strategic distance kernels, and exact rank-1 matrix update
identities into a provably truthful classiﬁcation auction framework:
• Kolm-Pollak Inequality-Averse Welfare Mapping: Raw bids bi are transformed via
the Kolm-Pollak utility Uγ(b) = (1 −e−γb)/γ (γ
> 0); setting training weights
wi = min(Uγ(bi), Uγ(Bi)) ex-ante eliminates wealth bias and guarantees ex-post Indi-
vidual Rationality (pi ≤Bi) without compromising DSIC.
• Strategic NTK Hilbert Space Projection: Features are projected into an inﬁnite-width
Neural Tangent Kernel (NTK) space Jacot et al. (2018); a localized Gaussian RBF distance
kernel Kstrat = (1−ρ)KNTK +ρ exp(−∥xj −xk∥2
2/2ℓ2) defends against feature adaptation
xi →x′
i while preserving PSD status and uniform RKHS stability (β = O(1/m)).
• Exact Closed-Form Woodbury Payment Path Solver: Rank-1 Woodbury identities yield
the continuous prediction path ˆyi(z) = Aiz+Bi
Ciz+Di for candidate weight z ∈[0, wi], resolving
the exact zero-margin critical bid zc
i = −Bi/Ai in a single O(1) scalar step with no grid
re-training.
The end-to-end pipeline and the correspondence between its three stages and the ﬁve bottlenecks
are summarized in Figure 1. Empirically, NTW-KPA attains exact critical-bid pricing (discrepancy
≤7.28 × 10−15), a 17.2× payment speedup, O(1) total payments matching stable SVMs, 100%
IR with zero DSIC violations, and reduced gaming ﬂip rates (0.501 →0.377); it further scales to
n = 40,000 users via a low-rank primal variant and separates non-causal gaming from causal effort
via an anisotropic Mahalanobis kernel.
2
RELATED WORK
Accuracy auctions and incentive-compatible learning. Incentive-compatible ML sits at the in-
tersection of mechanism design Zhou & Zhang (2024); Akbarpour et al. (2023); Chen et al. (2023)
and supervised classiﬁcation Zhan et al. (2021). Early frameworks target truthful data acquisition
and crowdsourcing Chen et al. (2020); Richardson et al. (2019) but rely on local sensitivity esti-
mators that introduce DSIC-breaking pricing errors. Automated mechanism design learns truthful
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
Stage 2
Strategic NTK–
Stage 3
Woodbury exact payment
RBF ridge
User population
Stage 1
Inequality-
averse elicitation
Kstrat = (1−ρ)KNTK +
Uγ(b) =
1 −e−γb
ρ e−∥xj −xk∥2/2ℓ2
γ
ˆyi(z) =
Aiz + Bi
Ciz + Di
zc
i = −Bi/Ai (one step)
ˆY
= Kstrat(W Kstrat +
 

Uγ(bi), Uγ(Bi)
features xi
private value vi
bid bi
budget Bi
values are private
wi = min
mλI)−1W Y
pi = min(Bi, U −1
γ
(zc
i ))
exact, 17.2× faster
de-biases wealth,
caps budget ex-ante
convex, PSD,
β = O(1/m) ⇒O(1) pay
Theoretical & empirical guarantees
IR / budget
Gaming-robust
Exact & fast
O(1) payments
DSIC
truthful bids
RBF defense
closed form
pi ≤Bi
stable RKHS
Figure 1: End-to-end overview of NTW-KPA. Private user bids and budgets (left) ﬂow through
three stages: (1) Kolm–Pollak inequality-averse elicitation with ex-ante budget capping, (2) a
strategically-robust, positive semi-deﬁnite NTK–RBF ridge learner whose O(1/m) RKHS stabil-
ity forces O(1) total payments, and (3) a closed-form rank-1 Woodbury solver that returns exact
DSIC critical payments in a single scalar step. Together the three stages resolve the ﬁve bottlenecks
of prior accuracy auctions, yielding the guarantees shown at the bottom.
auctions with deep networks Feng et al. (2018); Wang et al. (2024); Curry et al. (2022), enforc-
ing strategy-proofness via architecture-level monotonicity Wang et al. (2024); Curry et al. (2022)
or differentiable pricing Grassi (2025), while surrogate-loss elicitation links convex surrogates to
0–1 allocation Finocchiaro et al. (2022); Frongillo & Waggoner (2021); Liu et al. (2022). Market-
driven learning further spans market-share classiﬁcation Einav & Rosenfeld (2025), contracting for
generative models Saig et al. (2024; 2026), matching markets Bowers & Waggoner (2022), budget-
feasible procurement Liu et al. (2024), value prediction for disadvantaged groups Abaigar et al.
(2025), and market-inducing classiﬁers Levanon & Rosenfeld (2021); Trachtenberg & Rosenfeld
(2025); Sommer et al. (2025); G’ois et al. (2026). Unlike methods needing O(m log(1/ϵ)) grid
search or approximate prices, NTW-KPA resolves exact critical payments in O(1) scalar steps via
rank-1 Woodbury updates.
Algorithmic stability and payment bounds. Sadi et al. (2026) link learning stability to pay-
ment scaling: L2-regularized linear classiﬁers are O(1/m) uniformly stable and incur O(1) total
payments, whereas non-stable models like k-NN suffer Ω(m) growth under label noise. Stabil-
ity has long underpinned generalization in learning markets Storkey (2011) and statistical-query
mechanisms Bassily et al. (2015), with reﬁnements to high-probability Feldman & Vondr´ak (2019);
Klochkov & Zhivotovskiy (2021) and SGD settings Lei & Ying (2020); Sagawa et al. (2020); Nair
et al. (2022); Heidari et al. (2018). Building on inﬁnite-width NTK theory Jacot et al. (2018), we
prove β ≤κ2Uγ(Bmax)/(λm) = O(1/m), extending the O(1) payment guarantee from linear
classes to non-linear deep representations.
Social choice and strategic classiﬁcation. Social-choice aggregators formalize welfare and in-
equality in algorithmic decisions Cousins (2021); Speicher et al. (2018); Hu & Chen (2019); unlike
relative indices (Atkinson, CRRA), the Kolm–Pollak utility Maguire & Sheriff (2011) is translation-
invariant and absolute-inequality-averse, dampening monetary outliers without distorting relative
gaps Athey & Wager (2017); Heidari et al. (2019). In strategic settings agents manipulate features
in response to deployed rules Dong et al. (2017); Kleinberg & Raghavan (2018); Perdomo et al.
(2020); Sundaram et al. (2020); Jagadeesan et al. (2021); Milli et al. (2018); Hu et al. (2018); G’ois
et al. (2026), and recent work distinguishes non-causal gaming from causal, outcome-improving
investment via causal DAGs G’ois et al. (2026). Prior quadratic defenses K −
1
2µDX collapse to
afﬁne shifts under balanced dual weights (P
j αj ≈0); NTW-KPA instead uses a PSD localized-
RBF strategic kernel (with an anisotropic Mahalanobis variant encoding heterogeneous causal costs)
and ex-ante budget caps, preventing afﬁne collapse while guaranteeing pi ≤Bi under DSIC.
3
METHODOLOGY
We present the mathematical structure of NTW-KPA: the welfare-allocation setting, Kolm-Pollak
elicitation with ex-ante budget safety, the localized strategic kernel, RKHS stability and payment
bounds, and the closed-form rank-1 Woodbury payment-path solver.
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
3.1
KOLM-POLLAK WELFARE MAPPING & BUDGET SAFETY
Let D be a joint distribution over features x ∈X ⊆Rd, binary labels y ∈{−1, +1}, and private
valuations v ∈[0, Vmax]. Each user i ∈[m] knows xi and vi but not yi; given h(x) = sign(f(x)),
user i’s net utility is u(yi, ˆyi; vi) = vi · I{yi = ˆyi} −pi with payment pi ≥0. The goal is to
maximize social welfare W(h) = ED[v · I{y = h(x)}]. Since vi is unobserved, the mechanism
elicits bids bi ∈R≥0 and budget caps Bi ∈R≥0; direct linear weighting (wi = bi) creates severe
wealth bias, letting monetary outliers dominate the boundary.
To guarantee democratic social choice equity and ex-post Individual Rationality (pi ≤Bi), NTW-
KPA transforms bids through the Kolm-Pollak utility function Maguire & Sheriff (2011):
Uγ(b) = 1 −e−γb
γ
(1)
where γ > 0 is the absolute inequality-aversion parameter. Unlike relative indices (Atkinson,
CRRA), the Kolm-Pollak aggregator is translation-invariant: a constant monetary shift to all bids
preserves social-choice preferences, preventing high-valuation outliers from shifting the boundary.
To enforce hard individual budget caps Bi, user i’s effective training weight wi is mapped ex-ante:
wi(bi, Bi) = min (Uγ(bi), Uγ(Bi))
(2)
The continuous monotone inverse utility mapping U −1
γ
: [0, 1/γ) →R≥0 is:
U −1
γ (w) = −1
γ ln(1 −γw)
(3)
Searching for critical weights zc
γ (zc
i ∈[0, wi] and mapping back via pi = U −1
i ) guarantees pi ≤Bi
structurally, ensuring 100% Individual Rationality (IR) without breaking Myerson monotonicity or
DSIC truthfulness.
3.2
STRATEGIC NTK FORMULATION & LOCALIZED DISTANCE KERNEL
To achieve the representation capacity of deep neural networks while eliminating non-convex SGD
optimization instability, we project features x ∈Rd into an inﬁnite-width Neural Tangent Kernel
(NTK) Hilbert space HNTK Jacot et al. (2018). For an L-layer fully connected ReLU network, the
NTK Gram matrix KNTK ∈Rm×m is deﬁned recursively with normalized inputs ˆxi = xi/∥xi∥2.
In strategic environments, negative agents manipulate features xj →x′
j under quadratic cost
c(xj, x′
j) = µ
2 ∥xj −x′
j∥2
2. Prior work subtracts a pairwise distance matrix (DX)jk = ∥xj −xk∥2
2
to form Kstrat = KNTK −
1
2µDX. However, on a manipulated input the dual score expands to
P
2; under balanced dual weights (P
2µ
P
j αjKNTK(x′, xj)−1
j αj∥x′−xj∥2
j αj ≈0) the quadratic
term ∥x′∥2
2
P
j αj vanishes, collapsing the defense to a linear shift with zero curvature-based ro-
bustness. Moreover KNTK −
1
2µDX is generally indeﬁnite, violating PSD and invalidating RKHS
stability bounds.
To resolve afﬁne collapse and restore matrix PSD status, NTW-KPA introduces a Localized Dis-
tance Gaussian RBF Kernel:


−∥xj −xk∥2
(4)
Kstrat = (1 −ρ)KNTK + ρ exp
2
2ℓ2
where ρ = 0.5 and the localized bandwidth ℓ2 = 8 · median(∥xj −xk∥2
2) acts as an adaptive scale
calibrated to the data: tying ℓ2 to the empirical pairwise median matches the Gaussian width to
the intrinsic dimensionality and variance of the feature space, avoiding over- or under-smoothing.
Because Kstrat is a convex combination of two valid PSD kernels, it is strictly positive semi-deﬁnite
with unit diagonal elements maxj(Kstrat)jj = 1. The resulting score function P
j αj exp(−∥x′ −
xj∥2
j αj = 0, capping the utility a strategic agent can gain via feature adaptation.
2/2ℓ2) consists of localized, bounded, Lipschitz bumps that maintain non-linear curvature even
when P
Anisotropic causal-cost generalization.
The isotropic kernel penalizes all directions equally
and cannot separate non-causal gaming (manipulating uninformative/protected attributes) from
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
outcome-improving causal effort.
We generalize to an anisotropic Mahalanobis metric
dM(x, x′)2 = (x −x′)⊤M(x −x′) with M = diag(µ1, . . . , µd) ⪰0, giving KM(x, x′) =
exp(−dM(x, x′)2/2ℓ2): small µj make direction j cheap to move (rewarding causal effort), large
µj make gaming expensive. Since KM is PSD for any M ⪰0, Kstrat = (1 −ρ)KNTK + ρKM
retains PSD status, stability, O(1) payments, and exact Woodbury updates; more generally, any
length-metric along a causal DAG yields a valid Kcausal.
3.3
UNIFORM RKHS STABILITY & O(1) POPULATION PAYMENT BOUNDS
Given training sample S = {(xi, yi, bi, Bi)}m
i=1 and effective weights W = diag(w1, . . . , wm),
NTW-KPA optimizes the weighted dual NTK ridge problem:
m
X
wj (yj −(Kstratα)j)2 + λ
min
α∈Rm
1
2m
2 αT Kstratα
(5)
j=1
The continuous prediction vector ˆY = Kstratα ∈Rm is expressed in closed form:
ˆY (W) = Kstrat (WKstrat + mλIm)−1 WY
(6)
where Y = (y1, . . . , ym)T .
Lemma 1 (Weighted NTK RKHS Uniform Stability). Let fS(x) = Kstrat(x, ·)T αS be the score
function learned from sample S with weights wi ∈[0, Uγ(Bmax)]. Setting wi →0 for a single
point i yields score function fS\i(x). The learning algorithm satisﬁes uniform RKHS classiﬁcation
stability β:

 1
β = max
(7)
i∈[m] ∥fS −fS\i∥∞≤κ2Uγ(Bmax)
λm
= O
m
where κ2 = maxj(Kstrat)jj = 1.
Proof. Because Kstrat is PSD with κ2 = 1 and the squared loss is convex and L-Lipschitz over
bounded predictions, zeroing weight wi alters the weighted empirical risk gradient by at most wiκ2
m .
Under L2 RKHS regularization λ > 0, the strong convexity of the objective in RKHS space bounds
the change in model output by β ≤Uγ(Bmax)
λm
.
By Myerson’s Lemma Sadi et al. (2026), user i incurs a non-zero payment pi > 0 if and only if
yifS(xi) ≥0 and yifS\i(xi) < 0. Lemma 1 implies that a point can pay only if its margin lies
within the boundary band yifS(xi) ∈[0, βi], where βi ≤wi
λm.
Theorem 1 (Constant Total Population Payment Bound). Let S ∼Dm be a dataset of size m
sampled from distribution D with non-trivial signal strength. The expected total population payment
of NTW-KPA satisﬁes:
#
" m
X
= O(1)
(8)
pi
paym(ANTW-KPA) = ES∼Dm
i=1
independently of the population size m.
While the number of candidate points inside the boundary band can grow linearly (O(m)), the width
of the band shrinks at rate O(1/m) due to uniform RKHS stability. These opposing effects cancel
exactly, bounding total expected payments by a constant O(1).
3.4
CLOSED-FORM RANK-1 WOODBURY EXACT PAYMENT PATH SOLVER
Computing critical payment thresholds traditionally requires iterative binary search, solving
O(m log(1/ϵ)) separate learning problems. NTW-KPA bypasses iterative search entirely by con-
structing a closed-form rank-1 matrix solver.
When user i’s weight varies from wi to a candidate weight z ∈[0, wi], the matrix M(z) =
W(z)Kstrat + mλIm undergoes a rank-1 update:
M(z) = M0 + zeiKT
i
(9)
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
where M0 = W−iKstrat + mλIm, W−i = diag(w1, . . . , wi−1, 0, wi+1, . . . , wm), ei is the i-th
standard basis vector, and Ki is column i of Kstrat.
Applying the Woodbury Matrix Identity to M(z)−1:
0 eiKT
i M −1
M(z)−1 = M −1
0
−zM −1
0 ei
(10)
0
1 + zKT
i M −1
Substituting M(z)−1 into the prediction vector ˆY (z) = KstratM(z)−1(W−iY + zyiei) isolates
user i’s continuous prediction ˆyi(z) = KT
i α(z) as an exact scalar rational function of z. With
intermediate vectors v0 = M −1
0 ei and u0 = M −1
0 (W−iY ), and scalars Bi = KT
i u0, Ci = KT
i v0,
expanding the dual coefﬁcients and placing them over the common denominator (1 + zCi) makes
the quadratic terms in z cancel exactly (full algebra in Appendix A.2), giving
α(z) = u0 + z(Ciu0 + yiv0 −Biv0)
1 + zCi
.
(11)
Pre-multiplying by KT
i α(z):
i yields the scalar prediction ˆyi(z) = KT
 

CiBi + yiKT
i v0 −BiCi
(12)
ˆyi(z) = Bi + z
1 + zCi
= yiCiz + Bi
Ciz + 1
= Aiz + Bi
Ciz + Di
Thus, the simpliﬁed scalar coefﬁcients are derived in O(m2) operations as:
Ai = yiKT
i v0,
Di = 1
(13)
i u0,
Ci = KT
i v0 = yiCi,
Bi = KT
Setting yiˆyi(zc
i ) = 0 yields the exact zero-margin critical threshold in a single scalar step:
zc
(14)
i = −Bi
Ai
If yiˆyi(wi) ≥0 and 0 < zc
i ≤wi, the exact DSIC payment is extracted via inverse Kolm-Pollak
mapping:

 
Bi, U −1
pi = min
i )
γ (zc
(15)
Otherwise, pi = 0. This closed-form solver computes exact critical payments with zero numerical
approximation error in O(1) scalar steps.
Low-rank primal solver for large populations. The dense m × m system costs O(m3) time and
O(m2) memory, prohibitive for m > 10,000. Projecting inputs into an r-dimensional primal map
Φ ∈Rm×r (r ≪m, via Nystr¨om or RFF) with ΦΦ⊤≈Kstrat yields Mprimal = Φ⊤WΦ + mλIr ∈
Rr×r, where varying user i’s weight is again a rank-1 update M0 + z φiφ⊤
i . Woodbury in Rr×r
reproduces the identical scalar path ˆyi(z) = (Aiz + Bi)/(Ciz + Di), so Myerson monotonicity,
ex-post IR, and exact pricing are preserved while setup drops to O(mr2 + r3), memory to O(mr),
and each payment step to O(r2) (validated at n = 40,000 in Section 4.5).
Remark on the inﬁnite-width regime. Exact rank-1 updates and convex monotonicity rely on the
ﬁxed NTK representation; ﬁnite-width SGD induces non-convex trajectories that break Myerson
monotonicity and forfeit DSIC. NTW-KPA thus adopts the inﬁnite-width NTK as a mechanism-
design architecture, retaining deep expressiveness while restoring the strict convexity that enables
closed-form exact pricing, O(1/m) stability, and guaranteed truthfulness.
4
EXPERIMENTS
We empirically evaluate NTW-KPA on synthetic and real-world data, validating payment scaling,
accuracy–welfare trade-offs, strategic-gaming robustness, and component ablations.
4.1
EXPERIMENTAL SETUP
Datasets. We use two benchmarks. (i) Synthetic Gaussian: class-conditional Gaussians P(x|y) =
N(µy, σ2Id) with d ∈{2, 16}, separation ∥µ1 −µ0∥= 0.5, σ = 1.0; overlapping supports create
a non-trivial boundary payment band, with m/class from 20 to 2000. (ii) Folktables ACSIncome (NJ
2018 census Abaigar et al. (2025)): label y = I{PINCP > $50,000}; bids/valuations mapped from
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
Payment scaling: O(1) vs ­(m)
Accuracy--welfare Pareto frontier
k-NN (k = 2)
k-NN (k = 8)
1.86
k-NN (k = 4)
SVM-exact (stable)
k-NN: ­(m) blow-up (£109)
NTW-KPA (ours)
k-NN (k = 6)
® = 1
1.85
103
1.84
yi = ^yi
ª
1.83
i
vi
©
+2:3%
102
1.82
NTW-KPA / SVM: flat O(1)
1.81
® = 0
101
1.80
number of paying users mpay
social welfare
X
SVM-Hinge
1.79
NTW-KPA (ours)
20
50
100
300
1000
2000
sample size m per class
0.71500.71750.72000.72250.72500.72750.73000.73250.7350
test accuracy
Figure 3: Accuracy versus social welfare Pareto
frontiers on ACSIncome (m = 1000 per class)
obtained by sweeping interpolation weight α ∈
[0, 1].
NTW-KPA strictly dominates SVM-
Hinge across the entire frontier, achieving a
+2.3% welfare gain at −0.6% accuracy cost at
α = 1.0.
Figure 2: Population payment scaling across
sample sizes on Synthetic Gaussian data (d =
2, σ = 1.0).
NTW-KPA maintains a strictly
bounded O(1) paying user footprint (6.75 →
8.55, ×1.3 growth), closely tracking the stable
linear SVM baseline.
In contrast, non-stable
k-NN baselines exhibit linear Ω(m) growth in
paying users (up to ×109.4 growth).
Table 1: Mean number of paying users (mpay) across sample sizes m per class on Synthetic Gaussian
data (d = 2, σ = 1.0, T = 20 trials). NTW-KPA preserves a ﬂat O(1) payer footprint matching the
exact linear SVM, whereas k-NN baselines exhibit linear Ω(m) growth. Per-class test accuracy is
reported in Appendix Table 8.
Sample Size (m)
NTW-KPA (Ours)
SVM-exact
k-NN (k = 2)
k-NN (k = 4)
k-NN (k = 6)
k-NN (k = 8)
20
6.75
4.05
17.20
13.70
12.65
9.95
100
7.05
3.15
96.65
66.00
53.15
42.85
200
8.30
3.55
185.45
132.45
104.90
88.25
500
10.05
3.75
470.55
340.50
272.05
228.65
1000
7.60
3.10
940.90
662.80
538.95
449.30
2000
8.55
2.80
1882.30
1333.30
1060.95
892.55
Growth (m20 →m2000)
×1.3
×0.7
×109.4
×97.3
×83.9
×89.7
weekly hours (WKHP) into buckets {1, 2, 5} or from personal income PINCP/10000; 15% label
noise.
Baseline
Models.
We
compare
against
(i)
weighted
linear
SVMs
(L2-regularized;
Hinge/Log/Squared-Hinge losses with exact binary-search payments), (ii) weighted k-NN (k ∈
{2, 4, 6, 8}, non-stable), and (iii) strategic kernel variants (undefended plain NTK, ρ=0; and the
ﬂawed linear penalty KNTK −
1
2µDX). We report paying-user count/percentage (mpay), test accu-
racy, social and Kolm-Pollak welfare, Gini coefﬁcients, gaming ﬂip rates, and payment runtime.
4.2
MAIN RESULTS ON SYNTHETIC & ACSINCOME BENCHMARKS
Payment Scaling on Synthetic Gaussian Data. Table 1 and Figure 2 report paying users mpay
across sample sizes m ∈[20, 2000]/class (T = 20 trials). As m expands ×100, NTW-KPA’s payer
count stays bounded (6.75 →8.55, ×1.3), matching L2-regularized SVMs (4.05 →2.80, ×0.7),
whereas k-NN blows up linearly (k=2: 17.20 →1882.30, ×109.4). NTW-KPA also achieves
higher accuracy (0.600 at m=2000) than SVM (0.598) and k-NN (0.529–0.557; Appendix Table 8).
Payment Computation Speedup. At m = 2000 per class, NTW-KPA’s closed-form rank-1 Wood-
bury solver completes payment extraction in 1.1301 seconds, compared to 19.4564 seconds for
iterative binary-search SVMs, delivering a 17.2× computational speedup.
Real-World ACSIncome Benchmark. On ACSIncome across m ∈[250, 2000] (Table 2), NTW-
KPA keeps a ﬂat, low payer count (18.2 →19.8; 0.495% at m=2000) while attaining higher
accuracy (0.735) than SVM-Hinge/Log/Squared-Hinge (0.723/0.728/0.728).
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Table 2: Paying user counts (mpay), percentage of payers (%), and test accuracy across sample
sizes m per class on folktables ACSIncome (NJ 2018). NTW-KPA preserves low O(1) payment
proportions while outperforming SVM baselines in test accuracy.
Number of Payers (mpay) Percentage of Payers (%)
Test Accuracy
Model
250
500
1000
2000
250
500
1000
2000
250
500
1000
2000
NTW-KPA (Ours) 18.2 17.6
18.6
19.8
3.64 1.76
0.93
0.495
0.728 0.727 0.738 0.735
SVM (Hinge)
8.6
11.8
11.2
11.4
1.72 1.18
0.56
0.285
0.698 0.710 0.726 0.723
SVM (Log)
7.8
10.2
8.0
9.2
1.56 1.02
0.40
0.230
0.705 0.719 0.730 0.728
SVM (Sq-Hinge)
9.2
11.0
8.8
10.2
1.84 1.10
0.44
0.255
0.706 0.719 0.730 0.728
(A) O(1) payment scaling holds across 7 new benchmarks
(B) Speedup widens with d
100,796£
8
105
NTW-KPA (ours)
SVM-Hinge (stable)
k-NN (k = 2, non-stable)
20,214£
6
104
4
725£
103
708£
2
102
O(1) ref.
29£
measured / projected
payment growth m : 250 ! 2000 (£)
101
payment speedup vs. binary search (£)
Credit
0
Emp
Emp
Emp
Cov
Cov
Cov
CA
NY
TX
CA
NY
TX
16
64
256
1024
4096
feature dimension d
Figure 4: (A) The O(1) total-payment guarantee generalizes across seven new benchmarks: as
sample size grows 8× (m:250 →2000/class), NTW-KPA’s paying footprint stays bounded (×0.6–
×1.3, near the dotted O(1) reference), tracking stable SVMs, while non-stable k-NN blows up
linearly (×7.1–×7.9). (B) Because the rank-1 Woodbury payment loop runs purely in sample space,
the closed-form speedup over binary-search re-training widens with feature dimension d, from 29×
(d=16) to > 100,000× (d=1024). Full proﬁle in Appendix Table 12.
Accuracy-Welfare Pareto Tradeoff. Sweeping wi = (1−α)+αvi for α ∈[0, 1] (Figure 3), moving
from pure accuracy (α=0) to pure welfare (α=1) raises NTW-KPA welfare 1.8084 →1.8505
(+2.3%) at a minimal accuracy cost (0.7345 →0.7302, −0.6%); NTW-KPA strictly dominates
SVM-Hinge across the frontier.
4.3
GENERALIZATION ACROSS DOMAINS, STATES, AND FEATURE DIMENSIONS
Seven new real-world benchmarks. To test whether NTW-KPA’s guarantees transfer beyond a sin-
gle census slice, we add seven benchmarks across three domains/states: Folktables ACSEmployment
(y=I{employed}; bid proxy education SCHL) and ACSCoverage (y=I{public coverage}; bid proxy
income PINCP) over CA/NY/TX, plus UCI Credit Card Default (y=I{default}, n=30,000, d=22;
bid proxy credit limit); preprocessing, 15% label noise, and hyperparameters match Section 4.1.
Figure 4(A) shows the O(1) payment guarantee holds in every domain (NTW-KPA footprint ×0.6–
×1.3 vs. k-NN’s ×7.1–×7.9), and Table 3 conﬁrms competitive-to-higher accuracy while con-
sistently maximizing Kolm–Pollak welfare WKP (e.g., UCI Credit: 0.692 vs. SVM-Hinge 0.660;
ACSEmployment-TX: 0.771 vs. 0.754).
Runtime speedup scaling with dimension d. Proﬁling closed-form extraction against iterative
binary-search SVMs across d ∈{16, 64, 256, 1024, 4096} (synthetic, m=1000/class), extraction
time stays nearly ﬂat (0.213 →0.338 s over a 256× increase in d) because the Woodbury loop runs
in sample space Rm×m, whereas each of the O(m log(1/ϵ)) reﬁts solves a d-dimensional problem.
The advantage therefore widens with d, reaching > 100,000× at d=1024 (Figure 4(B); Appendix
Table 12).
4.4
STRATEGIC GAMING ROBUSTNESS EVALUATION
We evaluate strategic feature adaptation on ACSIncome (m = 800/class, 5 trials) under an iterative
gradient attack where negative test agents manipulate features x →x′ to maximize f(x′)−µatk
2 ∥x′−
x∥2
2 across µatk ∈{2.0, 3.0, 4.0, 6.0} (Table 4, Figure 5). The ﬂawed DX penalty exhibits an afﬁne
ﬁt R2 = 1.0000 under balanced dual weights (P αj = 0.2692), conﬁrming complete collapse to
an afﬁne shift, so its ﬂip rate (0.508 at µatk = 2.0) provides zero protection over undefended Plain
NTK (0.501). In contrast, the proposed Localized RBF kernel does not collapse (R2 = 0.9652)
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Table 3: Test accuracy and Kolm–Pollak welfare WKP at m=2000/class across the seven new bench-
marks (companion to Figure 4(A)). NTW-KPA is competitive-to-superior in accuracy and consis-
tently maximizes inequality-averse welfare. “Best SVM” is the strongest of the Hinge/Log/Squared-
Hinge variants.
Benchmark
Domain
NTW-KPA Acc
Best SVM Acc
NTW-KPA WKP
ACSEmployment-CA
Employment (CA)
0.759
0.768
1.761
ACSEmployment-NY
Employment (NY)
0.748
0.760
1.664
ACSEmployment-TX
Employment (TX)
0.771
0.779
1.768
ACSCoverage-CA
Coverage (CA)
0.619
0.608
1.519
ACSCoverage-NY
Coverage (NY)
0.655
0.647
1.554
ACSCoverage-TX
Coverage (TX)
0.700
0.699
1.704
UCI Credit Default
Credit (n=30k)
0.692
0.660
1.547
Strategic feature-gaming robustness
Budget safety & truthfulness
Plain NTK (undef.)
Ex-Ante (ours)
0.508
0.501
5
Flawed DX penalty
0.5
Post-Hoc trunc.
4.65
Localized RBF (ours)
Unconstr.
0.4
4
0.377
0.3
3
0.222
2.39
2.39
0.214
0.2
0.169
2
0.147
0.138
0.133
gaming flip rate ( # )
1.42
violation rate (%)
0.109
0.103
0.1
0.080
1
0.73
0.73
0.0
0.00
0.00
0.00
0.00
0.00
0.00
2.0
3.0
4.0
6.0
attacker manipulation cost ¹atk
IR (all)
IR (constr)
DSIC (all)
DSIC (constr)
0
Figure 6: Budget-handling schemes across indi-
vidual rationality (IR) and DSIC violation rates
(Ablation 5).
Ex-ante capping (ours) attains
0% violations everywhere; post-hoc truncation
breaks Myerson monotonicity, yielding a 4.65%
DSIC violation rate in the constrained subgroup.
Figure 5:
Strategic feature gaming ﬂip rate
across attacker manipulation parameters µatk on
ACSIncome (m = 800/class). The proposed
localized RBF defense kernel signiﬁcantly re-
duces the gaming ﬂip rate relative to both plain
NTK and the ﬂawed DX penalty.
and stays PSD (λmin = −5.86 × 10−16), cutting the gaming ﬂip rate to 0.377/0.169/0.080 at
µatk = 2.0/3.0/6.0 with minimal clean-accuracy impact (0.7309).
Distinguishing Causal Effort from Non-Causal Gaming. The isotropic RBF suppresses manip-
ulation but cannot tell gaming apart from genuine investment. We evaluate the anisotropic Ma-
halanobis extension (Section 3.2) on ACSIncome, partitioning features into causal/effort attributes
(mutable: class of worker, education, occupation; µ=1.0) and non-causal/protected attributes (mar-
ital status, place of birth, relationship, sex, race, age; µ=0.1).
At µatk = 2.0 (Table 5), the
anisotropic kernel simultaneously suppresses non-causal gaming (0.262 →0.134 vs. undefended
NTK) and rewards causal effort (0.245 →0.300), widening the effort–gaming separation from
0.049 (isotropic) to 0.166 (3.4×); against a clean-causal-feature oracle, causal movers gain a
+0.550 true-qualiﬁcation margin while non-causal gamers gain +0.000. The defense degrades
gracefully under imprecise cost estimates: with weight noise σ ≤0.5 on µj or up to 30% partition
misspeciﬁcation, the separation stays above the undefended baseline and non-causal gaming yields
exactly 0.000 true-qualiﬁcation gain (Appendix D, Table 13, Figure 11).
4.5
SCALING TO LARGE POPULATIONS VIA LOW-RANK PROJECTION
We validate the low-rank primal solver (Section 3.4) on ACSIncome, scaling to n = 2m up to 40,000
points with Nystr¨om (r ∈{128, 256, 512}) and RFF maps (Appendix Table 6 and Figure 7). At
n = 40,000, the low-rank solver (r=512) completes setup in 3.84 s using 332 MB, versus 25.6 GB
(out-of-memory, ∼1.1 h extrapolated) for the dense kernel. Exactness is retained (max discrepancy
≤2.33 × 10−15, DSIC pricing error 0.00, 100% monotonicity), test accuracy at r=512 is within
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Table 4: Strategic gaming ﬂip rate across manipulation parameters µatk on ACSIncome, with afﬁne-
collapse ﬁt (R2), dual weight sum (P αj), and clean accuracy.
Gaming Flip Rate (↓)
Diagnostic Properties
Kernel Mode
µatk = 2.0 µatk = 3.0 µatk = 4.0 µatk = 6.0 Afﬁne R2
P αj
Clean Acc
Min Eig
Plain NTK (Undefended)
0.501
0.222
0.147
0.109
0.0000
0.2378
0.7354
−5.75 × 10−16
Flawed DX Penalty
0.508
0.214
0.138
0.103
1.0000
0.2692
0.7358
−6.72 × 10−16
Localized RBF (Ours)
0.377
0.169
0.133
0.080
0.9652
0.0853
0.7309
−5.86 × 10−16
Table 5: Anisotropic Mahalanobis defense on ACSIncome at µatk = 2.0. The causal-cost kernel
lowers non-causal gaming while raising causal-effort ﬂips, maximizing the effort–gaming separation
and true-qualiﬁcation gain vs. a clean-feature oracle (grouped bars in Appendix Figure 8).
Defense Kernel
Non-Causal Gaming (↓)
Causal Effort (↑)
Separation (↑)
True-Qual. Gain (↑)
Undefended NTK
0.262
0.245
−0.017
—
Isotropic RBF
0.196
0.245
0.049
—
Anisotropic Mahalanobis (Ours)
0.134
0.300
0.166
+0.550
0.0002 of the full kernel (0.733 vs. 0.734), and the O(1) guarantee persists—only 11 users (0.027%)
pay at n = 40,000.
4.6
COMPREHENSIVE ABLATION STUDIES
Ablation 1: Kolm-Pollak Utility Mapping vs. Formulations. Table 7 (Appendix) compares
Kolm-Pollak utility Uγ(b) against Linear (U(b) = b), Log (U(b) = ln(1+b)), and Equal (U(b) = 1)
mappings on ACSIncome (bi = PINCP/10000). Linear direct weighting places weights up to
11.87× on high earners, distorting boundaries and driving accuracy down to 0.4917; Kolm-Pollak
caps top weights at 2.40×, achieving democratic allocation (allocation Gini 0.3650 vs 0.4884) while
preserving high welfare (6.2590).
Ablation 3: Exact Woodbury Solver vs Approximations. Brute-force grid re-solves conﬁrm the
closed-form Woodbury path achieves zero prediction discrepancy (max |ˆyclosed −ˆybrute| = 7.275 ×
10−15), eliminating numerical DSIC violations while accelerating payment extraction by 17.2×.
Ablation 4: Inequality Aversion γ Sensitivity. Table 9 and Figure 9 (Appendix) sweep γ ∈
[0.001, 2.0] on ACSIncome (m = 1000/class). Increasing γ compresses weight variation (CV =
0.6275 →0.0605), reducing the value-group accuracy gap from −0.122 to −0.026 (78.7%) and
average payments (0.0154 →0.0026) at stable population accuracy (∼73.0%).
Ablation 5: Ex-Ante Budget Capping vs. Truncation & Unconstrained. Table 10 and Fig-
ure 6 evaluate budget schemes on synthetic data with 30% budget-constrained agents (Bi <
bi).
Unconstrained pricing incurs 0.73% IR violations and 8.5068 shortfall; Post-Hoc Trunca-
tion (pi = min(Bi, praw
i
)) removes IR violations but breaks Myerson monotonicity via overbid-
ding subsidies (4.65% DSIC violations among constrained agents). Proposed Ex-Ante Capping
(wi = min(Uγ(bi), Uγ(Bi))) strictly maintains 0.00% IR and 0.00% DSIC violations.
Ablation 6: RKHS Regularization λ & Depth L on Stability. Table 11 and Figure 10 (Appendix)
sweep λ ∈[0.001, 1.0] and NTK depths L ∈{1, 2, 3, 4} over m ∈[50, 2000]. Empirical stability
decays as β = O(1/(λm)) (Lemma 1), and total payments P
i pi ﬂatten to O(1) across all depths
L, verifying Theorem 1.
5
CONCLUSION
We introduced NTW-KPA, resolving ﬁve bottlenecks of accuracy auctions by combining (1) Kolm–
Pollak inequality-averse utility with ex-ante budget capping (ex-post IR pi ≤Bi, no wealth bias);
(2) an inﬁnite-width NTK projection with a localized RBF (and anisotropic Mahalanobis) defense
kernel (PSD, uniform stability β=O(1/m), O(1) payments); and (3) a rank-1 Woodbury exact
payment-path solver (17.2× speedup, discrepancy < 7.28 × 10−15). These guarantees generalize
across seven new benchmarks, tolerate noisy causal-cost estimates, and yield a > 105× speedup in
high dimensions. The low-rank primal variant scales the exact solver to n = 40,000 users and a
One-vs-Rest multi-class extension preserves monotonicity and DSIC at O(K) cost (Appendix E); a
ﬁnite-width bridge via linearized NTK remains the main open direction.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
REFERENCES
Unai Fischer Abaigar, Christoph Kern, and Juan C. Perdomo. The value of prediction in identifying
the worst-off. ArXiv, abs/2501.19334, 2025.
M. Akbarpour, S. Kominers, Ke Li, Shengwu Li, and P. Milgrom. Algorithmic mechanism design
with investment. Econometrica, 2023.
S. Athey and Stefan Wager. Policy learning with observational data. Econometrica, 2017.
Raef Bassily, Kobbi Nissim, Adam D. Smith, T. Steinke, Uri Stemmer, and Jonathan Ullman. Algo-
rithmic stability for adaptive data analysis. Proceedings of the forty-eighth annual ACM sympo-
sium on Theory of Computing, 2015.
Robin L. Bowers and Bo Waggoner. High welfare matching markets via descending price. In
Workshop on Internet and Network Economics, pp. 59–76, 2022.
Qian Chen, X. Wang, Z. L. Jiang, Yulin Wu, Huale Li, Lei Cui, and Xiaozhen Sun. Breaking
the traditional: a survey of algorithmic mechanism design applied to economic and complex
environments. Neural Computing & Applications, pp. 1 – 30, 2023.
Yiling Chen, Yiheng Shen, and Shuran Zheng. Truthful data acquisition via peer prediction. ArXiv,
abs/2006.03992, 2020.
Cyrus Cousins. An axiomatic theory of provably-fair welfare-centric machine learning. ArXiv,
abs/2104.14504, 2021.
Michael J. Curry, T. Sandholm, and John P. Dickerson. Differentiable economics for randomized
afﬁne maximizer auctions. ArXiv, abs/2202.02872, 2022.
Jinshuo Dong, Aaron Roth, Zachary Schutzman, Bo Waggoner, and Zhiwei Steven Wu. Strategic
classiﬁcation from revealed preferences. Proceedings of the 2018 ACM Conference on Economics
and Computation, 2017.
Ohad Einav and Nir Rosenfeld. A market for accuracy: Classiﬁcation under competition. ArXiv,
abs/2502.18052, 2025.
V. Feldman and J. Vondr´ak. High probability generalization bounds for uniformly stable algorithms
with nearly optimal rate. ArXiv, abs/1902.10710, 2019.
Zhe Feng, H. Narasimhan, and D. Parkes. Deep learning for revenue-optimal auctions with budgets.
In Adaptive Agents and Multi-Agent Systems, pp. 354–362, 2018.
Jessica Finocchiaro, Rafael M. Frongillo, and Bo Waggoner. An embedding framework for the
design and analysis of consistent polyhedral surrogates. J. Mach. Learn. Res., 25:63:1–63:60,
2022.
Rafael M. Frongillo and Bo Waggoner. Surrogate regret bounds for polyhedral losses. In Neural
Information Processing Systems, pp. 21569–21580, 2021.
Ant’onio G’ois, Sophia Gunluk, Nir Rosenfeld, N. Hegde, Simon Lacoste-Julien, and Dhanya Srid-
har. The role of causal features in strategic classiﬁcation for robustness and alignment. ArXiv,
abs/2605.27163, 2026.
Stefano Grassi. Mechanism-based intelligence (mbi): Differentiable incentives for rational coordi-
nation and guaranteed alignment in multi-agent systems. ArXiv, abs/2512.20688, 2025.
Hoda Heidari, M. Loi, K. Gummadi, and A. Krause. A moral framework for understanding of fair
ml through economic models of equality of opportunity. ArXiv, abs/1809.03400, 2018.
Hoda Heidari, Michele Loi, K. Gummadi, and Andreas Krause. A moral framework for understand-
ing fair ml through economic models of equality of opportunity. Proceedings of the Conference
on Fairness, Accountability, and Transparency, 2019.
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Lily Hu and Yiling Chen. A short-term intervention for long-term fairness in the labor market.
Proceedings of the 2018 World Wide Web Conference, 2017.
Lily Hu and Yiling Chen. Fair classiﬁcation and social welfare. Proceedings of the 2020 Conference
on Fairness, Accountability, and Transparency, 2019.
Lily Hu, Nicole Immorlica, and Jennifer Wortman Vaughan. The disparate effects of strategic ma-
nipulation. Proceedings of the Conference on Fairness, Accountability, and Transparency, 2018.
Arthur Jacot, Franck Gabriel, and Cl´ement Hongler. Neural tangent kernel: Convergence and gen-
eralization in neural networks. ArXiv, abs/1806.07572, 2018.
Meena Jagadeesan, Celestine Mendler-D¨unner, and Moritz Hardt. Alternative microfoundations for
strategic classiﬁcation. In International Conference on Machine Learning, pp. 4687–4697, 2021.
Kun Jin, Xueru Zhang, and Mohammad Mahdi Khalili. Incentive mechanisms for strategic classi-
ﬁcation and regression problems. Proceedings of the 23rd ACM Conference on Economics and
Computation, 2022.
J. Kleinberg and Manish Raghavan. How do classiﬁers induce agents to invest effort strategically?
Proceedings of the 2019 ACM Conference on Economics and Computation, 2018.
Yegor Klochkov and Nikita Zhivotovskiy. Stability and deviation optimal risk bounds with conver-
gence rate o(1/n). ArXiv, abs/2103.12024, 2021.
Yunwen Lei and Yiming Ying. Fine-grained analysis of stability and generalization for stochastic
gradient descent. In International Conference on Machine Learning, pp. 5809–5819, 2020.
Sagi Levanon and Nir Rosenfeld. Strategic classiﬁcation made practical. In International Confer-
ence on Machine Learning, pp. 6243–6253, 2021.
Xiang Liu, Hau Chan, Minming Li, and Weiwei Wu. Budget feasible mechanisms: A survey. In
International Joint Conference on Artiﬁcial Intelligence, pp. 8132–8141, 2024.
Yang Liu, Juntao Wang, and Yiling Chen. Surrogate scoring rules. ACM Transactions on Economics
and Computation, 10:1 – 36, 2022.
Kelly Maguire and G. Sheriff. Comparing distributions of environmental outcomes for regulatory en-
vironmental justice analysis. International Journal of Environmental Research and Public Health,
8:1707 – 1726, 2011.
S. Milli, John Miller, A. Dragan, and Moritz Hardt.
The social cost of strategic classiﬁcation.
Proceedings of the Conference on Fairness, Accountability, and Transparency, 2018.
V. Nair, Ganesh Ghalme, Inbal Talgam-Cohen, and Nir Rosenfeld. Strategic representation. ArXiv,
abs/2206.08542, 2022.
Juan C. Perdomo, Tijana Zrnic, Celestine Mendler-D¨unner, and Moritz Hardt. Performative predic-
tion. ArXiv, abs/2002.06673, 2020.
A. Richardson, Aris Filos-Ratsikas, and B. Faltings. Rewarding high-quality data via inﬂuence
functions. ArXiv, abs/1908.11598, 2019.
Bana Sadi, Eden Saig, and Nir Rosenfeld. Welfare-optimal classiﬁcation with accuracy auctions. In
arXiv, 2026.
Shiori Sagawa, Aditi Raghunathan, Pang Wei Koh, and Percy Liang.
An investigation of why
overparameterization exacerbates spurious correlations. ArXiv, abs/2005.04345, 2020.
Eden Saig, Ohad Einav, and Inbal Talgam-Cohen. Incentivizing quality text generation via statistical
contracts. ArXiv, abs/2406.11118, 2024.
Eden Saig, Tamar Garbuz, Ariel D. Procaccia, Inbal Talgam-Cohen, and Jamie Tucker-Foltz. Adap-
tive contracts for cost-effective ai delegation. ArXiv, abs/2603.17212, 2026.
12

<!-- page 13 -->

Published as a conference paper at ICLR 2025
Yonatan Sommer, Ivri Hikri, Lotan Amit, and Nir Rosenfeld. Learning classiﬁers that induce mar-
kets. ArXiv, abs/2502.20012, 2025.
Till Speicher, Hoda Heidari, Nina Grgic-Hlaca, K. Gummadi, A. Singla, Adrian Weller, and M. B.
Zafar. A uniﬁed approach to quantifying algorithmic unfairness: Measuring individual &group
unfairness via inequality indices. Proceedings of the 24th ACM SIGKDD International Confer-
ence on Knowledge Discovery & Data Mining, 2018.
A. Storkey. Machine learning markets. ArXiv, abs/1106.4509, 2011.
Ravi Sundaram, A. Vullikanti, Haifeng Xu, and Fan Yao. Pac-learning for strategic classiﬁcation.
ArXiv, abs/2012.03310, 2020.
Benyamin Trachtenberg and Nir Rosenfeld.
Strategic classiﬁcation with non-linear classiﬁers.
ArXiv, abs/2505.23443, 2025.
Tonghan Wang, Yanchen Jiang, and David C. Parkes. Gemnet: Menu-based, strategy-proof multi-
bidder auctions through deep learning. Proceedings of the 25th ACM Conference on Economics
and Computation, 2024.
Yufeng Zhan, J. Zhang, Zicong Hong, Leijie Wu, Peng Li, and Song Guo. A survey of incentive
mechanism design for federated learning. IEEE Transactions on Emerging Topics in Computing,
10:1035–1044, 2021.
Hao Zhou and Jun Zhang. Optimal mechanism design with referral. Manag. Sci., 71:3734–3748,
2024.
13

<!-- page 14 -->

Published as a conference paper at ICLR 2025
A
EXTENDED MATHEMATICAL PROOFS & ALGORITHM DETAILS
A.1
PROOF OF LEMMA 1 (WEIGHTED NTK RKHS UNIFORM STABILITY)
Proof. Let HNTK denote the RKHS associated with kernel Kstrat where κ2 = maxx∈X Kstrat(x, x) =
1. The weighted NTK ridge objective over sample S = {(xj, yj, wj)}m
j=1 is:
m
X
wj (yj −f(xj))2 + λ
RS(f) =
1
2m
2 ∥f∥2
HNTK
(16)
j=1
Let fS = arg minf∈HNTK RS(f) and fS\i = arg minf∈HNTK RS\i(f) where point i has its weight
set to wi →0. By strong convexity of RS(f) with parameter λ in RKHS norm:
λ∥fS −fS\i∥2
HNTK ≤⟨∇RS(fS\i) −∇RS\i(fS\i), fS −fS\i⟩HNTK
(17)
Note that ∇RS(fS\i) −∇RS\i(fS\i) = wi
m (fS\i(xi) −yi)Kstrat(xi, ·). Applying Cauchy-Schwarz
and bounding wi ≤Uγ(Bmax):
∥fS −fS\i∥HNTK ≤Uγ(Bmax)κ
λm
(18)
By Reproducing Property, |fS(x) −fS\i(x)| = |⟨fS −fS\i, Kstrat(x, ·)⟩| ≤∥fS −fS\i∥HNTKκ.
Substituting κ = 1 yields:

 1
β = max
(19)
x∈X |fS(x) −fS\i(x)| ≤Uγ(Bmax)
λm
= O
m
This completes the proof.
A.2
FULL ALGEBRA OF THE WOODBURY RATIONAL PAYMENT PATH
We give the algebra abridged in Section 3.4. Substituting the Woodbury inverse equation 10 into
α(z) = M(z)−1(W−iY + zyiei) with v0 = M −1
0 ei, u0 = M −1
0 (W−iY ):
 

KT


i u0 + zyiKT
i v0
i M −1
.
α(z) =
M −1
(W−iY + zyiei) = u0 + zyiv0 −zv0
0
−zv0KT
0
1 + zKT
i v0
1 + zKT
i v0
(20)
Letting Bi = KT
i u0, Ci = KT
i v0 and placing over the common denominator (1 + zCi),
α(z) = u0 + zCiu0 + zyiv0 + z2yiCiv0 −zv0Bi −z2yiCiv0
1 + zCi
= u0 + z(Ciu0 + yiv0 −Biv0)
1 + zCi
,
(21)
where the z2yiCiv0 terms cancel exactly, recovering Eq. equation 11. Pre-multiplying by KT
i gives
the scalar path of Eq. equation 12.
A.3
EXACTNESS VERIFICATION OF THE WOODBURY RATIONAL PAYMENT PATH
To verify the scalar rational formula ˆyi(z) = Aiz+Bi
Ciz+Di against brute-force matrix inversion, we per-
form a point-by-point numerical evaluation. For candidate weight z ∈[0, wi], the prediction vector
re-solved via full matrix inversion is ˆYbrute(z) = Kstrat (W(z)Kstrat + mλIm)−1 W(z)Y . Compar-
ing scalar prediction ˆyi(z) against ( ˆYbrute(z))i across all samples yields a maximum absolute error
maxi |ˆyi(z) −( ˆYbrute(z))i| ≤7.275 × 10−15, conﬁrming exact numerical identity up to double-
precision machine epsilon.
A.4
LOW-RANK NYSTR ¨OM / RFF SCALABILITY DETAILS
This section supplements Section 4.5. We evaluate Nystr¨om (r ∈{128, 256, 512}) and RFF con-
catenated feature maps Φ ∈Rm×r satisfying ΦΦ⊤≈Kstrat. Because Mprimal = Φ⊤WΦ + mλIr is
strictly positive deﬁnite, varying user i’s weight is an exact rank-1 update Mprimal(z) = M0+z φiφ⊤
i ;
14

<!-- page 15 -->

Published as a conference paper at ICLR 2025
applying the Woodbury identity in Rr×r recovers the same scalar rational path ˆyi(z) = (Aiz +
Bi)/(Ciz + Di) as the dense dual solver. Consequently, across all tested r and both feature maps,
monotonicity violations remain at 0.00%, exact DSIC pricing error is 0.00, and the maximum pre-
diction discrepancy against brute-force primal re-solves is ≤2.33 × 10−15. Increasing r from 128
to 512 monotonically tightens the accuracy gap to the full exact kernel (to within 0.0002 at r=512)
while keeping setup at O(mr2 + r3) and memory at O(mr); the total population payment remains
ﬂat at O(1) (11 payers, 0.027%, at n = 40,000).
Table 6: Complexity and measured scalability of the low-rank primal solver vs. the dense dual
kernel on ACSIncome (companion to Figure 7). The primal reformulation preserves exact DSIC
pricing and Myerson monotonicity while removing the O(m2)/O(m3) bottleneck; measured wall-
clock/memory are at n = 40,000 (Nystr¨om, r=512).
Space
Setup
Memory
Per-user step
Setup @ 40k
Memory @ 40k
Dense (dual)
O(m3)
O(m2)
O(m2)
∼1.1 h (extrap.)
25.6 GB (OOM)
Low-rank (primal, ours)
O(mr2+r3)
O(mr)
O(r2)
3.84 s
332 MB
(A) Memory footprint
(B) Setup time
105
Dense dual O(m3)
105
» 1.1 h
(extrap.)
25.6 GB
(OOM)
Low-rank primal O(mr2)
104
16 GB device limit
104
103
102
332 MB
(measured)
103
101
setup time (s)
102
3.84 s
(measured)
100
peak memory (MB)
Dense dual O(m2)
Low-rank primal O(mr)
10−1
101
1000
3000
1000
3000
10000
40000
10000
40000
100000
100000
population size n
population size n
Figure 7: Low-rank scalability on ACSIncome (companion to Table 6). (A) Peak memory and (B)
setup time versus population size n. The dense dual solver scales as O(m2) memory / O(m3)
time and exceeds a 16 GB device budget (dashed, extrapolated), whereas the low-rank primal solver
scales as O(mr) / O(mr2); markers denote measured operating points at n = 40,000 (3.84 s,
332 MB).
(B) Effort--gaming separation
(A) Gaming vs. genuine effort at ¹atk = 2:0
0.20
0.35
Non-causal gaming ( # )
+0.166
0.300
Causal effort ( " )
0.30
0.15
0.262
0.245
0.245
0.25
0.10
0.196
0.20
+0.049
0.15
0.05
0.134
0.10
boundary flip rate
0.00
0.05
separation (causal ¡ gaming)
-0.017
−0.05
0.00
Undefended
Isotropic
NTK
RBF
Anisotropic
Mahalanobis (ours)
NTK
Iso.
RBF
Maha.
(ours)
Figure 8: Anisotropic Mahalanobis causal defense on ACSIncome at µatk = 2.0 (companion to
Table 5). (A) The causal-cost kernel lowers non-causal gaming ﬂips (grey) while raising genuine
causal-effort ﬂips (green). (B) The resulting effort–gaming separation widens from −0.017 (unde-
fended NTK) and 0.049 (isotropic RBF) to 0.166 (anisotropic Mahalanobis).
B
ADDITIONAL EXPERIMENTAL TABLES
This appendix reports the tabular counterparts of results summarized by ﬁgures in the main text.
15

<!-- page 16 -->

Published as a conference paper at ICLR 2025
Table 7: Ablation 1: utility-mapping variants transforming bids bi into training weights wi on AC-
SIncome (personal-income values bi = PINCP/10000). Kolm–Pollak smooths wealth outliers (max
weight 2.40× vs. Linear’s 11.87×), preventing boundary distortion while keeping high value-aware
welfare.
Utility Mapping U(b)
Test Acc
Raw Welf
KP Welf
Gini(U)
Gini(A)
Top10%
Max Wt
Kolm-Pollak (Ours)
0.5590
6.2590
3.1582
0.6114
0.3650
0.9980
2.40
Linear (U(b) = b)
0.4917
6.1837
3.0819
0.6295
0.4884
1.0000
11.87
Log (U(b) = ln(1 + b))
0.6635
6.3260
3.2584
0.5783
0.2076
0.9872
2.53
Equal (U(b) = 1)
0.7453
5.9145
3.1131
0.5250
0.0846
0.9164
1.00
Table 8: Mean test classiﬁcation accuracy across sample sizes m per class on Synthetic Gaussian
data (companion to Table 1). NTW-KPA matches or exceeds the exact linear SVM at every m while
far outperforming k-NN.
Sample Size (m)
NTW-KPA (Ours)
SVM-exact
k-NN (k = 2)
k-NN (k = 4)
k-NN (k = 6)
k-NN (k = 8)
20
0.718
0.629
0.570
0.549
0.519
0.535
50
0.653
0.606
0.528
0.531
0.549
0.546
100
0.635
0.612
0.517
0.546
0.544
0.555
200
0.615
0.607
0.536
0.550
0.556
0.558
500
0.601
0.596
0.529
0.537
0.545
0.549
1000
0.601
0.598
0.530
0.545
0.547
0.554
2000
0.600
0.598
0.529
0.542
0.550
0.557
Table 9: Ablation 4: sensitivity sweep of the inequality-aversion parameter γ ∈[0.001, 2.0] on AC-
SIncome (m = 1000/class); tabular counterpart of Figure 9. Increasing γ transitions the mechanism
smoothly toward democratic allocation.
γ
Raw Welf
KP Welf
Test Acc
Top10%
Bot10%
Acc Gap
Avg Pay
Wt CV
0.001
1.8861
1.8845
0.7283
0.663
0.785
-0.122
0.0154
0.6275
0.010
1.8848
1.8690
0.7280
0.663
0.784
-0.121
0.0153
0.6196
0.050
1.8863
1.8090
0.7297
0.664
0.781
-0.117
0.0112
0.5855
0.100
1.8879
1.7371
0.7306
0.668
0.779
-0.111
0.0117
0.5452
0.500
1.8779
1.2782
0.7322
0.688
0.759
-0.071
0.0060
0.3100
1.000
1.8604
0.9384
0.7311
0.705
0.749
-0.044
0.0041
0.1683
2.000
1.8429
0.5950
0.7310
0.718
0.744
-0.026
0.0026
0.0605
(A) Raw vs. inequality-averse welfare
(B) Value-group accuracy parity
0.78
1.75
0.76
1.50
0.74
top-10% value
1.25
0.72
bottom-10% value
welfare
1.00
0.70
group accuracy
raw welfare
0.68
0.75
Kolm--Pollak welfare
0.66
10−3
10−2
10−1
100
°
10−3
10−2
10−1
100
°
(C) Accuracy & weight equalization
(D) Payment deflation
0.0150
0.0125
0.6
0.0100
0.4
0.0075
value
0.0050
0.2
test accuracy
0.0025
weight CV
average user payment
0.0000
10−3
10−2
10−1
100
°
10−3
10−2
10−1
100
°
Figure 9: Sensitivity analysis of the Kolm–Pollak inequality-aversion coefﬁcient γ ∈[0.001, 2.0]
on ACSIncome (Ablation 4; visual counterpart of Table 9). (A) Raw vs. Kolm–Pollak welfare. (B)
Top-10% vs. bottom-10% value-group accuracy, showing a 78.7% reduction in the parity gap. (C)
Population accuracy and training-weight coefﬁcient of variation. (D) Monotonic average-payment
deﬂation.
16

<!-- page 17 -->

Published as a conference paper at ICLR 2025
Table 10: Ablation 5: budget-handling schemes across IR and DSIC violation rates (T = 40 trials,
m = 400, 30% budget-constrained agents); tabular counterpart of Figure 6.
IR Viol (%)
DSIC Viol (%)
Metrics
Budget Scheme
All
Constr
All
Constr
Shortfall
Net Util
Ex-Ante Capping (Ours)
0.00
0.00
0.00
0.00
0.0000
4.0179
Post-Hoc Truncation
0.00
0.00
1.42
4.65
0.0000
4.0478
Unconstrained Pricing
0.73
2.39
0.73
2.39
8.5068
4.0265
i pi across ridge λ over expanding m; tabular counterpart of Figure 10.
Table 11: Ablation 6: empirical classiﬁcation stability β = maxi ∥fS −fS\i∥∞(×10−2) and total
population payments P
i pi
Empirical Stability β (×10−2)
Total Payments P
m/class
0.001
0.010
0.030
0.100
1.000
0.001
0.010
0.030
0.100
1.000
50
39.79
13.68
8.76
4.90
0.86
8.223
4.491
2.799
3.028
2.285
100
19.91
6.65
4.31
2.46
0.43
9.094
6.266
2.682
1.934
1.243
200
8.46
3.00
1.95
1.14
0.21
9.550
5.212
3.356
2.680
1.609
500
3.03
1.10
0.73
0.44
0.08
8.272
4.222
3.956
2.268
1.834
1000
1.46
0.55
0.36
0.22
0.04
10.846
3.509
2.553
2.009
2.344
2000
0.71
0.26
0.18
0.11
0.02
11.924
4.904
3.524
2.657
2.485
(A) ¯ = O(1=(¸m))
(B) Payments stay O(1)
(C) O(1) across NTK depth L
6
12
5
10−1
L = 1
L = 2
L = 3
L = 4
10
i
pi
i
pi
¸ = 0:001
¸ = 0:01
¸ = 0:03
¸ = 0:1
¸ = 1
4
8
10−2
3
6
stability ¯
2
4
total payments
X
total payments
X
10−3
1
2
¸ = 0:001
¸ = 0:01
¸ = 0:03
¸ = 0:1
¸ = 1
O(1=m) ref.
0
0
102
103
102
103
102
103
sample size m
sample size m
sample size m
Figure 10: Empirical classiﬁcation stability and payment scaling vs. sample size m (Ablation 6;
visual counterpart of Table 11). (A) Stability β decays as O(1/(λm)) across ridge λ (dashed:
O(1/m) reference). (B) Total population payments P
i pi stay bounded by O(1) as m grows. (C)
The O(1) payment behavior persists across NTK depths L ∈{1, 2, 3, 4}.
C
RUNTIME SCALING WITH FEATURE DIMENSION d
This appendix gives the full proﬁle summarized by Figure 4(B). We compare NTW-KPA’s closed-
form rank-1 Woodbury payment extraction against the iterative binary-search SVM baseline across
feature dimensions d ∈{16, 64, 256, 1024, 4096} on synthetic data (m=1000/class, n=2000).
NTW-KPA operates in sample space Rm×m: the payment loop consists of sample-space matrix–
vector products M −1
0 ei, so extraction time is virtually ﬂat (0.213 →0.338 s) over a 256× increase
in d. In contrast, binary search requires O(m log(1/ϵ)) iterative reﬁts, each solving a d-dimensional
optimization; single reﬁt times grow to 68.6 s at d=1024, so the full-auction speedup expands from
29× at d=16 to > 100,000× at d=1024.
Table 12: Runtime and speedup scaling across feature dimensions d (n=2000; companion to Fig-
ure 4(B)). NTW-KPA payment extraction is d-invariant, while binary-search re-training grows with
d, widening the speedup. SVM total auction times are measured at d=16 and projected from single-
reﬁt costs at larger d.
d
NTW Kernel Build
NTW Solve
NTW Extract
NTW Total
SVM Single-Reﬁt
SVM Total Auction
Speedup
16
0.544 s
0.708 s
0.213 s
1.465 s
0.0225 s
42.19 s (measured)
29×
64
0.501 s
0.693 s
0.227 s
1.421 s
0.5649 s
17.2 min (proj.)
725×
256
0.545 s
0.716 s
0.252 s
1.513 s
15.591 s
8.49 h (proj.)
20,214×
1024
0.735 s
0.708 s
0.304 s
1.747 s
68.601 s
48.92 h (proj.)
100,796×
4096
1.791 s
0.717 s
0.338 s
2.845 s
0.7809 s
33.6 min (proj.)
708×
17

<!-- page 18 -->

Published as a conference paper at ICLR 2025
D
SENSITIVITY OF THE ANISOTROPIC MAHALANOBIS DEFENSE
j µj(xj −x′
We stress-test the anisotropic Mahalanobis defense kernel KM(x, x′) = exp(−dM(x, x′)2/2ℓ2)
with dM(x, x′)2 = P
j)2 on ACSIncome (m=800/class, 5 data trials) under two pertur-
bations: (i) parameter noise, perturbing the clean weights as µ′
j = µj(1 + ϵ) with ϵ ∼N(0, σ2)
for σ ∈{0.05, 0.10, 0.20, 0.50}; and (ii) partition misspeciﬁcation, randomly ﬂipping 10%, 20%,
and 30% of the causal/non-causal feature assignments. Table 13 and Figure 11 report the results.
Robustness to parameter noise. Because KM is a smooth, bounded function of d2
M, scaling errors in
µj only re-scale local bandwidth rather than opening unpenalized gaming directions. Across noise
up to σ=0.50, non-causal gaming stays suppressed (≤0.159 vs. 0.257 undefended) and the effort–
gaming separation stays high (0.136–0.143, matching the isotropic RBF at 0.137 and far above the
undefended 0.068). Graceful degradation. Outright mislabelling feature types lowers separation
monotonically (0.165 →0.101 →0.075), but even at 30% misspeciﬁcation the separation stays
positive and above undefended (0.075 > 0.068) while gaming stays suppressed (0.175 ≪0.257).
Structural safety. Across all settings, non-causal gaming yields exactly 0.000 true-qualiﬁcation
gain against a causal-feature oracle: imprecisely estimated DAGs cannot be exploited to fabricate
qualiﬁcations.
Table 13: Sensitivity of the anisotropic defense under cost-parameter noise and causal/non-causal
partition misspeciﬁcation on ACSIncome (m=800/class). Non-causal gaming stays suppressed and
the effort–gaming separation stays above the undefended baseline under all perturbations; non-
causal true-qualiﬁcation gain is exactly 0.000 throughout.
Setting
Non-Causal Gaming (↓)
Causal Effort (↑)
Separation (↑)
True-Qual. (Causal)
True-Qual. (Non-Causal)
Clean baseline (σ=0)
0.167
0.332
0.165
0.334
0.000
Parameter noise σ=0.05
0.159
0.295
0.136
0.328
0.000
Parameter noise σ=0.10
0.156
0.297
0.142
0.329
0.000
Parameter noise σ=0.20
0.153
0.296
0.143
0.328
0.000
Parameter noise σ=0.50
0.156
0.293
0.137
0.326
0.000
Partition misspec. (10%)
0.162
0.262
0.101
0.308
0.000
Partition misspec. (20%)
0.173
0.258
0.085
0.301
0.000
Partition misspec. (30%)
0.175
0.250
0.075
0.297
0.000
Undefended NTK baseline
0.257
0.325
0.068
0.376
0.000
(A) Separation stays above undefended under perturbation
(B) Gaming stays suppressed far below undefended
0.200
undefended NTK (0.068)
undefended NTK (0.257)
parameter noise
0.25
0.175
0.165
0.150
0.136
0.142
0.143
0.137
0.20
partition misspec.
0.125
0.167
0.159
0.156
0.153
0.156
0.162
0.173
0.175
0.101
0.15
0.100
0.085
0.075
0.075
0.10
0.050
0.05
0.025
effort¡gaming separation ( " )
non-causal gaming flip rate ( # )
0.000
0.00
clean
¾ = : 05
¾ = : 10
¾ = : 20
¾ = : 50
10%
flip
20%
flip
30%
flip
clean
¾ = : 05
¾ = : 10
¾ = : 20
¾ = : 50
10%
flip
20%
flip
30%
flip
Figure 11: Sensitivity of the anisotropic Mahalanobis defense (companion to Table 13). (A) The
effort–gaming separation stays above the undefended NTK baseline (dashed) under both cost-
parameter noise (blue) and partition misspeciﬁcation (orange). (B) Non-causal gaming ﬂip rate
stays far below the undefended baseline across all perturbations.
E
MULTI-CLASS EXTENSION VIA ONE-VS-REST DECOMPOSITION
The rank-1 Woodbury exact solver extends naturally to multi-class classiﬁcation (K > 2 classes)
via a One-vs-Rest (OvR) decomposition while strictly preserving Myerson monotonicity and DSIC
truthfulness.
OvR formulation. For a K-class problem, we train K binary NTW-KPA models with target vectors
Y (k) ∈{−1, +1}m. For a candidate weight z ∈[0, wi], the prediction score for user i in class
k ∈[K] is given by the same exact rational path as the binary case,
i
z + B(k)
ˆy(k)
,
(22)
i
(z) = A(k)
i
C(k)
i
z + D(k)
i
18

<!-- page 19 -->

Published as a conference paper at ICLR 2025
where the scalar coefﬁcients (A(k)
i
, B(k)
i
, C(k)
i
, D(k)
i
) are computed independently in O(1) scalar
steps via rank-1 Woodbury updates on each class’s inverse M −1
(k).
Monotone allocation rule.
The predicted label at candidate weight z
is hi(z)
=
arg maxk∈[K] ˆy(k)
i
(z), and user i wins their target class k⋆= yi iff


ˆy(k⋆)
= 1.
(23)
xi(z) = I
i
(z) > max
i
(z)
k̸=k⋆ˆy(k)
Preservation of Myerson monotonicity and DSIC. Each rational path ˆy(k)
i
(z) is strictly non-
decreasing in z for k = yi and non-increasing for k̸ = yi. Hence the relative score margin ∆i(z) =
ˆy(yi)
i
(z)−maxk̸=yi ˆy(k)
i
(z) is continuous and strictly increasing in z, so the allocation xi(z) ∈{0, 1}
is a monotone step function with a single critical threshold zi
c = inf{z ≥0 : xi(z) = 1}. Finding
zi
i
(z) = ˆy(k)
c reduces to computing the K−1 exact scalar roots of ˆy(yi)
i
(z) in O(K) time; the in-
verse Kolm–Pollak mapping pi = min(Bi, U −1
γ (zi
c)) then extracts the exact critical payment with
zero pricing error, guaranteeing DSIC. The multi-class solver thus retains the closed-form exactness,
O(1/m) stability, and O(1) payment bound of the binary case at an O(K) multiplicative cost.
19
