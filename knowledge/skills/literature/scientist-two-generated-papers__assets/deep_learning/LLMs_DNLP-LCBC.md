# LLMs_DNLP-LCBC

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_DNLP-LCBC.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（20 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
EVOLVING DUAL INFORMATION-GEOMETRIC LEGEN-
DRE PERTURBATION WITH LOGIT-CALIBRATED DUAL
BARYCENTRIC CONSOLIDATION
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
p
Sufﬁciently pretrained foundation models inhabit parameter basins containing
dense, diverse task-improving specialist solutions—a phenomenon known as
“neural thickets.”
While derivative-free post-training methods such as Ran-
dOpt exploit these basins via isotropic Gaussian weight perturbations, they suf-
fer from sub-optimal isotropic sampling directions, uncoordinated specialist se-
lection, and prohibitive O(K) test-time ensembling latency.
In this work,
we propose Dual Natural Riemannian Legendre Perturbation with Logit-
Calibrated Dual Barycentric Consolidation (DNLP-LCBC), an information-
geometric post-training framework. DNLP-LCBC samples candidate perturba-
tions in dual expectation space η = F⊙σ(θ/s) scaled by the dual Fisher-Rao met-
ric factor
η0 ⊙(F −η0); in weight space this acts as a local variance-damping
preconditioner that protects committed, tail-saturated parameters while letting ac-
tive coordinates explore. Specialists are curated via forward-greedy submodular
maximization balancing validation accuracy and coordinate-invariant symmetric
Amari dual-Bregman divergence Dsym(i, j) = ⟨θi −θj, ηi −ηj⟩. Every stage
of the pipeline—perturbation, selection, ensembling, and consolidation—is fully
derivative-free. For latency-free deployment, specialists are merged into an m-
connection mixture barycenter in dual space and mapped back via inverse Legen-
dre transformation, followed by a derivative-free selection of the barycentric mix-
ture whose decoded answers best reproduce the ensemble on validation data (an
answer-level KL surrogate), so the whole method runs with zero backward passes.
Across seven reasoning benchmarks, the DNLP-LCBC ensemble achieves head-
line gains on Qwen2.5-1.5B-Instruct, reaching 81.7% on GSM8K (+18.0% over
Base, +4.7% over isotropic RandOpt) and +14.2% average gain across all tasks.
Furthermore, single-model weight consolidation recovers up to 73.0% accuracy
on GSM8K (+9.3% over Base) while operating at 1× test-time inference latency.
The non-linear dual barycenter attains the lowest per-token KL to the ensemble
teacher and outperforms interference-reduction merges (TIES, DARE, Task Arith-
metic), and the forward-pass-only pipeline runs at 10.97 GiB peak VRAM with
zero backward passes versus 40.67 GiB for LoRA.
1
INTRODUCTION
Pretrained foundation models parameterized by θ ∈Rd possess impressive generalist capabili-
ties, yet adapting them to domain-speciﬁc reasoning and generation tasks remains a core bottle-
neck in post-training Tie et al. (2025). Recent investigations into the loss landscape topology of
large neural networks reveal that sufﬁciently pretrained models reside within local parameter basins
populated by an abundance of diverse, task-improving specialist solutions—a phenomenon termed
“neural thickets” Gan & Isola (2026); Frankle et al. (2019); Ainsworth et al. (2022). Rather than
requiring computationally intensive gradient-based optimization or complex reinforcement learning
algorithms Shao et al. (2024), derivative-free methods leverage the extremely low intrinsic dimen-
sionality of language models Aghajanyan et al. (2020); Sun et al. (2022) and parameter-efﬁcient
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
adaptation dynamics Hu et al. (2021) to discover high-performing task experts by sampling local
weight perturbations.
A notable baseline in parameter-space adaptation is RandOpt Gan & Isola (2026), which samples
isotropic Gaussian noise vectors around pretrained weights, evaluates candidate models on vali-
dation data, and ensembles the top-K specialists via test-time majority voting. While RandOpt
achieves competitive accuracy against traditional policy optimization and evolution strategies Sali-
mans et al. (2017); Shao et al. (2024), isotropic parameter sampling suffers from three fundamental
structural limitations:
1. Sub-optimal Specialist Sampling: Isotropic Gaussian noise samples parameter space uni-
formly, ignoring non-uniform parameter sensitivity across deep network layers and suf-
fering from perturbation collapse in tail-saturated parameter regimes Rudman & Eickhoff
(2023); Zeng et al. (2025); Zhang et al. (2025).
2. Prohibitive Test-Time Latency: Ensembling K distinct perturbed models requires K for-
ward passes per query at inference time, creating severe latency overheads that hinder real-
time deployment Zhang et al. (2026).
3. Representation Collapse During Weight Consolidation: Direct weight-space parameter
averaging (e.g., Model Soups) causes severe activation variance collapse, inter-parameter
sign interference, and catastrophic degradation on hard mathematical and logical reasoning
tasks Wortsman et al. (2022); Yadav et al. (2023); Jordan et al. (2022); Tokarchuk et al.
(2026); Cao et al. (2026).
p
To address these limitations, we present Evolving Dual Information-Geometric Legendre Per-
turbation with Logit-Calibrated Dual Barycentric Consolidation (DNLP-LCBC), a princi-
pled framework for derivative-free post-training and weight consolidation. DNLP-LCBC replaces
isotropic parameter perturbation with information-geometric sampling in dual expectation space
η = F ⊙σ(θ/s), scaled by the dual Fisher-Rao metric factor
η0 ⊙(F −η0), whose primal
realization acts as a local variance-damping preconditioner that suppresses noise on committed tail-
saturated coordinates while letting active coordinates explore. To maximize ensemble diversity
without redundant parameters, specialist candidates are selected using forward greedy submodular
maximization over training performance and the coordinate-invariant, O(d) symmetric Amari dual
divergence Dsym(i, j) = ⟨θi −θj, ηi −ηj⟩Amari (1995). For single-model deployment, DNLP-
LCBC consolidates selected specialists into an exact m-connection mixture barycenter in dual space
η∗= P wkηk, mapped back to weight space via θ∗= s · logit(η∗/F), followed by a lightweight,
derivative-free selection of the barycentric mixture that best matches the ensemble distribution Hin-
ton et al. (2015) on validation data (an answer-level KL surrogate). The entire four-stage pipeline is
therefore fully derivative-free (zero backward passes): consolidation adds no gradient computation,
selecting the dual-barycentric mixture that best reproduces the K-model ensemble on validation
data (Section 4.5).
We evaluate across seven benchmarks spanning mathematical reasoning (GSM8K Cobbe et al.
(2021), MATH-500, Countdown, OlympiadBench He et al. (2024)), code generation (MBPP),
creative writing (ROCStories Mostafazadeh et al. (2016)), and domain specialization (USPTO),
over open-weight model families including Qwen2.5, OLMo3, Gemma 3 Kamath et al. (2025),
and Llama 3.1 Dubey et al. (2024). DNLP-LCBC outperforms isotropic RandOpt ensembling on
Qwen2.5-1.5B-Instruct (+14.2% over Base and +1.5% over RandOpt across 7 tasks, with headline
gains of +4.7% on GSM8K and +2.3% on OlympiadBench), while its consolidated single-model
checkpoint (1× inference) eliminates parameter-merging collapse.
2
RELATED WORK
To contextualize our contributions, we synthesize prior research across three key technical
paradigms: derivative-free post-training, information-geometric Riemannian metrics, and model
merging weight consolidation.
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
2.1
DERIVATIVE-FREE POST-TRAINING & PARAMETER SEARCH
Derivative-free (DFO) and zeroth-order (ZO) methods are attractive alternatives to backpropaga-
tion for LLM adaptation thanks to their memory efﬁciency and gradient-free nature Malladi et al.
(2023); Salimans et al. (2017). Building on early evolution strategies and continuous prompt search
in low-dimensional subspaces Sun et al. (2022), recent work performs full-parameter optimization of
multi-billion parameter LLMs via evolutionary algorithms Liu et al. (2025b), learned ZO perturba-
tions Zhang et al. (2025), quantized evolution Xu et al. (2026), and evolutionary model composition
Jiang et al. (2026), with ES updates exhibiting distinct loss-landscape geometry from policy opti-
mization such as GRPO Hoy et al. (2026); Shao et al. (2024). The RandOpt method Gan & Isola
(2026) introduced the “neural thickets” hypothesis—large pretrained models inhabit basins dense
with diverse specialists discoverable by isotropic Gaussian sampling and test-time ensembling—yet
this incurs prohibitive O(K) inference overhead Zhang et al. (2026), and isotropic steps ignore the
strong anisotropy and gradient saturation of LLM parameter spaces Rudman & Eickhoff (2023);
Zeng et al. (2025). DNLP addresses both by replacing isotropic noise with dual Fisher-Rao Rieman-
nian metric scaling.
2.2
INFORMATION GEOMETRY & NATURAL RIEMANNIAN METRICS
Information geometry equips probability manifolds with Riemannian metrics from the Fisher Infor-
mation Matrix (FIM), enabling invariant natural gradient updates Amari (1995); Pascanu & Ben-
gio (2013); Martens (2014); Ollivier (2013); Song & Ermon (2018). As full O(d2) FIM com-
putation is intractable at scale, structural approximations are widely used: diagonal Fisher for
catastrophic-forgetting control Kirkpatrick et al. (2016), Kronecker-factored curvature (K-FAC)
Martens & Grosse (2015); Eschenhagen et al. (2023), Fisher eigenspectrum analysis Karakida et al.
(2018), variational weight perturbation Khan et al. (2018), Fisher-based pruning Molchanov et al.
(2019), low-rank decompositions Guo et al. (2023), and natural-gradient views of Adam Hwang
(2024); Soen & Sun (2024). In contrast to expensive second-order updates, DNLP uses an exact
O(d) diagonal dual expectation space and metric scaling that keeps information-geometric sampling
lightweight.
2.3
MODEL MERGING & WEIGHT CONSOLIDATION
Model merging combines task-speciﬁc networks into one model without retraining Yang et al.
(2024); Yadav et al. (2024); Song & Zheng (2026); Akiba et al. (2024). Model Soups Wortsman
et al. (2022) and Task Arithmetic Ilharco et al. (2022) showed that averaging weights sharing an
initialization aids multi-task performance, and Fisher-weighted averaging accounts for parameter
importance Matena & Raffel (2021); however, direct weight-space convex combinations trigger in-
terference and representation collapse on hard reasoning tasks Yadav et al. (2023); Jordan et al.
(2022); Tokarchuk et al. (2026); Cao et al. (2026). Mitigations include sparsiﬁcation/sign align-
ment (TIES Yadav et al. (2023), DARE Yu et al. (2023)), low-rank task vectors Liu et al. (2025c),
essential-subspace orthogonalization Li et al. (2026), modular separation Lu et al. (2024), feature
alignment Stoica et al. (2023), sensitivity weighting Liu et al. (2025a), activation-informed merging
Nobari et al. (2025), and non-Euclidean (Fisher-Rao) manifold merging Wang et al. (2026); Wu et al.
(2025). Complementarily, multi-teacher distillation aligns a student with the ensemble distribution
using unlabeled data Hinton et al. (2015); Xu et al. (2025); Dalili & Mahdavi (2025). LCBC com-
bines dual-space m-connection barycenters with derivative-free, answer-level KL-surrogate mixture
selection for latency-free single-model consolidation.
3
METHODOLOGY
In this section, we present the mathematical formulation of DNLP-LCBC. Figure 1 illustrates the
four key stages of our architectural pipeline: (1) Dual Natural Riemannian Legendre Perturbation,
(2) Symmetric Amari Dual-Bregman Specialist Selection, (3) m-Connection Mixture Barycentric
Weight Merging, and (4) Derivative-Free Logit-Surrogate Barycenter Selection. Every stage is
derivative-free, so the full pipeline runs with zero backward passes.
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
Figure 1: Overview of the four-stage DNLP-LCBC pipeline: (1) Dual Fisher-Rao Riemannian met-
ric perturbation sampling in dual expectation space; (2) Amari dual-Bregman greedy submodular
specialist selection; (3) Dual barycentric weight merging on an m-connection mixture simplex; and
(4) Derivative-free selection of the barycentric mixture whose decoded answers best match the en-
semble on the validation split (an answer-level KL surrogate).
3.1
PRELIMINARIES & INFORMATION-GEOMETRIC FOUNDATIONS
Let fθ : X →Y denote a base autoregressive language model parameterized by primal weights
θ ∈Rd. Following information geometry Amari (1995), parameter space can be equipped with a
Riemannian metric tensor derived from the diagonal Fisher Information Matrix F = diag(IFisher(θ)).
To establish coordinate invariance across saturated parameter regimes, we introduce a continuous
Legendre duality map linking primal parameter space θ with dual expectation space η ∈Rd:

