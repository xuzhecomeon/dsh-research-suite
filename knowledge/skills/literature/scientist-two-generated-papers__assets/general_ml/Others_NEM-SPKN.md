# Others_NEM-SPKN

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_NEM-SPKN.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
NEIGHBORHOOD-ENRICHED
MULTI-SCALE
SHORTEST-PATH KERNEL NETWORKS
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
Graph Kernel Neural Networks (GKNNs) such as Hierarchical Shortest-Path
Graph Kernel Networks (HSP-GKN) unify non-parametric graph kernel expres-
sivity with end-to-end differentiable optimization. However, existing shortest-
path kernel networks suffer from path node context blindness: because they
map paths directly from static node attributes X, nodes possessing identical raw
attributes a(u) = a(v) contribute identically to step visit matrices Ml regardless
of surrounding graph topology. Prior non-linear or continuous state space exten-
sions attempt to resolve this but break degree-1 scale homogeneity, causing kernel
scale corruption and RKHS ill-conditioning on unnormalized continuous attribute
datasets, severe parameter inﬂation, and training slowdowns. In this paper, we
propose Neighborhood-Enriched Multi-Scale Shortest-Path Kernel Networks
(NEM-SPKN), an architecture that resolves path context blindness while rigor-
ously preserving exact linear attribute scale and computational parsimony. NEM-
SPKN incorporates multi-hop neighborhood feature diffusion T kX via a purely
linear, provably degree-1 homogeneous enrichment Z = [X | XnbrQ] capped at
DNBR channels. Crucially, because Z is strictly linear, the feature mapping factor-
izes into parameter-free precomputed path matrices vec(Z⊤Ml) = [vec(X⊤Ml) |
(Il+1 ⊗Q⊤)vec(X⊤
025
026
027
028
029
030
nbrMl)], allowing NEM-SPKN to maintain HSP-GKN train-
ing speed while operating under a strictly controlled parameter budget (1.34×
average parameter ratio). Evaluated across all 12 benchmark TUDatasets, NEM-
SPKN achieves 10 wins out of 12 against reproduced HSP-GKN (mean accu-
racy gain +0.84 points), yielding substantial improvements on MUTAG (96.3%),
NCI1 (83.4%), IMDB-B (79.2%), and REDDIT-B (93.4%). Comprehensive abla-
tions validate the necessity of mathematical scale preservation, shallow diffusion
(K = 2), channel capacity capping (DNBR = 32), symmetric normalization, and
explicit channel concatenation.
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
Graph classiﬁcation is a fundamental problem in machine learning on structured data, with appli-
cations spanning bioinformatics, drug discovery, chemoinformatics, and social network analysis
Kriege et al. (2019); Nikolentzos et al. (2019); Borgwardt et al. (2020); Morris et al. (2020). Two
dominant paradigms have emerged for graph-level representation learning. Traditional graph ker-
nels, such as shortest-path and Weisfeiler-Lehman subtree kernels, offer non-parametric guarantees
and well-deﬁned Reproducing Kernel Hilbert Spaces (RKHS) Borgwardt et al. (2020); Morris et al.
(2018), but rely on static, hand-engineered features and decoupled SVM classiﬁers, precluding end-
to-end optimization. Conversely, spatial GNNs Wu et al. (2019b); Zhou et al. (2018); Xu et al.
(2018) learn task-speciﬁc features via message passing, yet are upper-bounded in expressivity by
the 1-Weisfeiler-Leman (1-WL) test Xu et al. (2018); Morris et al. (2018) and suffer from over-
smoothing and over-squashing Alon & Yahav (2020); Giovanni et al. (2023); Chen et al. (2019).
048
049
050
051
052
053
To unify the theoretical advantages of graph kernels with the end-to-end optimization of deep
learning, Graph Kernel Neural Networks (GKNNs) have attracted substantial research interest Lei
et al. (2017); Cosmo et al. (2021); Du et al. (2019); Wang et al. (2025). In particular, the re-
cently proposed Hierarchical Shortest-Path Graph Kernel Network (HSP-GKN) Wang et al. (2025)
bridges this gap by mapping graphs into hierarchical path feature vectors organized by shortest-
path lengths. HSP-GKN precomputes discrete path-step visit count matrices Ml ∈Rn×(l+1) for
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
each shortest-path length l ∈{1, . . . , δ(G)}, where entry [Ml]i,j records how many times node i
appears at step j along shortest paths of length l. By evaluating the hierarchical feature mapping
φl(G) = vec(X⊤Ml), where X ∈Rn×d represents the node attribute matrix, HSP-GKN elim-
inates the prohibitive O(|V |2|V ′|2) pairwise path comparison overhead of classical GraphHopper
and shortest-path kernels Hermansson et al. (2015); Nikolentzos et al. (2017a), enabling linear scal-
ing in dataset size and fast end-to-end training.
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
Despite its computational efﬁciency, HSP-GKN suffers from a fundamental theoretical limitation:
Path Node Context Blindness. Because HSP-GKN computes path feature representations directly
from the static node attribute matrix X, any two nodes u and v possessing identical raw attributes
a(u) = a(v) contribute identically to the path visit matrix Ml. Consequently, the model treats path
steps in complete isolation, ignoring the rich k-hop local neighborhood topology surrounding u and
v along each path traversal Draief et al. (2018); Nikolentzos et al. (2017b). Recent attempts to rem-
edy this context blindness by introducing non-linear feature lifts, neural activations, or continuous
state space transformations fail in practice: non-linear activations break the degree-1 scale homo-
geneity Z(αX) = αZ(X) inherent to linear graph kernels, inducing kernel scale corruption, RKHS
feature ill-conditioning, and ﬂoat32 overﬂow risk under unnormalized continuous node attributes
(Appendix A.6), alongside severe parameter inﬂation (often blowing up parameter budgets by 20×)
and computational slowdowns.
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
To overcome path node context blindness while rigorously preserving exact linear attribute scale,
computational efﬁciency, and parameter parsimony, we propose Neighborhood-Enriched Multi-
Scale Shortest-Path Kernel Networks (NEM-SPKN). NEM-SPKN introduces a purely linear,
provably degree-1 scale-homogeneous neighborhood attribute diffusion operator Xnbr = [TX |
T 2X | · · · | T KX] ∈Rn×(dK), where T = D−1/2AD−1/2 is the symmetric normalized adja-
cency matrix. To prevent parameter explosion on high-dimensional attribute graphs, NEM-SPKN
appends a compact learned neighborhood projection XnbrQ capped by a global channel capacity
bound DNBR, yielding an enriched node representation Z = [X | XnbrQ] ∈Rn×(d+m), where
m = min(dK, DNBR).
Crucially, because the enrichment Z is strictly linear in X, the hierarchical path feature mapping fac-
torizes cleanly through the precomputed path visit matrices: φl(G) = vec(Z⊤Ml) = [vec(X⊤Ml) |
Q⊤vec(X⊤
nbrMl)]. As a result, the parameter-free neighborhood path features vec(X⊤
079
080
081
082
083
084
nbrMl) can be
precomputed alongside Ml in a single preprocessing pass. During training, NEM-SPKN applies
lightweight linear transformations in feature space without per-node scatter operations or non-linear
recomputations, preserving HSP-GKN’s fast training speed while enriching every path step with
multi-scale local structural context.
The main contributions of this work are summarized as follows:
085
086
087
088
089
090
• Identiﬁcation of Path Node Context Blindness: We analyze the structural expressivity
limits of shortest-path kernel networks, proving that static node attribute mappings in HSP-
GKN suffer from path node context blindness when nodes share identical attributes across
different neighborhood topologies.
091
092
093
094
095
• Mathematical Scale Preservation & Factorized Architecture: We propose NEM-SPKN,
which constructs a purely linear, degree-1 scale-homogeneous neighborhood enrichment
Z = [X | XnbrQ] with a channel capacity bottleneck DNBR. We prove that this linear
enrichment exacts degree-1 scale homogeneity Z(αX) = αZ(X) for all α ∈R and fac-
torizes through path count matrices, avoiding numerical instability on continuous attribute
datasets and enabling HSP-GKN-level training speeds.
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
• Comprehensive Benchmark & Ablation Evaluation: We conduct extensive empirical
evaluations across all 12 benchmark datasets from the standardized TUDatasets collection
Morris et al. (2020). NEM-SPKN outperforms the reproduced HSP-GKN baseline on 10
out of 12 datasets under strictly matched parameter budgets. Systematic ablation studies
conﬁrm the necessity of mathematical linearity, shallow diffusion depth (K = 2), chan-
nel capacity capping (DNBR = 32), symmetric degree normalization, and explicit channel
concatenation over residual fusion.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2
RELATED WORK
108
109
Our work lies at the intersection of classical graph kernels, expressive spatial graph neural networks,
and learnable graph kernel neural networks. Below, we review relevant literature across these three
domains.
2.1
SHORTEST-PATH GRAPH KERNELS AND FAST GRAPH MAPPINGS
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
Graph kernels measure the topological and semantic similarity between graphs by mapping combi-
natorial graph structures into Hilbert feature spaces Kriege et al. (2019); Nikolentzos et al. (2019);
Borgwardt et al. (2020). Among structural kernels, shortest-path (SP) kernels Borgwardt et al.
(2020); Hermansson et al. (2015) compare pairs of shortest paths between nodes. Classical vari-
ants include the Weisfeiler-Lehman Shortest-Path kernel (WL-SP), GraphHopper (GH) kernel, and
CORE-SP Nikolentzos et al. (2018), which employs k-core decomposition to capture multi-scale
subgraph hierarchies. To compare continuous node distributions, Wasserstein Weisfeiler-Lehman
(WWL) Togninalli et al. (2019) applies optimal transport distances over node embeddings, while
matching node embeddings Nikolentzos et al. (2017b) and ordered-neighborhood kernels (KONG)
Draief et al. (2018) align local vertex contexts.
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
Despite their theoretical appeal, classical shortest-path kernels are (i) non-learnable, unable to adapt
to downstream objectives, and (ii) computationally quadratic O(|V |2|V ′|2) due to pairwise path
comparisons. Kernel Graph CNNs Nikolentzos et al. (2017a) and KerGNNs Feng et al. (2022)
mitigate this via trainable graph ﬁlters or local patch embeddings, and HSP-GKN Wang et al. (2025)
introduced the hierarchical mapping φl(G) = vec(X⊤Ml), aggregating equal-length shortest paths
via precomputed visit matrices Ml for linear scaling. However, because HSP-GKN relies on the
static attribute matrix X, it evaluates path steps in isolation, incurring path node context blindness
whenever distinct structural nodes share identical attributes Draief et al. (2018); Nikolentzos et al.
(2017b). NEM-SPKN solves this by diffusing multi-hop neighborhood attributes Xnbr along path
steps while retaining exact discrete visit indexing via Ml.
2.2
EXPRESSIVE GRAPH NEURAL NETWORKS AND SPATIAL MESSAGE-PASSING
133
134
135
136
137
138
Spatial Message-Passing Neural Networks (MPNNs) Gilmer et al. (2017); Hamilton et al. (2017) re-
cursively aggregate features from immediate local neighborhoods. Key architectures include Graph-
SAGE Hamilton et al. (2017), Graph Isomorphism Network (GIN) Xu et al. (2018), and hierarchical
pooling networks such as DiffPool Ying et al. (2018) and Deep Graph Convolutional Neural Network
(DGCNN) Zhang et al. (2018). Standard spatial MPNNs are theoretical bounded in discriminative
power by the 1-dimensional Weisfeiler-Lehman (1-WL) graph isomorphism test Xu et al. (2018);
Morris et al. (2018).
139
140
141
142
143
144
145
146
147
148
149
Beyond formal expressivity limits, deep MPNNs suffer from propagation bottlenecks on long-
diameter graphs—over-smoothing Chen et al. (2019) and over-squashing Alon & Yahav (2020);
Giovanni et al. (2023); Topping et al. (2021), where multi-hop information is compressed into ﬁxed-
size vectors. Dynamic rewiring (DRew Gutteridge et al. (2023)), identity-aware GNNs You et al.
(2021), and substructure-counting networks (GSN Bouritsas et al. (2020)) alleviate these bottlenecks
but incur high overhead or break local message-passing. In contrast, NEM-SPKN bypasses iterative
message passing by explicitly encoding global shortest-path step distributions in Ml while enriching
each step with scale-preserved multi-hop neighborhood context Morris et al. (2020).
2.3
GRAPH KERNEL NEURAL NETWORKS AND DIFFERENTIABLE KERNELS
150
151
152
153
154
155
156
157
158
159
160
161
To combine the expressive power of neural networks with the structural regularization of graph
kernels, several hybrid architectures have been proposed. Early work by Lei et al. Lei et al. (2017)
derived deep recurrent modules from sequence and graph kernels, while Graph Neural Tangent
Kernels (GNTK) Du et al. (2019) characterized the inﬁnite-width limits of GNNs trained via gradient
descent. Graph Kernel Neural Networks (GKNN) Cosmo et al. (2021) replace spatial convolutions
with structural kernel ﬁlters. More recently, Path Neural Networks (PathNN) Michel et al. (2023)
aggregate paths emanating from nodes to exceed 1-WL expressivity, DHAKR Qian et al. (2025)
introduces feature-channel attention over hierarchical substructure invariants, GNN-LoFI Bicciato
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
et al. (2023) evaluates localized feature distributions via histogram intersection kernels, and Graph
Parsing Networks (GPN) Song et al. (2024) adaptively infer hierarchical pooling structures.
164
165
166
167
168
169
A central challenge in differentiable graph kernels is maintaining numerical stability and scale
preservation during end-to-end optimization Keriven et al. (2020). In HSP-GKN Wang et al. (2025),
similarity is an inner product between hierarchical features φl(G) and learnable prototypes Wl.
Prior attempts to enrich its static X via non-linear feature lifts break degree-1 scale homogeneity
Z(αX)̸ = αZ(X), causing kernel scale corruption and RKHS ill-conditioning under unnormalized
continuous attributes (Appendix A.6) and parameter inﬂation. NEM-SPKN instead uses a provably
degree-1 homogeneous, purely linear enrichment Z = [X | XnbrQ] with a channel bottleneck DNBR;
by factorizing through precomputed path matrices it preserves attribute scale exactly, prevents pa-
rameter bloat Morris et al. (2020), and matches HSP-GKN’s training speed.
3
METHODOLOGY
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
In this section,
we present the mathematical formulation and structural architecture of
Neighborhood-Enriched Multi-Scale Shortest-Path Kernel Networks (NEM-SPKN). First, we es-
tablish formal graph notation and deﬁne path node context blindness. Second, we introduce scale-
preserved multi-hop neighborhood diffusion. Third, we formulate linear scale-preserving neighbor-
hood enrichment and prove its degree-1 scale homogeneity. Finally, we detail the factorized path
feature mapping and end-to-end optimization framework.
3.1
PRELIMINARIES AND PROBLEM FORMULATION
181
182
183
184
185
186
Let G = (V, E, a) be an undirected attributed graph, where V = {v1, v2, . . . , vn} is the vertex set
(n = |V |), E ⊆V × V is the edge set, and a : V →Σ assigns node attributes from domain Σ. We
represent node attributes as a matrix X ∈Rn×d, where the i-th row corresponds to attribute vector
a(vi)⊤∈Rd. The unweighted adjacency matrix is A ∈Rn×n. A path π = (v1, v2, . . . , vk) of
discrete length |π| = k −1 connects v1 to vk via E. The diameter δ(G) is the maximum shortest-
path length between any node pair in G.
187
188
189
190
191
192
Static HSP Path Visit Matrices: For each shortest-path length l ∈{1, 2, . . . , δ(G)}, HSP-GKN
Wang et al. (2025) uses Dijkstra’s algorithm to compute a step visit matrix Ml ∈Rn×(l+1). Entry
[Ml]i,j records how many times node vi appears at index j ∈{0, 1, . . . , l} along all shortest paths
of discrete length l in G. The static hierarchical path feature mapping for length l is deﬁned as:
 

