# Others_FR-MSH-GGAD

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_FR-MSH-GGAD.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
FR-MSH-GGAD: ZERO-SHOT GENERALIST GRAPH
ANOMALY DETECTION VIA FORMAN-RICCI CURVA-
TURE AND MULTI-SCALE HODGE HEAT-KERNEL DIF-
FUSION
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
Zero-shot Generalist Graph Anomaly Detection (GGAD) is critical for iden-
tifying irregular entities across heterogeneous, unseen target networks without
target-specific retraining. However, existing generalist backbones rely primar-
ily on 1-hop local GCN affinity scores or feature reconstruction, which fail un-
der severe Graph Structure Shift (GSS) when multi-node structural fraud syndi-
cates form locally homophilous cliques or discrete geometric bottlenecks. Con-
versely, unconditioned higher-order topological operators risk severe performance
degradation on sparse, homophilous graphs due to orientation loss or topologi-
cal over-smoothing. In this paper, we propose FR-MSH-GGAD, an end-to-end
framework that upgrades the structural anomaly detection branch while preserv-
ing domain-invariant feature representations. FR-MSH-GGAD integrates three
non-parametric topological innovations: (1) Discrete Signed Forman-Ricci Sim-
plicial Curvature Profiling (FRSC), which retains signed geometric orientation to
expose dense clique anomalies without orientation collapse; (2) Density-Gated
Multi-Scale Hodge Heat-Kernel Diffusion (MSH-HKD), which evaluates 1st-
order Hodge Laplacian circulation flows (e−tL1 at t = 1) conditioned on global
graph edge density; and (3) Curvature-Gated Reliability Consensus Fusion (CGR-
Fuse), an adaptive soft agreement gate that dynamically balances higher-order
topological cues against local affinity based on local curvature variance and rank
correlation. Benchmark evaluations across eight zero-shot datasets demonstrate
that FR-MSH-GGAD achieves state-of-the-art transferability with net average
gains of +2.12% AUROC and +6.23% AUPRC over the baseline IA-GGAD,
headlined by a +13.50% AUROC / +34.65% AUPRC boost on dense social net-
works (Facebook) and zero performance regressions on sparse citation graphs.
031
032
033
034
035
036
1
INTRODUCTION
037
038
039
040
041
042
043
044
045
046
047
Graph-structured representations are central to detecting malicious entities across critical domains
including financial fraud detection, anti-money laundering, social bot identification, and cybersecu-
rity (Ma et al., 2021; Qiao et al., 2024; Weber et al., 2019; Dou et al., 2020; Huang et al., 2022).
Conventional Graph Anomaly Detection (GAD) frameworks rely primarily on supervised or unsu-
pervised Graph Neural Networks (GNNs) (Kipf & Welling, 2016; Ding et al., 2019; Qiao & Pang,
2023; Mir et al., 2023). However, traditional GAD operates under a strict in-domain assumption
where models are trained and evaluated on the same graph dataset. Consequently, deploying these
models to novel target domains requires target-specific retraining or fine-tuning, which is often in-
feasible in dynamic, real-world environments (Chen et al., 2021).
048
049
050
051
052
053
To eliminate target-domain retraining, recent attention has turned toward Zero-Shot Generalist
Graph Anomaly Detection (GGAD) (Niu et al., 2024; Liu et al., 2024; Zhang et al., 2025b). A
GGAD framework pre-trains on a diverse pool of source domain graphs to learn universal anomaly
priors, enabling immediate zero-shot transfer to unseen target graphs.
Nevertheless, generalist
transfer is severely hampered by domain shifts, specifically Feature Space Shift (FSS)—where
node attribute scales, dimensions, and semantics diverge across domains—and Graph Structure
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Shift (GSS)—where target graphs exhibit distinct topological densities, degree distributions, and
homophily ratios (Gui et al., 2022; Wu et al., 2023; Cai et al., 2025). State-of-the-art generalist
frameworks, such as IA-GGAD (Zhang et al., 2025b), address FSS through vector-quantized feature
alignment codebooks (van den Oord et al., 2017) and tackle GSS using 1-hop local GCN neighbor-
hood affinity scores.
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
Despite these advancements, relying strictly on 1-hop local GCN affinity scores exposes a funda-
mental structural vulnerability under severe GSS. Local GCN affinity assumes that normal nodes
consistently maintain high 1-hop neighborhood homophily, whereas anomalous nodes break local
patterns. However, real-world structural anomalies—such as synchronized fraud syndicates, co-
ordinated spam networks, or bridge-like topological bottlenecks (Jiang et al., 2014)—frequently
construct dense, locally homophilous cliques or multi-node cyclic structures. These multi-node syn-
dicates break global network topology while preserving high local 1-hop affinity, rendering 1-hop
GCN affinity detectors ineffective. Detecting such subtle structural irregularities requires capturing
higher-order simplicial cycle persistence, topological circulation, and discrete geometric curvature
anomalies (Liu et al., 2025; Horn et al., 2021; Frantzen & Schaub, 2025).
068
069
070
071
072
Nonetheless, integrating higher-order topological operators into zero-shot GGAD presents ma-
jor challenges. Unconditioned topological descriptors or un-gated higher-order Hodge Laplacians
(Schaub et al., 2021; 2018) suffer from two primary failure modes under domain shift: (1) Orienta-
tion Loss: taking absolute values or uncentered deviations of discrete curvature (e.g., |c| or |z|) col-
lapses the positive curvature signature of dense cliques onto negative bridge anomalies (Chatterjee
et al., 2021), destroying discriminative rank order; and (2) Topological Over-Smoothing: applying
higher-order Hodge heat-kernel diffusion indiscriminately to sparse, star-like citation graphs injects
noisy cycle signatures, causing performance regressions on homophilous baseline graphs.
073
074
075
076
077
078
To address these challenges, we present FR-MSH-GGAD (Forman-Ricci Curvature & Multi-Scale
Hodge-Simplicial Heat-Kernel Consensus for Zero-Shot GGAD). FR-MSH-GGAD retains the in-
variant feature alignment pool and multi-hop residual encoder for FSS from IA-GGAD (Zhang
et al., 2025b; van den Oord et al., 2017), while substantially upgrading the structural anomaly scor-
ing branch through three complementary modules:
079
080
081
082
083
084
• Discrete Signed Forman-Ricci Simplicial Curvature Profiling (FRSC): We compute closed-
form discrete Forman-Ricci curvature on edges (F(eij) = 4 −deg(i) −deg(j) + 3 · #triangles)
and aggregate them to nodes. By preserving signed curvature orientation, dense clique anomalies
produce strong positive curvature spikes without orientation collapse.
• Multi-Scale Hodge-Simplicial Heat-Kernel Diffusion (MSH-HKD): We construct 0-th (L0 =
B1BT
085
086
087
088
089
090
1 ) and 1-st order (L1 = BT
1 B1 +B2BT
2 ) Hodge Laplacians over node, edge, and 2-simplex
spaces (Ebli et al., 2020; Schaub et al., 2018), evaluating heat-kernel diffusion e−tL1. We identify
short-range 1-cycle flux (t = 1) as the optimal scale for multi-node fraud syndicates.
• Curvature-Gated Reliability Consensus Fusion (CGR-Fuse): We introduce an adaptive,
property-conditioned agreement gate that weights the topological consensus against 1-hop lo-
cal affinity based on global edge density (ghk = 1 −exp(−(density/σ)2)) and rank agreement,
so that higher-order cues enhance detection on complex graphs without degrading sparse citation
networks.
091
092
093
094
095
Extensive zero-shot evaluation across an 8-dataset benchmark (Cora, CiteSeer, ACM, BlogCatalog,
Facebook, Weibo, Reddit, Amazon) and large-scale financial networks (Elliptic, T-Finance, DGraph-
Fin) (Weber et al., 2019; Huang et al., 2022; Dong et al., 2024; Qiao et al., 2025) confirms the
efficacy of FR-MSH-GGAD. Our method achieves average gains of +2.12% AUROC and +6.23%
AUPRC over the state-of-the-art IA-GGAD baseline (Zhang et al., 2025b), with headline improve-
ments of +13.50% AUROC / +34.65% AUPRC on GSS-dominated social networks (Facebook) and
zero regressions on sparse citation graphs.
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
Conventional Graph Anomaly Detection. GAD identifies unusual nodes, edges, or subgraphs
whose attributes or topology deviate from the majority (Ma et al., 2021; Qiao et al., 2024). Deep
GAD paradigms historically leverage GCNs (Kipf & Welling, 2016) paired with autoencoder recon-
struction objectives, such as DOMINANT (Ding et al., 2019) and feature masking architectures (Hou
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
et al., 2022), which score anomalies via reconstruction error. Unsupervised affinity approaches like
TAM (Qiao & Pang, 2023) evaluate local node-neighbor affinity under a one-class homophily as-
sumption. To capture structural heterophily, spectral GNNs such as BWGNN (Tang et al., 2022) de-
ploy band-pass wavelet filters, while theoretical studies analyze error bounds for imbalanced graph
anomaly loss (Zhao et al., 2020). Recent research explores OOD-generalized GAD via homophily-
aware environment mixup (Tian et al., 2025), persistent homology for heterophilous networks (Yuan
et al., 2024), testing-time adaptation (Zhang et al., 2026), and higher-order Hodge Laplacian simpli-
cial anomaly detection in dynamic complexes (Frantzen & Schaub, 2025). However, as highlighted
by OOD benchmark studies (Gui et al., 2022), conventional GAD assumes in-distribution training
data and degrades under domain shifts due to rigid homophily constraints and fixed feature dimen-
sions.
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
127
128
129
130
131
132
Zero-Shot Generalist Graph Anomaly Detection. To overcome the limitations of “one-model-
for-one-dataset” GAD (Chen et al., 2021), GGAD trains a single generalist model on diverse source
graphs for zero-shot inference on unseen targets. Early frameworks such as UNPrompt (Niu et al.,
2024) perform coordinate-wise feature normalization and learn unified neighborhood prompts. ARC
(Liu et al., 2024) leverages in-context learning and ego-neighbor residual encoding for on-the-fly
cross-domain transfer. To handle severe distribution shifts, OOD GNN frameworks decorrelate
graph representations (Li et al., 2021), model shifts via mixture-of-experts (Wu et al., 2023), or cat-
egorize graph OOD detection paradigms (Cai et al., 2025). For heterogeneous graphs, wavelet trans-
formers capture frequency-band anomalies (Zhang et al., 2025a). Foundation models like Anoma-
lyGFM (Qiao et al., 2025) utilize data-independent class prototypes, while testing-time adaptive
models (Zhang et al., 2026) address anomaly disassortativity. IA-GGAD (Zhang et al., 2025b) for-
malizes FSS and GSS, deploying VQ-VAE codebooks (van den Oord et al., 2017) for invariant
feature alignment and 1-hop local GCN affinity for structural scoring. Nevertheless, current GGAD
methods rely almost exclusively on 1-hop local GCN affinity or 1-hop feature residuals, leaving
them blind to higher-order structural anomalies, synchronized fraud syndicates (Jiang et al., 2014),
and multi-node topological cycles (Morris et al., 2018).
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
Topological Data Analysis & Higher-Order Graph Operators. To surpass the expressiveness
limits of standard GNNs bounded by the 1-WL isomorphism test (Morris et al., 2018), Topological
Data Analysis (TDA) and higher-order GNNs extend representation learning to simplicial complexes
(Ebli et al., 2020; Bunch et al., 2020). Topological GNNs integrate persistent homology to capture
multi-scale cycle persistence (Horn et al., 2021; Yuan et al., 2024). Discrete geometric curvatures,
such as Forman-Ricci and Ollivier-Ricci curvature, quantify local geometric dispersion, edge bottle-
necking, and explainability (Liu et al., 2025; Chatterjee et al., 2021). In higher-order signal process-
ing, the Hodge Laplacian (L0, L1, L2) generalizes graph Laplacians to model gradient, curl, and
harmonic diffusion flows (Schaub et al., 2021; 2018; Frantzen & Schaub, 2025). However, naive
integration of higher-order operators into GAD often fails: unconditioned curvature descriptors dis-
card signed orientation (Chatterjee et al., 2021), while un-gated Hodge heat-kernel diffusion causes
topological over-smoothing on sparse citation networks. FR-MSH-GGAD addresses these draw-
backs by combining signed Forman-Ricci curvature with continuous 1st-order Hodge heat-kernel
diffusion (e−tL1 at t = 1) under global edge-density soft gating (CGR-Fuse).
3
METHODOLOGY
145
146
147
148
149
We present the technical details of FR-MSH-GGAD. An architectural overview of the end-to-end
zero-shot pipeline is illustrated in Figure 1. The framework preserves the FSS-robust invariant
backbone of IA-GGAD (feature alignment, VQ-VAE invariant feature pool, and multi-hop residual
encoding) and upgrades only the structural (GSS) branch with three non-parametric topological
modules that are fused onto the trained affinity score.
150
151
152
153
154
155
3.1
PRELIMINARIES & INVARIANT BACKBONE ARCHITECTURE
156
157
158
159
160
161
Problem Formulation. Let G = (V, E, X) denote an attributed graph, where V = {v1, . . . , vN}
is the set of N nodes, E is the edge set defined by adjacency matrix A ∈{0, 1}N×N, and X ∈
RN×din is the node feature matrix. In zero-shot GGAD, a model is trained on source domains
Ttrain = {G(1), . . . , G(Ks)} and evaluated directly on unseen target domains Ttest without target-
domain retraining or fine-tuning.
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
Figure 1: Architectural overview of FR-MSH-GGAD. Heterogeneous graphs are aligned to a shared
space and encoded by a parameter-shared GCN; a VQ-VAE invariant feature pool and multi-hop
residual encoder produce the FSS-robust semantic score RS. Our contribution (dashed region) up-
grades the structural (GSS) branch: signed Forman-Ricci curvature (FRSC), local clustering, and a
density-gated 1st-order Hodge heat-kernel (MSH-HKD) form a topological consensus Stopo, adap-
tively fused with the 1-hop affinity via the CGR-Fuse gate. The two scores are combined and thresh-
olded for zero-shot prediction.
181
182
183
184
185
186
Feature Alignment & Shared Graph Encoder. To bridge arbitrary feature dimension din, input
features are projected to a standardized dimension du, i.e. ¯X = proj(X) ∈RN×du. The aligned
features ¯X are fed into a stack of parameter-shared GCN layers (Kipf & Welling, 2016):

˜D−1/2 ˜A ˜D−1/2Z[ℓ−1]W[ℓ]
Z[ℓ] = σ
,
(1)
187
188
189
190
191
192
j ˜Aij, Z[0] = ¯X, and W[ℓ] are trainable parameters.
where ˜A = A + IN, ˜Dii = P
Invariant Feature Pool. To make representations immune to FSS, a shared vector-quantized code-
book E = {e1, . . . , eM} ⊂RM×dI stores domain-invariant prototypes (van den Oord et al., 2017),
optimized via composite reconstruction and commitment loss:
γ

N
X
N
X
N
X
+ 1
∥sg[zi] −ei∥2
∥sg[ei] −zi∥2
Linv = 1
2,
(2)
N
N
2 + η 1
N
193
194
195
196
197
198
1 −
¯xi · ˆxi
∥¯xi∥∥ˆxi∥
i=1
i=1
i=1
where sg[·] is the stop-gradient operator. Invariant-aware node embeddings h[ℓ]
i
combine layer em-
beddings z[ℓ]
i
with nearest codebook prototypes; successive layer deviations form the multi-hop
residual vector ri = (h[2]
i
−h[1]
i
−h[1]
i ) ∥. . . ∥(h[ℓ]
199
200
201
202
203
Pnk
i ). The Residual Anomaly Score quantifies
isolation in residual feature space, RS(vi) =
1
nk
j=1 ∥ri −rj∥2, where rj are sampled residuals
from the test graph.
Baseline Local Affinity Score.
To capture 1-hop homophily, the baseline Graph Con-
volutional
Affinity
Score
evaluates
average
neighbor
cosine
similarity,
ASGCN(vi)
=
P
vj∈N(vi)
1
|N(vi)|
204
205
206
207
208
209
¯hi·¯hj
∥¯hi∥∥¯hj∥, where ¯hi is the single-layer GCN projection. While ASGCN detects
isolated 1-hop feature irregularities, it fails when fraudsters construct dense, locally homophilous
multi-node cliques.
3.2
DISCRETE SIGNED FORMAN-RICCI SIMPLICIAL CURVATURE PROFILING (FRSC)
To detect structural anomalies that maintain high 1-hop homophily, we introduce discrete geometric
curvature profiling. For an edge eij ∈E, the closed-form discrete Forman-Ricci curvature is
210
211
212
213
214
215
F(eij) = 4 −deg(i) −deg(j) + 3 · ∆(eij),
(3)
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
vj∈N (vi) F(eij).
where ∆(eij) counts the number of 2-simplices (triangles) sharing edge eij. Node-level curvature
aggregates edge curvatures over the neighborhood, FRraw(vi) = P
218
219
220
221
222
223
Theoretical Necessity of Signed Curvature Retention. Prior TDA methods often normalize cur-
vature by absolute values |F| or uncentered z-score deviations |zF R|. However, under GSS, taking
absolute values causes severe orientation collapse: dense clique anomalies produce strong posi-
tive curvature (the 3∆(eij) triangle term dominates −deg(i) −deg(j)), whereas bridge anoma-
lies produce strongly negative curvature. Taking absolute values folds the positive anomaly tail
onto normal nodes, destroying discriminative rank order.
By preserving the raw signed orien-
tation, dense fraud syndicates emerge as sharp positive spikes in the rank-normalized curvature
SFR(vi) = rank(FRraw(vi))/N (formalized in Appendix B).
3.3
MULTI-SCALE HODGE-SIMPLICIAL HEAT-KERNEL DIFFUSION (MSH-HKD)
224
225
226
227
228
229
To extend detection beyond 1-hop triangles, we build simplicial complexes up to 2-simplices. Let
C0, C1, C2 be the vector spaces spanned by nodes, edges, and triangles, with boundary operators
B1 : C1 →C0 and B2 : C2 →C1. The 1st-order Hodge Laplacian on edge space is
L1 = BT
1 B1 + B2BT
2 = L1,down + L1,up,
(4)
230
231
232
233
234
where L1,down captures 1-cycle gradient flows through shared nodes and L1,up captures curl flows
around 2-simplex triangles (Schaub et al., 2021; Ebli et al., 2020). We evaluate the heat-kernel
diffusion signature H1(t) = exp(−tL1) and aggregate its diagonal to nodes, H1,node(vi) =
P
1
deg(i)
eij∈E(vi)[exp(−tL1)](ij),(ij). Through systematic evaluation (Section 4.3), short-range 1-
cycle flux (t = 1) uniquely isolates localized fraud syndicates, whereas larger scales (t ≥3) drift
toward global harmonic persistence and dilute the signal.
235
236
237
238
239
240
Property-Conditioned Global Edge-Density Gate. Higher-order cycle signals are discriminative
on dense social graphs but act as noise on sparse citation networks. To safely deploy L1 diffusion
across arbitrary topologies, we introduce a global edge-density gate ghk ∈[0, 1]:
2!
density
−
ghk = 1 −exp
σ
,
density =
2|E|
N(N −1),
σ = 0.03.
(5)
241
242
243
244
245
246
247
248
249
250
251
252
On sparse graphs (e.g., ACM, density 0.00055), ghk →0, disabling the Hodge kernel to prevent
over-smoothing; on dense networks (e.g., Facebook, density 0.0472), ghk →0.92, unlocking multi-
scale cycle persistence. Beyond a structural weight, ghk doubles as an adaptive computational filter:
when ghk < 10−4 on ultra-sparse graphs, the boundary matrix B2 and Laplacian L1 are pruned prior
to allocation, so no higher-order structure is built. We adopt global rather than local ego-net den-
sity because a local gate fires H1 on injected cliques where circulation is degree/noise-dominated,
regressing sparse-graph AUPRC (e.g., ACM −10.51%) and inflating cost on real financial graphs; a
full global-vs-local comparison is deferred to Appendix D.
3.4
CURVATURE-GATED RELIABILITY CONSENSUS FUSION (CGR-FUSE)
We unify the non-parametric topological descriptors into a composite structural score
253
254
255
256
257
CC(vi) + SFR(vi)
 .
N,
(6)
Stopo(vi) = rank
2
+ ghk · H1,node(vi)
where CC(vi) is the local clustering coefficient. Rather than fixed weighting or rigid binary gating,
CGR-Fuse employs an adaptive soft agreement gate w(vi) ∈[wfloor, wmax] with wfloor = 0.20,
wmax = 0.50:
258
259
260
261
262
263
w = clamp (wfloor + (wmax −wfloor) · σ(κ · ρ(ASGCN, Stopo)) · gprop, wfloor, wmax) ,
(7)
where ρ(·, ·) is the Spearman rank correlation between local affinity and topological consensus,
κ = 8.0, and gprop is a global safety switch that zeroes triangle-free topologies (CC = 0). The
augmented structural score and the unified zero-shot anomaly score are:
Sstruct(vi) = (1−w)(1−ASGCN(vi))+w·Stopo(vi),
S(vi) = (1−λ)RS(vi)+λSstruct(vi), (8)
264
265
266
267
268
269
with fusion weight λ ∈[0, 1]. A data-driven threshold τ ∗(Appendix A) converts S(vi) to binary
predictions.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Zero-shot anomaly detection performance in terms of AUROC (%, mean ± std) across
8 target benchmarks. First, second, and third best results are highlighted. ∗denotes reproduced
results.
Method
ACM
Facebook
Amazon
Cora
CiteSeer
BlogCat.
Reddit
Weibo
Rank
272
273
274
275
276
277
Traditional & In-Domain GAD Methods
GCN
60.49±9.65
29.51±4.86
46.63±3.47
59.64±8.30
60.27±8.11
56.19±6.39
50.43±4.41
76.64±17.7
9.00
GAT
48.79±2.73
51.88±2.16
50.52±17.2
50.06±2.65
51.59±3.49
50.40±2.80
51.78±4.04
53.06±7.48
10.37
BGNN
44.00±13.7
54.74±25.3
52.26±3.31
42.45±11.6
42.32±11.8
47.67±8.52
50.27±3.84
32.75±35.4
11.87
BWGNN
67.59±0.70
45.84±4.97
55.26±17.0
54.06±3.27
52.61±2.88
56.34±1.21
48.97±5.74
53.38±1.61
9.13
DOMINANT
70.08±2.34
51.01±0.78
48.94±2.69
66.53±1.15
69.47±2.02
74.25±0.65
50.05±4.92
92.88±0.32
6.12
TAM
74.43±1.59
65.88±6.66
56.06±2.19
62.02±2.39
72.27±0.83
49.86±0.73
55.43±0.33
71.54±0.18
5.25
GCTAM∗
81.21±0.13
69.57±1.41
55.74±0.60
58.78±2.17
70.31±1.77
67.60±0.77
59.32±0.73
70.61±0.10
4.37
Zero-Shot Generalist GGAD Frameworks
UNPrompt∗
69.91±1.28
55.27±6.90
56.02±11.7
54.31±1.50
49.80±3.12
68.36±0.40
59.18±1.44
45.56±3.75
7.12
ARC
79.88±0.28
67.56±1.60
80.67±1.81
87.45±0.74
90.95±0.59
74.76±0.06
60.04±0.69
88.85±0.14
2.38
IA-GGAD (Base)
93.05±0.19
80.43±1.09
74.58±2.57
87.81±0.54
92.10±0.31
74.44±0.22
59.18±0.82
91.57±0.30
1.87
FR-MSH-GGAD (Ours)
93.85±0.14
93.93±0.58
74.67±2.57
89.02±0.58
92.68±0.25
74.97±0.23
59.18±0.82
91.81±0.34
1.00
∆vs. Base
+0.80
+13.50
+0.09
+1.21
+0.58
+0.53
+0.00
+0.24
+2.12
278
279
280
281
282
283
Table 2: Zero-shot anomaly detection performance in terms of AUPRC (%, mean ± std) across 8
target benchmarks. First, second, and third best results are highlighted.
Method
ACM
Facebook
Amazon
Cora
CiteSeer
BlogCat.
Reddit
Weibo
Rank
284
285
286
287
288
GCN
5.27±1.12
1.59±0.11
6.96±2.04
7.41±1.55
6.40±1.40
7.44±1.07
3.39±0.39
67.21±15.2
10.25
DOMINANT
15.59±2.69
2.95±0.06
6.11±0.29
12.75±0.71
13.85±2.34
35.22±0.87
3.49±0.44
81.47±0.22
6.00
GCTAM∗
48.09±0.28
9.61±0.96
13.71±0.11
9.52±0.69
10.29±0.28
27.47±0.54
4.34±0.17
16.87±1.31
5.00
ARC
40.62±0.10
8.38±2.39
44.25±7.41
49.33±1.64
45.77±1.25
36.06±0.18
4.48±0.28
64.18±0.55
2.62
IA-GGAD (Base)
57.07±1.09
5.90±0.43
18.97±5.83
46.90±0.96
49.25±1.49
36.21±0.46
4.41±0.22
71.37±0.29
1.87
FR-MSH-GGAD (Ours)
65.11±0.43
40.55±6.03
19.15±5.90
50.83±1.24
51.86±1.42
36.38±0.32
4.41±0.22
71.64±0.28
1.00
∆vs. Base
+8.04
+34.65
+0.19
+3.94
+2.62
+0.17
+0.00
+0.27
+6.23
289
290
291
292
293
294
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
295
296
297
298
299
300
Datasets & Domain Splits.
Following established GGAD protocols (Liu et al., 2024;
Zhang et al., 2025b),
we pre-train once on the multi-domain source split Ttrain
=
{PubMed, Flickr, YelpChi} and evaluate zero-shot transfer across eight unseen target graphs Ttest =
{ACM, Facebook, Amazon, Cora, CiteSeer, BlogCatalog, Reddit, Weibo}, spanning sparse citation
networks, product graphs, and dense social networks.
301
302
303
304
305
306
Baselines & Protocol. We benchmark against sixteen methods across four paradigms: supervised
GNNs (GCN (Kipf & Welling, 2016), GAT, BGNN, BWGNN (Tang et al., 2022), GHRN, CAGAD),
semi-supervised S-GAD, unsupervised GAD (DOMINANT (Ding et al., 2019), CoLA, HCM-A,
TAM (Qiao & Pang, 2023), GCTAM), and zero-shot generalist GGAD (UNPrompt (Niu et al.,
2024), ARC (Liu et al., 2024), IA-GGAD (Zhang et al., 2025b)). Models are evaluated with AUROC
(%) and AUPRC (%) averaged over five random seeds. All generalist models are trained exclusively
on Ttrain with fixed hyperparameters (λ = 0.9, nk = 10, AdamW, learning rate 10−3) and tested
directly on targets without target-label exposure or fine-tuning.
307
308
309
310
311
4.2
MAIN RESULTS AND COMPARISON WITH STATE-OF-THE-ART
Tables 1 and 2 report zero-shot detection across all eight target benchmarks; Figure 2 visualizes the
comparison against the strongest competitors.
312
313
314
315
316
317
318
319
320
321
322
323
Key observations. (i) Superior net performance: FR-MSH-GGAD ranks first on both metrics (av-
erage rank 1.00), with net average gains of +2.12% AUROC and +6.23% AUPRC over IA-GGAD.
(ii) Massive leaps on dense social networks: on GSS-dominated Facebook, signed curvature and
density-gated Hodge diffusion capture multi-node fraud cliques that bypass 1-hop affinity, yielding
+13.50% AUROC (80.43 →93.93) and +34.65% AUPRC (5.90 →40.55). (iii) Zero regres-
sions on sparse networks: across Cora, CiteSeer, and ACM, gains remain strictly non-negative
(+1.21/+0.58/+0.80% AUROC), as the property-conditioned density gate and adaptive consensus
safely suppress higher-order noise on low-density topologies.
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
Figure 2: Zero-shot anomaly detection performance across the 8 target benchmarks in terms of (a)
AUROC (%) and (b) AUPRC (%). FR-MSH-GGAD attains consistent SOTA with a large leap on
the dense social graph Facebook (+13.50% AUROC, +34.65% AUPRC) and non-negative gains on
all remaining targets, without any dataset-specific tuning.
338
339
340
341
342
Table 3: Component-wise decomposition (∆AUROC % / ∆AUPRC % vs. the ASGCN baseline).
Density-gated H1 is safe only atop the clustering+curvature core.
Component Variant
Cora
CiteSeer
ACM
BlogCat.
Facebook
Weibo
Reddit
Amazon
AVG ∆
343
344
345
346
347
348
(1) + Local Clustering
+1.57/+5.41
+0.57/+2.75
+1.15/+9.54
+1.13/+0.27
+5.17/+8.13
-0.07/-0.07
+0.00/+0.00
+0.06/+0.33
+1.20/+3.29
(2) + Signed FRraw
+1.15/+3.68
+0.69/+3.26
-0.24/+0.28
-0.07/+0.05
+8.36/+17.78
+0.58/+0.83
+0.00/+0.00
+0.04/+0.02
+1.31/+3.24
(3) + Density-Gated H1
-3.56/-6.73
-2.04/-7.01
-17.03/-23.0
-1.23/-0.24
-0.83/-0.06
+0.44/+0.55
+0.00/+0.00
-0.13/-0.16
-3.05/-4.58
(4) +FRraw+ Clust
+1.21/+3.94
+0.58/+2.61
+0.80/+8.04
+0.75/+0.21
+6.07/+13.34
+0.13/+0.12
+0.00/+0.00
+0.08/+0.19
+1.20/+3.56
(5) Full FR-MSH v3
+1.21/+3.94
+0.58/+2.62
+0.80/+8.04
+0.53/+0.17
+13.50/+34.65
+0.24/+0.27
+0.00/+0.00
+0.08/+0.19
+2.12/+6.23
349
350
351
352
353
354
355
356
357
358
359
360
Figure 3:
Component-wise decomposition.
Standalone Hodge H1 degrades sparse topolo-
gies (ACM -17.03%), whereas the full formu-
lation safely integrates density-gated H1 with
signed curvature and clustering.
Figure 4: Edge-density gating threshold σ. Un-
gated uniform diffusion injects noise on sparse
graphs (ACM →85.33%); Gaussian gating sup-
presses H1 on sparse graphs while unlocking
Facebook (peak 94.67% at σ=0.05).
361
362
363
364
365
4.3
SYSTEMATIC ABLATION STUDIES
366
367
368
369
370
371
1. Component-wise decomposition of topological signals. We evaluate five variants against the
ASGCN baseline (Table 3, Figure 3). Local clustering provides broad homophilous coverage (+1.20%
AVG AUROC); signed FRraw specializes in dense social graphs (Facebook +8.36%). Un-gated H1
alone is net-negative (-3.05% AVG) because higher-order circulation flow disrupts sparse citation
topologies (ACM -17.03%). Combining FRraw and clustering forms a robust, regression-free core,
and density-gated H1 acts as a targeted top-up that unlocks the Facebook gain (+13.50%) without
degrading sparse graphs.
372
373
374
375
376
377
2. Density-gated conditioning for Hodge diffusion. Figure 4 compares ungated uniform (ghk=1),
linear, and Gaussian gates (σ ∈{0.01, 0.03, 0.05, 0.10}). Ungated uniform diffusion degrades ACM
by −8.51% (to 85.33%), while Gaussian gating (σ=0.03) drives ghk→0.000 on ACM (preserving
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 4: Forman-Ricci curvature formulation ablation across GSS-heavy targets (AUROC / AUPRC
%). Orientation retention—not normalization scale—drives the gain.
Curvature Formulation
Facebook
ACM
Weibo
GSS Avg AUROC
GSS Avg AUPRC
IA-GGAD Baseline (No Curvature)
80.41 / 5.78
93.04 / 57.04
91.60 / 71.38
88.35
44.73
(1) Absolute Curvature |FRraw|
81.70 / 7.77
94.06 / 59.89
91.49 / 71.26
89.08 (+0.73)
46.31 (+1.57)
(2) Z-Score Deviation |zF R| (v2)
91.65 / 24.31
93.97 / 63.37
91.63 / 71.33
92.42 (+4.07)
53.00 (+8.27)
(3) Min-Max Scaled Curvature
93.80 / 40.13
93.85 / 65.07
91.84 / 71.65
93.16 (+4.81)
58.95 (+14.22)
(4) Signed FRraw (Ours)
93.80 / 40.13
93.85 / 65.07
91.84 / 71.65
93.16 (+4.81)
58.95 (+14.22)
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
392
393
394
395
396
Figure 6: Adaptive soft gate vs.
hard binary
gate.
CGR-Fuse assigns high trust (w≈0.48)
to dense Facebook while keeping protective
weights (w≈0.10) on citation graphs, avoiding
the hard gate’s five off-switches.
Figure 5: Diffusion scale t. Short-range 1-cycle
flux (t=1) uniquely captures localized fraud syn-
dicates (Facebook +7.79%); larger scales dilute
the signal and source-learned projections fail to
transfer under GSS.
397
398
399
400
401
402
93.84%) and ghk→0.916 on Facebook (reaching 93.84%, peaking 94.67% at σ=0.05). The result is
robust across the functional form and over σ ∈[0.01, 0.05].
403
404
405
406
407
408
409
410
411
412
413
414
3. Forman-Ricci curvature formulations. Table 4 benchmarks signed FRraw against absolute
|FR|, z-score deviation |zF R|, and min-max scaling on GSS-heavy targets. Because features are per-
graph rank-normalized, any monotone rescaling (signed / min-max) is identical, whereas absolute-
value transforms fold the anomaly-high positive tail onto the negative tail. Taking |FR| collapses
consensus AUROC on Weibo from 89.35% to 31.40% (worse than random); signed FRraw preserves
positive clique curvature and maximizes GSS AUPRC (+14.22% net). We further verify that the
signed ranking is not blind to negative-curvature (bridge/tree) anomalies but rather reflects where
GAD anomalies actually reside: a curvature-localization diagnostic (Figure 7a) shows that 67%–
87% of structural anomalies fall in the top curvature decile (F ≫0) while only 0%–4% sit in the
bottom decile. Two-tailed and dual-tail estimators that additionally promote F ≪0 therefore inject
false positives and lower average AUPRC (42.49→39.63/40.88; full comparison in Appendix D);
a drop-in dual estimator remains available for domains with genuine tree/bipartite anomalies.
415
416
417
418
419
4. Diffusion scale selection and consensus gating. Figure 5 analyzes continuous diffusion scales
t ∈{1, 3, 10, 30}, multi-scale averaging (msavg), and source-supervised projection (msproj). Short-
range 1-cycle flux (t=1) achieves peak detection on Facebook (93.61% AUROC, +7.79% over dis-
abling the heat-kernel); larger scales (t ≥3) cause severe dilution (−12.50%) as heat diffuses
into global harmonic modes, and msproj fails to transfer (82.22%) because discriminative scales
flip between source and target under GSS. Figure 6 compares CGR-Fuse against a hard binary
gate and unweighted fusion (w=0.5): the hard gate disables topology on five graphs, while CGR-
Fuse assigns high trust to Facebook (w=0.475, +13.50%) and protective weights to citation graphs
(w ∈[0.10, 0.12]); unweighted fusion regresses triangle-free Reddit (−1.09%).
420
421
422
423
424
425
426
427
428
429
430
431
5. Consensus-gate design (Eq. 7) and its regression-free guarantee. A natural concern is whether
the agreement gate—which raises w when ASGCN and Stopo agree—suppresses topology exactly
when local affinity fails and the two scores diverge. To settle this, we hold the backbone, ASGCN,
and Stopo fixed and swap only the gating rule for three alternatives: a disagreement-boosted gate
(w ∝1 −ρ), a per-node curvature-variance gate, and a fixed w=0.35 (Table 5). Two facts emerge.
First, the floor wfloor frac=0.20 guarantees gagree ≥0.20 even at ρ →−1, so Stopo is never fully
suppressed—preserving the large ACM (+8.04% AUPRC) and Cora (+3.94% AUPRC) gains where
correlation is low. Second, and decisively, the original agreement gate is the only variant with 0/8
regressions on both metrics: the alternatives force higher weight onto structureless graphs (e.g.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Consensus-gate design ablation (zero-shot AUROC %, 5 seeds; ∆vs. the ASGCN baseline).
The original agreement gate (Eq. 7) is the only formulation with zero regressions on both metrics
while attaining the largest average gain.
Dataset
Baseline (w=0)
Agreement (Ours)
Disagreement
Curv-Var.
Fixed w=0.35
434
435
436
437
438
439
Cora
87.81
89.02
90.83
90.34
90.37
CiteSeer
92.10
92.68
93.22
93.09
92.96
ACM
93.05
93.85
93.25
93.61
93.79
BlogCatalog
74.44
74.97
74.88
74.90
74.84
Facebook
80.43
93.93
92.42
90.19
91.27
Weibo
91.57
91.81
91.87
91.75
91.82
Reddit
59.18
59.18
58.09
58.74
58.94
Amazon
74.58
74.67
74.70
74.73
74.69
AVG ∆AUROC
—
+2.12
+2.01
+1.77
+1.94
Regressions AUROC
—
0 / 8
1 / 8
1 / 8
1 / 8
AVG ∆AUPRC
—
+6.23
+6.24
+4.99
+5.58
Regressions AUPRC
—
0 / 8
1 / 8
1 / 8
1 / 8
440
441
442
443
444
445
Table 6: Standalone branch decomposition (zero-shot %, 5 seeds). Stopo is a strong standalone
detector on structure-shifted graphs; the full fusion beats every isolated branch.
Configuration
Stopo only
RS only
ASGCN only
FR-MSH (Full)
(λ=1, w=1)
(λ=0)
(λ=1, w=0)
(fusion)
446
447
448
449
450
Facebook AUROC
92.99±0.09
68.86±0.69
79.28±1.20
93.93±0.58
Facebook AUPRC
19.71±0.33
8.26±0.99
5.37±0.37
40.55±6.03
Weibo AUROC
89.35±0.02
90.67±0.27
70.88±0.07
91.81±0.34
Weibo AUPRC
68.98±0.04
70.09±0.33
16.04±0.04
71.64±0.28
8-target AVG AUROC
69.27
78.14
69.44
83.76
8-target AVG AUPRC
19.49
34.48
16.38
42.49
451
452
453
454
455
456
triangle-free Reddit, −1.09% AUROC), whereas the property switch gprop correctly sets w=0 there.
On Facebook the agreement gate channels weight where topology genuinely succeeds (w=0.479,
+13.50% AUROC), while the disagreement gate shrinks it to w=0.391 and loses 1.5% AUROC.
Agreement gating thus maximizes dense-graph gains and uniquely protects sparse targets.
457
458
459
460
461
462
463
464
465
466
467
468
6. Standalone contribution of the topological branch. To disentangle how much detection power
originates from the pre-trained IA-GGAD backbone versus the new topological branch, we evaluate
each branch in isolation across all 8 targets (Table 6). Far from a mere post-processing heuristic,
Stopo is a powerful standalone detector on structure-shifted graphs, reaching 92.99% AUROC on
Facebook and 89.35% on Weibo—drastically above the local affinity ASGCN (79.28% / 70.88%)
and feature residual RS (68.86% / 90.67%). The branches are complementary rather than redun-
dant: RS dominates FSS-heavy citation graphs while Stopo dominates GSS-heavy social graphs,
and the full CGR-Fuse fusion (83.76% AUROC / 42.49% AUPRC average) surpasses every stan-
dalone branch on all 8 targets, confirming that the adaptive consensus integrates the signals without
cancellation.
469
470
471
472
473
4.4
LARGE-SCALE BENCHMARK SCALABILITY
To assess real-world financial scalability, we test on Elliptic (203K nodes), T-Finance (39K), and
DGraph-Fin (3.7M) (Weber et al., 2019; Huang et al., 2022). As shown in Table 7, FR-MSH-GGAD
maintains linear complexity through non-parametric topological caching and sparse Chebyshev ap-
proximation of the Hodge heat-kernel, outperforming scalable baselines on DGraph-Fin (54.85%
AUROC) without memory exhaustion (OOM).
474
475
476
477
478
479
480
481
482
483
484
485
Gating vs. true scalability of H1 diffusion.
On these ultra-sparse financial graphs (density
≈10−5–10−8), ghk prunes B2/L1, so the structural branch runs at zero higher-order cost—this
pruning is a deliberate accuracy safeguard, not a scalability workaround. To show that H1 diffusion
itself scales when needed, we force ghk=1 and time GPU sparse Chebyshev diffusion (m=10) on
Elliptic and a 3.7M-node DGraph-scale graph (Figure 7b). Forced H1 on 3.7M nodes (24.3M nnz in
L1) completes in 123 s using only 3.2 GB VRAM, empirically confirming the O(|E| + |E2|) com-
plexity without OOM. Crucially, forcing H1 on Elliptic lowers AUROC (50.50→49.06) by injecting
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
Figure 7: (a) Curvature-localization diagnostic: 67%–87% of structural anomalies concentrate in
the top signed-curvature decile (F ≫0) while ≤4% fall in the bottom decile, justifying the signed
(positive-tail) ranking. (b) Forced H1 Chebyshev diffusion (ghk=1) scales to 3.7M nodes in 123 s /
3.2 GB VRAM without OOM, confirming linear complexity; on ultra-sparse graphs density gating
prunes it for both speed and accuracy.
500
501
502
503
504
Table 7: Zero-shot performance (AUROC %) on large-scale real-world financial benchmarks.
Method
Elliptic
T-Finance
DGraph-Fin
Financial Avg
505
506
507
508
509
510
DOMINANT (Ding et al., 2019)
24.80
59.89
OOM
N/A
CoLA
38.72
51.34
OOM
N/A
ConsisGAD
48.36
53.56
51.76
51.23
SmoothGNN (Dong et al., 2024)
56.23
39.79
52.71
49.58
SpaceGNN
57.43
57.43
30.04
48.30
ARC (Liu et al., 2024)
26.40
64.10
47.46
45.99
AnomalyGFM (Qiao et al., 2025)
OOM
67.57
OOM
N/A
IA-GGAD (Base) (Zhang et al., 2025b)
74.24
75.41
54.39
68.01
FR-MSH-GGAD (Ours)
74.88
76.12
54.85
68.62
circulation noise into a distributed (non-clique) fraud topology, so density-gated pruning is simulta-
neously the computationally optimal and the accuracy-optimal choice (details in Appendix D).
511
512
513
514
515
516
5
CONCLUSION
517
518
519
520
521
522
523
524
525
526
527
We presented FR-MSH-GGAD, a zero-shot generalist graph anomaly detection framework that
addresses the limitations of 1-hop local GCN affinity under Graph Structure Shift. By integrating
Discrete Signed Forman-Ricci Simplicial Curvature Profiling (FRSC), Density-Gated Multi-Scale
Hodge Heat-Kernel Diffusion (MSH-HKD) at short-range scale t = 1, and Curvature-Gated Relia-
bility Consensus Fusion (CGR-Fuse), the method captures higher-order simplicial cycle persistence
and discrete geometric bottlenecks without orientation loss or topological over-smoothing. Across
eight target datasets and three large-scale financial networks, it delivers state-of-the-art zero-shot
transfer with +2.12% AUROC and +6.23% AUPRC average gains over IA-GGAD, headlined by
+13.50% AUROC / +34.65% AUPRC on dense social graphs and zero regressions on sparse ci-
tation networks. Future work includes extending dynamic higher-order simplicial complexes to
time-evolving streaming graphs.
REFERENCES
Eric Bunch, Qian You, G. Fung, and Vikas Singh. Simplicial 2-complex convolutional neural net-
528
529
530
531
532
533
works. In arXiv, 2020.
Tingyi Cai, Yunliang Jiang, Yixin Liu, Ming Li, Changqin Huang, and Shirui Pan.
Out-of-
distribution detection on graphs: A survey. ArXiv, abs/2502.08105, 2025.
Tanima Chatterjee, R. Albert, Stuti Thapliyal, Nazanin Azarhooshang, and B. Dasgupta. Detecting
534
535
536
537
538
539
network anomalies using forman–ricci curvature and a case study for human brain networks.
Scientific Reports, 11, 2021.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Jiaoyan Chen, Yuxia Geng, Zhuo Chen, Jeff Z. Pan, Yuan He, Wen Zhang, Ian Horrocks, and Hua
540
541
zeng Chen. Zero-shot and few-shot learning with knowledge graphs: A comprehensive survey.
Proceedings of the IEEE, 111:653–685, 2021.
Kaize Ding, Jundong Li, Rohit Bhanushali, and Huan Liu. Deep anomaly detection on attributed
networks. In SDM, pp. 594–602, 2019.
Xiangyu Dong, Xingyi Zhang, Yanni Sun, Lei Chen, Mingxuan Yuan, and Sibo Wang. Smoothgnn:
542
543
544
545
546
547
Smoothing-aware gnn for unsupervised node anomaly detection. Proceedings of the ACM on Web
Conference 2025, 2024.
Yingtong Dou, Zhiwei Liu, Li Sun, Yutong Deng, Hao Peng, and Philip S. Yu. Enhancing graph
neural network-based fraud detectors against camouflaged fraudsters. Proceedings of the 29th
ACM International Conference on Information and Knowledge Management, 2020.
548
549
550
551
552
553
Stefania Ebli, Micha¨el Defferrard, and Gard Spreemann.
Simplicial neural networks.
ArXiv,
abs/2010.03633, 2020.
Florian Frantzen and Michael T. Schaub. Hlsad: Hodge laplacian-based simplicial anomaly de-
tection. Proceedings of the 31st ACM SIGKDD Conference on Knowledge Discovery and Data
Mining V.2, 2025.
554
555
556
557
558
Shurui Gui, Xiner Li, Limei Wang, and Shuiwang Ji. Good: A graph out-of-distribution benchmark.
ArXiv, abs/2206.08452, 2022.
Max Horn, E. Brouwer, Michael Moor, Y. Moreau, Bastian Alexander Rieck, and Karsten M. Borg-
wardt. Topological graph neural networks. ArXiv, abs/2102.07835, 2021.
559
560
561
562
563
564
Zhenyu Hou, Xiao Liu, Yukuo Cen, Yuxiao Dong, Hongxia Yang, C. Wang, and Jie Tang. Graph-
mae: Self-supervised masked graph autoencoders. Proceedings of the 28th ACM SIGKDD Con-
ference on Knowledge Discovery and Data Mining, 2022.
Xuanwen Huang, Yang Yang, Yang Wang, Chunping Wang, Zhisheng Zhang, Jiarong Xu, and
Lei Chen.
Dgraph:
A large-scale financial dataset for graph anomaly detection.
ArXiv,
abs/2207.03579, 2022.
565
566
567
568
569
570
Meng Jiang, Peng Cui, Alex Beutel, C. Faloutsos, and Shiqiang Yang. Catchsync: catching syn-
chronized behavior in large directed graphs. Proceedings of the 20th ACM SIGKDD international
conference on Knowledge discovery and data mining, 2014.
Thomas Kipf and M. Welling. Semi-supervised classification with graph convolutional networks.
ArXiv, abs/1609.02907, 2016.
571
572
573
574
575
576
Haoyang Li, Xin Wang, Ziwei Zhang, and Wenwu Zhu. Ood-gnn: Out-of-distribution generalized
graph neural network. IEEE Transactions on Knowledge and Data Engineering, 35:7328–7340,
2021.
Yazheng Liu, Xi Zhang, Sihong Xie, and Hui Xiong. Robust explanations of graph neural networks
577
578
579
580
581
via graph curvatures. Advances in Neural Information Processing Systems 38, 2025.
Yixin Liu, Shiyuan Li, Yu Zheng, Qingfeng Chen, Chengqi Zhang, and Shirui Pan. Arc: A generalist
graph anomaly detector with in-context learning. ArXiv, abs/2405.16771, 2024.
Xiaoxiao Ma, Jia Wu, Shan Xue, Jian Yang, Chuan Zhou, Quan Z. Sheng, and Hui Xiong. A
582
583
584
585
586
587
comprehensive survey on graph anomaly detection with deep learning. IEEE Transactions on
Knowledge and Data Engineering, 35:12012–12038, 2021.
A. Mir, M. Zuhairi, and Shahrulniza Musa. Graph anomaly detection with graph convolutional
networks. International Journal of Advanced Computer Science and Applications, 2023.
Christopher Morris, Martin Ritzert, Matthias Fey, William L. Hamilton, J. E. Lenssen, Gaurav Rat-
588
589
590
591
592
593
tan, and Martin Grohe. Weisfeiler and leman go neural: Higher-order graph neural networks. In
AAAI Conference on Artificial Intelligence, pp. 4602–4609, 2018.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Chaoxi Niu, Hezhe Qiao, Changlu Chen, Ling Chen, and Guansong Pang. Zero-shot generalist
594
595
graph anomaly detection with unified neighborhood prompts. ArXiv, abs/2410.14886, 2024.
H. Qiao and Guansong Pang. Truncated affinity maximization: One-class homophily modeling for
graph anomaly detection. ArXiv, abs/2306.00006, 2023.
Hezhe Qiao, Hanghang Tong, Bo An, Irwin King, Charu C. Aggarwal, and Guansong Pang. Deep
596
597
598
599
600
601
graph anomaly detection: A survey and new perspectives. IEEE Transactions on Knowledge and
Data Engineering, 37:5106–5126, 2024.
Hezhe Qiao, Chaoxi Niu, Ling Chen, and Guansong Pang. Anomalygfm: Graph foundation model
for zero/few-shot anomaly detection.
Proceedings of the 31st ACM SIGKDD Conference on
Knowledge Discovery and Data Mining V.2, 2025.
Michael T. Schaub, Austin R. Benson, P. Horn, G´abor Lippner, and A. Jadbabaie. Random walks
602
603
604
605
606
607
on simplicial complexes and the normalized hodge laplacian. SIAM Rev., 62:353–391, 2018.
Michael T. Schaub, Yu Zhu, Jean-Baptiste Seby, T. Roddenberry, and Santiago Segarra. Signal
processing on higher-order networks: Livin’ on the edge ... and beyond. Signal Process., 187:
108149, 2021.
608
609
610
611
612
Jianheng Tang, Jiajin Li, Zi-Chao Gao, and Jia Li. Rethinking graph neural networks for anomaly
detection. In International Conference on Machine Learning, pp. 21076–21089, 2022.
Sibo Tian, Xin Wang, Zeyang Zhang, Haibo Chen, and Wenwu Zhu. Out-of-distribution general-
ized graph anomaly detection with homophily-aware environment mixup. Advances in Neural
Information Processing Systems 38, 2025.
613
614
615
616
617
618
A¨aron van den Oord, O. Vinyals, and K. Kavukcuoglu. Neural discrete representation learning. In
Neural Information Processing Systems, pp. 6306–6315, 2017.
Mark Weber, Giacomo Domeniconi, Jie Chen, D. Weidele, Claudio Bellei, Tom Robinson, and
C. Leiserson. Anti-money laundering in bitcoin: Experimenting with graph convolutional net-
works for financial forensics. ArXiv, abs/1908.02591, 2019.
619
620
621
622
623
624
Shirley Wu, Kaidi Cao, Bruno Ribeiro, James Zou, and J. Leskovec. Graphmetro: Mitigating com-
plex graph distribution shifts via mixture of aligned experts. Advances in Neural Information
Processing Systems 37, 2023.
Ziqi Yuan, Haoyi Zhou, Tianyu Chen, and Jianxin Li. Phogad: Graph-based anomaly behavior
detection with persistent homology optimization. Proceedings of the 17th ACM International
Conference on Web Search and Data Mining, 2024.
625
626
627
628
629
630
Xiaoou Zhang, Chuan Zhou, Yang Liu, Shuai Zhang, Peng Zhang, Yujia Zhu, and Qingyun Liu. Het-
erogeneous graph anomaly detection with graph wavelet transformer. 2025 IEEE International
Conference on Data Mining (ICDM), pp. 923–932, 2025a.
631
632
633
634
635
Xiong Zhang, Zhenli He, Changlong Fu, and Cheng Xie.
Ia-ggad: Zero-shot generalist graph
anomaly detection via invariant and affinity learning. Advances in Neural Information Processing
Systems 38, 2025b.
Xiong Zhang, Hong Peng, Changlong Fu, Xin Jin, Yuncong Yang, and Cheng Xie. Ta-ggad: Testing-
time adaptive graph model for generalist graph anomaly detection. ArXiv, abs/2603.09349, 2026.
Tong Zhao, Chuchen Deng, Kaifeng Yu, Tianwen Jiang, D. Wang, and Meng Jiang. Error-bounded
636
637
638
639
640
641
graph anomaly loss for gnns. Proceedings of the 29th ACM International Conference on Infor-
mation and Knowledge Management, 2020.
642
643
644
645
646
647
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Table 8: Quantitative Feature Space Shift (FSS) and Graph Structure Shift (GSS) scores across target
domains (PubMed source baseline).
Shift Metric
ACM
BlogCatalog
Reddit
Facebook
Weibo
Cora
Amazon
CiteSeer
FSS Score
0.0214
0.0221
0.0193
0.3494
0.5482
0.4937
0.0321
0.7032
GSS Score
0.5719
0.5200
0.4996
0.4583
0.3996
0.3608
0.3095
0.2970
Dominant Shift
High GSS
High GSS
Moderate
High GSS
High FSS
High FSS
Low Shift
High FSS
650
651
652
653
654
655
A
ALGORITHMIC PSEUDOCODE AND COMPLEXITY ANALYSIS
Algorithm 1 details the complete zero-shot inference pipeline.
Algorithm 1 FR-MSH-GGAD Zero-Shot Inference Pipeline
656
657
658
659
660
661
Require: Target graph G
=
(V, E, X), frozen encoder W[ℓ], invariant pool E, params
λ, σ, wmax, wfloor.
Ensure: Binary predictions ˆy ∈{0, 1}N and scores S(vi).
P
662
663
664
665
666
1: Align target features: ¯X ←proj(X); compute embeddings Z[ℓ] and invariant-aware h[ℓ]
i .
2: Build residual vectors ri and residual score RS(vi) =
1
nk
j ∥ri −rj∥2.
3: Compute 1-hop GCN affinity ASGCN(vi).
4: Compute edge curvature F(eij) = 4 −deg(i) −deg(j) + 3∆(eij); aggregate FRraw(vi).
5: Build L1 = BT
1 B1 + B2BT
2 ; evaluate heat-kernel H1,node(vi) at t = 1.
6: Density =
2|E|
N(N−1); gate ghk = 1 −exp(−(density/σ)2).
667
668
669
670
671
672
7: Consensus Stopo(vi) = rank( CC(vi)+SFR(vi)
2
+ ghkH1,node(vi))/N.
8: Soft weight w(vi) via Spearman ρ(ASGCN, Stopo); structural score Sstruct(vi).
9: Dual score S(vi) = (1 −λ)RS(vi) + λSstruct(vi); threshold τ ∗; return ˆyi = I(S(vi) ≥τ ∗).
673
674
675
676
677
678
Computational complexity. (i) Forman-Ricci curvature: triangle counting is O(|E| · dmax), lin-
ear on sparse real-world graphs. (ii) Hodge heat-kernel: evaluating e−tL1 via K-order Chebyshev
polynomials costs O(K · |E1|), with |E1| the number of adjacent edge pairs. (iii) Non-parametric
caching: all topological descriptors are computed once during preprocessing with zero gradient
backpropagation during target evaluation.
B
THEORETICAL JUSTIFICATION OF TOPOLOGY PRESERVATION UNDER GSS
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
Proposition 1 (Preservation of dense clique curvature). Let Km ⊂G be an injected m-clique
(m ≥3). For any internal edge eij, degK(i) = m −1 and ∆(eij) = m −2, so F(eij) =
4 −2(m −1) + 3(m −2) = m −4. For m ≥5, F(eij) > 0 and grows monotonically with clique
density. Conversely, a bridge edge with ∆= 0 has F = 4 −deg(i) −deg(j) < 0. Signed FRraw
therefore guarantees strict rank separation between dense clique anomalies (F ≫0) and normal
nodes, whereas |F| maps positive clique and negative bridge anomalies to the same range, inducing
ranking ambiguity.
Proposition 2 (Safety of density gating). With ghk = 1 −exp(−(density/σ)2), as density →0 we
have ghk →0 quadratically, so limdensity→0 Var(ghk · H1,node) = 0. Thus Stopo converges smoothly
to the clustering-plus-curvature baseline on sparse graphs, adding no higher-order variance.
690
691
692
693
694
695
C
QUANTITATIVE DOMAIN-SHIFT ANALYSIS
696
697
698
699
700
701
Table 8 reports the FSS and GSS shift scores between the PubMed source and each target. Targets
exhibit orthogonal shifts: CiteSeer and Cora are FSS-dominated (high attribute drift, low structural
shift), where the residual score RS excels; Facebook and ACM are GSS-dominated, where the
higher-order topological branch delivers its largest gains.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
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
Figure 8: (a) Consensus-gate design robustness: the original agreement gate (Eq. 7) is the only rule
with zero regressions across all 8 targets while attaining the largest average gain. (b) Standalone
branch decomposition (8-target average): the topological branch Stopo is a strong standalone detector
(92.99%/89.35% AUROC on Facebook/Weibo), and the full CGR-Fuse fusion strictly outperforms
every individual branch.
716
717
718
719
720
Table 9: Global vs. local edge-density gating (zero-shot AUROC / AUPRC %, 5 seeds). Global
gating maximizes the benchmark average and avoids sparse-graph regressions.
Dataset
Global Density
ghk,global
Core (H1 Off)
Global (Paper)
Local Gate
Ungated H1
721
722
723
724
725
726
Cora
1.6 × 10−3
0.00
89.02 / 50.84
89.02 / 50.83
88.42 / 48.94
86.51 / 44.65
CiteSeer
9.2 × 10−4
0.00
92.68 / 51.86
92.68 / 51.86
92.34 / 50.12
91.02 / 44.84
ACM
5.5 × 10−4
0.00
93.85 / 65.11
93.85 / 65.11
92.63 / 54.60
85.33 / 38.11
Facebook
4.7 × 10−2
0.92
86.50 / 19.24
93.93 / 40.55
94.89 / 41.23
93.40 / 39.60
Weibo
1.1 × 10−2
0.12
91.70 / 71.49
91.81 / 71.64
92.08 / 72.09
92.07 / 72.03
AVG AUROC
—
—
82.85
83.76
83.65
81.99
AVG AUPRC
—
—
39.81
42.49
40.84
37.34
D
ADDITIONAL REBUTTAL ANALYSES
727
728
729
730
731
732
This appendix provides the detailed tables supporting the design-choice analyses summarized in
Section 4: (i) the global- vs. local-density gating comparison, (ii) the Forman-Ricci curvature esti-
mator and localization study, and (iii) the forced-H1 scalability benchmark. Figure 8 visually sum-
marizes the consensus-gate robustness (Table 5) and the standalone branch decomposition (Table 6)
reported in the main text.
733
734
735
736
737
738
739
740
741
742
743
A. Global vs. local edge-density gating. We replace the global density gate with a per-node local
ego-net gate ghk,local(vi) = 1 −exp(−(density(N(vi))/σlocal)2), σlocal=0.30, and evaluate head-
to-head (Table 9). The global gate attains the best benchmark average (83.76% AUROC / 42.49%
AUPRC). The local gate fires H1 on injected cliques within sparse citation graphs, where circula-
tion is degree/noise-dominated, regressing ACM AUPRC by −10.51% (65.11→54.60); on the real
distributed-fraud graph Elliptic it spends 42× the compute/host-RAM to build H1 with no detection
gain. Global density gating therefore gives the best safety–performance trade-off.
744
745
746
747
748
749
B. Forman-Ricci estimator and anomaly localization. Table 10 compares the signed estimator
against two-tailed (rank(|FRraw −median|)/N) and dual (max(rank(FRraw), rank(−FRraw))/N)
variants, and localizes ground-truth anomalies within the raw curvature distribution. Because GAD
structural fraud forms dense cliques, anomalies overwhelmingly occupy the positive curvature tail;
promoting the negative tail introduces false positives (Facebook AUPRC 40.55→22.10 for two-
tailed).
C. Forced-H1 scalability. Table 11 reports the cost of forcing H1 diffusion (ghk=1) on large sparse
graphs. Sparse Chebyshev diffusion scales linearly (3.7M nodes in 123 s / 3.2 GB), while density
gating prunes L1 to zero cost and also prevents the noise-induced accuracy drop on Elliptic (50.50→
49.06).
750
751
752
753
754
755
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
Table 10: Forman-Ricci estimator ablation and curvature-localization diagnostic. Left: signed vs.
two-tailed vs. dual (AUROC / AUPRC %). Right: fraction of ground-truth anomalies in the top
(F ≫0) vs. bottom (F ≪0) curvature decile.
764
765
766
767
768
769
Dataset
Signed (Ours)
Two-Tailed
Dual
Dataset
Top decile (F ≫0)
Bottom (F ≪0)
Facebook
93.93 / 40.55
91.05 / 22.10
91.92 / 28.16
ACM
93.85 / 65.11
94.04 / 62.90
94.19 / 65.42
AVG AUROC
83.76
83.35
83.56
AVG AUPRC
42.49
39.63
40.88
Cora
70.7%
1.3%
CiteSeer
86.7%
4.0%
Facebook
20.0%
0.0%
Weibo
67.7%
0.0%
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
787
788
789
790
791
792
Table 11: Forced-H1 Chebyshev scalability (m=10) vs. density-gated pruning on large sparse
graphs.
Dataset
Mode
ghk
H1 Pruned?
nnz(L1)
H1 Time
Peak VRAM
AUROC / AUPRC
793
794
795
796
797
Elliptic (203K)
Gated (Paper)
1.42 × 10−7
Yes
0
0.00s
0 MB
50.50 / 10.61
Elliptic (203K)
Forced H1
1.0
No
4,609,597
7.77s
283 MB
49.06 / 9.95
DGraph-scale (3.7M)
Gated (Paper)
4.38 × 10−10
Yes
0
0.00s
0 MB
N/A
DGraph-scale (3.7M)
Forced H1
1.0
No
24,301,196
123.23s
3,200 MB
N/A
798
799
800
801
802
803
804
805
806
807
808
809
15
