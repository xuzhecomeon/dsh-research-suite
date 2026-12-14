# Others_CIQS-PC

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_CIQS-PC.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
CONFORMAL IMPLICIT QUANTILE STEERING POLICY
CONTROL: NON-ASYMPTOTIC SAFETY GUARANTEES
FOR GENERATIVE MODELS
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Enforcing statistical safety constraints—such as False Discovery Rate (FDR) con-
trol in factual medical question answering—in generative language models with-
out sacriﬁcing utility or incurring prohibitive computational overhead remains
a central challenge.
Existing distribution-free methods, including Conformal
Policy Control (CPC) and generalized Conformal Risk Control (gCRC), suf-
fer from critical bottlenecks: global thresholding imposes uniform conservatism
across heterogeneous prompt contexts, likelihood-ratio clipping forces intractable
Accept–Reject sampling loops, and empirical estimation of the maximum impor-
tance weight invalidates non-asymptotic guarantees. We propose Conformal Im-
plicit Quantile Steering Policy Control (CIQS-PC), a framework that param-
eterizes policies as Implicit Quantile Generators Qγ(x, τ) gated by a Context-
Safety Predictor S(x). CIQS-PC achieves O(1) direct feedforward action genera-
tion, evaluates exact probability-density ratios via multivariate Quantile Jacobians,
establishes a closed-form analytical upper bound on the maximum importance
weight wmax, and proves an explicit non-asymptotic replace-one stability bound
ϵ ≤O(1/|Dconf|). Evaluated on the MedLFQA benchmark across 4,805 prompts
and 50 independent trials under three subclaim-scoring functions, CIQS-PC main-
tains 100% empirical FDR control while boosting subclaim recall over gCRC by
+0.037 overall (+0.071 in the non-saturated risk regime), over monotonized-loss
CRC by +0.183, over Learn-Then-Test by +0.107, and—under a risk-matched
comparison—over the purpose-built Level-Adaptive Conformal Prediction base-
line by +0.038 (FDR-matched). A dedicated off-policy study, now including a
real Qwen2.5-3B-Instruct LLM under d=8 continuous logit steering, val-
idates the exact quantile Jacobians, the never-violated closed-form wmax bound
(0/60 swept cells on both synthetic and real representations), and ﬁnite-sample
control under explicit policy shift, while a subgroup analysis shows recall gains
are bought only on safe contexts—never by under-ﬁltering high-risk ones, un-
like random threshold dispersion. Five diagnostic ablations further conﬁrm that
context-safety gating and data-adaptive breakpoint gridding are the mechanisms
behind these gains, while risk control provably never depends on either.
1
INTRODUCTION
Modern generative language models and decision-making agents are increasingly deployed in high-
stakes applications such as medical question answering, legal analysis, and automated clinical diag-
nosis (Singhal et al., 2023; Nori et al., 2023). In these safety-critical environments, unconstrained
model outputs risk propagating harmful factual errors or hallucinations (Campos et al., 2024;
Boulesnane & Souilah, 2024). To mitigate these risks, distribution-free uncertainty quantiﬁcation—
in particular Conformal Prediction (CP) and Conformal Risk Control (CRC)—has emerged as a
mathematically rigorous paradigm for equipping black-box models with non-asymptotic safety guar-
antees (Vovk, 2012; Bates et al., 2021; Angelopoulos et al., 2022; Zhou et al., 2024; Angelopoulos
et al., 2024).
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
Despite their theoretical appeal, existing conformal policy- and risk-control frameworks suffer from
operational and statistical bottlenecks when applied to real-world language generation and sequential
decision-making (Prinster et al., 2026). In factual medical question answering—where subclaims
are ﬁltered to control non-monotonic loss functions such as the False Discovery Rate (FDR) (Jeong
et al., 2024; Cherian et al., 2024)—current distribution-free methods face three fundamental chal-
lenges:
1. Uniform conservatism from global thresholding. Standard CRC and Conformal Policy
Control (CPC) calibrate a single global scalar parameter (e.g., a score threshold τ or a
likelihood-ratio bound β) across the entire dataset (Prinster et al., 2026). Because this
global parameter must be conservative enough to satisfy the target risk α on the hardest
prompt, it over-ﬁlters the many safe, high-conﬁdence prompts, sacriﬁcing utility and recall
(Dai et al., 2025; Luo & Zhou, 2025; Tayebati et al., 2025).
2. Computational bottlenecks of rejection loops. To control risk under policy shift, CPC
clips the likelihood ratio between an optimized policy πt and a safe baseline π0 via
min(πt(a|x), βπ0(a|x)) (Prinster et al., 2026).
Clipping distorts policy geometry and
precludes direct sampling, necessitating expensive Accept–Reject (AR) loops that prevent
real-time deployment (Fayyazi et al., 2024).
3. Validity breakdowns and unbounded instability.
Computing conformal importance
weights under distribution shift requires the maximum test weight wmax (Tibshirani et al.,
2019; Farinhas et al., 2023). Existing methods estimate wmax heuristically, destroying
exact ﬁnite-sample validity; unconstrained weights further inﬂate the replace-one stabil-
ity factor ϵ, invalidating risk bounds in ﬁnite calibration samples (Angelopoulos, 2024;
Aldirawi et al., 2026).
To address these limitations, we introduce Conformal Implicit Quantile Steering Policy Control
(CIQS-PC), a distribution-free framework that replaces global likelihood clipping with context-
gated implicit quantile steering. Rather than truncating densities post hoc, CIQS-PC parameterizes
policies as Implicit Quantile Generators Q(x, τ) : X × [0, 1]d →A that map uniform rank variates
τ ∼U(0, 1)d directly to actions (or retention decisions). A Context-Safety Predictor S(x) ∈[0, 1],
trained on a dedicated gating split Dgate, estimates prompt-level safety; the steering coefﬁcient
λγ(x) = clip(S(x) min(γ, 1)+max(γ −1, 0), 0, 1) interpolates between the safe generator Q0 and
the optimized generator Qt. A single global scalar γ ∈[0, 2] is then calibrated on the conformal
split Dconf with a generalized non-monotonic risk-control search retaining a conservative test-point
term (Angelopoulos et al., 2021; Prinster et al., 2026).
Contributions. Our formulation provides four technical advances.
• Direct O(1) action generation. Deployed actions a = Qˆγ(x, τ) are sampled in a single
feedforward pass, eliminating rejection-sampling loops.
• Exact quantile Jacobian density ratios. The Change-of-Variables theorem applied to
monotonic quantile networks with a spectral lower bound (∇τQt ≥cmin∇τQ0) yields
exact analytical densities via inverse Jacobian determinants.
• Analytical wmax bound and non-asymptotic stability. Spectral bounds give a closed-
form upper bound on wmax, removing heuristic estimation, and an explicit replace-
one bound ϵ ≤
2B
|Dconf|+1
= O(1/|Dconf|), guaranteeing deployed risk control at
α + O(1/|Dconf|).
• Context-adaptive utility. By steering aggressively on safe prompts while staying conser-
vative on high-risk contexts, CIQS-PC eliminates uniform conservatism.
On the MedLFQA benchmark (Jeong et al., 2024; Cherian et al., 2024) across three subclaim-
scoring paradigms (logprobs, frequency, selfevals), CIQS-PC achieves 100% risk con-
trol across all target FDR levels α ∈[0.005, 0.10]. Averaged over all scoring functions it improves
recall over the global-threshold gCRC baseline (Prinster et al., 2026) by +0.037 overall (+0.071
non-saturated), over monotonized-loss CRC (Angelopoulos et al., 2022) by +0.183, over Learn-
Then-Test (LTT) (Angelopoulos et al., 2021) by +0.107, and—once risk targets are matched—
over the purpose-built Level-Adaptive Conformal Prediction of Cherian et al. (2024) by +0.038
(FDR-matched; §4.2). A dedicated off-policy study (§4.3), spanning both synthetic maps and a
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
real Qwen2.5-3B-Instruct LLM under continuous logit steering, validates the theoretical ma-
chinery under explicit policy shift; a subgroup analysis (§4.4) conﬁrms high-risk contexts are not
under-ﬁltered—unlike random dispersion—and ﬁve ablations (§4.5, Appendix D) isolate the source
of the gains.
2
RELATED WORK
We situate CIQS-PC at the intersection of distribution-free risk control, conformal policy optimiza-
tion, and implicit quantile modeling.
Conformal risk control and distribution-free safety. Conformal prediction provides ﬁnite-sample
distribution-free coverage under exchangeability (Vovk, 2012; Bates et al., 2021; Angelopoulos
et al., 2024), and CRC extends it from miscoverage indicators to arbitrary monotone losses (An-
gelopoulos et al., 2022).
For non-monotonic losses (e.g., multi-label FDR, IoU), Learn-Then-
Test (LTT) frames calibration as multiple hypothesis testing with family-wise error control (An-
gelopoulos et al., 2021). Recent work establishes minimax-optimal ﬁnite-sample guarantees over
discrete grids (Aldirawi et al., 2026) and stability-based control for generic non-monotone losses
(Angelopoulos, 2024). To combat the uniform conservatism of global thresholds, others explore
conditional risk adaptation (Luo & Zhou, 2025), group-stratiﬁed control (Badshah et al., 2024),
data-driven difﬁculty adaptation (Blot et al., 2024), multi-stage pipelines (Xu et al., 2024), anytime-
valid streams (Hultberg et al., 2026), property alignment (Overman et al., 2024), and end-to-end risk
training (Yeh et al., 2025). Unlike these, CIQS-PC folds a context-safety predictor S(x) directly
into a quantile-steering policy, keeping non-asymptotic validity while relaxing constraints on safe
contexts.
Conformal policy control and constrained generation.
Extending guarantees to sequential
decision-making requires handling policy shift. Weighted conformal prediction corrects for co-
variate shift when density ratios are known (Tibshirani et al., 2019; Farinhas et al., 2023); ofﬂine
model-based optimization attaches calibrated bounds to Gibbs-tilted proposals (Choi, 2024). CPC
(Prinster et al., 2026) clips min(πt, βπ0) to bound divergence, enabling calibrated control of non-
monotonic losses. In NLP, split CP and multicalibration ﬁlter ungrounded claims (Cherian et al.,
2024; Campos et al., 2024; Boulesnane & Souilah, 2024; Hurst et al., 2024), with decoding-time
guardrails via learnable abstention (Tayebati et al., 2025), instance-level control (Dai et al., 2025),
and counterfactual decoding (Fayyazi et al., 2024), often built on standard deep-learning frameworks
(Paszke et al., 2019). However, CPC’s clipping disrupts density geometry (forcing AR sampling)
and its empirical wmax estimate breaks non-asymptotic validity. CIQS-PC resolves both via contin-
uous quantile generators.
Implicit quantile networks and steering. Implicit Quantile Networks (IQN) map uniform noise to
distribution quantiles for risk-sensitive control (Dabney et al., 2018), extended to high-dimensional
generation by AIQN (Ostrovski et al., 2018). Conformalized Quantile Regression (CQR) com-
bines quantile regression with CP for heteroscedastic intervals (Romano et al., 2019), and distri-
butional RL has been paired with conformal calibration under shift (Gan et al., 2025). Standard
quantile steering, however, lacks non-asymptotic safety guarantees under non-monotonic losses.
CIQS-PC bridges this by unifying monotonic implicit quantile generators with multivariate Change-
of-Variables Jacobians, enabling exact likelihood-ratio evaluation, analytical weight bounding, and
provable distribution-free risk control.
3
METHODOLOGY
We formalize CIQS-PC below; Figure 1 illustrates the pipeline and Algorithm 1 the calibration
procedure.
3.1
DATA SPLITTING AND CONTEXT-SAFETY GATING
Let Zi = (Xi, X′
i, Ci, Yi) be a prompt–response–subclaim tuple drawn i.i.d. from an unknown PZ,
where Xi ∈X is the prompt, X′
i the generated response, Ci = (Ci1, . . . , Ciki) the ki atomic
subclaims, and Yi ∈{0, 1}ki the binary factuality annotations (Yij = 1 if factual). Each subclaim
carries a conﬁdence score sij = p(Cij | Xi) ∈[0, 1]. We split the calibration set Dcal (70% of the
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
Figure 1: End-to-end pipeline of CIQS-PC. (1) A feature encoder extracts context features x from
the prompt. (2) A Context-Safety Predictor S(x) trained on the gating split Dgate estimates prompt-
level safety. (3) Context-gated implicit quantile steering interpolates the safe and optimized quantile
generators according to S(x). (4) The scalar steering coefﬁcient γ is calibrated over a data-adaptive
breakpoint grid by a monotone-envelope risk search on the conformal split Dconf, under an explicit
replace-one stability guarantee. (5) At deployment, a single O(1) feedforward threshold produces
the safe action.
benchmark) into two disjoint parts: a gating split Dgate and a conformal split Dconf. On Dgate we
train a Context-Safety Predictor S : X →[0, 1] estimating the probability that a prompt has no false
subclaim,

 Pki