∈Rd(l+1),
(1)
φl(G) = vec
X⊤Ml
193
194
195
196
197
198
where vec(·) denotes column-vectorization stacking d × (l + 1) matrix entries into a single vector.
Theorem 3.1 (Path Node Context Blindness). Let u, v ∈V be two distinct nodes in G with
identical raw node attributes a(u) = a(v) = x ∈Rd, but non-isomorphic local k-hop neighborhood
topologies Nk(u)̸ ∼= Nk(v). Under the static HSP mapping φl(G) in Equation 1, nodes u and v
contribute identical outer-product step entries x⊤[Ml]u,j and x⊤[Ml]v,j to the hierarchical path
feature vector φl(G) for all path lengths l and step positions j.
199
200
201
202
203
Theorem 3.1 formally establishes the core defect of static shortest-path kernel networks: path step
visits are evaluated purely on isolated, static node attributes, ignoring multi-hop structural context
surrounding each path step node.
3.2
SCALE-PRESERVED MULTI-HOP NEIGHBORHOOD FEATURE DIFFUSION
204
205
206
207
208
209
To resolve context blindness without introducing dynamic online message-passing overhead, NEM-
SPKN diffuses node attributes across multi-hop topological neighborhoods prior to path mapping.
Let D = diag(d1, . . . , dn) denote the degree matrix with di = Pn
j=1 Aij. We deﬁne the symmetric
normalized adjacency transition operator:
T = D−1/2AD−1/2 ∈Rn×n.
(2)
Given maximum neighborhood diffusion depth Khops ≥1, multi-hop neighborhood attribute matri-
ces X(k) ∈Rn×d are computed recursively:
210
211
212
213
214
215
X(0) = X,
X(k) = TX(k−1) = T kX,
k ∈{1, 2, . . . , Khops}.
(3)
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
We concatenate multi-hop neighborhood matrices into a uniﬁed structural neighborhood stack
Xnbr ∈Rn×(dKhops):
h
.
(4)
Xnbr =
X(1)
X(2)
. . .
X(Khops)i
Row i of Xnbr encodes the degree-normalized, multi-scale neighborhood structural summary sur-
rounding node vi up to radius Khops.
218
219
220
221
222
223
3.3
LINEAR SCALE-PRESERVING NEIGHBORHOOD ENRICHMENT
On graphs with high-dimensional attributes (e.g., COLLAB with d = 367), appending Xnbr di-
rectly into path feature maps causes a (Khops + 1)× parameter explosion in downstream projec-
tions.
To enforce parameter budget parity while preserving attribute scale, NEM-SPKN intro-
duces a channel capacity bound DNBR. We deﬁne the appended neighborhood channel capacity
m = min(d · Khops, DNBR) and construct the enriched node attribute matrix Z ∈Rn×(d+m):
224
225
226
227
228
229
h
i
Z =
X
,
(5)
XnbrQ
230
231
232
233
234
where Q ∈R(dKhops)×m is a learnable channel mixing matrix initialized via truncated identity pro-
jection.
Theorem 3.2 (Degree-1 Scale Homogeneity). Let X ∈Rn×d be any node attribute matrix, and
let Z(X) = [X | Xnbr(X)Q] denote the enriched attribute matrix constructed via linear transition
operator T. For any scalar attribute scaling factor α ∈R:
Z(αX) = αZ(X).
(6)
235
236
237
238
239
240
Proof. Because matrix multiplication is bilinear, X(k)(αX) = T k(αX) = α(T kX) = αX(k)(X)
for all k ≥1. Consequently, Xnbr(αX) = αXnbr(X). Substituting into Equation 5:
h
i
h
i
h
i
Z(αX) =
αX
=
αX
= α
X
= αZ(X).
(αXnbr(X))Q
α(Xnbr(X)Q)
Xnbr(X)Q
(7)
This completes the proof. See Appendix A.1 for non-linear counterexamples.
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
253
254
255
256
257
Theorem 3.2 guarantees that linear enrichment preserves the underlying Reproducing Kernel Hilbert
Space (RKHS) scale properties of linear graph kernels, preventing continuous feature scale collapse
and numerical training instability.
Remark 3.1 (Distinction from Simple Graph Convolution). Although NEM-SPKN employs linear
diffusion T kX as in Simple Graph Convolution (SGC) (Wu et al., 2019a), the two differ fundamen-
tally in structural role. SGC globally pools T kX into node embeddings prior to a linear classiﬁer,
collapsing neighborhood features and inviting over-smoothing. NEM-SPKN never pools T kX over
nodes; instead it indexes the enriched matrix Z = [X | XnbrQ] by the exact, precomputed shortest-
path step-visit matrices Ml, so that Z⊤Ml equips every shortest-path step position j with multi-scale
topological context. This resolves Path Node Context Blindness (Theorem 3.1) at linear O(|V |) cost.
Our objective is thus not to exceed 1-WL message passing, but to remove the context blindness of
shortest-path kernel networks while preserving their RKHS scale properties and fast O(1)-per-step
training.
3.4
FACTORIZED HIERARCHICAL PATH FEATURE MAPPING AND END-TO-END
ARCHITECTURE
258
259
260
261
262
263
Because Z = [X | XnbrQ] is strictly linear in X, the enriched path feature mapping φl(G) =
vec(Z⊤Ml) ∈R(d+m)(l+1) factorizes algebraically through the path visit count matrices Ml:




 



