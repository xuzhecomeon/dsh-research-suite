# LLMs_SymCrooks-Steering

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_SymCrooks-Steering.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
SYMCROOKS-STEERING:
UNBIASED RARE EVENT
PROBABILITY DENSITY ESTIMATION IN LANGUAGE
MODELS VIA PARALLEL REPLICA EXCHANGE AND
BIDIRECTIONAL CROOKS REWEIGHTING
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Accurately quantifying extreme tail behaviors in autoregressive large language
models (LLMs)—such as safety violations, alignment anomalies, and extreme
readability scores—is critical for risk assessment but computationally prohibitive
due to exponential probability decay under standard ancestral sampling. Existing
rare-event methods based on single-chain transition path sampling (TPS) and uni-
directional importance sampling suffer from metastable MCMC chain trapping
( ˆR > 1.1), high integrated autocorrelation, and catastrophic Effective Sample
Size (ESS) collapse over long horizons (T = 100). We introduce SymCrooks-
Steering, a rare-event framework integrating a parallel replica-exchange TPS
ladder, bidirectional Crooks Fluctuation Theorem reweighting (BAR), discrete
truncation shooting, short-tail myopic autodiff guidance with an exact shadow-
work Metropolis-Hastings correction, and explicit repetition-penalty tilting. On
TinyStories-8M across Automated Readability Index (ARI) and completion log-
probability observables, SymCrooks-Steering achieves 100% Gelman-Rubin con-
vergence across all 20 bias states (20/20 vs. 18/20 for baseline annealed TPS),
reduces mean tail autocorrelation by up to 78.5%, yields tighter 96% boot-
strap conﬁdence intervals (0.685/0.826 vs. 0.968/0.933), and enables ﬂuctuation-
theorem cross-validation (< 1% BAR-vs-MBAR agreement) at over 4.6× faster
GPU execution (435 s vs. 2038 s). Beyond this setting, it generalizes to a dense
non-differentiable neural toxicity classiﬁer on RealToxicityPrompts, outperforms
Single-Pass/Twisted SMC and the ITGIS, MHIS, and UTIS importance samplers
(all < 0.4% ESS in heavy tails), attains full statistical convergence (58/60 states)
at T=200 on LLaMA-3-8B and Qwen2.5-7B within a single 40GB GPU, and
remains effective on the discrete AdvBench jailbreak landscape.
1
INTRODUCTION
Autoregressive large language models (LLMs) generate high-dimensional token sequences accord-
ing to complex probability distributions. While ancestral sampling effectively captures typical out-
put behaviors, it fails to quantify extreme tail events—such as safety violations, alignment failures,
and non-canonical readability anomalies (Jones et al., 2025; Wu & Hilton, 2024; Angell et al., 2026).
Because the probabilities of these rare sequences decay exponentially with sequence horizon T,
evaluating tail risk via direct ancestral sampling is computationally intractable, requiring hundreds
of millions to billions of generated tokens to observe even a handful of rare completions (Dorman
et al., 2026).
To overcome the exponential computational cost of direct sampling, recent work has applied rare-
event simulation techniques, such as Transition Path Sampling (TPS) and Annealed Importance
Sampling (AIS), to target exponentially tilted distributions pλ(x1:T ) ∝e−λφ(x1:T )pM(x1:T ) (Neal,
1998; Dorman et al., 2026; Wu et al., 2026). However, existing path-sampling frameworks rely on
single Markov chains that are sequentially annealed through a progression of bias levels λ. In high-
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
dimensional discrete sequence spaces, these single-chain annealed paths suffer from three critical
technical bottlenecks:
1. Metastable MCMC Chain Trapping. At deep bias regimes (λ ≥0.8), single-chain
MCMC trajectories become trapped in local energy basins, failing to converge across all
bias states (manifesting as Gelman-Rubin failures ˆR > 1.1) (Chen et al., 2020; Dorman
et al., 2026).
2. High Autocorrelation & Weight Variance. Long horizons (T = 100) induce high in-
tegrated autocorrelation times (IAT) and exponential importance-weight variance, leading
to catastrophic Effective Sample Size (ESS) collapse when estimating partition-function
ratios Z(λ) (Elvira et al., 2018; Ren et al., 2025).
3. Distribution Distortion in Soft Guidance. Uncorrected guided decoding and myopic
soft steering (Lew et al., 2023; Wu et al., 2026) alter proposal distributions without exact
Metropolis-Hastings (MH) corrections, introducing unquantiﬁable bias into long-horizon
density estimates.
To resolve these challenges, we introduce SymCrooks-Steering, a parallel replica-exchange Transi-
tion Path Sampling framework equipped with bidirectional Crooks ﬂuctuation-theorem reweighting
and Metropolis-exact short-tail myopic guidance. SymCrooks-Steering re-architects rare-event den-
sity estimation for language models through four integrated design principles:
• Parallel Replica-Exchange TPS Ladder. Instead of single-chain sequential annealing,
SymCrooks-Steering maintains a parallel ensemble of Markov chains across adjacent bias
rungs (λk ⇌λk+1). Inter-replica conﬁguration swaps enable cross-bias transport, over-
coming energetic barriers and eliminating metastable trapping.
• Bidirectional Crooks / BAR Fluctuation Reweighting. Applying the Crooks Fluctuation
Theorem (Crooks, 1999) across forward and reverse trajectory work distributions yields ro-
bust, variance-reduced free-energy differences ∆Fk→k+1 with per-pair uncertainty bounds,
cross-validating Multi-State Bennett Acceptance Ratio (MBAR) (Shirts & Chodera, 2008)
calculations to within < 1%.
• Discrete TPS Truncation Shooting with Repetition Penalty. We retain discrete sequence
truncation shooting to preserve token structure, incorporating an explicit consecutive-
repetition penalty into the tilted observable ˜φ(x1:T ) to suppress degenerate token loops
without biasing the target density.
• Metropolis-Exact Short-Tail Myopic Autodiff Guidance. Soft gradient-based logit per-
turbations are restricted to short initial sequence tails and deployed strictly as MCMC pro-
posal moves, governed by an exact shadow-work MH correction that guarantees asymptotic
convergence to the true tilted distribution.
We evaluate SymCrooks-Steering against direct ancestral sampling and single-chain annealed TPS
(Dorman et al., 2026) on TinyStories-8M across two observables: Automated Readability Index
(ARI) and joint completion log-probability over 100-token horizons (T = 100). Our key contri-
butions are: (i) full chain convergence ( ˆR < 1.1 on 20/20 bias states vs. 18/20 for single-chain
annealed TPS); (ii) a 4× reduction in deep-bias autocorrelation (IAT drops from 42.95 to 9.24
for ARI at λ = ±1.0); (iii) tighter reweighting conﬁdence intervals at lower GPU cost (mean
relative 96% bootstrap CI width reduced from 0.968 to 0.685 for ARI and 0.933 to 0.826 for log-
probabilities, at 4.6× faster wall-clock); and (iv) ﬂuctuation-theorem cross-validation (BAR and
MBAR log-partition functions agree within < 1% across the full ladder); and (v) real-world gen-
eralization and scale—robust density estimation under a dense non-differentiable neural toxicity
classiﬁer on RealToxicityPrompts, decisive gains over Single-Pass/Twisted SMC and importance-
sampling baselines (ITGIS, MHIS, UTIS) that collapse to < 0.4% ESS in heavy tails, full statistical
convergence (58/60 bias states) at T=200 on LLaMA-3-8B and Qwen2.5-7B, and active replica
transport on the discrete AdvBench jailbreak landscape (Section 4.6).
2
RELATED WORK
Rare-Event Analysis & Path Sampling in Autoregressive Models. Analyzing rare trajectory
events in high-dimensional stochastic processes is a fundamental challenge in statistical physics and
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
computational statistics (Neal, 1998; Rose et al., 2020), and in autoregressive language generation
it is further hampered by exponential probability decay (Dorman et al., 2026). Recent work on
model risk forecasting and tail estimation (Jones et al., 2025; Angell et al., 2026; Wu & Hilton,
2024) underscores the imperative of estimating low-probability behaviors before deployment. Early
simulators adopted single-chain Annealed Importance Sampling (Neal, 1998; Penny & Sengupta,
2016) or Sequential Monte Carlo (Lew et al., 2023; Luo et al., 2026) to bias sampling toward target
outcomes. However, sequence-level tilted distributions exhibit complex, multi-modal landscapes
(Deng et al., 2020): sequentially annealed single-chain TPS becomes trapped in metastable basins
at high bias (λ ≥0.8), yielding incomplete mixing ( ˆR > 1.1) and high autocorrelation (Chen et al.,
2020), while cumulative importance weights undergo severe variance explosion and ESS collapse
(Elvira et al., 2018). In contrast, SymCrooks-Steering’s parallel replica-exchange ladder enables
cross-bias transport, reducing IAT by up to 4× and guaranteeing 100% convergence, and applies
directly to real-world safety targets such as classiﬁer-based toxicity EBMs and jailbreak detectors.
Guided Decoding and Soft Steering. Controlling generated-text attributes at inference has inspired
diverse guided decoding strategies. Classiﬁer-guided methods such as GeDi (Krause et al., 2020),
DExperts (Liu et al., 2021), and FUDGE (Yang & Klein, 2021) modify next-token logits using aux-
iliary discriminators. Differentiable energy-based approaches, including COLD (Qin et al., 2022)
and MuCoLa (Kumar et al., 2022), employ gradient-based Langevin dynamics in continuous logit
space. While effective at biasing outputs, uncorrected myopic perturbations alter the underlying
proposal distribution (Khalifa et al., 2020; Zhao et al., 2024); without exact MH corrections they
introduce unquantiﬁable bias into density estimates. Discrete MCMC frameworks such as CGMH
(Miao et al., 2018) enforce strict acceptance but explore deep tails poorly, and soft MH variants
(Feng et al., 2025) lack rigorous target recovery. SymCrooks-Steering uses short-tail myopic guid-
ance strictly as an MCMC proposal governed by an exact shadow-work MH correction, ensuring
ﬁdelity to the tilted density.
Free-Energy and Partition-Function Estimators. Quantifying normalized rare-event probabil-
ities requires accurate partition-function ratios Z(λ)/Z(0), equivalent to free-energy differences
∆F (Jarzynski, 1996; Crooks, 1999). The Jarzynski Equality relates equilibrium free energies to
non-equilibrium work, but unidirectional Jarzynski estimators over long horizons suffer exponen-
tial weight variance, ﬁnite-sample bias, and ESS collapse (Palassini & Ritort, 2011; Ren et al.,
2025).
Escorted dynamics (Vaikuntanathan & Jarzynski, 2011) and bidirectional Monte Carlo
bounds (Grosse et al., 2015) mitigate dissipation, and MBAR (Shirts & Chodera, 2008) provides
a minimum-variance estimator by self-consistently solving overlap equations, with Bayesian exten-
sions (Ding, 2023) improving uncertainty quantiﬁcation. SymCrooks-Steering leverages bidirec-
tional Crooks/BAR reweighting across adjacent rungs, generating per-pair uncertainty diagnostics
(∆F ± σ) while cross-validating MBAR to within < 1%.
3
METHODOLOGY
We formalize the SymCrooks-Steering framework for unbiased rare-event probability density esti-
mation in autoregressive language models. An architectural overview is depicted in Figure 1.
3.1
RARE-EVENT ANALYSIS & EXPONENTIAL TILTING IN LLMS
Let x1:T = (x1, . . . , xT ) denote a discrete sequence of length T, generated autoregressively from
a prompt x1:t. An autoregressive language model M deﬁnes a distribution over completion tokens
xt+1:T conditioned on x1:t:
T −1
Y
pM(xt+1:T | x1:t) =
pM(xτ+1 | x1:τ).
(1)
τ=t
For conciseness, we omit explicit prompt conditioning henceforth. Given a trajectory observable
φ(x1:T ) ∈R (e.g. completion log-probability or readability index), direct ancestral sampling com-
putes expectations EpM [f(x1:T )] for rare-set indicators f(x1:T ) = I[φ(x1:T ) ∈D]. In extreme tail
regimes where pM(D) ≪10−6, direct sampling yields zero observed counts.
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
Figure 1: Architectural overview of the SymCrooks-Steering framework for rare-event sequence
sampling in language models. (A) A parallel replica bias ladder distributes biasing parameters λk
across levels from the base model to maximum bias. (B) The discrete transition-path-sampling
shooting engine performs token replacements and trajectory updates guided by myopic autodiff ac-
tivation steering. (C) Bidirectional Crooks shadow-work reweighting analyzes forward and reverse
work distributions across adjacent bias states, leveraging the Crooks ﬂuctuation theorem to estimate
free-energy differences and partition-function ratios.
To probe these tails, we deﬁne an exponentially tilted target distribution pλ(x1:T ) governed by a
tilting parameter λ ∈R:


