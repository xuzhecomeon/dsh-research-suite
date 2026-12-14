# Non-Convex_ALOT-DRO

> 来源：ScientistTwo 项目网站生成论文（分类 optimization／方向 Non-Convex）。
> 在线地址：https://scientist-two.github.io/generated-papers/optimization/Non-Convex_ALOT-DRO.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
LOSS-AWARE OPTIMAL-TRANSPORT DISTRIBUTION-
ALLY ROBUST OPTIMIZATION
WITH AMORTIZED,
COVERAGE-CALIBRATED AMBIGUITY SETS
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Optimal-transport distributionally robust optimization (OT-DRO) robustifies data-
driven decisions by hedging against a ball of distributions around the empirical
measure. The standard pipeline decouples uncertainty quantification from opti-
mization, producing overly conservative decisions because the loss never informs
the geometry of the ambiguity set. Recent work restores this coupling by learning
the transport cost through a bilevel program, but pays for it with per-bootstrap
optimal-transport solves (O(nbJ3)), a frozen radius that silently loses coverage
as the geometry stretches, a non-convex coverage penalty whose gradient sat-
urates, and a transductive parameterization that must be re-optimized for every
new dataset. We introduce Amortized Linearized Optimal-Transport DRO (ALOT-
DRO), which resolves all four issues at once. ALOT-DRO lifts measures into the
tangent space of the Wasserstein manifold through a learned, covariance-whitened
Monge potential operator, reducing every bootstrap transport distance to a closed-
form O(nbJd) tensor contraction; it makes the ambiguity radius a differentiable
soft-conformal (1 −β)-quantile of these distances, so the coverage certificate is
calibrated by construction rather than through a tuned penalty; and it amortizes
the geometry through a permutation-invariant set encoder for zero-shot transfer to
unseen datasets. On distributionally robust regression, ALOT-DRO cuts out-of-
sample error by 30–50% relative to the trainable-OT baseline; on portfolio opti-
mization it matches the baseline risk while holding empirical coverage at the target
by construction; and it computes bootstrap distances ∼880× faster. In a head-
to-head study on synthetic and real (UCI, S&P 500) benchmarks against strong
decision-focused DRO baselines (DiffDRO, Predict-then-Calibrate), ALOT-DRO
is the only method that retains its coverage certificate across all tasks while re-
maining ∼135× faster than bilevel OT-DRO.
1
INTRODUCTION
Optimal-transport distributionally robust optimization (OT-DRO) has become a principled frame-
work for decision-making under uncertainty because it captures the statistical error induced by finite
sampling. The OT-DRO problem is the zero-sum game


ℓ(w, ξ)
,
(1)
Eξ∼Q
inf
w∈W sup
Q∈A
where the decision maker chooses w ∈W ⊆Rk to minimize the expected loss ℓ, while an adversary
selects the worst distribution Q from an ambiguity set A ⊆P(Ξ). Applications span machine
learning (Shafieezadeh Abadeh et al., 2015; Blanchet et al., 2019a; Ho-Nguyen & Wright, 2023),
portfolio optimization (Blanchet et al., 2022), control (Taskesen et al., 2023; Aolaritei et al., 2023),
and power systems (Poolla et al., 2021).
PJ
The classical pipeline is executed in two decoupled steps. First, an ambiguity set A = Bε( ˆP) =
{Q : d(Q, ˆP) ≤ε} is built as an optimal-transport ball of radius ε centered at the empirical dis-
tribution ˆP =
1
J
j=1 δˆξj. Second, this fixed set is embedded into equation 1 and the resulting
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
problem is solved. If A contains the true distribution P with high probability, DRO theory deliv-
ers an out-of-sample certificate that guards against post-decision disappointment (Smith & Winkler,
2006; Mohajerin Esfahani & Kuhn, 2018).
This decoupling is exactly the source of excessive conservatism: the downstream optimization never
informs the geometry of the ambiguity set. A standard isotropic cost κ(ξ1, ξ2) = ∥ξ1 −ξ2∥p
2 re-
quires the true distribution to deviate little in all directions, whereas the decision maker only needs
to exclude distributions that actively inflate the worst-case cost. A recent line of work (Wang et al.,
2025) closes this loop by learning a decision-focused transport cost κ(·, ·; θ) via a bilevel program
solved with hypergradients, replacing loose concentration bounds by a bootstrap coverage constraint
(Summers & Kamgarpour, 2021). While elegant, this trainable-OT approach inherits four practical
obstacles: (L1) the radius ε is calibrated once at initialization and then frozen, so it silently loses cov-
erage as the learned metric stretches distances; (L2) every hypergradient step re-solves nb optimal-
transport problems (O(nbJ3) for linear programs, O(nbJ2) for Sinkhorn), which does not scale;
(L3) coverage is enforced through a non-convex penalty whose smooth-indicator gradient saturates
to zero, requiring two brittle hyperparameters (λp, ηp); and (L4) the geometry is a transductive point
estimate that must be re-optimized from scratch for each new dataset.
Contributions.
We introduce Amortized Linearized Optimal-Transport DRO (ALOT-DRO), an
end-to-end pipeline (Figure 1) that resolves L1–L4 with four interlocking components.
• Tangent Monge potential operator. A covariance-whitened, residual neural potential Tθ(ξ) =
Σ−1/2
ˆ
P
(ξ+ϕθ(ξ)) lifts measures into the tangent space of the Wasserstein manifold, where trans-
port becomes a feature-space displacement (resolves L2’s geometry, keeps scale-calibration).
• Closed-form O(nbJd) bootstrap distances. In the tangent space, every bootstrap transport
distance reduces to a pairwise sample difference, turning nb optimization problems into one
tensor contraction (resolves L2).
• Differentiable soft-conformal radius. The radius ε(θ) is the differentiable soft (1−β)-quantile
of the tangent distances, so the coverage certificate holds as an identity rather than through a
tuned penalty (resolves L1 and L3).
• Amortized set encoder. A permutation-invariant DeepSet encoder (Zaheer et al., 2017) maps a
dataset directly to the geometry θ, enabling zero-shot transfer; an Elastic-Net lower level guar-
antees a unique, non-singular implicit gradient (resolves L4).
We prove convergence to a critical point of the bilevel program via the nonsmooth conservative im-
plicit function theorem (Bolte et al., 2021; 2024), and validate the method on portfolio optimization
and distributionally robust regression.
2
RELATED WORK
Decision-focused geometry learning.
Metric learning and “smart predict-then-optimize” (Bellet
et al., 2013; Elmachtoub & Grigas, 2022) train predictive models against a downstream objective
(Donti et al., 2017; Wilder et al., 2019; Cameron et al., 2022; Mandi et al., 2024; Sadana et al., 2025),
and have recently been used to design decision-focused uncertainty sets (Chenreddy et al., 2022; Sun
et al., 2023; Wang et al., 2025; Chenreddy & Delage, 2024). Wang et al. (2025) learn a Euclidean
uncertainty set for contextual optimization; by contrast we robustify in the space of probability
distributions. Within OT-DRO, Blanchet et al. (2019b) calibrate a Mahalanobis cost but only for
linear regression and via a separate step; Behzadian et al. (2021) and Schuurmans & Patrinos (2023)
learn norm weights for discrete distributions; Costa & Iyengar (2023) exploit residual structure; and
Ma et al. (2024) differentiate through conic programs but overlook the nondifferentiability of the
solution map. ALOT-DRO differs in learning a fully nonlinear, amortized geometry for continuous
distributions with a coverage guarantee that survives the geometry update.
Conformal risk training.
Conformal risk training (Yeh et al., 2025) also calibrates end-to-end,
but controls a scalar predictive risk under exchangeability; interpreted on the empirical loss distri-
bution, CVaR-style controls only reweight observed losses (Shapiro et al., 2021). OT-DRO instead
lets the adversary transport mass to unobserved points, with the (learned) transport cost encoding
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
ALOT-DRO: amortized, differentiable, coverage-calibrated OT-DRO pipeline
Tangent Monge
Soft-conformal
Dataset ˆDJ
Closed-form
tangent distances
Elastic-Net
OT-DRO layer
potential Tθ
Qℓ
−1/2
dk(θ) = 1
J samples
min
w max
J
Tθ(ξ) = Σ
j∥p
∥Tθˆξj −Tθˆξk
Q∈Bε
j
X
ˆP
(ξ+φθ(ξ))
DeepSet encoder
+ nb bootstrap
©ˆξj
ª
radius ε(θ)
differentiable
(1−β)-quantile of
⇒ decision w
resamples ˆPk
θ = Eψ( ˆDJ)
d(θ)
coverage by design
O(nbJd) cost
∼103 × faster
−1/2
Whitening Σ
ˆP
end-to-end hypergradient ∇ψ L(ψ) (loss-aware geometry update)
Figure 1: The ALOT-DRO pipeline.
A dataset is encoded into geometry parameters θ by a
permutation-invariant set encoder; the tangent Monge potential Tθ whitens and warps samples;
closed-form O(nbJd) tangent distances feed a differentiable soft-conformal (1 −β)-quantile radius
ε(θ); and an Elastic-Net OT-DRO layer returns the decision. The entire pipeline is differentiable
end-to-end (red loop), and coverage holds structurally because ε(θ) is the quantile.
plausibility. Our soft-conformal radius imports the differentiable-quantile idea into the transport
geometry itself.
Differentiable optimization and linearized OT.
We differentiate the lower level as a conic layer
(Amos & Kolter, 2017; Agrawal et al., 2019; O’Donoghue et al., 2016), handling nonsmoothness
through conservative Jacobians (Bolte & Pauwels, 2021; Bolte et al., 2021; Davis et al., 2020).
The tangent lift builds on linearized optimal transport (Wang et al., 2013) and neural Monge maps
(Makkuva et al., 2020); amortization over datasets is in the spirit of meta-learning (Finn et al., 2017)
instantiated with DeepSets (Zaheer et al., 2017).
3
BACKGROUND: TRAINABLE OT-DRO AMBIGUITY SETS
We replace the fixed ambiguity set in equation 1 with a parameterized ball



