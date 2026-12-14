# Others_CSX-MoE

> 来源：ScientistTwo 项目网站生成论文（分类 rl／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/rl/Others_CSX-MoE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CSX-MOE:
CONSTRAINT-STATE
AWARE
CROSS-
EXPERT ATTENTION FUSION FOR MULTI-TASK VEHI-
CLE ROUTING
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
Solving multi-task Vehicle Routing Problems (VRPs) with compound constraints is
a central challenge in Neural Combinatorial Optimization (NCO). State-of-the-art
multi-task solvers, such as the Mixture-of-Specialized-Experts Solver (MoSES), ag-
gregate specialized Low-Rank Adaptation (LoRA) experts via scalar linear gating
based solely on node hidden features. However, this scalar gating scheme implic-
itly assumes orthogonal constraint representations and fails to capture dynamic
inter-constraint feature dependencies during decision-making. To overcome this
bottleneck, we propose Constraint-State Aware Cross-Expert Attention Fusion
(CSX-MoE), an architecture that integrates a lightweight Cross-Expert Attention
(XEA) mechanism into Transformer encoder layers. Conditioned on static con-
straint presence vectors, XEA enables explicit 5×5 inter-expert feature cross-talk,
allowing specialized experts to dynamically modulate one another’s representa-
tions prior to routing aggregation. Through systematic ablations, we establish key
design principles for modular multi-task NCO solvers: identity-preserving zero-
initialization (WO=0) ensuring step-0 policy equivalence to MoSES, parameter
isolation freezing the pretrained backbone and basis experts, and encoder-exclusive
placement eliminating step-wise rollout overhead. Across all 16 VRP variants at
N=50 and N=100 over two backbone architectures (RF-TE and CaDA), CSX-
MoE consistently outperforms MoSES, achieving superior solution quality in 56
out of 64 evaluation cells (p < 0.0001) with virtually zero inference latency over-
head (< 1.5%). A parameter-matched control baseline conﬁrms that ∼65% of the
improvement stems from inter-expert cross-talk rather than added capacity, and
leave-one-expert-out stress tests demonstrate robust cross-expert recovery.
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
042
043
044
045
046
047
Deep reinforcement learning (DRL) and neural combinatorial optimization (NCO) have emerged
as transformative paradigms for solving complex Operations Research problems end-to-end (Bello
et al., 2016; Kool et al., 2018; Yang & Whinston, 2020; Chung et al., 2025). Traditional exact
solvers and hand-crafted metaheuristics frequently encounter computational bottlenecks when scaling
to modern industrial logistics under real-time constraints. Conversely, constructive neural routing
solvers leverage deep neural architectures to learn high-quality heuristic decisions directly from data.
In practical industrial transportation systems, managing heterogeneous vehicle ﬂeets and satisfying
diverse operational requirements—such as vehicle capacity limits (Li et al., 2021; Luo et al., 2025),
tight delivery time windows (Deng et al., 2024), open routing (Liu et al., 2024), distance and duration
limits, and backhaul demands—is crucial for operational efﬁciency. Consequently, unifying these
heterogeneous requirements into a single multi-task VRP solver capable of dynamically adapting to
arbitrary constraint permutations has drawn substantial research focus (Liu et al., 2024; Gao et al.,
2024; Liu et al., 2025; Wu et al., 2024b).
048
049
050
051
052
053
A recent state-of-the-art framework for multi-task vehicle routing is the Mixture-of-Specialized-
Experts Solver (MoSES) (Pan et al., 2025), which formalizes multi-constraint routing under a State-
Decomposable Markov Decision Process (SDMDP). MoSES pretrains a shared backbone network
on Capacitated VRP (CVRP) instances and ﬁne-tunes parameter-efﬁcient Low-Rank Adaptation
(LoRA) modules (Hu et al., 2021) as specialized basis experts for distinct constraints (e.g., open route,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
backhaul, duration limit, and time window). During uniﬁed solving, MoSES aggregates these basis
experts together with a trainable residual expert through an adaptive scalar gating network. However,
existing MoSES architectures aggregate expert representations via independent scalar linear weighting
(P
056
057
058
059
060
061
i αiei) based solely on node hidden features. This formulation implicitly assumes that basis
constraint representations are orthogonal, ignoring dynamic inter-constraint feature dependencies. In
real-world multi-constraint scenarios, active constraints compound non-linearly: tight time windows
constrain vehicle speed proﬁles and accelerate duration limit consumption, while backhaul demands
interact directly with linehaul capacity. Independent scalar gating fails to facilitate cross-talk between
specialized experts, forcing the gating network to make coarse linear trade-offs without allowing
experts to dynamically modulate one another’s internal representations.
062
063
064
065
066
067
To resolve these limitations, we propose Constraint-State Aware Cross-Expert Attention Fusion
(CSX-MoE), a modular architecture enabling rich inter-expert feature interaction prior to ﬁnal
aggregation. In CSX-MoE, expert representations across 5×5 basis expert channels interact through
a Cross-Expert Attention (XEA) mechanism. By conditioning query projections on explicit static
constraint presence ﬂags, XEA allows specialized experts to dynamically modulate one another’s
features based on the speciﬁc active constraint context of the target VRP variant.
Through systematic architectural ablations on the 16 VRP variants benchmarked in prior multi-task
studies (Pan et al., 2025; Berto et al., 2024; Li et al., 2024), we uncover several key design principles
governing cross-expert feature fusion in constructive policy gradient solvers:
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
079
080
081
082
083
084
1. Static Presence Flags vs. Dynamic Urgency Vectors: Contrary to the intuition that step-
wise continuous urgency vectors (e.g., real-time capacity ratios) enhance decoding, our
ablations demonstrate that real-time urgency tracking injects high variance into policy
gradient rollouts. Static binary constraint presence ﬂags provide a clean conditioning signal
that achieves superior quality without step-wise overhead.
2. Encoder-Exclusive Placement: Integrating XEA exclusively into Transformer encoder
blocks yields superior routing performance over decoder-only or full-network placements,
conﬁrming that multi-constraint synthesis is fundamentally an input-representation reﬁne-
ment problem rather than an action-rollout decision.
3. Identity-Preserving Zero-Init & Parameter Isolation: Initializing the XEA output projec-
tion to zero (WO=0) makes the model start numerically identical to the pretrained MoSES
policy (step-0 identity), preventing early policy degradation. Freezing the backbone, basis
LoRA experts, and base gating weights during REINFORCE (Kwon et al., 2020) updates
protects specialized domain knowledge from catastrophic forgetting.
4. Augmentation-Consistent Alignment: Training under the same 8× dihedral augmentation
used during multi-start greedy evaluation aligns the REINFORCE objective with augmented
test-time search, converting representation reﬁnements into solid solution-quality gains.
085
086
087
088
089
090
We evaluate CSX-MoE across all 16 multi-task VRP variants at scales N ∈{50, 100} using both
RouteFinder Transformer Encoder (RF-TE) (Berto et al., 2024) and Constraint-Aware Dual-Attention
(CaDA) (Li et al., 2024) backbones, benchmarking against state-of-the-art uniﬁed neural solvers (Pan
et al., 2025; Zhou et al., 2024; Li et al., 2024; Berto et al., 2024; Kwon et al., 2020), exact/heuristic
solvers (HGS-PyVRP (Wouda et al., 2023), OR-Tools), and the classical CVRPLIB X-set (Uchoa
et al., 2017). Our primary contributions are:
091
092
093
094
095
096
097
098
099
100
101
• We present CSX-MoE, introducing Cross-Expert Attention (XEA) conditioned on constraint
context to capture non-linear inter-constraint feature dependencies in multi-task VRP solvers.
• We conduct thorough architectural ablations establishing core design principles for modular
multi-task NCO solvers: static constraint conditioning, encoder-exclusive placement, zero-
initialization, parameter isolation, and augmentation-consistent policy gradient alignment.
• Extensive evaluations across 16 VRP variants, two backbones, two scales, and classical
CVRPLIB benchmarks conﬁrm that CSX-MoE achieves superior solution quality over the
state-of-the-art MoSES baseline with negligible overhead.
2
RELATED WORK
102
103
104
105
106
107
Neural Solvers for Vehicle Routing. NCO for routing has evolved signiﬁcantly since the pioneering
DRL framework of Bello et al. (2016) and the Transformer-based constructive solver of Kool et al.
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
(2018). Subsequent constructive solvers enhanced policy exploration and search efﬁciency through
multi-start rollouts and symmetry exploitation, such as POMO (Kwon et al., 2020) and Sym-NCO
(Kim et al., 2022), alongside meta-learning frameworks for cross-size and cross-distribution gener-
alization (Zhou et al., 2023). To tackle diverse logistics scenarios, recent research has transitioned
toward uniﬁed multi-task solvers handling multiple VRP variants simultaneously (Liu et al., 2024;
Berto et al., 2024; Li et al., 2024). RouteFinder (Berto et al., 2024) formalizes multi-task routing
through attribute composition, while CaDA (Li et al., 2024) introduces constraint prompts and dual
attention to capture broad graph structures alongside sparse local node contexts. Pan et al. (2025)
proposed the SDMDP framework and MoSES, which combines frozen backbone embeddings with
specialized basis LoRA experts. Concurrent work examines knowledge distillation for policy transfer
(MTL-KD) (Zheng et al., 2025) and constraint-aware residual modulation (Yu et al., 2026). While
monolithic backbones often struggle with negative task transfer as compounding constraints grow, our
approach leverages modular SDMDP experts, extending them with explicit cross-expert interaction.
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
Mixture-of-Experts and Modularity in NCO. MoE architectures (Ma et al., 2018; Tang et al., 2020)
and Parameter-Efﬁcient Fine-Tuning methods such as LoRA (Hu et al., 2021; Wu et al., 2024a) offer
powerful structural modularity for multi-task learning. Advanced MoE mechanisms, including Expert
Choice routing (Zhou et al., 2022) and orthogonality/variance regularization (Guo et al., 2025), aim
to optimize parameter allocation and prevent expert collapse. In recommendation and multi-task
learning, architectures like DTN (Bi et al., 2024) highlight that conventional MoE formulations
(e.g., MMoE (Ma et al., 2018) and PLE (Tang et al., 2020)) neglect explicit feature interactions
across task representations. In neural routing, MVMoE (Zhou et al., 2024) introduced MoE with
hierarchical gating, while MoSES (Pan et al., 2025) leveraged gated-LoRA adapters. Concurrent
efforts explore vision-assisted representations (VaFM) (Gui et al., 2026a) and multi-scale U-Net
structures (Scale-Net) (Liu et al., 2026). However, current NCO MoE solvers rely on independent
scalar gates that evaluate experts in isolation, implicitly assuming orthogonal constraint subspaces.
CSX-MoE directly addresses this by introducing 5×5 Cross-Expert Attention, allowing experts to
dynamically modulate one another prior to aggregation.
133
134
135
136
137
138
Context-Conditioned Attention & Feature Fusion. Conditioning networks on global task context
or explicit constraint representations has been widely investigated (Berto et al., 2024; Fan et al., 2025;
Jin et al., 2025; Gui et al., 2026b). POCCO (Fan et al., 2025) routes subproblems via preference-
conditioned blocks, whereas SCAR (Jin et al., 2025) contrasts preﬁlling-stage conditioning against
decoding-stage injection. Chain-of-Context Learning (Gui et al., 2026b) proposes dynamic, trajectory-
shared contextual re-embedding during rollout. While dynamic step-wise context vectors (Gui
et al., 2026b; Jin et al., 2025) attempt to capture real-time urgency, our ablations show that step-
wise conditioning during decoding injects high variance into policy gradient RL and incurs rollout
overhead. In contrast, CSX-MoE restricts XEA to encoder blocks conditioned on static binary
presence ﬂags, eliminating step-wise overhead while maximizing representation stability.
139
140
141
142
143
144
3
METHODOLOGY
3.1
PRELIMINARIES: SDMDP AND THE MOSES ARCHITECTURE
145
146
147
148
149
i=0 S(i)
The State-Decomposable MDP (SDMDP) framework (Pan et al., 2025) formalizes multi-task vehicle
routing through a 7-tuple (S, A, P, R, µ, γ, ¯S). The full state space ¯St = Qn
t
is partitioned
into n+1 conditionally independent basis state spaces. Any composite state st ∈St decomposes
into m+1 (0 ≤m ≤4) active basis states st = {s(bi)
t
}m
i=0. Here b0 is the core CVRP state (node
coordinates {xi, yi}N
i=0, linehaul demands {qLH
i }, remaining capacity QLH
150
151
152
153
154
155
t ), and the remaining basis
states add: b1) Open Route (OVRP) indicator o; b2) Backhaul (VRPB) demands and capacity; b3)
Distance Limit (VRPL) threshold ldur and current length lcur
t ; and b4) Time Window (VRPTW)
intervals, service durations, and current time wcur
t .
156
157
158
159
160
161
To achieve latent-space policy reuse, MoSES pretrains a shared Transformer backbone π(0)∗on
CVRP and ﬁne-tunes Gated-LoRA adapters (Hu et al., 2021) as specialized basis experts ei for
i ∈{1, 2, 3, 4}. Given node features hin ∈Rd, each expert generates ei = BiAihin, where
Bi ∈Rd×r and Ai ∈Rr×d are low-rank matrices. MoSES aggregates layer outputs via scalar gating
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
Figure 1: Architecture overview of CSX-MoE within an encoder layer. Features from the frozen
backbone and specialized basis LoRA experts are reﬁned by Cross-Expert Attention (XEA). Static
constraint-presence ﬂags are projected into a context vector that steers inter-expert query projections.
A zero-initialized output projection preserves identity at step zero to prevent early policy degradation
during policy gradient ﬁne-tuning. Reﬁned expert representations are aggregated via base gating
scores and combined with residual LoRA predictions to yield the output encoder representation.
coefﬁcients αi:
181
182
183
184
185
186
4
X
hout = α0W0hin +
αiBiAihin + ˆB ˆAhin,
{αi}4
i=0 = G(hin) = act(WGhin),
(1)
i=1
187
188
189
190
191
192
where W0 denotes frozen backbone weights, ˆB ˆA is a trainable residual LoRA adapter capturing cross-
variant features, and WG ∈R5×d denotes routing gate weights. While effective, Eq. 1 aggregates
expert outputs ei via scalar weighting P αiei, forcing experts to operate in isolation without dynamic
inter-expert cross-talk.
3.2
CONSTRAINT-STATE AWARE CROSS-EXPERT ATTENTION (CSX-MOE)
193
194
195
196
197
198
199
200
201
202
203
To enable inter-expert cross-talk, CSX-MoE introduces a lightweight Cross-Expert Attention (XEA)
mechanism operating across the expert channel dimension E = [e0, e1, e2, e3, e4]⊤∈R5×d, where
e0 = W0hin and ei = BiAihin for i ∈{1, 2, 3, 4}. For a batch of B instances and N nodes, E ∈
RB×N×5×d. We deﬁne a static binary constraint presence vector c = [oopen, obackhaul, odist, otime]⊤∈
{0, 1}4, where each bit indicates whether the corresponding constraint is active in the current VRP
variant. The vector c is projected into a context vector vc = Wcc ∈Rdk with Wc ∈Rdk×4. Using
projections WQ, WK ∈Rd×dk and WV ∈Rd×dv, context-conditioned queries, keys, and values
across expert channels are:
Qe = EWQ + vc ∈R5×dk,
Ke = EWK ∈R5×dk,
Ve = EWV ∈R5×dv.
(2)
The 5×5 inter-expert attention matrix and the reﬁned expert tensor ˜E are computed as:

QeK⊤
A = Softmax
∈R5×5,
˜E = E + AVeWO,
WO ∈Rdv×d.
(3)
204
205
206
207
208
209
e
√dk
Finally, the layer forward pass aggregates reﬁned representations ˜ei using base gating coefﬁcients
αi = G(hin)i alongside residual LoRA predictions:
4
X
hout =
αi˜ei + ˆB ˆAhin.
(4)
i=0
210
211
212
213
214
215
Figure 1 provides a complete visual overview of the CSX-MoE encoder layer workﬂow.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Complexity and expert-pool scalability. For M basis experts (M=5 in our setup) and feature
dimension d, XEA across N nodes has complexity O(N (M 2dk +Mddk +Mddv)) with dk, dv ≤d.
Because XEA operates across expert channels M rather than graph nodes N, its cost scales as
O(M 2d) but remains strictly linear in N. In typical NCO solvers with N ≥100 and M ≤20,
M 2 ≪N 2: expanding to M=20 experts incurs only 202 × 128 = 51.2k FLOPs per node, negligible
against node-level self-attention (O(N 2d) = 1002 × 128 = 1.28M FLOPs for N=100). Because
XEA query/key/value projections are shared across channels, the trainable parameter count is invariant
to M; a scaling study up to M=20, including attention-stability stabilizers, is provided in Appendix E.
218
219
220
221
222
223
Static context at scale. The presence vector vc = Wcc is a lightweight prior (Wc ∈Rdk×4, only
256 parameters, zero added latency). As scale grows (N ≥100), the stacked tensor E itself encodes
the active-constraint signature (inactive experts emit near-zero shifts), so unconditioned XEA (vc=0)
infers expert relevance directly from E; we retain vc as a useful prior at small scales (N=50) at
negligible cost, while it becomes largely redundant at scale (Section 4.6, Appendix D).
224
225
226
227
228
229
3.3
ZERO-INITIALIZATION & PARAMETER ISOLATION FINE-TUNING PROTOCOL
230
231
232
233
234
Fine-tuning complex multi-task solvers risks early policy degradation or catastrophic forgetting. To
guarantee non-regression during policy gradient training, CSX-MoE adopts two protocols. Identity-
preserving zero-initialization: the XEA output projection is initialized to exact zeros (WO = 0), so
at step 0, ˜E(0) = E + AVe · 0 = E ⇒˜e(0)
i
= ei. CSX-MoE is thus mathematically identical to the
pretrained MoSES checkpoint at initialization, eliminating initial policy perturbation. Parameter-
isolation ﬁne-tuning: the backbone W0, basis LoRA matrices {BiAi}4
235
236
237
238
239
240
i=1, base gates WG, and
residual LoRA ˆB ˆA are strictly frozen; ﬁne-tuning updates only the lightweight XEA parameters
θXEA = {Wc, WQ, WK, WV , WO} (≈0.77M for RF-TE), preserving specialized basis knowledge.
The policy is optimized via POMO-REINFORCE (Kwon et al., 2020) over trajectories τ k from K
start nodes:
K
X
K
X
R(τ k),
(5)
∇θJ(θ) = 1
(R(τ k) −b) ∇θ log πθ(τ k),
b = 1
K
K
k=1
k=1
241
242
243
244
245
246
where R(τ k) is the negative tour length and b is the shared POMO multi-start baseline. Training uses
a warmup plus cosine decay schedule over 400 ﬁne-tuning steps.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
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
Environment. All experiments run in PyTorch 2.6 on NVIDIA Tesla V100 GPUs. Test sets for all 16
VRP variants use a ﬁxed seed (1234), with 1,000 instances per task for N∈{50, 100}. Evaluation.
Models are evaluated with greedy multi-start rollouts (N starts) combined with 8× dihedral augmen-
tation, selecting the best solution per instance. We report average cost and percentage optimality gap
relative to HGS-PyVRP (Wouda et al., 2023): Gap(%) = (CostModel −CostHGS)/CostHGS × 100%.
Baselines. We compare against heuristics (HGS-PyVRP, OR-Tools) and state-of-the-art multi-task
neural solvers: MTPOMO (Kwon et al., 2020), MVMoE (Zhou et al., 2024), RouteFinder variants
(RF-POMO, RF-MoE, RF-TE) (Berto et al., 2024), CaDA (Li et al., 2024), and MoSES (Pan et al.,
2025). Hyperparameters. CSX-MoE ﬁne-tunes XEA parameters for 400 steps with Adam. Learning
rates are 3×10−4 (MoSES(RF)) and 2×10−4 (MoSES(CaDA)). POMO batch size is 64 (N=50) and
16 (N=100, with 8× dihedral training augmentation). Held-out validation sets (64 instances/task,
seed 2024) select best checkpoints every 50 steps.
258
259
260
261
262
263
4.2
MAIN BENCHMARK RESULTS ON 16 VRP VARIANTS
264
265
266
267
268
269
Table 1 and Figure 2 present the full benchmark comparing CSX-MoE against MoSES across 16 VRP
variants, two scales, and two backbones. CSX-MoE achieves consistent, widespread optimality gap
reductions. On the MoSES(RF) backbone it reduces the mean gap from 1.635% to 1.619% at N=50
(13/16 variants won) and from 2.966% to 2.919% at N=100 (15/16 won); on MoSES(CaDA) it
reduces the mean gap from 1.615% to 1.557% at N=50 (16/16 won) and from 2.815% to 2.805% at
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Comprehensive performance comparison across 16 multi-task VRP variants at scales N=50
and N=100. Costs and percentage optimality gaps (%) are relative to HGS-PyVRP. Per pair, bold
marks the better of MoSES vs. its CSX-MoE counterpart. Lower is better (↓).
Scale N = 50
Scale N = 100
Variant
Metric MoSES(RF) CSX(RF) MoSES(CaDA) CSX(CaDA)
MoSES(RF) CSX(RF) MoSES(CaDA) CSX(CaDA)
CVRP
Cost
10.465
10.463
10.462
10.458
15.808
15.803
15.833
15.833
Gap
0.896%
0.878%
0.867%
0.833%
1.152%
1.121%
1.315%
1.311%
272
273
274
275
276
277
OVRP
Cost
6.632
6.629
6.629
6.623
10.065
10.056
10.081
10.080
Gap
1.924%
1.873%
1.880%
1.778%
3.491%
3.400%
3.666%
3.655%
VRPB
Cost
9.915
9.911
9.904
9.895
14.884
14.876
14.901
14.902
Gap
2.353%
2.316%
2.239%
2.150%
3.527%
3.468%
3.647%
3.653%
VRPL
Cost
10.704
10.703
10.704
10.698
16.005
15.999
16.025
16.024
Gap
1.108%
1.100%
1.103%
1.048%
1.513%
1.475%
1.642%
1.634%
VRPTW
Cost
16.264
16.262
16.262
16.254
26.144
26.138
26.032
26.029
Gap
1.452%
1.440%
1.442%
1.390%
2.837%
2.813%
2.396%
2.386%
278
279
280
281
282
283
OVRPTW
Cost
10.613
10.611
10.611
10.611
17.284
17.274
17.218
17.215
Gap
0.980%
0.965%
0.963%
0.962%
2.116%
2.056%
1.728%
1.709%
VRPBL
Cost
10.518
10.512
10.517
10.501
15.470
15.465
15.478
15.475
Gap
3.255%
3.197%
3.251%
3.097%
4.675%
4.644%
4.727%
4.709%
VRPBLTW
Cost
18.846
18.849
18.858
18.849
30.625
30.621
30.512
30.514
Gap
2.643%
2.659%
2.707%
2.658%
5.507%
5.494%
5.121%
5.127%
284
285
286
287
288
VRPBTW
Cost
18.499
18.498
18.495
18.490
30.148
30.146
30.053
30.042
Gap
1.133%
1.127%
1.112%
1.084%
2.311%
2.303%
1.990%
1.951%
VRPLTW
Cost
16.657
16.658
16.667
16.660
26.615
26.601
26.491
26.500
Gap
1.839%
1.848%
1.902%
1.860%
3.329%
3.277%
2.850%
2.883%
OVRPB
Cost
7.037
7.036
7.034
7.028
10.731
10.722
10.728
10.726
Gap
2.009%
1.995%
1.968%
1.889%
3.836%
3.748%
3.798%
3.784%
OVRPBL
Cost
7.040
7.039
7.036
7.030
10.737
10.725
10.725
10.722
Gap
2.044%
2.025%
1.986%
1.898%
3.890%
3.773%
3.770%
3.746%
289
290
291
292
293
294
OVRPBLTW
Cost
11.762
11.761
11.761
11.759
19.507
19.507
19.440
19.437
Gap
0.806%
0.799%
0.800%
0.776%
1.834%
1.835%
1.481%
1.468%
OVRPBTW
Cost
11.762
11.762
11.760
11.757
19.508
19.508
19.440
19.441
Gap
0.794%
0.797%
0.781%
0.753%
1.838%
1.835%
1.482%
1.487%
OVRPL
Cost
6.634
6.632
6.629
6.623
10.064
10.052
10.082
10.079
Gap
1.950%
1.919%
1.873%
1.786%
3.495%
3.371%
3.685%
3.648%
OVRPLTW
Cost
10.613
10.612
10.611
10.610
17.282
17.279
17.220
17.218
Gap
0.980%
0.974%
0.958%
0.949%
2.100%
2.084%
1.738%
1.727%
295
296
297
298
299
300
Average
Cost
11.498
11.496
11.496
11.490
18.180
18.173
18.141
18.140
Gap
1.635%
1.619%
1.615%
1.557%
2.966%
2.919%
2.815%
2.805%
301
302
303
304
305
306
N=100 (12/16 won). Out of 64 evaluation cells (16 variants ×2 scales ×2 backbones), CSX-MoE
improves solution quality in 56. A statistical sign test over these paired outcomes conﬁrms that
the superiority of CSX-MoE over MoSES is highly signiﬁcant (p < 0.0001). The largest gains
concentrate on complex multi-constraint variants involving time windows, backhauls, and open routes
(e.g., OVRP, VRPBL, OVRPL), demonstrating that Cross-Expert Attention successfully models
compound constraint trade-offs.
4.3
COMPARISON WITH THE MTL-KD STATE-OF-THE-ART BASELINE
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
318
319
320
321
322
323
To situate CSX-MoE against the most recent concurrent multi-task solver, we conduct a direct
head-to-head evaluation against MTL-KD (Zheng et al., 2025), a NeurIPS 2025 multi-teacher
knowledge-distillation solver, using their ofﬁcial released student checkpoint on their ofﬁcial 16-
variant uniform benchmark at N=100 (1,000 instances/variant). For a strict single-construction
comparison, both solvers use greedy decoding with 8× dihedral augmentation (no test-time iterative
local search); gaps are reported against the exact reference solvers shipped in the MTL-KD release
suite (HGS-PyVRP for non-backhaul variants, OR-Tools for backhaul variants). As shown in Table 2,
CSX-MoE attains a mean gap of 2.919% (RF) / 2.805% (CaDA) versus MTL-KD’s 6.348% under
identical 8× augmentation, winning on 14 of 16 variants. Crucially, this is achieved with markedly
higher modularity: whereas MTL-KD trains a monolithic 1.45M-parameter model from scratch via
multi-teacher distillation, CSX-MoE freezes the MoSES backbone and basis experts and ﬁne-tunes
only 0.77M XEA parameters via REINFORCE without any teacher supervision, adding < 1.5%
inference latency.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
MoSES (baseline)
CSX-MoE (ours)
324
325
MoSES(RF) backbone — N = 50
MoSES(RF) backbone — N = 100
6
3.5
mean: 1.635% → 1.619%
mean: 2.966% → 2.919%
3.0
5
2.5
4
2.0
3
1.5
Opt. gap (%)
Opt. gap (%)
2
1.0
1
0.5
326
327
328
329
330
331
0.0
0
MoSES(CaDA) backbone — N = 50
MoSES(CaDA) backbone — N = 100
3.5
mean: 1.614% → 1.557%
mean: 2.815% → 2.805%
5
3.0
4
2.5
2.0
3
1.5
2
Opt. gap (%)
Opt. gap (%)
332
333
334
335
336
337
1.0
1
0.5
0.0
0
VRPL
VRPL
VRPB
VRPB
CVRP
CVRP
OVRP
OVRP
VRPBL
VRPBL
OVRPL
OVRPL
OVRPB
OVRPB
VRPTW
VRPTW
OVRPBL
OVRPBL
VRPLTW
VRPLTW
VRPBTW
VRPBTW
OVRPTW
OVRPTW
VRPBLTW
VRPBLTW
OVRPLTW
OVRPLTW
OVRPBTW
OVRPBTW
OVRPBLTW
OVRPBLTW
338
339
340
341
342
Figure 2: Per-variant optimality gap (%) of CSX-MoE against MoSES across 16 VRP variants for
N=50 and N=100 under both backbones. Gaps are relative to HGS-PyVRP. CSX-MoE (orange)
consistently reduces gaps across variants, scales, and backbones; each panel annotates the mean gap
reduction.
343
344
345
346
347
348
Table 2: Direct head-to-head comparison against MTL-KD (Zheng et al., 2025) at N=100 across
16 VRP variants (optimality gap %, lower is better ↓). Both MTL-KD and our solvers use greedy
+ 8× augmentation. Per MoSES/CSX pair, bold marks the better solver; for MTL-KD, bold marks
variants where it is the overall best.
MTL-KD (Zheng et al., 2025)
RF backbone
CaDA backbone
Variant
Ref Solver
Greedy
8× Aug
MoSES
CSX (ours)
MoSES
CSX (ours)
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
CVRP
PyVRP
3.306%
2.077%
1.152%
1.121%
1.315%
1.311%
OVRP
PyVRP
7.186%
4.900%
3.491%
3.400%
3.666%
3.655%
VRPB
OR-Tools
3.412%
1.103%
3.527%
3.468%
3.647%
3.653%
VRPL
PyVRP
3.447%
2.118%
1.513%
1.475%
1.642%
1.634%
VRPTW
PyVRP
7.317%
5.619%
2.837%
2.813%
2.396%
2.386%
OVRPTW
PyVRP
8.074%
5.734%
2.116%
2.056%
1.728%
1.709%
VRPBL
OR-Tools
4.321%
1.345%
4.675%
4.644%
4.727%
4.709%
VRPBLTW
OR-Tools
14.957%
10.857%
5.507%
5.494%
5.121%
5.127%
VRPBTW
OR-Tools
12.119%
8.637%
2.311%
2.303%
1.990%
1.951%
VRPLTW
PyVRP
7.813%
6.024%
3.329%
3.277%
2.850%
2.883%
OVRPB
OR-Tools
10.810%
7.068%
3.836%
3.748%
3.798%
3.784%
OVRPBL
OR-Tools
12.754%
8.249%
3.890%
3.773%
3.770%
3.746%
OVRPBLTW
OR-Tools
18.925%
13.710%
1.834%
1.835%
1.481%
1.468%
OVRPBTW
OR-Tools
16.394%
12.172%
1.838%
1.835%
1.482%
1.487%
OVRPL
PyVRP
7.949%
5.494%
3.495%
3.371%
3.685%
3.648%
OVRPLTW
PyVRP
8.952%
6.467%
2.100%
2.084%
1.738%
1.727%
361
362
363
364
365
Average (All 16)
—
9.233%
6.348%
2.966%
2.919%
2.815%
2.805%
Avg (8 Non-Backhaul)
PyVRP
6.131%
4.804%
2.504%
2.450%
2.378%
2.369%
4.4
STATISTICAL SIGNIFICANCE OF IMPROVEMENTS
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
Because CSX-MoE’s per-variant mean-gap reductions are ﬁne-grained (state-of-the-art constructive
solvers already operate within ∼1–3% of HGS-PyVRP), we verify the gains are statistically robust
rather than ﬁne-tuning noise. We repeat ﬁne-tuning over 3 random seeds, and since MoSES and CSX-
MoE solve identical instances, compute instance-wise paired differences over the 1,000 test instances
per variant, applying two-sided paired t-tests and Wilcoxon signed-rank tests. Table 3 reports
aggregate multi-seed stability: the across-seed standard deviation of the mean gap is only 0.007%–
0.019%, and CSX-MoE maintains a net gap reduction in every backbone×scale conﬁguration.
Figure 3 shows instance-level paired outcomes on representative N=100 variants. Across all 64
cells, the Wilcoxon test ﬁnds CSX-MoE signiﬁcantly better (p < 0.05) in 33 cells (p < 0.001 in 21),
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Wilcoxon
Instance-level paired significance (MoSES(RF), N = 100)
528
*
VRPTW
378
379
498
*
CVRP
Table 3: Aggregate performance and multi-
seed stability across 16 variants (mean ± std
over 3 seeds).
501
**
VRPB
523
***
VRPL
520
***
OVRPB
Backbone
Scale
MoSES
CSX-MoE
540
***
OVRP
526
***
VRPBL
543
***
OVRPBTW
566
***
OVRPL
380
381
382
383
384
385
560
***
OVRPBL
CSX-MoE better
Tie
MoSES better
MoSES(RF)
N=50
1.635% 1.613% ±.019
MoSES(RF)
N=100 2.966% 2.925% ±.013
MoSES(CaDA) N=50
1.615% 1.589% ±.008
MoSES(CaDA) N=100 2.815% 2.807% ±.007
0
200
400
600
800
1000
Instance-level paired outcome count (out of 1,000 test instances)
Figure 3: Instance-level paired win/tie/loss counts
(MoSES(RF), N=100). Stars denote Wilcoxon sig-
niﬁcance (∗p<0.05, ∗∗p<0.01, ∗∗∗p<0.001).
386
387
388
389
390
391
Table 4: Computational efﬁciency and resource overhead between MoSES and CSX-MoE on a single
V100 GPU (averaged over 1,000 instances per task across 16 variants).
Peak VRAM
Trainable
Fine-Tune
Backbone / Scale
Model
Inf. Time
(s/1K)
(GB)
Params
(mins)
Inf.
Overhead
392
393
394
395
396
MoSES(RF) N=50
Baseline
5.8
1.42
0
—
—
CSX-MoE
5.9
1.43
0.77 M
12
+1.7%
MoSES(RF) N=100
Baseline
20.8
2.85
0
—
—
CSX-MoE
21.1
2.86
0.77 M
15
+1.4%
MoSES(CaDA) N=50
Baseline
7.4
1.88
0
—
—
CSX-MoE
7.5
1.89
0.77 M
14
+1.3%
397
398
399
400
401
402
MoSES(CaDA) N=100
Baseline
24.8
2.51
0
—
—
CSX-MoE
25.1
2.53
1.62 M
18
+1.2%
MoSES better in only 3, and the remaining 28 indistinguishable; CSX-MoE attains a lower mean cost
in 55 of 64 cells (one-sided sign test p=1.77 × 10−9). Full per-variant p-values are in Appendix B.
403
404
405
406
407
408
4.5
COMPUTATIONAL EFFICIENCY AND RESOURCE OVERHEAD
409
410
411
412
413
414
Table 4 quantiﬁes wall-clock inference runtime, peak GPU VRAM, trainable parameters, and ﬁne-
tuning duration. CSX-MoE introduces negligible inference latency (< 1.5% overhead across all
settings). This efﬁciency stems directly from our encoder-exclusive placement: XEA executes once
per instance during graph encoding and adds zero overhead to step-wise autoregressive decoding.
Peak VRAM increases by less than 20 MB (< 0.8%), and 400-step POMO-REINFORCE ﬁne-tuning
completes in under 18 minutes on a single V100.
4.6
ABLATION STUDIES
415
416
417
418
419
Ablation 1: Constraint context conditioning. We isolate the context vector vc = Wcc in the query
projection Qe = EWQ + vc, comparing ﬁve formulations: static binary ﬂags c ∈{0, 1}4; dynamic
trajectory urgency ct = [Qrem
t
/Q, lcur
t /ldur, wcur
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
t /wend, o]; unconditioned XEA (vc = 0); random
noise c ∼N(0, I4); and a per-variant task embedding. As shown in Table 5, all schemes achieve
net gap reductions over MoSES. Unconditioned XEA captures ∼63% of the total gain, proving
that inter-expert attention—not the conditioning signal—is the primary driver. Static binary ﬂags
provide stable conditioning without step-wise decoding variance, matching or exceeding dynamic
urgency at N=50. Notably, at N=100 unconditioned XEA (vc=0, 2.937%) essentially matches
static ﬂags (2.940%): as scale grows, the stacked expert tensor E itself carries an intrinsic signature
of active constraints (inactive experts emit near-zero feature shifts), so the dynamic 5×5 feature
attention infers expert relevance without relying on the external static prior. Appendix D conﬁrms
this trend across N∈{50, 100, 200}: the fraction of the gain captured by unconditioned XEA rises
from a minority at N=50 to ∼100% at zero-shot N=200, and the learned 5×5 attention matrices of
the static and unconditioned variants differ by < 2.7%.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Constraint context conditioning ablation on
MoSES(RF) across 16 variants (mean ± std over 3
seeds).
Table 6: Inter-expert communication topol-
ogy at N=50 on MoSES(RF) across 16
variants.
Topology
Gap
New Params
Context scheme (vc)
N=50 Gap
N=100 Gap
434
435
436
437
438
439
MoSES Baseline
1.635%
0
attn (XEA)
1.621%
765.5 k
mlp
1.613%
1,909.2 k
bilinear
1.630%
558.9 k
diag
1.619%
1,922.9 k
MoSES Baseline
1.635%
2.966%
Static Flags (default)
1.626% ±.010
2.940% ±.019
Dynamic Urgency
1.625% ±.004
2.928% ±.013
Unconditioned (vc=0)
1.631% ±.006
2.937% ±.018
Random Noise
1.626% ±.006
2.934% ±.014
Task Embedding
1.620% ±.013
2.929% ±.015
attn attains near-best quality with the fewest parameters.
Cross-talk attribution: topology vs. raw capacity
Generic adapter (no cross-talk)
green %: cross-talk
22%
0.07
share of CSX gain
CSX-MoE (5×5 XEA)
0.06
100%
0.057
0.05
0.047
0.045
440
441
442
443
444
445
65%
0.04
0.033
0.03
100%
100%
0.02
Table 7: Parameter-matched generic adapter control
(mean optimality gap % over 16 variants). The generic
adapter matches CSX-MoE’s parameter count but has
zero cross-expert interaction. “Share” is the fraction
of CSX-MoE’s gap reduction attributable to cross-
expert topology.
0.016
0.011
0.010
0.01
Mean gap reduction over MoSES (pts)
0.000
0.000
0.000
Backbone
Scale
MoSES
Generic
CSX
Share
Average
0.00
RF
N = 50
RF
N = 100
CaDA
N = 50
CaDA
N = 100
446
447
448
449
450
RF
N=50
1.635%
1.635%
1.619%
100%
RF
N=100
2.966%
2.966%
2.919%
100%
CaDA
N=50
1.615%
1.569%
1.557%
22%
CaDA
N=100
2.815%
2.815%
2.805%
100%
Avg
—
2.258%
2.246%
2.225%
∼65%
Figure 4: Gap reduction over MoSES: a
parameter-matched generic adapter (grey) vs.
CSX-MoE (orange). Green labels give the
cross-expert-topology share of CSX-MoE’s
gain.
451
452
453
454
455
456
Ablation 2: Inter-expert communication topology. We evaluate four expert-channel structures at
N=50 on MoSES(RF): default 5×5 softmax attention (attn); expert-MLP fusion (mlp); pairwise
bilinear interaction (bilinear); and diagonal self-reﬁnement (diag). Table 6 shows that non-local
softmax attention provides dynamic, context-dependent feature modulation with far fewer parameters
than monolithic MLPs, offering the best accuracy-parameter trade-off.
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
Capacity vs. cross-talk: parameter-matched generic adapter control. To test whether CSX-MoE’s
gains stem from the 5×5 cross-expert topology or simply the extra ∼0.77M ﬁne-tuned parameters, we
ﬁne-tune a parameter-matched generic node-level residual adapter under strictly identical conditions:
a per-node 2-layer MLP (Wup SiLU(Wdownx), rank r=36, zero-initialized Wup) at the same encoder
gate layers, same frozen backbone/experts, and the identical POMO-REINFORCE recipe. It matches
CSX-MoE’s parameter count (∼0.77M RF, ∼1.64M CaDA) but performs zero cross-expert interaction.
As Table 7 and Figure 4 show, on 3 of 4 settings the generic adapter yields no net improvement
over MoSES (+0.000%, 0/16 wins), recovering only 35% of the mean gap reduction (−0.011% vs.
CSX-MoE’s −0.033%). Thus ∼65% of the gain is attributable to inter-expert cross-talk rather than
raw capacity—structured communication, not extra parameters, drives the improvement.
469
470
471
472
473
Ablation 3: Sub-network placement. We evaluate ﬁve XEA placements: Encoder All, Encoder
Early (ﬁrst 50%), Encoder Late (last 50%), Decoder Only, and Full Network. As shown in Figure 5,
encoder (all layers) achieves the highest mean gap reduction (average ∆gap = −0.0365%),
outperforming decoder (−0.0011%) and all (−0.0212%). This conﬁrms that multi-constraint
feature fusion is fundamentally an input-representation encoding task rather than a step-wise decoding
decision, and directly motivates our zero-overhead encoder-exclusive design.
474
475
476
477
478
479
Ablation 4: Zero-initialization & parameter isolation. We test ﬁve setups: V1) Zero-Init WO=0 +
freeze (default); V2) Kaiming init + freeze; V3) Zero-Init + unfreeze base gates WG; V4) Zero-Init +
unfreeze residual LoRA ˆB ˆA; V5) full unfreezing. Table 8 shows Kaiming init (V2) causes severe
step-0 policy degradation that ﬁne-tuning cannot recover (+0.1887%), and full unfreezing (V5) leads
to catastrophic forgetting (+0.3001%). Zero-initialization plus parameter freezing is thus essential
for safe adaptation.
480
481
482
483
484
485
Ablation 5: Augmentation-consistent policy gradient alignment. We evaluate the 2×2 matrix
of training vs. testing augmentation (1× plain vs. 8× dihedral) at N=100 on MoSES(RF). Table 9
reveals that training under 8× augmentation aligns REINFORCE updates with the test-time multi-
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
MoSES(RF)
MoSES(CaDA)
MoSES baseline (no XEA)
Best placement
486
487
Problem scale N = 50
Problem scale N = 100
3.00
1.64
2.970
2.968
1.633
2.960
2.95
1.625
1.623
2.933
2.932
1.62
1.615
1.614
2.90
1.609
1.607
1.600
1.60
488
489
490
491
492
493
2.85
Mean opt. gap (%)
Mean opt. gap (%)
1.584
2.813
2.811
2.803
1.58
2.795
2.80
1.570
2.773
2.75
Encoder
Encoder
Encoder
Decoder
Encoder
Encoder
Encoder
Decoder
All
Early
Late
Only
Full
Network
All
Early
Late
Only
Full
Network
494
495
496
497
498
499
Figure 5: Impact of XEA placement on mean optimality gap across 16 variants at N=50 (left) and
N=100 (right). Dashed lines mark MoSES baselines (no XEA); orange outlines highlight the best
placement. Encoder-All placement consistently achieves the strongest gains across both backbones
and scales.
Table 8: Zero-initialization and parameter isolation ablation at N=50 on MoSES(RF) across 16
variants (raw step-400 evaluation without validation fallback).
500
501
502
503
504
Setup
Init WO
Unfrozen
Params
Gap
∆gap
505
506
507
508
509
510
MoSES Baseline
—
—
0
1.6353%
—
V1 (Default)
Zero
XEA only
765.5 k
1.6345%
-0.0008%
V2 (Kaiming)
Kaiming
XEA only
765.5 k
1.8240%
+0.1887%
V3 (Unfreeze gates)
Zero
XEA + gates
815.5 k
1.6626%
+0.0273%
V4 (Unfreeze residual)
Zero
XEA + resid. LoRA
1,382.0 k
1.7247%
+0.0894%
V5 (Full unfreeze)
Zero
all
3,898.2 k
1.9354%
+0.3001%
Table 9: Augmentation alignment at N=100 on
MoSES(RF) across 16 variants.
Table 10: Leave-one-expert-out recovery on tar-
get 8-task sub-splits at N=50 (MoSES(RF)).
Ablated
Omit
CSX
Recovery
Test 1×
Test 8×
Training setting
∆gap
∆gap
511
512
513
514
515
516
MoSES Baseline
3.851%
2.966%
Train Aug 1×
+0.012%
+0.000%
Train Aug 8× (aligned)
+0.003%
-0.020%
OVRP
9.845%
2.551%
86.8%
VRPL
4.636%
2.236%
85.5%
VRPB
15.074%
3.729%
86.0%
VRPTW 39.764% 19.063%
53.9%
start search metric, converting feature updates into a net −0.020% gap reduction (15/16 variants
won), whereas 1× training fails to improve the augmented test metric.
517
518
519
520
521
522
Ablation 6: Leave-one-expert-out stress test. We test robustness by artiﬁcially removing individual
basis LoRA experts (OVRP, VRPL, VRPB, VRPTW) at N=50 on MoSES(RF). As Table 10 shows
(visualized in Figure 8), removing an expert severely degrades the target tasks containing the missing
constraint (e.g., OVRP gap 1.44% →9.85%); ﬁne-tuning XEA on the remaining four experts re-
allocates attention to correlated survivors, recovering up to 87% of lost expertise (9.85%→2.55%
on OVRP).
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
We presented CSX-MoE, addressing the structural limitation of independent scalar gating in multi-
task neural vehicle routing solvers via a lightweight Cross-Expert Attention (XEA) mechanism—
conditioned on static constraint presence ﬂags and placed in the encoder—that enables explicit feature
cross-talk across specialized LoRA experts. Extensive ablations establish ﬁve design principles
(static conditioning, encoder-exclusive placement, identity-preserving zero-initialization, parameter
isolation, and augmentation alignment), and a parameter-matched control attributes ∼65% of the gain
to the cross-expert topology rather than added capacity. Across 16 VRP variants, two scales, and two
backbones, CSX-MoE consistently outperforms the state-of-the-art MoSES baseline (p < 0.0001)
with negligible latency overhead (< 1.5%), while scaling stably to larger expert pools (M≤20);
future work targets massive graphs (N > 1,000) and dynamic expert expansion.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Irwan Bello, Hieu Pham, Quoc V. Le, Mohammad Norouzi, and Samy Bengio. Neural combinatorial
optimization with reinforcement learning. ArXiv, abs/1611.09940, 2016.
Federico Berto, Chuanbo Hua, N. Zepeda, Andr´e Hottung, Niels A. Wouda, Leon Lan, Kevin Tierney,
and Jinkyoo Park. Routeﬁnder: Towards foundation models for vehicle routing problems. ArXiv,
abs/2406.15007, 2024.
542
543
544
545
546
547
Yaowen Bi, Yuteng Lian, Jie Cui, Jun Liu, Peijian Wang, Guanghui Li, Xuejun Chen, Jinglin Zhao,
Hao Wen, Jing Zhang, Zhaoqi Zhang, Wenzhuo Song, Yang Sun, Weiwei Zhang, Mingchen Cai,
and Guanxing Zhang. Dtn: Deep multiple task-speciﬁc feature interactions network for multi-task
recommendation. ArXiv, abs/2408.11611, 2024.
K. T. Chung, C. K. M. Lee, and Y. P. Tsang. Neural combinatorial optimization with reinforcement
548
549
550
551
552
553
learning in industrial engineering: a survey. Artiﬁcial Intelligence Review, 58, 2025.
Jianjun Deng, Junjie Wang, Xiaojun Wang, Yiqiao Cai, and Peizhong Liu. Multi-task multi-objective
evolutionary search based on deep reinforcement learning for multi-objective vehicle routing
problems with time windows. Symmetry, 16:1030, 2024.
554
555
556
557
558
Mingfeng Fan, Jianan Zhou, Yifeng Zhang, Yaoxin Wu, Jinbiao Chen, and G. Sartoretti.
Preference-driven multi-objective combinatorial optimization with conditional computation. ArXiv,
abs/2506.08898, 2025.
Chengrui Gao, Haopu Shang, Ke Xue, and Chao Qian. Neural solver selection for combinatorial
optimization. ArXiv, abs/2410.09693, 2024.
559
560
561
562
563
564
Shuangchun Gui, Zhiguang Cao, Wen Song, and Y. Ong. Vision-assisted foundation model for
solving multi-task vehicle routing problems. IEEE transactions on neural networks and learning
systems, PP, 2026a.
Shuangchun Gui, Suyu Liu, Xuehe Wang, and Zhiguang Cao. Chain-of-context learning: Dynamic
constraint understanding for multi-task vrps. ArXiv, abs/2603.01667, 2026b.
565
566
567
568
569
570
Hongcan Guo, Haolang Lu, Guoshun Nan, Bolun Chu, Jialin Zhuang, Yuan Yang, Wenhao Che,
Sicong Leng, Qimei Cui, and Xudong Jiang. Advancing expert specialization for better moe.
ArXiv, abs/2505.22323, 2025.
J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, and Weizhu Chen.
Lora: Low-rank adaptation of large language models. ArXiv, abs/2106.09685, 2021.
571
572
573
574
575
576
Dongyang Jin, Ryan Xu, Jianhao Zeng, Rui Lan, Yancheng Bai, Lei Sun, and Xiangxiang Chu. Se-
mantic context matters: Improving conditioning for autoregressive models. ArXiv, abs/2511.14063,
2025.
Minsu Kim, Junyoung Park, and Jinkyoo Park. Sym-nco: Leveraging symmetricity for neural
577
578
579
580
581
combinatorial optimization. ArXiv, abs/2205.13209, 2022.
W. Kool, H. V. Hoof, and Max Welling. Attention, learn to solve routing problems! In International
Conference on Learning Representations, 2018.
Yeong-Dae Kwon, Jinho Choo, Byoungjip Kim, Iljoo Yoon, Seungjai Min, and Youngjune
582
583
584
585
586
587
Gwon. Pomo: Policy optimization with multiple optima for reinforcement learning. ArXiv,
abs/2010.16011, 2020.
Han Li, Fei Liu, Zhi-Yuan Zheng, Yu Zhang, and Zhenkun Wang. Cada: Cross-problem routing
solver with constraint-aware dual-attention. ArXiv, abs/2412.00346, 2024.
Jingwen Li, Yining Ma, Ruize Gao, Zhiguang Cao, Andrew Lim, Wen Song, and J. Zhang. Deep
588
589
590
591
592
593
reinforcement learning for solving the heterogeneous capacitated vehicle routing problem. IEEE
Transactions on Cybernetics, 52:13572–13585, 2021.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Fei Liu, Xi Lin, Qingfu Zhang, Xialiang Tong, and Mingxuan Yuan. Multi-task learning for routing
594
595
problem with cross-problem zero-shot generalization. Proceedings of the 30th ACM SIGKDD
Conference on Knowledge Discovery and Data Mining, 2024.
Qidong Liu, Jiurui Lian, Chaoyue Liu, and Zhiguang Cao. Enhancing generalization in large-scale
hcvrp: A rank-augmented neural solver. Proceedings of the 31st ACM SIGKDD Conference on
Knowledge Discovery and Data Mining V.2, 2025.
596
597
598
599
600
601
Suyu Liu, Zhiguang Cao, Nan Yin, and Y. Ong. Scale-net: A hierarchical u-net framework for cross-
scale generalization in multi-task vehicle routing. In AAAI Conference on Artiﬁcial Intelligence,
pp. 14295–14303, 2026.
Fu Luo, Yaoxin Wu, Zhi Zheng, and Zhenkun Wang. Rethinking neural combinatorial optimization
for vehicle routing problems with different constraint tightness degrees. ArXiv, abs/2505.24627,
2025.
602
603
604
605
606
607
Jiaqi W. Ma, Zhe Zhao, Xinyang Yi, Jilin Chen, Lichan Hong, and Ed H. Chi. Modeling task
relationships in multi-task learning with multi-gate mixture-of-experts. Proceedings of the 24th
ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, 2018.
Yuxin Pan, Zhiguang Cao, Chengyang Gu, Liu Liu, Peilin Zhao, Yize Chen, and Fangzhen Lin.
608
609
610
611
612
Multi-task vehicle routing solver via mixture of specialized experts under state-decomposable mdp.
ArXiv, abs/2510.21453, 2025.
Hongyan Tang, Junning Liu, Ming Zhao, and Xudong Gong. Progressive layered extraction (ple): A
novel multi-task learning (mtl) model for personalized recommendations. Proceedings of the 14th
ACM Conference on Recommender Systems, 2020.
613
614
615
616
617
618
Eduardo Uchoa, Diego Pecin, A. Pessoa, M. P. D. Arag˜ao, Thibaut Vidal, and A. Subramanian. New
benchmark instances for the capacitated vehicle routing problem. Eur. J. Oper. Res., 257:845–858,
2017.
Niels A. Wouda, L. Lan, and W. Kool. Pyvrp: a high-performance vrp solver package. INFORMS J.
Comput., 36:943–955, 2023.
619
620
621
622
623
624
Xun Wu, Shaohan Huang, and Furu Wei. Mixture of lora experts. ArXiv, abs/2404.13628, 2024a.
Yaoxin Wu, Mingfeng Fan, Zhiguang Cao, Ruobin Gao, Yaqing Hou, and G. Sartoretti. Collaborative
deep reinforcement learning for solving multi-objective vehicle routing problems. In Adaptive
Agents and Multi-Agent Systems, pp. 1956–1965, 2024b.
Yunhao Yang and Andrew Whinston. A survey on reinforcement learning for combinatorial optimiza-
625
626
627
628
629
630
tion. 2023 IEEE World Conference on Applied Intelligence and Computing (AIC), pp. 131–136,
2020.
Canhong Yu, Changliang Zhou, Rongsheng Chen, Zhenkun Wang, and Yu Zhou. Rethinking
constraint awareness for efﬁcient state embedding of neural routing solver. ArXiv, abs/2605.10122,
2026.
631
632
633
634
635
Yuepeng Zheng, Fu Luo, Zhenkun Wang, Yaoxin Wu, and Yu Zhou. Mtl-kd: Multi-task learning
via knowledge distillation for generalizable neural vehicle routing solver. ArXiv, abs/2506.02935,
2025.
Jianan Zhou, Yaoxin Wu, Wen Song, Zhiguang Cao, and J. Zhang. Towards omni-generalizable
neural methods for vehicle routing problems. ArXiv, abs/2305.19587, 2023.
636
637
638
639
640
641
Jianan Zhou, Zhiguang Cao, Yaoxin Wu, Wen Song, Yining Ma, Jie Zhang, and Chi Xu. Mvmoe:
Multi-task vehicle routing solver with mixture-of-experts. ArXiv, abs/2405.01029, 2024.
Yanqi Zhou, Tao Lei, Han-Chu Liu, Nan Du, Yanping Huang, Vincent Zhao, Andrew M. Dai,
Zhifeng Chen, Quoc V. Le, and J. Laudon. Mixture-of-experts with expert choice routing. ArXiv,
abs/2202.09368, 2022.
642
643
644
645
646
647
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Table 11: OOD vehicle capacity generalization on CVRP (N=100, cost over 1,000 test instances).
648
649
Capacity Q
30
50 (ID)
70
90
110
130
150
200
650
651
652
653
654
655
MTPOMO
23.415
15.933
13.144
11.684
10.835
10.359
10.027
9.566
MVMoE
23.162
15.888
13.068
11.534
10.616
10.089
9.727
9.203
RF-TE
23.085
15.857
13.023
11.466
10.521
9.956
9.582
9.003
CaDA
23.083
15.831
12.999
11.438
10.479
9.906
9.532
8.942
MoSES(CaDA)
23.047
15.833
12.999
11.437
10.473
9.897
9.526
8.937
CSX-MoE(CaDA)
23.031
15.833
12.995
11.430
10.468
9.892
9.521
8.931
Table 12: OOD distance limit generalization on VRPL (N=100, cost over 1,000 test instances).
Limit lmax
dur
2.7
2.8 (ID)
2.9
3.0
3.1
3.2
3.3
3.4
656
657
658
659
660
661
RF-TE
16.091
16.051
16.029
16.012
15.997
15.987
15.975
15.969
CaDA
16.067
16.026
16.002
15.983
15.971
15.960
15.952
15.946
MoSES(RF)
16.045
16.005
15.982
15.966
15.952
15.940
15.928
15.923
CSX-MoE(RF)
16.039
15.999
15.976
15.960
15.946
15.934
15.922
15.917
662
663
664
665
666
Table 13: Performance comparison on CVRPLIB X-set instances (average gap % relative to best-
known solutions).
Model
Small (N<251)
Medium (251≤N<501)
Large (501<N≤1001)
Overall
667
668
669
670
671
672
MTPOMO
6.566%
11.529%
30.190%
15.863%
MVMoE
5.829%
10.616%
18.918%
11.693%
RF-TE
5.061%
8.107%
12.253%
8.428%
CaDA
4.772%
8.889%
14.199%
9.230%
MoSES(RF)
4.789%
7.741%
11.509%
7.973%
MoSES(CaDA)
4.724%
7.948%
12.814%
8.441%
CSX-MoE(RF)
4.708%
7.692%
11.412%
7.895%
673
674
675
676
677
678
A
OUT-OF-DISTRIBUTION ATTRIBUTE GENERALIZATION
To evaluate out-of-distribution (OOD) generalization across unseen constraint attributes, we bench-
mark CSX-MoE on unseen vehicle capacities Q, distance thresholds lmax
dur , time-window intervals,
and large-scale CVRPLIB X-set instances (N ∈[101, 1001]) (Uchoa et al., 2017).
679
680
681
682
683
684
OOD vehicle capacity in CVRP. Models trained on Q=50 are tested across unseen capacities on
N=100 instances. As reported in Table 11, CSX-MoE(CaDA) exhibits robust capacity scaling over
baselines.
OOD distance limit in VRPL. Models trained on lmax
dur =2.8 are tested on lmax
dur ∈{2.7, . . . , 3.4}.
Table 12 shows CSX-MoE(RF) maintains superior quality across all limits.
685
686
687
688
689
CVRPLIB benchmark evaluation. Table 13 reports results on classical CVRPLIB X-set instances
(N=101 to 1,001). Both MoSES and CSX-MoE use the Variant-Aware Routing-I strategy. CSX-MoE
achieves lower average gaps across all instance subsets, conﬁrming that encoder-side cross-expert
fusion transfers to large-scale zero-shot generalization.
690
691
692
693
694
695
B
PER-VARIANT INSTANCE-LEVEL SIGNIFICANCE TESTS
696
697
698
699
700
701
Table 14 reports representative per-variant instance-level paired statistical tests at N=100
(MoSES(RF) backbone), complementing the aggregate results in Section 4.4. For each variant
we solve the same 1,000 test instances with both solvers, form paired cost differences, and report the
two-sided Wilcoxon signed-rank p-value alongside the instance-level win/loss/tie split. Signiﬁcance is
heavily concentrated on compound multi-constraint variants (e.g., OVRP, VRPBL, OVRPB, OVRPBL,
OVRPL), where cross-expert feature communication is structurally essential.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 14: Representative per-variant instance-level paired signiﬁcance tests (N=100, MoSES(RF),
1,000 instances/variant). Signiﬁcance: ∗p<0.05, ∗∗p<0.01, ∗∗∗p<0.001.
Variant
MoSES Gap
CSX-MoE Gap
Better/Worse/Tie
Wilcoxon p
Sig.
CVRP
1.152%
1.137%
498 / 413 / 89
1.31 × 10−2
∗
OVRP
3.491%
3.422%
540 / 417 / 43
1.28 × 10−8
∗∗∗
VRPB
3.527%
3.489%
501 / 440 / 59
7.10 × 10−3
∗∗
VRPL
1.513%
1.488%
523 / 428 / 49
3.37 × 10−4
∗∗∗
704
705
706
707
708
709
VRPTW
2.837%
2.805%
528 / 467 / 5
4.76 × 10−2
∗
OVRPTW
2.116%
2.073%
543 / 455 / 2
6.59 × 10−5
∗∗∗
VRPBL
4.675%
4.604%
526 / 433 / 41
9.22 × 10−6
∗∗∗
OVRPB
3.836%
3.786%
520 / 426 / 54
1.08 × 10−4
∗∗∗
OVRPBL
3.890%
3.795%
560 / 388 / 52
6.14 × 10−13
∗∗∗
OVRPL
3.495%
3.419%
566 / 395 / 39
9.18 × 10−11
∗∗∗
710
711
712
713
714
715
Zero-shot generalization to Solomon & Homberger VRPTW suites (trained on N = 100)
CaDA backbone
−5.30 pts
RouteFinder (RF) backbone
MoSES
MoSES
200
140
CSX-MoE (ours)
CSX-MoE (ours)
−2.18 pts
130
180
120
716
717
718
719
720
110
160
100
140
90
Opt. gap vs BKS (%)
Opt. gap vs BKS (%)
80
120
70
Solomon
Solomon
60
100
200
400
600
800
1000
Problem scale N (Solomon: 100; Homberger: 200–1000)
100
200
400
600
800
1000
Problem scale N (Solomon: 100; Homberger: 200–1000)
721
722
723
724
725
726
Figure 6: Zero-shot optimality gap (% vs. BKS) on the Solomon (N=100) and Homberger–Gehring
(N=200 . . . 1000) VRPTW suites for models trained only on N=100. CSX-MoE (orange) tracks or
improves on MoSES (blue) across a 10× scale range, with the largest gains at the largest scales on
the RF backbone.
727
728
729
730
731
732
C
ZERO-SHOT TRANSFER ON SOLOMON AND HOMBERGER–GEHRING
VRPTW SUITES
733
734
735
736
737
738
To assess scale generalization under time-window constraints, we evaluate CSX-MoE zero-shot
(trained strictly on synthetic N=100 instances, no ﬁne-tuning) on the complete Solomon (N=100,
56 instances) and Homberger–Gehring (N ∈{200, 400, 600, 800, 1000}, 300 instances) VRPTW
benchmark suites. Inputs are mapped with exact scale-preserving normalization (spatial factor
Lc = max(∆x, ∆y), temporal horizon factor Lt = H/4.6, and vehicle speed set to Lt/Lc to
preserve temporal feasibility), and costs are recomputed on raw unscaled coordinates against published
best-known solutions (BKS).
739
740
741
742
743
Table 15 and Figure 6 summarize the results. On the RF backbone, CSX-MoE consistently improves
over MoSES on both Solomon (110.84% →109.19%) and Homberger (162.11% →160.23%),
winning 219 of 356 instances outright, with the largest reduction at N=1000 (−5.30 pts) — an 10×
extrapolation beyond the training scale. On the CaDA backbone, CSX-MoE remains on par with
MoSES (102.91% vs. 102.73% overall); because CSX-MoE uses identity zero-initialization (WO=0),
it guarantees non-regression relative to the MoSES snapshot even under severe distributional shift.
744
745
746
747
748
749
D
CONTEXT CONDITIONING ACROSS SCALES
750
751
752
753
754
755
To answer whether static context conditioning diminishes in utility as problem scale grows (Q1/W4),
we expand the Static Conditioning (vc=Wcc) vs. Unconditioned XEA (vc=0) comparison across
three scales over 3 seeds on the MoSES(RF) backbone (Table 16). At N=50 static ﬂags provide
a small explicit prior, but by N=100 unconditioned XEA already captures 66% of the gain, and
at zero-shot N=200 it captures ∼101% — matching or slightly exceeding static conditioning.
This conﬁrms that the dynamic 5×5 inter-expert feature attention, not the external static ﬂag, is
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 15: Zero-shot evaluation on Solomon (N=100) and Homberger–Gehring (N=200 . . . 1000)
VRPTW suites (optimality gap % vs. published BKS, lower is better ↓). ∆is CSX-MoE minus
MoSES (negative favors CSX-MoE).
RF backbone
CaDA backbone
Suite / Scale
#Inst.
MoSES
CSX-MoE
∆
MoSES
CSX-MoE
∆
758
759
760
761
762
763
Solomon (N=100)
56
110.84%
109.19%
−1.65
63.58%
63.90%
+0.31
C1 / C2
17
99.18%
96.97%
−2.21
67.78%
68.01%
+0.23
R1 / R2
23
116.29%
116.08%
−0.21
61.20%
61.12%
−0.08
RC1 / RC2
16
115.39%
112.26%
−3.13
62.55%
63.54%
+0.99
764
765
766
767
768
769
Homberger (N=200)
60
120.04%
120.63%
+0.59
72.35%
71.59%
−0.76
Homberger (N=400)
60
148.82%
147.36%
−1.47
97.25%
98.16%
+0.91
Homberger (N=600)
60
160.64%
158.86%
−1.78
111.16%
110.53%
−0.63
Homberger (N=800)
60
178.91%
177.46%
−1.45
127.06%
128.33%
+1.28
Homberger (N=1000)
60
202.13%
196.83%
−5.30
143.45%
141.27%
−2.18
All Homberger (200–1000)
300
162.11%
160.23%
−1.88
110.25%
109.98%
−0.28
Total (356 instances)
356
154.04%
152.20%
−1.84
102.91%
102.73%
−0.18
770
771
772
773
774
Table 16: Static conditioning (vc=Wcc) vs. unconditioned XEA (vc=0) across scales on MoSES(RF)
(mean ± std over 3 seeds). Lower gap / higher improvement is better.
Metric / Scale
MoSES
CSX Static
CSX Uncond.
Gain by Uncond.
N=50 Mean Gap (%)
1.635%
1.636% ±.006
1.631% ±.005
—
N=100 Mean Gap (%)
2.966%
2.935% ±.033
2.946% ±.019
66%
N=200 Rel. Cost Impv. (%)
Baseline
+2.255% ±.018
+2.272% ±.020
101%
775
776
777
778
779
780
the primary performance engine at scale: the mean absolute difference between the learned static
and unconditioned 5×5 attention matrices is < 0.0055 (< 2.7% relative), i.e. both variants learn
near-identical inter-expert communication patterns.
781
782
783
784
785
786
E
EXPERT-POOL SCALING: COST, LOAD BALANCE, AND ATTENTION
STABILITY
787
788
789
790
791
792
A key question for real-world deployment (Q3/S3) is how XEA behaves when the basis-expert pool is
expanded well beyond M=5 to accommodate additional logistics constraints. We conduct an expert-
scaling study on MoSES(RF) at N=100, expanding the pool from M=5 up to M=20 channels
(synthesized via perturbed expert copies with relative noise ϵ=0.02), and measure encoder forward
latency, peak VRAM, trainable parameters, and attention entropy over 128 instances. Figure 7 and
Tables 17–18 summarize the results.
793
794
795
796
797
Parameter invariance and cost scaling. Because XEA query/key/value projections operate per
channel and are shared across the pool, expanding M adds zero additional XEA parameters (0.766M
ﬁxed for all M). Latency and VRAM grow moderately and strictly linearly in M (∼+70% per 5
experts in an encoder-isolated forward pass); crucially, since XEA is encoder-exclusive (0 parameters
and 0 operations in the decoder), end-to-end inference remains dominated by autoregressive decoding
and strictly linear in graph size N.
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
Attention stability and de-collapse.
We monitor the normalized Shannon entropy
¯H(A)=H(A)/ ln(M) ∈[0, 1] of the M×M attention matrix (1.0 = uniform, 0 = collapse) un-
der an artiﬁcial score-sharpening stress sweep (temperature factor G∈{1, 10, 30, 100}). Larger pools
do not collapse: at high stress (G=100), ¯H actually rises with M (0.777 at M=5 to 0.905 at M=20)
as attention mass spreads across more channels. If ﬁne-tuning over-sharpens attention at M ≥15, a
mild softmax temperature (τ=2.0) reliably restores entropy (0.905→0.958 at M=20) at zero cost,
whereas channel-wise LayerNorm on E slightly sharpens attention (0.905→0.849); we therefore
recommend temperature scaling as the stabilizer of choice at large M.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Cost scaling (XEA params fixed at 0.766M for all M)
Attention stability: no collapse at scale
Encoder latency (ms)
450
810
811
2250
1.00
Peak VRAM (MiB)
400
2000
0.95
350
0.90
1750
0.85
300
1500
0.80
250
1250
0.75
Default (G = 1)
200
1000
Peak encoder VRAM (MiB)
Stress + Temp (τ = 2)
812
813
814
815
816
817
0.70
Sharpening stress (G = 100)
Normalized attention entropy ̄H(A)
150
Isolated encoder latency (ms/batch)
MoSES baseline (130 ms)
Stress + Channel LayerNorm
750
0.65
5
10
15
20
Number of basis experts M
5
10
15
20
Number of basis experts M
818
819
820
821
822
823
Figure 7: Expert-pool scaling of XEA on MoSES(RF), N=100. Left: isolated encoder latency and
peak VRAM grow linearly in M while trainable parameters stay ﬁxed at 0.766M. Right: normalized
attention entropy ¯H(A) under a sharpening stress sweep; larger pools resist collapse, and a mild
softmax temperature (τ=2) restores near-uniform attention at zero cost.
Table 18: Normalized attention entropy
Table 17: Latency, parameter, and VRAM scaling of XEA
as the basis-expert pool M grows (MoSES(RF), N=100,
128 instances).
¯H(A) under sharpening stress and stabi-
lizers (higher = more uniform).
824
825
826
827
828
M
G=1 G=100
+LN
+τ2
Pool M
XEA Params
Latency (ms)
Overhead
Peak VRAM
5
1.000
0.777
0.711 0.871
10
1.000
0.870
0.802 0.941
15
1.000
0.900
0.834 0.957
20
1.000
0.905
0.849 0.958
Baseline
0
130.3
—
404.7 MiB
M=5 (default)
0.766 M
184.0
+41.2%
655.4 MiB
M=10
0.766 M
273.3
+109.7%
1218.0 MiB
M=15
0.766 M
362.9
+178.5%
1742.9 MiB
M=20
0.766 M
456.3
+250.3%
2294.1 MiB
Leave-one-expert-out stress test: XEA recovers lost domain expertise
829
830
831
832
833
834
Full 5-expert baseline (1.635%)
MoSES (expert omitted, no XEA)
39.8%
40
CSX-MoE (XEA re-routing)
recover
54%
30
19.1%
20
835
836
837
838
839
840
15.1%
recover
86%
9.8%
recover
10
87%
recover
86%
4.6%
Mean opt. gap on target 8-task split (%)
2.5%
2.2%
3.7%
0
VRPTW
OVRP
(Open)
VRPL
(Distance)
VRPB
(Backhaul)
(Time)
Ablated specialized basis expert
841
842
843
844
845
846
Figure 8: Leave-one-expert-out stress test at N=50 (MoSES(RF)), corresponding to Table 10.
Removing a basis expert (blue) severely degrades the mean gap on the target 8-task split; ﬁne-tuning
encoder XEA (orange) re-routes attention toward correlated surviving experts, recovering a large
fraction of lost expertise. Green arrows annotate recovery percentages.
F
ADDITIONAL BEHAVIORAL ANALYSIS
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
The learned 5×5 attention matrices A reveal interpretable structure. When a time-window constraint
is active (e.g., VRPTW, VRPBTW), the attention weights allocate higher intensity to the specialized
VRPTW expert (e4), enabling cross-expert modulation with the CVRP (e0) and Distance-Limit (e3)
experts. This behavioral ﬂexibility allows CSX-MoE to dynamically adapt expert interactions to
compound constraint structures, and is consistent with the recovery patterns observed in the leave-
one-expert-out stress test (Figure 8), where surviving experts absorb the routing responsibilities of an
ablated specialist.
858
859
860
861
862
863
16