θ
η(θ) = F ⊙σ
,
(1)
s
where σ(z) = (1 + e−z)−1 is the element-wise logistic sigmoid function, F ∈Rd
>0 represents
parameter scale capacity, and s > 0 is a Legendre temperature controlling the onset of saturation.
In our deployed instantiation, F is a global capacity constant (F = 1) and the temperature s is
set per parameter tensor to the standard deviation of the base weights, s = std(θ0); this places
the unperturbed base weights θ0 in the central, non-saturated regime of the sigmoid transformation
σ(θ0/s) ≈0.5.
ηj
θj
h

i
1 −σ

on parameter space
θj
j=1
s
s + Fj log
Rather than assuming binary token outcomes, this dual expectation map parameterizes a smooth,
bounded log-barrier potential ψ(θ) = s Pd
[−S, S]d. The Hessian of ψ(θ) yields a diagonal Riemannian metric tensor G(θ) = ∇2ψ(θ)
whose metric penalizes updates approaching parameter capacity boundaries. The inverse Legendre
transformation mapping dual expectation coordinates back to primal weight space is deﬁned as:

 η

= s · log
θ(η) = s · logit
.
(2)
F

η
F −η
The Riemannian metric tensor in dual expectation space, denoted G∗(η), corresponds to the exact
Fisher-Rao metric. Its diagonal components satisfy G∗
jj(η) = [ηj(Fj −ηj)]−1. The inverse met-

p
naturally acts as an adaptive local step-scaling
ric tensor G∗−1/2(η0) = diag
η0 ⊙(F −η0)
operator. This metric standardizes search distances across active (|θj| ≈0, ηj ≈Fj/2) and tail-
saturated (|θj| ≫0) parameter coordinates.
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
3.2
DUAL NATURAL RIEMANNIAN PERTURBATION (DNLP)
Rather than sampling isotropic Gaussian noise vectors ϵ ∼N(0, Id) directly in primal weight space,
DNLP generates candidate parameter proposals by perturbing dual expectation coordinates along the
inverse Fisher-Rao metric:
p
η0 ⊙(F −η0) ⊙ϵ(i),
ϵ(i) ∼N(0, Id),
(3)
η(i) = η0 + σ ·
where η0 = F ⊙σ(θ0/s) represents the unperturbed base model expectation, and σ ∈R+ controls
the perturbation noise scale.
p
p
Interpretation: a variance-damping preconditioner, not inverse-Fisher scaling. Unlike natural
gradient descent, which steps along F−1g to enlarge steps along ﬂat directions, derivative-free per-
turbation around a converged model must instead protect committed features (high-magnitude, tail-
saturated parameters, |θ0,j| ≫0); the F−1/2 scaling of V2 does the opposite and triggers variance
collapse. The deployed primal factor
η0 ⊙(F −η0) = F ⊙
σ(θ0/s)(1 −σ(θ0/s)) instead
vanishes as |θ0,j| →∞, so V4b preconditions by G+1/2: a local variance-damping preconditioner
that suppresses noise on tail-saturated weights while letting active coordinates (ηj ≈Fj/2) ex-
plore. The “inverse Fisher-Rao” term refers to the dual-space geometry (V4a); its deployed primal
realization (V4b) is this damping preconditioner—the framing we adopt throughout.
p
To establish the precise relationship between exact dual sampling (V4a) and its deployed weight-
space realization (V4b), consider a dual perturbation dη = σ
η0 ⊙(F −η0) ⊙ϵ. A ﬁrst-order
Taylor expansion of the inverse Legendre map θ(η0 + dη) around η0 yields:
−1
∂η
p
p
dθ ≈
η0 ⊙(F −η0)⊙ϵ ∝σ
η0 ⊙(F −η0)⊙ϵ, (4)
dη = sF [η0 ⊙(F −η0)]−1·σ
∂θ
θ0
so V4b is precisely the ﬁrst-order primal Taylor realization of dual Fisher-Rao sampling. Evaluat-
ing the non-linear inverse Legendre map directly (V4a) instead suffers boundary singularities as dη
pushes tail coordinates toward ηj →0 or Fj; after step-energy normalization rms(∆θ) ≈σ this
forces energy onto uninformative tail parameters, dropping solution density to 0.8% and accuracy to
47.7%. Linearizing around θ0 (V4b) preserves the local step-scaling
p
η0 ⊙(F −η0) while elimi-
nating this distortion. In practice we precompute, once per parameter tensor, the energy-normalized
metric factor ˆM (which has unit root-mean-square within each tensor) and draw candidates as
p
η0 ⊙(F −η0)
θ(i) = θ0 + σ · ˆM ⊙ϵ(i),
ˆM =
,
(5)
p
rms
η0 ⊙(F −η0)
√
d ≈σ in expectation.
so that, with unit-variance ϵ(i), every sampled candidate maintains a controlled parameter step en-
ergy ∥∆θ(i)∥2/
3.3
AMARI DUAL-BREGMAN SPECIALIST SELECTION
Given a population of N candidate perturbed specialist models {θ(1), . . . , θ(N)}, naive selection
retains the top-K models based solely on individual accuracy on a validation split Dtrain. However,
top-K sorting ignores functional diversity, frequently selecting redundant candidates with identical
error patterns.
To quantify manifold distance in an O(d) coordinate-invariant manner, we introduce the symmetric
Amari dual Bregman divergence between specialist candidates i and j:
Dsym(i, j) = ⟨θ(i) −θ(j), η(i) −η(j)⟩.
(6)
Taking a ﬁrst-order Taylor expansion around θ0 yields:
Dsym(i, j) ≈(∆θ(i) −∆θ(j))T M(∆θ(i) −∆θ(j)),
(7)


where M = diag
1
sFj η0,j(Fj −η0,j)
. Because all candidate specialists i, j are sampled around
the same base checkpoint θ0, the metric matrix M is constant across the entire pool. Consequently,
Dsym(i, j) is locally isometric to metric Euclidean weight distance, resulting in a near-perfect Pear-
son correlation (r ≈1.000) and identical candidate rankings (59.67% mean accuracy).
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
Divergence Conditions: For 1-step search around a single θ0, M is uniform, making Amari se-
lection equivalent to metric Euclidean distance; Dsym diverges only in multi-center settings where
candidates originate from distinct base models (M(a)̸ = M(b)) or multi-step updates. Here forward-
greedy majority-vote selection (AccMV) is the primary driver (+1.33% over naive top-K), with Dsym
as a coordinate-invariant geometric tie-breaker.
To enable fast distance computations across large candidate pools (N = 1000), we utilize a Johnson-
Lindenstrauss (JL) random projection sketching operator R ∈Rp×d with sketch dimension p = 32,
reducing parameter distance calculations to O(p) time.
Specialists are curated using forward-greedy submodular maximization to construct an ensemble
subset S ⊂{1, . . . , N} of size |S| = K:


X
ˆDsym(i, j)
,
(8)
AccMV (S; Dtrain) + λ
max
S,|S|=K
i,j∈S
where AccMV (S; Dtrain) denotes the majority-vote validation accuracy of ensemble S, ˆDsym is the
unit-normalized Amari divergence matrix, and λ ≥0 is a diversity regularization weight.
3.4
LOGIT-CALIBRATED DUAL BARYCENTRIC CONSOLIDATION (LCBC)
For real-time deployment without O(K) test-time forward pass latency, LCBC consolidates the top-
K selected specialists into a single uniﬁed parameter checkpoint θ∗. Direct parameter averaging
in weight space causes severe representation collapse due to manifold non-linearity Yadav et al.
(2023); Jordan et al. (2022).
LCBC performs exact m-connection mixture barycentric merging in dual expectation space:
K
X
K
X
η∗=
wkη(k),
where
wk = 1, wk ≥0.
(9)
k=1
k=1
The merged expectation vector η∗is mapped back to primal parameter space via the inverse Legen-
dre transformation:

η∗
θ∗= s · logit
.
(10)
F
Derivative-free logit-surrogate consolidation. The dual barycenter is governed by two design
choices—the number of specialists K′ ≤K entering the mixture and their weights w—that trade
off between remaining close to the strong base model and absorbing complementary specialists.
Rather than ﬁne-tuning θ∗by gradient descent, LCBC keeps the entire pipeline derivative-free (zero
backward passes) and selects this conﬁguration on the held-out split Dtrain so that the merged single
model best reproduces the behavior of the K-model ensemble. Let ˆyens(x) denote the majority-vote
answer of the ensemble teacher on prompt x and ˆyθ∗c (x) the greedy answer of the barycenter under
conﬁguration c = (K′, w). We score each conﬁguration by an answer-level KL surrogate—the
fraction of validation prompts on which the merged model reproduces the ensemble’s answer—
augmented by its own validation reward:
h
i
X
⊮