S(x) = P
,
(1)
j=1(1 −Yij) = 0
Xi = x
and use it to deﬁne the context-gated steering coefﬁcient for the scalar γ ∈[0, 2]:


S(x) · min(γ, 1) + max(γ −1, 0), 0, 1
.
(2)
λγ(x) = clip
At γ = 0, λγ(x) = 0 everywhere (maximal conservatism). As γ grows, safe contexts (S(x) ≈1)
ramp toward λγ(x) = 1 ﬁrst, while high-risk contexts (S(x) ≈0) stay conservative until γ > 1—
this is precisely how CIQS-PC removes uniform conservatism.
3.2
IMPLICIT QUANTILE STEERING AND O(1) ACTION GENERATION
Instead of clipping min(πt, βπ0), CIQS-PC models π0 and πt as monotonic neural quantile gener-
ators Q0(x, τ), Qt(x, τ) mapping rank variates τ ∼U(0, 1)d to decision variables, and interpolates
them:
 
Qγ(x, τ) =
1 −λγ(x)

Q0(x, τ) + λγ(x) Qt(x, τ).
(3)
For subclaim retention, the decision boundary reduces to τγ(x) = 1 −λγ(x). Given a test prompt,
generation is a single feedforward pass: draw τ ∼U(0, 1)d and evaluate a = Qˆγ(xtest, τ) in O(1),
entirely eliminating Accept–Reject loops.
3.3
EXACT QUANTILE JACOBIAN DENSITY RATIOS AND CLOSED-FORM wmax BOUND
By the multivariate Change-of-Variables theorem applied to the monotonic map a = Qγ(x, τ),
γ (x, a).
(4)
πγ(a | x) =
1
det ∇τQγ(x, τ)
,
τ = Q−1
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
Require: calibration data Dcal; scores {sij}; losses {ℓi}; target risk α; loss bound B.
Ensure: calibrated steering coefﬁcient ˆγ and O(1) deployment rule.
 

1:
Split Dcal →(Dgate, Dconf)
# gating vs. conformal split
2:
Train Context-Safety Predictor S(·) on Dgate
# S(x) = P(prompt clean)
3:
G ←SORT-UNIQUE
{gij}i∈Dconf
, |G| ≤300
# data-adaptive breakpoints
4:
ˆγ ←0
5:
for γ ∈G in ascending order do
6:
compute λγ(xi) via Eq. equation 2; weights ˜wi(γ), ˜wmax(γ); wmax(γ) via Eq. equation 5
7:
if P
i∈Dconf ˜wi(γ) ℓi + ˜wmax(γ) B > α then return ˆγ
# conservative envelope
8:
ˆγ ←γ
9:
end for
10: return ˆγ; deploy a = Qˆγ(x, τ), τ ∼U(0, 1)d
# single feedforward pass
Algorithm 1: CIQS-PC steering calibration (one round).
Since Qγ is a linear interpolation, its Jacobian is Jγ = (1−λγ(x))∇τQ0 +λγ(x)∇τQt. Enforcing
the spectral lower bound ∇τQt(x, τ) ≥cmin∇τQ0(x, τ) ≥cminδI (cmin > 0) during ofﬂine
training, Minkowski’s determinant inequality yields det Jγ ≥det J0 · (1 −γ + γcmin)d. Hence the
maximum importance weight is bounded in closed form:
 π0(a | x)
 
wmax(γ) = sup
1 −γ + γcmin
−d,
(5)
x,a
x,a
πγ(a | x)
πhist(a | x) ≤sup
πhist(a | x)
removing all heuristic estimation of wmax.
3.4
CONFORMAL CALIBRATION AND NON-ASYMPTOTIC STABILITY
To calibrate γ we build a data-adaptive candidate grid G ⊂[0, 2] from the empirical claim-transition
breakpoints—the steering values at which each calibration claim ﬂips in or out of retention:
gij =
(1 −sij)/Si,
γ ∈[0, 1] (Phase 1),
2 −sij −Si,
γ ∈[1, 2] (Phase 2).
(6)

  P
Sorting the unique breakpoints across Dconf gives G (|G| ≤300).
For each γ
∈G we
form normalized weights ˜wi(γ)
=
wi(γ)/
j∈Dconf wj(γ) + wmax(γ)

  P
