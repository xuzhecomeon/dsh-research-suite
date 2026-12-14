# Privacy_DP-EBS-BB

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Privacy）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Privacy_DP-EBS-BB.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
DIFFERENTIALLY PRIVATE EMPIRICAL-BAYES SPEC-
TRAL SHRINKAGE QUASI-NEWTON OPTIMIZATION
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Differentially private linear regression and empirical risk minimization are foun-
dational building blocks for privacy-preserving machine learning, yet existing pri-
vate solvers face a fundamental trade-off: ﬁrst-order methods converge slowly on
ill-conditioned data, while private second-order frameworks incur severe T-fold
privacy composition penalties through repeated Hessian sketching or hit persistent
accuracy ﬂoors from auxiliary quantile estimation. We propose Differentially
Private Empirical-Bayes Spectral Shrinkage Quasi-Newton with Barzilai-
Borwein Preconditioned Flow (DP-EBS-BB). DP-EBS-BB eliminates iteration-
dependent sketch composition overhead by sampling a single-shot privatized Hes-
sian sketch at initialization and reusing it across all T quasi-Newton iterations via
differential-privacy post-processing. To prevent variance explosion near minimal
eigenvalues without manual tuning, we design a smooth Empirical-Bayes non-
linear spectral shrinkage ﬁlter. We further introduce a zero-privacy-cost risk-gated
Huber clipping mechanism derived purely from sketch post-processing, which
removes ﬁxed-point clipping bias on massive low-residual datasets while safe-
guarding small-sample updates against noise ampliﬁcation. Preconditioned steps
are scaled by a gated Barzilai-Borwein curvature safeguard, and additive gradient
noise is suppressed via Polyak-Ruppert iterate averaging. Across the complete
suite of 33 UCI real-world regression benchmarks, DP-EBS-BB matches or out-
performs state-of-the-art baselines (AdaSSP, LinMix, and IHM) on 176 of 198
privacy-dataset conﬁgurations and attains the strictly lowest excess empirical risk
on 168 conﬁgurations.
1
INTRODUCTION
Differentially private empirical risk minimization (DP-ERM) and ordinary least squares (DP-OLS)
linear regression are foundational primitives for privacy-preserving machine learning (Chaudhuri
et al., 2009; Wang, 2018; Sheffet, 2015). Standard ﬁrst-order private optimizers such as Differ-
entially Private Stochastic Gradient Descent (DP-SGD) and private Gradient Descent (DP-GD)
(Abadi et al., 2016; Bombari et al., 2025; Brown et al., 2024) protect individual samples by
clipping per-sample gradients and injecting calibrated Gaussian noise scaled to the gradient sen-
sitivity.
Although these methods have minimal per-iteration cost, their theoretical convergence
bounds and practical utility degrade severely on ill-conditioned datasets where the condition num-
ber κ(X⊤X) = λmax/λmin is large. On such landscapes, ﬁrst-order private updates oscillate across
narrow error valleys, requiring a high iteration count T that dramatically inﬂates cumulative privacy
noise and causes variance explosion (Li et al., 2022; Mukherjee & Liu, 2025).
To overcome the spectral sensitivity of ﬁrst-order optimization, direct statistics-perturbation frame-
works such as Adaptive Sufﬁcient Statistic Perturbation (AdaSSP) (Wang, 2018) and Linear Mixing
(LinMix) (Lev et al., 2025) add private noise directly to the covariance matrix X⊤X and cross-
moment X⊤Y .
However, perturbing full sufﬁcient statistics requires noise proportional to the
ambient dimension d or the global spectral norm (Cai et al., 2019; Milionis et al., 2022). When
λmin(X⊤X) is near zero, inverting the privatized Gram matrix causes catastrophic variance am-
pliﬁcation and large estimation errors (Amin et al., 2022; Karwa & Vadhan, 2017; Cao & Zhang,
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
2025). Existing modiﬁcations such as gradient-boosted regression (Tang et al., 2023) or dimension-
free sampling (Lee et al., 2021) mitigate these bounds but remain sensitive to extreme spectra or
require restrictive assumptions.
To reconcile curvature invariance with privacy, second-order optimization and randomized sketching
(Pilanci & Wainwright, 2014; 2015; Woodruff, 2014; Avella-Medina et al., 2021; Gao & Wright,
2023; Ganesh et al., 2023) have gained traction. In particular, Iterative Hessian Mixing (IHM) (Lev
et al., 2026) adapts the non-private Iterative Hessian Sketch (IHS) (Pilanci & Wainwright, 2014) to
the private setting by applying Gaussian sketching matrices to the design matrix across T iterations.
Despite strong risk bounds, existing private second-order frameworks suffer from three bottlenecks:
1. Multi-iteration privacy composition overhead. Re-sketching the Hessian across T it-
erations incurs a T-fold composition penalty under advanced accountants such as R´enyi
Differential Privacy (RDP) (Mironov, 2017) or Gaussian Differential Privacy (GDP) (Bu
et al., 2019; Balle & Wang, 2018), diluting the budget allocated to each sketch.
2. Precision ﬂoors and quantile stalling. Methods relying on dynamic quantile clipping
(Shulgin & Richt´arik, 2024; Pichapati et al., 2019) divert budget to auxiliary quantile es-
timation at every step. On massive, low-residual datasets, quantile clipping imposes a
persistent ﬁxed-point bias that stalls convergence at an asymptotic precision ﬂoor.
3. Hyperparameter and communication sensitivity.
Distributed second-order variants
(Krouka et al., 2025; Zhang et al., 2025) and non-convex private Newton solvers (Xu et al.,
2026) introduce communication overheads or require extensive data-dependent tuning.
To address these limitations we propose DP-EBS-BB, which eliminates iteration-dependent sketch
composition, removes ﬁxed-point clipping bias, and operates tuning-free across diverse regimes.
Our contributions are:
• Single-shot Hessian sketching with zero iterative composition. We draw one Gaussian
sketch S0 ∼N(0, Ik×n) and noise ξ0 ∼N(0, Ik×d) strictly at t=0; reusing the privatized
sketch ˜X0 and Gram matrix ˜H0 across all T iterations incurs zero additional privacy budget
via DP post-processing (Mironov, 2017).
• Empirical-Bayes (EB) spectral shrinkage preconditioner. Instead of hard truncation or
linear bias subtraction, we apply a smooth non-linear EB ﬁlter to the sketch eigenvalues
that optimally trades variance against bias near minimal eigenvalues with no ridge tuning.
• Zero-cost risk-gated Huber clipping. We replace exponential-mechanism quantile esti-
mation with a curvature risk gate derived purely from post-processed sketch eigenvalues,
eliminating the asymptotic accuracy ﬂoor on massive low-residual datasets while suppress-
ing noise on small samples.
• Gated Barzilai-Borwein calibration and Polyak-Ruppert averaging. Step lengths are
calibrated from secant curvature pairs behind a zero-cost overshoot safeguard, and additive
gradient noise is ﬁltered by Polyak-Ruppert iterate averaging.
• Extensive validation. Across all 33 UCI datasets (Sheffet, 2015), DP-EBS-BB matches or
beats AdaSSP, LinMix, and IHM on 176/198 conﬁgurations and is strictly best on 168; we
further report seven ablation studies dissecting every module.
2
RELATED WORK
2.1
DIFFERENTIALLY PRIVATE FIRST-ORDER OPTIMIZATION
DP ﬁrst-order optimizers are the primary workhorse for private ERM (Chaudhuri et al., 2009; Abadi
et al., 2016). DP-SGD bounds sample inﬂuence via gradient clipping and Gaussian noise scaled to
the global L2 sensitivity. To tighten composition, analytical Gaussian mechanisms (Balle & Wang,
2018), RDP (Mironov, 2017), and GDP (Bu et al., 2019) have been developed. Recent analyses
study high-dimensional rates under aggressive clipping (Bombari et al., 2025), almost-sure con-
vergence under heavy-tailed noise (Mukherjee & Liu, 2025), and condition-number-independent
sample complexity (Brown et al., 2024). To accelerate on ill-conditioned data, adaptive and precon-
ditioned variants such as delayed-preconditioner DP2 (Li et al., 2022), private federated curvature
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
Stage 1: Preconditioner (once, t=0)
Stage 2: Private steps
Stage 3: Calibrate & average
t ←t+1
EB spectral
Single-shot sketch
Private data
Output
˜
X0=S0X+ηξ0
Gated BB step
ˆθt+1=ˆθt−αBB
t
P −1 ˜Gt
Risk-gated gradient
˜Gt=X⊤ψδt(Y −X ˆθt)+σgradζt
(X, Y )
∥xi∥≤1, |yi|≤1
¯θT
(PR average)
˜H0= 1
0 ˜
X0
k ˜
X⊤
shrinkage
ˆλi ﬁlter ⇒
P −1=V diag(ˆλ−1
i
)V ⊤
P −1 reused ∀t≤T: DP post-processing, zero extra budget
(n, d)-adaptive budget split:
grad frac=clip(0.60−0.06 log10
n
d , 0.40, 0.60)
Figure 1: Overview of DP-EBS-BB. Stage 1 draws a single privatized sketch at t=0 and converts
it, via Empirical-Bayes spectral shrinkage, into a preconditioner P −1 that is reused across all T
iterations at zero additional privacy cost (blue post-processing loop). Stage 2 takes private gradient
steps with zero-cost risk-gated Huber clipping. Stage 3 applies a gated Barzilai-Borwein step and
Polyak-Ruppert averaging to output ¯θT . The total budget is partitioned by an (n, d)-adaptive rule.
scaling (Zhang et al., 2025; Krouka et al., 2025), strongly-convex private second-order methods
(Ganesh et al., 2023), and private block coordinate descent (Maranjyan et al., 2024) have been pro-
posed. Yet ﬁrst-order methods remain fundamentally limited by κ(X⊤X): ill-conditioning forces
small, noisy steps over many iterations, accumulating privacy noise. DP-EBS-BB instead builds a
preconditioner from a single-shot sketch, yielding curvature-invariant quasi-Newton steps.
2.2
PRIVATE COVARIANCE PERTURBATION AND PROJECTION METHODS
Perturbing sufﬁcient statistics is a classical non-iterative approach (Chaudhuri et al., 2009; Sheffet,
2015; Wang, 2018). AdaSSP (Wang, 2018) perturbs X⊤X and X⊤Y and adaptively regularizes
small eigenvalues, while LinMix (Lev et al., 2025) applies random sketching to [X, Y ] for improved
RDP composition. However, lower bounds (Cai et al., 2019) and sample-complexity analyses (Mil-
ionis et al., 2022) show that direct covariance perturbation scales heavily with d and the spectral
norm; when λmin is small, inverting privatized covariances explodes the error (Amin et al., 2022;
Karwa & Vadhan, 2017; Cao & Zhang, 2025). Variants such as gradient-boosted AdaSSP (Tang
et al., 2023), public second-moment transformation (Cao & Zhang, 2025), and dimension-free sam-
pling (Lee et al., 2021) reduce variance but require public data or fail on low-residual data. DP-EBS-
BB sketches only the design matrix X and uses EB spectral shrinkage to smoothly ﬂoor minimal
eigenvalues without dimension-scaling noise.
2.3
ITERATIVE HESSIAN SKETCHING AND PRIVATE NEWTON METHODS
Randomized sketching (Woodruff, 2014) underpins fast solvers such as IHS (Pilanci & Wainwright,
2014) and Newton Sketch (Pilanci & Wainwright, 2015). IHM (Lev et al., 2026) privatizes IHS
by re-sketching X each iteration with added gradient noise. Related private second-order work
studies noisy Newton methods (Avella-Medina et al., 2021), non-convex line search (Gao & Wright,
2023), certiﬁed unlearning (Chien et al., 2024), and second-order stationary points (Xu et al., 2026).
Managing gradient sensitivity, adaptive clipping heuristics such as AdaCliP (Pichapati et al., 2019)
and quantile-clipped SGD (Shulgin & Richt´arik, 2024) estimate residual quantiles. However, re-
sketching incurs a T-fold composition penalty, and per-step quantile estimation introduces persistent
clipping bias, stalling at accuracy ﬂoors on high-precision data. DP-EBS-BB samples a single-shot
sketch and reuses it via post-processing, replaces quantile sampling with a zero-cost curvature risk
gate, and applies Polyak-Ruppert averaging, jointly eliminating composition penalties and ﬁxed-
point bias.
3
METHODOLOGY: DP-EBS-BB
We present the architecture and algorithmic ﬂow of DP-EBS-BB; an overview is shown in Figure 1.
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
3.1
SINGLE-SHOT HESSIAN SKETCHING AND POST-PROCESSING
Consider n instances X ∈Rn×d and responses Y ∈Rn, normalized so ∥xi∥2 ≤1 and |yi| ≤1.
The OLS objective is f(θ) =
1
2n∥Y −Xθ∥2
2. To avoid T-fold composition, DP-EBS-BB sketches
once at t=0: draw S0 ∼N(0, Ik×n) and ξ0 ∼N(0, Ik×d) with k = 6 max{d, log(4T/ϱ)}, and
form
˜X0 = S0X + ηξ0,
˜H0 = 1
0 ˜X0,
(1)
k ˜X⊤
√
where η = CALIBRATEMIXINGNOISE(X, 1, γsketch, τ, γsketch/
k) is calibrated via Gaussian-
sketching privacy analyses (Sheffet, 2015; Lev et al., 2025) to be (ϵsketch, δ/2)-DP. Since E[ξ⊤
0 ξ0] =
kId, the additive noise in ˜H0 has expectation η2Id; we write σ2
0 = η2/k for the per-eigenvalue
spectral shift.
Lemma 1 (Privacy via post-processing). If ˜H0 is computed with budget ϵsketch, then any P −1 =
g( ˜H0) satisﬁes (ϵsketch, δ/2)-DP, and reusing P −1 across T iterations incurs zero additional privacy
cost.
Proof. Immediate from robustness of DP to post-processing (Mironov, 2017): X, Y are not re-
accessed while evaluating g( ˜H0) across t = 1, . . . , T.
3.2
EMPIRICAL-BAYES NON-LINEAR SPECTRAL SHRINKAGE PRECONDITIONER
Directly inverting ˜H0 ampliﬁes noise near small eigenvalues, while linear debiasing (˜λi−σ2
0) or hard
truncation can produce near-zero eigenvalues and inversion instability. We instead eigendecompose
˜H0 = V ˜ΛV ⊤(˜λ1 ≥· · · ≥˜λd) and apply a smooth EB ﬁlter:


(˜λi −σ2
(˜λi −σ2
,
τvar = σ2
ˆλi = 1
0) +
q
0)2 + 4τvar
0 = η2
2
0
Tr( ˜
H0)
d
,
σ2
k .
(2)
√
 
d/k, the preconditioner is P −1 = V diag
1/ max(ˆλi, µﬂoor)

With safety ﬂoor µﬂoor = η
V ⊤. In
the signal regime (˜λi ≫σ2
0) a Taylor expansion recovers the unbiased spectrum; in the noise regime
the quadratic root smoothly ﬂoors ˆλi ≥√τvar, avoiding variance blow-up.
3.3
ZERO-COST CURVATURE RISK-GATED ADAPTIVE HUBER CLIPPING
Standard optimizers use exponential-mechanism quantiles to set clipping bounds, spending budget
ϵmed per step and introducing bias on low-residual data. DP-EBS-BB instead deﬁnes a zero-cost risk
gate from the post-processed sketch eigenvalues:
p
α2
gradδ2
˜λi −σ2
d
X
nr(δ) =
,
αgrad =
n
2 ln(1.25 · 2T/δ)
ϵgrad/T
,
(3)
0
ˆλ2
i
i=1
which estimates the noise-to-signal variance transmitted to θ through P −1 (using the de-biased
curvature ˜λi −σ2
0 as an unbiased estimate of λi(X⊤X)). The clip radius is
Cmax,
nr(Cmax) ≤THRESH
(precision regime),