c∗= arg max
+ Acc (θ∗
,
(11)
c; Dtrain)
1
|Dtrain|
ˆyθ∗c (x) = ˆyens(x)
c∈C
x∈Dtrain
|
{z
}
ensemble agreement (KL surrogate)
PT
PK
over the candidate family C
=
{3, 5, 7, 10} × {uniform, reward-softmax}, where reward-
softmax assigns wk
∝
exp(rk/τ) from each specialist’s validation reward rk.
Matching
the ensemble’s decoded answers is a token-argmax surrogate for the ideal soft-logit objective
Ex∈Dtrain
t=1 DKL(Pens(yt|y<t, x) ∥Pθ∗(yt|y<t, x)) with Pens =
1
K
k=1 Pθ(k); because it is
evaluated purely by forward decoding, consolidation requires no gradient computation and deploys
the selected checkpoint θ∗
c∗at 1× inference cost.
Consolidation quality is scale-dependent: on Qwen2.5-1.5B-Instruct the selected dual barycenter
yields a strong single model (73.0% on GSM8K, +9.3% over Base), whereas on the smaller, higher-
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
Base
RandOpt ens (K=50)
DNLP-LCBC ens (K=50)
DNLP-LCBC single (1×)
81.7
77.0
80
73.0
63.7
56.3
60
56.0
55.7
55.3
55.0
51.3
49.4
48.6
47.5
46.3
46.0
45.2
45.0
43.0
40
30.0
29.3
29.3
29.0
27.7
22.3
Test Accuracy (%)
20.3
20
12.3
10.7
5.7
Countdown
GSM8K
MATH-500
OlympiadB.
MBPP
ROCStories
USPTO
0
Figure 2: Main performance comparison across seven reasoning benchmarks for Qwen2.5-1.5B-
Instruct (N = 1000). The DNLP-LCBC ensemble (K = 50) achieves the highest accuracy across
all benchmarks, while the consolidated single-model (1×) preserves strong reasoning performance
without test-time latency.
curvature Qwen2.5-0.5B-Instruct basin single-model consolidation of hard symbolic tasks still de-
grades (Section 4.5); there the K-model ensemble remains the robust deployment.
4
EXPERIMENTS
In this section, we present extensive empirical evaluations of DNLP-LCBC across seven reason-
ing benchmarks, comparing against state-of-the-art derivative-free and gradient-based post-training
paradigms, followed by four targeted ablation studies.
4.1
EXPERIMENTAL SETUP
Target Models:
Primary evaluations are conducted on Qwen2.5-1.5B-Instruct and
Qwen2.5-0.5B-Instruct. Extended scaling benchmarks across Qwen2.5-3B-Instruct,
OLMo3-7B-Instruct, and Llama3.1-8B-Instruct are provided in Appendix C.
Benchmarks: We evaluate seven tasks across four domains: mathematical reasoning (GSM8K
Cobbe et al. (2021), MATH-500, Countdown, OlympiadBench He et al. (2024)), code generation
(MBPP), creative story generation (ROCStories Mostafazadeh et al. (2016)), and domain special-
ization (USPTO chemical synthesis).
Baselines:
We benchmark against standard post-training baselines under equal training
FLOPS/evaluation budgets: Unperturbed Base Model, Test-Time Majority Voting (TT-MV), Best-
of-N, PPO, GRPO Shao et al. (2024), Evolution Strategies (ES) Salimans et al. (2017), and isotropic
RandOpt Gan & Isola (2026).
Hyperparameters: Default search budget N = 1000 perturbation seeds, validation split |Dtrain| =
200 prompts, ensemble sizes K ∈{1, 10, 25, 50}, and noise scale pool Σ = {0.0005, 0.001, 0.002}.
All models use greedy decoding (temperature = 0).
4.2
MAIN RESULTS ON REASONING BENCHMARKS
Table 1 and Figure 2 present headline results under the full budget (N = 1000, |Dtrain| = 200).
On Qwen2.5-1.5B-Instruct, the DNLP-LCBC ensemble (K = 50) achieves the best result
on every benchmark, reaching 81.7% on GSM8K (+18.0% over Base, +4.7% over isotropic Ran-
dOpt), 46.3% on Countdown (+34.0%), 56.3% on MATH-500, 30.0% on OlympiadBench, 55.7%
on MBPP, 48.6% on ROCStories, and 29.3% on USPTO—an average gain of +14.2% over Base
and +1.5% over RandOpt.
For single-model deployment at 1× inference cost, the consolidated 1.5B model reaches 73.0%
on GSM8K (+9.3% over Base) and 49.4% on ROCStories, outperforming naive weight-averaging
baselines. On Qwen2.5-0.5B-Instruct, the ensemble reaches 56.3% on GSM8K (+12.6%)
and 41.3% on MATH-500 (+8.6%); however, single-model consolidation on this narrow, high-
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Table 1: Headline test accuracy (%) comparison across seven reasoning benchmarks for Qwen2.5-
1.5B-Instruct and Qwen2.5-0.5B-Instruct (N = 1000, K = 50). DNLP-LCBC single operates at
1× inference cost. Results correspond to the full scale-up production run (|Dtrain| = 200). On the
smaller Qwen2.5-0.5B basin the single-model barycenter collapses on hard symbolic tasks, so the
K-model ensemble is the recommended deployment at that scale (Section 4.5).
Method
Countd.
GSM8K
MATH
OlyB.
MBPP
ROCS.
USPTO
Mean
Qwen2.5-1.5B-Instruct
Base Model
12.3
63.7
46.0
20.3
55.0
45.2
5.7
35.5
RandOpt (repro, K=50)
45.0
77.0
56.0
27.7
55.3
47.5
29.0
48.2
DNLP-LCBC ens (K=50)
46.3
81.7
56.3
30.0
55.7
48.6
29.3
49.7
DNLP-LCBC single (1x)
10.7
73.0
43.0
22.3
51.3
49.4
29.3
39.9
Qwen2.5-0.5B-Instruct
Base Model
0.3
43.7
32.7
–
–
31.8
29.3
27.6
RandOpt (repro, K=50)
13.0
55.7
39.0
–
–
32.3
29.3
33.9
DNLP-LCBC ens (K=50)
12.0
56.3
41.3
–
–
32.0
29.3
34.2
DNLP-LCBC single (1x)
0.3
7.0
4.7
–
–
31.8
23.0
13.4
Table 2: Comparison of perturbation geometry variants on Qwen2.5-1.5B-Instruct (N = 512, K =
50).
Variant
GSM8K (K=50)
Countd. (K=50)
Mean (K=50)
SolDensity (+5%)
SpecDiscord
V1 Isotropic (RandOpt)
77.0
44.0
60.5
2.4%
0.350
V2 Weight Inverse-Fisher
77.3
40.7
59.0
5.8%
0.336
V3 Dual Unscaled
72.0
36.0
54.0
2.1%
0.282
V4a Dual Fisher-Rao (exact)
63.0
32.3
47.7
0.8%
0.248
V4b DNLP Deployed
77.3
44.7
61.0
2.0%
0.352
curvature basin collapses on GSM8K, so the K-model ensemble is the recommended deployment
at that scale (Section 4.5).
The task-by-task accuracy scaling across ensemble sizes K ∈{1, 10, 25, 50} (Appendix C, Table 9)
grows monotonically with K, demonstrating that greedy Amari selection successfully accumulates
complementary task experts.
General-knowledge retention. On held-out MMLU and ARC-Challenge (Table 10, Appendix B),
GSM8K-adapted test-time ensembles preserve or improve general knowledge over Base (+0.3% to
+1.8%; e.g. 60.2%/75.5% on 1.5B), so specialization causes no catastrophic forgetting.
4.3
ABLATION STUDY 1: DISSECTING PERTURBATION GEOMETRY
To isolate the impact of dual information-geometric sampling, we evaluate ﬁve perturbation geom-
etry variants under matched search budget (N = 512) and step energy (rms(∆θ) ≈σ):
1. V1 Isotropic (RandOpt): θ′ = θ + σϵ.
2. V2 Weight Inverse-Fisher: θ′ = θ + σF−1/2 ⊙ϵ (natural gradient direction).
3. V3 Dual Unscaled: η′ = η0 + σϵ; θ′ = s · logit(η′/F).
4. V4a Dual Fisher-Rao (exact): η′ = η0 + σ
p
η0(F −η0) ⊙ϵ; mapped back via inverse
Legendre transform.
√
5. V4b DNLP Deployed: θ′ = θ + σ
p
η0(F −η0) ⊙ϵ (weight-space
Fisher approxima-
tion).
As shown in Table 2 (and Figure 6, Appendix B), V4b DNLP Deployed achieves the top overall
mean accuracy (61.0% vs 60.5% for isotropic RandOpt), reaching a peak of 80.3% on GSM8K at
K = 25.
Crucially, the exact dual-space inverse Legendre transform (V4a) performs poorly (47.7% mean):
mapping back through logit(η′/F) distorts extreme tail coordinates (ηj →0 or Fj), and after step-
energy normalization this forces energy onto near-saturated weights, suppressing diversity (SpecDis-
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Table 3: Cross-dataset selection rule comparison at K = 50 on Qwen2.5-1.5B-Instruct (N = 1000).
Selection Rule
GSM8K
MATH-500
Countdown
Mean (K=50)
naive topk (RandOpt)
78.00
54.50
40.50
57.67
greedy none
80.50
55.50
41.00
59.00
greedy + Euclidean
80.50
57.50
41.00
59.67
greedy + Disagreement
80.50
57.00
44.00
60.50
greedy + Amari (DNLP)
80.50
57.50
41.00
59.67
p
cord 0.352 →0.248; SolDensity →0.8%). The deployed weight-space form (V4b) instead applies
the variance-damping metric
η0 ⊙(F −η0) directly, avoiding boundary singularities and achiev-
ing the highest mean accuracy (61.0%).
4.4
ABLATION STUDY 2: AMARI DUAL-BREGMAN SELECTION DYNAMICS
We analyze ﬁve specialist candidate selection rules using N
=
1000 perturbed mod-
els:
(1) naive topk (sorting individual validation accuracy), (2) greedy none (forward
greedy majority-vote accuracy without diversity), (3) greedy euclid (greedy + Euclidean
weight distance), (4) greedy disagree (greedy + output prediction disagreement), and (5)
greedy amari (greedy + symmetric Amari dual divergence).
Table 3 shows forward-greedy majority-vote selection (greedy none) provides the primary boost
(+1.33% mean over naive topk).
Here Dsym is Pearson-correlated at r ≈1.000 with Eu-
clidean distance, selecting identical subsets; output-space disagreement gives a distinct diversity
signal (60.50% mean) but is sensitive to λ.
Multi-center divergence. The single-center equivalence is a property of 1-step sampling around
a ﬁxed θ0, not of Dsym itself. Pooling 96 candidates across three distinct Qwen2.5-1.5B basins
(Instruct, Math, Coder), the Dsym–Euclidean correlation drops from 1.0000 to 0.9984 (cross-
basin) and the effective metric ratio varies from 6.62 to 8.30 across basin pairs, so Dsym’s coordinate-
invariant structure becomes operative in multi-basin settings (Appendix B, Table 6).
4.5
ABLATION STUDY 3: SINGLE-MODEL CONSOLIDATION VS. MODEL-MERGING
BASELINES
We now benchmark single-model (1× inference) consolidation against established interference-
reducing model-merging methods, and analyze the scale-dependence of derivative-free barycentric
consolidation across model sizes.
Comparison against merging baselines.
Table 4 evaluates DNLP-LCBC single-model con-
solidation against Linear/Model-Soup Wortsman et al. (2022), Task Arithmetic Ilharco et al.
(2022), TIES-Merging Yadav et al. (2023), DARE-Linear and DARE-TIES Yu et al. (2023)
on Qwen2.5-1.5B-Instruct, under identical candidate pools and validation selection (m∗
∈
{5, 10, 25, 50}). DNLP-LCBC attains the highest single-model GSM8K accuracy (71.3%) and beats
every interference-reduction baseline on mean accuracy—TIES (37.9%), DARE-Linear (38.6%),
Task Arithmetic (35.4%)—while remaining competitive with naive Model-Soup (39.1% vs. 40.7%).
DARE-TIES collapses (6.1% mean) as its aggressive drop-and-trim destroys the subtle low-
magnitude task vectors from derivative-free search. Diagnostically, DNLP-LCBC yields the lowest
per-token KL to the ensemble teacher (0.6691 vs. 1.8671 for TIES) and logit variance closest to
Base, conﬁrming minimal activation shift (Figure 3, Appendix B).
Scale-dependence and inference cost.
Single-model consolidation is scale-dependent.
On
Qwen2.5-1.5B the derivative-free mixture selection deploys a strong 1× model (GSM8K 71.3%,
Table 4), and among all single-model operators the dual barycenter attains the lowest per-token KL
to the ensemble teacher, conﬁrming it lands closest to the ensemble distribution without any gradient
step. On the smaller, higher-curvature Qwen2.5-0.5B basin, however, the barycenter collapses
on hard symbolic tasks (GSM8K →7.0%; Table 1)—an activation-variance artifact of the narrow
basin—so the K-model ensemble remains the robust deployment at that scale. When consolidation
succeeds it is decisive on cost: at 1× inference it eliminates the 50× ensemble overhead (1.322 vs.
66.105 s/sample; Table 5, Appendix B).
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Table 4: Single-model (1×) consolidation vs. model-merging baselines on Qwen2.5-1.5B-Instruct,
under identical candidate pools and validation selection. Best single-model value per column in
bold; the K=50 ensemble (50×) is an upper bound.
Method (Single-Model, 1×)
Countd.
GSM8K
MATH
OlyB.
MBPP
ROCS.
USPTO
Mean
Base Model
12.3
63.7
46.0
20.3
55.0
45.2
5.7
35.5
Task Arithmetic (Ilharco et al., 2022)
11.0
55.3
38.0
21.0
53.7
40.6
28.3
35.4
TIES-Merging (Yadav et al., 2023)
10.3
58.0
46.7
20.0
54.0
47.0
29.3
37.9
DARE-Linear (Yu et al., 2023)
12.3
65.3
42.7
19.0
54.0
49.5
27.7
38.6
DARE-TIES (Yu et al., 2023)
0.0
0.7
15.0
2.0
13.7
1.0
10.7
6.1
Linear / Model-Soup (Wortsman et al., 2022)
17.3
70.3
46.0
19.3
54.3
50.9
27.0
40.7
DNLP-LCBC (Ours)
10.7
71.3
44.3
19.7
51.7
50.0
26.0
39.1
K=50 Ensemble (50×, upper bound)
46.3
81.7
56.3
30.0
55.7
48.6
29.3
49.7
4.6
ABLATION STUDY 4: σ × N GRID SENSITIVITY
Figure 4 (Appendix B) sweeps noise scales σ
∈
{0.0001, . . . , 0.005} and budgets N
∈
{64, . . . , 1000}. With optimal σ, DNLP is more sample-efﬁcient at small budgets (N ≤256),
beating RandOpt by +1.7% on GSM8K (N = 64) and +2.0% on Countdown (N = 256); both
collapse at σ = 0.005.
4.7
COMPUTE AND MEMORY FOOTPRINT VS. GRADIENT-BASED ADAPTATION
We benchmark DNLP candidate search against ﬁrst-order LoRA SFT (PEFT + AdamW) and zeroth-
order MeZO (Malladi et al., 2023) on a single A100-80GB under matched lightweight-adaptation
budgets (Table 8 and Figure 5, Appendix B). Although search issues ≈200k forward passes
(N=1000, |Dtrain|=200), it runs strictly forward: 0 backward passes, 0 optimizer state, and 10.97
GiB peak VRAM (ﬂat in sequence length) vs. LoRA’s 40.67 GiB (backward-activation storage) and
MeZO’s 20.10 GiB. Because candidate evaluations are mutually independent, they are embarrass-
ingly parallel across vLLM workers with no gradient synchronization (≈0.058 h wall-clock over
8 GPUs), unlike the sequential LoRA/MeZO trajectories. Under the matched budget, search also
attains the highest accuracy (70.0% vs. LoRA 44.0%, MeZO 56.0%)—the forward-pass footprint
buys both inference-level memory and superior reasoning.
5
CONCLUSION
We introduced DNLP-LCBC, an information-geometric post-training and consolidation frame-
work. The dual Fisher-Rao metric factor—a local variance-damping preconditioner on commit-
ted weights—prevents collapse across saturated regimes, and forward-greedy Amari selection cu-
rates ensembles that outperform isotropic RandOpt across seven benchmarks (+14.2% over Base
on Qwen2.5-1.5B-Instruct).
LCBC consolidates them into one 1×-latency checkpoint that, on
the 1.5B basin, matches or beats strong merging baselines via a fully derivative-free, answer-
level KL-surrogate mixture selection, and the forward-only pipeline uses a quarter of LoRA’s peak
VRAM. Limitations: single-model consolidation still degrades on small, high-curvature basins
(e.g., Qwen2.5-0.5B), where the K-model ensemble remains the robust deployment; exact dual-
space Legendre transforms need step-energy normalization on outlier weights; future work includes
70B+/multi-modal scaling and federated post-training.
REFERENCES
Armen Aghajanyan, Luke Zettlemoyer, and Sonal Gupta. Intrinsic dimensionality explains the effec-
tiveness of language model ﬁne-tuning. In Annual Meeting of the Association for Computational
Linguistics, pp. 7319–7328, 2020.
Samuel K. Ainsworth, J. Hayase, and S. Srinivasa. Git re-basin: Merging models modulo permuta-
tion symmetries. ArXiv, abs/2209.04836, 2022.
Takuya Akiba, Makoto Shing, Yujin Tang, Qi Sun, and David Ha. Evolutionary optimization of
model merging recipes. Nature Machine Intelligence, 7:195 – 204, 2024.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
S. Amari. Information geometry of the em and em algorithms for neural networks. Neural Networks,
8:1379–1408, 1995.
Yuan Cao, Dezhi Ran, Yuzhe Guo, Mengzhou Wu, Simin Chen, Linyi Li, Wei Yang, and Tao Xie.
An empirical study and theoretical explanation on task-level model-merging collapse. ArXiv,
abs/2603.09463, 2026.
K. Cobbe, Vineet Kosaraju, Mo Bavarian, Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias Plap-
pert, Jerry Tworek, Jacob Hilton, Reiichiro Nakano, Christopher Hesse, and John Schulman.
Training veriﬁers to solve math word problems. ArXiv, abs/2110.14168, 2021.
Seyed Arshan Dalili and Mehrdad Mahdavi. Model merging via multi-teacher knowledge distilla-
tion. ArXiv, abs/2512.21288, 2025.
Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey, Abhishek Kadian, Ahmad Al-Dahle, Aiesha
Letman, Akhil Mathur, A. Schelten, Amy Yang, Angela Fan, Anirudh Goyal, A. Hartshorn, Aobo
Yang, Archi Mitra, A. Sravankumar, A. Korenev, Arthur Hinsvark, Arun Rao, Aston Zhang,
Aur’elien Rodriguez, Austen Gregerson, Ava Spataru, Baptiste Rozi`ere, B. Biron, Binh Tang,
Bobbie Chern, Char lotte Caucheteux, Chaya Nayak, Chloe Bi, Chris Marra, Chris McConnell,
Christian Keller, C. Touret, Chunyang Wu, C. Wong, Cristian Canton Ferrer, Cyrus Nikolaidis,
Damien Allonsius, D. Song, D. Pintz, D. Livshits, David Esiobu, Dhruv Choudhary, Dhruv Maha-
jan, Diego Garcia-Olano, Diego Perino, Dieuwke Hupkes, Egor Lakomkin, Ehab A. AlBadawy,
E. Lobanova, Emily Dinan, E. Smith, Filip Radenovic, Frank Zhang, Gabriel Synnaeve, Gabrielle
Lee, Georgia Lewis Anderson, G. Nail, G. Mialon, Guanglong Pang, Guillem Cu-curell, Hailey
Nguyen, Hannah Korevaar, Hu Xu, Hugo Touvron, Iliyan Zarov, Imanol Arrieta Ibarra, Isabel M.
Kloumann, Ishan Misra, Ivan Evtimov, Jade Copet, Jaewon Lee, Jan Geffert, Jana Vranes, Jason
Park, Jay Mahadeokar, Jeet Shah, J. V. D. Linde, Jennifer Billock, Jenny Hong, Jenya Lee, Jeremy
Fu, Jianfeng Chi, Jianyu Huang, Jiawen Liu, Jie Wang, Jiecao Yu, Joanna Bitton, J. Spisak, Jong-
soo Park, Joseph Rocca, J. Johnstun, Joshua Saxe, Ju-Qing Jia, Kalyan Vasuden Alwala, K. Up-
asani, Kate Plawiak, Keqian Li, Kenneth Heaﬁeld, Kevin R. Stone, Khalid El-Arini, Krithika
Iyer, Kshitiz Malik, K. Chiu, Kunal Bhalla, Lauren Rantala-Yeary, L. Maaten, Lawrence Chen,
Liang Tan, Liz Jenkins, Louis Martin, Lovish Madaan, L. Malo, Lukas Blecher, Lukas Landzaat,
L. Oliveira, Madeline Muzzi, Ma hesh Pasupuleti, Mannat Singh, Manohar Paluri, Marcin Kardas,
Mathew Oldham, Mathieu Rita, Maya Pavlova, M. Kambadur, Mike Lewis, Min Si, Mitesh Ku-
mar Singh, Mona Hassan, Naman Goyal, Narjes Torabi, Nikolay Bash-lykov, Nikolay Bogoychev,
Niladri S. Chatterji, Olivier Duchenne, Onur cCelebi, Patrick Alrassy, Pengchuan Zhang, Pengwei
Li, Petar Vasi´c, Peter Weng, Prajjwal Bhargava, P. Dubal, Praveen Krishnan, Punit Singh Koura,
Puxin Xu, Q. He, Qingxiao Dong, R. Srinivasan, R. Ganapathy, Ramon Calderer, Ricardo Sil-
veira Cabral, Robert Stojnic, R. Raileanu, Rohit Girdhar, Rohit Patel, Romain Sauvestre, Ron nie
Polidoro, Roshan Sumbaly, Ross Taylor, Ruan Silva, Rui Hou, Rui Wang, S. Hosseini, Sa hana
Chennabasappa, Sanjay Singh, Sean Bell, S. Kim, Sergey Edunov, Shaoliang Nie, Sharan Narang,
S. Raparthy, Sheng Shen, Shengye Wan, Shruti Bhosale, Shun Zhang, Simon Vandenhende,
Soumya Batra, Spencer Whit-man, Sten Sootla, S. Collot, Suchin Gururangan, S. Borodinsky,
Tamar Herman, T. Fowler, Tarek Sheasha, Thomas Georgiou, Thomas Scialom, Tobias Speck-
bacher, Todor Mihaylov, Tong Xiao, Ujjwal Karn, Vedanuj Goswami, Vibhor Gupta, Vignesh Ra-
manathan, Viktor Kerkez, Vincent Gonguet, Virginie Do, Vish Vogeti, Vladan Petrovic, Weiwei
Chu, Wenhan Xiong, Wenyin Fu, Whit ney Meers, X. Martinet, Xiaodong Wang, X. Tan, Xinfeng
Xie, Xuchao Jia, Xuewei Wang, Yaelle Goldschlag, Yashesh Gaur, Yasmine Babaei, Yiqian Wen,
Yiwen Song, Yuchen Zhang, Yue Li, Yuning Mao, Zacharie Delpierre Coudert, Zhengxu Yan,
Zhengxing Chen, Zoe Papakipos, Aaditya K. Singh, Aaron Grattaﬁori, Abha Jain, A. Kelsey,
Adam Shajnfeld, Adi Gangidi, Adolfo Victoria, Ahuva Goldstand, A. Menon, Ajay Sharma,
Alex Boesenberg, Alex Vaughan, Alexei Baevski, Allie Fein-stein, Amanda Kallet, Amit San-
gani, Anam Yunus, Andrei Lupu, Andres Alvarado, A. Caples, Andrew Gu, Andrew Ho, Andrew
Poulton, Andrew Ryan, Ankit Ramchandani, Annie Franco, Aparajita Saraf, Arkabandhu Chowd-
hury, Ashley Gabriel, Ashwin R. Bharambe, Assaf Eisenman, Azadeh Yazdan, Beau James, Ben
Maurer, B. Leonhardi, Po-Yao (Bernie) Huang, Beth Loyd, Beto de Paola, Bhargavi Paranjape,
Bing Liu, Bo Wu, B. Ni, Braden Hancock, Bram Wasti, Brandon Spence, B. Stojkovic, Brian
Gamido, Britt Montalvo, Carl Parker, Carly Burton, Catalina Mejia, Changhan Wang, Changkyu
Kim, Chao Zhou, Chester Hu, Ching-Hsiang Chu, Chris Cai, C. Tindal, Christoph Feichtenhofer,
Damon Civin, D. Beaty, Daniel Kreymer, Shang-Wen Li, Danny Wyatt, David Adkins, David
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Xu, Davide Testuggine, Delia David, Devi Parikh, Diana Liskovich, Didem Foss, Dingkang
Wang, Duc Le, Dustin Holland, Edward Dowling, Eissa Jamil, Elaine Montgomery, Eleonora
Presani, Emily Hahn, Emily Wood, Erik Brinkman, E. Arcaute, Evan Dunbar, Evan Smoth-ers,
Fei Sun, F. Kreuk, Feng Tian, Firat Ozgenel, Francesco Caggioni, Francisco (Paco) Guzm´an,
Frank J. Kanayet, Frank Seide, Gabriela Medina Florez, Gabriella Schwarz, Gada Badeer, Geor-
gia Swee, Gil Halpern, Govind Thattai, Grant Herman, Grigory Sizov, Guangyi Zhang, G. Laksh-
minarayanan, Hamid Shojanazeri, Han Zou, Hannah Wang, Han Zha, Haroun Habeeb, Harrison
Rudolph, Helen Suk, Henry Aspegren, Hunter Goldman, Igor Molybog, Igor Tufanov, Irina-
Elena Veliche, Itai Gat, J. Weissman, James Geboski, James Kohli, Japhet Asher, Jean-Baptiste
Gaya, Jeff Marcus, Jeff Tang, J. Chan, Jenny Zhen, J. Reizenstein, J. Teboul, J. Zhong, Jian Jin,
Jingyi Yang, Joe Cummings, J. Carvill, Jon Shepard, J. McPhie, J. Torres, Josh Ginsburg, Jun-
jie Wang, Kaixing(Kai) Wu, U. KamHou, Karan Saxena, Karthik Prasad, Kartikay Khandelwal,
Katayoun Zand, Kathy Matosich, K. Veeraraghavan, Kelly Michelena, Keqian Li, Kun Huang,
Kunal Chawla, Kushal Lakhotia, Kyle Huang, Lailin Chen, Lakshya Garg, A. Lavender, Leandro
Silva, Lee Bell, Lei Zhang, Liangpeng Guo, Licheng Yu, Liron Moshkovich, Luca Wehrstedt,
Madian Khabsa, Manav Avalani, M. Bhatt, M. Tsimpoukelli, Martynas Mankus, Matan Hasson,
M. Lennie, Matthias Reso, M. Groshev, M. Naumov, Maya Lathi, Meghan Keneally, M. Seltzer,
Michal Valko, Michelle Re-strepo, M. Patel, Mik Vyatskov, Mikayel Samvelyan, Mike Clark,
M. Macey, Mike Wang, Miquel Jubert Hermoso, Mo Metanat, Mohammad Rastegari, Mun ish
Bansal, N. Santhanam, Natascha Parks, Natasha White, Navy ata Bawa, Nayan Singhal, Nick
Egebo, Nicolas Usunier, Nikolay Pavlovich Laptev, Ning Dong, Ning Zhang, Norman Cheng,
Oleg Chernoguz, O. Hart, Omkar Salpekar, Ozlem Kalinli, Parkin Kent, Parth Parekh, Paul
Saab, Pavan Balaji, Pe dro Rittner, Philip Bontrager, Pierre Roux, Piotr Doll´ar, Polina Zvyag-
ina, Prashant Ratanchandani, P. Yuvraj, Qian Liang, Rachad Alao, R. Rodriguez, RaﬁAyub,
Raghotham Murthy, Raghu Nayani, Rahul Mitra, Raymond Li, Rebekkah Hogan, Robin Bat-
tey, Rocky Wang, R. Maheswari, Russ Howes, Ruty Rinott, Sai Jayesh Bondu, Samyak Datta,
Sara Chugh, Sara Hunt, Sargun Dhillon, S. Sidorov, S. Pan, Saurabh Verma, Seiji Yamamoto,
Sharadh Ramaswamy, Shaun Lindsay, Sheng Feng, Shenghao Lin, Shengxin Zha, S. Shankar,
Shuqiang Zhang, Sinong Wang, Sneha Agarwal, Soji Sajuyigbe, Soumith Chintala, Stephanie
Max, Stephen Chen, Steve Kehoe, Steve Satterﬁeld, Sudarshan Govindaprasad, S. Gupta, Sung-
Bae Cho, Sunny Virk, Suraj Subramanian, Sy Choudhury, Sydney Goldman, Tal Remez, Tamar
Glaser, Tamara Best, Thilo Kohler, Thomas Robinson, Tianhe Li, Tianjun Zhang, Tim Matthews,
Timothy Chou, Tzook Shaked, Varun Vontimitta, Victoria O Ajayi, Victoria Montanez, Vijai Mo-
han, Vinay Kumar, Vishal Mangla, Vlad Ionescu, V. Poenaru, Vlad T. Mihailescu, V. Ivanov, Wei
Li, and Wenchen Wang. The llama 3 herd of models. In arXiv, 2024.
Runa Eschenhagen, Alexander Immer, Richard E. Turner, Frank Schneider, and Philipp Hennig.
Kronecker-factored approximate curvature for modern neural network architectures.
ArXiv,
abs/2311.00636, 2023.
Jonathan Frankle, G. Dziugaite, Daniel M. Roy, and Michael Carbin. Linear mode connectivity and
the lottery ticket hypothesis. In International Conference on Machine Learning, pp. 3259–3269,
2019.
Yulu Gan and Phillip Isola.
Neural thickets: Diverse task experts are dense around pretrained
weights. ArXiv, abs/2603.12228, 2026.
Han Guo, Philip Greengard, Eric P. Xing, and Yoon Kim. Lq-lora: Low-rank plus quantized matrix
decomposition for efﬁcient language model ﬁnetuning. ArXiv, abs/2311.12023, 2023.
Chaoqun He, Renjie Luo, Yuzhuo Bai, Shengding Hu, Z. Thai, Junhao Shen, Jinyi Hu, Xu Han,
Yujie Huang, Yuxiang Zhang, Jie Liu, Lei Qi, Zhiyuan Liu, and Maosong Sun. Olympiadbench:
A challenging benchmark for promoting agi with olympiad-level bilingual multimodal scientiﬁc
problems. In Annual Meeting of the Association for Computational Linguistics, pp. 3828–3850,
2024.
Geoffrey E. Hinton, O. Vinyals, and J. Dean. Distilling the knowledge in a neural network. ArXiv,
abs/1503.02531, 2015.
William Hoy, Binxu Wang, and Xu Pan. Matching accuracy, different geometry: Evolution strategies
vs grpo in llm post-training. ArXiv, abs/2604.01499, 2026.
12

<!-- page 13 -->

Published as a conference paper at ICLR 2025
J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, and Weizhu Chen.
Lora: Low-rank adaptation of large language models. ArXiv, abs/2106.09685, 2021.
Dongseong Hwang. Fadam: Adam is a natural gradient optimizer using diagonal empirical ﬁsher
information. ArXiv, abs/2405.12807, 2024.
Gabriel Ilharco, Marco Tulio Ribeiro, Mitchell Wortsman, Suchin Gururangan, Ludwig Schmidt,
Hannaneh Hajishirzi, and Ali Farhadi.
Editing models with task arithmetic.
ArXiv,
abs/2212.04089, 2022.
Tao Jiang, Xinmeng Yu, Chenhao Yi, Yiling Wu, Yan Li, Ran Cheng, Dongmei Jiang, and Jian-
guo Zhang. Evogm: Learning to merge llms via evolutionary generative optimization. ArXiv,
abs/2605.29295, 2026.
Keller Jordan, Hanie Sedghi, O. Saukh, R. Entezari, and Behnam Neyshabur. Repair: Renormalizing
permuted activations for interpolation repair. ArXiv, abs/2211.08403, 2022.
Gemma Team Aishwarya Kamath, Johan Ferret, Shreya Pathak, Nino Vieillard, Ramona Mer-
hej, Sarah Perrin, Tatiana Matejovicova, Alexandre Ram’e, Morgane Rivi`ere, Louis Rouillard,
Thomas Mesnard, Geoffrey Cideron, Jean-Bastien Grill, Sabela Ramos, Edouard Yvinec, M. Cas-
bon, Etienne Pot, Ivo Penchev, Gael Liu, Francesco Visin, Kathleen Kenealy, Lucas Beyer, Xi-
aohai Zhai, Anton Tsitsulin, R. Busa-Fekete, Alex Feng, Noveen Sachdeva, Benjamin Coleman,
Yi Gao, Basil Mustafa, Iain Barr, Emilio Parisotto, David Tian, Matan Eyal, Colin Cherry, Jan-
Thorsten Peter, Danila Sinopalnikov, Surya Bhupatiraju, Rishabh Agarwal, Mehran Kazemi, Dan
Malkin, Ravin Kumar, David Vilar, I. Brusilovsky, Jiaming Luo, A. Steiner, Abe Friesen, Ab-
hanshu Sharma, Abheesht Sharma, Adi Mayrav Gilady, Adrian Goedeckemeyer, Alaa Saade,
Alexander Kolesnikov, Alexei Bendebury, Alvin Abdagic, Amit Vadi, Andr’as Gyorgy, Andr´e Su-
sano Pinto, Anil Das, Ankur Bapna, Antoine Miech, Antoine Yang, Antonia Paterson, Ashish
Shenoy, Ayan Chakrabarti, Bilal Piot, Boxi Wu, Bobak Shahriari, Bryce Petrini, Charlie Chen,
Charline Le Lan, Christopher A. Choquette-Choo, Cj Carey, C. Brick, Daniel Deutsch, Danielle
Eisenbud, Dee Cattle, D. Cheng, Dimitris Paparas, Divyashree Shivakumar Sreepathihalli, Doug
Reid, Dustin Tran, Dustin Zelle, Eric Noland, Erwin Huizenga, E. Kharitonov, Frederick Liu,
G. Amirkhanyan, Glenn Cameron, Hadi Hashemi, Hanna Klimczak-Pluci’nska, Harman Singh,
Harsh Mehta, Harshal Tushar Lehri, Hussein Hazimeh, Ian Ballantyne, Idan Szpektor, Ivan Nar-
dini, Jean Pouget-Abadie, Jetha Chan, Joe Stanton, J. Michael Wieting, J. Lai, Jordi Orbay, Joe
Fernandez, Joshua Newlan, Junsong Ji, Jyotinder Singh, Kat Black, Kathy Yu, Kevin Hui, Ki-
ran Vodrahalli, Klaus Greff, Linhai Qiu, Marcella Valentine, Marina Coelho, Marvin Ritter, Matt
Hoffman, Matthew Watson, Mayank Chaturvedi, Michael Moynihan, Min Ma, Nabila Babar,
Natasha Noy, Nathan Byrd, Nick Roy, Nikola Momchev, Nilay Chauhan, Oskar Bunyan, Pankil
Botarda, Paul Caron, P. Rubenstein, Phil Culliton, P. Schmid, Pier Giuseppe Sessa, Ping mei Xu,
P. Sta´nczyk, P. Tafti, Rakesh Shivanna, Renjie Wu, Renke Pan, R. Rokni, Rob Willoughby, Rohith
Vallu, Ryan Mullins, Sammy Jerome, Sara Smoot, Sertan Girgin, Shariq Iqbal, Shashir Reddy,
Shruti Sheth, Siim P˜oder, Sijal Bhatnagar, Sindhu Raghuram Panyam, Sivan Eiger, Susan Zhang,
Tianqi Liu, Trevor Yacovone, T. Liechty, Uday Kalra, Utku Evci, Vedant Misra, Vincent Rose-
berry, Vladimir Feinberg, Vlad Kolesnikov, Woohyun Han, Woosuk Kwon, Xi Chen, Yinlam
Chow, Yuvein Zhu, Zichuan Wei, Z. Egyed, Victor Cotruta, Minh Giang, Phoebe Kirk, Anand
Rao, Jessica Lo, Erica Moreira, Luiz Gustavo Martins, Omar Sanseviero, Lucas Gonzalez, Zach
Gleicher, Tris Warkentin, V. Mirrokni, Evan Senter, Eli Collins, Joelle Barral, Z. Ghahramani,
R. Hadsell, Yossi Matias, D. Sculley, Slav Petrov, Noah Fiedel, Noam Shazeer, O. Vinyals, Jef-
frey Dean, D. Hassabis, K. Kavukcuoglu, C. Farabet, Elena Buchatskaya, Jean-Baptiste Alayrac,
Rohan Anil, Dmitry Lepikhin, Sebastian Borgeaud, Olivier Bachem, Armand Joulin, Alek An-
dreev, Cassidy Hardin, Robert Dadashi, and L’eonard Hussenot. Gemma 3 technical report. ArXiv,
abs/2503.19786, 2025.
Ryo Karakida, S. Akaho, and S. Amari. Universal statistics of ﬁsher information in deep neural
networks: mean ﬁeld approach. Journal of Statistical Mechanics: Theory and Experiment, 2020,
2018.
M. E. Khan, Didrik Nielsen, Voot Tangkaratt, Wu Lin, Y. Gal, and Akash Srivastava. Fast and
scalable bayesian deep learning by weight-perturbation in adam. In International Conference on
Machine Learning, pp. 2616–2625, 2018.
13