and ˜wmax(γ)
=
wmax(γ)/
j∈Dconf wj(γ) + wmax(γ)
, and select ˆγ by the conservative monotone-envelope
search
n
o
ˆγ = sup
,
(7)
i∈Dconf ˜wi(γ) ℓi + ˜wmax(γ) B ≤α
γ ∈G : P
where ℓi = FDRi and B = 1.0 upper-bounds the loss. Retaining the test-point term ˜wmax(γ)B is
what preserves ﬁnite-sample validity regardless of S(x) quality.
Theorem 1 (Analytical replace-one stability bound). Suppose the losses satisfy ℓi ∈[0, B] with
B < ∞, and the quantile Jacobians are spectrally bounded away from zero by cmin > 0 so that
likelihood ratios are Lipschitz under data replacements. Then the replace-one stability factor of the
calibration in Eq. equation 7 satisﬁes

P
,
¯w =
1
|Dconf|
i∈Dconf wi(ˆγ),
(8)
ϵ ≤
2B wmax(ˆγ)
|Dconf| ¯w + wmax(ˆγ) = O

1
|Dconf|
and the deployed policy satisﬁes ﬁnite-sample expected risk control E[ℓ] ≤α + O(1/|Dconf|).
In the marginal-calibration regime of our experiments the conformal weights are uniform (wmax =
1), so the bound is fully explicit: with |Dconf| = 2018, ϵ ≤2B/(|Dconf| + 1) = 9.91 × 10−4. A
proof sketch is given in Appendix A.
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
Figure 2: Main comparison on MedLFQA: empirical FDR control (top) and true subclaim recall
(bottom) across target risk levels α ∈[0.005, 0.10], averaged over 50 trials, for selfevals (a,d),
logprobs (b,e), and frequency (c,f). CIQS-PC (blue) tracks the target risk line (y = x) without
violation while achieving higher recall than gCRC, monotonized-loss CRC, and LTT—most visibly
in the low-α regime.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
Benchmark and pipeline. We evaluate CIQS-PC on MedLFQA (Jeong et al., 2024; Cherian et al.,
2024), an aggregation of medical QA benchmarks—HealthSearchQA (n=3047), K-QA Golden
(n=201), K-QA Silver (n=876), LiveQA (n=100), MedicationQA (n=627)—yielding 4,805 us-
able prompts. Responses are generated by GPT-3.5-Turbo, subclaims extracted by GPT-4o, and
factuality annotations produced by GPT-3.5-Turbo against reference answers (Hurst et al., 2024).
Scoring methods and metrics.
We use three subclaim-conﬁdence scores p(Cij
|
Xi):
selfevals (LLM self-evaluation), logprobs (mean token log-probabilities), and frequency
(empirical generation frequency).
The controlled loss is the non-monotonic FDR (ℓi = 1 −
Precisioni); the utility metric is true subclaim Recall.
Baselines and protocol. We compare against the global-threshold gCRC (Prinster et al., 2026),
monotonized-loss CRC (Angelopoulos et al., 2022), LTT (Angelopoulos et al., 2021), and Level-
Adaptive Conformal Prediction (LA-CP)—the enhanced conformal method purpose-built for this
benchmark by Cherian et al. (2024), implemented with their ofﬁcial conditionalconformal
package (max false-claim non-conformity score and feature-conditional quantile regression). All
results are averaged over 50 Monte-Carlo trials with 70%/30% calibration/test splits (|Dcal|=3363,
|Dtest|=1442); within Dcal, 40% forms Dgate (1345) and 60% forms Dconf (2018). We sweep 20
target risk levels α ∈{0.005, . . . , 0.100}; RNG is seeded per trial so all methods share identical
splits. The stability bound evaluates to ϵ ≤9.91 × 10−4. Total runtime is 13.8 minutes on CPU
(Paszke et al., 2019).
4.2
MAIN RESULTS ON MEDLFQA
Figure 2 and Table 1 report the main comparison.
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
Table 1: Main performance summary on MedLFQA (mean over 50 trials, 20 risk levels). “Ctrl” is
the fraction of α levels with empirical FDR ≤α. ∆Rec columns are CIQS-PC recall minus the
named baseline; “(unsat)” restricts to the non-saturated regime (gCRC recall < 0.99), where the
context gate matters.
Scoring
CIQS Ctrl
gCRC Ctrl
∆Rec vs gCRC
∆Rec (unsat)
∆Rec vs Mono
∆Rec vs LTT
logprobs
100%
100%
−0.003
−0.007
+0.108
+0.053
frequency
100%
100%
+0.025
+0.057
+0.031
+0.110
selfevals
100%
100%
+0.090
+0.163
+0.409
+0.159
Mean overall
100%
100%
+0.037
+0.071
+0.183
+0.107
Table 2: Risk-matched comparison against Level-Adaptive Conformal Prediction (LA-CP) of
Cherian et al. (2024), the enhanced conformal method purpose-built for MedLFQA, with both meth-
ods calibrated to control the same risk (mean over 50 trials, 20 levels, selfevals). The originally
reported +0.630 gain conﬂated FDR with LA-CP’s native family-wise (FWER) guarantee; once risk
targets are matched, CIQS-PC retains a consistent recall advantage. “Ctrl” is the fraction of levels
the stated target is held; ∆Rec is vs. LA-CP.
Method
Ctrl
Realized FDR
Realized FWER
Mean Recall
∆Rec vs LA-CP
(a) Both methods target FDR ≤α (the risk CIQS-PC controls)
CIQS-PC (target FDR)
100%
0.0418
0.3333
0.7962
+0.0379
LA-CP (adapted to FDR)
100%
0.0416
0.3292
0.7583
—
gCRC (target FDR)
100%
0.0410
0.3292
0.7589
+0.0006
(b) Both methods target FWER ≤α (LA-CP’s native risk)
CIQS-PC (calib. to FWER)
100%
0.0126
0.0515
0.2557
+0.0333
LA-CP (native FWER)
100%
0.0125
0.0532
0.2224
—
LA-CP (adapted envelope)
100%
0.0069
0.0305
0.1621
−0.0603
gCRC (target FWER)
100%
0.0089
0.0340
0.1615
−0.0609
Validity. CIQS-PC controls FDR at all 20 target levels for every scoring method, matching gCRC
while avoiding the severe over-conservatism of monotonized-loss CRC and LTT (whose FDR sits
well below target and whose recall lags).
Utility. Averaged over scoring methods, CIQS-PC improves recall over gCRC by +0.037 over-
all and +0.071 in the non-saturated regime, and dominates monotonized-loss CRC (+0.183) and
LTT (+0.107). The gain concentrates where the retention score leaves recall on the table: on
selfevals (the paper default) CIQS-PC gains +0.090 overall (+0.163 non-saturated) over gCRC
and +0.409 over monotonized-loss CRC; on frequency, +0.025 (+0.057). On logprobs,
whose scores pile up near 1.0 so gCRC already saturates recall, CIQS-PC is statistically on par with
gCRC (−0.003) yet still beats monotonized-loss CRC (+0.108) and LTT (+0.053). Per-α tables
are in Appendix E.
A risk-matched comparison to the purpose-built MedLFQA baseline (LA-CP). An earlier ver-
sion of this comparison reported a +0.630 recall gain over Cherian et al. (2024)’s LA-CP, but that
ﬁgure compared methods controlling different risks: LA-CP enforces a strictly stronger family-
wise guarantee (probability of retaining any false subclaim ≤α, i.e. FWER), whereas CIQS-PC
targets the FDR, so most of the gap reﬂects the intrinsic conservatism of FWER rather than ar-
chitectural superiority. Table 2 therefore recomputes the comparison with both methods calibrated
to the same risk. (a) When LA-CP is adapted to control FDR (using the identical conservative
conformal envelope), CIQS-PC still improves recall by +0.0379 (0.7962 vs. 0.7583), essentially
matching its gain over gCRC. (b) When CIQS-PC is instead calibrated to LA-CP’s native FWER
loss (ℓi = 1{response retains ≥1 false claim}), it improves recall by +0.0333 over native LA-
CP and by +0.060–+0.094 over the adapted-envelope and gCRC variants. Under either matched
risk CIQS-PC holds 100% control and retains a consistent recall advantage, conﬁrming the gain is
architectural rather than an artifact of the metric mismatch.
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Figure 3: Off-policy validation on a real LLM (Qwen2.5-3B-Instruct on MedQA, d=8 con-
tinuous logit steering). (a) The closed-form wmax bound of Eq. equation 5 is never violated across
all 60 swept cells (d ∈{1, 2, 3, 5, 8}, cmin ∈{0.1, 0.3, 0.5}); empirical weights (markers) sit on
or below the analytical curves and become tight at λ=1. (b) Weighted CIQS-PC recovers the true
shifted risk and controls all 13/13 target levels, whereas shift-unaware calibration (w ≡1) underes-
timates risk, over-deploys, and violates the budget at 7/13 levels (shaded).
4.3
OFF-POLICY VALIDATION UNDER POLICY SHIFT: A REAL LLM AND SYNTHETIC MAPS
The main MedLFQA results operate in the marginal-calibration regime (wi = 1, wmax = 1), so we
now stress-test the off-policy machinery of §3 directly under an explicit policy shift πt̸ = π0—both
on a real generative LLM (directly validating the multivariate quantile Jacobians on autoregressive
text generation) and, for controlled exactness, on synthetic quantile maps.
R
Real LLM under continuous logit steering.
To directly evaluate the multivariate quantile
generator Q(x, τ) and its Change-of-Variables Jacobians on a generative model, we deploy
Qwen/Qwen2.5-3B-Instruct on MedQA (USMLE-style, n=6,273 prompts; base accuracy
0.493) and steer generation by adding δh = scale · Pd
j=1 ajvj to the ﬁnal hidden state along d=8
orthogonal directions, producing actions in a single O(1) feedforward pass (no Accept–Reject loop).
A shift severity λ ∈[0, 1] interpolates π0 →πt, raising the model’s true factuality risk from 0.600
to 0.642. Figure 3 summarizes four ﬁndings. (i) Exact densities: the Change-of-Variables densi-
ties of Eq. equation 5 are exact on the real representation space—
πλ(a) da = 0.99978, unbiased
Eπ0[w] = 1.00031, and reweighted-histogram correlation 0.99991 with πλ. (ii) wmax never vio-
lated: the closed-form bound holds across all 60 swept cells (Figure 3a) and is tight at the boundary
(wemp
max = wbound
max = 3.333 at d=1, cmin=0.3, λ=1). (iii) Control under real shift: weighted CIQS-
PC recovers the true shifted risk (MAE 0.0014, correlation 1.000) and controls all 13/13 levels,
whereas shift-unaware calibration (w ≡1) underestimates risk and violates the budget at 7/13
levels (Figure 3b). (iv) Stability: the empirical replace-one factor matches Theorem 1 at full shift
(ϵemp = 1.10 × 10−1 ≤ϵbound, |Dconf| = 4,391). The multivariate Jacobians, O(1) generation,
closed-form wmax bound, and stability factor thus hold verbatim on a real LLM under continuous
policy shift.
Controlled synthetic sweep. To isolate exactness from LLM estimation noise, we also instantiate
per-coordinate monotonic maps with ∇τQ0 = 1 and ∇τQt = cmin +(1−cmin)(k +1)(1−τ)k and
deploy Qλ = (1−λ)Q0 +λQt (2×106 Monte-Carlo samples/cell). The synthetic sweep (Figure 5,
Table 4, Appendix B) corroborates the real-LLM ﬁndings: density ratios integrate to 1.000000
(unbiased Eπ0[w] = 0.99997), the wmax bound holds in all 60 cells, weighted calibration controls
all 15/15 levels while w ≡1 controls only 4/15, and the replace-one factor stays O(1/|Dconf|)
even at full shift (ϵemp = 1.65 × 10−3 ≤3.30 × 10−3).
4.4
SUBGROUP-CONDITIONAL FDR ACROSS CONTEXT-RISK STRATA
Because calibration selects a single global ˆγ to enforce marginal FDR control, a natural concern is
whether over-ﬁltering safe contexts silently compensates for under-ﬁltering high-risk ones. We test
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Figure 4: Learned gating is conditionally safe; random threshold dispersion is not. (a) On the
highest-risk stratum S(x) ∈[0, 0.25) (selfevals), a random gate S(x) ∼U(0, 1) tracks or
exceeds gCRC’s conditional FDR (over-retaining false claims on risky prompts, shaded), whereas
the learned S(x) holds conditional FDR far below target. (b) Learned gating buys recall almost
entirely on safe contexts (+0.091) while acting more conservatively on high-risk contexts (−0.044);
the random gate instead expands recall on risky prompts (+0.025)—exactly where ﬁltering must not
relax.
this by partitioning held-out prompts into four predicted-safety quartiles and measuring empirical
FDR and recall conditional on each stratum (Figure 6, Appendix C).
High-risk contexts are not under-ﬁltered. In the highest-risk quartile S(x) ∈[0, 0.25), CIQS-
PC’s subgroup FDR control fraction is at least gCRC’s on every scoring method (logprobs: 65%
vs. 65%; frequency: 75% vs. 45%; selfevals: 65% vs. 55%; Figure 6b), and its maximum
subgroup FDR excess is no larger than gCRC’s (frequency: +0.0254 vs. +0.0354). The small
exceedances at very low α stem from tiny tail-bucket sample sizes under marginal risk control and
affect both methods equally.
Recall gain is monotone in predicted safety. The recall gain over gCRC rises monotonically across
strata: −0.044 (highest risk) →+0.018 →+0.063 →+0.091 (safest; Figure 6a). CIQS-PC is thus
more conservative than gCRC on risky prompts and lifts recall only where prompts are predicted
clean—exactly the intended behavior.
Random threshold dispersion is not conditionally safe. Ablation 1 (§4.5) shows that even an
unguided random gate S(x) ∼U(0, 1) passes marginal FDR control by smoothing the discrete loss;
a natural worry (raised as a limitation of dispersion-based gains) is whether this random jittering is
conditionally safe. It is not. Figure 4a stratiﬁes conditional FDR on the highest-risk prompts: the
random gate’s conditional FDR on this stratum runs +0.0230 higher than the learned gate on average
(up to +0.0364; +0.0115 higher averaged over all scoring methods), i.e. it under-ﬁlters exactly the
prompts most likely to carry false claims. The learned gate instead reduces conditional FDR on high-
risk prompts by −0.0081 versus gCRC. This asymmetry is by design (Figure 4b): learned gating
concentrates its +0.0914 recall gain on the safe stratum while staying conservative on risky prompts
(−0.0442), whereas random dispersion spreads recall indiscriminately, expanding it by +0.0247 on
high-risk prompts. Predictive alignment—not mere dispersion—is therefore what makes CIQS-PC
safe under conditioning.
4.5
ABLATION STUDIES
We run ﬁve diagnostic ablations, each holding the entire pipeline ﬁxed (splits, RNG, envelope cal-
ibration, conservative term B) and varying a single factor. A recurring ﬁnding is structural: ﬁnite-
sample FDR control is preserved in every variant—validity comes from the conservative envelope
of Eq. equation 7, not from S(x) or the grid—so every ablation trades utility, never safety. We
detail the context-gating ablation that establishes the core mechanism here and defer grid design,
partitioning, feature, and architecture studies to Appendix D.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Table 3: Ablation 1 (extended): dissecting threshold dispersion from predictive alignment in the
context gate S(x) (mean over 50 trials, all three scoring methods). Only how S(x) is produced
changes. Var(S) measures per-prompt threshold dispersion; Corr(S, ⊮{clean}) measures alignment
with true cleanliness; FDR slack is unused risk budget α −FDR.
Variant
S(x) deﬁnition
FDR Ctrl
Unsat Rec
∆Rec (unsat)
Var(S)
Corr(S, ⊮clean)
gCRC baseline
global threshold
100%
0.5571
+0.0000
0.0000
N/A
Uniform steering
S(x) ≡1
100%
0.5628
+0.0057
0.0000
N/A
Noise (σ=0.20)
S(x) = ¯S + N(0, σ2)
100%
0.5976
+0.0405
0.0390
−0.007
Random gate
S(x) ∼U(0, 1)
100%
0.6029
+0.0458
0.0832
+0.001
Full CIQS-PC
Learned GBDT on Dgate
100%
0.6279
+0.0708
0.0617
+0.424
Oracle gate
S∗(x) = 1{clean}
100%
0.7798
+0.2227
0.2494
+1.000
Ablation 1: the context gate is the driver, and its two mechanisms are separable. Table 3
and Figures 7–8 (Appendix D.1) isolate S(x). Turning the gate off (S ≡1) collapses CIQS-PC
to a single global steered threshold and recovers essentially gCRC-level recall (0.5628 vs. 0.5571
non-saturated), conﬁrming the gate—not the quantile reparameterization alone—is the mechanism
behind the improvement. We further dissect the gate into two distinct mechanisms, directly address-
ing why even a random gate helps. (i) Dispersion. The per-prompt FDR loss is a coarse discrete
step function; under a single global scalar (gCRC), calibration settles on a staircase jump with large
unused budget (FDR slack 0.0030). Injecting any per-prompt threshold dispersion—even unguided
U(0, 1) noise (Corr ≈0)—smooths the aggregate risk curve, halving the slack to 0.0009 and lift-
ing recall to a “dispersion ﬂoor” (+0.0458). (ii) Alignment. Random dispersion steers clean and
dirty prompts identically; the learned S(x) adds predictive alignment (Corr = +0.424), steering
actually-clean prompts further while keeping risky ones conservative. This clears the dispersion
ﬂoor (+0.0708 vs. +0.0458) and—critically—wins on the decisive case where dispersion is use-
less: on single-claim prompts (k=1), per-prompt FDR is binary {0, 1} and cannot be smoothed, so
random noise gains only +0.035 while the learned gate gains +0.251 (Figure 8b). The oracle gate
(+0.2227 overall) bounds the remaining headroom.
Further ablations (Appendix D). Four additional studies isolate the remaining design choices
while conﬁrming 100% FDR control throughout. Grid design (Ablation 3): for peaked scores
(logprobs/frequency) whose useful thresholds sit at τ ≈1, ﬁxed uniform grids place al-
most no candidates in the high-conﬁdence band and starve low-α recall to 0.0, whereas placing
candidates exactly at empirical breakpoints buys full resolution where the loss changes, at lower
cost (Table 6). The remaining three cover the Dgate :Dconf partition trade-off (a 10–20% gate frac-
tion weakly dominates), S(x) feature importance (logprob statistics dominate; source metadata is
droppable), and the S(x) architecture (validity is architecture-agnostic; a linear model is the best
cost/beneﬁt choice).
5
CONCLUSION
We introduced CIQS-PC, a distribution-free framework that overcomes the uniform conservatism,
computational overhead, and validity breakdowns of existing conformal risk- and policy-control
methods. By parameterizing policies as continuous Implicit Quantile Generators Qγ(x, τ) and gat-
ing steering with a Context-Safety Predictor S(x), CIQS-PC eliminates uniform conservatism and
achieves direct O(1) feedforward action generation; via Change-of-Variables Jacobians and spectral
lower bounds it attains a closed-form wmax bound and an explicit non-asymptotic stability bound
ϵ ≤O(1/|Dconf|). On MedLFQA it holds 100% FDR control while improving recall over gCRC,
monotonized-loss CRC, LTT, and the purpose-built Level-Adaptive Conformal Prediction baseline;
a dedicated off-policy study validates its exact quantile Jacobians, closed-form wmax bound, and
ﬁnite-sample control under explicit policy shift. Limitations. Our guarantees are marginal over
prompts and calibration draws rather than conditional on each context (Vovk, 2012); although our
subgroup analysis (§4.4) shows high-risk strata are not systematically under-ﬁltered in practice, ex-
tending CIQS-PC to provable group-conditional risk adaptation and multi-step agentic reasoning is
promising future work.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
REFERENCES
Tareq Aldirawi, Y. Li, and Wenge Guo. Conformal risk control under non-monotone losses: Theory
and ﬁnite-sample guarantees. ArXiv, abs/2604.01502, 2026.
Anastasios Nikolas Angelopoulos.
Conformal risk control for non-monotonic losses.
ArXiv,
abs/2402.20151, 2024.
Anastasios Nikolas Angelopoulos, Stephen Bates, E. Cand`es, Michael I. Jordan, and Lihua Lei.
Learn then test: Calibrating predictive algorithms to achieve risk control. ArXiv, abs/2110.01052,
2021.
Anastasios Nikolas Angelopoulos, Stephen Bates, Adam Fisch, Lihua Lei, and Tal Schuster. Con-
formal risk control. ArXiv, abs/2208.02814, 2022.
Anastasios Nikolas Angelopoulos, R. Barber, and S. Bates. Theoretical foundations of conformal
prediction. In arXiv, 2024.
Sher Badshah, Ali Emami, and Hassan Sajjad. Scope: Selective conformal optimized pairwise llm
judging. ArXiv, abs/2402.13110, 2024.
Stephen Bates, Anastasios Nikolas Angelopoulos, Lihua Lei, J. Malik, and Michael I. Jordan.
Distribution-free, risk-controlling prediction sets. J. ACM, 68:43:1–43:34, 2021.
Vincent Blot, Anastasios Nikolas Angelopoulos, Michael I. Jordan, and Nicolas Brunel. Automati-
cally adaptive conformal risk control. ArXiv, abs/2406.17819, 2024.
Abdennour Boulesnane and Abdelhakim Souilah. An evolutionary large language model for hallu-
cination mitigation. 2024 1st International Conference on Electrical, Computer, Telecommunica-
tion and Energy Technologies (ECTE-Tech), pp. 1–8, 2024.
Margarida M. Campos, Ant´onio Farinhas, Chrysoula Zerva, M. A. Figueiredo, and Andr’e F. T.
Martins. Conformal prediction for natural language processing: A survey. Transactions of the
Association for Computational Linguistics, 12:1497–1516, 2024.
John J. Cherian, Isaac Gibbs, and E. Cand`es. Large language model validity via enhanced conformal
prediction methods. ArXiv, abs/2406.09714, 2024.
Seungjin Choi. Conformal candidate certiﬁcation for ofﬂine model-based optimization. In arXiv,
2024.
Will Dabney, Georg Ostrovski, David Silver, and R. Munos. Implicit quantile networks for distribu-
tional reinforcement learning. In International Conference on Machine Learning, pp. 1104–1113,
2018.
Mengxia Dai, Wenqian Luo, and Tianyang Li. Statistical management of the false discovery rate in
medical instance segmentation based on conformal risk control. ArXiv, abs/2504.04482, 2025.
Ant´onio Farinhas, Chrysoula Zerva, Dennis Ulmer, and Andr’e F. T. Martins. Non-exchangeable
conformal risk control. ArXiv, abs/2310.01262, 2023.
Arya Fayyazi, M. Kamal, and M. Pedram. Coft: Counterfactual-conformal decoding for fair chain-
of-thought reasoning in large language models. ArXiv, abs/2405.30641, 2024.
Feichen Gan, Youcun Lu, Yingying Zhang, and Yukun Liu. Conformal prediction beyond the hori-
zon: Distribution-free inference for policy evaluation. ArXiv, abs/2510.26026, 2025.
B. Hultberg, Dave Zachariah, and A. Ribeiro.
Anytime-valid conformal risk control.
ArXiv,
abs/2602.04364, 2026.
OpenAI Aaron Hurst, Adam Lerer, Adam P. Goucher, Adam Perelman, Aditya Ramesh, Aidan
Clark, AJ Ostrow, Akila Welihinda, Alan Hayes, Alec Radford, Aleksander Mkadry, Alex Baker-
Whitcomb, Alex Beutel, A. Borzunov, A. Carney, Alex Chow, Alexander Kirillov, Alex Nichol,
A. Paino, Alex Renzin, Alexandre Passos, Alexander Kirillov, Alexi Christakis, Alexis Conneau,
Ali Kamali, A. Jabri, Allison Moyer, Allison Tam, Amadou Crookes, Amin Tootoochian, Amin
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Tootoonchian, Ananya Kumar, Andrea Vallone, A. Karpathy, Andrew Braunstein, Andrew Cann,
Andrew Codispoti, A. Galu, Andrew Kondrich, Andrew Tulloch, Andrey Mishchenko, Angela
Baek, Angela Jiang, An toine Pelisse, Antonia Woodford, Anuj Gosalia, Arka Dhar, Ashley Pan-
tuliano, Avi Nayak, Avital Oliver, Barret Zoph, B. Ghorbani, Ben Leimberger, Ben Rossen, Ben-
jamin Sokolowsky, Ben Wang, Benjamin Zweig, Beth Hoover, B. Samic, Bob McGrew, B. Spero,
Bogo Giertler, Bowen Cheng, Brad Lightcap, Brandon Walkin, Brendan Quinn, Brian Guarraci,
Brian Hsu, Bright Kellogg, Brydon Eastman, Camillo Lugaresi, Carroll L. Wainwright, Cary
Bassin, Cary Hudson, Casey Chu, Chad Nelson, Chak Li, C. Shern, C. Conger, Charlotte Barette,
Chelsea Voss, Chen Ding, Cheng Lu, Chong Zhang, Chris Beaumont, Chris Hallacy, Chris Koch,
C. Gibson, Christina Kim, Christine Choi, Christine McLeavey, Chris Hesse, Claudia Fischer,
Clemens Winter, Coley Czarnecki, Colin Jarvis, Colin Wei, Constantin Koumouzelis, Dane Sher-
burn, D. Kappler, Daniel Levin, Daniel Levy, David Carr, David Farhi, David M´ely, David Robin-
son, David Sasaki, Denny Jin, Dev Valladares, Dimitris Tsipras, Doug Li, Phong Duc Nguyen,
D. Findlay, Edede Oiwoh, Edmund Wong, Ehsan Asdar, Elizabeth Proehl, Elle Michelle Yang,
Eric Antonow, Eric Kramer, Eric Peterson, Eric Sigler, Eric Wallace, E. Brevdo, E. Mays, Farzad
Khorasani, F. Such, Filippo Raso, Francis Zhang, F. Lohmann, Freddie Sulit, Gabriel Goh, Gene
Oden, Geoff Salmon, Giulio Starace, Greg Brockman, Hadi Salman, Hai-Biao Bao, Haitang Hu,
Hannah Wong, Haoyu Wang, Heather Schmidt, Heather Whitney, Hee woo Jun, Hendrik Kirch-
ner, Henrique Pond´e de Oliveira Pinto, Hongyu Ren, Hui-Wen Chang, Hyung Won Chung, Ian
Kivlichan, Ian R. O’Connell, Ian Osband, Ian Silber, Ian Sohl, Ibrahim Okuyucu, Ikai Lan, Ilya
Kostrikov, I. Sutskever, I. Kanitscheider, Ishaan Gulrajani, Jacob Coxon, Jacob Menick, J. Pa-
chocki, James Aung, James Betker, James Crooks, James Lennon, J. Kiros, Jan Leike, Jane
Park, Jason Kwon, Jason Phang, Jason Teplitz, Jason Wei, Jason Wolfe, Jay Chen, J. Harris,
Jenia Varavva, Jessica Gan Lee, Jessica Shieh, Ji Lin, Jiahui Yu, Jiayi Weng, Jie Tang, Jieqi
Yu, Joanne Jang, J. Q. Candela, Joe Beutler, Joe Landers, J. Parish, Johannes Heidecke, John
Schulman, Jonathan Lachman, J. Mckay, Jonathan Uesato, Jonathan Ward, Jong Wook Kim,
Joost Huizinga, Jordan Sitkin, Jos Kraaijeveld, Joshua Gross, Josh Kaplan, Josh Snyder, Joshua
Achiam, Joy Jiao, Joyce Lee, Juntang Zhuang, Justyn Harriman, Kai Fricke, Kai Hayashi, Karan
Singhal, Katy Shi, K. Karthik, Kayla Wood, Kendra Rimbach, Kenny Hsu, Kenny Nguyen, Keren
Gu-Lemberg, Kevin Button, Kevin Liu, Kiel Howe, K. Muthukumar, Kyle Luther, L. Ahmad,
Larry Kai, Lauren Itow, Lauren Workman, Leher Pathak, Leo Chen, Li Jing, Lia Guy, L. Fedus,
Liang Zhou, Lien Mamitsuka, Lilian Weng, Lindsay McCallum, Lindsey Held, O. Long, Louis
Feuvrier, Lu Zhang, Lukasz Kondraciuk, Lukasz Kaiser, Luke Hewitt, Luke Metz, Lyric Doshi,
Mada Aﬂak, M. Simens, Made laine Boyd, Madeleine B Thompson, Marat Dukhan, Mark Chen,
Mark Gray, M. Hudnall, Marvin Zhang, Marwan Aljubeh, Ma teusz Litwin, Matthew Zeng, Max
Johnson, M. Shetty, M. Gupta, Meghan Shah, M. Yatbaz, Mengxue Yang, Mengchao Zhong, Mia
Glaese, Mianna Chen, Michael Janner, Michael Lampe, Michael Petrov, Michael Wu, Michele
Wang, M. Fradin, Michelle Pokrass, Miguel Castro, Miguel Castro, Mikhail Pavlov, M. Brundage,
Miles Wang, Mina Khan, M. Murati, Mo Bavarian, Molly Lin, Murat Yesildal, Nacho Soto,
N. Gimelshein, Na talie Cone, N. Staudacher, Natalie Summers, Natan LaFontaine, Neil Chowd-
hury, N. Ryder, Nick Stathas, Nick Turley, N. Tezak, N. Felix, Nithanth Kudige, N. Keskar, Noah
Deutsch, Noel Bundick, Nora Puckett, Oﬁr Nachum, O. Okelola, O. Boiko, O. Murk, Oliver
Jaffe, Olivia Watkins, Olivier Godement, Owen Campbell-Moore, Patrick Chao, Paul McMillan,
Pavel Belov, Peng Su, Peter Bak, Peter Bakkum, P. Deng, P. Dolan, P. Hoeschele, Peter Welinder,
P. Tillet, P. Pronin, P. Tillet, Prafulla Dhariwal, Qim ing Yuan, Rachel Dias, Rachel Lim, Rahul
Arora, Rajan Troll, Randall Lin, Raphael Gontijo Lopes, Raul Puri, Reah Miyara, R. Leike, Re-
naud Gaubert, Reza Zamani, R. Wang, Rob Donnelly, Rob Honsby, Rocky Smith, Rohan Sahai,
Rohit Ramchandani, Romain Huet, Rory Carmichael, Rowan Zellers, Roy Chen, Ruby Chen,
R. Nigmatullin, Ryan Cheu, Saachi Jain, S. Altman, Sam Schoenholz, Sam Toizer, Samuel Mis-
erendino, S. Agarwal, Sara Culver, Scott Ethersmith, Scott Gray, S. Grove, Sean Metzger, Shamez
Hermani, Shantanu Jain, Shengjia Zhao, Sherwin Wu, Shino Jomoto, Shirong Wu, Shuaiqi Xia,
Sonia Phene, Spencer Papay, Srinivas Narayanan, Steve Coffey, S. Lee, Stewart Hall, S. Balaji,
Tal Broda, Tal Stramer, Tao Xu, Tarun Gogineni, Taya Christianson, Ted Sanders, Tejal Patward-
han, Thomas Cunninghman, Thomas Degry, Thomas Dimson, Thomas Raoux, Thomas Shadwell,
Tianhao Zheng, Todd Underwood, Todor Markov, T. Sherbakov, Tom Rubin, Tom Stasi, Tomer
Kaftan, Tristan Heywood, T. Peterson, Tyce Walters, Tyna Eloundou, Valerie Qi, Veit Moeller,
Vinnie Monaco, Vishal Kuo, Vlad Fomenko, Wayne H. Chang, Weiyi Zheng, Wenda Zhou, We-
sam Manassra, W. Sheu, Wojciech Zaremba, Y. Patil, Yilei Qian, Yongjik Kim, Youlong Cheng,
Yu Zhang, Yuchen He, Yuchen Zhang, Yujia Jin, Yunxing Dai, and Yury Malkov. Gpt-4o system
12