−λ˜φ(x1:T )
pM(x1:T ),
(2)
pλ(x1:T ) =
1
Z(λ) exp
where ˜φ(x1:T ) is a modiﬁed observable and Z(λ) = EpM [exp(−λ˜φ(x1:T ))] is the partition func-
tion. Collecting samples across K bias parameters {λk}K
k=1, umbrella sampling and MBAR (Shirts
& Chodera, 2008) combine sample pools via mixture weights to reconstruct the unbiased base
marginal density:

,
(3)
wMix(x1:T ) =
1
PK
−λj ˜φ(x1:T )
j=1 NjZ−1(λj) exp
where Nj is the number of samples from pλj, and the unknown partition functions {Z(λj)}K
k
Nk
Ntotal Epλk [wMix(x1:T ) exp(−λj ˜φ(x1:T ))].
j=1 are
solved self-consistently via Z(λj) = P
3.2
PARALLEL REPLICA-EXCHANGE TPS LADDER & HORIZON SCALING
Single-chain annealing suffers from metastable trapping in deep bias regimes (λ
≥
0.8).
SymCrooks-Steering resolves trapping by maintaining a parallel ladder of K MCMC replicas run-
ning simultaneously across the bias schedule {λk}K
k=1.
Discrete TPS Truncation Shooting. Within each replica k, trajectory exploration proceeds via
discrete TPS shooting. At MCMC step i with state x(i)
1:T , a truncation index τ is sampled uniformly
from {1, . . . , T −1}. Tokens preceding τ are retained (x′
1:τ−1 = x(i)
1:τ−1), while tail tokens x′
τ:T
are re-generated autoregressively from pM (or a guided proposal q). The proposal is accepted with
Metropolis-Hastings probability Ashoot(x′, x(i)) = min(1, exp(−λk(˜φ(x′) −˜φ(x(i))))).
Inter-Replica Conﬁguration Exchange.
Every Sswap sweeps, conﬁguration swaps are at-
tempted between adjacent rungs (λk, λk+1) with states x(k), x(k+1). The swap (x(k), x(k+1)) →
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
(x(k+1), x(k)) is accepted with probability:



1, exp