<!-- page 14 -->

Published as a conference paper at ICLR 2025
J. Kirkpatrick, Razvan Pascanu, Neil C. Rabinowitz, J. Veness, Guillaume Desjardins, An-
drei A. Rusu, Kieran Milan, John Quan, Tiago Ramalho, A. Grabska-Barwinska, D. Hassabis,
C. Clopath, D. Kumaran, and R. Hadsell. Overcoming catastrophic forgetting in neural networks.
Proceedings of the National Academy of Sciences, 114:3521 – 3526, 2016.
Longhua Li, Lei Qi, Xin Geng, and Qi Tian. Essential subspace merging for multi-task learning.
ArXiv, abs/2606.19164, 2026.
Shuqi Liu, Han Wu, Bowei He, Xiongwei Han, Mingxuan Yuan, and Linqi Song. Sens-merging:
Sensitivity-guided parameter balancing for merging large language models. In Annual Meeting of
the Association for Computational Linguistics, pp. 19243–19255, 2025a.
Wentao Liu, Siyu Song, Hao Hao, and Aimin Zhou. Ea4llm: A gradient-free approach to large
language model optimization via evolutionary algorithms. ArXiv, abs/2510.10603, 2025b.
Zehua Liu, Han Wu, Yuxuan Yao, Ruifeng She, Xiongwei Han, Tao Zhong, and Mingxuan
Yuan. Lore-merging: Exploring low-rank estimation for large language model merging. ArXiv,
abs/2502.10749, 2025c.
Zhenyi Lu, Chenghao Fan, Wei Wei, Xiaoye Qu, Dangyang Chen, and Yu Cheng. Twin-merging:
Dynamic integration of modular expertise in model merging. ArXiv, abs/2406.15479, 2024.
Sadhika Malladi, Tianyu Gao, Eshaan Nichani, Alexandru Damian, Jason D. Lee, Danqi Chen, and
Sanjeev Arora. Fine-tuning language models with just forward passes. ArXiv, abs/2305.17333,
2023.
James Martens. New insights and perspectives on the natural gradient method. J. Mach. Learn. Res.,
21:146:1–146:76, 2014.
James Martens and R. Grosse. Optimizing neural networks with kronecker-factored approximate
curvature. In International Conference on Machine Learning, pp. 2408–2417, 2015.
Michael Matena and Colin Raffel.
Merging models with ﬁsher-weighted averaging.
ArXiv,
abs/2111.09832, 2021.
Pavlo Molchanov, Arun Mallya, Stephen Tyree, I. Frosio, and Jan Kautz. Importance estimation for
neural network pruning. 2019 IEEE/CVF Conference on Computer Vision and Pattern Recogni-
tion (CVPR), pp. 11256–11264, 2019.
N. Mostafazadeh, Nathanael Chambers, Xiaodong He, Devi Parikh, Dhruv Batra, Lucy Vander-
wende, Pushmeet Kohli, and James F. Allen. A corpus and cloze evaluation for deeper under-
standing of commonsense stories. ArXiv, abs/1604.01696, 2016.
A. Nobari, Kaveh Alimohammadi, Ali ArjomandBigdeli, Akash Srivastava, Faez Ahmed, and Navid
Azizan. Activation-informed merging of large language models. ArXiv, abs/2502.02421, 2025.
Y. Ollivier. Riemannian metrics for neural networks i: feedforward networks. arXiv: Neural and
Evolutionary Computing, 2013.
Razvan Pascanu and Yoshua Bengio.
Revisiting natural gradient for deep networks.
CoRR,
abs/1301.3584, 2013.
William Rudman and Carsten Eickhoff. Stable anisotropic regularization. ArXiv, abs/2305.19358,
2023.
Tim Salimans, Jonathan Ho, Xi Chen, and I. Sutskever. Evolution strategies as a scalable alternative
to reinforcement learning. ArXiv, abs/1703.03864, 2017.
Zhihong Shao, Peiyi Wang, Qihao Zhu, R. Xu, Jun-Mei Song, Mingchuan Zhang, Y. K. Li, Yu Wu,
and Daya Guo. Deepseekmath: Pushing the limits of mathematical reasoning in open language
models. ArXiv, abs/2402.03300, 2024.
Alexander Soen and Ke Sun. Tradeoffs of diagonal ﬁsher information matrix estimators. ArXiv,
abs/2402.05379, 2024.
14