<!-- page 13 -->

Published as a conference paper at ICLR 2025
card. In arXiv, 2024.
Minbyul Jeong, Hyeon Hwang, Chanwoong Yoon, Taewhoo Lee, and Jaewoo Kang. Olaph: Im-
proving factuality in biomedical long-form question answering. ArXiv, abs/2405.12701, 2024.
Rui Luo and Zhixin Zhou. Conditional conformal risk adaptation. ArXiv, abs/2504.07611, 2025.
Harsha Nori, Nicholas King, S. McKinney, Dean Carignan, and E. Horvitz. Capabilities of gpt-4 on
medical challenge problems. ArXiv, abs/2303.13375, 2023.
Georg Ostrovski, Will Dabney, and R. Munos. Autoregressive quantile networks for generative
modeling. ArXiv, abs/1806.05575, 2018.
William Overman, J. J. Vallon, and Mohsen Bayati. Aligning model properties via conformal risk
control. ArXiv, abs/2406.18777, 2024.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Drew Prinster, Clara Fannjiang, Ji Won Park, Kyunghyun Cho, Anqi Liu, S. Saria, and Samuel D.
Stanton. Conformal policy control. ArXiv, abs/2603.02196, 2026.
Yaniv Romano, Evan Patterson, and E. Cand`es. Conformalized quantile regression. In Neural
Information Processing Systems, pp. 3538–3548, 2019.
K. Singhal, Tao Tu, Juraj Gottweis, R. Sayres, Ellery Wulczyn, Le Hou, Kevin Clark, S. Pfohl,
H. Cole-Lewis, Darlene Neal, Mike Schaekermann, Amy Wang, Mohamed Amin, S. Lachgar,
P. A. Mansﬁeld, Sushant Prakash, Bradley Green, Ewa Dominowska, B. A. Y. Arcas, Nenad
Tomaˇsev, Yun Liu, Renee C Wong, Christopher Semturs, S. S. Mahdavi, J. Barral, D. Webster,
G. Corrado, Yossi Matias, Shekoofeh Azizi, A. Karthikesalingam, and Vivek Natarajan. Towards
expert-level medical question answering with large language models. ArXiv, abs/2305.09617,
2023.
Sina Tayebati, Divake Kumar, Nastaran Darabi, Dinithi Jayasuriya, Ranganath Krishnan, and
A. Trivedi. Learning conformal abstention policies for adaptive risk management in large lan-
guage and vision-language models. ArXiv, abs/2502.06884, 2025.
R. Tibshirani, R. Barber, E. Cand`es, and Aaditya Ramdas. Conformal prediction under covariate
shift. In Neural Information Processing Systems, pp. 2526–2536, 2019.
Vladimir Vovk. Conditional validity of inductive conformal predictors. Machine Learning, 92:349
– 376, 2012.
Yunpeng Xu, Mufang Ying, Wenge Guo, and Zhi Wei. Two-stage risk control with application
to ranked retrieval. In International Joint Conference on Artiﬁcial Intelligence, pp. 9104–9111,
2024.
Christopher Yeh, Nicolas Christianson, A. Wierman, and Yisong Yue. Conformal risk training:
End-to-end optimization of conformal risk control. ArXiv, abs/2510.08748, 2025.
Xiaofan Zhou, Baiting Chen, Yu Gui, and Yu Gui. Conformal prediction: A data perspective. ACM
Computing Surveys, 58:1 – 37, 2024.
13