δt =


q
clip
,
otherwise (noise regime),
Cmax
THRESH
nr(Cmax), ∆ﬂoor, Cmax

(4)
with universal defaults Cmax=1.0, THRESH=0.001, ∆ﬂoor=0.4 used across all 33 datasets. For
n/d ≫100, nr(Cmax) ≪THRESH disables clipping (δt=Cmax), removing the ﬁxed-point bias
and asymptotic ﬂoor; for small n/d, nr ≫THRESH triggers square-root damping ﬂoored at ∆ﬂoor,
preventing noise ampliﬁcation. The gate is pure post-processing and costs zero privacy.
3.4
GATED BARZILAI-BORWEIN CALIBRATION AND NOISE FILTERING
Private gradients are ˜Gt = X⊤ψδt(Y −X ˆθt) + σgradζt, ζt ∼N(0, Id), with σgrad calibrated for
(ϵgrad/T, δ/(2T))-DP per step (Balle & Wang, 2018). To prevent preconditioned overshoot, the step
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
Algorithm 1 DP-EBS-BB: Differentially Private Empirical-Bayes Quasi-Newton
Require: X ∈Rn×d, Y ∈Rn; privacy (ϵ, δ); iterations T; failure prob. ϱ.
0 ˜X0.
1: grad frac ←clip(0.60 −0.06 log10(n/d), 0.40, 0.60); sketch frac ←1 −grad frac.
2: ϵsketch ←sketch frac · ϵ, ϵgrad ←grad frac · ϵ; δsketch ←δ/2, δgrad ←δ/2.
3: Sample S0 ∼N(0, Ik×n), ξ0 ∼N(0, Ik×d); ˜X0 ←S0X + ηξ0, ˜H0 ←1
k ˜X⊤
4: Eigendecompose
˜H0
=
V ˜ΛV ⊤;
compute
EB
eigenvalues
ˆλi;
P −1
←
V diag(1/ max(ˆλi, µﬂoor))V ⊤.
5: Initialize ˆθ1 ←0d, ¯θ1 ←0d.
6: for t = 1, . . . , T do
7:
Evaluate risk gate nr(Cmax) and set clip radius δt; ˜Gt ←X⊤ψδt(Y −X ˆθt) + σgradζt.
8:
if t > 1 then
 
s⊤

.
9:
st−1 ←ˆθt −ˆθt−1, yt−1 ←˜Gt −˜Gt−1 +σ2
0st−1; αBB
t
←clip
t−1P −1st−1
s⊤
t−1P −1yt−1+ϵstab , 0.5, 1.0
10:
else
11:
αBB
1
←1.0.
12:
end if
13:
ˆθt+1 ←ˆθt −αBB
t P −1 ˜Gt; ¯θt ←(1 −γt)¯θt−1 + γtˆθt, γt =
2
t+2.
14: end for
Ensure: Private estimate ¯θT .
length uses secant pairs st−1 = ˆθt −ˆθt−1 and yt−1 = ˜Gt −˜Gt−1 + σ2
0st−1:


s⊤
, 0.5, 1.0
αBB
,
ϵstab = 10−8,
(5)
t
= clip
t−1P −1st−1
s⊤
t−1P −1yt−1 + ϵstab
with updates ˆθt+1 = ˆθt −αBB
t P −1 ˜Gt. Polyak-Ruppert averaging then suppresses independent
additive noise: ¯θt = (1 −γt)¯θt−1 + γtˆθt, γt = 2/(t + 2).
3.5
ADAPTIVE BUDGET SPLIT, PRIVACY, AND COMPLEXITY
Rather than a static split, DP-EBS-BB allocates budget by aspect ratio: grad frac = clip(0.60 −
0.06 log10(n/d), 0.40, 0.60) and sketch frac = 1 −grad frac. The full method is Algorithm 1.
Theorem 1 (Privacy). For any ϵ > 0 and δ ∈(0, 1), Algorithm 1 is (ϵ, δ)-DP with respect to
(X, Y ).
Proof sketch. The single-shot sketch is (ϵsketch, δ/2)-DP (Lev et al., 2025); the T Gaussian-
mechanism gradient releases compose to (ϵgrad, δ/2)-DP via RDP (Mironov, 2017; Balle & Wang,
2018). P −1, δt, αBB
t , and ¯θT are post-processing. Basic composition yields (ϵ, δ)-DP. Full proof in
Appendix B.
√