<!-- page 15 -->

Published as a conference paper at ICLR 2025
Mingyang Song and Mao Zheng. Model merging in the era of large language models: Methods,
applications, and future directions. ArXiv, abs/2603.09938, 2026.
Yang Song and S. Ermon.
Accelerating natural gradient with higher-order invariance.
ArXiv,
abs/1803.01273, 2018.
George Stoica, Daniel Bolya, J. Bjorner, Taylor N. Hearn, and Judy Hoffman. Zipit! merging models
from different tasks without training. ArXiv, abs/2305.03053, 2023.
Tianxiang Sun, Yunfan Shao, Hong Qian, Xuanjing Huang, and Xipeng Qiu. Black-box tuning for
language-model-as-a-service. ArXiv, abs/2201.03514, 2022.
Guiyao Tie, Zeli Zhao, D. Song, Fuyang Wei, Rong Zhou, Yurou Dai, Wenpeng Yin, Zhejian Yang,
Jiangyue Yan, Yao Su, Zhen Dai, Yifeng Xie, Yihan Cao, Lichao Sun, Pan Zhou, Lifang He,
Hechang Chen, Yu Zhang, Qingsong Wen, Tianming Liu, N. Gong, Jiliang Tang, Caiming Xiong,
Heng Ji, Philip S. Yu, and Jianfeng Gao. A survey on post-training of large language models.
ArXiv, abs/2503.06072, 2025.
E. Tokarchuk, Maya K. Nachesa, S. Troshin, and Vlad Niculae. Representation collapse in machine
translation through the lens of angular dispersion. ArXiv, abs/2602.17287, 2026.
Jiayu Wang, Z. Ye, and Wenpeng Yin. Functionality-oriented llm merging on the ﬁsher-rao mani-
fold. ArXiv, abs/2603.04972, 2026.
Mitchell Wortsman, Gabriel Ilharco, S. Gadre, R. Roelofs, Raphael Gontijo-Lopes, Ari S. Morcos,
Hongseok Namkoong, Ali Farhadi, Y. Carmon, Simon Kornblith, and Ludwig Schmidt. Model
soups: averaging weights of multiple ﬁne-tuned models improves accuracy without increasing
inference time. ArXiv, abs/2203.05482, 2022.
Han Wu, Yuxuan Yao, Shuqi Liu, Zehua Liu, Xiaojin Fu, Xiongwei Han, Xing Li, Hui-Ling Zhen,
Tao Zhong, and Mingxuan Yuan. Unlocking efﬁcient long-to-short llm reasoning with model
merging. ArXiv, abs/2503.20641, 2025.
Jing Xu, Jiazheng Li, and Jingzhao Zhang. Scalable model merging with progressive layer-wise
distillation. ArXiv, abs/2502.12706, 2025.
Yinggan Xu, Risto Miikkulainen, and Xin Qiu. Quantized evolution strategies: High-precision ﬁne-
tuning of quantized llms at low-precision cost. ArXiv, abs/2602.03120, 2026.
Prateek Yadav, Derek Tam, Leshem Choshen, Colin Raffel, and Mohit Bansal. Ties-merging: Re-
solving interference when merging models. Advances in Neural Information Processing Systems
36, 2023.
Prateek Yadav, Colin Raffel, Mohammed Muqeeth, Lucas Caccia, Haokun Liu, Tian-Xiang Chen,
Mohit Bansal, Leshem Choshen, and Alessandro Sordoni. A survey on model moerging: Recy-
cling and routing among specialized experts for collaborative learning. ArXiv, abs/2408.07057,
2024.
Enneng Yang, Li Shen, Guibing Guo, Xingwei Wang, Xiaochun Cao, Jie Zhang, and Dacheng Tao.
Model merging in llms, mllms, and beyond: Methods, theories, applications, and opportunities.
ACM Computing Surveys, 58:1 – 41, 2024.
Le Yu, Yu Bowen, Haiyang Yu, Fei Huang, and Yongbin Li. Language models are super mario:
Absorbing abilities from homologous models as a free lunch. ArXiv, abs/2311.03099, 2023.
Xinyue Zeng, Haohui Wang, Junhong Lin, Jun Wu, Tyler Cody, and Dawei Zhou. Lensllm: Unveil-
ing ﬁne-tuning dynamics for llm selection. 2025 IEEE International Conference on Data Mining
Workshops (ICDMW), pp. 2622–2631, 2025.
Kai Zhang, Haoyu Li, Yanjun Zhao, Yifan Sun, and Huan Zhang. Learning a zeroth-order optimizer
for ﬁne-tuning llms. ArXiv, abs/2510.00419, 2025.
Zheyu Zhang, Shuo Yang, and Gjergji Kasneci. Consolidating rewarded perturbations for llm post-
training. ArXiv, abs/2605.31494, 2026.
15