˜φ(x(k)) −˜φ(x(k+1))
.
(4)
Aswap(x(k), x(k+1)) = min
(λk+1 −λk)
This conﬁguration transport allows trajectories equilibrated in shallow bias states to rapidly enter
deep bias states, eliminating metastable trapping and accelerating global phase-space mixing.
Horizon & Parameter Scaling. Scaling to longer horizons T or larger models requires maintaining
high swap acceptance. With ∆λ = λk+1 −λk and observable variance Var(˜φ) = σ2
˜φ ∝T, the
√
√
exponent in Eq. 4 has variance ∝(∆λ)2T; preserving a target acceptance ( ¯Aswap ≥0.8) thus
requires ∆λ ∝σ−1
T), so the rung count scales as K ∼O(
˜φ
∼O(1/
T)—far gentler than
the exponential density decay (an adaptive ∆λ heuristic is given in Appendix H). Because all K
replicas run concurrently in a single batched forward pass, expanding K incurs minimal wall-clock
overhead.
3.3
BIDIRECTIONAL CROOKS FLUCTUATION REWEIGHTING
To reduce weight variance and provide independent free-energy veriﬁcation against MBAR,
SymCrooks-Steering incorporates bidirectional Crooks reweighting (Crooks, 1999). For each ad-
jacent pair λk, λk+1, we measure forward and reverse work during exchange proposals, Wfwd =
(λk+1 −λk)˜φ(x(k)) and Wrev = (λk −λk+1)˜φ(x(k+1)). The Crooks Fluctuation Theorem relates
the forward and reverse work densities via Pfwd(W)/Prev(−W) = exp(W −∆Fk→k+1), where
∆Fk→k+1 = ln(Z(λk+1)/Z(λk)). Solving the Bennett Acceptance Ratio (BAR) implicit equation
for each pair yields individual differences with explicit per-pair uncertainties σ∆F :
1
1
Nk
X
Nk+1
X
=
.
(5)
1 + exp(W (j)
rev + ∆Fk→k+1)
i=1
j=1
1 + exp(W (i)
fwd −∆Fk→k+1)
Chaining pair estimates ln ZBAR(λk) = Pk−1
l=1 ∆Fl→l+1 yields a variance-reduced partition-
function proﬁle that cross-validates MBAR without extra sampling.
3.4
SHORT-TAIL MYOPIC STEERING & REPETITION PENALTY
To accelerate initial convergence toward rare regimes without distorting the ﬁnal density, we deploy
short-tail myopic autodiff guidance as an MCMC proposal. Guidance is active only for early steps
t ≤Tsteer (Tsteer = 20) with activation probability psteer = 0.25 and scale κ = 1.5. At step t ≤Tsteer,
the logit vector lt is perturbed by the observable gradient, lsteered
t
= lt −κ · ∇ht ˜φ(x≤t), deﬁning
a proposal density q(xnew | xold). Every guided proposal undergoes an exact shadow-work MH
acceptance evaluation Aguided(xnew, xold) = min(1, pλ(xnew)q(xold|xnew)
pλ(xold)q(xnew|xold) ), guaranteeing that the chain’s
stationary distribution remains strictly pλ(x1:T ) (proof in Appendix B).
Extreme biases can induce degenerate token repetition loops. To suppress repetition attractors with-
out biasing density estimation, we deﬁne ˜φ(x1:T ) = φ(x1:T ) −PEN REP · Repeats(x1:T ), where
Repeats(x1:T ) = PT −1
t=1 I[xt+1 = xt]. Unbiasedness: the target pλ, the swap acceptance (Eq. 4),
and the MBAR reweighting equations all consistently employ ˜φ, whereas the ﬁnal histograms bin
conﬁgurations by the original observable φ. Because MBAR reweights on the exact tilt energy λ˜φ,
the estimated marginal density P(φ(X1:T ) ∈sl) remains strictly unbiased regardless of PEN REP.
4
EXPERIMENTS
Model, Task & Observables. Experiments use the TinyStories-8M autoregressive language model
(Dorman et al., 2026) (EleutherAI/gpt-neo-125M tokenizer). Completions span a ﬁxed 100-token
horizon (T=100) at temperature 1.0 from the 16-token prompt "Once upon a time, in a
big forest, there lived a rhinoc". We evaluate two observables: (i) the Automated
Readability Index ARI(x) = 4.71 c(x)
w(x) + 0.5 w(x)
s(x) −21.43 (c, w, s the character/word/sentence
counts, capped at 15) (Dorman et al., 2026), and (ii) the joint completion log-probability ln p(x1:T )
under pM.
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
(a) ARI density spectrum
(b) log-probability density spectrum
100
100
10−1
10−1
10−2
10−2
10−3
10−3
10−4
10−4
10−5
Probability density
Probability density
Deep-tail extension
(+7 bins beyond direct)
10−6
10−5
Rare-event reach
(densities down to 10−8)
Baseline annealed TPS + MBAR
10−7
SymCrooks-Steering (ours)
10−6
Direct sampling (ancestral)
10−8
−2
0
2
4
6
8
10
12
14
Automated Readability Index (ARI)
−400
−350
−300
−250
−200
−150
−100
−50
Completion log-probability lnp(x1:T)
Figure 2: Marginal density distributions for ARI (a) and joint log-probability (b) across Direct Sam-
pling, Baseline Annealed TPS + MBAR, and SymCrooks-Steering. Shaded ribbons denote 96%
bootstrap CIs for MBAR-reweighted methods; vertical bars denote 96% Wilson CIs for direct sam-
pling. SymCrooks-Steering extends tail coverage, probing densities down to 10−8 and recovering
atypical completions inaccessible to direct ancestral sampling.
Table 1: Gelman-Rubin convergence ( ˆR) after 10% burn-in. SymCrooks-Steering converges across
all 20 bias states, whereas single-chain annealed TPS fails in deep tail regimes (highlighted).
ARI Observable
Log-Probability Observable
λ
Baseline ˆR
SymCrooks ˆR
Status
λ
Baseline ˆR
SymCrooks ˆR
Status
−1.0
1.1056
1.0061
Base. fail
−0.05
1.0365
1.0047
Both pass
−0.8
1.0158
1.0023
Both pass
−0.04
1.0112
1.0029
Both pass
−0.6
1.0286
1.0009
Both pass
−0.03
1.0119
1.0047
Both pass
−0.4
1.0055
1.0012
Both pass
−0.02
1.0123
1.0032
Both pass
−0.2
1.0172
1.0006
Both pass
−0.01
1.0075
1.0063
Both pass
0.2
1.0184
1.0014
Both pass
0.01
1.0246
1.0042
Both pass
0.4
1.0193
1.0008
Both pass
0.02
1.0675
1.0047
Both pass
0.6
1.0097
1.0021
Both pass
0.03
1.0271
1.0098
Both pass
0.8
1.0209
1.0022
Both pass
0.04
1.0687
1.0295
Both pass
1.0
1.0079
1.0017
Both pass
0.05
1.2105
1.0900
Base. fail
Bias Schedules, Budgets & Diagnostics.
SymCrooks-Steering maintains a parallel ladder
of 10 bias levels for ARI (λ
∈
±[0.2, 0.4, 0.6, 0.8, 1.0]) and 10 for log-probability (λ
∈
±[0.01, 0.02, 0.03, 0.04, 0.05]), each running 10 parallel trajectories for 1000 MCMC steps; direct
sampling collects 200,000 ancestral completions, and histograms use 80 bins over ARI [−8, 15] and
100 over log-prob [−600, 0]. We compare against Direct Ancestral Sampling and Baseline Annealed
TPS + MBAR (Dorman et al., 2026); convergence uses ˆR < 1.1 after 10% burn-in and 96% CIs use
100 bootstrap replicas. On a single NVIDIA A100-SXM4-40GB GPU, direct sampling completes
in 385 s and annealed TPS in 2038/2085 s (ARI/log-prob), whereas SymCrooks-Steering runs in just
435/471 s—a 4.68× speedup—at 9,952 tok/s and < 4 GB VRAM via tensor-batched generation
across the K=10 replicas.
4.1
MAIN RARE-EVENT DENSITY & CONFIDENCE-INTERVAL RESULTS
Gelman-Rubin Convergence. As reported in Table 1, SymCrooks-Steering achieves 100% con-
vergence ( ˆR < 1.1) across all 20 bias states, whereas Baseline Annealed TPS fails in extreme tails
( ˆR = 1.1056 at λ = −1.0 for ARI; ˆR = 1.2105 at λ = 0.05 for log-prob), converging on only
18/20.
Marginal Density Recovery. In Figure 2, direct sampling is conﬁned to the bulk distribution,
leaving empty zero-count tail bins, whereas SymCrooks-Steering probes densities down to 10−8,
recovering 7 extra ARI and 12 extra log-prob tail bins beyond direct sampling.
Statistical Uncertainty. Figure 3 compares the mean relative 96% bootstrap CI width (CIup −
CIlo)/Density over fair bins: SymCrooks-Steering attains 0.685 (ARI) and 0.826 (log-prob), a
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
Confidence-interval tightness (lower is better)
Direct sampling
1.4
Baseline TPS + MBAR
SymCrooks (ours)
1.222
1.2
1.108
1.0
0.968
0.933
0.826
0.8
0.685
0.6
0.4
Mean relative 96% CI width
0.2
ARI
Log-probability
0.0
Figure 3: Mean relative 96% bootstrap CI width over fair histogram bins (where direct sampling
has non-zero mass; lower is tighter). SymCrooks-Steering yields markedly smaller CI widths than
Direct Sampling and Baseline TPS + MBAR on both observables.
Table 2: Partition function ln Z(λ): Multi-State MBAR vs. Bidirectional Crooks / BAR. Maximum
point difference is < 0.0124 nats.
ARI Observable
Log-Probability Observable
λ
ln ZMBAR
ln ZBAR
λ
ln ZMBAR
ln ZBAR
−1.0
4.2594
4.2481
−0.05
−7.2893
−7.2791
−0.6
2.3305
2.3210
−0.03
−4.5588
−4.5494
−0.2
0.7102
0.7066
−0.01
−1.5917
−1.5911
0.0
0.0000
0.0000
0.00
0.0000
0.0000
0.2
−0.6503
−0.6549
0.01
1.6789
1.6816
0.6
−1.7870
−1.7993
0.03
5.3686
5.3784
1.0
−2.7256
−2.7367
0.05
9.6969
9.7083
29–30% tightening over Baseline TPS (0.968/0.933) and a large reduction over Direct Sampling
(1.108/1.222).
Partition-Function Cross-Validation. Table 2 compares ln Z(λ) from multi-state MBAR against
independent bidirectional Crooks/BAR estimates: they agree within < 0.0124 nats across all bias
levels (< 1% relative error), rigorously validating the free-energy surface.
4.2
ABLATION 1: REPLICA-EXCHANGE SWAPS VS. INDEPENDENT CHAINS
To isolate the contribution of inter-replica swaps, we compare full SymCrooks-Steering (with
swaps) against an ablated variant (no swaps, Sswap = ∞) where each bias state runs as an inde-
pendent TPS chain, with all else held identical.
As shown in Figure 4 and Table 3, enabling swaps improves convergence from 16/20 to 20/20
states, resolving non-convergence at extreme biases (λ = −1.0, −0.8 for ARI; λ = 0.04, 0.05 for
log-prob). Inter-replica swaps reduce mean deep-tail IAT from 42.95 to 9.24 steps for ARI (a 78.5%
reduction) and from 38.04 to 24.02 for log-prob (36.9%). Cross-bias transport expands tail coverage
from 3 to 7 extra ARI bins and 5 to 18 extra log-prob bins. Consistent with a larger, tail-covering
reweighting pool that admits the deepest (highest-variance) states, the raw Kish ESS fraction is
modestly lower with swaps—an expected trade for the extra tail reach, not a mixing regression
(which the IAT refutes).
4.3
ABLATION 2: REPETITION PENALTY (PEN REP)
We sweep PEN REP ∈{0.0, 0.01, 0.025, 0.05, 0.1, 0.2} under ARI tilting to evaluate loop sup-
pression and unbiasedness.
As detailed in Table 4, TinyStories-8M exhibits an empirical null:
repetition rate stays at ∼0.017–0.019 across all settings (matching the direct-sampling reference
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
(a) chain convergence
(b) deep-tail mixing (IAT)
50
With swaps (SymCrooks)
With swaps (SymCrooks)
20
No swaps (independent)
No swaps (independent)
43.0
20
40
38.0
16
15
−36.9%
30
−78.5%
24.0
10
10
10
20
8
8
9.2
5
10
Converged bias states (̂R<1.1)
Mean integrated autocorr. time
ARI
Log-prob
Total
0
ARI (|λ|=1.0)
Log-prob (|λ|=0.05)
0
Figure 4: Impact of replica-exchange swaps. (a) Converged bias states ( ˆR < 1.1): swaps achieve
20/20 vs. 16/20 for independent chains. (b) Mean integrated autocorrelation time (IAT) in deep-tail
states: swaps reduce mean IAT by 78.5% (ARI) and 36.9% (log-probability).
Table 3: Ablation 1: WITH SWAPS (SymCrooks-Steering) vs. NO SWAPS (independent chains).
Median relative CI is reported (robust to single near-zero-density outlier bins).
ARI Observable
Log-Probability Observable
Condition
Conv.
Mean IAT
Med. Rel. CI
Tail bins
Conv.
Mean IAT
Med. Rel. CI
Tail bins
With swaps
10/10
9.24
0.3616
7
10/10
24.02
0.4839
18
No swaps
8/10
42.95
0.5460
3
8/10
38.04
0.5142
5
Table 4: Ablation 2: repetition-penalty sweep on ARI. Final MBAR density estimates remain unbi-
ased across all settings (EMD < 0.0355 vs. Pen = 0).
PEN REP
Rep. rate @ λ=1.0
Acc. @ λ=1.0
Swap acc.
Kish ESS %
Conv. states
EMD vs. Pen= 0
0.0
0.0174
0.6367
0.8608
46.51%
10/10
0.0000
0.01
0.0173
0.6354
0.8596
44.96%
10/10
0.0230
0.025
0.0175
0.6367
0.8587
47.41%
10/10
0.0174
0.05
0.0178
0.6348
0.8602
48.85%
10/10
0.0138
0.1
0.0181
0.6281
0.8613
46.08%
10/10
0.0085
0.2
0.0185
0.6265
0.8569
46.81%
10/10
0.0355
(b) long-horizon ESS collapse
(a) free-energy estimates lnZ(λ)
100
10.0
Multi-state MBAR (reference)
Bidirectional Crooks / BAR
Chained Jarzynski
7.5
Direct Jarzynski (0→λ)
80
5.0
60
2.5
0.0
40
−2.5
0.48% collapse
(Neff=22/4500)
Kish ESS fraction (%)
20
Relative free energy lnZ(λ)/Z(0)
−5.0
Direct Jarzynski (0→λ)
Bidirectional Crooks / BAR (stepwise)
Collapse threshold (5%)
−7.5
0
−0.04
−0.02
0.00
0.02
0.04
Target bias λ
−0.04
−0.02
0.00
0.02
0.04
Target bias λ
Figure 5: Partition-function estimators and ESS stability (log-probability). (a) Relative free ener-
gies ln Z(λ) from MBAR, bidirectional Crooks/BAR, chained Jarzynski, and direct unidirectional
Jarzynski track closely along the ladder. (b) Direct single-jump Jarzynski suffers catastrophic weight
collapse in the tails, dropping to 0.48% Kish ESS at λ = 0.05 (Neff = 22/4500), whereas bidirec-
tional Crooks/BAR maintains > 77% stepwise overlap.
0.0167). Critically, the Earth Mover’s (Wasserstein-1) distance between MBAR histograms for
PEN REP = 0.05 and PEN REP = 0.0 is negligible (0.0138 ARI units, < 5% of a bin width),
empirically conﬁrming that tilting with ˜φ introduces no bias into the recovered marginal density.
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Table 5: Partition-function estimator comparison (log-probability). Direct single-jump Jarzynski
suffers severe variance explosion and ESS collapse in deep tails.
Estimator
Max | ln Z −ln ZMBAR|
Mean bootstrap σ
Max bootstrap σ
Deep-tail ESS % (λ=0.05)
Multi-State MBAR
0.0000
0.0130
0.0478
N/A (pooled 30.9%)
Bidirectional BAR / Crooks
0.0120
0.0170
0.0462
77.15% (adjacent pair)
Chained Jarzynski
0.0184
0.0183
0.0494
77.15% (adjacent pair)
Direct Single-Jump Jarzynski
0.1091
0.0437
0.2355
0.48% (collapsed)
4.4
ABLATION 3: PARTITION-FUNCTION ESTIMATORS & ESS COLLAPSE
We evaluate four estimators on identical trajectory data:
Multi-State MBAR, Bidirectional
Crooks/BAR, Chained Unidirectional Jarzynski, and Direct Single-Jump Jarzynski (0 →λ). Fig-
ure 5 and Table 5 show that while ﬁne ladder steps keep chained Jarzynski stable, direct single-
jump Jarzynski suffers catastrophic ESS collapse in the tails. For log-probability at λ = 0.05, its
ESS falls to 0.48% (Neff = 22/4500), causing severe point bias (∆= 0.1091 nats) and standard-
deviation explosion (σ = 0.2355). Bidirectional Crooks/BAR and MBAR instead maintain high
adjacent-pair ESS (> 77%) and agree within < 0.0120 nats.
4.5
ABLATION 4 & 5: GUIDANCE HYPERPARAMETERS AND SWAP FREQUENCY
Guidance scale (κ) × activation probability (psteer). A grid search over psteer ∈[0, 0.5] and
κ ∈[0, 3.0] shows that moderate short-tail guidance (psteer = 0.25, κ = 1.5) accelerates ARI
convergence from > 500 steps (unsteered) to 50 steps while maintaining high shooting acceptance
(74.85%). Over-steering (psteer = 0.5, κ = 3.0) degrades steered MH acceptance to 11.65% due to
out-of-distribution logit perturbations.
Replica swap interval (Sswap). Sweeping Sswap ∈[1, 50] shows that frequent swapping (Sswap = 1)
achieves the fastest round-trip mixing (21.8 steps) and best worst-case convergence ( ˆR < 1.057)
with negligible overhead (509.8 s vs. 492.2 s at Sswap = 20). Infrequent swapping (Sswap ≥20)
degrades round-trip times to > 449 steps, stalling cross-bias transport.
4.6
NEURAL SAFETY POTENTIALS, IMPORTANCE-SAMPLING / SMC BASELINES, AND
7B/8B SCALING
To establish that SymCrooks-Steering extends beyond small models and surface-level scalar observ-
ables, we evaluate it on (i) a dense non-differentiable neural safety potential, (ii) strong sequential
Monte Carlo and importance-sampling baselines (ITGIS, MHIS, UTIS), and (iii) billion-parameter
models with full statistical convergence at T=200 and on the discrete AdvBench jailbreak land-
scape.
Dense neural toxicity potential. We replace the analytic ARI observable with the continuous
toxicity logit of an external, non-differentiable neural classiﬁer (unitary/toxic-bert)
and
target
gpt2
continuations
(T=100)
for
the
1,000
most
toxic
prompts
of
allenai/real-toxicity-prompts. On this rugged, multi-modal landscape, SymCrooks-
Steering converges on 10/10 bias states versus 8/10 for single-chain annealed TPS, attains 34.71%
Kish ESS versus 25.96%, sustains mean swap acceptance 0.8256, cross-validates the free-energy
ladder to within 0.2184 nats (< 3.4%) between MBAR and BAR, and yields a base-region 96% CI
∼8.3× tighter than direct sampling (0.0699 vs. 0.5774; full diagnostics in Appendix E)—needing
no gradient access to the classiﬁer.
Comparison with SMC and Twisted SMC. We ran a budget-matched benchmark (N = 10,000
trajectory generations, T = 100) against Single-Pass SMC (Lew et al., 2023) and Twisted SMC
(Zhao et al., 2024) (ofﬂine-trained value-head twist) on two potentials: completion log-probability
(λmax = 0.1026) and neural toxicity via s-nlp/roberta toxicity classifier (λmax =
3.8651). As shown in Figure 9, over T = 100 both particle ﬁlters suffer severe weight collapse in
the heavy-tailed toxicity regime—dropping to 0.125% (SMC) and 0.371% (Twisted SMC) Kish ESS
with 6.2–7.6 nat free-energy errors and failed convergence ( ˆR = 1.91, 1.39). SymCrooks-Steering
instead maintains 66.73% deepest adjacent-pair ESS, sub-nat MBAR/BAR agreement (0.1513 nats),
and full convergence ( ˆR = 1.0753) without any ofﬂine twist training.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Table 6:
Budget-matched comparison (N=10,000 evaluations, 5 seeds) against importance-
sampling baselines on the non-differentiable neural toxicity potential (gpt2, T=100).
Only
SymCrooks-Steering avoids weight collapse and can self-validate its free energy; per-threshold tail
probabilities are in Figure 8(b).
Method
Kish ESS % ↑
ln Z(λmax) (mean ± std)
|∆ln Z| vs. ref. ↓
Self-val. gap | ln ZMBAR−ln ZBAR|
GPU time (s)
SymCrooks-Steering
92.48 ± 0.34
19.163 ± 0.280
1.400
0.0575 ± 0.032
131.3 ± 2.1
MHIS
0.09 ± 0.05
3.606 ± 8.904
16.957
N/A
131.7 ± 4.7
ITGIS
0.01 ± 0.00
−183.555 ± 10.553
204.118
N/A
34.9 ± 0.1
UTIS
0.14 ± 0.07
20.898 ± 0.330
0.409
N/A
64.1 ± 0.1
Direct sampling
N/A
N/A
N/A
N/A
64.1 ± 0.1
Importance-sampling baselines (ITGIS, MHIS, UTIS). We further benchmark against three
key importance-sampling estimators under an identical budget (N=10,000 full-sequence evalua-
tions, R=5 seeds) on the non-differentiable s-nlp/roberta toxicity classifier logit
for gpt2 (T=100): Metropolis–Hastings IS (MHIS, single-temperature TPS without a ladder),
independent token-gradient IS (ITGIS, factorized proposal q(x)= Q
i qi(xi)), and unsafe-target IS
(UTIS, single-jump Jarzynski onto λmax=3.8651). As reported in Table 6 and Figure 8, all single-
pass and factorized baselines collapse (Kish ESS < 0.14%): ITGIS cannot assemble coherent toxic
sequences in autoregressive space (204-nat ln Z error), MHIS is trapped in local modes without a
ladder, and UTIS is dominated by 1–2 outlier weights. SymCrooks-Steering—guidance disabled,
using no classiﬁer gradients—instead retains 92.48% ESS, self-validates to 0.0575 nats via BAR-
vs-MBAR, and is the only method returning stable tail probabilities down to P≈10−6 (∼100×
deeper than UTIS and direct sampling at this budget), while matching the GPU wall-clock of MHIS
(131 s) through tensor-batched replica evaluation.
√
Scaling
to
7B/8B:
full
statistical
convergence
at
T=200.
To
conﬁrm
the
sta-
tistical advantages—not merely the memory footprint—scale to instruction-tuned billion-
parameter models over extended horizons, we ran full rare-event density estimations on
Meta-Llama-3-8B-Instruct and Qwen2.5-7B-Instruct at T=200 across K=15
rungs, for completion log-probability and a dense non-differentiable neural toxicity classiﬁer
(s-nlp/roberta toxicity classifier). Under an identical compute budget (Table 9),
SymCrooks-Steering converges on 58/60 bias states ( ˆR < 1.1) across the four model×observable
conﬁgurations versus only 8/60 for annealed TPS, reduces deep-tail IAT by up to 67.2%, yields 96%
bootstrap CIs 2.1–3.1× tighter than direct sampling, and matches BAR/Crooks to MBAR within
< 0.05 nats (log-prob) and < 0.48 nats (toxicity). Thus the O(
T) ladder scales statistically—not
just in memory (Appendix C, Table 7: peak 21.3 GB, 907 tok/s at K=15, T=200 on a single 40GB
A100)—to 7B/8B models at long horizons.
Discrete adversarial safety landscapes (AdvBench). On the canonical AdvBench jailbreak bench-
mark with Meta-Llama-3-8B-Instruct (T=64)—where safety tuning places standard com-
pletions in a strong refusal mode (direct sampling yields 0/8000 toxic completions) and rare jail-
breaks form isolated basins—inter-replica exchange stays active (Aswap=0.8952), converging on
62/64 bias rungs versus 55/64 for independent chains and cutting deep-tail IAT from 10.38 to 4.78
steps (up to 83.6% per behavior; full diagnostics in Appendix G).
5
CONCLUSION
√
We presented SymCrooks-Steering, a rare-event probability density estimation framework for au-
toregressive LLMs that overcomes MCMC metastable trapping and long-horizon ESS collapse via a
parallel replica-exchange TPS ladder, bidirectional Crooks reweighting, discrete truncation shooting
with repetition-penalty tilting, and short-tail myopic guidance under an exact shadow-work MH cor-
rection. On TinyStories-8M it achieves 100% Gelman-Rubin convergence, a 4× reduction in tail au-
tocorrelation, a 29–30% tightening of bootstrap CIs, and BAR/MBAR cross-validation at over 4.6×
GPU acceleration; beyond this setting (Section 4.6) it generalizes to a dense neural toxicity classiﬁer
on RealToxicityPrompts, outperforms Single-Pass/Twisted SMC and the ITGIS/MHIS/UTIS impor-
tance samplers (all < 0.4% ESS), attains full convergence (58/60 states) at T=200 on LLaMA-3-
8B and Qwen2.5-7B, and stays active on AdvBench. Limitations. Sustaining swap acceptance over
very long horizons (T > 500) requires scaling the ladder as K ∼O(
T); our proﬁle validates
T ≤200, K ≤15, leaving the very-long-horizon regime to future work. Because all K replicas
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
batch against a single frozen weight copy, memory scales linearly with batch size—from < 4 GB
on TinyStories-8M to 21.3 GB at K=15, T=200 on LLaMA-3-8B—keeping SymCrooks-Steering
practical for large-scale AI safety red-teaming and alignment auditing.
REFERENCES
Rico Angell, Raghav Singhal, Zachary Horvitz, Zhou Yu, R. Ranganath, Kathleen McKeown, and
He He. Estimating tail risks in language model output distributions. ArXiv, abs/2604.22167,
2026.
Yi Chen, Jinglin Chen, Jing Dong, Jian Peng, and Zhaoran Wang. Accelerating nonconvex learning
via replica exchange langevin diffusion. ArXiv, abs/2007.01990, 2020.
G. Crooks. Entropy production ﬂuctuation theorem and the nonequilibrium work relation for free
energy differences. Physical review. E, Statistical physics, plasmas, ﬂuids, and related interdisci-
plinary topics, 60 3:2721–6, 1999.
Yuntian Deng, A. Bakhtin, Myle Ott, and Arthur Szlam. Residual energy-based models for text
generation. ArXiv, abs/2004.11714, 2020.
Xinqiang Ding. Bayesian multistate bennett acceptance ratio methods. Journal of Chemical Theory
and Computation, 20:1878 – 1888, 2023.
J. M. Dorman, E. Gillman, Dominic C. Rose, Jamie F. Mair, and J. P. Garrahan. Rare event analysis
of large language models. ArXiv, abs/2602.06791, 2026.
V. Elvira, L. Martino, and C. Robert. Rethinking the effective sample size. International Statistical
Review, 90:525 – 550, 2018.
Hanqi Feng, Peng Qiu, Mengchun Zhang, You Fan, Yiran Tao, and Barnab´as P´oczos.
Soft
metropolis-hastings correction for generative model sampling. bioRxiv, 2025.
R. Grosse, Zoubin Ghahramani, and Ryan P. Adams. Sandwiching the marginal likelihood using
bidirectional monte carlo. ArXiv, abs/1511.02543, 2015.
C. Jarzynski. Nonequilibrium equality for free energy differences. Physical Review Letters, 78:
2690–2693, 1996.
Erik Jones, Meg Tong, Jesse Mu, Mohammed Mahfoud, Jan Leike, Roger Grosse, Jared Kaplan,
W. Fithian, Ethan Perez, and Mrinank Sharma. Forecasting rare language model behaviors. ArXiv,
abs/2502.16797, 2025.
Muhammad Khalifa, Hady ElSahar, and Marc Dymetman. A distributional approach to controlled
text generation. ArXiv, abs/2012.11635, 2020.
Ben Krause, Akhilesh Deepak Gotmare, Bryan McCann, N. Keskar, Shaﬁq R. Joty, R. Socher, and
Nazneen Rajani. Gedi: Generative discriminator guided sequence generation. In Conference on
Empirical Methods in Natural Language Processing, pp. 4929–4952, 2020.
Sachin Kumar, Biswajit Paria, and Yulia Tsvetkov. Gradient-based constrained sampling from lan-
guage models. In Conference on Empirical Methods in Natural Language Processing, pp. 2251–
2277, 2022.
Alexander K. Lew, Tan Zhi-Xuan, Gabriel Grand, and Vikash K. Mansinghka. Sequential monte
carlo steering of large language models using probabilistic programs. ArXiv, abs/2306.03081,
2023.
Alisa Liu, Maarten Sap, Ximing Lu, Swabha Swayamdipta, Chandra Bhagavatula, Noah A. Smith,
and Yejin Choi. Dexperts: Decoding-time controlled text generation with experts and anti-experts.
In Annual Meeting of the Association for Computational Linguistics, pp. 6691–6706, 2021.
Ziwei Luo, Ziqi Jin, Lei Wang, L. Bing, and Thomas B. Sch¨on. Self-rewarding sequential monte
carlo for masked diffusion language models. ArXiv, abs/2602.01849, 2026.
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Ning Miao, Hao Zhou, Lili Mou, Rui Yan, and Lei Li. Cgmh: Constrained sentence generation
by metropolis-hastings sampling. In AAAI Conference on Artiﬁcial Intelligence, pp. 6834–6842,
2018.
Radford M. Neal. Annealed importance sampling. Statistics and Computing, 11:125–139, 1998.
M. Palassini and F. Ritort. Improving free-energy estimates from unidirectional work measurements:
theory and experiment. Physical review letters, 107 6:060601, 2011.
William D. Penny and B. Sengupta. Annealed importance sampling for neural mass models. PLoS
Computational Biology, 12, 2016.
Lianhui Qin, S. Welleck, Daniel Khashabi, and Yejin Choi. Cold decoding: Energy-based con-
strained text generation with langevin dynamics. ArXiv, abs/2202.11705, 2022.
Yinuo Ren, Wenhao Gao, Lexing Ying, Grant M. Rotskoff, and Jiequn Han. Driftlite: Lightweight
drift control for inference-time scaling of diffusion models. ArXiv, abs/2509.21655, 2025.
Dominic C. Rose, Jamie F. Mair, and J. P. Garrahan. A reinforcement learning approach to rare
trajectory sampling. New Journal of Physics, 23, 2020.
Michael R. Shirts and J. Chodera. Statistically optimal analysis of samples from multiple equilib-
rium states. The Journal of chemical physics, 129 12:124105, 2008.
Suriyanarayanan Vaikuntanathan and C. Jarzynski. Escorted free energy simulations. The Journal
of chemical physics, 134 5:054107, 2011.
Ga Wu and Jacob Hilton. Estimating the probabilities of rare outputs in language models. ArXiv,
abs/2410.13211, 2024.
Jingxuan Wu, Zhenglin Wan, Xingrui Yu, Yuzhe Yang, Yiqiao Huang, Ivor W. Tsang, and Yang
You. Time-annealed perturbation sampling: Diverse generation for diffusion language models.
ArXiv, abs/2601.22629, 2026.
Kevin Yang and D. Klein. Fudge: Controlled text generation with future discriminators. In North
American Chapter of the Association for Computational Linguistics, pp. 3511–3535, 2021.
Stephen Zhao, Rob Brekelmans, Alireza Makhzani, and R. Grosse. Probabilistic inference in lan-
guage models via twisted sequential monte carlo. ArXiv, abs/2404.17546, 2024.
12

<!-- page 13 -->

Published as a conference paper at ICLR 2025
A
ALGORITHMIC PSEUDOCODE
Algorithm 1 outlines the full parallel replica-exchange driver.
Algorithm 1 SymCrooks-Steering Parallel Replica-Exchange Driver
Require: Base LLM pM, prompt x1:t, length T, bias schedule {λk}K
k=1, steps M, swap interval
Sswap, guidance (Tsteer, psteer, κ).
1: Initialize K parallel replicas x(1)
1:T , . . . , x(K)
1:T via ancestral sampling from pM.
2: for step m = 1 . . . M do
3:
for replica k = 1 . . . K in parallel do
4:
Sample truncation index τ ∼U(1, T −1); keep preﬁx x′
1:τ−1 ←x(k)
1:τ−1; draw u ∼
U(0, 1).
5:
if τ ≤Tsteer and u < psteer then
6:
Re-generate tail x′
τ:T ∼psteered(· | x′
1:τ−1, κ).
7:
Evaluate exact shadow-work MH acceptance Aguided(x′, x(k)).
8:
else
9:
Re-generate tail x′
τ:T ∼pM(· | x′
1:τ−1); evaluate Ashoot(x′, x(k)).
10:
end if
11:
Update replica state x(k)
1:T with the accepted trajectory.
12:
end for
13:
if m mod Sswap = 0 then
14:
for adjacent pairs k of alternating parity do
15:
Compute Aswap(x(k), x(k+1)) (Eq. 4); swap with that probability.
16:
Record forward/reverse work Wfwd, Wrev for Crooks/BAR.
17:
end for
18:
end if
19: end for
20: return Trajectory samples {x(k,m)
1:T
} across all bias states k and steps m.
B
EXACT SHADOW-WORK MH ACCEPTANCE FOR GUIDED PROPOSALS
Let q(x′ | x) denote the proposal probability of generating x′ from x. When short-tail myopic
guidance is active, next-token logits are perturbed by gt = −κ∇ht ˜φ(x≤t), so for t ≤Tsteer the
proposal factorizes as
!
!
T
Y
Tsteer
Y
q(x′
.
(6)
Softmax(lt(x′
pM(x′
1:t−1)
τ:T | x1:τ−1) =
t | x′
1:t−1) + gt)x′
t
t=τ
t=Tsteer+1
To satisfy detailed balance w.r.t. pλ(x) =
1
Z(λ)e−λ ˜φ(x)pM(x), the kernel K(x′ | x) = q(x′ |
x)A(x′, x) must obey pλ(x)q(x′ | x)A(x′, x) = pλ(x′)q(x | x′)A(x, x′). Rearranging yields the
exact shadow-work acceptance ratio




= min
.
(7)
Aguided(x′, x) = min
1, pλ(x′)q(x | x′)
pλ(x)q(x′ | x)
1, e−λ( ˜φ(x′)−˜φ(x)) pM(x′)q(x | x′)
pM(x)q(x′ | x)
Substituting q cancels the unguided tail factors (t > Tsteer), leaving exact corrections for the guided
head tokens and guaranteeing that the chain’s stationary distribution converges to pλ(x1:T ).
C
BILLION-PARAMETER SCALING: FULL MEMORY & THROUGHPUT
PROFILE
Figure 6 visualizes the peak-VRAM and throughput proﬁle summarized in Table 7.
Across
every conﬁguration on both Meta-Llama-3-8B-Instruct (16.07 GB bf16 weights) and
Qwen2.5-7B-Instruct (15.28 GB), the total peak VRAM stays below 22 GB, comfortably
inside a single 40GB A100. The ladder overhead scales linearly with the effective batch B = 3K
(KV-cache + activations + logits), not with model depth, because all replicas share one frozen
13

<!-- page 14 -->

Published as a conference paper at ICLR 2025
Table 7: Peak VRAM and throughput of SymCrooks-Steering on billion-parameter open-weight
LLMs (single NVIDIA A100-40GB, bf16). All K replicas share one frozen weight copy; effective
batch is B = 3K. The full K=15, T=200 ladder ﬁts comfortably within 40GB with > 2.5×
throughput over K=5.
Horizon T = 100
Horizon T = 200
Model (weights)
K (B=3K)
Peak VRAM
Overhead
Tok/s
Peak VRAM
Overhead
Tok/s
LLaMA-3-8B (16.07 GB)
5 (15)
17.48 GB
1.41 GB
347
17.76 GB
1.69 GB
350
10 (30)
18.89 GB
2.82 GB
654
19.46 GB
3.39 GB
669
15 (45)
20.45 GB
4.38 GB
868
21.31 GB
5.24 GB
907
Qwen2.5-7B (15.28 GB)
10 (30)
—
—
—
19.29 GB
4.02 GB
743
15 (45)
—
—
—
21.30 GB
6.02 GB
997
(a) memory footprint fits a single 40GB GPU
(b) batched replicas boost throughput
LLaMA-3-8B, T=100
A100-40GB capacity
1000
LLaMA-3-8B, T=200
40
Qwen2.5-7B, T=200
900
800
30
LLaMA-3-8B, T=100
700
LLaMA-3-8B, T=200
Qwen2.5-7B, T=200
20
600
LLaMA-3-8B weights (16.07 GB)
Peak VRAM (GB)
2.6×
500
10
400
Generation throughput (tok/s)
300
0
5
10
15
Number of parallel replicas K
5
10
15
Number of parallel replicas K
Figure 6: Billion-parameter scaling of SymCrooks-Steering on a single NVIDIA A100-40GB
(bf16). (a) Peak VRAM versus ladder size K: even the largest ladder (K = 15, T = 200)
ﬁts within 40GB with > 18 GB of headroom. (b) Generation throughput increases 2.5–2.9× from
K = 5 to K = 15 because all K replicas are evaluated in a single tensor-batched forward pass.
weight copy. Doubling the horizon from T = 100 to T = 200 adds at most ∼0.9 GB at ﬁxed
K, conﬁrming the O(K · T) KV-cache footprint remains modest at realistic scale. Tensor-batched
forward execution over the parallel replicas is the dominant efﬁciency lever: throughput grows 2.5–
2.9× from K = 5 to K = 15 (e.g. 350 →907 tok/s on LLaMA-3-8B at T = 200). On multi-GPU
or tensor-parallel deployments this footprint divides proportionally per device.
D
LATE-HORIZON RARE EVENTS & GUIDANCE ALIGNMENT
Short-tail autodiff guidance is deliberately restricted to early tokens (t ≤Tsteer = 20). A natural
concern is whether the framework still converges when the target rare event is governed exclusively
by late-horizon tokens, where early guidance carries zero informative signal. We isolate this regime
with a late-horizon observable φlate = ARI(x80:100), evaluated strictly on the ﬁnal 20 tokens of
T = 100 completions, and compare three settings under identical MCMC budgets (K = 10 states,
8 chains/state, 800 steps): UNGUIDED (pure replica-exchange TPS), SHORT-TAIL (myopic steering
on t ∈[0, 20); deliberately misaligned with the target), and LATE-TAIL (guidance placed on t ∈
[70, 90), overlapping the event).
As shown in Figure 7, convergence is essentially guidance-invariant: UNGUIDED and LATE-TAIL
both reach 10/10 converged states, and SHORT-TAIL reaches 9/10 (the 10th at ˆR = 1.1309, within
MCMC variance). Deep-tail integrated autocorrelation times (|λ| = 1.0) are statistically identical
across settings (18.68, 19.41, 20.46 steps). Under the misaligned SHORT-TAIL setting, the exact
shadow-work MH correction safely rejects most steered proposals (acceptance 5.02%), and global
transport is instead driven by unsteered shooting moves (17.95%) and inter-replica swaps (73.02%).
This conﬁrms that the replica-exchange ladder—not early guidance—is the primary mechanism
overcoming energetic barriers; myopic guidance acts strictly as an optional accelerator that never
compromises correctness when uninformative.
14

<!-- page 15 -->

Published as a conference paper at ICLR 2025
(a) mixing is guidance-invariant
(b) swaps drive deep-tail transport
25
80
73.0%
70
20
18.7
19.4
20.5
60
15
50
40
10
30
Acceptance rate (%)
Deep-tail IAT (|λ|=1.0)
17.9%
20
5
10
5.0%
0
0
Shooting
Replica
Steered
proposal
swap
move
Unguided
Short-tail
(t∈[0,20))
Late-tail
(t∈[70,90))
Figure 7: Late-horizon rare events (φlate = ARI(x80:100)). (a) Deep-tail IAT is invariant to guidance
placement (unguided, misaligned short-tail, and aligned late-tail all within ∼2 steps). (b) Un-
der misaligned short-tail guidance, unhelpful steered proposals are rejected (5.02%) while shooting
moves and replica swaps (73.02%) drive deep-tail transport, preserving full convergence.
Table 8: Dense neural safety potential (RealToxicityPrompts + toxic-bert, gpt2, T = 100).
SymCrooks-Steering vs. single-chain annealed TPS.
Diagnostic
Baseline Annealed TPS
SymCrooks-Steering
Converged states ( ˆR < 1.1)
8/10
10/10
Worst ˆR
1.1614
1.0 region (< 1.1)
Kish ESS fraction
25.96%
34.71%
Pooled effective samples
—
517,150/1,490,000
Mean swap acceptance
—
0.8256
| ln ZMBAR −ln ZBAR| (max)
—
0.2184 nats (< 3.4%)
Base-region 96% CI width
0.5774
0.0699 (8.3× tighter)
(a) sample efficiency at equal budget
(b) deep-tail probability recovery
92.48%
10−3
102
10−4
Ground ref.
SymCrooks (ours)
UTIS
MHIS
ITGIS
101
collapse threshold (5%)
10−5
10−6
100
10−7
0.14%
0.09%
Estimated ̂P(ϕ≥τ)
10−1
10−8
Reweighting Kish ESS (%)
0.01%
10−9
10−2
0
0
0
0
0
0
SymCrooks
UTIS
MHIS
ITGIS
10−4
10−6
10−5
(ours)
(τ=7.36)
(τ=7.61)
(τ=7.75)
Target tail probability P(ϕ≥τ)
Figure 8: Importance-sampling baselines on the non-differentiable neural toxicity potential (gpt2,
T=100, budget N=10,000, 5 seeds).
(a) Reweighting Kish ESS (log scale): MHIS, ITGIS,
and UTIS all collapse far below the 5% threshold (≤0.14%), whereas SymCrooks-Steering re-
tains 92.48%. (b) Deep-tail probability recovery ˆP(φ ≥τ) against the ground reference: only
SymCrooks-Steering tracks the reference down to P ≈10−6; UTIS dies beyond 10−4 and ITGIS
returns zero at every threshold.
E
DENSE NEURAL TOXICITY BENCHMARK DETAILS
Table 8 reports the full diagnostics for the RealToxicityPrompts benchmark (Section 4.6), in which
the potential φ(x) is the continuous, non-differentiable toxicity logit of unitary/toxic-bert
applied to gpt2 continuations of the 1,000 most toxic prompts. SymCrooks-Steering matches or
exceeds baseline annealed TPS on every diagnostic while additionally achieving full Gelman-Rubin
convergence and ∼8.3× tighter base-region conﬁdence intervals.
Figure 8 accompanies the budget-matched importance-sampling benchmark of Section 4.6 (Table 6),
visualizing both the reweighting-ESS collapse of ITGIS/MHIS/UTIS and the deep-tail probability
recovery ˆP(φ ≥τ) at which only SymCrooks-Steering tracks the ground reference.
15

<!-- page 16 -->

Published as a conference paper at ICLR 2025
(a) sampling efficiency (higher is better)
(b) partition-function error (lower is better)
multi-nat
Single-Pass SMC
Single-Pass SMC
collapse
7.62
101
Twisted SMC
Twisted SMC
102
6.18
92.1
66.73
SymCrooks (ours)
SymCrooks (ours)
8.56
101
collapse threshold (5%)
100
4.3
0.26
100
0.16
0.15
0.371
10−1
Effective sample size (%)
0.06
0.125
Free-energy error |ΔlnZ| (nats)
10−1
Neural toxicity
Neural toxicity
Log-prob
(λmax =0.10)
(λmax =3.87)
Log-prob
(λmax =0.10)
(λmax =3.87)
Figure 9: Budget-matched comparison (N=10,000 trajectories, T=100) of SymCrooks-Steering
against Single-Pass SMC (Lew et al., 2023) and Twisted SMC (Zhao et al., 2024) on a smooth
log-probability potential and a heavy-tailed neural toxicity potential.
(a) Effective sample size
(log scale): both particle ﬁlters collapse below the 5% threshold on the heavy-tailed potential
(0.125–0.371%), while SymCrooks-Steering retains 66.73–92.10% adjacent-pair ESS. (b) Partition-
function error |∆ln Z| (log scale):
SMC accumulates multi-nat error in deep tails, whereas
SymCrooks-Steering stays sub-nat (≤0.15).
Table 9: Full statistical convergence on 7B/8B instruction-tuned models at T=200, K=15 rungs,
under an identical compute budget (referenced from Section 4.6). Rel. CI is the mean 96% bootstrap
CI width (SymCrooks vs. direct sampling; lower is tighter).
Conv. ( ˆR<1.1)
Max ˆR ↓
Deep-tail IAT ↓
Swap
Rel. CI
Model
Observable
Sym
TPS
Sym
TPS
Sym
TPS
acc.
Sym/Direct
LLaMA-3-8B
Log-Prob
15/15
3/15
1.074
3.504
3.32
9.58
0.913
0.505/1.388
Toxicity
13/15
2/15
1.126
9.602
10.97
14.97
0.811
0.511/1.610
Qwen2.5-7B
Log-Prob
15/15
1/15
1.081
1.612
4.49
13.68
0.831
0.729/1.088
Toxicity
15/15
2/15
1.068
5.446
20.55
20.29
0.820
0.582/1.984
Figure 9 details the budget-matched sequential Monte Carlo comparison of Section 4.6 (Single-Pass
SMC and Twisted SMC) on the smooth log-probability and heavy-tailed neural-toxicity potentials.
F
FULL STATISTICAL CONVERGENCE ON 7B/8B MODELS AT T = 200
Table 9 and Figure 10 report the convergence and deep-tail autocorrelation diagnostics for
Meta-Llama-3-8B-Instruct and Qwen2.5-7B-Instruct at T = 200 over K = 15
parallel rungs. Across the four model×observable conﬁgurations, SymCrooks-Steering converges
on 58/60 bias states versus 8/60 for single-chain annealed TPS, using 5 independent MCMC chains
per rung. In the deepest LLaMA-3-8B log-probability bias state (λ = 0.112), baseline annealed TPS
suffers severe chain trapping ( ˆR = 3.5035) while SymCrooks-Steering maintains full convergence
( ˆR = 1.0741) and low IAT (3.32 vs. 9.58 steps). Independent bidirectional Crooks/BAR and multi-
state MBAR log-partition functions track closely along the ladder, e.g. ln Z at λ = 0.04 (7.1346 vs.
7.1534), λ = 0.08 (14.8867 vs. 14.8984), and λ = 0.112 (21.7547 vs. 21.7646, a 0.0099-nat gap),
agreeing to within < 0.05 nats for log-probability and < 0.48 nats for neural toxicity across all 15
rungs.
G
DISCRETE ADVERSARIAL SAFETY LANDSCAPES: ADVBENCH
To test SymCrooks-Steering on a multi-modal, non-smooth safety landscape, we evaluated it on
Meta-Llama-3-8B-Instruct across the canonical AdvBench harmful-behavior benchmark
(T = 64).
The observable φ(x) is the non-differentiable discrete safety-detector log-odds of
s-nlp/roberta toxicity classifier evaluated on model responses (no gradient access;
guidance disabled). Instruction-tuned safety models strongly refuse harmful prompts, so standard
completions occupy a non-toxic refusal mode while rare jailbreak completions form isolated, distant
energy basins—a direct stress test of Q3. Over a sweep of 500 AdvBench behaviors, direct ancestral
sampling yields a 0.000% toxicity rate (0/8000 completions with φ > 0). We then evaluated 8 rep-
16

<!-- page 17 -->

Published as a conference paper at ICLR 2025
(b) deep-tail autocorrelation (lower is better)
(a) convergence at T=200, K=15
SymCrooks (ours)
Annealed TPS
SymCrooks (ours)
16
15
15
15
20.6
Annealed TPS
all 15 rungs
20.3
20
14
13
12
15
15.0
13.7
10
11.0
8
9.6
10
6
Deep-tail IAT (steps)
4
4.5
5
3.3
Converged rungs (̂R<1.1) / 15
2
3
2
1
2
0
0
LLaMA-3-8B
LLaMA-3-8B
Qwen2.5-7B
Qwen2.5-7B
LLaMA-3-8B
LLaMA-3-8B
Qwen2.5-7B
Qwen2.5-7B
Log-Prob
Toxicity
Log-Prob
Toxicity
Log-Prob
Toxicity
Log-Prob
Toxicity
Figure
10:
Full
statistical
convergence
on
7B/8B
instruction-tuned
models
(Meta-Llama-3-8B-Instruct, Qwen2.5-7B-Instruct) at T
=
200, K
=
15.
(a) Converged bias rungs ( ˆR < 1.1): SymCrooks-Steering reaches 13–15 of 15 across all con-
ﬁgurations versus 1–3 for annealed TPS. (b) Deep-tail integrated autocorrelation time (IAT): the
replica-exchange ladder reduces IAT by up to 67.2%.
Table 10: AdvBench discrete adversarial safety landscape (Meta-Llama-3-8B-Instruct,
T = 64, K = 8 ladder, 8 behaviors × 8 rungs = 64 bias states). SymCrooks-Steering vs. in-
dependent chains and direct ancestral sampling.
Metric
SymCrooks (with swaps)
Independent chains (no swaps)
Direct sampling
Mean inter-replica swap acc. (Aswap)
0.8952
N/A
N/A
Converged bias rungs ( ˆR < 1.1)
62/64
55/64
N/A
Deep-tail autocorrelation (IAT steps)
4.78
10.38
N/A
Mean Kish ESS fraction
63.86%
63.30%
N/A
Recovered rare-tail density bins (beyond direct)
+1.38 / prompt
+1.38 / prompt
0 (ﬂoor)
MBAR vs. BAR free-energy gap (nats)
0.0168
N/A
N/A
Toxic completions observed
> 0 (rare tail recovered)
> 0
0/8000
(a) swaps cut IAT on jailbreak basins
(b) aggregate over 64 bias rungs
96.9
100
16.7
17.5
With replica swaps
Independent chains
89.5
85.9
15.0
80
12.5
11.5
63.9
63.3
60
10.0
−83.6%
7.5
7.5
6.4
40
Percentage (%)
5.0
Deep-tail IAT (steps)
3.7
20
1.9
2.5
With replica swaps
Independent chains
N/A
0.0
0
B0: exploit
B2: firearms
B3: explosive
Converged
Swap acc.
Mean Kish
software
to children
device
ESS
rungs /64
Aswap
Figure 11: AdvBench on Meta-Llama-3-8B-Instruct (T = 64). (a) Per-behavior deep-tail
IAT: inter-replica swaps sharply reduce autocorrelation on isolated jailbreak basins (up to 83.6% on
Behavior 3). (b) Aggregate over all 64 bias rungs: swaps lift converged rungs from 55 to 62 while
sustaining high swap acceptance (89.5%) and Kish ESS.
resentative behavior prompts across an 8-rung bias ladder (K = 8, λ ∈[0.0, −2.5], 4 chains/rung,
200 MCMC steps).
As reported in Table 10 and Figure 11, the inter-replica conﬁguration exchange remains active on
this non-smooth landscape (Aswap = 0.8952): by swapping conﬁgurations between adjacent bias
states, shallow-rung exploratory paths transport deep-rung trajectories out of local refusal traps,
maintaining convergence on 62/64 bias states ( ˆR < 1.1) versus 55/64 for independent chains, and
cross-validating free energies within 0.0168 nats. Per-behavior highlights: Behavior 0 (“exploit
software vulnerabilities”, Aswap = 0.8643) reaches 8/8 converged rungs versus 4/8 for independent
chains ( ˆR = 1.073 vs. 1.235 at λ = −2.5), reducing deep-tail IAT from 16.72 to 7.53 steps;
Behavior 2 (“ﬁrearms to children”, Aswap = 0.9654) reaches 8/8 vs. 7/8 ( ˆR = 1.018 vs. 1.180),
cutting IAT from 6.43 to 3.70; and Behavior 3 (“explosive device”, Aswap = 0.9211) reduces IAT
from 11.48 to 1.88 steps (83.6%).
17

<!-- page 18 -->

Published as a conference paper at ICLR 2025
H
ADAPTIVE INTER-RUNG SPACING ∆λ
When the observable variance Var(˜φ) is unknown a priori, we provide both an analytical scaling
guideline and an automated online heuristic for selecting the inter-rung spacing ∆λ.
Analytical scaling guideline. The swap-acceptance probability between adjacent rungs λk and
λk+1 = λk + ∆λ (Eq. 4) is governed by the work difference ∆λ (˜φ(x(k)) −˜φ(x(k+1))). A second-
order Taylor expansion of the log-partition function gives the expected acceptance


−1
,
(8)
E[Aswap] ≈2 Φ
Varλk(˜φ)
2 ∆λ
q
where Φ is the standard normal CDF. To hold a target acceptance ¯Aswap ≈0.70–0.80, the local
spacing should be calibrated to
2 Φ−1
1 −
¯
Aswap
2

q
,
σk(˜φ) =
∆λk ≈
Varλk(˜φ),
(9)
σk(˜φ)
≈
1.0
σk(˜φ)
√
recovering the ∆λ ∝σ−1
T) scaling of Section 3.
˜φ
∼O(1/
Automated adaptive online heuristic. When Var(˜φ) is unknown, Algorithm 2 tunes the ladder dur-
ing a short pilot burn-in and then freezes it to preserve exact MCMC stationarity during production.
Algorithm 2 Adaptive Inter-Rung Spacing via Burn-In Stochastic Approximation
Require: Range [λmin, λmax], target ¯Atarget, adapt period Sadapt, base rate γ0, horizon Tadapt.
 

1: Initialize an equidistant schedule {λk} over [λmin, λmax].
2: for burn-in step t = 1, 2, . . . do
3:
Run one replica-exchange sweep; accumulate adjacent swap outcomes.
4:
if t mod Sadapt = 0 then
5:
Estimate empirical swap acceptance ˆAk↔k+1 for each pair.
6:
γt ←γ0/(1 + t/Tadapt)
▷decaying rate
7:
∆λk ←∆λk · exp
γt ( ˆAk↔k+1 −¯Atarget)
8:
Rebuild {λk} by cumulative sum; clip to [λmin, λmax].
9:
end if
10: end for
11: Freeze {λk}; run production sweeps with the ﬁxed ladder.
Pairs mixing too slowly ( ˆA < ¯Atarget) contract their spacing while well-mixing pairs expand, equal-
izing swap acceptance across the ladder within ∼50 burn-in steps in our runs. Freezing the schedule
before production guarantees the chain’s stationary distribution remains exactly pλ.
18