<!-- page 14 -->

Published as a conference paper at ICLR 2025
Figure 5: Synthetic off-policy validation under policy shift. (a) The closed-form wmax bound of
Eq. equation 5 is never violated across 60 swept cells; empirical weights (markers, 2×106 samples)
sit on or below the analytical curve and become tight as coverage resolves the τ = 1 boundary.
(b) Weighted CIQS-PC tracks the target risk line and controls all 15 levels under shift, whereas
shift-unaware calibration (w ≡1) underestimates the true risk and violates the budget for α < 0.041
(shaded), controlling only 4/15 levels.
Table 4: Off-policy validation summary (policy shift πt̸ = π0). Each row validates a distinct piece
of the theory in §3. “Empirical” quantities are Monte-Carlo estimates (2 × 106 samples/cell); “ana-
lytical” quantities are the closed-form values.
Theoretical object
Validation
Empirical
Analytical / target
R
Change-of-Variables density (Eq. 5)
πλ(a) da; hist. corr. vs. πλ
1.000000; corr. 0.99983
1; unbiased Eπ0[w]=0.99997
Closed-form wmax bound (Eq. 5)
violations over 60 swept cells
0 / 60
wmax ≤(1−λ+cminλ)−d
max vs. wbound
wmax tightness (d=1, cmin=0.3, λ=1)
wemp
max
3.3333
3.3333 (ratio →1.000)
Finite-sample risk control (Thm. 1)
levels controlled (weighted / unaware)
15/15 vs. 4/15
≤α at all 15 levels
Replace-one stability ϵ (λ=0)
ϵemp vs. ϵbound
4.95 × 10−4
≤9.91 × 10−4
Replace-one stability ϵ (λ=1)
ϵemp vs. ϵbound
1.65 × 10−3
≤3.30 × 10−3
A
PROOF SKETCH OF THEOREM 1
We follow the stability-based analysis of non-monotonic conformal risk control (Angelopoulos,
2024; Prinster et al., 2026). Conditional on the multiset of calibration and test data, the conservative
monotone-envelope solution ˆγ of Eq. equation 7 controls the empirical risk at α by construction (the
test-point term ˜wmax(γ)B upper-bounds the unknown test loss). The oracle solution γ∗, ﬁt on the
augmented bag including the test loss, is deterministically no larger than ˆγ (i.e. ˆγ ≥γ∗a.s.), so
risk control transfers to any γ ≥γ∗that is constant conditional on the bag. Because the quantile
Jacobians are bounded away from zero by cmin > 0, the importance weights wi(γ) are Lipschitz
in the data, so replacing a single calibration point perturbs the normalized weights—and hence
the selected ˆγ and the deployed risk—by at most ϵ ≤
2B wmax(ˆγ)
|Dconf| ¯
w+wmax(ˆγ). Combining the replace-one
perturbation with the conditional risk-control property gives E[ℓ] ≤α+ϵ = α+O(1/|Dconf|). In the
marginal setting the weights are uniform (wmax = 1, ¯w = 1), giving the explicit ϵ ≤2B/(|Dconf|+
1). □
B
OFF-POLICY VALIDATION DETAILS
B.1
SYNTHETIC QUANTILE-MAP SWEEP
Figure 5 and Table 4 tabulate the full numerical results behind the controlled synthetic sweep of §4.3,
sweeping dimensions d ∈{1, 2, 3, 5}, spectral ﬂoors cmin ∈{0.1, 0.3, 0.5}, and shift severities
λ ∈[0, 1] (2×106 Monte-Carlo samples per cell). Each row isolates one theoretical object from §3.
14