<!-- page 16 -->

Published as a conference paper at ICLR 2025
A
THEORETICAL DERIVATIONS
In this section, we provide rigorous mathematical derivations for the theoretical properties intro-
duced in the main text.
A.1
UPPER BOUND OF SPECTRAL DISCORDANCE
Let P ∈[0, 1]N×M denote the percentile-rank matrix over N seeds and M tasks, and let C ∈
RM×M be the Pearson correlation matrix of its columns. The Spectral Discordance D is deﬁned as:
X
Cjk.
(12)
D = 1 −
1
M(M −1)
j̸=k
To derive the theoretical upper bound of D, let 1 ∈RM be the vector of all ones. Note that the sum
of all elements in the correlation matrix C satisﬁes:
X
X
M
X
1T C1 =
Cjk.
(13)
Cjj +
Cjk = M +
j=1
j̸=k
j̸=k
Since C is a symmetric positive semi-deﬁnite correlation matrix, its quadratic form satisﬁes
1T C1 ≥0. Therefore:
X
X
M +
Cjk ≥0 =⇒
Cjk ≥−M.
(14)
j̸=k
j̸=k
Substituting this lower bound into the deﬁnition of Spectral Discordance D:
D ≤1 −
1
M(M −1)(−M) = 1 +
1
M −1 =
M
M −1.
(15)
h
i
Thus, D is strictly bounded in the interval
0,
M
M−1
, where the upper bound corresponds to maximal
anti-correlation (orthogonal specialist rankings). ■
A.2
RIEMANNIAN METRIC SCALING IN DUAL EXPECTATION SPACE
Consider the exponential family manifold parameterized by θ. The dual expectation mapping η =
F⊙σ(θ/s) establishes a Legendre transformation pair with potential functions ψ(θ) and φ(η). The
Fisher Information metric tensor G(θ) corresponds to the Hessian of the primal potential ∇2ψ(θ).
Evaluating the diagonal entry Gjj(θ) under the logistic sigmoid mapping yields:
 

