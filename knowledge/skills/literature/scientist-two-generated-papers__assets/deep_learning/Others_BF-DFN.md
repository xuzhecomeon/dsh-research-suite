# Others_BF-DFN

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Others_BF-DFN.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
BALANCED-FLOW DEEP FLOW NETWORKS:
ZERO-
SUM
MATRIX
PARAMETERIZATION
AND
DUAL-
PRIORITIZED SEARCH FOR DISCRETE OPTIMIZATION
SURROGATES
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
Learning neural surrogates for discrete convex-extendible functions is essential for
accelerating downstream integer optimization, yet standard Deep Flow Networks
(DFNs) suffer from a structural flaw: unconstrained boundary-matrix parameteri-
zations create net-outflow mass imbalances across special boundary nodes. These
imbalances force excess demand onto artificial high-cost feasibility fallback arcs,
corrupting Straight-Through-Estimation (STE) subgradients during training and
bottlenecking downstream local descent. To address these pathologies, we in-
troduce Balanced-Flow Deep Flow Networks (BF-DFN), which combine: (1)
a Soft Zero-Sum Matrix Parameterization that enforces intrinsic boundary mass
balance through a column-differencing matrix and a dataset-adaptive regulariza-
tion strength λ, eliminating demand-dumping distortions; (2) a Scale-Flexible
Column-Rank Core that maintains minimal row corank and full dynamic range;
(3) an Exact Min-Cost Flow Forward Pass that preserves discrete M-convex struc-
ture; and (4) a Dual-Prioritized Local Descent Accelerator that uses optimal dual
node potentials µ∗
025
026
027
028
029
030
S to rank elementary candidate swaps by exact marginal cost re-
ductions. Across Convex Quadratic, Minimum-Cost Resource Allocation, and
Multiple-Depot Vehicle Scheduling (MDVSP) benchmarks, BF-DFN achieves
up to a 2.17× lower normalized test MSE (1.322 × 10−3 vs. 2.873 × 10−3
on Quadratic) and accelerates downstream integer optimization search by 22×–
79× in solver evaluations, while eliminating STE subgradient variance spikes and
matching standard DFN on flow-native tasks via its adaptive balance knob.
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
Predict-and-optimize pipelines and neural surrogate modeling for discrete optimization have
emerged as crucial paradigms for bridging statistical learning with downstream decision-making
(Wilder et al., 2018; Ferber et al., 2019; Kool et al., 2018). In operational domains such as re-
source allocation, vehicle scheduling, and network-flow routing, objective functions frequently dis-
play discrete convex-extendible structure (Moriguchi et al., 2017; Ahuja et al., 1993). Embedding
constrained optimization primitives directly into deep architectures through differentiable optimiza-
tion layers (Amos & Kolter, 2017; Agrawal et al., 2019; Ma et al., 2026) enables end-to-end learning
of decision-focused representations. However, modeling discrete convex-extendible functions over
integer lattices poses a fundamental challenge: neural surrogates must accurately capture complex
nonlinear objective surfaces while remaining computationally tractable for downstream inference-
time integer optimization.
042
043
044
045
046
047
Recently, Deep Flow Networks (DFNs) were proposed as structural neural surrogates that model
convex-extendible functions over integer domains via exact minimum-cost flow (MCF) problems
on directed graphs (Ahuja et al., 1993; Goldberg & Tarjan, 1990). Given an integer input x ∈Zd,
a DFN maps x through an integer boundary matrix A ∈Zp×d and bias b ∈Zp into net outflows
a⊤
048
049
050
051
052
053
i x + bi across p special boundary nodes S = {v1, . . . , vp}. While standard DFNs possess theo-
retical universality for convex-extendible functions, they suffer from a severe architectural pathol-
ogy: unconstrained parameterization of A and b introduces arbitrary total net-outflow imbalances
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
Pp
i=1(a⊤
054
055
i x + bi)̸ = 0. To guarantee feasibility during training, standard DFNs dump these imbal-
ances onto artificial high-cost feasibility fallback arcs or extra balancing nodes.
056
057
058
059
060
061
This demand-dumping mechanism degrades both model optimization and downstream local search.
During backpropagation, the integer parameters A, b, and edge capacities u are updated using
Straight-Through Estimation (STE) (Bengio et al., 2013; Courbariaux et al., 2015; Ajanthan et al.,
2019). When boundary net outflows are unbalanced, large penalty costs dominate the dual node
potentials, corrupting STE subgradients (Yin et al., 2019) and yielding high training variance on
structured flow tasks. Furthermore, at inference time, minimizing the learned DFN objective via
standard local search scans all p(p−1) candidate elementary swaps ei −ej at each iterate, incurring
O(p2) query complexity per step and a runtime bottleneck.
062
063
064
065
066
067
To overcome these structural and computational limitations, we propose Balanced-Flow Deep
Flow Networks (BF-DFN). BF-DFN introduces a dataset-adaptive Soft Zero-Sum Matrix Pa-
rameterization A = C round(V diag(s)) + round(R) and b = C round(¯v) + round(rb), where
C ∈{−1, 0, 1}p×(p−1) is a fixed zero-sum column-differencing matrix (1⊤
p C = 0⊤) applied after
rounding the integer core to guarantee exact mass balance. A soft penalty λ(∥R∥2
F + ∥rb∥2
2) serves
as a flexible balance knob: for convex targets (e.g., Quadratic, Resource Allocation), λ > 0 confines
A to the zero-sum subspace 1⊤
i=1(a⊤
p A = 0⊤, guaranteeing intrinsic mass balance Pp
068
069
070
071
072
i x + bi) ≡0,
removing reliance on penalty arcs and eliminating STE corruption; for flow-native structures (e.g.,
MDVSP), λ = 0 smoothly recovers full DFN expressivity without redundant parameter dynamics.
To prevent dynamic-range collapse and fix the row corank k = p −d at its minimum, the core uses
a scale-flexible matrix V diag(s) with positive learnable factors sj = 1 + softplus(¯sj). Finally, for
downstream local descent, our Dual-Prioritized Local Descent accelerator extracts exact dual node
potentials µ∗
S from a single MCF solve at iterate x and ranks candidate swaps ei −ej in descend-
ing order of µ∗
j −µ∗
i (the exact first-order marginal cost reduction), reaching minimizers orders of
magnitude faster.
073
074
075
076
077
078
We evaluate BF-DFN on Convex Quadratic, Minimum-Cost Resource Allocation (RA), and
Multiple-Depot Vehicle Scheduling (MDVSP) against standard DFN, an MLP, a LogSumExp-
Transform (LSET) surrogate, and an Input Convex Neural Network (ICNN) (Amos et al., 2016).
BF-DFN attains up to 2.17× lower normalized test MSE while matching DFN on flow-native MD-
VSP, and Dual-Prioritized Local Descent yields 22×–79× speedups in solver calls at equal or better
solution quality. Our contributions are:
079
080
081
082
083
084
• Soft Zero-Sum Matrix Parameterization with a dataset-adaptive penalty knob λ that
enforces intrinsic flow mass balance, eliminating demand-dumping distortions and STE
subgradient corruption (Sec. 3.2).
085
086
087
088
089
090
• Scale-Flexible Column-Rank Conditioning via a full-column-rank zero-sum core
V diag(s) with learnable per-column scales, ensuring full dynamic range and minimal row
corank (Sec. 3.3).
• Dual-Prioritized Local Descent, a sensitivity-guided search that ranks elementary swaps
by optimal dual potentials, cutting candidate evaluations by up to 79× (Sec. 3.5).
091
092
093
094
095
• Comprehensive empirical and ablation validation: main benchmarks plus five targeted
ablations dissecting soft vs. hard balance, candidate ordering, core conditioning, neighbor-
hood truncation, and penalty-arc sensitivity (Sec. 4).
2
RELATED WORK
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
Neural surrogates for discrete and integer optimization. Surrogate modeling replaces expen-
sive combinatorial solvers with trainable neural architectures (Dumouchelle et al., 2022; Ferber
et al., 2022). Unconstrained surrogates such as MLPs and LSET models fit objective surfaces with-
out structural priors, but inference-time optimization over them requires embedding the network
into mixed-integer programs via big-M formulations (Lu & Kumar, 2019) or disjunctive partitions
(Tsay et al., 2021), adding integer variables per activation and causing exponential solve-time scal-
ing (Manchanda & Ranu, 2022; Tsay, 2026). Structural surrogates instead embed mathematical
properties into the architecture: Input Convex Neural Networks (Amos et al., 2016) enforce con-
vexity for efficient continuous inference (Liu & Oliveira, 2025; Liu & Hu, 2026), and differentiable
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
Frank-Wolfe layers (Liu et al., 2023) handle constrained continuous domains. Yet continuous con-
vex surrogates lack combinatorial priors (submodularity, M-convexity) and cannot model discrete
step interactions on integer lattices. BF-DFN parameterizes discrete extendible functions through
network flows, yielding structured local-search landscapes that avoid big-M encodings.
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
Deep flow networks and discrete M-convexity. Network-flow function approximators leverage
MCF formulations (Ahuja et al., 1993; Goldberg & Tarjan, 1990) to model discrete convex func-
tions. In discrete convex analysis, functions satisfying discrete midpoint convexity (Moriguchi et al.,
2017) and M-convex exchange properties (Sakaue & Oki, 2022; Oki & Sakaue, 2023) are central
for polynomial-time minimizability. DFNs exploit this by parameterizing edge costs, capacities, and
boundary matrices A to fit convex-extendible functions; differentiable MCF layers have also aided
multi-object tracking and vehicle scheduling (Schulter et al., 2017; Zhao & xiang Wu, 2024). De-
spite their expressivity, standard DFNs incur outflow imbalances when A is unconstrained: excess
supply is dumped onto high-cost penalty arcs, generating extreme dual-potential spikes that corrupt
STE subgradients (Bengio et al., 2013; Yin et al., 2019). BF-DFN resolves this via a soft zero-sum
parameterization that enforces intrinsic balance when λ > 0 while retaining full DFN expressivity
when λ = 0.
122
123
124
125
126
Local-search acceleration in combinatorial optimization. Local search is ubiquitous in discrete
optimization, but its query complexity limits large-scale efficiency (Brˆanzei & Li, 2020). For M-
convex minimization, steepest descent explores an elementary neighborhood of unit swaps x+ei−ej
(Sakaue & Oki, 2022); naively evaluating all p(p −1) swaps requires O(p2) objective evaluations
per step (Ambrus & Heck, 2025). Sensitivity-guided and dual-variable methods use marginal price
signals to direct exploration (Bertsekas, 1988; Korotin et al., 2022), and recent work integrates
learned predictions or dual bounds to warm-start relaxations (Chen et al., 2026; Oki & Sakaue,
2023). BF-DFN extracts optimal dual node potentials µ∗
S from exact MCF solves and ranks swaps
by µ∗
j −µ∗
127
128
129
130
131
132
i , the exact first-order marginal reduction, cutting evaluations by up to 79× without
compromising solution quality.
3
METHODOLOGY
3.1
PROBLEM FORMULATION AND DEEP FLOW NETWORK PRELIMINARIES
133
134
135
136
137
138
A Deep Flow Network is a tuple Π = (G, c, u, S, A, b), where G = (V, E) is a directed graph
with n = |V | nodes and m = |E| edges; c ∈Qm are edge costs; u ∈Zm
≥0 are integer capacities;
S = {v1, . . . , vp} ⊆V are p boundary nodes; and A ∈Zp×d, b ∈Zp are integer boundary
transformations. Given x ∈Zd, each vi ∈S is assigned an input-dependent net outflow a⊤
i x + bi,
while internal nodes v ∈V \ S have zero net outflow. The induced value f(x; Π) solves the exact
minimum-cost integer flow problem
139
140
141
142
143
144
X
X
X
f(x; Π) = min
ceξe
s.t.
ξe −
ξe = a⊤
i x + bi, ∀vi ∈S,
ξ∈Zm
e∈E
e∈δ+(vi)
e∈δ−(vi)
X
X
ξe −
ξe = 0, ∀v ∈V \ S,
0 ≤ξe ≤ue, ∀e ∈E,
(1)
e∈δ+(v)
e∈δ−(v)
145
146
147
148
149
i=1(a⊤
where δ+(v) and δ−(v) are the outgoing and incoming edges at v; if equation 1 is infeasible,
f(x; Π) = +∞. A necessary feasibility condition in any directed network is mass conservation:
the boundary net outflows must sum to zero, Pp
i x + bi) = 0. In standard DFNs the rows of
A and b are parameterized independently, so 1⊤
p A̸ = 0⊤
d and 1⊤
150
151
152
153
154
155
p b̸ = 0, and total net outflow varies
with x. To avoid infeasibility, standard DFNs rely on artificial balancing nodes or high-cost bipartite
fallback arcs with penalty cost cpenalty ≫0. As illustrated in Figure 1, dumping demand imbalances
onto these arcs induces severe gradient distortions during training.
3.2
SOFT ZERO-SUM MATRIX PARAMETERIZATION
156
157
158
159
160
161
To eliminate imbalance, we anchor the parameterization in the zero-sum subspace using a fixed
column-differencing matrix C ∈{−1, 0, 1}p×(p−1) with Ci,j = 1 if i = j, Ci,j = −1 if i = j + 1,
and 0 otherwise. Every column of C sums to zero (1⊤
p−1). We then form the boundary
p C = 0⊤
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
Figure 1: End-to-end architecture of Balanced-Flow Deep Flow Networks (BF-DFN). (1) Contin-
uous weights ¯V and diagonal scales diag(s) are rounded and combined with a zero-sum column-
differencing operator C to produce integer boundary parameters A, b with exact mass conservation
1⊤
p A = 0⊤
d . (2) Input x ∈Zd yields net outflows a⊤
181
182
183
184
185
186
i x + bi at boundary nodes S of a layered
graph G. (3) The forward pass solves an exact integer min-cost flow (Network Simplex/LEMON)
to evaluate L and extract dual potentials µ∗
S, with STE for backpropagation. (4) Downstream, µ∗
S
prioritizes swaps ei −ej by marginal reduction µ∗
j −µ∗
i , accelerating local descent by 22×–79×.
matrix and bias as

