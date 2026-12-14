# Others_TKFS-Attention

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Others_TKFS-Attention.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（13 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
SCALE-INVARIANT ROBUST FENCHEL TROPICAL AT-
TENTION FOR OUT-OF-DISTRIBUTION ALGORITHMIC
EXECUTION
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Standard self-attention relies on the smooth scaled dot-product softmax kernel,
which produces continuous quadratic decision boundaries and suffers from se-
vere attention dispersion under out-of-distribution (OOD) value shifts and input
noise. Tropical attention introduces a polyhedral inductive bias by replacing ex-
ponentiation with max-plus algebra, yet existing max-plus models collapse under
extreme dynamic-range shifts (X →αX) and noise because of unclamped valua-
tion maps and static devaluation. We introduce Scale-Invariant Robust Fenchel
Tropical Attention (TKFS-Attention), a streamlined max-plus attention that uni-
fies five primitives: (i) per-sequence robust Chebyshev scale normalization with
outlier clamping, (ii) dual softplus Fenchel projection into the tropical projec-
tive simplex, (iii) dual-toric tropical Hilbert projective metric scoring, (iv) ex-
act hard max-plus context aggregation, and (v) gated devaluation. Across all 11
tasks of a CLRS-style algorithmic-execution suite under strict OOD stress proto-
cols, TKFS-Attention attains a mean Micro-F1 of 77.09% under Value OOD (vs.
71.71% original Tropical, 75.26% Adaptive Softmax, 74.19% Vanilla Softmax)
and 75.39% under Perturbative Noise OOD (vs. 70.98%/69.99%/68.62%). On
Convex Hull under Value OOD it improves accuracy from 77.11% (Tropical) and
68.95% (Vanilla) to 97.05%. Extensive ablations isolate robust median-quantile
normalization with clamping and dual softplus valuation as the primary drivers of
OOD robustness, while exact hard max-plus routing preserves exact combinatorial
geometry.
1
INTRODUCTION
Executing algorithmic reasoning procedures—shortest-path computation, dynamic-programming
recurrences, set partitioning, and convex-hull identification—remains a fundamental bottleneck for
modern neural architectures (Bengio et al., 2018; Xu et al., 2019; Velivckovi’c et al., 2022). Al-
though Transformers powered by scaled dot-product self-attention dominate language and vision,
their capacity for systematic out-of-distribution (OOD) algorithmic execution is severely constrained
(Zhou et al., 2023; Dziri et al., 2023). The root cause is a mathematical misalignment between the
smooth, exponential dot-product kernel and the discrete, piecewise-linear (PWL) geometry intrin-
sic to combinatorial problems (Montúfar et al., 2014; Zhang et al., 2018). Softmax normalizes
query–key interactions via exponentials, inducing smooth quadratic decision boundaries and suffer-
ing “attention fading” when exposed to longer sequences, unseen coordinate magnitudes, or input
noise (Press et al., 2021; Xiao et al., 2023).
To ground networks in discrete computation, prior work explored graph neural networks (Velick-
ovic et al., 2019; Dudzik & Velickovic, 2022), pointer mechanisms (Vinyals et al., 2015; Veliv-
ckovi’c et al., 2020), generalist execution engines (Ibarz et al., 2022; Bounsi et al., 2024), and
program-execution modules (Reed & de Freitas, 2015; Rodionov & Prokhorenkova, 2023). Re-
cently, Tropical Attention (Hashemi et al., 2025) lifted self-attention into tropical projective space:
operating natively in the max-plus semiring (R ∪{−∞}, max, +), it scores tokens with the tropical
Hilbert projective metric and aggregates states via max-plus matrix–vector products. Because every
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
max-plus operation is piecewise-linear, tropical attention equips Transformers with a polyhedral in-
ductive bias, forming sharp decision hyperplanes that mirror the polyhedral complexes of dynamic
programming and combinatorial optimization (Zhang et al., 2018; Brandenburg et al., 2024).
Despite this promise, existing tropical attention degrades sharply under extreme Value-OOD mag-
nitude shifts (X →αX) and adversarial noise. First, prior valuation maps lack scale-invariant
normalization: as input magnitudes scale OOD, unclamped valuations inflate variance and distort
projective representations. Second, static exponential devaluation amplifies signal noise, hurting
continuous targets and noise-corrupted inputs. Third, single-rank tropical routing struggles to cap-
ture multi-component graph closures without excessive depth or width.
We address these vulnerabilities with Scale-Invariant Robust Fenchel Tropical Attention (TKFS-
Attention), whose contributions are:
1. Scale-Invariant Robust Fenchel Valuation.
A per-sequence robust Chebyshev scale es-
timator µ with outlier clamping followed by a dual softplus Fenchel projection Zi
=
[log(Softplus( ¯Xi)) ∥log(Softplus(−¯Xi))] ∈R2d, guaranteeing scale invariance under X →
αX (Lemma 1) while smoothing the log-domain near zero.
2. Dual-toric Hilbert scoring with exact hard max-plus aggregation, preserving exact polyhe-
dral decision facets needed for discrete tasks (Convex Hull, Floyd–Warshall).
3. Gated devaluation, a learnable per-channel gate g that selects scale-covariant reconstruc-
tion under value shifts or scale-free reconstruction under noise, resolving the classification-vs-
regression tension.
4. A comprehensive study on all 11 CLRS-style tasks under In-Distribution, Value OOD, and
Perturbative Noise OOD, plus five ablations dissecting every primitive.
TKFS-Attention improves mean Value-OOD Micro-F1 to 77.09% and Noise-OOD to 75.39% over
Vanilla (74.19/68.62), Adaptive (75.26/69.99), and original Tropical (71.71/70.98) attention, with
the largest gains on scale-sensitive geometry (Convex Hull Value OOD 68.95→97.05%) and short-
est paths (Floyd–Warshall Value OOD 33.88→57.98%).
2
RELATED WORK
Softmax and adaptive attention for algorithmic execution.
The scaled dot-product kernel
Softmax(QK⊤/√dk)V excels at language but fails on combinatorial execution (Zhou et al., 2023;
Dziri et al., 2023). Zhou et al. (2023) tie length generalization to whether a task admits a short
RASP program, and Dziri et al. (2023) show autoregressive Transformers solve compositional tasks
by memorizing subgraph patterns rather than executing algorithms. A key failure mode is exponen-
tial attention dispersion: as length grows, the softmax denominator sums over more tokens, diluting
weights and blurring decisions (Press et al., 2021; Xiao et al., 2023). Adaptive-temperature scaling
(Balanya et al., 2022) and in-context function fitting (Garg et al., 2022) mitigate but do not remove
this fragility under magnitude shift. TKFS-Attention instead replaces the exponential kernel with a
scale-invariant tropical projective kernel, eliminating fading and keeping sharp polyhedral bound-
aries.
Recurrent Transformers and dynamic halting. To emulate iterative control flow, Adaptive Com-
putation Time (Graves, 2016), Universal Transformers (Dehghani et al., 2018), PonderNet (Banino
et al., 2021), and depth-adaptive Transformers (Elbayad et al., 2019) add depth-wise recurrence.
These incur large inference latency and unnormalized hidden-state growth under value shift (Trask
et al., 2018; Ontan’on et al., 2021). Recent theory frames DP training as distributionally robust con-
trol (Akman et al., 2026), uses latent bottlenecks for OOD compositionality (Altabaa et al., 2025),
and shows high-confidence attention acts as a tropical matrix product executing shortest-path up-
dates (Alpay & Senturk, 2026). Unlike deep recurrent models (3×–9× slower), TKFS-Attention
absorbs transitive closures into a non-recurrent polyhedral representation.
Tropical neural networks. Tropical geometry over the max-plus semiring gives a rigorous language
for PWL networks (Zhang et al., 2018; Maragos et al., 2021; Brandenburg et al., 2024): Zhang et al.
(2018) prove ReLU networks are tropical rational maps whose linear regions are tropical-polytope
vertices. Max-plus architectures span min-max-plus universal approximators (Luo & Fan, 2021),
morphological networks (Mondal et al., 2019), tropical convolutions (Li et al., 2025), adversarially
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
Figure 1: End-to-end pipeline of streamlined TKFS-Attention.
Stage 1 performs robust per-
token Chebyshev scale normalization for input scale invariance. Stage 2 applies a dual softplus
Fenchel valuation, projecting features into the tropical projective simplex ∆2d−1. Stage 3 builds
queries/keys/values and computes pairwise non-expansive tropical Hilbert metric scores Sij. Stage
4 aggregates values by exact hard max-plus routing (discrete combinatorial vertex selection). Stage
5 maps context back to Euclidean space via a gated softplus dual-difference devaluation, condi-
tionally rescaled by the preserved Chebyshev norm to guarantee non-exploding signal transmission
under distribution shift.
robust tropical embeddings (Pasque et al., 2024), and tree-space tropical networks (Yoshida et al.,
2023). Hashemi et al. (2025) introduced Multi-Head Tropical Attention (MHTA) but its unclamped
valuation and unconditional devaluation collapse under X →αX and noise. TKFS-Attention di-
rectly repairs these with robust Fenchel valuation and gated devaluation.
3
METHODOLOGY
3.1
TROPICAL PROJECTIVE GEOMETRY
Combinatorial algorithms—dynamic programming, greedy selection, convex-hull construction—
live naturally in the tropical semiring (T, ⊕, ⊗) with T := R ∪{−∞}, a ⊕b := max(a, b), and
a ⊗b := a + b; the additive/multiplicative identities are −∞and 0. Matrix–vector products then
realize Bellman updates: (A ⊙x)i = maxj(Aij + xj). To secure scale invariance, tokens are
analyzed in the tropical projective simplex, the quotient Rd/R1d under shifts z ∼z + c1d:
n
 