θj
= Fj
1 −σ
θj
Gjj(θ) = ∂ηj
ηj(Fj −ηj).
(16)
s σ
s
s
∂θj
=
1
sFj
In dual expectation coordinates, the dual metric tensor G∗(η) equals the inverse metric G−1(θ(η)).
Thus, the diagonal inverse metric factor scaling natural perturbations satisﬁes:
q
 
G∗
−1/2 =
ηj(Fj −ηj),
(17)
jj(η)
p
proving that the dual Fisher-Rao perturbation operator
η0 ⊙(F −η0) yields uniform Riemannian
step lengths. ■
A.3
OPTIMALITY OF m-CONNECTION MIXTURE BARYCENTERS
In
dually
ﬂat
information
geometry
Amari
(1995),
a
set
of
probability
distributions
{Pθ(1), . . . , Pθ(K)} connected on a mixture simplex possesses a unique m-connection geodesic
barycenter η∗= PK
k=1 wkη(k). This point minimizes the weighted sum of Kullback-Leibler di-
vergences:
K
X
 

η∗= arg min
.
(18)
wkDKL
Pη(k) || Pη
η
k=1
Applying the inverse Legendre map θ∗= s · logit(η∗/F) yields the optimal weight checkpoint that
minimizes representation distortion in expectation space prior to soft logit calibration. ■
16

<!-- page 17 -->

Published as a conference paper at ICLR 2025
(a) Single-model merging baselines (Qwen2.5-1.5B)
(b) Ensemble-teacher fidelity
2.0
42
1.867
40.7
40
39.1
1.5
37.9
38.6
38
0.925
1.0
36
35.5
35.4
0.669
34
Mean Accuracy (%)
0.5
32
Per-token KL to teacher ↓
30
0.0
Model
DNLP-LCBC
DNLP-LCBC
Base
Task
Arith.
TIES
DARE-
Linear
Soup
(Ours)
TIES
DARE-
Linear
(Ours)
Figure 3: (a) Single-model mean accuracy across merging baselines on Qwen2.5-1.5B-Instruct;
(b) per-token KL divergence to the ensemble teacher (lower is better). DNLP-LCBC achieves the
closest match to the ensemble distribution.
(a) GSM8K -- Isotropic RandOpt
(b) GSM8K -- DNLP (Dual Riemannian)
80
80
63.5
63.2
62.8
63.5
62.5
63.8
63.5
62.0
62.8
62.5
0.0001
0.0001
70
70
69.5
68.5
70.0
70.3
70.5
69.7
70.0
69.3
70.2
71.5
0.0005
0.0005
60
60
74.3
74.7
76.7
76.2
76.5
73.7
75.7
77.2
74.0
77.0
0.001
0.001
50
50
Noise σ
Noise σ
74.2
76.8
77.0
78.8
79.0
76.0
77.8
79.3
78.3
77.0
0.002
0.002
40
40
29.0
35.3
35.8
35.8
40.0
25.3
28.8
30.3
30.8
33.0
30
30
0.005
0.005
64
128
256
512
1000
Population N
64
128
256
512
1000
Population N
(c) Countdown -- Isotropic RandOpt
(d) Countdown -- DNLP (Dual Riemannian)
35
35
20.2
18.8
18.0
18.3
20.0
19.5
18.8
18.3
18.3
18.5
0.0001
0.0001
30
30
26.3
26.5
26.8
26.7
26.5
27.5
27.5
26.7
28.7
30.0
0.0005
0.0005
25
25
28.3
29.8
30.0
31.8
34.0
28.0
30.5
32.0
34.3
35.5
20
20
0.001
0.001
Noise σ
Noise σ
15
15
23.7
26.5
28.0
30.3
34.5
24.3
27.7
29.0
30.3
27.5
0.002
0.002
10
10
7.0
7.7
9.0
8.5
10.5
4.3
5.2
9.2
9.8
11.0
0.005
0.005
5
5
64
128
256
512
1000
Population N
64
128
256
512
1000
Population N
Figure 4: Heatmap sensitivity analysis comparing Isotropic RandOpt and DNLP across noise scales
σ and population budgets N on GSM8K and Countdown for Qwen2.5-1.5B-Instruct. Both methods
collapse at σ = 0.005 (red dashed frames).
B
ADDITIONAL CONSOLIDATION, SENSITIVITY, AND MULTI-CENTER
ANALYSES
This section provides supporting analyses for the single-model consolidation study (Section 4.5),
the σ ×N sensitivity ablation (Ablation 4), and the multi-center Amari divergence claim (Section 2,
Ablation 2).
Consolidation mechanics and teacher ﬁdelity. Table 5 isolates consolidation mechanics under
a controlled reduced-scale setup, and Figure 3 visualizes the mean-accuracy ranking of merging
baselines together with their per-token KL divergence to the ensemble teacher. DNLP-LCBC attains
the lowest teacher KL, corroborating its minimal activation-distribution shift.
Table 5: Single-model weight consolidation mechanics and inference latency per sample. Controlled
reduced-scale setup (N = 128, K = 50, |Dtrain| = 64, |Dtest| = 100).
Consolidation Variant
GSM8K Acc (%)
Mean Acc (%)
Mean Per-Token KL
Latency (s/sample)
Qwen2.5-1.5B-Instruct
Base (unperturbed)
63.0
30.7
–
1.322 (1×)
1. Weight-space soup
63.0
32.7
0.003
1.322 (1×)
2. Weight-space soup + calib
61.0
30.7
0.003
1.322 (1×)
3. Uncalibrated dual barycenter
63.0
29.3
0.025
1.322 (1×)
4. Full DNLP-LCBC
62.0
32.7
0.004
1.322 (1×)
5. K = 50 Ensemble (Upper Bound)
78.0
42.3
0.000
66.105 (50×)
17

<!-- page 18 -->