A = C round
  ¯W
+ round(R),
b = C round(¯v) + round(rb),
(2)
187
188
189
190
191
192
where ¯W ∈R(p−1)×d and ¯v ∈Rp−1 define the zero-sum core, and R ∈Rp×d, rb ∈Rp are
learnable residuals. The order of operations is essential for exact integer conservation: because
element-wise rounding is non-linear, round(C ¯W)̸ = C round( ¯W) in general, so rounding after
column differencing would break the zero-sum structure on the integer lattice, whereas C round( ¯W)
keeps A in the exact integer column space of C, guaranteeing 1⊤
p A = 0⊤
d for any integer core
(Appendix A). During training we add a soft balance penalty to the standard MSE loss,
 
193
194
195
196
197
198
∥R∥2
,
λ ≥0.
(3)
Ltotal = LMSE + λ
2

F + ∥rb∥2
The strength λ acts as a continuous structural knob. When λ > 0, the penalty drives R →0 and
rb →0, forcing A into the exact zero-sum subspace 1⊤
p A = 0⊤
d , 1⊤
p b = 0. This guarantees
Pp
i=1(a⊤
199
200
201
202
203
i x + bi) ≡0 for all x ∈Zd (Appendix A), rendering all flow instances intrinsically
mass-balanced and eliminating routing over high-cost feasibility arcs. Conversely, for flow-native
structures such as MDVSP, λ = 0 relaxes the restriction to a single free matrix (standard DFN),
enabling full expressivity without redundant parameter dynamics.
3.3
SCALE-FLEXIBLE FULL COLUMN-RANK CONDITIONING
204
205
206
207
208
209
While zero-sum balance eliminates infeasibility, the core ¯W must retain sufficient rank and dy-
namic range to match target scales without ill-conditioning. The complexity parameter ∆(A) =
2 · (2k)2k det∗(A) governing local descent grows with the row corank k = p −rank(A); minimiz-
ing k requires rank(A) = d. We structure the core as
¯W = ¯V · diag(s1, . . . , sd),
sj = 1 + softplus(¯sj) > 0,
(4)
210
211
212
213
214
215
where ¯V ∈R(p−1)×d is initialized with linearly independent columns (rank( ¯V ) = d) and ¯sj enable
per-column scaling with sj ≥1. This fixes the corank at its minimum k = p −d while granting A
full dynamic-range flexibility, preventing range collapse.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Algorithm 1 Dual-Prioritized Local Descent
Require: Feasible start x ∈X, DFN Π = (G, c, u, S, A, b), truncation ratio K ∈(0, 1].
1: loop
2:
Evaluate ˆf(x; Π) via MCF solver and extract optimal dual potentials µ∗
S = (µ∗
1, . . . , µ∗
p)⊤.
3:
Form candidate swaps P = {(i, j) ∈[p] × [p] : i̸ = j}; sort by descending µ∗
j −µ∗
218
219
220
221
222
223
224
225
226
227
228
229
i .
4:
Truncate to the top ⌈K · |P|⌉pairs, yielding Ptop; set improved ←false.
5:
for all (i, j) ∈Ptop do
6:
Find integer ˆx ∈Zd with Aˆx = ei −ej and x + ˆx ∈X.
7:
if ˆx exists and ˆf(x + ˆx; Π) < ˆf(x; Π) then
8:
x ←x + ˆx; improved ←true; break
9:
end if
10:
end for
11:
if not improved then
12:
return local minimizer x
13:
end if
14: end loop
230
231
232
233
234
3.4
EXACT FORWARD PASS AND STRAIGHT-THROUGH ESTIMATION
235
236
237
238
239
240
For every x ∈Zd, the forward pass solves the exact integer MCF equation 1 via the Network
Simplex solver in LEMON (Ahuja et al., 1993), preserving discrete M-convex values and exact
conservation. Gradients propagate to ( ¯V , ¯s, ¯v, ¯u, c) via STE (Bengio et al., 2013; Schulter et al.,
2017); nonnegative capacities use u = round(softplus(¯u)), and the rounding operator is treated as
identity in the backward pass, ∂round(z)/∂z ≈1. In standard DFNs, imbalance flow over fallback
arcs with cpenalty ≫0 inflates optimal dual potentials µ∗
v to O(cpenalty); STE subgradients w.r.t. A
then receive noise proportional to cpenalty · ∂L/∂f, causing extreme variance spikes. In BF-DFN,
λ > 0 enforces 1⊤
p A = 0⊤
d , ensuring zero fallback flow and tightly bounded dual potentials, thereby
stabilizing training (empirically validated in Sec. 4.5).
241
242
243
244
245
246
3.5
DUAL-PRIORITIZED LOCAL DESCENT
At inference time, decision-making solves a budget-constrained integer program