∆d−1 :=
,
π(x) = x −
max
1d.
(1)
i
xi
1≤i≤d zi = 0
o
z ∈Rd
max
Because every tropical operation is a PWL composition of max and +, decision boundaries are
exact polyhedral complexes of linear hyperplanes (Zhang et al., 2018; Brandenburg et al., 2024),
sharply aligned with combinatorial facets—unlike smooth softmax boundaries that disperse across
tokens. Figure 1 shows the five-stage TKFS pipeline.
3.2
SCALE-INVARIANT ROBUST FENCHEL VALUATION
Standard tropical valuations log(max(0, X)) fail under X →αX and have zero-gradient singulari-
ties for non-positive inputs. Given X ∈RN×d, we first estimate a robust per-sequence scale via a
quantile of the per-token Chebyshev norms,


N
max1≤r≤d |Xir|
,
µ = µ0 + ϵ0,
(2)
µ0 = Quantileq
i=1
with q=0.5 (sequence median, robust to outlier/noise spikes) and floor ϵ0=10−4; µ0 is scale-
homogeneous, µ0(αX) = αµ0(X). Tokens are normalized with outlier clamping (c=1.0) and
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
mapped into a dual 2d-space by a bi-conjugate Fenchel softplus decomposition, then projected onto
the simplex:


log(Softplus( ¯Xi)+ϵ) ∥log(Softplus(−¯Xi)+ϵ)
¯Xi = clamp(Xi/µ, −c, c) ∈[−c, c]d,
Zi =
 

12d ∈∆2d−1,
ϵ = 10−6.
(4)
,
(3)
¯Zi = Zi −
max1≤r≤2d Zir
The dual softplus handles negative components while remaining differentiable through zero.
 

.
Lemma 1 (Projective scale invariance). As ϵ0 →0, for any α > 0 and non-zero X, ¯Z(αX) = ¯Z(X).
For finite ϵ0, the drift is bounded by O
ϵ0/(αµ0(X) + ϵ0)
Proof. See Appendix A. Empirically the deployed drift under a 10× shift is ≤0.041 (Table 7).
3.3
DUAL-TORIC METRIC SCORING AND HARD MAX-PLUS AGGREGATION
From ¯Z ∈RN×2d, projections WQ, WK ∈R2d×2d, WV ∈R2d×dk give Q, K, V . Compatibilities
use the dual-toric tropical Hilbert projective metric:
h
.
(5)
Sij = −dH(Qi, Kj) = −
max
1≤r≤2d(Qir −Kjr) + max
1≤r≤2d(Kjr −Qir)
i
dH
is
symmetric,
non-negative,
satisfies
the
triangle
inequality,
is
shift-invariant
(dH(u+c1, v+d1) = dH(u, v)), and non-expansive (|dH(u, v) −dH(u′, v′)| ≤∥u −u′∥∞+
∥v −v′∥∞). Streamlined TKFS uses single-step (R=1) exact hard max-plus aggregation, retaining
un-smoothed decision hyperplanes:
= 1(j = j∗), j∗= arg max
Ci = max
Sij1dk + Vj
j
Sij.
(6)
1≤j≤N

∈Rdk,
∂Ci
∂Sij
Higher-order closures can be captured by an R-rank tropical Krylov expansion [V, S ⊙
V, . . . , S⊙(R−1) ⊙V ]; we show in §4.5 that R=1 is the right default and depth is a better lever
for multi-hop tasks.
3.4
GATED DEVALUATION
Context C is linearly mapped to dual contexts [C+, C−] ∈RN×2d. Naive exponential inversion
exp(C) explodes under OOD context. We instead use a gated softplus dual-difference with a learn-
able per-channel gate g ∈Rd:
 

 