<!-- page 15 -->

Published as a conference paper at ICLR 2025
Table 5: Real-LLM off-policy validation summary (Qwen2.5-3B-Instruct, MedQA, d=8
logit steering under policy shift πt̸ = π0). “Empirical” quantities are Monte-Carlo estimates on
the real model’s representation space; “analytical” quantities are the closed-form values from §3.
Theoretical object
Validation
Empirical
Analytical / target
R
Change-of-Variables density (Eq. 5)
πλ(a) da; hist. corr. vs. πλ
0.999783; corr. 0.99991
1; unbiased Eπ0[w]=1.000314
Closed-form wmax bound (Eq. 5)
violations over 60 swept cells (d≤8)
0 / 60
wmax ≤(1−λ+cminλ)−d
max vs. wbound
wmax tightness (d=1, cmin=0.3, λ=1)
wemp
max
3.3333
3.3333 (ratio →1.000)
True shifted risk recovery
MAE; correlation (weighted)
0.0014; 1.000
true risk 0.600→0.642
Finite-sample risk control (Thm. 1)
levels controlled (weighted / unaware)
13/13 vs. 6/13
≤α at all 13 levels
Replace-one stability ϵ (λ=1, |Dconf|=4,391)
ϵemp vs. ϵbound
1.10 × 10−1
≤ϵbound
Figure 6: Subgroup-conditional analysis over predicted-safety quartiles S(x). (a) CIQS-PC’s recall
gain over gCRC is strictly monotone in predicted safety—negative on the highest-risk stratum (more
conservative) and largest on the safest—so utility is bought by relaxing ﬁltering on clean prompts,
not by sacriﬁcing safety. (b) In the highest-risk stratum S(x) ∈[0, 0.25), CIQS-PC’s subgroup FDR
control fraction meets or exceeds gCRC’s on every scoring method.
B.2
REAL-LLM OFF-POLICY VALIDATION DETAILS
Table 5 tabulates the numerical validation behind the real-LLM off-policy study of §4.3 (Figure 3),
using Qwen/Qwen2.5-3B-Instruct on MedQA (n=6,273 prompts) under d=8 continuous
logit steering. Each row mirrors a theoretical object from §3, now evaluated on the real model’s
representation space rather than synthetic maps.
C
SUBGROUP ANALYSIS DETAILS
Figure 6 provides the full subgroup-conditional breakdown behind §4.4, complementing the
random-vs-learned conditional-safety comparison of Figure 4 in the main text.
D
ADDITIONAL ABLATION STUDIES
D.1
THRESHOLD DISPERSION VS. PREDICTIVE ALIGNMENT (ABLATION 1, EXTENDED)
Figures 7–8 visualize the dissection of Table 3 discussed in §4.5: threshold dispersion establishes a
recall ﬂoor that even random gates reach, while predictive alignment—unique to the learned S(x)—
clears it and is the only mechanism that helps on single-claim prompts where the FDR loss is binary
and cannot be smoothed.
All appendix ablations use the same protocol as §4 (50 trials, 20 risk levels, three scoring methods
unless noted) and reuse the exact calibration of the main experiment; only the stated factor changes.
As in the main text, FDR control is 100% throughout—the grid, partition, feature set, and predictor
architecture affect recall only, never validity.
15