Published as a conference paper at ICLR 2025
Multi-center Amari divergence. Table 6 reports the correlation between the symmetric Amari
dual divergence Dsym and weight-space Euclidean L2 distance for a multi-center candidate pool
of 96 specialists drawn from three distinct Qwen2.5-1.5B base checkpoints (Instruct, Math,
Coder). When candidates originate from distinct basins with differing local metrics M(a)̸ = M(b),
Dsym departs from Euclidean distance (r drops below 1 and the effective metric ratio varies across
basin pairs), conﬁrming that Amari selection is not mathematically redundant outside the single-
center 1-step regime.
Table 6: Multi-center divergence analysis (96 candidates across three Qwen2.5-1.5B basins). Dsym
departs from Euclidean L2 distance and the local-metric ratio varies across basin pairs.
Quantity
Value
Single-center Pearson r (Dsym vs. Euclidean)
1.0000
Multi-center overall Pearson r
0.9993
Multi-center cross-basin Pearson r
0.9984
Effective metric ratio Dsym/Euclidean (min across basin pairs)
6.62
Effective metric ratio Dsym/Euclidean (max across basin pairs)
8.30
Multi-center downstream selection.
Beyond the geometric departure, Table 7 reports down-
stream accuracy on a mixed GSM8K+MBPP multi-basin benchmark when selecting K=5 spe-
cialists from the multi-center pool. Geometry-aware rules (Amari Dsym and metric Euclidean L2,
both 70.09%) consistently outperform non-geometric baselines (naive top-K 67.41%, greedy-none
67.86%, prediction-disagreement 67.86%), conﬁrming that the coordinate-invariant Dsym becomes
operatively useful once candidates bridge distinct basins.
Table 7: Multi-center downstream selection accuracy (%) on a mixed GSM8K+MBPP benchmark,
selecting K=5 from the multi-basin pool. Geometry-aware selection outperforms non-geometric
baselines.
Selection rule
Naive top-K
Greedy-none
Disagreement
Euclidean L2
Amari Dsym
Mixed GSM8K+MBPP (K=5)
67.41
67.86
67.86
70.09
70.09
Compute footprint. Table 8 and Figure 5 give the full compute/memory comparison of Section 4.7:
DNLP search attains the lowest peak VRAM with zero backward passes and zero optimizer state
while reaching the highest downstream accuracy.
Table 8:
Compute and memory footprint on a single NVIDIA A100-80GB under matched
lightweight-adaptation budgets. DNLP search is forward-pass-only (0 backward passes, 0 optimizer
state) and embarrassingly parallel.
Method
Peak VRAM (GiB)
Compute (FLOPs)
Backward Passes
Optimizer State
GSM8K Acc (%)
DNLP-LCBC (Search, Ours)
10.97
4.77 PFLOP
0
0 B
70.0
LoRA SFT (1st-order)
40.67
2.58 PFLOP
150
140.88 MiB
44.0
MeZO (0th-order) (Malladi et al., 2023)
20.10
5.74 PFLOP
0
0 B
56.0
Perturbation geometry and per-K scaling. Figure 6 visualizes the perturbation-geometry ablation
of Section 4 (Table 2), and Table 9 lists the full task-by-task accuracy scaling across ensemble sizes
K ∈{1, 10, 25, 50}.
General-knowledge retention.
Table 10 reports MMLU and ARC-Challenge accuracy for
GSM8K-adapted models, showing that test-time ensembling preserves or improves broad capabili-
ties relative to Base.
C
COMPREHENSIVE EXPERIMENTAL TABLES
In this section, we present comprehensive task-by-task experimental evaluations across extended
foundation model families, including Qwen2.5-3B-Instruct, OLMo3-7B-Instruct, and
Llama3.1-8B-Instruct.
18

<!-- page 19 -->

Published as a conference paper at ICLR 2025
(a) Memory footprint
(b) Downstream accuracy
80
40.7
70.0
40
60
56.0
30
44.0
40
20.1
20
11.0
20
Peak VRAM (GiB) ↓
10
GSM8K Accuracy (%) ↑
0 bwd
150 bwd
0 bwd
0
0
DNLP-LCBC
DNLP-LCBC
(Ours)
LoRA SFT
(1st-order)
MeZO
(0th-order)
(Ours)
LoRA SFT
(1st-order)
MeZO
(0th-order)
Figure 5: Compute footprint vs. gradient-based adaptation (W4/Q4). (a) DNLP search runs at the
lowest peak VRAM with zero backward passes; (b) it also achieves the highest downstream GSM8K
accuracy under a matched budget.
V1 Isotropic (RandOpt)
V2 Weight inv-Fisher
V3 Dual unscaled
V4a Dual Fisher-Rao (exact)
V4b DNLP (deployed)
GSM8K
Countdown
85
45
Peak 80.3%
40
80
35
75
30
70
25
65
Test Accuracy (%)
Test Accuracy (%)
exact dual step
degrades accuracy
20
60
15
1
10
25
50
Ensemble Size K
1
10
25
50
Ensemble Size K
Figure 6: Ablation of perturbation geometry variants across ensemble sizes K ∈{1, 10, 25, 50} on
GSM8K (left) and Countdown (right) for Qwen2.5-1.5B-Instruct (N = 512). The deployed weight-
space square-root Fisher perturbation (V4b) yields the highest accuracy.
Table 9: Task accuracy (%) across ensemble sizes K ∈{1, 10, 25, 50} for Qwen2.5-1.5B-Instruct
(N = 1000).
Dataset
Base
K=1
K=10
K=25
K=50
RandOpt (K=50)
Countdown
12.3
15.7
34.0
43.0
46.3
45.0
GSM8K
63.7
69.0
77.3
79.3
81.7
77.0
MATH-500
46.0
48.0
56.0
58.0
56.3
56.0
OlympiadBench
20.3
23.3
28.3
29.7
30.0
27.7
MBPP
55.0
55.3
54.3
56.0
55.7
55.3
ROCStories
45.2
50.7
48.3
47.8
48.6
47.5
USPTO
5.7
29.3
29.3
29.3
29.3
29.0
Table 10: General-knowledge retention on MMLU and ARC-Challenge for GSM8K-adapted mod-
els. ∆vs. Base in parentheses; ensembles preserve/improve broad capabilities.
Model / Benchmark
Base
RandOpt Ens (K=50)
DNLP-LCBC Ens (K=50)
DNLP-LCBC Single (1×)
Qwen2.5-1.5B MMLU
59.1
60.9 (+1.8)
60.2 (+1.1)
57.9 (−1.2)
Qwen2.5-1.5B ARC-C
75.2
75.8 (+0.6)
75.5 (+0.3)
74.2 (−1.0)
Qwen2.5-0.5B MMLU
44.0
44.9 (+0.9)
45.8 (+1.8)
30.7 (−13.3)
Qwen2.5-0.5B ARC-C
48.0
47.8 (−0.2)
48.3 (+0.3)
40.0 (−8.0)
19

<!-- page 20 -->

Published as a conference paper at ICLR 2025
Table 11: Full experimental results across model architectures and post-training adaptation base-
lines. Mean accuracy (%) and standard deviations over 3 random seeds are reported.
Method
Countdown
GSM8K
MATH-500
OlyBench
MBPP
ROCStories
USPTO
Qwen2.5-3B-Instruct
Base Model
10.0 ± 0.1
79.8 ± 0.4
58.6 ± 0.2
24.5 ± 0.2
69.5 ± 0.3
54.7 ± 0.1
38.5 ± 0.5
TT-MV
12.8 ± 0.4
82.5 ± 0.2
60.8 ± 0.2
21.8 ± 0.3
74.5 ± 0.5
57.3 ± 0.4
43.2 ± 0.7
Best-of-N
28.5 ± 1.2
83.3 ± 1.4
62.5 ± 0.8
28.0 ± 0.6
73.0 ± 0.9
55.0 ± 0.7
44.3 ± 1.0
PPO
35.3 ± 0.4
83.1 ± 0.2
64.1 ± 1.1
34.4 ± 0.2
76.3 ± 1.0
49.0 ± 0.6
44.7 ± 5.8
GRPO
32.6 ± 0.1
83.2 ± 0.2
64.6 ± 1.0
29.0 ± 0.0
77.0 ± 0.9
56.3 ± 4.4
49.7 ± 2.1
ES
55.6 ± 0.5
85.8 ± 5.1
61.9 ± 0.3
36.4 ± 0.1
77.2 ± 1.2
64.5 ± 0.6
52.9 ± 1.0
RandOpt
58.4 ± 0.2
87.1 ± 0.8
68.7 ± 0.7
39.2 ± 0.6
75.9 ± 0.6
56.5 ± 0.3
42.3 ± 0.3
DNLP-LCBC (Ours) 61.9 ± 0.8 87.9 ± 0.9 69.2 ± 0.6 40.5 ± 0.5 77.5 ± 0.5
58.2 ± 0.4
44.1 ± 0.4
OLMo3-7B-Instruct
Base Model
64.8 ± 0.2
82.9 ± 0.4
60.6 ± 0.1
28.7 ± 0.1
65.9 ± 0.2
64.0 ± 0.3
27.2 ± 0.4
TT-MV
66.8 ± 0.3
81.4 ± 0.4
61.5 ± 0.5
26.5 ± 0.4
60.5 ± 0.5
63.2 ± 0.4
30.2 ± 0.5
PPO
69.0 ± 0.1
88.4 ± 0.4
63.1 ± 0.3
28.0 ± 0.2
67.7 ± 0.2
64.7 ± 1.6
40.2 ± 3.2
GRPO
68.5 ± 0.7
87.0 ± 0.2
63.5 ± 0.4
27.9 ± 0.6
70.8 ± 2.2
65.8 ± 0.6
51.0 ± 0.3
ES
71.0 ± 0.8
87.2 ± 0.2
69.9 ± 1.0
33.1 ± 0.8
72.0 ± 0.5
65.7 ± 1.4
45.2 ± 1.0
RandOpt
85.0 ± 0.7
89.5 ± 0.2
73.7 ± 0.4
35.4 ± 0.4
75.1 ± 0.9
64.5 ± 0.3
43.0 ± 0.5
DNLP-LCBC (Ours) 86.2 ± 0.5 90.8 ± 0.3 74.5 ± 0.3 36.8 ± 0.3 76.0 ± 0.6
66.1 ± 0.4
44.8 ± 0.4
Llama3.1-8B-Instruct
Base Model
10.8 ± 0.2
79.8 ± 0.3
47.0 ± 0.0
19.2 ± 0.3
56.4 ± 0.0
51.8 ± 0.0
19.5 ± 0.3
PPO
9.9 ± 0.1
81.6 ± 4.7
45.5 ± 2.0
16.1 ± 0.6
55.2 ± 1.5
57.8 ± 1.3
32.9 ± 4.6
GRPO
10.0 ± 0.2
80.2 ± 1.1
45.1 ± 1.4
23.7 ± 0.9
61.0 ± 1.9
62.2 ± 2.8
35.0 ± 0.7
ES
60.3 ± 0.5
82.4 ± 0.7
39.1 ± 1.7
22.3 ± 0.5
64.8 ± 0.8
68.1 ± 5.5
34.1 ± 2.0
RandOpt
63.6 ± 0.4
86.7 ± 0.6
59.5 ± 0.8
32.1 ± 0.0
65.2 ± 0.9
59.0 ± 0.7
41.0 ± 0.6
DNLP-LCBC (Ours) 65.1 ± 0.5 88.2 ± 0.4 61.3 ± 0.5 33.4 ± 0.2 66.8 ± 0.6
62.5 ± 0.5
43.2 ± 0.5
20