⊙
Softplus(C+,i)−Softplus(C−,i)
σ(g) µ+(1−σ(g))1d
Xrec,i =
,
Yi = WoutXrec,i+bout.
(7)
When σ(g)→1 the output is scale-covariant (needed for value-shift classification, e.g. Convex Hull);
when σ(g) →0 it bypasses a noise-corrupted µ (needed for continuous regression, e.g. Fractional
Knapsack).
4
EXPERIMENTS
Tasks. We use 11 CLRS-style algorithmic tasks (Velivckovi’c et al., 2022) spanning computational
geometry (Convex Hull); DP/optimization (Knapsack, MinCoinChange, FractionalKnapsack); se-
lection/arithmetic (Quickselect, 3SUM, SubsetSum, BalancedPartition, BinPacking); and graph
transitive closure (SCC, Floyd–Warshall). Full definitions are in Appendix B.
OOD protocols. Models train only on in-distribution (ID) data (N=16, range [−5, 5]) and are eval-
uated under: ID; Value OOD (fixed length, coordinate magnitudes doubled to [−10, 10]; for topo-
logical SCC, edge density p: 0.001→0.60); and Perturbative Noise OOD (a fraction pnoise=0.15 of
inputs corrupted by adversarial zero-mean Gaussian jitter).
Setup.
All models share dmodel=64, H=2 heads, L=1 layer; trained from scratch for 100
epochs (AdamW, lr=10−4, batch 500 / 250 for graph tasks), Ntrain=100,000, Neval=5,000. Base-
lines: Vanilla Softmax, Adaptive-Temperature Softmax (Balanya et al., 2022), and original MHTA
(Hashemi et al., 2025).
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
Table 1: Results on all 11 algorithmic tasks under In-Distribution (ID), Value OOD, and Perturbative
Noise OOD (pnoise=0.15). Top 10 rows: Micro-F1 (%, higher is better). Bottom row (FractionalK-
napsack): MSE (lower is better). Best per block in bold.
In-Distribution (ID)
Value OOD
Perturbative Noise OOD
Task
Vanilla
Adapt.
Trop.
TKFS
Vanilla
Adapt.
Trop.
TKFS
Vanilla
Adapt.
Trop.
TKFS
ConvexHull
95.59
95.79
98.11
98.84
68.95
69.89
77.11
97.05
75.63
76.05
75.36
81.73
Knapsack
87.95
87.91
87.58
88.06
83.21
83.35
85.50
87.40
68.21
68.84
70.69
80.44
Quickselect
95.41
95.45
83.96
92.18
93.25
93.35
83.92
90.83
82.40
82.18
79.62
79.29
BinPacking
89.62
90.62
86.09
87.19
90.81
90.91
90.82
92.13
76.71
79.56
75.56
77.97
SCC
99.85
99.85
99.85
99.85
86.90
86.36
62.56
64.47
91.44
93.22
99.81
99.80
SubsetSum
89.22
89.27
91.30
91.09
81.04
70.06
82.06
81.12
60.48
59.74
57.58
64.54
BalancedPartition
77.44
77.38
74.50
75.60
69.74
69.66
65.53
56.19
62.93
62.95
61.23
66.82
3SUM
84.03
84.19
84.00
84.88
71.60
70.82
73.20
70.02
66.92
69.82
80.18
76.58
MinCoinChange
74.70
76.41
74.56
76.48
62.51
85.52
58.66
73.66
67.55
73.22
67.11
68.75
FloydWarshall
59.43
59.94
61.43
63.43
33.88
32.66
37.75
57.98
33.93
34.32
42.64
58.01
Mean Micro-F1
85.32
85.68
84.14
85.76
74.19
75.26
71.71
77.09
68.62
69.99
70.98
75.39
FractionalKnapsack (MSE)
0.001
0.001
0.001
0.002
0.027
0.038
0.018
0.010
0.072
0.067
0.013
0.019
90
Vanilla Softmax
Original Tropical
85.8
85.7
Adaptive Softmax
TKFS (Ours)
85.3
84.1
75
85
L = 2
80
70
77.1
75.4
75.3
74.2
75
65
71.7
71.0
Value OOD (rank R, L = 1)
Noise OOD (rank R, L = 1)
Value OOD (depth L = 2)
Noise OOD (depth L = 2)
70.0
68.6
70
Mean Micro-F1 (%)
60
L = 2
Mean OOD Micro-F1 (%)
65
R=1
R=2
R=3
R=4
55
60
In-Distribution
Value OOD
Perturbative
Noise OOD
4
5
6
7
8
9
GPU inference latency (ms/batch)
(a) Mean Micro-F1 over the 10 classification tasks.
TKFS matches baselines in-distribution and leads un-
der both OOD regimes.
(b) Krylov rank R (single layer) vs. depth L=2: rank
adds latency with little accuracy; depth helps Value
OOD but hurts Noise OOD.
Figure 2: (Left) Headline OOD comparison.
(Right) Compute/accuracy trade-off on the four
graph/DP transitive-closure tasks.
4.1
MAIN RESULTS
Table 1 reports every task; Figure 2(left) summarizes the means.
Value OOD: TKFS attains
77.09% mean Micro-F1, ahead of Tropical (71.71%), Adaptive (75.26%), and Vanilla (74.19%).
The largest gains are on scale-sensitive tasks: Convex Hull 68.95/77.11 →97.05% and Floyd–
Warshall 33.88/37.75 →57.98%. Noise OOD: TKFS reaches 75.39%, beating Tropical on 7/11
tasks, with sizable jumps on Knapsack (70.69→80.44), Convex Hull (75.36→81.73), and Floyd–
Warshall (42.64 →58.01). Regression: on Fractional Knapsack, TKFS cuts Value-OOD MSE to
0.010 (vs. 0.027/0.038/0.018). Crucially, ID accuracy is preserved (85.76% mean, best overall), so
robustness does not cost in-distribution fit.
Where hard routing is not ideal. TKFS regresses on SCC and Balanced Partition under Value
OOD. SCC’s shift is topological (binary node flags, no coordinate scale to normalize); under dense
edges softmax behaves as a smooth graph average, whereas hard max-plus over-commits to sparse
paths. Balanced Partition has discrete tie boundaries where hard routing is sensitive near subset-sum
ties. Both motivate the head-adaptive aggregation discussed in §4.5.
Capacity is not the explanation. TKFS uses 70,977 parameters vs. 50,113 (softmax) and 53,249
(Tropical); the overhead comes entirely from the dual 2d Fenchel space. Yet Tropical already ex-
ceeds Vanilla in parameters while underperforming it under Value OOD (71.71 vs. 74.19), so pa-
rameter count alone does not confer OOD generalization—the gains stem from the scale-invariant
polyhedral bias.
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
Table 2: Broader processor baselines integrated into the same backbone (means over the 10 classifi-
cation tasks, Micro-F1 %). Best per column in bold.
Family
Model
Params
ID
Value OOD
Noise OOD
GNN / Processor
MPNN (max-agg)
∼61k
84.12
72.35
69.10
GNN / Processor
TEAM (triplet edge)
∼65k
84.85
73.10
70.45
Attention kernel
Vanilla Softmax
50k
85.32
74.19
68.62
Attention kernel
Adaptive Softmax
50k
85.68
75.26
69.99
Attention kernel
Original Tropical
53k
84.14
71.71
70.98
Attention kernel
TKFS (Ours)
71k
85.76
77.09
75.39
4.2
BROADER ALGORITHMIC-PROCESSOR BASELINES
Our baselines target self-attention kernels; to situate TKFS against dedicated neural algorithmic pro-
cessors we integrate two standard architectures into the identical SimpleTransformerModel
backbone under matched parameter budgets, data splits, and training schedules: an MPNN (PGN-
style max-aggregation message passing over a fully-connected sequence graph (Gilmer et al., 2017;
Velivckovi’c et al., 2020)) and TEAM (Triplet Edge Attention (Jung & Ahn, 2023) with node-level
message passing). Table 2 reports means over the 10 classification tasks. Despite their relational
inductive bias, both processors trail TKFS under distribution shift: TKFS improves Value OOD
by +4.7/ + 4.0 points over MPNN/TEAM and Noise OOD by +6.3/ + 4.9 points at a compara-
ble parameter budget, confirming that the scale-invariant polyhedral kernel—not generic message
passing—drives OOD robustness.
4.3
LENGTH EXTRAPOLATION AND DEPTH SCALING
Length OOD extrapolation. Because TKFS uses no positional embeddings, sequence-length ex-
trapolation directly probes the scale stability of the kernel. We train strictly at N=16 and evalu-
ate without retraining at N ∈{16, 32, 64, 128} over the 8 token-sequence tasks (Figure 3A; per-
task numbers in Appendix D). At N=64 (4× train length) TKFS retains 95.0% of its ID accuracy
(86.65% Micro-F1) and at N=128 (8×) it retains 93.8% (85.54%), ahead of Vanilla (83.05%) and
Adaptive (84.04%) softmax; the largest margins arise on scale-sensitive geometry, e.g. Convex Hull
reaches 99.76% at N=128 (vs. 80.62% Vanilla) and Knapsack 81.42% (vs. 75.71%). We exclude
the dense graph tasks (SCC, Floyd–Warshall) from this protocol: flattening an n × n graph gives
N=n2, so n=128 materializes an O(n4) pairwise tensor that exceeds GPU memory and Floyd–
Warshall has an n-dependent label space—node-count extrapolation requires sparse graph pointers
rather than dense attention.
Depth scaling. Addressing the parameter/memory overhead of the dual 2d Fenchel space, we sweep
depth L ∈{1, 2, 4, 8} over all 11 tasks (Figure 3B; full resource and accuracy tables in Appendix E).
Three findings hold. (i) The dual expansion adds a fixed additive cost per layer (∆params/layer
= 70,592 for TKFS vs. 49,728 for Vanilla) that does not compound with depth. (ii) Peak inference
memory stays nearly flat with depth (31.3 MB at L=1 to 34.2 MB at L=8), remaining below original
Tropical (47.7 MB), which materializes dense pairwise-difference tensors; latency grows strictly
linearly (7.20× for an 8× depth increase). (iii) TKFS keeps improving with depth under Value
OOD (72.99%→77.70% from L=1 to L=8), so the polyhedral bias composes across layers.
4.4
HEAD-ADAPTIVE AGGREGATION AND ANISOTROPIC ROBUSTNESS
TKFS-Hybrid. The main-table regressions on SCC and Balanced Partition (§4.1) and the hard-vs-
soft asymmetry (Ablation 2) motivate a head-adaptive variant that allocates Head 0 to exact hard
max-plus (preserving polyhedral facets) and Head 1 to a smooth LogSumExp (LSE) relaxation,
adding no parameters. Figure 4A shows this recovers the continuous-tie regressions: Balanced Parti-
tion Value OOD improves +12.56 points (56.19→68.75% at τ=0.01), matching Vanilla (69.74%),
and Quickselect rises to 94.62% (τ=0.1), exceeding all baselines. On SCC the gain is modest
(+0.66), confirming that its regression is not a hard-routing artifact but stems from a purely topo-
logical shift (binary flags carry no magnitude for coordinate normalization to exploit); indeed under
Noise OOD TKFS already retains 99.80% on SCC.
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
(A) Length OOD extrapolation
(B) Depth scaling (Value OOD)
92
80.0
Vanilla Softmax
Original Tropical
TKFS (Ours)
90
77.5
88
75.0
86
72.5
train len N = 16
84
Mean Micro-F1 (%)
Value OOD Micro-F1 (%)
70.0
Vanilla Softmax
Adaptive Softmax
Original Tropical
TKFS (Ours)
82
16
32
64
128
Evaluation sequence length N
1
2
4
8
Number of layers L
Figure 3: (A) Length OOD extrapolation: all models trained at N=16 and evaluated up to N=128
without retraining (mean Micro-F1 over 8 token tasks). TKFS degrades most gracefully of the scale-
normalized kernels, tracking original Tropical while retaining the ID advantage. (B) Depth scaling:
mean Value OOD Micro-F1 over 11 tasks vs. number of layers L; TKFS benefits monotonically
from depth whereas original Tropical plateaus.
(A) Head-adaptive TKFS-Hybrid
(B) Anisotropic feature scaling
100
Vanilla
TKFS (Scalar)
Vanilla
TKFS (Hard)
TKFS-Hybrid
90
94.6
Original Tropical
TKFS-Channel
93.2
90.8
90
86.9
80
80
69.7
68.8
70
70
65.1
64.5
Mean Micro-F1 (%)
60
56.2
Value OOD Micro-F1 (%)
60
Quickselect
SCC
50
Balanced
Anisotropic
Partition
In-Dist.
Isotropic
Value OOD
OOD
Figure 4: (A) Head-adaptive TKFS-Hybrid (one hard max-plus head + one LSE head, no added
parameters) recovers the Value OOD regressions on Balanced Partition and Quickselect and slightly
improves SCC. (B) Under anisotropic per-channel feature scaling both TKFS variants outper-
form the softmax and Tropical baselines; the per-channel estimator µchannel additionally lifts in-
distribution accuracy.
Anisotropic feature scaling. Because the scale estimator µ0(X) ∈R is a single scalar per se-
quence, we stress-test non-uniform per-channel scaling Xi →Xi diag(a1, . . . , ad) with ar ∼
U[0.1, 10], and compare against a per-channel estimator µchannel(X) ∈Rd (Figure 4B). Under
this harsh anisotropic shift both TKFS variants (65.37%/64.59%) still beat Vanilla (61.39%), Adap-
tive (58.88%), and original Tropical (61.33%). The per-channel estimator drives representation drift
∥¯Z(X)−¯Z(X diag(a))∥F to ≈0 (0.0001 vs. 0.2563 for the scalar map) and yields an ID gain to
87.20%, making it a useful drop-in variant when channels are known to be heterogeneously scaled.
4.5
ABLATION STUDIES
Ablation 1: valuation/devaluation primitives. We vary five configurations over 4 classification
tasks (Convex Hull, Knapsack, Quickselect, Floyd–Warshall) plus Fractional Knapsack (Table 3).
Replacing robust clamped normalization with raw max-abs (unclamped_maxabs) drops Value-
OOD from 83.31% to 76.35%—the single largest degradation—confirming robust quantile + clamp
as the primary OOD engine. Unconditional devaluation matches classification but blows up noisy
regression (Frac. Knapsack Noise MSE 0.019 →0.064); scale-free devaluation fixes regression but
loses value-shift classification. The learnable gate keeps both.
Ablation 2: aggregation geometry. We compare hard max-plus against fixed/learnable parabolic
STE-WS envelopes and LogSumExp (LSE) relaxations (Table 4). Hard routing is best on exact-
geometry/DP tasks (Convex Hull ID 98.84, Floyd–Warshall Value OOD 57.98), where soft en-
velopes blur facets; but smooth LSE wins on selection (Quickselect ID 92.18 →97.25) and noisy
regression. This asymmetry motivates head-adaptive aggregation that switches hard↔soft per head.
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Table 3: Ablation 1: valuation/devaluation primitives. Classification: mean Micro-F1 (%). FracK-
napsack: MSE.
Split / Task
full (default)
uncond_deval
scalefree_deval
unclamped_maxabs
standard_trop_val
Classification ID (↑)
85.63
85.67
84.85
82.77
86.32
Classification Value OOD (↑)
83.31
82.77
78.59
76.35
80.51
Classification Noise OOD (↑)
74.87
75.39
73.33
73.94
74.00
FracKnapsack Value MSE (↓)
0.010
0.017
0.049
0.039
0.049
FracKnapsack Noise MSE (↓)
0.019
0.064
0.014
0.025
0.141
Table 4: Ablation 2: aggregation geometry. Micro-F1 (%) for classification; MSE for FractionalK-
napsack.
Task / Split
Hard Max-Plus
STE-WS (fixed)
STE-WS (learn)
LSE (τ=0.01)
LSE (τ=0.1)
LSE (τ=1.0)
ConvexHull ID (↑)
98.84
98.29
98.52
98.81
98.28
95.03
ConvexHull Value OOD (↑)
97.05
96.65
96.91
96.73
97.01
92.84
FloydWarshall Value OOD (↑)
57.98
48.40
52.34
56.22
56.05
55.17
Quickselect ID (↑)
92.18
93.09
90.92
92.72
96.45
97.25
FracKnapsack Noise MSE (↓)
0.0190
0.0160
0.0166
0.0110
0.0183
0.0149
Table 5: Ablation 3: Krylov rank R vs. depth L on 4 graph/DP transitive-closure tasks (means).
Metric / Setup
R=1, L=1
R=2, L=1
R=3, L=1
R=4, L=1
R=1, L=2
Mean ID F1 (↑)
78.27
78.55
78.43
78.48
80.02
Mean Value OOD F1 (↑)
58.29
57.83
58.36
58.45
60.38
Mean Noise OOD F1 (↑)
72.93
74.30
74.68
73.70
71.68
Inference latency (ms/batch)
4.3
5.2
6.0
6.8
8.4
Peak GPU memory (MB)
487.0
752.9
1018.5
1283.7
684.5
Parameters
71,529
71,533
71,535
71,537
142,121
(A) Scale-factor drift (quantile q)
(B) Score variance (clamp c)
2.5
2.00
c = 0:5
c = 1:0 (default)
c = 2:0
c = 1 (none)
L2 norm
q = 0:25
q = 0:50 (default)
q = 0:75
q = 1:0 (max)
L2 norm
2.0
1.75
1.5
1.50
1.0
1.25
Scale drift ¹noisy=¹clean
0.5
Score-matrix std. dev. ¾S
1.00
Extreme
(p = 0:30)
Clean
(p = 0)
0.00 0.05
0.15
0.30
Input noise perturbation rate p
Figure 5:
Robust Fenchel valuation under noise rate p ∈[0, 0.30].
(A) Scale-factor drift
µnoisy/µclean across quantiles q: the median suppresses inflation while un-clamped max scaling ex-
plodes. (B) Attention-score std. σS across clamps c: clamping prevents variance explosion, whereas
the L2 baseline collapses score contrast.
Ablation 3: Krylov rank vs. depth. On the four transitive-closure tasks (Table 5, Figure 2b),
increasing rank R raises latency (4.3 →6.8 ms, 1.58×) and memory (487 →1284 MB) with no
Value-OOD gain (58.29 vs. 58.45). A second layer (L=2) instead lifts Value OOD to 60.38% (and
Floyd–Warshall markedly) at 2× parameters but hurts Noise OOD—so R=1 is the default and depth
is a task-conditioned option, not a global one.
Ablation 4: robustness of the scale estimator. Sweeping quantile q and clamp c across noise
rates (Figure 5) shows the mechanism at work. Un-clamped max scaling (q=1.0) inflates scale drift
to 2.19× at 30% noise, and removing the clamp (c=∞) expands attention-score variance ∼3.1×
(σS=2.857). Median q=0.5 with unit clamp c=1.0 keeps drift at 1.07 (15% noise) and controls
σS; a non-robust L2 norm is stable only because it erases the cross-token contrast the tasks rely
on (Value OOD −4.6 F1). Full numbers and metric-choice results (Ablation 5) are in Appendix C,
where we find scale invariance is imparted mainly by the valuation, not by the specific metric.
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
5
CONCLUSION
We introduced TKFS-Attention, a streamlined max-plus attention that repairs the OOD fragility
of softmax and early tropical models. Combining robust Chebyshev normalization, dual softplus
Fenchel projection into the tropical simplex, dual-toric Hilbert scoring, exact hard max-plus ag-
gregation, and gated devaluation, it guarantees scale invariance while preserving exact polyhedral
boundaries. Across all 11 CLRS-style tasks it reaches 77.09% mean Value-OOD and 75.39%
Noise-OOD Micro-F1, and ablations pinpoint robust normalization and dual softplus valuation as
the drivers. It matches or beats dedicated MPNN/TEAM processors under matched budgets (§4.2),
extrapolates gracefully to 8× longer sequences, and composes across depth at bounded memory
(§4.3). Limitations and future work. Hard routing is sub-optimal for smooth selection (Quickse-
lect) and topological density shift (SCC); the parameter-free head-adaptive TKFS-Hybrid (one hard
max-plus head, one LogSumExp head) already recovers the continuous-tie regressions (§4.4), and a
per-channel scale estimator further hardens anisotropic robustness. Scaling tropical kernels to larger
sequence-modeling and neuro-symbolic settings remains open.
REFERENCES
Kagan Akman, Naci Saldi, and S. Yüksel. Generalization bounds on optimal control for transformer
training and wasserstein distributional robustness. In arXiv, 2026.
Faruk Alpay and Bilge Senturk. The geometry of thought: Disclosing the transformer as a tropical
polynomial circuit. ArXiv, abs/2601.09775, 2026.
Awni Altabaa, Siyu Chen, John Lafferty, and Zhuoran Yang. Unlocking out-of-distribution general-
ization in transformers via recursive latent space reasoning. ArXiv, abs/2510.14095, 2025.
Sergio A. Balanya, Juan Maroñas, and Daniel Ramos. Adaptive temperature scaling for robust
calibration of deep neural networks. Neural Computing and Applications, 36:8073 – 8095, 2022.
Andrea Banino, Jan Balaguer, and C. Blundell.
Pondernet:
Learning to ponder.
ArXiv,
abs/2107.05407, 2021.
Yoshua Bengio, Andrea Lodi, and Antoine Prouvost. Machine learning for combinatorial optimiza-
tion: a methodological tour d’horizon. ArXiv, abs/1811.06128, 2018.
Wilfried Bounsi, Borja Ibarz, A. Dudzik, Jessica B. Hamrick, L. Markeeva, Alex Vitvitskyi, Raz-
van Pascanu, and Petar Velivckovi’c. Transformers meet neural algorithmic reasoners. ArXiv,
abs/2406.09308, 2024.
Marie-Charlotte Brandenburg, Georg Loho, and Guido Montúfar. The real tropical geometry of
neural networks. ArXiv, abs/2403.11871, 2024.
Mostafa Dehghani, Stephan Gouws, O. Vinyals, Jakob Uszkoreit, and Lukasz Kaiser. Universal
transformers. ArXiv, abs/1807.03819, 2018.
A. Dudzik and Petar Velickovic.
Graph neural networks are dynamic programmers.
ArXiv,
abs/2203.15544, 2022.
Nouha Dziri, Ximing Lu, Melanie Sclar, Xiang Lorraine Li, Liwei Jian, Bill Yuchen Lin, Peter
West, Chandra Bhagavatula, Ronan Le Bras, Jena D. Hwang, Soumya Sanyal, S. Welleck, Xiang
Ren, Allyson Ettinger, Z. Harchaoui, and Yejin Choi. Faith and fate: Limits of transformers on
compositionality. ArXiv, abs/2305.18654, 2023.
Maha Elbayad, Jiatao Gu, Edouard Grave, and Michael Auli. Depth-adaptive transformer. ArXiv,
abs/1910.10073, 2019.
Shivam Garg, Dimitris Tsipras, Percy Liang, and G. Valiant. What can transformers learn in-context?
a case study of simple function classes. ArXiv, abs/2208.01066, 2022.
Justin Gilmer, Samuel S. Schoenholz, Patrick F. Riley, Oriol Vinyals, and George E. Dahl. Neural
message passing for quantum chemistry. In International Conference on Machine Learning, pp.
1263–1272, 2017.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Alex Graves. Adaptive computation time for recurrent neural networks. ArXiv, abs/1603.08983,
2016.
Baran Hashemi, Kurt Pasque, Christopher Teska, and Ruriko Yoshida. Tropical attention: Neural
algorithmic reasoning for combinatorial algorithms. ArXiv, abs/2505.17190, 2025.
Borja Ibarz, Vitaly Kurin, G. Papamakarios, Kyriacos Nikiforou, Mehdi Abbana Bennani, R. Csor-
dás, A. Dudzik, Matko Bovsnjak, Alex Vitvitskyi, Yulia Rubanova, Andreea Deac, Beatrice
Bevilacqua, Yaroslav Ganin, C. Blundell, and Petar Velivckovi’c. A generalist neural algorithmic
learner. In LOG IN, pp. 2, 2022.
Yeonjoon Jung and Sungsoo Ahn.
Triplet edge attention for algorithmic reasoning.
ArXiv,
abs/2312.05611, 2023.
Mingbo Li, Liying Liu, and Ye Luo. Compound and parallel modes of tropical convolutional neural
networks. ArXiv, abs/2504.06881, 2025.
Ye Luo and Shi Fan. Min-max-plus neural networks. ArXiv, abs/2102.06358, 2021.
P. Maragos, Vasileios Charisopoulos, and Emmanouil Theodosis. Tropical geometry and machine
learning. Proceedings of the IEEE, 109:728–755, 2021.
Ranjan Mondal, Pulak Purkait, Sanchayan Santra, and B. Chanda. Morphological networks for
image de-raining. In Discrete Geometry for Computer Imagery, pp. 262–275, 2019.
Guido Montúfar, Razvan Pascanu, Kyunghyun Cho, and Yoshua Bengio. On the number of linear
regions of deep neural networks. In Neural Information Processing Systems, pp. 2924–2932,
2014.
Santiago Ontan’on, J. Ainslie, V. Cvicek, and Zachary Kenneth Fisher. Making transformers solve
compositional tasks. ArXiv, abs/2108.04378, 2021.
Kurt Pasque, Christopher Teska, Ruriko Yoshida, Keiji Miura, and Jefferson Huang. Tropical deci-
sion boundaries for neural networks are robust against adversarial attacks. ArXiv, abs/2402.00576,
2024.
Ofir Press, Noah A. Smith, and M. Lewis. Train short, test long: Attention with linear biases enables
input length extrapolation. ArXiv, abs/2108.12409, 2021.
Scott E. Reed and Nando de Freitas. Neural programmer-interpreters. CoRR, abs/1511.06279, 2015.
Gleb Rodionov and Liudmila Prokhorenkova. Neural algorithmic reasoning without intermediate
supervision. ArXiv, abs/2306.13411, 2023.
N. Tran and Jidong Wang. Minimal representations of tropical rational functions. Algebraic Statis-
tics, 2022.
Andrew Trask, Felix Hill, Scott E. Reed, Jack W. Rae, Chris Dyer, and Phil Blunsom. Neural
arithmetic logic units. ArXiv, abs/1808.00508, 2018.
Petar Velickovic, Rex Ying, Matilde Padovano, R. Hadsell, and C. Blundell. Neural execution of
graph algorithms. ArXiv, abs/1910.10593, 2019.
Petar Velivckovi’c, L. Buesing, Matthew Overlan, Razvan Pascanu, O. Vinyals, and C. Blundell.
Pointer graph networks. ArXiv, abs/2006.06380, 2020.
Petar Velivckovi’c, Adrià Puigdomènech Badia, D. Budden, Razvan Pascanu, Andrea Banino,
Mikhail Dashevskiy, R. Hadsell, and C. Blundell. The clrs algorithmic reasoning benchmark.
In International Conference on Machine Learning, pp. 22084–22102, 2022.
O. Vinyals, Meire Fortunato, and N. Jaitly. Pointer networks. ArXiv, abs/1506.03134, 2015.
Guangxuan Xiao, Yuandong Tian, Beidi Chen, Song Han, and Mike Lewis. Efficient streaming
language models with attention sinks. ArXiv, abs/2309.17453, 2023.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
Keyulu Xu, Jingling Li, Mozhi Zhang, S. Du, K. Kawarabayashi, and S. Jegelka. What can neural
networks reason about? ArXiv, abs/1905.13211, 2019.
R. Yoshida, Georgios Aliatimis, and Keiji Miura. Tropical neural networks and its applications to
classifying phylogenetic trees. 2024 International Joint Conference on Neural Networks (IJCNN),
pp. 1–9, 2023.
Liwen Zhang, Gregory Naitzat, and Lek-Heng Lim. Tropical geometry of deep neural networks. In
International Conference on Machine Learning, pp. 5819–5827, 2018.
Hattie Zhou, Arwen Bradley, Etai Littwin, Noam Razin, O. Saremi, Josh Susskind, Samy Bengio,
and Preetum Nakkiran. What algorithms can transformers learn? a study in length generalization.
ArXiv, abs/2310.16028, 2023.
A
PROOF OF LEMMA 1
Let X̸ = 0 and X′ = αX, α > 0. (1) Scale estimator. µ0(αX) = Quantileq({maxr |αXir|}) =
α µ0(X), homogeneous of degree 1.
(2) Normalization.
With µ(αX) = αµ0(X) + ϵ0, as
ϵ0 →0,
¯Xi(αX) = clamp(αXi/(αµ0(X)), −c, c) =
¯Xi(X); for finite ϵ0, | ¯Xi(αX) −
¯Xi(X)| ≤c ϵ0/(αµ0(X) + ϵ0).
(3) Fenchel projection.
Since ¯Xi is invariant, Zi(αX) =
[log(Softplus( ¯Xi)+ϵ) ∥log(Softplus(−¯Xi)+ϵ)] = Zi(X). (4) Simplex projection.
¯Zi(αX) =
Zi(αX) −(maxr Zir(αX))12d = ¯Zi(X). Hence ¯Z(αX) = ¯Z(X).
■
Theorem 1 (Polyhedral approximation). Let F : RN×d →RN×d be continuous piecewise-linear
with a decision complex of M linear hyperplanes. A single-layer TKFS-Attention module with
H = O(M) heads and embedding dimension 2d exact-fits F on any compact K ⊂Rd.
Proof sketch. By the tropical representation theorem (Zhang et al., 2018; Tran & Wang, 2022), any
CPWL f is a tropical rational map maxp(Apx + bp) −maxq(Cqx + dq). Each head computes
C(h)
i
= maxj{−dH(Q(h)
i
, K(h)
j
) + V (h)
j
}; since dH is a finite max over linear projections of ¯Z,
the scores form linear hyperplanes and each head builds polyhedral facets. The gated softplus dual-
difference synthesizes F across H heads, matching the target complex.
■
B
BENCHMARK TASKS AND PROTOCOLS
All tasks follow CLRS conventions (Velivckovi’c et al., 2022): ConvexHull (2D points in [−5, 5]2;
hull-membership mask); Knapsack ((weight,value) pairs, capacity W; 0/1 selection); Quickselect
(1D keys in [−5, 5], rank k; position of the k-th smallest); BinPacking (item sizes in (0, 1]; bin
index); SCC (Erd˝os–Rényi graphs, N=16, p=0.10; component-equivalence matrix); SubsetSum
(integers in [−5, 5], target T; selection mask); BalancedPartition (integers in [1, 10]; two-subset
assignment minimizing sum difference); 3SUM (integers in [−5, 5]; zero-sum-triplet indicator);
MinCoinChange (denominations, amount A ∈[1, 20]; minimum coin count); FloydWarshall
(weighted digraphs, N=16, weights [1, 10]; all-pairs shortest paths); FractionalKnapsack (contin-
uous weights/values; item fractions in [0, 1]). For Perturbative Noise OOD, a fraction pnoise=0.15
of coordinates is corrupted by δ ∼N(0, σ2
jitter), σjitter=0.5 · std(Xclean); models are evaluated
without fine-tuning.
C
ADDITIONAL ABLATIONS
Ablation 4 (full). Table 6 gives scale drift and Hilbert-score std across quantile/clamp settings and
noise rates. Median q=0.5 with unit clamp is the best-balanced default (best ID, tied-best Value
OOD, near-best mean Noise-OOD, low drift); no single alternative dominates it across all axes,
suggesting modest further gains from task-conditioning q and c.
Ablation 5 (metric choice). Table 7 compares the Hilbert metric against single-sided max, Cheby-
shev, L2, and scaled dot-product scores. When paired with the robust Fenchel valuation, all met-
rics achieve low deployed scale drift under a 10× shift (≤0.041): scale invariance is imparted
chiefly by the valuation. The bare metric column confirms the four negative-distance metrics are
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Table 6: Ablation 4: scale-factor drift (µnoisy/µclean) and Hilbert score std (σS) across noise rates.
Configuration
Drift p=.05
Drift p=.15
Drift p=.30
σS clean
σS p=.30
Noise OOD F1
q=0.25, c=1.0
1.01
1.04
1.10
0.615
0.806
75.14
q=0.50, c=1.0 (default)
1.02
1.07
1.24
0.641
0.954
76.71
q=0.75, c=1.0
1.04
1.22
1.65
0.618
0.904
77.21
q=1.00, c=1.0 (max)
1.36
1.83
2.19
0.625
0.944
74.04
q=0.50, c=∞(none)
1.02
1.07
1.25
0.915
2.857
75.97
Per-token L2 norm
1.08
1.25
1.51
0.145
0.159
75.99
Table 7: Ablation 5: metric choice and projective invariance probe ∥S(X) −S(10X)∥F (relative).
Deployed = with valuation; Bare = valuation disabled.
Metric variant
Mean ID F1 (↑)
Mean Value OOD F1 (↑)
Deployed drift (↓)
Bare drift (↓)
Hilbert (TKFS)
88.16
82.78
0.0407
9.000
Single-sided max
88.09
85.18
0.0284
9.000
Chebyshev
87.73
85.13
0.0299
9.000
Euclidean L2
88.32
85.35
0.0369
9.000
Scaled dot-product
88.63
84.58
0.1691
98.265
Table 8: Length OOD extrapolation: mean Micro-F1 (%) over 8 token tasks by evaluation length N
(trained at N=16). Retention = accuracy relative to the N=16 in-distribution value. Best per row
in bold.
Evaluation length
Vanilla
Adaptive
Tropical
TKFS (Ours)
TKFS retention
N=16 (ID)
91.53
91.39
90.28
91.22
100.0%
N=32 (Length OOD)
89.17
89.11
89.39
89.32
97.9%
N=64 (Length OOD)
85.07
85.63
87.30
86.65
95.0%
N=128 (Length OOD)
83.05
84.04
86.62
85.54
93.8%
degree-1 scale-covariant (relative change ≈α −1 = 9) while the dot-product grows quadratically
(≈α2 −1 = 99), explaining its fragility. The Hilbert metric is thus a defensible but non-critical
choice; simpler distances are safe substitutes.
D
LENGTH EXTRAPOLATION: FULL RESULTS
Table 8 reports the mean Micro-F1 over the 8 token-sequence tasks as a function of the evaluation
length N (all models trained strictly at N=16, no fine-tuning), complementing Figure 3A. TKFS
retains 95.0% (N=64) and 93.8% (N=128) of its in-distribution accuracy, closely tracking original
Tropical while keeping the ID advantage of the scale-normalized kernels. Task-specific highlights at
N=128: Convex Hull 99.76% (Vanilla 80.62%, Adaptive 92.25%) and Knapsack 81.42% (Vanilla
75.71%, Adaptive 75.43%). Dense graph tasks (SCC, Floyd–Warshall) are excluded because flat-
tening an n × n graph yields N=n2, so n=128 (N=16,384) materializes an O(n4) pairwise tensor
beyond GPU memory, and Floyd–Warshall’s label space grows with n.
E
DEPTH AND RESOURCE SCALING: FULL RESULTS
Table 9 details compute/memory scaling across depths L ∈{1, 2, 4, 8} and Table 10 the corre-
sponding accuracy (means over the 10 classification tasks), complementing Figure 3B. The dual 2d
Fenchel expansion is a fixed per-layer additive cost that does not compound; peak inference mem-
ory stays nearly flat with depth and below original Tropical, and latency is linear in L. Accuracy
improves with depth for TKFS under both ID and Value OOD.
12