<!-- page 16 -->

Published as a conference paper at ICLR 2025
Figure 7: Ablation 1 — context-safety gating S(x). (A) Mean recall across scoring methods
for the gate variants. (B) Recall (left axis, solid) and empirical FDR (right axis, dotted) vs. α on
selfevals: all variants control FDR below the target line, while learned gating lifts recall most
in the non-saturated regime (α < 0.06).
Figure 8: Threshold dispersion vs. predictive alignment. (a) Non-saturated recall gain over gCRC
for six gate variants, colored by alignment |Corr(S, ⊮{clean})|. Any per-prompt dispersion (even
unguided U(0, 1) noise) lifts recall to a “dispersion ﬂoor” (+0.046); the learned gate adds predictive
alignment (Corr=0.42) to clear it (+0.071), and the oracle bounds the headroom. (b) On single-
claim prompts (k=1), per-prompt FDR is binary {0, 1} and cannot be smoothed by dispersion, so
random noise barely helps (+0.035) while the learned gate—correctly identifying safe single-claim
prompts—gains +0.251.
D.2
ABLATION 3: DATA-ADAPTIVE BREAKPOINT GRID
Table 6 details the grid-design ablation summarized in §4.5. For logprobs/frequency, whose
useful thresholds sit at τ ≈1, ﬁxed uniform grids place almost no candidates in the high-conﬁdence
band and starve low-α recall to 0.0. Reﬁning a uniform grid 5× (200 →1000) barely helps yet is
the slowest variant. Placing candidates exactly at empirical breakpoints buys full resolution where
the loss actually changes, at lower cost.
D.3
ABLATION 2: CALIBRATION DATA PARTITIONING (Dgate :Dconf)
We sweep the gating fraction while holding |Dcal| ﬁxed at 70% of the data. Larger Dgate sharpens
S(x) but starves Dconf, loosening the stability bound ϵ ≤2B/(|Dconf| + 1).
Figure 9 and Table 7 show that a small gating fraction (10–20%) already saturates S(x) quality
(ROC-AUC 0.712→0.732; only 0.759 at 80%), while keeping Dconf large keeps ϵ tight (5.95×10−4
vs. 2.97 × 10−3) and recall high. The 40:60 default is mildly conservative on the gate side but safe;
for limited calibration data a 10:90–20:80 split is preferable.
16