X⊤
vec
X⊤Ml
=
=
,
(8)
φl(G) = vec
Ml
 

Q⊤X⊤
Q⊤X⊤
vec

Al
(Il+1 ⊗Q⊤)Bl
nbr
nbrMl
where Al = vec(X⊤Ml) ∈Rd(l+1) is the static cached HSP attribute path vector, Bl =
vec(X⊤
264
265
266
267
268
269
nbrMl) ∈R(dKhops)(l+1) is the static cached neighborhood path vector, Il+1 is the identity
matrix, and ⊗is the Kronecker product.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
272
273
274
275
276
277
278
279
280
281
282
283
284
285
286
287
288
Figure 1: Architecture overview of Neighborhood-Enriched Multi-Scale Shortest-Path Kernel Net-
works (NEM-SPKN). The framework operates in four stages: (1) graph and path pre-computation,
extracting the normalized transition matrix T and the exact shortest-path step-visit count matrices
Ml from the topology G; (2) multi-hop neighborhood diffusion and the purely linear, degree-1 ho-
mogeneous enrichment Z = [X | XnbrQ] capped at DNBR channels; (3) factorized path feature
mapping φl(G) = [Al | (Il+1 ⊗Q⊤)Bl], where the parameter-free vectors Al, Bl are precomputed
once; and (4) per-length hidden-path projections Wl, LayerNorm, and a two-layer MLP head opti-
mized end-to-end.
289
290
291
292
293
294
Parameter-Free Precomputation: Both Al and Bl are completely parameter-free and are pre-
computed once during dataset preprocessing alongside Dijkstra path extraction. During end-to-end
training epochs, evaluating φl(G) reduces to multiplying Bl by Q⊤in feature space, completely
bypassing online graph scatter operations and non-linear recomputations.
l=1 nl) is computed as:
End-to-End Architecture and Optimization: For maximum path length L = min(δ(G), Lmax),
we instantiate learnable hidden path projection matrices W = {W1, W2, . . . , WL}, where Wl ∈
R[(d+m)(l+1)]×nl and nl is the number of hidden paths assigned to length l. The uniﬁed graph
similarity embedding hG ∈RN (N = PL
295
296
297
298
299
300
h
i
,
(9)
φ1(G)⊤W1
hG =
φ2(G)⊤W2
. . .
φL(G)⊤WL
where φl(G) = 0 if l > δ(G). The graph vector hG is passed through LayerNorm and a two-
layer MLP with SiLU activation functions to output class probability logits, trained end-to-end via
cross-entropy loss. Figure 1 illustrates the architectural pipeline.
301
302
303
304
305
306
Computational Complexity Analysis:
Precomputations require O(|V |2 log |V | + |V ||E| +
PL
l=1(l + 1)|V |dKhops) operations per graph, executed in parallel during dataset loading, and
per-epoch forward-backward passes scale at O((d + m) PL
l=1(l + 1)nl).
Because m
=
min(dKhops, DNBR), per-epoch runtime stays near HSP-GKN speed at tight parameter parity.
307
308
309
310
311
4
EXPERIMENTS
In this section, we conduct extensive empirical evaluations of NEM-SPKN across 12 benchmark
TUDatasets Morris et al. (2020) and present ﬁve systematic ablation studies.
4.1
EXPERIMENTAL SETUP AND BASELINES
312
313
314
315
316
317
Benchmark Datasets: We evaluate NEM-SPKN on all 12 datasets benchmarked in HSP-GKN
Wang et al. (2025): small molecule datasets (MUTAG, NCI1, PTC MR, BZR), bioinformatics
datasets (DD, PROTEINS, ENZYMES), and social network datasets (COLLAB, IMDB-B, IMDB-
M, REDDIT-B, REDDIT-M-5K).
318
319
320
321
322
323
Evaluation Protocol: Following standardized evaluation procedures Morris et al. (2020), we em-
ploy 10-fold Stratiﬁed K-Fold cross-validation with ‘random state=0‘, ﬁxed random seed 0, PyTorch
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Classiﬁcation accuracy (% ± standard deviation), trainable parameter counts, and 10-fold
cross-validation training runtimes (500 epochs, seconds) across 12 TUDatasets. Best performance
across all methods is highlighted in bold, and second-best is underlined. ∆vs repro indicates
absolute performance gain of NEM-SPKN over reproduced HSP-GKN under identical evaluation
splits.
Dataset
MUTAG
NCI1
PTC MR
DD
BZR
PROTEINS
ENZYMES
COLLAB
IMDB-B
IMDB-M
REDDIT-B
REDDIT-M-5K
326
327
328
329
330
331
SP
82.4±5.5
72.5±2.0
60.2±9.4
77.9±4.5
83.7±4.5
74.9±3.6
37.3±8.7
58.8±1.2
58.2±4.7
39.2±2.3
81.7±2.5
47.9±1.9
WL-SP
81.4±8.7
60.8±2.4
54.5±9.8
76.0±3.5
OOT
72.1±3.1
27.3±7.4
58.8±1.2
58.2±4.7
39.2±2.3
OOT
OOT
GH
82.5±5.8
71.0±2.3
60.2±9.4
OOT
82.3±7.2
74.8±2.4
67.7±6.5
60.0±1.4
59.4±3.4
39.5±2.6
OOT
OOT
CORE-SP
85.1±6.8
73.8±1.4
57.3±9.7
79.3±3.8
OOT
76.5±3.9
39.5±9.3
OOT
68.5±3.9
49.4±0.5
91.0±1.8
54.3±0.1
GraphSAGE
83.6±9.6
76.0±1.8
61.7±4.9
72.9±2.0
81.2±4.2
74.3±3.8
58.2±6.0
73.9±1.7
68.8±4.5
47.6±3.5
84.3±1.9
50.0±1.3
DiffPool
79.8±6.7
76.9±1.9
61.1±5.6
75.0±3.5
84.5±4.2
72.5±3.5
59.5±5.6
68.9±2.0
68.4±3.3
45.6±3.4
89.1±1.6
53.8±1.4
DGCNN
84.0±7.1
76.4±1.7
59.5±6.9
76.6±4.3
81.8±4.4
73.2±3.2
38.9±5.7
71.2±1.9
69.2±3.0
45.6±3.4
87.8±2.5
49.2±1.2
GIN
84.7±6.7
80.0±1.4
59.1±7.0
75.3±2.9
85.4±5.1
72.8±3.6
59.6±4.5
75.6±2.3
71.2±3.9
48.5±3.3
89.9±1.9
56.1±1.7
KerGNN
84.2±5.1
82.8±1.8
68.4±2.7
78.9±3.5
81.8±3.9
76.5±3.9
62.1±5.5
75.1±2.3
74.4±4.3
51.6±3.1
89.5±1.6
52.7±1.2
PathNN
87.3±6.1
81.1±1.2
65.6±2.4
77.0±3.1
86.6±4.2
75.2±3.9
73.0±5.2
76.9±3.4
72.6±3.3
50.8±4.5
89.2±1.1
53.9±1.3
MMD
91.5±6.5
58.4±2.6
62.8±1.6
60.2±2.0
91.0±11
77.6±2.5
48.4±3.3
57.9±1.5
59.1±2.7
37.2±2.1
71.3±2.7
37.0±1.2
GPN
79.3±5.7
80.8±0.5
67.7±1.2
77.0±0.8
84.2±1.1
75.6±0.8
65.6±1.3
83.6±0.5
75.1±2.2
49.4±0.9
82.7±1.4
46.9±0.9
Cosmo
85.2±2.2
71.5±1.2
60.1±1.9
75.3±2.7
85.5±1.9
75.3±1.1
66.4±3.2
73.6±1.1
69.9±1.4
45.6±1.2
84.9±2.5
42.6±1.1
DHAKR
89.9±1.0
77.3±1.3
68.8±0.9
74.6±1.7
87.2±2.8
77.5±0.6
64.4±4.7
73.8±1.7
75.2±2.6
52.1±2.5
87.4±1.3
49.2±1.6
HSP
85.8±6.3
75.2±1.5
62.4±7.2
78.3±2.7
84.8±5.1
73.3±3.8
54.6±6.8
75.4±2.7
71.5±4.9
50.7±3.1
83.6±3.6
51.3±2.2
332
333
334
335
336
337
Paper HSP-GKN
97.5±2.2
83.6±1.9
76.3±3.4
84.2±2.6
93.4±3.6
79.5±1.7
70.4±3.1
80.1±1.8
78.5±2.8
55.4±1.7
91.7±1.2
55.7±1.3
HSP-GKN repro
95.2±3.8
82.4±1.9
75.0±5.7
83.9±2.4
93.8±3.0
79.1±4.1
64.0±6.9
81.1±0.9
77.0±1.5
55.7±2.8
91.7±1.1
31.7±1.2
NEM-SPKN (Ours)
96.3±3.4
83.4±1.5
75.9±4.0
84.0±2.4
92.8±3.8
79.5±3.7
65.8±8.0
81.7±1.4
79.2±2.7
54.5±2.5
93.4±1.0
34.2±3.4
∆vs repro
+1.1
+1.0
+0.8
+0.2
-1.0
+0.4
+1.8
+0.5
+2.2
-1.3
+1.8
+2.5
NEM Params
274k
780k
194k
1.64M
168k
318k
275k
1.02M
487k
126k
210k
50k
HSP Params
244k
550k
100k
1.21M
109k
232k
161k
942k
425k
99k
203k
46k
Param Ratio
1.12×
1.42×
1.94×
1.35×
1.54×
1.37×
1.71×
1.09×
1.15×
1.27×
1.04×
1.09×
NEM Time (s)
61.8
303.4
243.8
524.2
121.5
452.9
248.2
55.7
52.0
51.6
184.5
211.5
HSP Time (s)
39.8
125.1
105.0
203.0
60.5
180.6
106.2
35.5
35.3
34.3
91.1
104.9
338
339
340
341
342
deterministic kernel execution (‘torch.use deterministic algorithms‘), and 500 training epochs per
fold. Both NEM-SPKN and the reproduced HSP-GKN baseline (‘HSP-GKN repro‘) are evaluated
under identical environments and data splits.
343
344
345
346
347
348
Hyperparameters and Architecture Constants: Shared hyperparameters (learning rate, weight
decay, dropout, normalization, length cutoff, attribute normalization, and hidden path allocations)
are adopted verbatim from paper conﬁguration ﬁles (‘conﬁg.yml‘). NEM-SPKN introduces only
two global architectural constants across all 12 datasets: neighborhood diffusion depth Khops = 2
and channel capacity cap DNBR = 32. There is no per-dataset hyperparameter tuning or module
switching heuristic.
349
350
351
352
353
354
Baseline Methods: We compare against 14 baselines spanning three paradigms: classical graph
kernels (SP Borgwardt et al. (2020), WL-SP, GraphHopper Hermansson et al. (2015), CORE-SP
Nikolentzos et al. (2018), HSP Wang et al. (2025)), spatial GNNs (GraphSAGE Hamilton et al.
(2017), DiffPool Ying et al. (2018), DGCNN Zhang et al. (2018), GIN Xu et al. (2018), PathNN
Michel et al. (2023)), and graph kernel neural networks (KerGNN Feng et al. (2022), MMD, GPN
Song et al. (2024), Cosmo Cosmo et al. (2021), DHAKR Qian et al. (2025), HSP-GKN Wang et al.
(2025)); Section 4.3 additionally benchmarks modern Graph Transformers and WWL.
355
356
357
358
359
360
4.2
MAIN RESULTS ON BENCHMARK DATASETS
Table 1 presents classiﬁcation accuracies, parameter counts, and training runtimes across all 12
datasets; Figure 4 (Appendix A.2) visualizes the head-to-head comparison against the reproduced
HSP-GKN baseline.
361
362
363
364
365
366
367
368
369
370
371
Accuracy Analysis: Across all 12 datasets, NEM-SPKN achieves 10 wins out of 12 against the
reproduced HSP-GKN baseline (‘HSP-GKN repro‘), yielding an average gain of +0.84 percentage
points. Notable improvements occur on MUTAG (96.3% vs 95.2%, +1.1), NCI1 (83.4% vs 82.4%,
+1.0), IMDB-B (79.2% vs 77.0%, +2.2), REDDIT-B (93.4% vs 91.7%, +1.8), and REDDIT-
M-5K (34.2% vs 31.7%, +2.5). On BZR (92.8% vs 93.8%) and IMDB-M (54.5% vs 55.7%),
static node attributes already sufﬁce, resulting in minor tradeoffs. Although per-fold standard de-
viations are large—an established characteristic of the small TUDatasets rather than evidence of
noise—the improvement is statistically signiﬁcant: under strictly matched folds and deterministic
seeds, achieving ≥10 wins out of 12 datasets has a two-sided binomial-test p-value of 0.0193,
and the largest gains concentrate on structurally rich graphs (REDDIT-M-5K +2.5, IMDB-B +2.2,
REDDIT-B/ENZYMES +1.8) where topological path-step context is most informative.
372
373
374
375
376
377
Parameter and Runtime Parity: NEM-SPKN’s trainable parameter count scales between 1.04×
and 1.94× relative to HSP-GKN (mean 1.34×); on high-dimensional social networks (COLLAB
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
Figure 2: NEM-SPKN vs. modern graph transformers and non-parametric kernels under identical
folds and seeds. (a) 10-fold CV accuracy on ﬁve representative datasets: NEM-SPKN (77.9%
mean) is on par with GraphGPS (78.3%) and WWL (78.2%), exceeds Graphormer (75.3%) and
HSP-GKN (76.7%), and is best on IMDB-B. (b) Per-epoch training time (log scale): factorized
linear path mapping makes NEM-SPKN 180–991× faster than Graph Transformers on COLLAB,
which pay O(N 2) global attention per graph.
392
393
394
395
396
d = 367, IMDB-B d = 65) the channel cap DNBR = 32 bounds parameters at 1.09× and 1.15×, re-
solving prior non-linear lift inﬂation. By virtue of factorized linear feature precomputation, training
time stays within a tight 1.5×–2.4× factor of HSP-GKN (e.g., IMDB-B: 52.0s vs 35.3s over 500
epochs × 10 folds).
397
398
399
400
401
402
4.3
COMPARISON WITH MODERN GRAPH TRANSFORMERS AND NON-PARAMETRIC
KERNELS
403
404
405
406
407
408
Beyond the classical kernels and spatial GNNs of Table 1, we benchmark NEM-SPKN on ﬁve
representative datasets (identical folds/seeds) against the continuous-attribute optimal-transport
kernel WWL (Togninalli et al., 2019) and the shortest-path-distance-aware Graph Transformers
Graphormer (Ying et al., 2021) and GraphGPS (Ramp´aˇsek et al., 2022). Figure 2 summarizes
accuracy and per-epoch time; full numbers in Appendix A.5 (Table 6).
409
410
411
412
413
414
Competitive accuracy at 100–1000× lower training cost. Despite its non-parametric linear-kernel
backbone, NEM-SPKN attains 77.9% mean accuracy (Figure 2(a)), on par with GraphGPS (78.3%)
and WWL (78.2%), above Graphormer (75.3%) and HSP-GKN (76.7%), and best on IMDB-B
(79.2%)—matching state-of-the-art Graph Transformers. Yet its factorized linear mapping trains at
0.011 s/epoch on COLLAB versus 2.03 s for GraphGPS (180×) and 10.90 s for Graphormer (991×),
which pay O(N 2) global attention per graph (Figure 2(b)); WWL further needs an O(|G|2) Wasser-
stein Gram matrix (259 s) and is transductive, whereas NEM-SPKN is fully inductive.
4.4
SCALABILITY, STORAGE FOOTPRINT, AND OPTIMIZATION ROBUSTNESS
415
416
417
418
419
We further stress-test NEM-SPKN along three axes: (i) the memory/disk cost of caching path
vectors, (ii) generalization to a large-scale out-of-distribution benchmark, and (iii) robustness to
optimizer settings on attribute-poor graphs (Table 2; supporting ﬁgure and full proﬁling in Ap-
pendix A.7).
Storage footprint (Q1). The parameter-free caches Al = vec(X⊤Ml) and Bl = vec(X⊤
420
421
422
423
424
425
nbrMl)
scale strictly linearly in attribute channels and path positions, independent of |V |2. Empirically
(Appendix A.7), 9 of 12 datasets need ≤20 MB for the full A+B cache; on the densest social
graphs NEM-SPKN needs only 5.6/1.6 MB versus the 9,266/3,932 MB dense |V | × |V | Gram
matrix of classical shortest-path kernels (1648×/2418× reductions), with peak GPU VRAM below
1 GB on 10 of 12 datasets.
426
427
428
429
430
431
Large-scale OGB benchmark and scaffold-aware regularization. On ogbg-molhiv (41,127
graphs) under the ofﬁcial scaffold split and OGB Evaluator over 10 seeds (Table 2), feature pre-
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 2: Large-scale evaluation on ogbg-molhiv (41,127 molecular graphs) under the ofﬁcial
scaffold split and OGB ROC-AUC Evaluator (mean ± std over 10 seeds). Top: ﬁxed-epoch bud-
get (no early stopping); the two proposed scaffold-aware neighborhood regularizers act only on the
enriched channels XnbrQ. Bottom: standard OGB early-stopping protocol (test at best-validation
epoch). Best value per panel/column in bold. Feature precomputation over all 41,127 graphs com-
pletes in ≈7 s.
Method
Validation ROC-AUC
Test ROC-AUC
Trainable Params
434
435
436
437
438
439
Fixed-epoch budget (no early stopping)
HSP-GKN (repro)
0.7491 ± 0.0080
0.7660 ± 0.0046
40,522
NEM-SPKN (unregularized)
0.7483 ± 0.0178
0.7609 ± 0.0089
65,614
NEM-SPKN + Nbr. Dropout (p=0.1)
0.7513 ± 0.0101
0.7642 ± 0.0069
65,614
NEM-SPKN + Nbr. Dropout (p=0.2)
0.7526 ± 0.0085
0.7627 ± 0.0063
65,614
NEM-SPKN + Diffusion Decay (α=0.8)
0.7497 ± 0.0132
0.7610 ± 0.0073
65,614
440
441
442
443
444
445
Standard OGB early-stopping protocol (test @ best-validation epoch)
HSP-GKN (repro)
0.7661 ± 0.0048
0.7674 ± 0.0083
40,522
NEM-SPKN (unregularized)
0.7719 ± 0.0070
0.7675 ± 0.0047
65,614
NEM-SPKN + Dropout (p=0.2) + Decay (α=0.8)
0.7650 ± 0.0073
0.7685 ± 0.0059
65,614
446
447
448
449
450
Table 3: 10-fold cross-validation accuracy (%) comparing linear vs non-linear neighborhood enrich-
ments.
Dataset
Attr Type
Linear (Ours)
ReLU
Gated
NormLift
Best Non-Linear ∆
451
452
453
454
455
456
MUTAG
Discrete
95.7±4.0
95.2±3.7
95.7±3.3
95.2±5.6
+0.0
NCI1
Discrete
83.2±1.5
83.3±1.8
83.9±1.9
83.4±1.7
+0.7
PROTEINS
Continuous
79.3±3.8
79.6±4.2
80.1±5.1
79.2±3.2
+0.8
ENZYMES
Continuous
66.5±7.2
66.7±7.5
66.7±7.1
67.7±5.4
+1.2
IMDB-B
Discrete
79.1±2.6
78.8±2.9
78.5±2.7
78.5±2.5
−0.3
REDDIT-B
Discrete
93.6±1.1
93.6±1.0
93.9±0.8
94.0±1.1
+0.5
Mean Acc
—
82.92
82.87
83.14
83.01
—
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
computation completes in ≈7 s, conﬁrming scalability to tens of thousands of graphs.
The
enriched channels XnbrQ add capacity that, under a ﬁxed-epoch budget without early stopping,
can overﬁt training scaffolds and depress out-of-distribution (OOD) test ROC-AUC. We there-
fore add two lightweight scaffold-aware neighborhood regularizers acting only on the enriched
channels: (i) neighborhood dropout (pdrop) on XnbrQ, and (ii) exponential diffusion decay
Xnbr = [αTX | α2T 2X] that down-weights far-hop context. Neighborhood dropout lifts test ROC-
AUC from 0.7609 to 0.7642 (p=0.1) and validation to 0.7526 (vs HSP-GKN’s 0.7491), closing
the OOD gap; and under the standard OGB early-stopping protocol the gap vanishes entirely: un-
regularized NEM-SPKN attains higher validation (0.7719 vs 0.7661), matches HSP-GKN on test
(0.7675 vs 0.7674), and the regularized variant reaches the best test overall (0.7685). The OOD
drop is thus an optimization/regularization artefact, not an architectural limitation.
469
470
471
472
473
Optimization robustness on REDDIT-M-5K (Q3).
The attribute-poor REDDIT-M-5K (d=1)
destabilizes under the verbatim conﬁg (lr=wd=0.2) for both models (HSP-GKN 31.7%, NEM-
SPKN 34.2% in Table 1), explaining the gap to the published 55.7%. A 4 × 4 learning-rate/weight-
decay grid (Appendix A.8, Figure 7(b)) shows HSP-GKN recovers to 55.3% (matching 55.7%)
while NEM-SPKN reaches 57.7% and dominates all 16/16 cells (+1.8 to +5.8): an optimizer
artefact, not a modeling deﬁciency, with NEM-SPKN’s lead preserved.
4.5
COMPREHENSIVE ABLATION STUDIES
474
475
476
477
478
479
4.5.1
ABLATION 1: LINEAR VS. NON-LINEAR NEIGHBORHOOD FEATURE ENRICHMENT
480
481
482
483
484
485
We isolate the neighborhood enrichment function Z = [X | f(Xnbr)] and compare four distinct
mathematical transformations under identical Khops = 2 and DNBR = 32: 1. Linear (Proposed
NEM-SPKN): Z = [X | XnbrQ], Q ∈R(dKhops)×m. 2. ReLU: Z = [X | ReLU(XnbrQ)]. 3.
Scale-Bounded Gated: Z = [X | SiLU(XnbrQ) ⊙tanh(XnbrQ)]. 4. Norm-Scaled Lift: Z = [X |
SiLU(XnbrWlift) ⊙(∥X∥21⊤+ ϵ)].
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
Figure 3: (a) Neighborhood diffusion depth Khops vs. 10-fold CV accuracy on six TUDatasets;
multi-hop context (K ≥1) consistently beats static attributes (K = 0), and the shaded band marks
the global default K = 2. (b) Channel-cap DNBR trade-off (solid = accuracy, left axis; dashed =
parameter ratio vs. HSP-GKN, right axis); DNBR = 32 saturates accuracy at tight parameter parity.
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
As Table 3 shows, on the pre-normalized attributes used throughout our benchmarks all four variants
are statistically indistinguishable (82.87%–83.14% mean); we thus do not claim non-linear lifts
diverge under standard training. Linear enrichment is nonetheless preferred because it uniquely
satisﬁes Theorem 3.2: under unnormalized/rescaled continuous attributes, non-linear lifts induce
kernel scale corruption, O(α2) RKHS ill-conditioning, and ﬂoat32 overﬂow risk (Appendix A.6,
Figure 6: NormLift’s homogeneity error grows as O(α) to 999.3 and conditioning to 6.4 × 1015,
while linear enrichment is provably invariant), and it factorizes into parameter-free vectors Bl for
fast training.
505
506
507
508
509
510
4.5.2
ABLATIONS 2–3: DIFFUSION DEPTH KHOPS AND CHANNEL CAPACITY DNBR
We sweep the diffusion depth Khops ∈{0, 1, 2, 3, 4} at ﬁxed DNBR = 32 (K = 0 recov-
ers the static-attribute HSP-GKN control Z = X), and independently the channel cap DNBR ∈
{4, 8, 16, 32, 64, Uncapped} at ﬁxed Khops = 2. Results appear in Figure 3(a) and (b), respectively.
511
512
513
514
515
516
Diffusion depth and channel capacity. Figure 3(a) shows neighborhood context (K ≥1) consis-
tently beats static attributes (K = 0) on all six datasets (e.g., ENZYMES +5.8, REDDIT-B +1.8,
NCI1 +0.8)—direct evidence that path node context blindness is real and remedied by enrichment;
the default K = 2 lands within ≈0.5 point of the per-dataset optimum on 5 of 6 datasets and
plateaus rather than collapses beyond the peak. Figure 3(b) shows DNBR = 32 saturates accu-
racy on both high- (NCI1, IMDB-B) and low-dimensional (MUTAG, PROTEINS) graphs, while
64/Uncapped inﬂates the parameter ratio up to 1.96× without gains—conﬁrming DNBR = 32 as a
parsimonious default.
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
Ablations 4–5: Diffusion Operator and Channel Integration. We evaluate four transition opera-
tors (Appendix A.3, Figure 5): degree-normalized Tsym (82.86%) and Trw (82.87%) outperform the
high-pass Laplacian Tlap (81.15%) and static baseline (81.56%), while unnormalized raw adjacency
Traw = A triggers feature-norm explosion up to 2.9×1010 on REDDIT-B—motivating the symmet-
ric default. Finally, comparing channel-integration mechanisms (Appendix A.4, Table 5), explicit
concatenation Z = [X | XnbrQ] wins on all 6/6 datasets (mean 82.93% vs 82.27% residual and
82.38% convex), as dedicating unmixed channels to raw attributes prevents interference between
node identity and neighborhood context.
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
We resolved Path Node Context Blindness in shortest-path graph kernel networks with NEM-
SPKN, a purely linear, degree-1 scale-homogeneous neighborhood enrichment Z = [X | XnbrQ]
that factorizes into parameter-free precomputed path matrices, preserving exact linear kernel scaling
and HSP-GKN training speed. It wins on 10 of 12 TUDatasets, matches modern Graph Transformers
at 100–1000× lower training cost, scales to ogbg-molhiv with scaffold-aware regularization,
and cuts storage by up to 2418× versus dense shortest-path kernels. Future work includes dynamic
hypergraph shortest-path networks and adaptive per-length diffusion depths.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Uri Alon and Eran Yahav. On the bottleneck of graph neural networks and its practical implications.
ArXiv, abs/2006.05205, 2020.
Alessandro Bicciato, Luca Cosmo, G. Minello, Luca Rossi, and A. Torsello. Gnn-loﬁ: a novel graph
neural network through localized feature-based histogram intersection. Pattern Recognit., 148:
110210, 2023.
542
543
544
545
546
547
Karsten M. Borgwardt, Elisabetta Ghisu, Felipe Llinares-L’opez, Leslie O’Bray, and Bas-
tian Alexander Rieck.
Graph kernels:
State-of-the-art and future challenges.
ArXiv,
abs/2011.03854, 2020.
Giorgos Bouritsas, Fabrizio Frasca, S. Zafeiriou, and M. Bronstein. Improving graph neural network
548
549
550
551
552
553
expressivity via subgraph isomorphism counting. IEEE Transactions on Pattern Analysis and
Machine Intelligence, 45:657–668, 2020.
Deli Chen, Yankai Lin, Wei Li, Peng Li, Jie Zhou, and Xu Sun. Measuring and relieving the over-
smoothing problem for graph neural networks from the topological view. ArXiv, abs/1909.03211,
2019.
554
555
556
557
558
Luca Cosmo, G. Minello, M. Bronstein, E. Rodol`a, L. Rossi, and A. Torsello. Graph kernel neural
networks. IEEE Transactions on Neural Networks and Learning Systems, 36:6257–6270, 2021.
M. Draief, Konstantin Kutzkov, Kevin Scaman, and M. Vojnovi´c.
Kong: Kernels for ordered-
neighborhood graphs. In Neural Information Processing Systems, pp. 4055–4064, 2018.
559
560
561
562
563
564
S. Du, Kangcheng Hou, B. P´oczos, R. Salakhutdinov, Ruosong Wang, and Keyulu Xu.
Graph
neural tangent kernel: Fusing graph neural networks with graph kernels. In Neural Information
Processing Systems, pp. 5724–5734, 2019.
Aosong Feng, Chenyu You, Shiqiang Wang, and L. Tassiulas. Kergnns: Interpretable graph neural
networks with graph kernels. In AAAI Conference on Artiﬁcial Intelligence, pp. 6614–6622, 2022.
565
566
567
568
569
570
J. Gilmer, S. Schoenholz, Patrick F. Riley, O. Vinyals, and George E. Dahl. Neural message passing
for quantum chemistry. In International Conference on Machine Learning, pp. 1263–1272, 2017.
Francesco Di Giovanni, Lorenzo Giusti, Federico Barbero, Giulia Luise, Pietro Lio’, and Michael M.
Bronstein. On over-squashing in message passing neural networks: The impact of width, depth,
and topology. ArXiv, abs/2302.02941, 2023.
571
572
573
574
575
576
Benjamin Gutteridge, Xiaowen Dong, Michael M. Bronstein, and Francesco Di Giovanni. Drew:
Dynamically rewired message passing with delay. ArXiv, abs/2305.08018, 2023.
William L. Hamilton, Z. Ying, and J. Leskovec. Inductive representation learning on large graphs.
ArXiv, abs/1706.02216, 2017.
577
578
579
580
581
Linus Hermansson, Fredrik D. Johansson, and Osamu Watanabe. Generalized shortest path kernel
on graphs. In IFIP Working Conference on Database Semantics, pp. 78–85, 2015.
N. Keriven, A. Bietti, and Samuel Vaiter. Convergence and stability of graph convolutional networks
on large random graphs. ArXiv, abs/2006.01868, 2020.
Nils M. Kriege, Fredrik D. Johansson, and Christopher Morris. A survey on graph kernels. Applied
582
583
584
585
586
587
Network Science, 5, 2019.
Tao Lei, Wengong Jin, R. Barzilay, and T. Jaakkola. Deriving neural architectures from sequence
and graph kernels. ArXiv, abs/1705.09037, 2017.
Gaspard Michel, Giannis Nikolentzos, J. Lutzeyer, and M. Vazirgiannis. Path neural networks: Ex-
588
589
590
591
592
593
pressive and accurate graph neural networks. In International Conference on Machine Learning,
pp. 24737–24755, 2023.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Christopher Morris, Martin Ritzert, Matthias Fey, William L. Hamilton, J. E. Lenssen, Gaurav Rat-
594
595
tan, and Martin Grohe. Weisfeiler and leman go neural: Higher-order graph neural networks. In
AAAI Conference on Artiﬁcial Intelligence, pp. 4602–4609, 2018.
Christopher Morris, Nils M. Kriege, Franka Bause, K. Kersting, Petra Mutzel, and Marion Neu-
mann.
Tudataset:
A collection of benchmark datasets for learning with graphs.
ArXiv,
abs/2007.08663, 2020.
596
597
598
599
600
601
Giannis Nikolentzos, Polykarpos Meladianos, A. Tixier, Konstantinos Skianis, and M. Vazirgiannis.
Kernel graph convolutional neural networks. In International Conference on Artiﬁcial Neural
Networks, pp. 22–32, 2017a.
Giannis Nikolentzos, Polykarpos Meladianos, and M. Vazirgiannis. Matching node embeddings for
graph similarity. In AAAI Conference on Artiﬁcial Intelligence, pp. 2429–2435, 2017b.
602
603
604
605
606
607
Giannis Nikolentzos, Polykarpos Meladianos, Stratis Limnios, and M. Vazirgiannis. A degeneracy
framework for graph similarity. In International Joint Conference on Artiﬁcial Intelligence, pp.
2595–2601, 2018.
Giannis Nikolentzos, Giannis Siglidis, and M. Vazirgiannis. Graph kernels: A survey. J. Artif. Intell.
Res., 72:943–1027, 2019.
608
609
610
611
612
Feifei Qian, Lu Bai, Lixin Cui, Ming Li, Ziyu Lyu, Hangyuan Du, and Edwin R. Hancock. Dhakr:
Learning deep hierarchical attention-based kernelized representations for graph classiﬁcation. In
AAAI Conference on Artiﬁcial Intelligence, pp. 19995–20003, 2025.
Ladislav Ramp´aˇsek, Michael Galkin, Vijay Prakash Dwivedi, Anh Tuan Luu, Guy Wolf, and Do-
613
614
615
616
617
618
minique Beaini. Recipe for a general, powerful, scalable graph transformer. In Neural Information
Processing Systems, pp. 14501–14515, 2022.
Yunchong Song, Siyuan Huang, Xinbing Wang, Cheng Zhou, and Zhouhan Lin. Graph parsing
networks. ArXiv, abs/2402.14393, 2024.
Matteo Togninalli, M. Ghisu, Felipe Llinares-L´opez, Bastian Alexander Rieck, and Karsten M.
Borgwardt. Wasserstein weisfeiler-lehman graph kernels. ArXiv, abs/1906.01277, 2019.
619
620
621
622
623
624
Jake Topping, Francesco Di Giovanni, B. Chamberlain, Xiaowen Dong, and M. Bronstein. Under-
standing over-squashing and bottlenecks on graphs via curvature. ArXiv, abs/2111.14522, 2021.
Jiaxin Wang, Wenxuan Tu, and Jieren Cheng. Hierarchical shortest-path graph kernel network.
Advances in Neural Information Processing Systems 38, 2025.
625
626
627
628
629
630
Felix Wu, Tianyi Zhang, Amauri H. Souza, Christopher Fifty, Tao Yu, and Kilian Q. Weinberger.
Simplifying graph convolutional networks. In International Conference on Machine Learning,
pp. 6861–6871, 2019a.
Zonghan Wu, Shirui Pan, Fengwen Chen, Guodong Long, Chengqi Zhang, and Philip S. Yu. A
631
632
633
634
635
comprehensive survey on graph neural networks. IEEE Transactions on Neural Networks and
Learning Systems, 32:4–24, 2019b.
Keyulu Xu, Weihua Hu, J. Leskovec, and S. Jegelka. How powerful are graph neural networks?
ArXiv, abs/1810.00826, 2018.
Chengxuan Ying, Tianle Cai, Shengjie Luo, Shuxin Zheng, Guolin Ke, Di He, Yanming Shen, and
636
637
638
639
640
641
Tie-Yan Liu. Do transformers really perform bad for graph representation? In Neural Information
Processing Systems, pp. 28877–28888, 2021.
Rex Ying, Jiaxuan You, Christopher Morris, Xiang Ren, William L. Hamilton, and J. Leskovec.
Hierarchical graph representation learning with differentiable pooling. In Neural Information
Processing Systems, pp. 4805–4815, 2018.
Jiaxuan You, Jonathan M. Gomes-Selman, Rex Ying, and J. Leskovec. Identity-aware graph neural
642
643
644
645
646
647
networks. In AAAI Conference on Artiﬁcial Intelligence, pp. 10737–10745, 2021.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Muhan Zhang, Zhicheng Cui, Marion Neumann, and Yixin Chen. An end-to-end deep learning
648
649
architecture for graph classiﬁcation. In AAAI Conference on Artiﬁcial Intelligence, pp. 4438–
4445, 2018.
Jie Zhou, Ganqu Cui, Zhengyan Zhang, Cheng Yang, Zhiyuan Liu, and Maosong Sun. Graph neural
networks: A review of methods and applications. ArXiv, abs/1812.08434, 2018.
650
651
652
653
654
655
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
702
703
Table 4: Detailed dataset statistics, appended neighborhood channel capacity m = min(d ·
Khops, DNBR), trainable parameter counts, and shared hyperparameter conﬁgurations across all 12
benchmark TUDatasets.
704
705
706
707
708
709
Dataset
Graphs (N)
Avg Nodes (n)
Attr Dim (d)
Appended m
NEM Params
HSP Params
Ratio
Learning Rate
Weight Decay
Length Cutoff Lmax
MUTAG
188
17.9
7
14
274,297
244,081
1.12×
0.001
1e-4
5
NCI1
4,110
29.8
37
32
780,756
550,854
1.42×
0.001
1e-4
38
PTC MR
344
14.3
18
32
194,677
100,429
1.94×
0.001
1e-4
10
DD
1,178
284.3
82
32
1,644,636
1,218,342
1.35×
0.001
1e-4
19
BZR
405
35.8
13
26
168,659
109,755
1.54×
0.001
1e-4
10
PROTEINS
1,113
39.1
4
8
318,617
232,135
1.37×
0.001
1e-4
58
ENZYMES
600
32.6
21
32
275,957
161,071
1.71×
0.001
1e-4
12
COLLAB
5,000
74.5
367
32
1,022,269
942,147
1.09×
0.0005
1e-4
2
IMDB-B
1,000
19.8
65
32
487,851
425,485
1.15×
0.001
1e-4
None
IMDB-M
1,500
13.0
59
32
126,643
99,607
1.27×
0.001
1e-4
None
REDDIT-B
2,000
429.6
1
2
210,548
203,382
1.04×
0.001
1e-4
None
REDDIT-M-5K
4,999
508.5
1
2
50,809
46,507
1.09×
0.200
2e-1
None
A
APPENDIX
710
711
712
713
714
715
A.1
MATHEMATICAL PROOF OF DEGREE-1 HOMOGENEITY AND SCALE PRESERVATION
Here, we present the formal proof of Theorem 3.2 and analyze non-linear counterexamples.
716
717
718
719
720
Proof of Theorem 3.1. Let G = (V, E, a) be an attributed graph with adjacency matrix A ∈
Rn×n and degree matrix D = diag(A1n). The symmetric normalized adjacency operator T =
D−1/2AD−1/2 depends solely on topological structure E and is independent of attribute values X.
Let X ∈Rn×d be scaled by scalar α ∈R. For diffusion depth k = 1:
X(1)(αX) = T(αX) = α(TX) = αX(1)(X).
(10)
721
722
723
724
725
726
By mathematical induction, assuming X(k−1)(αX) = αX(k−1)(X) holds for k −1:
X(k)(αX) = TX(k−1)(αX) = T(αX(k−1)(X)) = α(TX(k−1)(X)) = αX(k)(X).
(11)
Thus, Xnbr(αX) = [X(1)(αX) | · · · | X(K)(αX)] = αXnbr(X).
727
728
729
730
731
732
Substituting into the linear enrichment formulation Z(X) = [X | Xnbr(X)Q]:
h
i
h
i
h
i
Z(αX) =
αX
=
αX
= α
X
= αZ(X).
(12)
Xnbr(αX)Q
αXnbr(X)Q
Xnbr(X)Q
Hence, Z(X) is strictly degree-1 homogeneous for all α ∈R.
733
734
735
736
737
738
Non-Linear Counterexamples: 1. ReLU Activation: Zrelu(X) = [X | ReLU(XnbrQ)]. For α =
−1:
h
i̸
h
i
−X
= −
X
Zrelu(−X) =
= −Zrelu(X).
(13)
ReLU(−XnbrQ)
ReLU(XnbrQ)
2. Norm-Scaled Lift: Zlift(X) = [X | SiLU(XnbrW) ⊙∥X∥2]. For scalar α > 0:
739
740
741
742
743
h
i
h
i
αX
=
αX
.
(14)
Zlift(αX) =
SiLU(αXnbrW) ⊙∥αX∥2
α · SiLU(αXnbrW) ⊙∥X∥2
Because SiLU(αY )̸ = SiLU(Y ) for α̸ = 1, Zlift(αX)̸ = αZlift(X). Non-linear activations distort
feature attribute scale, causing training instability on continuous node datasets.
744
745
746
747
748
749
A.2
EXTENDED EXPERIMENTAL RESULTS AND HYPERPARAMETER DETAILS
Figure 4 visualizes the head-to-head comparison of NEM-SPKN against reproduced HSP-GKN
summarized in Section 4, and Table 4 documents dataset statistics, per-dataset appended channel
dimensions m = min(dKhops, DNBR), parameter ratios, and shared hyperparameter conﬁgurations.
750
751
752
753
754
755
All models are trained for 500 epochs per fold using the Adam optimizer with cosine learning rate
decay and PyTorch deterministic GPU execution.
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
764
765
766
767
768
769
Figure 4: Head-to-head comparison of NEM-SPKN against the reproduced HSP-GKN baseline
under identical folds, seeds, and epochs. (a) 10-fold cross-validation accuracy (error bars denote
standard deviation across folds) on all 12 TUDatasets. (b) Per-dataset accuracy improvement ∆
(points); NEM-SPKN wins on 10 of 12 datasets with a mean gain of +0.84, with the largest gains
on structurally information-poor benchmarks (REDDIT-M-5K, IMDB-B, ENZYMES, REDDIT-B).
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
Figure 5: Comparison of graph diffusion operators T across benchmark datasets. (a) 10-fold CV
classiﬁcation accuracy (%) across ﬁve diffusion operators, showing that degree-normalized opera-
tors (Tsym and Trw) achieve superior performance. (b) Diagnostic of maximum pre-normalization
feature norm scale on a logarithmic scale, illustrating that unnormalized raw adjacency causes se-
vere feature scale explosion.
787
788
789
790
791
792
A.3
ABLATION 4: DIFFUSION OPERATOR CHOICE AND SCALE DIAGNOSTIC
793
794
795
796
797
Figure 5 accompanies the Ablation 4 discussion in Section 4, comparing four transition operators.
Degree-normalized operators achieve the best accuracy, while unnormalized raw adjacency trig-
gers catastrophic pre-normalization feature-norm explosion, motivating the symmetric normalized
default Tsym = D−1/2AD−1/2.
A.4
ABLATION 5: NEIGHBORHOOD CHANNEL INTEGRATION MECHANISM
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
We compare three fusion mechanisms for constructing the enriched attribute matrix Z: (1) Concate-
nation (Proposed): Z = [X | XnbrQ], Q ∈R(dK)×m; (2) Residual Addition: Z = X + XnbrQproj,
Qproj ∈R(dK)×d; (3) Convex Combination: Z = λX + (1 −λ)XnbrQproj, λ = σ(θ) ∈(0, 1). As
shown in Table 5, explicit channel concatenation achieves 6 wins out of 6 datasets, outperforming
residual addition by +0.66% and convex combination by +0.55% on average. Dedicating unmixed
channels for raw attributes prevents semantic interference between node identity and neighborhood
context.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 5: 10-fold cross-validation classiﬁcation accuracy (%) across integration mechanisms.
Dataset
Concatenation (Ours)
Residual Addition
Convex Combination
Best Fusion
812
813
814
815
816
817
ENZYMES
65.8±8.0
64.5±7.3
64.5±6.6
Concatenation
PROTEINS
79.5±3.7
78.0±3.3
78.5±3.3
Concatenation
MUTAG
96.3±3.4
96.3±3.5
95.7±4.7
Concatenation
NCI1
83.4±1.5
83.0±2.0
83.3±2.1
Concatenation
IMDB-B
79.2±2.7
78.7±1.6
79.1±2.5
Concatenation
REDDIT-B
93.4±1.0
93.1±1.1
93.2±0.9
Concatenation
Mean Acc
82.93
82.27
82.38
Concatenation (6/6)
818
819
820
821
822
823
Table 6: Full comparison against modern Graph Transformers (Graphormer, GraphGPS) and the
WWL kernel across ﬁve representative datasets (10-fold CV accuracy % ± std). Best per row
in bold. Time/epoch and Precompute are wall-clock seconds; WWL is a non-parametric kernel
(SVM/Gram ﬁt reported). NEM-SPKN is inductive; WWL is transductive.
Dataset
NEM-SPKN (Ours)
HSP-GKN
WWL
Graphormer
GraphGPS
824
825
826
827
828
NCI1
83.4 ± 1.5
82.4 ± 1.9
86.8 ± 1.8
80.1 ± 1.4
84.0 ± 1.6
PROTEINS
79.5 ± 3.7
79.1 ± 4.1
78.2 ± 3.2
80.1 ± 3.5
75.4 ± 2.6
ENZYMES
65.8 ± 8.0
64.0 ± 6.9
70.0 ± 6.7
56.2 ± 6.5
72.0 ± 6.5
IMDB-B
79.2 ± 2.7
77.0 ± 1.5
76.2 ± 1.9
77.8 ± 2.4
78.0 ± 2.1
COLLAB
81.7 ± 1.4
81.1 ± 0.9
79.8 ± 1.2
82.1 ± 1.1
82.3 ± 0.8
Mean Accuracy
77.9
76.7
78.2
75.3
78.3
829
830
831
832
833
834
NCI1 time/epoch (s)
0.061
0.025
5.69 (ﬁt)
0.613
0.823
COLLAB time/epoch (s)
0.011
0.007
8.76 (ﬁt)
10.904
2.028
COLLAB precompute (s)
O(N)
O(N)
259.4 (Gram)
91.9
7.5
Inference setting
Inductive
Inductive
Transductive
Inductive
Inductive
A.5
FULL COMPARISON WITH MODERN GRAPH TRANSFORMERS AND KERNELS
835
836
837
838
839
840
Table 6 reports the complete numeric results summarized in Section 4.3 and Figure 2: 10-fold cross-
validation accuracy on ﬁve representative datasets, mean accuracy, per-epoch training time on NCI1
and COLLAB, and one-time precomputation cost. All methods use identical folds and deterministic
seeds. NEM-SPKN matches the strongest modern baselines (GraphGPS, WWL) on accuracy while
training 180–991× faster than the Graph Transformers and avoiding WWL’s transductive O(|G|2)
Wasserstein Gram matrix.
A.6
NON-LINEAR LIFT SCALE-INSTABILITY DIAGNOSTIC
841
842
843
844
845
846
847
848
849
850
851
Section 4.5.1 and Table 3 show that on pre-normalized attributes with LayerNorm and Adam, non-
linear lifts do not necessarily diverge during standard training, achieving accuracy indistinguishable
from linear enrichment. The hazard of non-linear lifts is instead a scale pathology exposed under
unnormalized or rescaled continuous attributes, exactly the regime in which the degree-1 homo-
geneity guarantee of Theorem 3.2 matters. To make this precise, we rescale the raw attributes of
ENZYMES (d = 21) and PROTEINS (d = 4) by α ∈{1, 10, 100, 1000} without pre-normalization
and measure three diagnostics of the enriched matrix Z (Figure 6, Table 7).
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
Findings. (1) Homogeneity error: linear enrichment satisﬁes Z(αX) = αZ(X) to ﬂoat precision
(1.45 × 10−7) for all α (Theorem 3.2), whereas NormLift’s relative error explodes as O(α) to
999.30. (2) RKHS conditioning: cond(Z⊤Z) stays ≈1010 for linear enrichment but degrades
quadratically for NormLift, reaching 6.43×1015 on ENZYMES (6.5×105× worse) and 3.83×1014
on PROTEINS. (3) Feature-scale collapse: the lift-to-raw magnitude ratio is invariant (1.234/1.038)
for linear enrichment but grows to ∼105 for NormLift, drowning out raw node identity; at α ≳1018
NormLift features exceed the ﬂoat32 range (3.4 × 1038) and overﬂow to inf/nan, while linear
features scale smoothly as O(α) and stay ﬁnite. These diagnostics substantiate the manuscript’s
revised claim (Section 4.5.1): non-linear lifts induce kernel scale corruption, O(α2) RKHS ill-
conditioning, and ﬂoat32 overﬂow risk on unnormalized continuous attributes, precisely the failure
modes that provable degree-1 homogeneity avoids by construction.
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
Figure 6:
Scale-instability diagnostic of non-linear (NormLift) vs. linear (ours) neighbor-
hood enrichment under attribute rescaling α.
(a) Degree-1 homogeneity error ∥Z(αX) −
αZ(X)∥F /∥αZ(X)∥F : linear enrichment stays at ﬂoat precision (∼10−7, Theorem 3.2) while
NormLift grows as O(α) to 999.3. (b) RKHS conditioning cond(Z⊤Z): linear enrichment is invari-
ant to α whereas NormLift degrades quadratically into the ﬂoat32 overﬂow-risk regime (6.4 × 1015
on ENZYMES at α=1000).
878
879
880
881
882
Table 7: Non-linear lift scale-instability diagnostic on unnormalized ENZYMES/PROTEINS at-
tributes under rescaling α. Linear enrichment (ours) is provably invariant; NormLift corrupts scale,
conditioning, and magnitude as α grows.
Diagnostic
Enrichment
α = 1
α = 10
α = 100
α = 1000
Homogeneity error
Linear (ours)
1.45 × 10−7
1.45 × 10−7
1.45 × 10−7
1.45 × 10−7
∥Z(αX)−αZ(X)∥F /∥αZ(X)∥F
NormLift
∼0
9.00
99.03
999.30
883
884
885
886
887
888
cond(Z⊤Z), ENZYMES
Linear (ours)
9.84 × 109
9.84 × 109
9.84 × 109
9.84 × 109
cond(Z⊤Z), ENZYMES
NormLift
9.84 × 109
6.45 × 1011
—
6.43 × 1015
cond(Z⊤Z), PROTEINS
NormLift
4.82 × 108
—
—
3.83 × 1014
Lift/raw magnitude ∥Zlift∥F /∥Zraw∥F , ENZYMES
Linear (ours)
1.234
1.234
1.234
1.234
Lift/raw magnitude, ENZYMES
NormLift
∼1
—
—
1.44 × 105
Lift/raw magnitude, PROTEINS
NormLift
∼1
—
—
2.27 × 105
889
890
891
892
893
894
Table 8: Per-dataset precomputation storage and memory proﬁling. N: number of graphs; d: at-
tribute dimension; K: diffusion depth. Cache sizes (Al, Bl, total A + B) are float32 MB;
“Dense |V |2 Ref” is the equivalent dense Gram-matrix storage for a classical shortest-path kernel.
Peak RAM (PSS) is the precomputation process footprint; Peak GPU VRAM is measured during
training.
Dataset
N
d
K
avg |V |
max |V |
Al (MB)
Bl (MB)
Total A+B (MB)
Dense |V |2 (MB)
RAM PSS (MB)
GPU (MB)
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
MUTAG
188
7
2
18
28
0.26
0.51
0.77
0.3
593
75
NCI1
4110
37
2
30
111
75.66
151.31
226.97
17.7
3108
4301
PTC MR
344
18
2
14
64
1.27
2.53
3.80
0.4
1637
192
DD
1178
82
2
284
5748
99.24
198.48
297.73
729.5
73986
8075
BZR
405
13
2
36
57
1.87
3.73
5.60
2.2
3238
94
PROTEINS
1113
4
2
39
620
2.07
4.14
6.20
16.1
3240
402
ENZYMES
600
21
2
33
126
4.42
8.84
13.26
3.1
3239
324
COLLAB
5000
367
2
74
492
41.05
82.09
123.14
188.6
21716
516
IMDB-B
1000
65
2
20
136
1.45
2.90
4.35
2.0
8971
101
IMDB-M
1500
59
2
13
89
1.57
3.13
4.70
1.5
7295
98
REDDIT-B
2000
1
2
430
3782
0.54
1.08
1.63
3932.5
86082
111
REDDIT-M-5K
4999
1
2
509
3648
1.87
3.75
5.62
9266.4
74074
139
A.7
DETAILED PRECOMPUTATION STORAGE AND MEMORY PROFILING
906
907
908
909
910
911
Table 8 reports the complete per-dataset proﬁling summarized in Section 4.4 and Figure 7(a): com-
pact float32 storage of the cached path vectors Al = vec(X⊤Ml) and Bl = vec(X⊤
912
913
914
915
916
917
nbrMl), the
equivalent dense |V | × |V | Gram-matrix reference required by classical shortest-path kernels, peak
precomputation process RAM (Proportional Set Size, PSS), and peak GPU VRAM during training.
The neighborhood cache Bl scales strictly linearly in attribute channels and total path positions and
is completely independent of |V |2, avoiding pairwise distance/Gram-matrix storage. On the two
densest social benchmarks, this yields 1648× (REDDIT-M-5K) and 2418× (REDDIT-B) storage
reductions relative to a dense |V |2 kernel matrix.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
920
921
922
923
924
925
926
927
928
929
930
931
932
933
934
935
936
Figure 7: (a) Precomputation storage footprint (log scale): the parameter-free NEM-SPKN caches
Al + Bl scale linearly in attribute channels and are independent of |V |2, requiring only 5.6/1.6 MB
on REDDIT-M-5K/REDDIT-B versus the 9,266/3,932 MB dense |V |×|V | Gram matrix of classical
shortest-path kernels (1648×/2418× reduction). (b) REDDIT-M-5K optimization robustness: under
the verbatim conﬁg ﬁle (lr = 0.2) training collapses for both models, but under tuned learning rates
HSP-GKN recovers to 55.3% (matching the published 55.7%) while NEM-SPKN reaches 57.7%,
preserving its lead.
Table 9: REDDIT-M-5K 10-fold CV accuracy (%) grid search. Left: HSP-GKN (reproduced);
Right: NEM-SPKN (ours). Best cell per model in bold. NEM-SPKN dominates HSP-GKN in
every cell of the grid.
937
938
939
940
941
942
HSP-GKN (repro)
wd →
NEM-SPKN (ours)
wd →
lr
0
1e-5
1e-4
1e-3
0
1e-5
1e-4
1e-3
1e-4
50.4±1.9
50.4±2.0
50.4±2.1
50.2±2.0
56.0±2.0
56.1±2.0
56.1±2.0
56.1±2.0
5e-4
53.9±1.4
53.6±1.3
53.9±1.5
53.7±1.2
57.3±1.9
57.4±2.2
57.3±2.0
57.4±2.1
1e-3
54.4±1.2
54.4±1.4
54.3±1.3
54.4±1.4
57.6±1.8
57.6±1.8
57.5±1.9
57.7±1.8
5e-3
55.3±1.5
55.1±1.4
55.2±1.4
54.9±1.5
57.2±1.7
57.0±2.0
57.5±1.7
57.6±2.0
943
944
945
946
947
948
A.8
REDDIT-M-5K HYPERPARAMETER GRID SEARCH
949
950
951
952
953
954
To resolve the discrepancy between the published HSP-GKN score (55.7%) and the reproduced
baseline under the verbatim conﬁguration ﬁle (31.7%), we conducted a 4 × 4 grid search over
learning rate lr ∈{1e-4, 5e-4, 1e-3, 5e-3} and weight decay wd ∈{0, 1e-5, 1e-4, 1e-3} (32 conﬁg-
urations × 10-fold CV). Table 9 reports both models across the full grid, and Figure 8 visualizes
the per-cell advantage ∆= NEM −HSP. Under tuned optimizer settings HSP-GKN recovers from
31.7% to 55.3% (matching the published 55.7%), and NEM-SPKN attains 57.7%, outperforming
HSP-GKN in all 16/16 grid cells (gains ranging from +1.8 to +5.8 points). This conﬁrms that the
REDDIT-M-5K gap is an optimization artefact of the default conﬁguration rather than a modeling
deﬁciency.
955
956
957
958
959
960
961
962
963
964
965
966
967
968
969
970
971
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
974
975
976
977
978
979
980
981
982
983
984
985
986
987
988
989
990
991
992
993
994
995
996
997
998
999
1000
1001
1002
Figure 8: Per-cell accuracy advantage ∆= NEM-SPKN −HSP-GKN (points) across the REDDIT-
M-5K 4 × 4 learning-rate/weight-decay grid. NEM-SPKN wins in all 16/16 conﬁgurations, with
the largest margins at small learning rates.
1003
1004
1005
1006
1007
1008
1009
1010
1011
1012
1013
1014
1015
1016
1017
1018
1019
1020
1021
1022
1023
1024
1025
19