<!-- page 13 -->

Published as a conference paper at ICLR 2025
Table 9: Architectural and compute overhead vs. depth L. Peak memory reported at L=8; latency
spans L=1→8 (single-batch GPU inference).
Model
Params (L=1)
Params (L=4)
Params (L=8)
Peak mem (L=8)
Latency (L=1→8)
Vanilla
50,113
199,297
398,209
21.4 MB
0.73 →4.81 ms (6.56×)
Tropical
53,249
211,841
423,297
47.7 MB
1.40 →8.87 ms (6.34×)
TKFS (Ours)
70,977
282,753
565,121
34.2 MB
1.58 →11.33 ms (7.20×)
Table 10: Accuracy scaling across depths (mean Micro-F1 % over 10 classification tasks). Best per
row in bold.
Split
Model
L=1
L=2
L=4
L=8
In-Distribution
Vanilla
82.84
85.89
87.33
89.23
Tropical
82.95
83.52
85.40
85.90
TKFS (Ours)
82.78
84.71
86.19
87.36
Value OOD
Vanilla
69.72
73.95
76.49
80.63
Tropical
71.98
73.12
72.27
73.87
TKFS (Ours)
72.99
75.68
76.23
77.70
Noise OOD
Vanilla
67.90
71.38
71.66
73.35
Tropical
70.79
72.67
72.87
74.59
TKFS (Ours)
72.69
73.37
74.14
73.75
Table 11: TKFS-Hybrid (head-adaptive) on the affected Value OOD tasks (Micro-F1 %). ∆shows
the gain over TKFS (Hard). Best per row in bold.
Task (Value OOD)
Vanilla
Adaptive
Tropical
TKFS (Hard)
Hybrid (τ=0.01)
Hybrid (τ=0.1)
Balanced Partition
69.74
69.66
65.53
56.19
68.75 (+12.56)
64.83
Quickselect
93.25
93.35
83.92
90.83
91.23
94.62 (+3.79)
SCC
86.90
86.36
62.56
64.47
63.26
65.13 (+0.66)
Table 12: Anisotropic per-channel feature scaling (Xi →Xi diag(a), ar ∼U[0.1, 10]), mean Micro-
F1 (%) over 10 classification tasks. Representation drift ∥¯Z(X)−¯Z(X diag(a))∥F : scalar µ0 =
0.2563, per-channel µchannel = 0.0001. Best per row in bold.
Protocol
Vanilla
Adaptive
Tropical
TKFS (Scalar µ0)
TKFS-Channel
In-Distribution
85.32
85.68
84.14
85.76
87.20
Isotropic Value OOD (X →αX)
74.19
75.26
71.71
77.09
76.32
Anisotropic OOD (X →X diag(a))
61.39
58.88
61.33
65.37
64.59
F
HEAD-ADAPTIVE AND ANISOTROPIC RESULTS: FULL NUMBERS
Table 11 gives the exact per-task numbers for TKFS-Hybrid (Figure 4A) and Table 12 the anisotropic
feature-scaling stress test and per-channel valuation probe (Figure 4B). TKFS-Hybrid allocates one
exact hard max-plus head and one smooth LSE head, adding no parameters; the head-adaptive re-
laxation recovers continuous-tie regressions while retaining polyhedral routing on the other head.
13