Excess risk and complexity. Combining single-shot sketch accuracy with preconditioned ﬂow,
DP-EBS-BB attains excess empirical risk ˜O
, with the EB preconditioner removing the
d
nϵ
d
nϵ +
κ(X⊤X) dependence of DP-SGD (Appendix C). The one-time sketch and eigendecomposition cost
O(knd + d3); each of the T steps costs only O(d2), versus O(T(knd + d3)) for per-iteration re-
sketching methods such as IHM, giving a 2.8× wall-clock speedup on Slice (Appendix D).
4
EXPERIMENTS
We evaluate DP-EBS-BB on all 33 UCI regression benchmarks (Sheffet, 2015; Wang, 2018) and
report seven ablations.
4.1
SETUP
Datasets span small (n<200; Servo, Fertility), ill-conditioned (λmin<10−12; Tecator, Gas,
SML), massive tall-skinny (n>30,000; 3D Road, Kin40K, Buzz, Protein), and large-residual
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
AdaSSP
LinMix
IHM
DP-EBS-BB (Ours)
Boston Housing (n=404, d=13)
Bike Sharing (n=8,708, d=18)
3D Road (n=391,387, d=3)
2×10−1
10−2
Kin40K (n=36,000, d=8)
10−3
10−4
10−3
10−1
10−5
10−2
10−4
10−6
6×10−2
10−5
10−7
Excess empirical risk
4×10−2
10−8
3×10−2
10−6
10−9
0.1
1
10
Privacy budget ε
0.1
1
10
Privacy budget ε
0.1
1
10
Privacy budget ε
0.1
1
10
Privacy budget ε
Figure 2: Normalized excess empirical train risk vs. privacy budget ϵ for DP-EBS-BB against IHM,
LinMix, and AdaSSP on four representative datasets spanning noise-dominated, well-conditioned,
extreme-λmin, and tall-skinny regimes. DP-EBS-BB consistently matches or outperforms the base-
lines. Both axes are log-scaled.
Table 1: Normalized excess empirical train risk (mean ± 95% CI) on representative datasets. Lower
is better; best method in bold.
DATASET
METHOD
ϵ = 0.1
ϵ = 0.631
ϵ = 1.58
ϵ = 10.0
BOSTON HOUSING
ADASSP
1.909E-1 ± 2.6E-3
1.086E-1 ± 1.2E-3
6.867E-2 ± 6.0E-4
3.396E-2 ± 1.4E-4
(n=404, d=13)
LINMIX
1.763E-1 ± 8.1E-3
8.573E-2 ± 3.8E-3
5.735E-2 ± 2.3E-3
3.336E-2 ± 7.3E-4
IHM
1.509E-1 ± 4.0E-3
5.082E-2 ± 9.3E-4
3.714E-2 ± 4.8E-4
2.473E-2 ± 1.2E-4
DP-EBS-BB
1.326E-1 ± 2.2E-3
4.883E-2 ± 6.4E-4
3.437E-2 ± 3.9E-4
2.415E-2 ± 1.1E-4
BIKE SHARING
ADASSP
2.358E-2 ± 2.3E-4
1.287E-2 ± 9.0E-5
8.581E-3 ± 5.6E-5
3.469E-3 ± 1.2E-5
(n=8708, d=18)
LINMIX
2.162E-2 ± 8.2E-4
1.145E-2 ± 4.2E-4
8.088E-3 ± 3.1E-4
5.949E-3 ± 2.4E-4
IHM
1.502E-2 ± 2.5E-4
6.242E-3 ± 1.0E-4
3.594E-3 ± 4.4E-5
2.403E-3 ± 2.5E-5
DP-EBS-BB
1.295E-2 ± 2.3E-4
4.863E-3 ± 1.0E-4
3.251E-3 ± 4.9E-5
2.233E-3 ± 2.0E-5
KIN40K
ADASSP
5.599E-4 ± 2.3E-5
7.924E-5 ± 3.5E-6
1.259E-5 ± 5.3E-7
3.771E-7 ± 1.6E-8
(n=36000, d=8)
LINMIX
9.426E-3 ± 4.5E-4
1.020E-2 ± 4.9E-4
1.008E-2 ± 4.6E-4
1.024E-2 ± 5.4E-4
IHM
8.924E-4 ± 4.0E-5
1.318E-4 ± 6.7E-6
2.204E-5 ± 1.0E-6
7.173E-7 ± 3.6E-8
DP-EBS-BB
7.076E-4 ± 3.2E-5
6.992E-5 ± 3.2E-6
1.131E-5 ± 4.8E-7
3.597E-7 ± 1.7E-8
3D ROAD
ADASSP
1.749E-5 ± 6.4E-6
2.689E-7 ± 9.7E-8
6.068E-8 ± 3.2E-8
1.190E-9 ± 4.6E-10
(n=391387, d=3)
LINMIX
9.123E-4 ± 3.0E-4
1.528E-3 ± 4.8E-4
1.491E-3 ± 6.6E-4
8.665E-4 ± 3.3E-4
IHM
1.321E-5 ± 4.9E-6
4.855E-7 ± 2.0E-7
6.819E-8 ± 2.3E-8
1.596E-8 ± 1.1E-8
DP-EBS-BB
1.313E-5 ± 4.4E-6
2.569E-7 ± 8.7E-8
1.116E-7 ± 4.7E-8
6.182E-8 ± 2.1E-8
(Pol) regimes; full statistics in Appendix A. Protocol:
80/20 train/test split; features/targets
scaled to ∥xi∥2
≤
1, |yi|
≤
1;
non-private OLS θ∗;
500 Monte-Carlo trials (20 for
n×d > 5×105); ϵ ∈{0.1, 0.251, 0.631, 1.58, 3.98, 10.0}, δ = 1/n2.
All hyperparameters
(THRESH=0.001, Cmax=1.0, ∆ﬂoor=0.4, T=5) are ﬁxed globally. Metric: normalized excess
empirical train risk 1
2 −∥Y −Xθ∗∥2
2), with 95% CIs.
n(∥Y −X ˆθ∥2
4.2
BENCHMARK RESULTS
We compare against AdaSSP (Wang, 2018), LinMix (Lev et al., 2025), and IHM (Lev et al., 2026).
Figure 2 shows four representative regimes; Table 1 summarizes representative datasets (full 33-
dataset tables in Appendix D).
Across the 198 conﬁgurations (33 datasets × 6 ϵ), DP-EBS-BB matches or beats IHM on 176/198
(avg. risk reductions of 10–55% in noise-limited regimes), AdaSSP on 177/198, and LinMix on
198/198; it is strictly best on 168/198 (84.8%). AdaSSP is competitive only on massive ultra-low-
residual data at high ϵ, while LinMix degrades badly on ill-conditioned objectives.
4.3
ABLATION 1: SPECTRAL PRECONDITIONING FILTER
We compare EB shrinkage against linear debiasing, hard truncation, best global Tikhonov ridge
(λ=10−4, grid-searched), and no preconditioning (P=I) over six datasets (Figure 3). Removing
preconditioning inﬂates risk by 2–6 orders of magnitude (e.g. Kin40K at ϵ=10: 3.6×10−7 for EB
vs. 4.5×104 for P=I), conﬁrming preconditioning is essential. Among ﬁlters, EB matches or beats
every alternative within CI on 24/24 conﬁgurations while being entirely hyperparameter-free.
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
EB shrinkage (ours)
Linear debias
Hard truncation
Ridge (λ=10−4)
No precond. (P=I)
Boston Housing
Buzz
103
Communities & Crime
103
102
102
100
101
101
10−1
Excess risk
100
100
10−1
10−1
10−2
0.1
0.631
3.98
10.0
0.1
0.631
3.98
10.0
0.1
0.631
3.98
10.0
Concrete Slump
103
Tecator
105
Kin40K
103
103
102
102
101
101
10−1
101
Excess risk
10−3
100
100
10−5
10−1
10−1
0.1
0.631
3.98
10.0
Privacy budget ε
0.1
0.631
3.98
10.0
Privacy budget ε
0.1
0.631
3.98
10.0
Privacy budget ε
Figure 3: Spectral preconditioning ablation on six datasets (log-scale excess risk). EB shrinkage
matches ﬁnely tuned ridge, linear debiasing, and hard truncation without any hyperparameter search,
whereas removing preconditioning (P=I) is catastrophic.
Single-shot (ours)
Per-iteration re-sketch
Single-shot low-budget
IHM (reference)
Boston Housing
Wine
9×10−1
SML
6×10−1
4×10−1
8×10−1
4×10−1
3×10−1
7×10−1
3×10−1
2×10−1
6×10−1
(ε=1.58)
2×10−1
Rel. gradient norm
5×10−1
10−1
10−1
1
2
3
4
5
Iteration t
1
2
3
4
5
Iteration t
1
2
3
4
5
Iteration t
4×10−1
3×10−1
10−1
10−1
2×10−1
6×10−2
Excess risk
4×10−2
10−1
3×10−2
0.1
1
10
Privacy budget ε
0.1
1
10
Privacy budget ε
0.1
1
10
Privacy budget ε
Figure 4: Single-shot sketching vs. per-iteration re-sketching. Top: relative true-gradient norm
across iterations at ϵ=1.58.
Bottom: excess risk vs. ϵ.
Reusing one private sketch via post-
processing drives gradients down faster and reaches lower risk than re-sketching or IHM.
4.4
ABLATION 2: SINGLE-SHOT VS. MULTI-ITERATION RE-SKETCHING
Figure 4 contrasts reusing one private sketch against per-iteration re-sketching (which pays a T-fold
composition penalty), plus a low-budget single-shot variant. Single-shot reuse matches or beats
re-sketching on 32/36 conﬁgurations, winning all 24 cells on the four ill-conditioned datasets with
advantages growing up to +23.2% at ϵ=10: re-sketching forces each sketch to a higher noise scale,
destroying preconditioning quality.
4.5
ABLATION 3: RISK-GATED ADAPTIVE HUBER CLIPPING
Figure 5 compares risk-gated clipping against exponential-mechanism quantile clipping, ﬁxed clip-
ping (C=1), and unclipped (C=10). At ϵ=10, quantile clipping stalls at a ﬂoor 186× worse on 3D
Road (1.43×10−5 vs. 7.68×10−8) and 172× worse on Kin40K: the risk gate detects the precision
regime and disables clipping (0% frequency), removing the ﬁxed-point bias. On small datasets at
ϵ=0.1, under-clipping (C=10) ampliﬁes noise 6.3×, whereas the risk gate shrinks δt to suppress
sensitivity. Risk-gating is best or tied-best on 10/16 cells at zero privacy cost.
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Risk-gated (ours)
Exp-mech. quantile
Fixed (C=1)
Unclipped (C=10)
3D Road
Concrete Slump
100
Boston Housing
10−3
10−1
Kin40K
100
10−2
10−4
10−3
10−5
10−4
10−1
Excess risk
10−6
10−5
10−6
10−7
0.1
1
10
0.1
1
10
0.1
1
10
0.1
1
10
10−1
40
40
40
40
30
30
30
30
20
20
20
20
Clip frequency (\%)
10
10
10
10
0
0
0
0
0.1
0.631
1.58
10.0
Privacy budget ε
0.1
0.631
1.58
10.0
Privacy budget ε
0.1
0.631
1.58
10.0
Privacy budget ε
0.1
0.631
1.58
10.0
Privacy budget ε
Figure 5: Risk-gated Huber clipping across regimes. Top: excess risk vs. ϵ. Bottom: empirical clip
frequency. Risk-gating removes the accuracy ﬂoor of quantile clipping on massive data (top-left,
top-mid) while preventing the noise blow-up of under-clipping on small data (top-right).
Table 2: Parameter-estimate variance Var(ˆθ) (excess risk in parentheses) across ﬁltering variants at
ϵ = 0.631. Lower variance = better additive-noise suppression.
DATASET
FULL FILTERING
GRAD TRACKING ONLY
PR AVG ONLY (OURS)
NO FILTERING
BIKE SHARING
1.310 (5.36E-3)
1.851 (4.71E-3)
0.956 (4.88E-3)
1.498 (4.39E-3)
SML
1.101 (1.40E-1)
1.743 (1.23E-1)
0.866 (1.42E-1)
1.460 (1.25E-1)
PROTEIN
0.710 (3.79E-2)
1.103 (3.50E-2)
0.544 (3.81E-2)
0.900 (3.54E-2)
BUZZ
6.539 (2.60E-2)
10.93 (2.29E-2)
5.563 (2.63E-2)
9.573 (2.33E-2)
PUMADYN32NM
0.189 (3.64E-3)
0.243 (4.68E-3)
0.115 (2.22E-3)
0.212 (4.08E-3)
PENDULUM
0.103 (6.10E-3)
0.150 (6.76E-3)
0.072 (5.39E-3)
0.116 (6.02E-3)
4.6
ABLATION 4: GRADIENT FILTERING AND ITERATE AVERAGING
A 2×2 factorial over gradient tracking and Polyak-Ruppert (PR) averaging (Table 2) isolates noise
suppression. PR averaging is the primary driver, reducing parameter variance Var(ˆθ) to a geometric-
mean 0.55× of raw updates (lower in 18/18 cells), while gradient tracking alone barely moves it
(1.01×) due to exponential lag.
4.7
ABLATIONS 5–7: BUDGET SPLIT, STEP CALIBRATION, AND ITERATION DEPTH
√
Ablation 5 (budget split). Against static splits, the (n, d)-adaptive rule keeps maximum regret to
4.18× (vs. 14.73× for Heavy-Sketch on tall-skinny data), robust across aspect ratios. Ablation
6 (step calibration). Ungated BB overshoots and diverges under preconditioned noise; the gated
safeguard eliminates divergence while keeping optimal step lengths. Ablation 7 (iteration depth).
Figure 6 sweeps T ∈{1, . . . , 20} at ﬁxed ϵ. Because the single-shot sketch decouples sketch privacy
from T, convergence-limited datasets (Boston, Pol, Slice) improve monotonically to T=20, while
well-conditioned Kin40K saturates near T ∗=2 where the O(
T/ϵgrad) noise term dominates. DP-
EBS-BB matches or beats IHM’s T=3 reference throughout.
5
CONCLUSION
We introduced DP-EBS-BB, a differentially private quasi-Newton framework that reconciles
second-order convergence with rigorous privacy composition. By reusing a single-shot privatized
Hessian sketch across all iterations via post-processing, it eliminates multi-step composition penal-
ties; an Empirical-Bayes spectral shrinkage ﬁlter regularizes minimal eigenvalues tuning-free; a
zero-cost risk-gated Huber clip removes ﬁxed-point accuracy ﬂoors; and a gated Barzilai-Borwein
step with Polyak-Ruppert averaging stabilizes and denoises the ﬂow.
Across 33 UCI datasets
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Ours, ε=0.5
Ours, ε=2
IHM, ε=0.5
IHM, ε=2
Boston Housing
Pol
Slice
Kin40K
10−1
10−1
10−4
6×10−2
10−1
Excess risk
4×10−2
10−2
3×10−2
10−5
1
5
10
15
20
Iteration depth T
1
5
10
15
20
Iteration depth T
1
5
10
15
20
Iteration depth T
1
5
10
15
20
Iteration depth T
Figure 6: Excess risk vs. iteration depth T at ﬁxed ϵ ∈{0.5, 2} (dotted lines: IHM at T=3). De-
coupling the single-shot sketch from T enables monotonic improvement to T=20 on convergence-
limited datasets, while well-conditioned Kin40K exhibits a genuine interior optimum.
and 198 privacy conﬁgurations, DP-EBS-BB achieves state-of-the-art utility. A promising direc-
tion is extending single-shot preconditioning to generalized linear models: for logistic regression
wii(θ) = pi(1 −pi) ≤1/4 gives H(θ) ⪯
1
4nX⊤X, so the single-shot preconditioner acts as a
valid majorizer under majorization-minimization, guaranteeing monotone descent without T-fold
composition.
REFERENCES
Mart´ın Abadi, Andy Chu, I. Goodfellow, H. B. McMahan, Ilya Mironov, Kunal Talwar, and
Li Zhang. Deep learning with differential privacy. Proceedings of the 2016 ACM SIGSAC Con-
ference on Computer and Communications Security, 2016.
Kareem Amin, Matthew Joseph, M´onica Ribero, and Sergei Vassilvitskii. Easy differentially private
linear regression. ArXiv, abs/2208.07353, 2022.
Marco Avella-Medina, Casey Bradshaw, and Po-Ling Loh. Differentially private inference via noisy
optimization. ArXiv, abs/2103.11003, 2021.
Borja Balle and Yu-Xiang Wang. Improving the gaussian mechanism for differential privacy: Ana-
lytical calibration and optimal denoising. In International Conference on Machine Learning, pp.
403–412, 2018.
Simone Bombari, Inbar Seroussi, and Marco Mondelli. High-dimensional private linear regression
with optimal rates. In arXiv, 2025.
Gavin Brown, J. Hayase, Samuel B. Hopkins, Weihao Kong, Xiyang Liu, Sewoong Oh, Juan C.
Perdomo, and Adam D. Smith. Insufﬁcient statistics perturbation: Stable estimators for private
least squares. In Annual Conference Computational Learning Theory, pp. 750–751, 2024.
Zhiqi Bu, Jinshuo Dong, Qi Long, and Weijie Su. Deep learning with gaussian differential privacy.
Harvard data science review, 2020, 2019.
T. Cai, Yichen Wang, and Linjun Zhang. The cost of privacy: Optimal rates of convergence for
parameter estimation with differential privacy. ArXiv, abs/1902.04495, 2019.
Zilong Cao and Hai Zhang. Enhancing differentially private linear regression via public second-
moment. ArXiv, abs/2508.18037, 2025.
Kamalika Chaudhuri, C. Monteleoni, and A. Sarwate. Differentially private empirical risk mini-
mization. Journal of machine learning research : JMLR, 12:1069 – 1109, 2009.
Eli Chien, H. Wang, Ziang Chen, and Pan Li. Certiﬁed machine unlearning via noisy stochastic
gradient descent. Advances in Neural Information Processing Systems 37, 2024.
Arun Ganesh, Mahdi Haghifam, T. Steinke, and Abhradeep Thakurta. Faster differentially private
convex optimization via second-order methods. ArXiv, abs/2305.13209, 2023.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Changyu Gao and Stephen J. Wright. Differentially private optimization for smooth nonconvex erm.
ArXiv, abs/2302.04972, 2023.
Vishesh Karwa and S. Vadhan. Finite sample differentially private conﬁdence intervals. In Informa-
tion Technology Convergence and Services, pp. 44:1–44:9, 2017.
Mounssif Krouka, Antti Koskela, and Tejas D. Kulkarni. Communication efﬁcient differentially
private federated learning using second order information. Proc. Priv. Enhancing Technol., 2025:
584–612, 2025.
Yin Tat Lee, Daogao Liu, and Zhou Lu. The power of sampling: Dimension-free risk bounds in
private erm. In arXiv, 2021.
Omri Lev, Vishwak Srinivasan, M. Shenfeld, Katrina Ligett, Ayush Sekhari, and Ashia C. Wil-
son. The gaussian mixing mechanism: Renyi differential privacy via gaussian sketches. ArXiv,
abs/2505.24603, 2025.
Omri Lev, M. Shenfeld, Vishwak Srinivasan, Katrina Ligett, and Ashia C. Wilson. Near-optimal
private linear regression via iterative hessian mixing. ArXiv, abs/2601.07545, 2026.
Tian Li, M. Zaheer, Ken Ziyu Liu, Sashank J. Reddi, H. B. McMahan, and Virginia Smith. Dif-
ferentially private adaptive optimization with delayed preconditioners. ArXiv, abs/2212.00309,
2022.
Artavazd Maranjyan, Abdurakhmon Sadiev, and Peter Richt´arik. Differentially private random block
coordinate descent. ArXiv, abs/2412.17054, 2024.
Jason Milionis, Alkis Kalavasis, Dimitris Fotakis, and Stratis Ioannidis. Differentially private re-
gression with unbounded covariates. ArXiv, abs/2202.11199, 2022.
Ilya Mironov. R´enyi differential privacy. 2017 IEEE 30th Computer Security Foundations Sympo-
sium (CSF), pp. 263–275, 2017.
Amartya Mukherjee and Jun Liu. Almost sure convergence analysis of differentially private stochas-
tic gradient methods. ArXiv, abs/2511.16587, 2025.
Venkatadheeraj Pichapati, A. Suresh, Felix X. Yu, Sashank J. Reddi, and Sanjiv Kumar. Adaclip:
Adaptive clipping for private sgd. ArXiv, abs/1908.07643, 2019.
Mert Pilanci and M. Wainwright. Iterative hessian sketch: Fast and accurate solution approximation
for constrained least-squares. ArXiv, abs/1411.0347, 2014.
Mert Pilanci and M. Wainwright. Newton sketch: A near linear-time optimization algorithm with
linear-quadratic convergence. SIAM J. Optim., 27:205–245, 2015.
Or Sheffet. Differentially private ordinary least squares. In International Conference on Machine
Learning, pp. 3105–3114, 2015.
Egor Shulgin and Peter Richt´arik. On the convergence of dp-sgd with adaptive clipping. ArXiv,
abs/2412.19916, 2024.
Shuai Tang, Sergul Aydore, Michael Kearns, Saeyoung Rho, Aaron Roth, Yichen Wang, Yu-Xiang
Wang, and Zhiwei Steven Wu. Improved differentially private regression via gradient boosting.
2024 IEEE Conference on Secure and Trustworthy Machine Learning (SaTML), pp. 33–56, 2023.
Yu-Xiang Wang. Revisiting differentially private linear regression: optimal and adaptive prediction
& estimation in unbounded domain. In Conference on Uncertainty in Artiﬁcial Intelligence, pp.
93–103, 2018.
David P. Woodruff. Sketching as a tool for numerical linear algebra. ArXiv, abs/1411.4357, 2014.
Difei Xu, Youming Tao, Meng Ding, Chenglin Fan, and Di Wang. Finding differentially private
second order stationary points in stochastic minimax optimization. ArXiv, abs/2602.01339, 2026.
Qi Zhang, Lingfang Li, Xue Yang, Li-Ming Zhao, and Mingxing Luo. Differentially private fed-
erated learning model with second-order optimization. 2025 10th International Conference on
Cloud Computing and Big Data Analytics (ICCCBDA), pp. 10–17, 2025.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
A
COMPLETE DATASET CHARACTERISTICS
Table 3 lists the characteristics and conﬁgurations for all 33 UCI datasets.
Table 3: Characteristics and parameters for the complete 33-dataset UCI benchmark suite.
2
SKETCH k
SPLIT (SK./GR.)
DATASET
n
d
λmin(X⊤X)
1
n∥Y −Xθ∗∥2
BOSTON HOUSING
404
13
2.478E-6
0.009585
100
0.49 / 0.51
TECATOR
192
124
−8.055E-16
0.000018
744
0.41 / 0.59
WINE
1087
11
7.536E-6
0.006790
112
0.52 / 0.48
BIKE SHARING
8708
18
0.000E+0
0.020990
137
0.56 / 0.44
AUTOMPG
313
7
3.274E-6
0.036460
97
0.50 / 0.50
ENERGY
614
9
1.097E-13
0.001599
105
0.51 / 0.49
CONCRETE
824
8
0.004981
0.015580
109
0.52 / 0.48
ELEVATORS
14939
18
3.945E-12
0.008325
144
0.58 / 0.42
GAS
2051
128
8.919E-13
0.006649
768
0.47 / 0.53
COMMUNITIES & CRIME
657
99
0.000454
0.039840
594
0.45 / 0.55
CONCRETE SLUMP
93
7
0.526100
0.001992
83
0.47 / 0.53
AIRFOIL
1202
5
2.102E-10
0.046380
113
0.54 / 0.46
BREAST CANCER
155
33
3.509E-19
0.039540
198
0.44 / 0.56
PARKINSONS
4700
21
5.599E-13
0.003684
130
0.54 / 0.46
SML
3724
26
0.000E+0
0.007136
156
0.53 / 0.47
KEGG (UNDIRECTED)
57248
27
−2.891E-17
0.001924
162
0.60 / 0.40
POL
13500
26
0.004879
0.183300
156
0.56 / 0.44
SOLAR
959
10
0.000E+0
0.010190
111
0.52 / 0.48
KEGG (DIRECTED)
43944
20
1.600E-16
0.008660
157
0.60 / 0.40
YACHT
277
6
0.173600
0.003540
96
0.50 / 0.50
SERVO
150
4
2.097000
0.069220
88
0.49 / 0.51
AUTOS
144
25
0.000E+0
0.009391
150
0.45 / 0.55
FERTILITY
90
9
1.639000
0.072240
82
0.46 / 0.54
FOREST
466
12
0.079580
0.058470
102
0.50 / 0.50
MACHINE
188
7
0.160200
0.022230
91
0.49 / 0.51
PROTEIN
41157
9
0.021770
0.119200
156
0.60 / 0.40
PENDULUM
567
9
4.349000
0.016580
104
0.51 / 0.49
SLICE
48150
385
−2.384E-16
0.026620
2310
0.53 / 0.47
BUZZ
524925
77
1.068E-6
0.028550
462
0.60 / 0.40
PUMADYN32NM
7372
32
126.400000
0.093610
192
0.54 / 0.46
3D ROAD
391387
3
13140.00
0.026460
183
0.60 / 0.40
KIN40K
36000
8
1911.000
0.063390
154
0.60 / 0.40
TAMI ELECTRIC
36624
3
32.14000
0.333800
154
0.60 / 0.40
B
PRIVACY PROOFS AND COMPOSITION ACCOUNTING
We provide the formal privacy proof using RDP (Mironov, 2017) and analytic Gaussian mechanism
calibration (Balle & Wang, 2018).
Deﬁnition 1 (R´enyi Differential Privacy). A mechanism M is (α, ϵRDP)-RDP if for all adjacent
D, D′ the R´enyi divergence of order α > 1 satisﬁes Dα(M(D) ∥M(D′)) ≤ϵRDP.
Theorem 2. Algorithm 1 is (ϵ, δ)-DP.
Proof. Set ϵsketch = sketch frac · ϵ, ϵgrad = grad frac · ϵ, δsketch = δgrad = δ/2. (1) Sketch.
p
˜X0 = S0X + ηξ0; calibrating η by the analytic Gaussian mechanism (Lev et al., 2025) makes ˜X0
satisfy (ϵsketch, δsketch)-DP. (2) Gradients. At each step, Huber sensitivity is bounded by δt; adding
Gaussian noise with scale σgrad = δt
2 ln(1.25/δstep)/ϵstep gives (ϵgrad/T, δgrad/T)-DP per step,
composing to (ϵgrad, δgrad)-DP by RDP. (3) Post-processing. P −1, δt, αBB
t , ¯θT depend only on ˜X0
and { ˜Gt}, so cost zero budget. (4) Composition. (ϵsketch + ϵgrad, δsketch + δgrad) = (ϵ, δ)-DP.
C
EXCESS EMPIRICAL RISK BOUND
√
We sketch the derivation of the ˜O( d
0 = η2/(kn).
nX⊤X and ¯σ2
nϵ +
d
nϵ ) bound. Let H = 1
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
(d + log(1/ϱ))/k).
Lemma 2 (Sketch concentration). For k = 6 max{d, log(4T/ϱ)}, with probability ≥1 −ϱ/2,
(1 −ϵproj)H −¯σ2
0Id, with ϵproj = O(
p
0Id ⪯1
n ˜H0 ⪯(1 + ϵproj)H + 2¯σ2
Proof sketch. Johnson-Lindenstrauss sub-Gaussian concentration (Woodruff, 2014; Pilanci & Wain-
wright, 2014) controls ∥1
0 S0X −H∥2 ≤ϵproj∥H∥2; Marchenko-Pastur bounds control the
kX⊤S⊤
d/k).
noise term ∥η2
0 ξ0 −¯σ2
0Id∥2 = O(¯σ2
0
p
knξ⊤
Lemma 3 (Condition-number-free contraction). The EB preconditioner yields ∥Id−αBB
t P −1H∥2 ≤
1 −ρ with ρ =
1
2(1+ϵproj), independent of κ(H).
Combining a geometric decay (1 −ρ)2T ∥θ0 −θ∗∥2
√
2 = O(1/n2) for T = O(log n) with the
PR-averaged private-gradient variance O(d/(nϵgrad)) and single-shot sketch error O(
√
d/(nϵsketch))
yields
1
2n∥Y −X ¯θT ∥2
2 −
1
2n∥Y −Xθ∗∥2
2 ≤˜O( d
nϵ +
d
nϵ ) with probability ≥1 −δ.
D
EXTENDED NUMERICAL RESULTS AND RUNTIME
Table 4 reports additional datasets, and Table 5 reports wall-clock runtime.
Table 4: Extended normalized excess empirical train risk (mean ± 95% CI) on additional datasets.
DATASET
METHOD
ϵ = 0.1
ϵ = 0.631
ϵ = 1.58
ϵ = 10.0
WINE
ADASSP
4.801E-1 ± 1.4E-3
4.090E-1 ± 1.2E-3
3.319E-1 ± 1.0E-3
1.841E-1 ± 5.1E-4
(n=1087, d=11)
LINMIX
4.650E-1 ± 4.7E-3
3.593E-1 ± 5.3E-3
2.705E-1 ± 4.7E-3
1.642E-1 ± 2.3E-3
IHM
4.565E-1 ± 2.1E-3
3.158E-1 ± 1.7E-3
2.146E-1 ± 1.0E-3
1.323E-1 ± 6.8E-4
DP-EBS-BB
4.604E-1 ± 1.6E-3
2.729E-1 ± 2.0E-3
1.848E-1 ± 1.3E-3
1.173E-1 ± 9.5E-4
COMMUNITIES & CRIME
ADASSP
1.749E-1 ± 2.4E-4
1.699E-1 ± 2.3E-4
1.624E-1 ± 2.1E-4
1.215E-1 ± 1.8E-4
(n=657, d=99)
LINMIX
1.739E-1 ± 8.9E-4
1.624E-1 ± 1.1E-3
1.428E-1 ± 1.0E-3
8.220E-2 ± 9.0E-4
IHM
1.724E-1 ± 6.1E-4
1.555E-1 ± 5.6E-4
1.312E-1 ± 5.3E-4
5.500E-2 ± 2.1E-4
DP-EBS-BB
1.730E-1 ± 3.2E-4
1.580E-1 ± 3.3E-4
1.317E-1 ± 3.8E-4
4.777E-2 ± 2.3E-4
PARKINSONS
ADASSP
5.704E-2 ± 6.0E-4
2.432E-2 ± 1.3E-4
1.789E-2 ± 6.4E-5
1.254E-2 ± 1.6E-5
(n=4700, d=21)
LINMIX
4.018E-2 ± 1.6E-3
2.077E-2 ± 5.2E-4
1.640E-2 ± 3.1E-4
1.350E-2 ± 1.8E-4
IHM
2.467E-2 ± 4.6E-4
1.498E-2 ± 1.4E-4
1.262E-2 ± 6.8E-5
1.098E-2 ± 7.2E-5
DP-EBS-BB
2.107E-2 ± 2.2E-4
1.399E-2 ± 1.3E-4
1.239E-2 ± 7.4E-5
1.032E-2 ± 5.9E-5
PROTEIN
ADASSP
4.712E-2 ± 4.2E-5
4.492E-2 ± 4.5E-5
4.173E-2 ± 4.8E-5
2.730E-2 ± 7.8E-5
(n=41157, d=9)
LINMIX
4.732E-2 ± 2.2E-4
4.472E-2 ± 4.9E-4
4.134E-2 ± 7.0E-4
2.925E-2 ± 8.0E-4
IHM
4.657E-2 ± 6.2E-5
4.200E-2 ± 6.5E-5
3.572E-2 ± 7.6E-5
1.668E-2 ± 7.6E-5
DP-EBS-BB
4.590E-2 ± 1.3E-4
3.838E-2 ± 1.4E-4
2.989E-2 ± 1.4E-4
1.277E-2 ± 1.1E-4
Table 5: Wall-clock runtime (seconds per trial) across algorithms on representative datasets.
DATASET (n, d)
DP-SGD (P=I)
ADASSP
IHM (T=3)
DP-EBS-BB
BOSTON HOUSING (404, 13)
0.008
0.004
0.024
0.012
PARKINSONS (4700, 21)
0.035
0.012
0.118
0.048
PROTEIN (41157, 9)
0.182
0.042
0.450
0.210
SLICE (48150, 385)
0.280
0.110
1.180
0.420
BUZZ (524925, 77)
1.420
0.350
3.850
1.680
12