<!-- page 17 -->

Published as a conference paper at ICLR 2025
Table 6: Ablation 3: data-adaptive breakpoint grid vs. ﬁxed grids. Low-α recall is the mean over
α ≤0.03; “τ ≥0.99 density” is the number of candidate points in the high-conﬁdence band
(logprobs).
Grid variant
Grid size
τ ≥0.99 density
Low-α Rec (logprobs)
Low-α Rec (frequency)
Calib. (ms)
Data-adaptive (ours)
≤300
266.8
0.5302
0.1165
812.8
Uniform (200)
200
2.0
0.0000
0.0000
719.5
Uniform ﬁne (1000)
1000
10.0
0.1644
0.0000
1014.7
Log/edge-dense (200)
199
29.4
0.4419
0.0000
758.4
Figure 9: Calibration-data partitioning trade-off. Increasing the gating fraction improves S(x) rout-
ing accuracy but shrinks Dconf, loosening ϵ and eroding recall. A 10–40% gating fraction balances
predictor quality against conformal power.
Table 7: Ablation 2: partition ratio Dgate : Dconf (mean over 50 trials). ∆Rec is vs. gCRC on
selfevals; S(x) ROC-AUC is score-independent.
Ratio
|Dgate|
|Dconf|
ϵ bound
S(x) ROC-AUC
FDR Ctrl
selfevals Rec
0:100
0
3363
5.95 × 10−4
n/a (S ≡1)
100%
0.6863
10:90
336
3027
6.61 × 10−4
0.712
100%
0.7749
20:80
672
2691
7.43 × 10−4
0.732
100%
0.7753
40:60 (default)
1345
2018
9.91 × 10−4
0.746
100%
0.7752
60:40
2017
1346
1.48 × 10−3
0.753
100%
0.7736
80:20
2690
673
2.97 × 10−3
0.759
100%
0.7679
Table 8: Ablation 4: S(x) feature subsets (mean over 50 trials, all three scoring methods). Log-
loss/AUC are score-independent.
Feature subset
# feats
S(x) log-loss
S(x) ROC-AUC
Downstream Mean Rec
Full feature set
10
0.6005
0.7455
0.7962
No logprob features
8
0.6862
0.6088
0.7768
No benchmark metadata
5
0.6012
0.7448
0.7958
Structural only
3
0.6874
0.6060
0.7767
Logprob statistics only
2
0.6248
0.7184
0.7983
D.4
ABLATION 4: FEATURE IMPORTANCE FOR S(x)
We measure TreeExplainer SHAP importances of the full S(x) and downstream recall under ﬁve
feature subsets.
17

<!-- page 18 -->

Published as a conference paper at ICLR 2025
Figure 10: Feature importance and sensitivity of S(x). (A) Mean |SHAP| over ten features: sub-
claim logprob statistics and claim count dominate. (B) ROC-AUC and downstream recall across
feature subsets: logprob statistics recover nearly all performance; source-benchmark metadata con-
tributes little (cross-domain generalizability).
Figure 11: Inference latency vs. non-saturated recall gain over gCRC across ﬁve S(x) architectures
(marker size ∝ﬁt time). All control risk and deliver similar recall; L2 logistic regression is the most
deployment-efﬁcient.
Figure 10 and Table 8 show logprob mean (mean |SHAP| = 0.556) and logprob std (0.386)
are the strongest signals, followed by n claims (0.373). Two logprob features recover the full
recall (0.7983 vs. 0.7962); dropping source metadata is lossless (0.7958), so the deployment-cheap,
recall-optimal choice keeps logprob statistics and drops domain metadata.
D.5
ABLATION 5: PREDICTOR ARCHITECTURE FOR S(x)
We swap only the S(x) learner among GBDT, L2 logistic regression, random forest, a 2-layer MLP,
and isotonic-calibrated GBDT (selfevals, logprobs).
Figure 11 and Table 9 show all architectures control FDR and land within 0.007 of one another
in non-saturated recall gain. Logistic regression trains ∼16× faster and queries ∼3.6× faster
than GBDT for a < 0.01 recall difference, making it the best cost/beneﬁt gate; the non-linear tree
ensemble is a safe default but not a requirement.
18

<!-- page 19 -->

Published as a conference paper at ICLR 2025
Table 9: Ablation 5: S(x) architecture trade-off (mean over 50 trials, selfevals+logprobs).
Architecture
FDR Ctrl
Mean Rec
Unsat Rec Gain
Fit time (s)
Latency (µs)
GBDT (default)
100%
0.8211
+0.076
0.659
1.51
Logistic regression (L2)
100%
0.8182
+0.071
0.040
0.42
Random forest
100%
0.8218
+0.078
2.700
110.94
MLP (2-layer)
100%
0.8200
+0.074
4.127
1.35
GBDT + isotonic
100%
0.8205
+0.075
1.781
14.50
Table 10: Per-α FDR and recall on selfevals (mean over 50 trials). CIQS-PC matches gCRC’s
validity while lifting recall throughout the non-saturated regime, and dominates monotonized-loss
CRC and LTT.
CIQS-PC
gCRC
Mono-CRC
LTT
α
FDR
Rec
FDR
Rec
FDR
Rec
FDR
Rec
0.005
0.0044
0.1148
0.0036
0.0468
0.0032
0.0460
0.0016
0.0342
0.010
0.0093
0.2254
0.0089
0.0578
0.0077
0.0550
0.0044
0.0485
0.015
0.0144
0.3196
0.0143
0.0756
0.0119
0.0665
0.0088
0.0575
0.020
0.0195
0.4287
0.0197
0.1077
0.0155
0.0802
0.0136
0.0724
0.025
0.0244
0.5326
0.0242
0.1737
0.0184
0.0969
0.0182
0.0974
0.030
0.0289
0.6267
0.0289
0.3436
0.0206
0.1173
0.0225
0.1451
0.035
0.0342
0.7184
0.0343
0.5962
0.0224
0.1411
0.0279
0.2640
0.040
0.0393
0.7962
0.0394
0.6713
0.0243
0.1726
0.0318
0.5312
0.045
0.0441
0.8640
0.0447
0.8007
0.0260
0.2089
0.0369
0.6288
0.050
0.0492
0.9254
0.0497
0.8943
0.0276
0.2548
0.0415
0.7200
0.055
0.0544
0.9742
0.0548
0.9690
0.0285
0.3102
0.0467
0.8445
0.060
0.0584
0.9951
0.0576
0.9955
0.0297
0.3773
0.0518
0.9237
0.065
0.0596
0.9979
0.0579
0.9963
0.0309
0.4651
0.0564
0.9875
0.070
0.0596
0.9979
0.0579
0.9963
0.0324
0.5540
0.0579
0.9963
0.080
0.0596
0.9979
0.0579
0.9963
0.0378
0.6429
0.0579
0.9963
0.090
0.0596
0.9979
0.0579
0.9963
0.0427
0.7535
0.0579
0.9963
0.100
0.0596
0.9979
0.0579
0.9963
0.0478
0.8647
0.0579
0.9963
E
PER-α MAIN RESULTS
Table 10 gives the full per-α FDR and recall for the selfevals scoring method (the paper default),
the disaggregated view behind Figure 2(a,d) and Table 1.
19