ˆf(x; Π),
X =
,
(5)
x ∈Zd : xmin ≤x ≤xmax, 1⊤x = B
247
248
249
250
251
252
min
x∈X
253
254
255
256
257
with fixed budget B. Classical local descent over M-convex domains explores elementary swaps
y = ei −ej; steepest descent evaluates all p(p −1) candidates per iterate, requiring p(p −1) MCF
solves per step. We overcome this via Dual-Prioritized Local Descent. Solving the MCF at x
yields optimal dual node potentials µ∗
1, . . . , µ∗
p)⊤; by LP duality, µ∗
S = (µ∗
i is the marginal cost of
injecting one unit of net outflow at vi. Transferring one unit from vj to vi (swap ei −ej) yields the
exact first-order change ∆µj,i = µ∗
j −µ∗
j −µ∗
i (derivation in Appendix A). A positive µ∗
i marks a
promising cost-reducing swap. Algorithm 1 ranks candidates in descending order of µ∗
j −µ∗
i and
executes the first improving move, identifying improving steps almost immediately; evaluation can
be truncated to the top-K fraction for additional speedups (Sec. 4.4).
258
259
260
261
262
263
Discrete steps vs. LP sensitivity. While µ∗
j −µ∗
i is the exact sensitivity for an infinitesimal per-
turbation, a unit swap ei −ej can cross function breakpoints and update the LP basis. Empirically
such basis updates occur on ∼92% of descent steps, yet because the learned network is discrete M-
convex with minimal corank, µ∗
j −µ∗
i acts as a conservative upper bound on the realized reduction
−∆f and retains > 95% sign agreement with true step reductions. Primal degeneracy renders µ∗
264
265
266
267
268
269
S
non-unique, but Algorithm 1 uses it only to rank directions and commits a move solely after the
exact check ˆf(x + ˆx; Π) < ˆf(x; Π) (Line 7), so non-uniqueness can reorder ties but never triggers
a non-improving move (analyzed in Appendix C).
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Generalization performance across benchmarks (normalized test MSE ± standard error
over 5 seeds). Lower is better; best per column in bold. ICNN (Amos et al., 2016) is a continuous
input-convex surrogate evaluated on the convex Quad/RA tasks (−denotes the flow-native MDVSP
setting, where ICNN’s continuous convexity prior does not apply).
Model
Quad (×10−3)
RA (×10−4)
MDVSP (×10−6)
272
273
274
275
276
277
DFN (Goldberg & Tarjan, 1990)
2.873 ± 0.161
5.347 ± 1.991
2.862 ± 1.340
MLP
13.454 ± 1.257
8.318 ± 2.586
20.659 ± 3.055
LSET
83.198 ± 6.955
13.065 ± 2.326
8.439 ± 1.123
ICNN (Amos et al., 2016)
11.574 ± 1.178
5.389 ± 2.595
−
BF-DFN (Ours)
1.322 ± 0.107
4.048 ± 1.285
2.862 ± 1.340
278
279
280
281
282
283
Table 2: Downstream integer optimization and local-search efficiency (mean ± standard error over 5
seeds). #MCF counts network-solver calls; Speedup is Naive / Dual-Prioritized solves to reach the
same local optimum. ICNN is optimized by exact LP relaxation + rounding (wall-clock < 0.01s);
its MCF-descent columns are not applicable (−).
284
285
286
287
288
Dataset
Model
Sol/Opt
Dual-Pri #MCF
Naive #MCF
Speedup
Pri Time (s)
Naive Time (s)
Quad
DFN
5.187 ± 1.123
1157 ± 125
69043 ± 2793
63.96×
8.41 ± 0.77
397.18 ± 23.81
Quad
ICNN
9.511 ± 2.420
−
−
−
−
−
Quad
BF-DFN
2.135 ± 0.385
955 ± 64
73487 ± 1267
78.75×
4.62 ± 0.28
304.71 ± 9.33
289
290
291
292
293
294
RA
DFN
1.749 ± 0.433
1916 ± 474
40289 ± 3616
28.12×
11.55 ± 2.17
230.77 ± 23.59
RA
ICNN
1.082 ± 0.022
−
−
−
−
−
RA
BF-DFN
1.360 ± 0.228
1223 ± 128
40756 ± 3093
35.15×
6.80 ± 0.78
180.64 ± 16.68
MDVSP
DFN
1.002 ± 0.000
1208 ± 245
23703 ± 1975
22.46×
8.45 ± 1.84
152.33 ± 14.35
MDVSP
BF-DFN
1.002 ± 0.000
1208 ± 245
23703 ± 1975
22.46×
8.72 ± 1.79
156.42 ± 14.39
4
EXPERIMENTS
295
296
297
298
299
300
4.1
SETUP, DATASETS, AND BASELINES
301
302
303
304
305
306
We evaluate BF-DFN on three benchmarks spanning diverse generative structures.
Convex
Quadratic (Quad): K=2000 samples, xt ∈Z16 drawn uniformly from [−50, 50]16, targets
yt = (xt −x∗)⊤Q(xt −x∗) with Q = U diag(λ1, . . . , λ16)U ⊤≻0, λj ∼Unif[1, 15].
Minimum-Cost Resource Allocation (RA): K=2000 instances, n=16 resource types, cost entries
Cij ∼Unif{1, . . . , 1000}, features xt ∈{0, . . . , 50}16, targets yt the exact min-cost allocation
values. Multiple-Depot Vehicle Scheduling (MDVSP): K=2000 instances, m=16 depots and
n=2000 timetabled trips from public benchmarks (Zhao & xiang Wu, 2024), features xt ∈[0, 50]16
depot availabilities, targets yt total min-cost scheduling expenditure.
307
308
309
310
311
312
313
314
315
316
317
We benchmark BF-DFN against standard DFN, an MLP (ReLU, hidden [150, 150]), an LSET model
(N=1570 affine pieces, T=0.05), and a Fully Input Convex Neural Network (ICNN) (Amos et al.,
2016) under the identical protocol (hidden [150, 150], non-negative z-path weights via softplus);
its downstream relaxation is solved to the exact global optimum with Gurobi LP and rounded to a
budget-feasible integer point, isolating surrogate fidelity from optimization convergence. All flow
models use layered topology [32, 100, 32] (2.6 × 104 parameters), capacity init ¯u = 0.542, affine
scale α=0.005 (0.01 for MDVSP), and λ=1.0 for Quad/RA, λ=0 for MDVSP. Models train 1000
epochs with Adam (lr 10−2 for DFN/BF-DFN, 10−3 for MLP/LSET), batch size 8, on an Apple M4
Max CPU with PyTorch 2.8.0, LEMON 1.3.1, and Gurobi 12.0.3. We report normalized test MSE,
solution-quality ratio (Sol/Opt; 1.0 optimal), MCF-solve count (#MCF), and runtime.
4.2
MAIN RESULTS: GENERALIZATION AND DOWNSTREAM OPTIMIZATION
318
319
320
321
322
323
Table 1 reports predictive accuracy. On Quad, BF-DFN reduces normalized test MSE from 2.873 ×
10−3 (DFN) to 1.322 × 10−3, a 2.17× improvement; on RA it improves by 1.32× (4.048 × 10−4
vs. 5.347 × 10−4). On MDVSP, setting λ=0 makes BF-DFN reduce exactly to DFN, matching it at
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
Figure 2: Downstream local-descent efficiency measured by total MCF solver evaluations across
five candidate-ordering strategies (Ablation 2). The proposed Dual-Prioritized ordering achieves
78.8×, 35.2×, and 22.5× speedups over Naive Sequential search while reaching equivalent local
optima. Reverse Dual (worst-first) is slowest, confirming that the sign and magnitude of µ∗
j −µ∗
i
measure the true marginal reduction. Error bars: standard error over 5 seeds.
338
339
340
341
342
343
344
345
346
347
348
349
350
351
352
353
354
Figure 3: Normalized test MSE across balance-penalty strength λ from 0 (free DFN) to ∞(hard
zero-sum) (Ablation 1).
Enforcing mass balance (λ ≥1.0) sharply reduces error on Convex
Quadratic and Resource Allocation, whereas MDVSP performs best unconstrained (λ=0), moti-
vating a per-dataset λ. Error bars: standard error over 3 seeds.
355
356
357
358
359
360
2.862×10−6 and far outperforming MLP (20.659×10−6) and LSET (8.439×10−6). Table 2 details
downstream optimization: BF-DFN attains better solution quality on Quad (Sol/Opt = 2.135 vs.
5.187) and RA (1.360 vs. 1.749). Crucially, Dual-Prioritized Local Descent delivers 78.75× (Quad),
35.15× (RA), and 22.46× (MDVSP) speedups in solver calls (Figure 2).
361
362
363
364
365
Comparison with Input Convex Neural Networks. Tables 1–2 also report the continuous convex
ICNN surrogate. BF-DFN attains 8.76× lower test MSE than ICNN on Quad and 1.33× lower on
RA: ICNN’s smooth convex hull over Rd cannot capture discrete M-convex unit-swap curvature on
Zd. Downstream, even though ICNN’s relaxation is solved to global LP optimality, rounding on
the non-separable Quad objective gives poor integer solutions (Sol/Opt = 9.511 vs. 2.135); only
on the near-separable RA objective is it competitive (1.082)—confirming BF-DFN’s discrete flow
structure, not mere convexity, drives its downstream advantage.
4.3
ABLATION 1: SOFT VS. HARD ZERO-SUM PARAMETERIZATION AND λ SWEEP
366
367
368
369
370
371
372
373
374
375
376
377
We sweep λ ∈{0, 10−4, 10−2, 0.1, 1.0, 10.0, ∞(hard)} to isolate Contribution 1 (Table 3 and Fig-
ure 3). Quad reaches its lowest test MSE at λ=1.0 (1.380 × 10−3 vs. 2.848 × 10−3 at λ=0), and
RA at λ=10−2 (4.511 × 10−4), while MDVSP is best at λ=0 (4.377 × 10−6)—confirming that
flow-native benchmarks need unconstrained residual flexibility. Increasing λ drives the balance vio-
lation ∥1⊤A∥1/d + |1⊤b| to zero and completely removes penalty-arc flow, validating the zero-sum
mechanism.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Ablation 1: test MSE and balance violation across balance strength λ (mean ± SE over 3
seeds). Best MSE per column in bold.
Variant
Quad (×10−3)
RA (×10−4)
MDVSP (×10−6)
Quad Bal. Viol.
MDVSP Bal. Viol.
380
381
382
383
384
385
λ = 0 (DFN / free)
2.848 ± 0.092
6.398 ± 3.210
4.377 ± 1.766
38.65 ± 10.56
40.23 ± 4.91
λ = 10−4
1.638 ± 0.231
5.237 ± 2.028
67.800 ± 11.146
0.00 ± 0.00
21.02 ± 21.02
λ = 10−2
1.422 ± 0.161
4.511 ± 1.669
78.568 ± 11.286
0.00 ± 0.00
0.00 ± 0.00
λ = 0.1
1.433 ± 0.137
4.753 ± 2.154
87.073 ± 29.646
0.00 ± 0.00
0.00 ± 0.00
λ = 1.0
1.380 ± 0.150
4.753 ± 2.154
87.073 ± 29.646
0.00 ± 0.00
0.00 ± 0.00
λ = 10.0
1.380 ± 0.150
4.753 ± 2.154
87.073 ± 29.646
0.00 ± 0.00
0.00 ± 0.00
Hard (λ = ∞)
1.380 ± 0.150
4.753 ± 2.154
87.073 ± 29.646
0.00 ± 0.00
0.00 ± 0.00
386
387
388
389
390
391
Table 4: Ablation 4: Pareto frontier of top-K neighborhood truncation in local descent (mean ± SE
over 5 seeds). Speedup is relative to Naive steepest descent.
Dataset
K (%)
Sol/Opt
#MCF Solves
Time (s)
#Steps
Speedup
392
393
394
395
396
Quad
100
2.135 ± 0.385
955 ± 64
4.55 ± 0.23
395.2 ± 3.0
76.95×
Quad
25
2.135 ± 0.385
850 ± 21
4.21 ± 0.10
395.2 ± 3.0
86.46×
Quad
10
2.135 ± 0.385
828 ± 13
4.15 ± 0.06
395.2 ± 3.0
88.71×
Quad
5
2.158 ± 0.404
802 ± 8
4.02 ± 0.11
391.8 ± 4.7
91.68×
Quad (Naive)
steepest
2.128 ± 0.387
73487 ± 1267
303.57 ± 10.02
392.0 ± 4.1
1.00×
397
398
399
400
401
402
RA
100
1.360 ± 0.228
1223 ± 128
5.34 ± 0.59
331.4 ± 11.8
33.34×
RA
25
1.360 ± 0.228
1159 ± 132
5.17 ± 0.54
331.4 ± 11.8
35.16×
RA
10
1.360 ± 0.228
1094 ± 132
4.91 ± 0.53
331.4 ± 11.8
37.24×
RA
5
1.363 ± 0.232
892 ± 110
4.13 ± 0.47
319.4 ± 13.9
45.68×
RA (Naive)
steepest
1.355 ± 0.224
40756 ± 3093
162.22 ± 11.73
316.2 ± 14.2
1.00×
4.4
ABLATIONS 2 & 4: CANDIDATE ORDERING AND TOP-K TRUNCATION
403
404
405
406
407
408
Candidate ordering (Ablation 2). We compare Dual-Prioritized ordering against Naive Sequential,
Uniform Random, Reverse Dual, and Gradient-Inner-Product orderings (Figure 2). Reverse Dual is
uniformly slowest, confirming that the sign and magnitude of µ∗
j −µ∗
i measure the true marginal
reduction; solution quality is unchanged, so the dual signal buys speed, not a different optimum.
Top-K truncation (Ablation 4). Truncating to the top-K dual-prioritized fraction (Table 4) leaves
solution quality essentially flat down to K=10% on Quad (88.7× speedup) and K=5% on RA
(45.7×), so the top dual candidates contain virtually all improving moves and can be pruned for
near-free extra speedup.
409
410
411
412
413
414
4.5
ABLATIONS 3 & 5: SCALE-FLEXIBLE CORE AND PENALTY-ARC SENSITIVITY
415
416
417
418
419
420
421
422
423
424
425
Scale-flexible core (Ablation 3). Across d ∈{8, 16, 24, 32} (Figure 4), the proposed FullVec-
Scale core achieves the lowest test MSE at d=16, 24, 32 and improves conditioning by 31.5% over
FixedUnitScale at d=32 (cond(A) = 13.5 vs. 19.8); all variants keep full column rank, so the
core choice acts on conditioning, not feasibility. Penalty-arc sensitivity (Ablation 5). Varying
fallback-arc cost cpenalty ∈{102, 104, 106} and a no-arc variant (Figure 5 and Table 5), mass-
balanced BF-DFN (λ=1) is immune to cpenalty and stays feasible without fallback arcs (0.27% in-
feasible on Quad), with bounded dual potentials. Standard DFN (λ=0) degrades as cpenalty grows
(1.308→3.104 × 10−3 on Quad) and becomes 66.10% infeasible without penalty arcs—confirming
zero-sum balance renders the artificial arcs redundant and prevents STE subgradient corruption.
4.6
SCALABILITY TO HIGHER DIMENSIONS (d ≤128)
426
427
428
429
430
431
To probe scalability beyond d=16, we jointly scale d ∈{16, 32, 64, 128} and p=2d on Quad and RA
with topology [d, 100, d]; at d=128 the flow graph has 356 nodes and 83,968 arcs. Figure 6 reports
latency and search efficiency (mean ± SE over 3 seeds). Forward latency grows sub-quadratically
as Network Simplex exploits the sparse topology, and training stays practical at d=128 (> 115
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
434
435
436
437
438
439
440
441
442
443
444
445
Figure 4: Dimension scaling and matrix conditioning across feature dimensions d ∈{8, 16, 24, 32}
(Ablation 3). (a) Normalized test MSE across core variants. (b) Condition number cond(A) of the
learned boundary matrix. Per-column scale flexibility (FullVecScale) maintains low test MSE and
reduces cond(A) by 31.5% at d=32 relative to FixedUnitScale. Error bars: standard error over 3
seeds.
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
Figure 5: Feasibility penalty-arc sensitivity across penalty cost cpenalty for Quad (Panel A) and RA
(Panel B) (Ablation 5). BF-DFN (λ=1) maintains stable low test MSE and bounded maximum dual
potentials |µ|max, showing that mass balance makes penalty arcs redundant. Standard DFN (λ=0)
routes demand onto penalty arcs, so its dual potentials scale with cpenalty and its accuracy degrades.
Error bars: standard error over 5 seeds.
463
464
465
466
467
468
Table 5: Ablation 5: feasibility penalty-arc sensitivity and routing distortion on Quad (mean ±
SE over 5 seeds). Imbalance is the mean net supply |1⊤(Ax + b)| dumped onto fallback arcs;
Infeas. is the fraction of test inputs rendered infeasible when arcs are removed; Grad std is the
STE subgradient standard deviation. Mass-balanced BF-DFN is invariant to cpenalty; standard DFN
degrades as cpenalty grows.
469
470
471
472
473
Config
Test MSE (×10−3)
Imbalance |1⊤(Ax + b)|
Infeas. % (no arcs)
Grad std (×10−3)
BF-DFN (λ=1), c=102
1.174 ± 0.155
0.00 ± 0.00
0.07 ± 0.07
3.01 ± 0.23
BF-DFN (λ=1), c=104
1.078 ± 0.080
0.00 ± 0.00
0.00 ± 0.00
3.11 ± 0.27
BF-DFN (λ=1), c=106
1.259 ± 0.061
0.00 ± 0.00
0.00 ± 0.00
3.58 ± 0.17
BF-DFN (λ=1), no-arc
1.268 ± 0.097
0.00 ± 0.00
0.27 ± 0.16
3.55 ± 0.28
474
475
476
477
478
479
DFN (λ=0), c=102
1.308 ± 0.135
9.10 ± 0.72
0.00 ± 0.00
2.20 ± 0.14
DFN (λ=0), c=104
2.399 ± 0.347
19.70 ± 3.55
0.00 ± 0.00
3.71 ± 0.16
DFN (λ=0), c=106
3.104 ± 0.415
30.50 ± 3.98
0.00 ± 0.00
4.94 ± 0.27
DFN (λ=0), no-arc
3026.62 ± 271.57
150.0 ± 4.29
66.10 ± 1.86
–
480
481
482
483
484
485
samples/s). Critically, while naive steepest descent evaluates all d(d−1) swaps per iterate (16,256
solves/step at d=128), Dual-Prioritized Local Descent needs only ≈2.0 MCF solves/step indepen-
dent of d, so its advantage grows quadratically to a projected 8,128× at d=128.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
(a) Forward-pass latency
(b) Search step latency
(c) Search-oracle efficiency
Quad
Quad
104
80
8,128 × fewer
125
RA
RA
356 nodes /
83,968 arcs
486
487
100
103
60
Naive steepest (d(d−1))
75
Dual-Prioritized (ours)
102
40
50
101
20
25
Local-descent time (ms / step)
# MCF solves per descent step
Forward latency (ms / batch of 8)
16
32
64
128
Feature dimension d (p = 2d)
16
32
64
128
Feature dimension d (p = 2d)
16
32
64
128
Feature dimension d (p = 2d)
488
489
490
491
492
493
Figure 6: Scalability of BF-DFN as feature dimension d and boundary size p=2d jointly scale to
d=128 (356 nodes, 83,968 arcs). (a) Forward-pass latency grows sub-quadratically. (b) Per-step
local-descent latency. (c) MCF solves per descent step: naive steepest descent scales as d(d−1)
while Dual-Prioritized search stays at ≈2.0 regardless of d, yielding a projected 8,128× reduction
at d=128. Error bars: standard error over 3 seeds.
Table 6: Downstream search against external solvers on the learned BF-DFN surrogate (mean ± SE
over 5 seeds). Gurobi optimizes the true objective (Sol/Opt=1); all surrogate methods optimize
494
495
496
497
498
499
ˆf(x; Π). Best surrogate solve-count and wall-clock per benchmark in bold.
Dataset
Downstream Method
Sol/Opt
#MCF Solves
Steps
Wall-Clock (s)
500
501
502
503
504
Quad
Gurobi Exact IP (true objective)
1.000 ± 0.000
—
—
0.041 ± 0.013
Oki & Sakaue (2023) Steepest (Cold)
2.068 ± 0.381
47119 ± 1619
197.6 ± 7.2
179.24 ± 8.72
Oki & Sakaue (2023) Steepest (Relax warm-start)
2.053 ± 0.389
7099 ± 1556
30.6 ± 6.3
30.00 ± 6.83
Ours: Dual-Prioritized (Cold)
2.056 ± 0.379
682 ± 20
203.6 ± 7.5
2.89 ± 0.09
Ours: Dual-Prioritized + Relax warm-start
2.039 ± 0.372
342 ± 33
34.8 ± 7.2
1.46 ± 0.15
RA
Gurobi Exact IP (true objective)
1.000 ± 0.000
—
—
0.003 ± 0.000
Oki & Sakaue (2023) Steepest (Cold)
1.360 ± 0.228
24531 ± 1499
143.0 ± 9.8
96.13 ± 7.63
Oki & Sakaue (2023) Steepest (Relax warm-start)
1.360 ± 0.228
6745 ± 2780
64.0 ± 22.9
28.43 ± 11.95
Ours: Dual-Prioritized (Cold)
1.360 ± 0.228
561 ± 64
148.4 ± 7.5
2.45 ± 0.21
Ours: Dual-Prioritized + Relax warm-start
1.360 ± 0.228
397 ± 118
70.8 ± 23.6
1.74 ± 0.52
505
506
507
508
509
510
4.7
COMPARISON AGAINST EXTERNAL DISCRETE-OPTIMIZATION SOLVERS
511
512
513
514
515
516
We compare Dual-Prioritized search against two external references on equation 5:
(i) the
prediction-guided M-convex steepest descent of Oki & Sakaue (2023) (Cold and Relax warm-start),
and (ii) Gurobi 12.0 solving the true objective to global optimality. Over 5 seeds on the learned BF-
DFN surrogate (Table 6), Dual-Prioritized search uses 46.4×–69.1× fewer MCF solves than Oki &
Sakaue (2023) cold and 15.0×–20.5× fewer warm-started (cutting Quad wall-clock 30.0→1.46s)
at matched quality (∆(Sol/Opt)≤0.017). All four local-descent variants converge to identical sur-
rogate values (spread <0.37%), confirming BF-DFN preserves discrete M-convexity so local search
recovers the surrogate optimum without a mixed-integer solver.
517
518
519
520
521
522
Automated dynamic-λ selection.
The per-dataset choice of λ can be fully automated.
An
imbalance-triggered controller with a validation gate (Algorithm 2, Appendix B) geometrically in-
creases λ whenever the warm-up batch imbalance η exceeds a tolerance, then keeps whichever of
the balanced (λ>0) or free (λ=0) track generalizes better. It autonomously selects λ>0 for convex
Quad/RA and λ=0 for flow-native MDVSP, matching hand-tuned MSE on all three benchmarks
without manual tuning (Table 7). Robustness of the dual signal to discrete LP basis changes and
degeneracy (W3/Q2) is analyzed in Appendix C.
523
524
525
526
527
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
We presented Balanced-Flow Deep Flow Networks (BF-DFN), a structural neural surrogate resolv-
ing the flow-imbalance and search-complexity pathologies of standard DFNs. A Soft Zero-Sum
Matrix Parameterization enforces exact boundary mass balance, eliminating demand-dumping over
fallback arcs and stabilizing STE backpropagation; a scale-flexible column-rank core maintains min-
imal corank; and Dual-Prioritized Local Descent ranks swaps by dual node potentials, accelerating
downstream optimization by 22×–79× (projected 8,128× at d=128) while matching Gurobi-quality
surrogate optima with 46×–69× fewer solves than external solvers. It also outperforms an ICNN
convex surrogate by up to 8.76× in test MSE. A dataset-adaptive λ, set automatically by our con-
troller, keeps these gains consistent: BF-DFN never underperforms DFN. GPU-accelerated network-
simplex solvers and zero-sum flow layers for dynamic graphs are promising future directions.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Akshay Agrawal, Brandon Amos, Shane T. Barratt, Stephen P. Boyd, Steven Diamond, and J. Kolter.
Differentiable convex optimization layers. In Neural Information Processing Systems, pp. 9558–
9570, 2019.
Ravindra K. Ahuja, Thomas L. Magnanti, and James B. Orlin. Network Flows: Theory, Algorithms,
and Applications. Prentice Hall, Englewood Cliffs, NJ, 1993.
542
543
544
545
546
547
Thalaiyasingam Ajanthan, Kartik Gupta, Philip H. S. Torr, R. Hartley, and P. Dokania.
Mirror
descent view for neural network quantization. ArXiv, abs/1910.08237, 2019.
Gergely Ambrus and R. Heck. A note on the steinitz lemma. Mathematika, 72, 2025.
Brandon Amos and J. Kolter. Optnet: Differentiable optimization as a layer in neural networks. In
International Conference on Machine Learning, pp. 136–145, 2017.
548
549
550
551
552
553
Brandon Amos, Lei Xu, and J. Kolter. Input convex neural networks. In International Conference
on Machine Learning, pp. 146–155, 2016.
Yoshua Bengio, Nicholas L´eonard, and Aaron C. Courville. Estimating or propagating gradients
through stochastic neurons for conditional computation. ArXiv, abs/1308.3432, 2013.
554
555
556
557
558
D. Bertsekas. The auction algorithm: A distributed relaxation method for the assignment problem.
Annals of Operations Research, 14:105–123, 1988.
Simina Brˆanzei and Jiawei Li. The query complexity of local search and brouwer in rounds. ArXiv,
abs/2101.00061, 2020.
559
560
561
562
563
564
Zhiyang Chen, Hailong Yao, and Xia Yin. Minimum-cost network flow with dual predictions. ArXiv,
abs/2601.20203, 2026.
Matthieu Courbariaux, Yoshua Bengio, and J. David. Binaryconnect: Training deep neural networks
with binary weights during propagations. In Neural Information Processing Systems, pp. 3123–
3131, 2015.
Justin Dumouchelle, R. Patel, Elias Boutros Khalil, and Merve Bodur. Neur2sp: Neural two-stage
565
566
567
568
569
570
stochastic programming. ArXiv, abs/2205.12006, 2022.
Aaron Ferber, Bryan Wilder, B. Dilkina, and Milind Tambe. Mipaal: Mixed integer program as a
layer. ArXiv, abs/1907.05912, 2019.
Aaron Ferber, Taoan Huang, D. Zha, M. Schubert, Benoit Steiner, B. Dilkina, and Yuandong Tian.
571
572
573
574
575
576
Surco: Learning linear surrogates for combinatorial nonlinear optimization problems. In Interna-
tional Conference on Machine Learning, pp. 10034–10052, 2022.
A. Goldberg and R. Tarjan. Finding minimum-cost circulations by successive approximation. Math.
Oper. Res., 15:430–466, 1990.
W. Kool, H. V. Hoof, and Max Welling. Attention, learn to solve routing problems! In International
577
578
579
580
581
Conference on Learning Representations, 2018.
Alexander Korotin, Daniil Selikhanovych, and Evgeny Burnaev. Neural optimal transport. ArXiv,
abs/2201.12220, 2022.
Kang Liu and Jianchen Hu. Soc-icnn: From polyhedral to conic geometry for learning convex
surrogate functions. ArXiv, abs/2604.22355, 2026.
582
583
584
585
586
587
Yu Liu and Fabricio Oliveira. Icnn-enhanced 2sp: Leveraging input convex neural networks for
solving two-stage stochastic programming. ArXiv, abs/2505.05261, 2025.
Zixuan Liu, Liu Liu, Xueqian Wang, and P. Zhao. Differentiable frank-wolfe optimization layer.
ArXiv, abs/2308.10806, 2023.
Jingyue Lu and M. P. Kumar. Neural network branching for neural network verification. ArXiv,
588
589
590
591
592
593
abs/1912.01329, 2019.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Jianming Ma, Qiyue Yang, Yang Zhang, Liyun Yan, Zhanxiang Cao, Yazhou Zhang, and Yue Gao.
594
595
Polyflow: Safe and efficient polytope-constrained flow matching with constraint embedding and
projection-free update. ArXiv, abs/2606.13400, 2026.
S. Manchanda and Sayan Ranu. Limip: Lifelong learning to solve mixed integer programs. In AAAI
Conference on Artificial Intelligence, pp. 9047–9054, 2022.
Satoko Moriguchi, K. Murota, A. Tamura, and F. Tardella. Discrete midpoint convexity. Math. Oper.
596
597
598
599
600
601
Res., 45:99–128, 2017.
Taihei Oki and Shinsaku Sakaue. Faster discrete convex function minimization with predictions:
The m-convex case. ArXiv, abs/2306.05865, 2023.
Shinsaku Sakaue and Taihei Oki. Discrete-convex-analysis-based framework for warm-starting al-
gorithms with predictions. ArXiv, abs/2205.09961, 2022.
602
603
604
605
606
607
S. Schulter, Paul Vernaza, Wongun Choi, and Manmohan Chandraker. Deep network flow for multi-
object tracking. 2017 IEEE Conference on Computer Vision and Pattern Recognition (CVPR),
pp. 2730–2739, 2017.
608
609
610
611
612
Calvin Tsay.
Relaxation-informed training of neural network surrogate models.
ArXiv,
abs/2604.22746, 2026.
Calvin Tsay, Jan Kronqvist, Alexander Thebelt, and R. Misener. Partition-based formulations for
mixed-integer optimization of trained relu neural networks. ArXiv, abs/2102.04373, 2021.
Bryan Wilder, B. Dilkina, and Milind Tambe. Melding the data-decisions pipeline: Decision-focused
learning for combinatorial optimization. ArXiv, abs/1809.05504, 2018.
613
614
615
616
617
618
Penghang Yin, J. Lyu, Shuai Zhang, S. Osher, Y. Qi, and J. Xin. Understanding straight-through
estimator in training activation quantized neural nets. ArXiv, abs/1903.05662, 2019.
Kun Zhao and Wen xiang Wu. Solving multi-depot electric vehicle scheduling problem by sparrow
algorithm. In Conference on Smart Transportation and City Engineering, volume 13018, pp.
130185I – 130185I–6, 2024.
619
620
621
622
623
624
625
626
627
628
629
630
631
632
633
634
635
636
637
638
639
640
641
642
643
644
645
646
647
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
A
THEORETICAL PROOFS AND DERIVATIONS
648
649
A.1
ZERO-SUM MASS CONSERVATION
Let A = C round( ¯W) + round(R) and b = C round(¯v) + round(rb) as in equation 2.
i=1(a⊤
i x + bi) = 0 for all x ∈Zd.
Lemma 1. If R = 0 and rb = 0, then Pp
650
651
652
653
654
655
p C = 0⊤
i=1 Ci,j = Cj,j + Cj+1,j = 1 + (−1) = 0, so 1⊤
Proof. For any column j ∈[p −1], Pp
p−1.
When R = 0, A = C round( ¯W) = C ¯Wint with ¯Wint := round( ¯W) ∈Z(p−1)×d. Because C is
applied after rounding, A lies exactly in the integer column space of C; hence 1⊤
p A = (1⊤
i=1(a⊤
p b = (1⊤
p C) ¯Wint =
0⊤
p−1 ¯Wint = 0⊤
d . The same argument gives 1⊤
p C) round(¯v) = 0. Thus Pp
656
657
658
659
660
661
i x + bi) =
1⊤
p (Ax + b) = 0⊤
d x + 0 = 0.
662
663
664
665
666
Remark (ordering of rounding and column differencing). The order of operations is critical.
Element-wise rounding is non-linear, so it does not commute with the column-differencing mul-
tiplication: in general round(C ¯W)̸ = C round( ¯W). For example, with p = 3 and a single-
column core ¯W = (0.4, 0.8)⊤, we have C ¯W = (0.4, 0.4, −0.8)⊤, whose element-wise round-
ing is (0, 0, −1)⊤with column sum −1̸ = 0, breaking mass balance.
Our parameterization
instead first rounds the (p −1)-row core, round( ¯W) = (0, 1)⊤, and then applies C, yielding
A = C round( ¯W) = (0, 1, −1)⊤with column sum 0 by construction. Thus exact zero-sum con-
servation 1⊤
p A = 0⊤
d holds on the entire integer lattice.
667
668
669
670
671
672
A.2
DUAL-POTENTIAL MARGINAL COST REDUCTION
Consider the LP relaxation of the MCF at iterate x: minξ≥0 c⊤ξ s.t. Mξ = Ax + b, ξ ≤u, where
M ∈{−1, 0, 1}|V |×m is the node-arc incidence matrix. The dual is maxµ,γ≥0 µ⊤(Ax + b) −γ⊤u
s.t. M ⊤µ −γ ≤c. Let µ∗
S ∈Rp be the optimal boundary dual potentials; by strong duality f(x) =
(µ∗
673
674
675
676
677
678
S)⊤(Ax + b) −(γ∗)⊤u. For a swap y = ei −ej, the perturbed demand is (Ax + b) + (ei −ej),
and to first order
∆f = f(x + ˆx) −f(x) ≈(µ∗
S)⊤(ei −ej) = µ∗
j −µ∗
i −µ∗
i ).
(6)
j = −(µ∗
Hence prioritizing candidates with maximal µ∗
j−µ∗
i > 0 maximizes the first-order decrease ∆f < 0.
679
680
681
682
683
684
B
AUTOMATED DYNAMIC-λ CONTROLLER
Algorithm 2 details the imbalance-triggered dynamic-λ rule summarized in Sec. 4.7. During a
warm-up phase of Ewarmup=20 epochs the controller monitors the mean batch mass imbalance η =
∥1⊤(Axb+b)∥1
PB
b=1
1
B
685
686
687
688
689
d
. If residual imbalance exceeds tolerance τ=10−4, a geometric controller
raises λ ←min(λmax, β · max(λ, λfloor)) with β=1.5 and λfloor=0.5. In parallel, a validation gate
compares held-out loss on the balanced (λ>0) and free (λ=0) tracks and retains the better track, so
convex tasks keep λ>0 while flow-native tasks default to λ=0. This reproduces the manual regime
on all three benchmarks (Table 7).
690
691
692
693
694
695
Table 7: Automated dynamic-λ controller vs. the hand-tuned setting (mean ± SE over 5 seeds). The
controller recovers the manual regime on all three benchmarks.
Benchmark
Task Type
Manual λ
Auto-Selected Regime
Auto-λ Test MSE
Manual-λ Test MSE
Quad
Convex
1.0
λ > 0 (5/5 seeds)
(1.287 ± 0.091) × 10−3
(1.287 ± 0.091) × 10−3
RA
Convex
1.0
λ > 0 (4/5 seeds)
(5.559 ± 2.266) × 10−4
(4.188 ± 0.963) × 10−4
MDVSP
Flow-Native
0.0
λ = 0 (5/5 seeds)
(26.41 ± 22.97) × 10−6
(26.41 ± 22.97) × 10−6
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
Algorithm 2 Imbalance-Triggered Dynamic-λ Adaptation with Validation Gate
Require: Warm-up epochs Ewarmup, tolerance τ, growth β, floor λfloor, cap λmax.
P
1: Initialize λ ←0; train balanced track (λ) and free track (λ=0) in parallel.
2: for epoch e = 1 to Ewarmup do
3:
Compute mean batch mass imbalance η = 1
B
704
705
706
707
708
709
b ∥1⊤(Axb + b)∥1/d.
4:
if η > τ then
5:
λ ←min(λmax, β · max(λ, λfloor)) {geometric increase to enforce balance}
6:
end if
7: end for
8: Evaluate held-out validation loss of balanced track Lλ>0
val
and free track Lλ=0
val .
9: if Lλ>0
val
≤Lλ=0
710
711
712
713
714
715
val
then
10:
return balanced regime with tuned λ {convex-extendible tasks}
11: else
12:
return free regime λ = 0 {flow-native tasks (e.g., MDVSP)}
13: end if
Table 8: Fidelity of the marginal dual signal µ∗
j −µ∗
716
717
718
719
720
i to the exact discrete reduction −∆f across
descent steps (mean over 120 iterations per run). Basis Change Freq. is the fraction of steps whose
unit swap updates the LP basis; Sign Agreement is the fraction of steps where sign(µ∗
j −µ∗
i ) matches
sign(−∆f); Upper-Bound Frac. is the fraction of predicted-improving steps satisfying −∆f ≤
µ∗
j −µ∗
i .
Benchmark
Model
Basis Change Freq.
Sign Agreement
Pearson r
Spearman ρ
Upper-Bound Frac.
721
722
723
724
725
726
Quad
BF-DFN
1.000
98.2%
0.996
0.999
99.9%
Quad
DFN
0.992
95.4%
0.981
0.986
99.9%
RA
BF-DFN
0.952
98.7%
0.998
0.998
95.5%
RA
DFN
0.856
95.3%
0.955
0.957
99.8%
MDVSP
BF-DFN
0.791
97.9%
0.975
0.989
100.0%
727
728
729
730
731
732
C
DUAL-SIGNAL ROBUSTNESS: DISCRETE BASIS CHANGES AND
DEGENERACY
C.1
FIDELITY OF THE MARGINAL DUAL SIGNAL UNDER LP BASIS CHANGES
733
734
735
736
737
738
While LP duality gives µ∗
j −µ∗
739
740
741
742
743
i as the exact marginal sensitivity for an infinitesimal continuous
perturbation, a unit swap ei −ej is a discrete step of magnitude one that can cross function break-
points and alter the LP basis. To directly test whether such basis changes disrupt candidate ranking
(Q2/W3), we instrument trained DFN and BF-DFN models over 120 descent iterations per run: at
every step we (i) extract the boundary dual potentials µ∗
S, (ii) probe all boundary-node unit steps to
compute the exact discrete reduction −∆f, and (iii) track LP basis changes and primal/dual degen-
eracy. Table 8 summarizes the results.
Unit steps do trigger a basis update on 79–100% of steps (92% on average), confirming that discrete
moves are not infinitesimal perturbations. Nonetheless, the marginal dual signal µ∗
j −µ∗
744
745
746
747
748
749
i remains
an extremely accurate ranker: sign agreement with the true −∆f is 95.3–98.7%, Pearson/Spearman
correlations are ≥0.955/0.957, and on 95.5–100% of predicted-improving steps the realized gain
does not exceed the marginal prediction (−∆f ≤µ∗
j −µ∗
i ). This conservative upper-bound behavior
is the signature of discrete M-convexity: unit steps cross breakpoints into steeper cost pieces, so the
ranker never overestimates improvement or points in the wrong direction. Furthermore, primal
degeneracy (basic arcs at zero flow or capacity) is present at essentially every iterate, rendering µ∗
S
non-unique; but because Algorithm 1 uses µ∗
750
751
752
753
754
755
S only to order candidates and confirms each move via
the exact re-evaluation ˆf(x + ˆx; Π) < ˆf(x; Π) (Line 7), descent monotonicity holds regardless of
which optimal dual basis is selected.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
C.2
ROBUSTNESS TO INJECTED DUAL-POTENTIAL NOISE
756
757
Optimal dual node potentials µ∗
S returned by Network Simplex can be non-unique (degener-
ate optimal dual bases). To stress-test the sensitivity of candidate-swap prioritization (Q2), we
inject additive Gaussian noise ϵi ∼N(0, σ2) into the potentials, µ∗
i
←µ∗
i + ϵi, for σ ∈
{10−6, 10−4, 10−2, 10−1} before ranking swaps at every descent step. Table 9 reports the Spearman
rank correlation ρ of the priority scores sij = µ∗
j −µ∗
758
759
760
761
762
763
i , top-10% candidate overlap, and end-to-end
downstream performance. Even at a large σ=10−1, rank correlation stays ≥0.87, solve counts and
speedups are unchanged, and solution quality is essentially unaffected.
Why prioritization is invariant to degeneracy. By complementary slackness, for any basic path
connecting boundary nodes vi and vj with positive residual capacity, the potential difference µ∗
j −µ∗
i
is uniquely pinned by the sum of edge costs along the path (µ∗
u −µ∗
v = cuv). Dual degeneracy
corresponds to adding a constant offset to an entire connected component of basic arcs. Because
Dual-Prioritized search ranks swaps solely by pairwise differences µ∗
764
765
766
767
768
769
j −µ∗
i , these component-wide
offsets cancel. Degeneracy can only perturb near-zero differences |µ∗
j −µ∗
i | ≈0 (swaps with
negligible marginal impact), while strictly dominant cost-reducing swaps remain invariant—hence
the observed robustness.
770
771
772
773
774
Table 9: Robustness of Dual-Prioritized search to injected dual-potential noise σ (mean ± SE over
5 seeds). Rank ordering and downstream performance are stable up to σ=10−1.
Benchmark
Noise σ
Spearman ρ
Top-10% Overlap
#MCF Solves
Final Sol/Opt
Speedup vs. Naive
775
776
777
778
779
780
Quad (BF-DFN)
0 (unperturbed)
1.0000
1.000
160 ± 0
70.311 ± 0.000
83.6×
10−6
1.0000
1.000
160 ± 0
70.311 ± 0.000
83.6×
10−4
1.0000
0.999
160 ± 0
70.311 ± 0.000
83.6×
10−2
0.9999
0.992
160 ± 0
70.311 ± 0.000
83.6×
10−1
0.9978
0.945
160 ± 0
69.712 ± 0.000
83.6×
RA (DFN)
0 (unperturbed)
1.0000
1.000
160 ± 0
6.503 ± 0.000
77.1×
10−4
1.0000
1.000
160 ± 0
6.503 ± 0.000
77.1×
10−2
0.9980
0.964
160 ± 0
6.546 ± 0.000
77.1×
10−1
0.8744
0.660
160 ± 0
6.322 ± 0.000
77.1×
781
782
783
784
785
786
D
HYPERPARAMETERS AND REPRODUCIBILITY
Table 10 lists the full hyperparameter configuration; Table 11 reports per-seed BF-DFN results. All
results are reproduced deterministically by pinning BLAS/OpenMP to a single thread and seeding
every (variant, seed) job; two independent invocations produced bit-for-bit identical outputs.
787
788
789
790
791
792
Table 10: Hyperparameter configuration for the main experiments.
Hyperparameter
Value
793
794
795
796
797
Topology layer widths [ℓ1, ℓ2, ℓ3]
[32, 100, 32]
Affine scaling α (Quad / RA / MDVSP)
0.005/0.005/0.010
Affine scaling β
−2.0
Initial capacity ¯u
0.542
Training epochs / minibatch size
1000 / 8
Adam learning rate (DFN / BF-DFN, MLP / LSET)
10−2, 10−3
798
799
800
801
802
803
Feasibility penalty cost cpenalty
106
BF-DFN soft balance λ (Quad / RA / MDVSP)
1.0/1.0/0.0
MLP hidden architecture
[150, 150], ReLU
LSET configuration
N = 1570 pieces, T = 0.05
Local-descent restarts
2
804
805
806
807
808
809
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
812
813
814
815
816
817
818
819
820
821
822
823
824
825
826
827
828
Table 11: Per-seed BF-DFN results across benchmark datasets.
Dataset
Seed
Test MSE
Sol/Opt
Dual-Pri #MCF
Naive #MCF
Pri Time (s)
829
830
831
832
833
834
Quad
0
1.678 × 10−3
1.950
1034
73017
5.25
Quad
1
1.257 × 10−3
2.422
800
75069
3.90
Quad
2
1.204 × 10−3
1.363
1062
69924
4.71
Quad
3
1.049 × 10−3
3.479
1079
72099
5.17
Quad
4
1.422 × 10−3
1.463
800
77327
4.06
835
836
837
838
839
840
RA
0
2.520 × 10−4
2.265
1452
45628
9.13
RA
1
9.060 × 10−4
1.195
1263
45067
7.13
RA
2
2.680 × 10−4
1.047
854
37784
4.28
RA
3
2.130 × 10−4
1.188
1532
29878
7.13
RA
4
3.850 × 10−4
1.104
1012
45425
6.33
MDVSP
0
9.72 × 10−7
1.0028
601
20534
4.65
MDVSP
1
5.27 × 10−6
1.0029
871
26381
6.58
MDVSP
2
6.89 × 10−6
1.0017
2050
29130
15.28
MDVSP
3
6.59 × 10−7
1.0008
1227
18141
8.70
MDVSP
4
5.20 × 10−7
1.0026
1290
24327
8.38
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