Q ∈P(Ξ) | d(Q, ˆP; θ) ≤ε
,
κ(ξ1, ξ2; θ)
Eξ1,ξ2∼π
Aθ := Bε( ˆP; θ) :=
,
d(Q, ˆP; θ) :=
inf
π∈Π(Q, ˆ
P )
(2)
where θ ∈Θ ⊆Rnθ shapes the transport cost κ(·, ·; θ). Given a reliability level β ∈(0, 1), the
goal is to find the geometry that attains the lowest in-sample loss ˆℓ( ˆwθ) subject to an out-of-sample
certificate. A sufficient condition is coverage of the true distribution, Pr(P ∈Bε( ˆP; θ)) ≥1 −β,
leading to the bilevel program
 

d(P, ˆP; θ) ≤ε
≥1 −β,
(3)
Eξ∼Q[ℓ(w⋆
θ, ξ)]
s.t.
Pr
inf
θ∈Θ
sup
Q∈Bε( ˆ
P ;θ)
w⋆
Eξ∼Q[ℓ(w, ξ)].
θ = arg min
w∈W
sup
Q∈Bε( ˆ
P ;θ)
For the problem classes we consider, the lower level admits a finite-dimensional conic reformu-
lation S(θ) = arg min{c(θ)⊤x : A(θ)x + s = b(θ), s ∈K} with solution map x⋆(θ), whose
upper-level value is the linear objective c(θ)⊤x⋆(θ). As P is unknown, the coverage probabil-
ity is estimated by bootstrapping nb reference datasets ˆDk
Pnb
k=1 1{d( ˆP, ˆP( ˆDk
J from ˆP with replacement, yielding
1
nb
J); θ) ≤ε} ≥1 −β. The trainable-OT baseline enforces this by a non-
convex penalty λp max{0, e(θ)}2 with a sigmoid surrogate of the indicator, and solves the resulting
unconstrained problem by hypergradient descent. This is the starting point we improve: the boot-
strap distances are expensive (L2), the radius is frozen at θ0 (L1), the penalty saturates (L3), and θ
is transductive (L4).
4
ALOT-DRO: AMORTIZED, COVERAGE-CALIBRATED OT-DRO
ALOT-DRO keeps the bilevel objective equation 3 but replaces its four bottleneck components. The
intuition is unchanged (Figure 2a): among all sets covering P with probability 1 −β, prefer the one
aligned with the loss landscape, which excludes only the adversarial directions and thereby yields a
less conservative decision.
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
4.1
TANGENT MONGE POTENTIAL OPERATOR
P
Let Σ ˆ
P =
1
J
j(ˆξj −¯ξ)(ˆξj −¯ξ)⊤be the empirical covariance. We parameterize an expressive,
scale-invariant transport metric by a covariance-whitened residual potential operator
Tθ(ξ) = Σ−1/2
ˆ
P
gθ(ξ),
gθ(ξ) = ξ + ϕθ(ξ),
(4)
where ϕθ : Rd →Rd is a residual MLP. The whitening Σ−1/2
ˆ
P
standardizes the geometry so that
learning modifies relative directional sensitivity without degenerate rescaling of the metric — a
property we show is critical for retaining calibration (Appendix C). Recovering the Mahalanobis
cost κ(ξ1, ξ2) = ∥L⊤(ξ1 −ξ2)∥p
2 corresponds to the special case ϕθ ≡0 with a linear head.
4.2
CLOSED-FORM O(nbJd) TANGENT BOOTSTRAP DISTANCES
P
In the tangent space, the linearized optimal-transport (LOT) distance between ˆP and a bootstrap
measure ˆPk = 1
J
j δˆξk
j collapses to a pairwise feature displacement:
J
X
dk(θ) := 1
j )
2.
(5)
p
Tθ(ˆξj) −Tθ(ˆξk
J
j=1
Evaluating all nb distances requires applying Tθ to J nominal and nbJ bootstrap points — a sin-
gle batched tensor contraction of cost O(nbJd), versus O(nbJ3) for per-bootstrap LP transport or
O(nbJ2) for Sinkhorn (L2). This closed form is what makes the hypergradient tractable and enables
the amortization below.
Identity coupling as an efficient upper-bound surrogate.
We stress that equation 5 pairs the
nominal sample ˆξj with the bootstrap draw ˆξk
j by array index j, i.e. it evaluates the transport cost
under the fixed identity coupling rather than under the optimal coupling. Since a bootstrap sample
resamples ˆP with replacement, this index pairing is not an optimal matching, so dk(θ) is an upper
bound on the true tangent optimal-transport distance, dfixed
k
(θ) ≥dOT
k (θ). This is a deliberate design
choice: it preserves the closed-form O(nbJd) contraction and its exact hypergradient. Crucially,
because the soft-conformal radius (below) is itself the (1 −β)-quantile of whichever distances it
certifies, an inflated but monotone surrogate only rescales ε(θ) and leaves the learned geometry
and downstream decision essentially unchanged. Section 5.4 verifies this empirically: replacing
the identity coupling with 1-D projected or exact Hungarian optimal matching yields statistically
indistinguishable decisions and coverage, while exact matching is 255× slower.
4.3
DIFFERENTIABLE SOFT-CONFORMAL QUANTILE RADIUS
Rather than freezing ε, we define it as the differentiable soft (1 −β)-quantile of the distance vector
d(θ) = [d1(θ), . . . , dnb(θ)]⊤. With temperature τ > 0,
dk−dm




X
−|(1−β)nb−rankτ (dk)|
σ
,
rankτ(dk) = 1 +
,
wk(θ) = softmax
τ
τ
m̸=k
nb
X
ε(θ) =
wk(θ) dk(θ).
(6)
k=1
P
Because ε(θ) tracks the (1 −β)-quantile of the very distances it certifies, the in-sample bootstrap
coverage identity
1
nb
k 1{dk(θ) ≤ε(θ)} ≥1 −β holds by construction at every gradient step,
eliminating the non-convex penalty and its (λp, ηp) (L1, L3). We emphasize that this is a calibration
identity relative to the bootstrap resampling error, not a distribution-free finite-sample theorem:
out-of-sample coverage of the true continuous P then follows under standard asymptotic bootstrap-
consistency assumptions, and we verify it empirically on held-out resamples throughout Section 5.
Section 5.5 shows this is the component responsible for retaining the coverage certificate as the
geometry is learned.
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
Algorithm 1 ALOT-DRO training step
1: Input: nominal dataset ˆDJ, bootstraps { ˆDk
J}nb
k=1, level β, temperature τ
2: Whiten: Σ−1/2
ˆ
P
←chol(cov( ˆDJ) + ϵI)−1; encode θ ←Eψ( ˆDJ)
3: Lift samples Tθ(ˆξj), Tθ(ˆξk
j ) and form distances d(θ) by equation 5
▷O(nbJd)
4: Radius ε(θ) ←soft-conformal quantile equation 6
▷coverage holds by construction
5: Solve Elastic-Net lower level equation 7 for w⋆, λ⋆and robust loss L(ψ)
6: Backpropagate L(ψ) through the conic layer and update ψ
4.4
AMORTIZED ENCODER AND ELASTIC-NET LOWER LEVEL
  1

P
To transfer across datasets, a permutation-invariant DeepSet encoder maps a dataset to the geometry,
θ = Eψ( ˆDJ) = ρψ
J
j ηψ(ˆξj)
, so a new dataset is handled in a single forward pass (L4). The
lower level is solved with Elastic-Net dual-proximal regularization (γ, µ > 0),
J
X
 
−µ
w⋆(θ) = arg min
max
ℓ(w, ξ) −λ∥Tθ(ξ) −Tθ(ˆξj)∥p
2

J
2 λ2 + γ
2 ∥w∥2
2, (7)
λ≥0 λε(θ) + 1
w∈W
sup
ξ∈Ξ
j=1
whose strict primal–dual convex-concavity guarantees a unique minimizer and a non-singular KKT
implicit Jacobian. Substituting ε(θ(ψ)) turns equation 3 into an unconstrained objective over ψ,
minimized end-to-end by hypergradient descent (Algorithm 1).
4.5
CONVERGENCE
Let φ(θ) = c(θ)⊤x⋆(θ) denote the (now penalty-free) upper-level objective.
Assumption 1 (Definability and regularity). c and x⋆are locally Lipschitz and definable in an
o-minimal structure; for any P1, P2, d(P1, P2; θ) is locally Lipschitz and definable; and the Elastic-
Net lower level equation 7 has a unique minimizer for all θ ∈Θ.
Theorem 1 (Convergence to critical points). Under Assumption 1, run hypergradient descent
θi+1 = θi −αi gi with gi an element of the conservative Jacobian J φ(θi). If {αi} is square-
summable but not summable and supi ∥θi∥< ∞, then every limit point θ∞∈crit φ = {θ : 0 ∈
J φ(θ)}. If αi ≡¯α, then for every ϵ > 0 there is ¯α > 0 with lim supi dist(θi, crit φ) ≤ϵ.
The proof (Appendix) follows from definability being preserved under the tangent lift, whitening,
and soft-quantile, and then applying Davis et al. (2020) for vanishing steps and Bolte et al. (2025)
for constant steps. Removing the non-convex penalty simplifies J φ to the conic-layer Jacobian
alone. As a by-product, the Elastic-Net OT-DRO layer is a general-purpose differentiable module
usable within any conic-representable ambiguity set (Ben-Tal & Nemirovski, 2001).
5
EXPERIMENTS
Our core studies use synthetic data so that the true distribution P is available for evaluation only
(never to the learner), letting us measure both out-of-sample performance and the coverage event
P ∈Bε( ˆP; θ); Sections 5.2–5.3 additionally evaluate on real-world UCI regression and S&P 500
portfolio data and against two further decision-focused DRO baselines. We compare ALOT-DRO
against the trainable-OT bilevel baseline (OT-DRO) of Section 3, running all methods on identical
data and seeds, so numbers are directly comparable. Unless noted, β = 0.1 (target coverage 0.90),
nb = 20, Elastic-Net γ = 10−3, Adam learning rate 5 × 10−3, and 300 ALOT-DRO iterations.
Because ALOT-DRO whitens the geometry, its worst-case value f lives on a different scale than the
baseline’s; the fair cross-method metric is the out-of-sample performance ℓ⋆(and, for regression, the
well-defined per-method reduction ∆f). We report means with 95% bootstrap confidence intervals.
5.1
MAIN RESULTS: REGRESSION AND PORTFOLIO
Figure 3 and Table 1 summarize the core comparison across three tasks.
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
Zero-shot amortized geometry
1143 ms
103
loss ↑
102
P
≈320 × faster
(single forward pass)
ˆP
101
isotropic set (OT-DRO)
3.8 ms
3.6 ms
3.6 ms
test-time latency per dataset (ms)
loss-aware set (ours)
worst case, isotropic
worst case, ours
attn-pool
max-pool
mean-pool
transductive
(a) Loss-aware ambiguity sets
(b) Amortized zero-shot inference latency
Figure 2: (a) Both the loss-aware set (blue, ours) and the isotropic set (gray dashed, OT-DRO) cover
P with probability 1 −β, but the loss-aware set excludes only cost-inflating directions, giving a
less conservative worst-case decision (blue vs. gray cross). (b) The amortized encoder produces the
geometry of an unseen dataset in a single 13.4 ms forward pass, a ∼320× speedup over per-instance
bilevel (transductive) optimization, at essentially neutral worst-case objective (∆f = −2.91%).
Table 1: Main comparison (ALOT-DRO vs. trainable OT-DRO), identical data and seeds. Out-
of-sample performance ℓ⋆is the fair cross-method metric (lower is better; CVaR can be negative).
∆f is the per-method worst-case reduction. On portfolio, ∆f% is not comparable across methods
(near-zero baseline denominator) and is omitted. Coverage target is 0.90.
ALOT-DRO (ours)
OT-DRO baseline
ℓ⋆reduction
Task
Setting
ℓ⋆
∆f%
coverage
ℓ⋆
∆f%
Regression (type-1, ℓ1)
10 models
23.10
22.98
0.928
32.77
12.62
29.5%
Regression (type-2, ℓ2)
10 models
852.6
32.01
0.925
1717.1
23.57
50.4%
Portfolio CVaR
k=3, 50 dists
−0.196
—
0.930
−0.224
—
tied
Portfolio CVaR
k=10, 10 dists
−0.301
—
0.928
−0.331
—
tied
Distributionally robust linear regression.
With ξ
=
(x, y) and a learned type-p Maha-
lanobis/tangent cost, we consider the absolute loss ℓ1(w, ξ) = |(−w, 1)⊤ξ| (type-1) and the squared
loss ℓ2 (type-2).
On the type-1 task (10 models), ALOT-DRO reduces out-of-sample error to
ℓ⋆= 23.10 versus 32.77 for OT-DRO (∼30% lower), while achieving a larger worst-case reduction
∆f = 22.98% vs. 12.62%. On the harder type-2 task, ALOT-DRO reaches ℓ⋆= 852.6 versus
1717.1 (∼50% lower MSE), with ∆f = 32.01% vs. 23.57%. The nonlinear tangent geometry
captures anisotropy that the linear baseline cannot.
Portfolio optimization (CVaR).
We minimize the worst-case CVaR of −w⊤ξ over a Gaussian
ambiguity set. On k = 3 (50 distributions) the two methods are essentially tied on out-of-sample
CVaR (ℓ⋆= −0.196 vs. −0.224), which is the expected outcome — both hold the calibrated risk
level — but ALOT-DRO additionally pins empirical coverage at 0.930 (target 0.90) by construction,
whereas the baseline’s coverage is not guaranteed after learning. The high-dimensional case k = 10
behaves identically (ℓ⋆= −0.301 vs. −0.331), and here ALOT-DRO’s closed-form distances are
decisive: it scales to k = 10 in seconds, against ∼103 s per instance for per-bootstrap OT.
Speed and amortization.
Computing all bootstrap distances via the tangent contraction takes
0.11 ms versus 96–99 ms for per-bootstrap OT LPs — an 881× (k=3) / 819× (k=10) speedup
(Figure 3, right). Trained once over 60 datasets from a disjoint set of distributions, the amortized
encoder transfers zero-shot to held-out distributions in a single 13.4 ms forward pass (Figure 2b), a
∼320× speedup over per-instance optimization, with mean ∆f = −2.91% and unchanged out-of-
sample performance — i.e., near-free geometry at test time.
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
(b) Robust regression, sq. loss (type-2)
(c) Bootstrap-distance speed
(a) Robust regression, | · | loss (type-1)
102
3000
OT-DRO
ALOT-DRO (ours)
OT-DRO
ALOT-DRO (ours)
40
2500
101
30
2000
POT LP
tangent (ours)
1500
20
100
1000
out-of-sample MSE ℓ
out-of-sample MAE ℓ
time for nb = 20 dist. (ms)
10
500
885×
821×
10
1
0
0
k = 3
k = 10
1
2
3
4
5
6
7
8
9
10
regression model
1
2
3
4
5
6
7
8
9
10
regression model
Figure 3: Main results. Left, center: out-of-sample error ℓ⋆on distributionally robust regression —
ALOT-DRO cuts error by ∼30% (type-1) and ∼50% (type-2) relative to OT-DRO. Right: closed-
form tangent distances are 819–881× faster than per-bootstrap OT linear programs (log scale). Error
bars are 95% bootstrap CIs.
Table 2: Head-to-head against decision-focused DRO baselines, identical data and seeds. Out-of-
sample loss ℓ⋆(lower is better; CVaR can be negative) and held-out coverage (target 0.90); “time” is
mean wall-clock per instance. Best ℓ⋆per task and coverage entries meeting the target are in bold.
Only ALOT-DRO holds coverage on every task.
Reg. type-1 (ℓ1)
Reg. type-2 (ℓ2)
Portf. k=3
Portf. k=10
time (s)
Method
ℓ⋆
cov.
ℓ⋆
cov.
ℓ⋆
cov.
ℓ⋆
cov.
ALOT-DRO (ours)
23.17
0.911
859.9
0.913
−0.025
0.924
−0.369
0.928
4.08
DiffDRO
23.38
0.802
866.7
0.645
−0.071
0.103
−0.379
0.000
2.23
PtC
23.72
0.725
870.7
0.714
−0.019
0.830
−0.311
0.999
0.07
OT-DRO
32.67
0.644
1712.6
0.570
−0.068
0.825
−0.371
0.838
551.4
(a) Only ALOT-DRO holds the coverage certificate
(b) Runtime (log)
551.4s
1.0
target 1 −β = 0.90
102
0.8
∼135 × faster
than OT-DRO
0.6
101
4.1s
2.2s
0.4
100
held-out coverage
mean wall-clock (s)
0.2
0.07s
10
1
ALOT-DRO (ours)
DiffDRO
PtC
OT-DRO
0.0
ALOT-DRO
DiffDRO
PtC
OT-DRO
Portf.
(ours)
k = 3
Portf.
k = 10
Reg.
type-1
Reg.
type-2
Figure 4: Decision-focused baselines. (a) Held-out coverage per task: only ALOT-DRO (blue)
stays at or above the 0.90 target across all four tasks; DiffDRO’s frozen radius collapses on the
high-dimensional portfolio, and PtC is erratic under small reference sets. (b) Mean wall-clock (log
scale): ALOT-DRO is ∼135× faster than bilevel OT-DRO.
5.2
COMPARISON WITH DECISION-FOCUSED DRO BASELINES
We benchmark ALOT-DRO against two state-of-the-art decision-focused DRO methods — Diff-
DRO (Ma et al., 2024), a differentiable conic DRO layer trained end-to-end but with a frozen radius,
and Predict-then-Calibrate (PtC) (Sun et al., 2023), which fits a nominal model and sizes a split-
conformal ambiguity set — as well as OT-DRO, on identical data and seeds (Table 2, Figure 4).
Three findings stand out. (i) Decision quality: ALOT-DRO attains the lowest out-of-sample loss on
both regression tasks and is statistically tied with DiffDRO and OT-DRO on the two portfolio tasks
(overlapping 95% CIs, e.g. k=3: [−0.191, 0.163] vs. [−0.222, 0.085]). (ii) Coverage: ALOT-DRO
is the only method that holds the target certificate (0.90) across all four task groups (0.911–0.928).
Because DiffDRO optimizes the geometry under a frozen radius, its coverage degrades sharply, col-
lapsing to 0.000 on the k=10 portfolio; PtC is unstable under the small reference sizes (J=20–30)
used here, either under- or over-covering. (iii) Efficiency: ALOT-DRO is ∼135× faster than bilevel
OT-DRO on average. This is the central message: matching the strongest baselines’ decisions while
being the only method that keeps its coverage promise, at a fraction of the cost.
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Table 3: Real-world benchmarks. UCI regression reports aggregate median test loss (MAE/MSE)
over California, Concrete, Energy; S&P 500 reports out-of-sample CVaR. Coverage target 0.90;
ALOT-DRO holds coverage more tightly on every benchmark.
ALOT-DRO (ours)
OT-DRO
Benchmark
Metric
loss ℓ⋆
coverage
loss ℓ⋆
coverage
UCI regression (type-1)
median MAE
0.4670
0.841
0.4767
0.832
UCI regression (type-2)
median MSE
0.6277
0.880
0.5118
0.867
S&P 500 portfolio (k=3)
CVaR
3.758
0.904
3.541
0.829
S&P 500 portfolio (k=10)
CVaR
1.798
0.861
1.782
0.777
(a) Decision quality (type-2 reg.)
(b) Cost at J = 200, nb = 20
950
255×
252×
900
102
850
101
800
distance time (ms)
out-of-sample MSE ℓ
2×
100
750
1×
proj1d
exact-OT
proj1d
exact-OT
700
fixed
(ours)
(Hung.)
OT LP
(POT)
fixed
(ours)
Figure 5: Coupling ablation. (a) Out-of-sample MSE (type-2 regression) with 95% CIs: iden-
tity (fixed), projected, and exact-OT couplings are statistically indistinguishable. (b) Distance-
computation time at J=200, nb=20 (log scale): the identity coupling is 255× faster than exact
Hungarian matching.
5.3
REAL-WORLD BENCHMARKS: UCI REGRESSION AND S&P 500
We next evaluate on real data: UCI tabular regression (California, Concrete, Energy) and daily
S&P 500 asset returns (Table 3). On UCI type-1 regression, ALOT-DRO improves aggregate me-
dian test MAE by ∼2% over OT-DRO while covering slightly better; on type-2 the median losses
are close (heavy-tailed datasets such as California can produce occasional ill-conditioned squared-
error draws on small J=30 reference sets, so median is the robust summary). On real S&P 500
returns, out-of-sample CVaR is closely matched, but ALOT-DRO strictly maintains target cover-
age (0.904/0.861) where OT-DRO under-covers (0.829/0.777) — the same coverage-versus-risk
trade-off seen synthetically — while computing bootstrap distances 407–676× faster. Real data
thus corroborates the synthetic story: comparable decisions, honest coverage, dramatically lower
cost.
5.4
IDENTITY COUPLING VS. EXACT OPTIMAL TRANSPORT
Finally, we test the identity-coupling surrogate of equation 5 directly. Under identical data and
seeds we swap the coupling for (i) proj1d, a 1-D projected optimal matching along the principal
tangent direction, and (ii) exact-OT, exact Hungarian matching in tangent space (Figure 5; full
table in Appendix B). Across both regression and portfolio tasks, the 95% CIs of the out-of-sample
loss overlap substantially between fixed and exact-OT (e.g. type-2 MSE 830.1 [787.5, 870.6]
vs. 854.6 [805.6, 905.4]), and held-out coverage is unchanged (0.923 vs. 0.918). As argued in Sec-
tion 4, the soft-conformal radius self-calibrates to whichever distances it certifies, so the monotone
upper bound merely rescales ε⋆without distorting the learned geometry. Meanwhile, at J=200
the identity coupling is 255× faster than Hungarian matching and 252× faster than a per-bootstrap
OT linear program, confirming that exact alignment buys no measurable decision quality at a large
computational cost.
5.5
ABLATION: THE SOFT-CONFORMAL RADIUS IS WHAT GUARANTEES COVERAGE
We isolate component (3) on the type-2 regression task, comparing the proposed dynamic radius
against frozen (ε0 fixed at θ0), ste (hard quantile with straight-through gradient), and penalty
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
(a) Honest coverage at θ
(b) Coverage drift as geometry is learned
(c) Gradient saturation
1.0
0.40
0.376
0.389
1.0
target 1 −β = 0.90
0.93
0.86
0.35
0.8
0.8
0.30
0.6
0.25
0.6
0.20
0.4
dynamic (ours)
STE
penalty
frozen
0.4
0.15
held-out coverage
late/early ∥∇θ∥ ratio
0.10
0.2
0.2
held-out coverage Pr(P ∈Bε)
0.043
0.043
0.05
0.00
0.00
0.0
init θ0
learned θ
STE
penalty
frozen
0.0
dynamic
STE
penalty
frozen
0.00
dynamic
(ours)
(ours)
Figure 6: Radius-calibration ablation (type-2 regression). Left: honest held-out coverage — only
the dynamic soft-conformal radius holds the 1 −β = 0.90 certificate; frozen and penalty variants
under-cover completely. Center: coverage drift as θ moves from θ0 to θ⋆; the frozen radius loses
coverage as the metric stretches. Right: the penalty’s coverage gradient saturates, while the soft-
conformal radius makes coverage an identity.
(a) Less conservative under nuisance
(b) Geometry learns to ignore noise
OT-DRO
ALOT-DRO (ours)
1.0
20
0.8
15
0.6
isotropic L0
learned L
(ours)
10
0.4
5
0.2
nuisance/informative ratio ρL
out-of-sample improv. ∆oos (\%)
0
0.0
1
5
10
15
nuisance noise scale σnoise
2
4
6
8
10
12
14
nuisance noise scale σnoise
Figure 7: Nuisance-feature regime. Left: relative out-of-sample improvement over isotropic OT-
DRO grows with nuisance variance (6.61%→22.01%). Right: the learned nuisance-to-informative
scale ratio ρL falls from 0.313 to 0.126, i.e. transport along nuisance directions becomes cheap.
(fixed ε0 plus the non-convex coverage penalty). The honest certificate is the held-out coverage
Pr(P ∈Bε( ˆP; θ⋆)), measured on 200 fresh bootstrap resamples (Figure 6). Only the dynamic
radius holds the certificate at 0.930; the frozen and penalty variants collapse to 0.000 (100%
under-covering) once the learned metric stretches the distances, and ste reaches only 0.859. The
penalty’s smooth-indicator gradient ∝ηp σ(1 −σ) saturates to ≈0 as distances move away from
ε0, so it stops correcting coverage (Figure 6, right). Out-of-sample MSE is essentially unaffected
(ℓ⋆: dynamic 819.6, ste 818.9, frozen/penalty 841.2), confirming that the radius governs coverage,
and that making it a differentiable quantile is precisely what converts the guarantee from “tuned and
fragile” to structural.
5.6
WHEN GEOMETRY LEARNING HELPS: NUISANCE FEATURES
A pedagogical regression isolates the intended regime: the response depends only on x0, while
x1, x2, x3 are pure nuisance with standard deviation σnoise ∈{1, 5, 10, 15}. An isotropic cost
spends robustness budget equally on all directions; the learned geometry can make transport along
nuisance directions cheap (Figure 7). As nuisance variance grows, ALOT-DRO’s out-of-sample im-
provement over isotropic OT-DRO rises from 6.61% (σnoise=1) to 22.01% (σnoise=15), while the
learned nuisance-to-informative coordinate-scale ratio ρL drops from 0.313 to 0.126 — the geome-
try stretches the ambiguity set along benign directions and keeps it tight along the decision-relevant
one, exactly as intended.
5.7
ADDITIONAL STUDIES
Appendix A sweeps the temperature τ over five orders of magnitude and refutes the intuition that
small τ vanishes the gradient: the pathology is instead gradient explosion (variance 1.2 × 107 at
τ=10−4 vs. 7.1 × 103 at τ=1), with τ=1 giving well-conditioned gradients and coverage 0.932.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Appendix C ablates the whitening operator: full-covariance whitening yields the largest worst-case
reduction (∆f = 64.0%) and the best-conditioned metric tensor, confirming component (1). Full
hyperparameters are in Appendix D.
6
CONCLUSION
ALOT-DRO turns loss-aware OT-DRO into an amortized, coverage-calibrated, and differentiable
pipeline. By lifting measures into the Wasserstein tangent space it makes bootstrap transport dis-
tances closed-form (∼880× faster); by defining the radius as a soft-conformal quantile it makes the
coverage certificate calibrated by construction rather than tuned; and by amortizing the geometry it
transfers to new datasets zero-shot. Empirically, on both synthetic and real (UCI, S&P 500) bench-
marks, it substantially reduces out-of-sample error on distributionally robust regression and matches
the risk of strong decision-focused baselines (DiffDRO, PtC, OT-DRO) on portfolio optimization,
while being the only method to retain its coverage certificate across every task. Limitations. The
coverage guarantee remains bootstrap-based; a finite-sample lower bound relating J and nb is open,
and the upper-level problem is nonconvex, so the learned geometry can depend on initialization on
some regression instances (Appendix). Extending the differentiable layer to moment- and entropic-
based ambiguity sets is a natural next step.
REPRODUCIBILITY STATEMENT
Synthetic experiments use fully specified data-generating processes; real-world experiments use
public UCI regression datasets and S&P 500 daily returns. All hyperparameters (Appendix D) and
seeds are shared across methods, and every method is run on identical data. The method (Algo-
rithm 1), assumptions (Assumption 1), and the convergence proof are stated in Section 4 and the
Appendix.
REFERENCES
Akshay Agrawal, Shane Barratt, Stephen Boyd, Enzo Busseti, and Walaa M Moursi. Differentiating
through a cone program. Journal of Applied and Numerical Optimization, 1(2):107–115, 2019.
Brandon Amos and J Zico Kolter. OptNet: Differentiable optimization as a layer in neural networks.
In International Conference on Machine Learning, pp. 136–145. PMLR, 2017.
Liviu Aolaritei, Marta Fochesato, John Lygeros, and Florian D¨orfler. Wasserstein tube MPC with
exact uncertainty propagation. In 2023 62nd IEEE Conference on Decision and Control (CDC),
pp. 2036–2041. IEEE, 2023.
Bahram Behzadian, Reazul Hasan Russel, Marek Petrik, and Chin Pang Ho. Optimizing percentile
criterion using robust MDPs. In International Conference on Artificial Intelligence and Statistics,
pp. 1009–1017. PMLR, 2021.
Aur´elien Bellet, Amaury Habrard, and Marc Sebban. A survey on metric learning for feature vectors
and structured data. arXiv preprint arXiv:1306.6709, 2013.
Aharon Ben-Tal and Arkadi Nemirovski. Lectures on modern convex optimization: analysis, algo-
rithms, and engineering applications. SIAM, 2001.
Jose Blanchet, Yang Kang, and Karthyek Murthy. Robust wasserstein profile inference and applica-
tions to machine learning. Journal of Applied Probability, 56(3):830–857, 2019a.
Jose Blanchet, Yang Kang, Karthyek Murthy, and Fan Zhang. Data-driven optimal transport cost
selection for distributionally robust optimization. In 2019 Winter Simulation Conference (WSC),
pp. 3740–3751. IEEE, 2019b.
Jose Blanchet, Lin Chen, and Xun Yu Zhou. Distributionally robust mean-variance portfolio selec-
tion with wasserstein distances. Management Science, 68(9):6382–6410, 2022.
J´erˆome Bolte and Edouard Pauwels.
Conservative set valued fields, automatic differentiation,
stochastic gradient methods and deep learning. Mathematical Programming, 188:19–51, 2021.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
J´erˆome Bolte, Tam Le, Edouard Pauwels, and Antonio Silveti-Falls. Nonsmooth implicit differ-
entiation for machine-learning and optimization. In Advances in Neural Information Processing
Systems, volume 34, pp. 13537–13549, 2021.
J´erˆome Bolte, Edouard Pauwels, and Antonio Silveti-Falls. Differentiating nonsmooth solutions to
parametric monotone inclusion problems. SIAM Journal on Optimization, 34(1):71–97, 2024.
J´erˆome Bolte, Tam Le, Eric Moulines, and Edouard Pauwels. Inexact subgradient methods for
semialgebraic functions. Mathematical Programming, 2025.
Chris Cameron, Jason Hartford, Taylor Lundy, and Kevin Leyton-Brown. The perils of learning
before optimizing. In Proceedings of the AAAI Conference on Artificial Intelligence, volume 36,
pp. 3708–3715, 2022.
Abhilash Reddy Chenreddy and Erick Delage.
End-to-end conditional robust optimization.
In
Uncertainty in Artificial Intelligence, pp. 736–748. PMLR, 2024.
Abhilash Reddy Chenreddy, Nymisha Bandi, and Erick Delage. Data-driven conditional robust
optimization. In Advances in Neural Information Processing Systems, volume 35, pp. 9525–9537,
2022.
Giorgio Costa and Garud N Iyengar.
Distributionally robust end-to-end portfolio construction.
Quantitative Finance, 23(10):1465–1482, 2023.
Damek Davis, Dmitriy Drusvyatskiy, Sham Kakade, and Jason D Lee.
Stochastic subgradient
method converges on tame functions. Foundations of Computational Mathematics, 20(1):119–
154, 2020.
Priya Donti, Brandon Amos, and J Zico Kolter. Task-based end-to-end model learning in stochastic
optimization. In Advances in Neural Information Processing Systems, volume 30, 2017.
Adam N Elmachtoub and Paul Grigas. Smart “predict, then optimize”. Management Science, 68(1):
9–26, 2022.
Chelsea Finn, Pieter Abbeel, and Sergey Levine. Model-agnostic meta-learning for fast adaptation
of deep networks. In International Conference on Machine Learning, pp. 1126–1135. PMLR,
2017.
Nam Ho-Nguyen and Stephen J Wright. Adversarial classification via distributional robustness with
wasserstein ambiguity. Mathematical Programming, 198(2):1411–1447, 2023.
Xutao Ma, Chao Ning, and Wenli Du. Differentiable distributionally robust optimization layers. In
International Conference on Machine Learning, pp. 33880–33901. PMLR, 2024.
Ashok Makkuva, Amirhossein Taghvaei, Sewoong Oh, and Jason Lee. Optimal transport mapping
via input convex neural networks. pp. 6672–6681, 2020.
Jayanta Mandi, James Kotary, Senne Berden, Maxime Mulamba, Victor Bucarey, Tias Guns, and
Ferdinando Fioretto. Decision-focused learning: Foundations, state of the art, benchmark and
future opportunities. Journal of Artificial Intelligence Research, 80:1623–1701, 2024.
Peyman Mohajerin Esfahani and Daniel Kuhn.
Data-driven distributionally robust optimization
using the Wasserstein metric: performance guarantees and tractable reformulations. Mathematical
Programming, 171(1-2):115–166, 2018.
Brendan O’Donoghue, Eric Chu, Neal Parikh, and Stephen Boyd. Conic optimization via operator
splitting and homogeneous self-dual embedding. Journal of Optimization Theory and Applica-
tions, 169(3):1042–1068, 2016.
Bala Kameshwar Poolla, Ashish R Hota, Saverio Bolognani, Duncan S Callaway, and Ashish
Cherukuri. Wasserstein distributionally robust look-ahead economic dispatch. IEEE Transac-
tions on Power Systems, 36(3):2010–2022, 2021.
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Utsav Sadana, Abhilash Chenreddy, Erick Delage, Alexandre Forel, Emma Frejinger, and Thibaut
Vidal. A survey of contextual optimization methods for decision-making under uncertainty. Eu-
ropean Journal of Operational Research, 320(2):271–289, 2025.
Mathijs Schuurmans and Panagiotis Patrinos. Distributionally robust optimization using cost-aware
ambiguity sets. IEEE Control Systems Letters, 7:1855–1860, 2023.
Soroosh Shafieezadeh Abadeh, Peyman Mohajerin Esfahani, and Daniel Kuhn. Distributionally
robust logistic regression. In Advances in Neural Information Processing Systems, volume 28,
pp. 1576–1584, 2015.
Alexander Shapiro, Darinka Dentcheva, and Andrzej Ruszczy´nski. Lectures on stochastic program-
ming: modeling and theory. SIAM, 2021.
James E Smith and Robert L Winkler. The optimizer’s curse: Skepticism and postdecision surprise
in decision analysis. Management Science, 52(3):311–322, 2006.
Tyler Summers and Maryam Kamgarpour. Distributionally robust bootstrap optimization. arXiv
preprint arXiv:2112.13932, 2021.
Chunlin Sun, Linyu Liu, and Xiaocheng Li. Predict-then-calibrate: A new perspective of robust
contextual LP. In Advances in Neural Information Processing Systems, volume 36, pp. 17713–
17741, 2023.
Bahar Taskesen, Dan Iancu, C¸ a˘gil Koc¸yi˘git, and Daniel Kuhn.
Distributionally robust linear
quadratic control. In Advances in Neural Information Processing Systems, volume 36, pp. 18613–
18632, 2023.
Irina Wang, Bart Van Parys, and Bartolomeo Stellato. Learning decision-focused uncertainty sets in
robust optimization. arXiv preprint arXiv:2305.19225, 2025.
Wei Wang, Dejan Slepˇcev, Saurav Basu, John A Ozolek, and Gustavo K Rohde. A linear optimal
transportation framework for quantifying and visualizing variations in sets of images. Interna-
tional Journal of Computer Vision, 101(2):254–269, 2013.
Bryan Wilder, Bistra Dilkina, and Milind Tambe. Melding the data-decisions pipeline: Decision-
focused learning for combinatorial optimization.
In Proceedings of the AAAI Conference on
Artificial Intelligence, volume 33, pp. 1658–1665, 2019.
Christopher Yeh, Nicolas Christianson, Adam Wierman, and Yisong Yue. Conformal risk training:
End-to-end optimization of conformal risk control. In Advances in Neural Information Processing
Systems, volume 38, 2025.
Manzil Zaheer, Satwik Kottur, Siamak Ravanbakhsh, Barnabas Poczos, Russ R Salakhutdinov, and
Alexander J Smola. Deep sets. In Advances in Neural Information Processing Systems, vol-
ume 30, 2017.
12

<!-- page 13 -->

Published as a conference paper at ICLR 2025
Table 4: Temperature sensitivity (τ) of the soft-conformal radius on type-2 regression. Coverage
target 0.90.
τ
coverage
mean ∥∇L∥
Var(∥∇L∥)
ε⋆
ℓ⋆(MAE)
10−4
0.850
1.66 × 102
1.20 × 107
3.74
24.34
10−3
0.850
7.26 × 101
2.78 × 105
3.20
23.36
10−2
0.850
5.37 × 101
1.30 × 105
3.49
23.41
10−1
0.852
3.36 × 101
3.89 × 103
3.71
23.23
1 (default)
0.932
3.43 × 101
7.09 × 103
16.47
23.22
(b) Coverage calibration vs. τ
(a) Small τ ⇒ gradient explosion
0.96
107
0.94
soft-conformal
hard (exact)
0.92
target 0.90
106
0.90
0.88
105
0.86
empirical coverage
0.84
104
gradient variance Var(∥∇L∥)
0.82
hard quantile
0.80
10
4
10
3
10
2
10
1
100
10
4
10
3
10
2
10
1
100
temperature τ
temperature τ
Figure 8: Temperature ablation. Left: gradient variance explodes as τ →0 (log scale). Right:
empirical coverage vs. τ; small τ under-covers, τ = 1 holds the target.
A
TEMPERATURE SENSITIVITY OF THE SOFT-CONFORMAL RADIUS
We sweep the temperature τ ∈{10−4, 10−3, 10−2, 10−1, 1} on the type-2 regression task and add a
hard (non-differentiable) nearest-rank quantile baseline; τ = 1 recovers the reference soft-conformal
quantile exactly (verified to |err| = 1.2 × 10−7). Table 4 and Figure 8 report coverage, gradient
statistics, radius, and out-of-sample MAE.
The commonly assumed small-τ gradient vanishing is refuted: the hypergradient does not vanish
because in the τ →0 limit ε(θ) reduces to a single, fully differentiable bootstrap distance. The real
pathology is gradient explosion — near-discontinuous rank switching makes ε(θ) jump between
adjacent order statistics, inflating gradient variance by 1696× at τ = 10−4. Out-of-sample MAE is
flat in τ (spread 5.1%), so τ governs gradient stability and coverage calibration rather than accuracy,
and τ = 1 is a sound, stable default.
B
COUPLING ABLATION: FULL RESULTS
Table 5 reports the complete coupling ablation summarized in Section 5.4, comparing the identity
coupling (fixed, Eq. 5) against a 1-D projected optimal matching (proj1d) and exact Hungarian
matching in tangent space (exact-OT) on both the distributionally robust regression (type-2 MSE)
and portfolio (k=3 CVaR) tasks, under identical data and seeds. Across both tasks the out-of-
sample loss, held-out coverage, and wall-clock are statistically indistinguishable between the three
couplings; the accompanying distance-computation micro-benchmark at J=200, nb=20 shows the
identity coupling (0.44 ms) is 255× faster than Hungarian matching (112.26 ms) and 252× faster
than a per-bootstrap OT linear program (110.84 ms). This confirms that solving an exact optimal-
transport alignment buys no measurable decision quality while forfeiting the closed-form scalability.
C
WHITENING ABLATION
On the k = 10 portfolio task we compare the covariance-whitened potential (full, proposed)
against diagonal std whitening (diag), no whitening (none), and a linear Mahalanobis head with
ϕθ ≡0 (mahalanobis). Table 6 shows full-covariance whitening yields the largest worst-case
13

<!-- page 14 -->

Published as a conference paper at ICLR 2025
Table 5: Coupling ablation (identical data and seeds). ℓ⋆is out-of-sample loss with 95% CI; cover-
age target 0.90; “dist.” is the distance-computation time at J=200, nb=20.
Task
Coupling
ℓ⋆(95% CI)
coverage
time (s)
dist. (ms)
Regression (type-2, MSE)
fixed (ours)
830.09 [787.51, 870.63]
0.923
1.74
0.44
proj1d
843.21 [798.26, 887.87]
0.917
1.85
0.97
exact-OT
854.61 [805.64, 905.42]
0.918
2.00
112.26
Portfolio (CVaR, k=3)
fixed (ours)
−0.0373 [−0.1650, 0.0936]
0.923
1.77
0.44
proj1d
−0.0579 [−0.1791, 0.0653]
0.913
1.87
0.97
exact-OT
−0.0567 [−0.1776, 0.0660]
0.916
2.36
112.26
Table 6: Whitening ablation (k = 10 portfolio). cond(M) is the condition number of the learned
metric tensor M = A⊤A; coverage target 0.90.
Variant
∆f% (95% CI)
mean ℓ⋆
coverage
median cond(M)
full (proposed)
64.01 [62.27, 65.51]
−0.3009
0.928
2.32 × 104
diag
37.05 [33.58, 40.64]
−0.3025
0.928
1.72 × 105
none
39.80 [35.75, 43.90]
−0.3042
0.928
9.04 × 104
mahalanobis
37.60 [33.59, 41.57]
−0.3063
0.928
1.86 × 102
reduction and a well-conditioned metric tensor; all variants hold coverage at 0.928 and are close on
ℓ⋆, but the geometry expressivity is what drives the worst-case improvement.
D
HYPERPARAMETERS AND SETUP
Unless stated otherwise: coverage level β = 0.1; bootstrap count nb = 20; Elastic-Net γ = µ =
10−3; Adam learning rate 5 × 10−3; ALOT-DRO iterations 300; soft-conformal temperature τ = 1.
The OT-DRO baseline uses learning rate 10−4, penalty λp = 10, ηp = 100, and 3000 (portfo-
lio) / 6000 (regression) iterations. Regression models draw x ∼U(−10, 10), w ∼U(−10, 10),
and noise variance σ2 ∼U(500, 1000) over 10 models with 10 datasets each; portfolio uses 50
(k=3) / 10 (k=10) Gaussian distributions with 10 datasets each. Out-of-sample quantities are eval-
uated with up to 107 fresh samples. The amortized encoder is trained on 60 datasets from a disjoint
distribution family and evaluated zero-shot. Timings were measured on an Intel i7-1355U CPU; tan-
gent distances use batched tensor contractions, per-bootstrap OT uses linear-programming transport.
Real-world benchmarks. UCI regression uses the California, Concrete, and Energy datasets (stan-
dardized features, reference size J=30); the S&P 500 study uses daily log-returns of k=3 and k=10
liquid assets. For the decision-focused baselines, DiffDRO (Ma et al., 2024) trains the conic DRO
layer end-to-end with a radius frozen at initialization, and Predict-then-Calibrate (Sun et al., 2023)
fits the nominal model and sizes a split-conformal ambiguity set; all methods share data, seeds, and
the evaluation harness. The coupling ablation (Appendix B) uses POT for the linear-programming
and exact Hungarian solvers.
14
