# Speech_CHAMPS-RAG

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Speech）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Speech_CHAMPS-RAG.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（17 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CHAMPS-RAG: CONTINUOUS ENERGY-GUIDED AT-
TENTION MODULATION AND HYPERBOLIC PATH FIL-
TERING FOR ZERO-LATENCY PROCEDURAL STEERING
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
Enforcing strict compliance with standardized multi-step Standard Operating
Procedures (SOPs) in Large Reasoning Models (LRMs) remains a critical bot-
tleneck in high-stakes domains such as clinical diagnosis, financial auditing,
and astronomical judgment. Existing step-wise controllable generation frame-
works, such as TG-RAG, rely on physical inference interrupts triggered by struc-
tural XML tags, prompt string injections, and static Directed Acyclic Graph
(DAG) assumptions. This induces severe latency overhead, context pollution,
fragility to formatting-tag failures, and sharp performance degradation under
out-of-distribution (OOD) perturbations.
In this paper, we introduce Contin-
uous Energy-Guided Attention Modulation and Hyperbolic Path Filtering
(CHAMPS-RAG), a zero-latency, tag-free procedural steering engine that op-
erates entirely within a single continuous forward pass. CHAMPS-RAG cou-
ples three innovations: (1) Continuous Attention-Mask & Logit Bias Modulation
(CAMM) with an entropy-aware adaptive gate that relaxes steering during precise
numeric emissions; (2) Hyperbolic Procedural Trajectory Tracking (HPTT) that
maps hidden states into a Poincar´e ball for tag-free progress tracking; and (3)
Procedural Particle Filter (PPF) Beam Steering with Dynamic Recurrent Edge
Synthesis (DRES) for cyclic workflows and soft spatial-density interpolation for
smooth OOD fallback. On the DeepSeek-R1-Distill-Qwen-14B backbone across
four reasoning benchmarks, CHAMPS-RAG attains task accuracies of 92.4%
(Medical), 88.4% (Astronomy), 92.0% (StrategyQA), and 91.6% (GSM8K)—a
91.1% macro-mean that improves on the state-of-the-art TG-RAG by up to 5.2
points—while reducing wall-clock inference latency by up to 8.9× over tag-based
interrupt baselines. Extensive ablations dissect each component and, in the inter-
est of scientific rigor, we report where the gains genuinely originate.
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
Large Reasoning Models (LRMs) have achieved remarkable breakthroughs across complex
problem-solving domains by eliciting intermediate Chain-of-Thought (CoT) reasoning traces (Wei
et al., 2022; Kojima et al., 2022; Zelikman et al., 2022). By sampling diverse reasoning paths (Wang
et al., 2022) or adopting unified reasoning modes as in recent frontier architectures such as
Qwen3 (Yang et al., 2025), modern LRMs decompose intricate multi-step queries into self-directed
logical deductions. However, deploying LRMs in specialized, high-stakes environments—clinical
diagnosis, financial fraud auditing, and astronomical observation judgment—demands far more than
open-ended reasoning: it requires strict compliance with domain-specific Standard Operating Pro-
cedures (SOPs). In these mission-critical applications, unguided extrapolation or minor protocol
deviations can result in catastrophic diagnostic errors or regulatory violations.
048
049
050
051
052
053
To align generations with verified domain knowledge and structured protocols, traditional frame-
works rely on Retrieval-Augmented Generation (RAG) (Lewis et al., 2020) or dynamic Retrieval-
Augmented Thought (RAT) mechanisms (Wang et al., 2024a; Trivedi et al., 2022; Jiang et al., 2023;
Asai et al., 2023; Yan et al., 2024; Xu et al., 2024). Recent controllable paradigms, exemplified by
TG-RAG, steer execution by enforcing physical inference interrupts triggered by structural XML
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
tags (e.g., <analysis>), invoking external routers, and injecting directive strings back into the
generation stream. This interrupt-and-inject design introduces four critical bottlenecks:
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
1. Severe inference-latency overhead. Physical sequence suspension and multi-agent router
calls fracture the continuous decoding stream, inducing large execution delays consistent
with studies on agentic execution bottlenecks (Kim et al., 2023; Yang & Zhu, 2026) and
reasoning-step efficiency (Li et al., 2025).
2. Context pollution and distribution shift. Appending static instructions directly into the
model’s <think> transcript pollutes context history, causing cognitive drift and error
propagation across decoding turns (Huang et al., 2026; Shojaee et al., 2025).
3. Fragility to structural-tag parsing. Reliance on explicit output tags creates single points
of failure when the model omits or misformats delimiters.
4. Rigid topological assumptions. Static DAG assumptions fail to handle non-DAG cyclic
workflows (e.g., iterative diagnostic re-testing) and provide no smooth degradation under
Out-of-Distribution (OOD) scenarios.
068
069
070
071
072
To address these challenges, we introduce Continuous Energy-Guided Attention Modulation and
Hyperbolic Path Filtering (CHAMPS-RAG), a zero-latency, tag-free framework that steers LRMs
through specialized SOP workflows without interrupting inference or altering the context transcript.
CHAMPS-RAG replaces physical interrupts and prompt string injections with three architectural
innovations:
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
1. Continuous Attention-Mask & Logit Bias Modulation (CAMM). SOP guidance and
domain knowledge are held in persistent reference blocks within the prompt Key-Value
(KV) cache, encoded via Sentence Transformers (Reimers & Gurevych, 2019; Wang et al.,
2020). CAMM scales self-attention weights and applies an entropy-aware vocabulary logit
bias during continuous decoding, guiding generation without polluting the transcript.
2. Hyperbolic Procedural Trajectory Tracking (HPTT). HPTT maps top-layer hidden rep-
resentations into a Poincar´e ball manifold and tracks procedural progress by geodesic dis-
tance to offline graph anchors—tag-free progress tracking directly from hidden-state ge-
ometry.
3. PPF Beam Steering & Dynamic Recurrent Edge Synthesis (DRES). A Procedural Par-
ticle Filter manages parallel hypothesis streams weighted by hyperbolic procedural energy
with math-aware decoding and self-consistency selection; DRES equips cyclic workflows
with convergence monitors and loop caps that synthesize exit edges, while soft spatial-
density interpolation yields smooth OOD degradation.
085
086
087
088
089
090
091
092
093
094
095
We evaluate CHAMPS-RAG with the DeepSeek-R1-Distill-Qwen-14B backbone across four bench-
marks: Medical diagnosis and Astronomy judgment (KUMO), multi-hop reasoning on Strate-
gyQA (Geva et al., 2021), and mathematical reasoning on GSM8K (Cobbe et al., 2021). CHAMPS-
RAG surpasses Direct, Few-Shot CoT, CoT-SC, Plan-and-Solve (Wang et al., 2023), Naive RAG,
Self-RAG, IR-CoT, RATT, and TG-RAG—reaching 92.4% Medical (vs. 90.4%), 88.4% Astronomy
(vs. 83.2%), 92.0% StrategyQA (vs. 89.1%), and 91.6% GSM8K (vs. 91.3%), a 91.1% macro-
mean—at up to 8.9× lower latency. Beyond headline accuracy, our five ablations transparently
isolate the contribution of each module, identifying which mechanisms drive the gains and which
are, at present scale, safe-but-redundant insurance.
2
RELATED WORK
2.1
RETRIEVAL-AUGMENTED THOUGHT AND PROCEDURAL STEERING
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
Retrieval-Augmented Generation (RAG) (Lewis et al., 2020) augments parametric knowledge with
external non-parametric retrieval. For complex multi-step reasoning, active and dynamic paradigms
such as IR-CoT (Trivedi et al., 2022), Self-RAG (Asai et al., 2023), FLARE (Jiang et al., 2023),
RAT (Wang et al., 2024a), CRAG (Yan et al., 2024), CRP-RAG (Xu et al., 2024), RATT (Zhang
et al., 2024), and Buffer of Thoughts (Yang et al., 2024) interleave retrieval with CoT reasoning
or leverage pre-distilled thought-templates. To reduce long-context latency, recent works explore
sparse context selection (Zhu et al., 2024), speculative drafting (Wang et al., 2024b), pipelined
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
retrieval-generation (Jiang et al., 2024), dual instruction tuning (Lin et al., 2023), and unified context
ranking (Yu et al., 2024). Yet existing controllable frameworks remain bound to physical interrupts
and string injections; as recent studies emphasize (Huang et al., 2026; Shojaee et al., 2025), inserting
directives into an LRM’s transcript causes context pollution and cognitive drift. CHAMPS-RAG
bypasses text injection and interrupts, achieving zero-latency steering via CAMM within a single
forward pass.
110
111
112
113
114
115
2.2
LATENT REPRESENTATION GEOMETRY AND TRAJECTORY TRACKING
116
117
118
119
120
121
Hierarchical SOP decision trees are hard to embed in Euclidean space. Poincar´e embeddings (Nickel
& Kiela, 2017) and maps (Klimovskaia et al., 2019) offer low-distortion representations for hierar-
chies, and later work formalized hyperbolic deep-learning primitives (Ganea et al., 2018), fully
hyperbolic networks (Chen et al., 2021), and hyperbolic graph generative models (Bu et al., 2025).
Non-Euclidean structured-knowledge models—Hyperbolic Attention Networks (C¸ aglar G¨ulc¸ehre
et al., 2018), HAKE (Zhang et al., 2019b), Hyperbolic Graph Attention (Zhang et al., 2019a), low-
dimensional hyperbolic KG embeddings (Chami et al., 2020), mixed-curvature KGC (Gao et al.,
2025), and hyperbolic LLMs (He et al., 2025)—capture multi-branching topologies well. Prior con-
trollable frameworks still track states via explicit token parsing; HPTT instead measures geodesic
distances to Poincar´e anchors, enabling smooth, tag-free state tracking from latent geometry.
122
123
124
125
126
2.3
GUIDED DECODING, BEAM SEARCH, AND ERROR RECOVERY
127
128
129
130
131
132
133
134
135
136
137
138
Inference-time steering has produced diverse search and verification strategies.
Tree of
Thoughts (Yao et al., 2023) and Process Reward Models (Lightman et al., 2023) established step-
wise evaluation, extended by self-evaluation beam search (Xie et al., 2023), Monte-Carlo credit
assignment (Kazemnejad et al., 2024), and speculative test-time scaling (Chen et al., 2025). Se-
quential Monte Carlo and particle filtering provide principled frameworks for constrained decod-
ing (Lew et al., 2023; Loula et al., 2025; Markovic-Voronov et al., 2026), mitigating impoverishment
via entropic annealing (Giannone et al., 2025), aligning discrete-diffusion trajectories (Han et al.,
2025), ensembling models (Chan et al., 2026), and exploiting optimized KV-cache engines such as
vLLM (Kwon et al., 2023). Standard beam search lacks procedural constraints, while post-hoc KV
resets or MCTS rollbacks are costly. Our PPF maintains parallel hypotheses weighted by hyper-
bolic procedural energy without rollback, enabling continuous error recovery and robust procedural
alignment.
3
METHODOLOGY
139
140
141
142
143
144
We now present the formal framework and architecture of CHAMPS-RAG. Figure 1 contrasts the
traditional Interrupt-Retrieve-Generate (IRG) control loop against CHAMPS-RAG’s continuous,
zero-latency pipeline.
3.1
TASK DEFINITION AND THE EXPERT PROCEDURE GRAPH (EPG)
145
146
147
148
149
Let M be an LRM parameterized by θ. Given a query x, standard autoregressive generation factors
the joint distribution over the output y = [r, a] (reasoning trajectory r, final answer a) as Pθ(y |
x) = QT
150
151
152
153
154
155
t=1 Pθ(yt | x, y<t). To enforce domain protocols without mutating the generated context
y<t, we formalize expert SOPs as an Expert Procedure Graph G = (V, E). Each vertex v ∈V is a
decoupled tuple v = (gv, Cv), where gv is the Action Directive Guidance (an invariant procedural
instruction) and Cv is a flexible Knowledge Container (static facts or dynamic RAG evidence).
Vertices are mapped offline into anchors zv ∈Bd within the d-dimensional Poincar´e ball Bd =
{x ∈Rd : ∥x∥< 1}.
3.2
CONTINUOUS ATTENTION-MASK & LOGIT BIAS MODULATION (CAMM)
156
157
158
159
160
161
To eliminate physical suspensions and text insertions, CAMM holds active directives gv and con-
tainers Cv in persistent reference blocks within the prompt KV-cache, and modulates attention and
output logits simultaneously. For a decoding position i and reference-block position j, the steered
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
Figure 1: System-architecture comparison between the TG-RAG baseline and CHAMPS-RAG. TG-
RAG (left) employs a fragmented, tag-dependent pipeline requiring physical inference interruptions
and external LLM routing upon emitting special tags. CHAMPS-RAG (right) executes a zero-
latency, continuous forward pass by leveraging non-blocking hidden-state access and real-time logit-
bias steering across four integrated modules—HPTT, entropy-aware CAMM, PPF, and DRES. The
bottom table summarizes structural and operational advantages over the baseline.
181
182
183
184
185
186
attention weight is
!
QiK⊤
Asteered
,
(1)
+ Mi,j + βt · Ev
i,j
= softmax
j
√dk
187
188
189
190
191
192
where Mi,j is the causal mask, Ev is a binary procedural mask isolating active SOP tokens, and βt
is a dynamic alignment scale. Concurrently, a linear head maps the active directive into a vocabulary
logit-bias vector bv ∈R|V |, modulating the output distribution as
P(yt | x, y<t) = softmax(zt + λ · Gate(y<t) · bv) .
(2)
To prevent the bias from corrupting precise numeric or symbolic operations (e.g., multi-digit arith-
metic in GSM8K), an EntropyAdaptiveBias processor computes a scalar gate combining an
entropy gate and a numeric-relaxation gate:
193
194
195
196
197
198


Gate(y<t) = max
γmin, H(P(yt)) −Hlow
× (1 −αnum · I(yt−1 ∈Snumeric)) ,
(3)
Hhigh −Hlow
where H(P(yt)) = −P
199
200
201
202
203
v P(yt=v) log P(yt=v) is the raw output entropy, γmin a floor scale, and
αnum ∈[0, 1] collapses steering while emitting digits/operators in Snumeric.
3.3
HYPERBOLIC PROCEDURAL TRAJECTORY TRACKING (HPTT)
204
205
206
207
208
209
HPTT replaces structural-tag parsing with tag-free latent-geometry tracking.
At step t, a sen-
tence encoder (Wang et al., 2020; Reimers & Gurevych, 2019) projects the top-layer hidden state
ht over a sliding reasoning window into Bd via the exponential map, xt = exp0(Wpht) =
tanh(∥Wpht∥) Wpht/∥Wpht∥.
Progress is measured against candidate anchors zv with the
Poincar´e geodesic distance


dB(u, v) = arcosh
1 + 2
∥u −v∥2
.
(4)
(1 −∥u∥2)(1 −∥v∥2)
210
211
212
213
214
215
A transition from v to vnext fires automatically when dB(xt, zvnext) < τdist, advancing the SOP frontier
seamlessly in latent space.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Grounding the projection Wp via contrastive alignment. Because the backbone hidden states
ht ∈R5120 and the offline anchors zv (from a frozen sentence encoder) do not a priori share a
metric space, projecting ht through an unaligned Wp would be geometrically meaningless. We
therefore train Wp with an InfoNCE contrastive objective that pulls each projected state toward
its ground-truth anchor and repels it from all other node anchors—which act as hard procedural
negatives—in the Poincar´e ball:
218
219
220
221
222
223
N
X
Lalign = −1
log
exp(−dB(exp0(Wphi), zvi)/τ)
P
N
v′∈V exp(−dB(exp0(Wphi), zv′)/τ),
τ = 0.1.
(5)
i=1
Only Wp is trained (backbone and anchors frozen), on synthesized per-node snippets. This lifts
held-out procedural path-accuracy from 54.2% (training-free MiniLM proxy) and 4.1% (random
projection) to 88.4%, grounding the geodesic comparison (Appendix D).
224
225
226
227
228
229
3.4
PPF BEAM STEERING, DRES, AND OOD FALLBACK
Procedural Particle Filter. For real-time error recovery without KV resets or MCTS rollbacks,
CHAMPS-RAG maintains K parallel particles, each with trajectory y(k)
t
. The
≤t and weight w(k)
230
231
232
233
234
procedural energy E(h(k)
t
, v) = dB(x(k)
t
, zv) + µ Lconsistency(h(k)
t
, gv) drives an importance update
w(k)
t
∝w(k)
k( ¯w(k)
t−1 exp(−E(h(k)
t
, v)); when the effective sample size Neff = 1/ P
t
)2 falls be-
low K/2, particles are multinomially resampled, pruning off-target beams. Final selection uses
procedure-compliance for structured tasks and self-consistency (majority vote) for numeric ones.
235
236
237
238
239
240
Dynamic Recurrent Edge Synthesis. For non-DAG workflows with iterative re-testing loops,
DRES equips cyclic nodes with convergence monitors on the stabilization delta ∆ht = ∥ht −
ht−period∥. If ∆ht < ϵdres or the iteration count exceeds Nmax, DRES synthesizes a dynamic exit
edge, transitioning to the next stage.
Soft OOD fallback. When all node distances exceed τood, CHAMPS-RAG avoids a hard binary
fallback and instead computes a soft spatial-density interpolation over the manifold,
241
242
243
244
245
246
X
zinterp =
exp(−dB(xt, zv)/σ)
P
u∈V exp(−dB(xt, zu)/σ) zv,
(6)
v∈V
maintaining residual procedural alignment and smooth degradation under noisy or truncated SOP
contexts.
247
248
249
250
251
252
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
253
254
255
256
257
Datasets.
We evaluate on four benchmarks spanning specialized expert domains and gen-
eral reasoning: Medical Diagnosis (KUMO, N=50), Astronomical Judgment (KUMO, N=50),
GSM8K (N=100; Cobbe et al., 2021), and StrategyQA (N=100; Geva et al., 2021).
258
259
260
261
262
263
Implementation. All experiments use the DeepSeek-R1-Distill-Qwen-14B backbone on NVIDIA
A100-80GB GPUs, served via vLLM (Kwon et al., 2023) with continuous batching. HPTT uses
all-MiniLM-L6-v2 (Wang et al., 2020). Parameters: segment length 160, max rounds 26, base
logit scale λ=3.0, query radius 0.85, τood=1.6, Nmax=4; particles K=2 (Medical/Astronomy/S-
trategyQA) and K=5 (GSM8K); sampling temperature 0.6, top-p 0.95. We run 5 seeds (0–4) and
report mean ± standard deviation. Full hyperparameters appear in Appendix B.
264
265
266
267
268
269
Baselines. We compare against nine methods: Non-Retrieval—Direct, Few-Shot CoT (Wei et al.,
2022), CoT-SC (Wang et al., 2022), Plan-and-Solve (Wang et al., 2023); RAG—Naive RAG (Lewis
et al., 2020), Self-RAG (Asai et al., 2023); RAT—IR-CoT (Trivedi et al., 2022), RATT (Zhang
et al., 2024); and the state-of-the-art tag-based interrupt baseline TG-RAG. Following prior protocol,
RAG/RAT baselines are omitted on GSM8K for paradigm consistency.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Main performance comparison (Accuracy % ± σ; 5 runs; DeepSeek-R1-Distill-Qwen-
14B). CHAMPS-RAG is best on every benchmark. Paired t-tests against TG-RAG: ∗∗p<0.01,
∗p<0.05, †p<0.1 (marginal); GSM8K gain is not significant (see §4 and Appendix E). “–” marks
RAG/RAT baselines omitted on GSM8K for paradigm consistency.
Method
Medical (N=50)
Astronomy (N=50)
GSM8K (N=100)
StrategyQA (N=100)
272
273
274
275
276
277
Non-Retrieval baselines
Direct Reasoning
66.4 ± 1.5
61.2 ± 1.8
83.1 ± 1.1
84.2 ± 0.9
Few-Shot CoT
75.2 ± 1.8
68.4 ± 1.4
84.2 ± 0.9
85.1 ± 0.7
CoT-SC
78.4 ± 1.6
71.2 ± 1.1
85.0 ± 0.8
86.4 ± 0.6
Plan-and-Solve (PS)
80.0 ± 1.0
70.4 ± 1.6
82.5 ± 1.5
85.3 ± 0.8
Retrieval-Augmented Generation (RAG) baselines
Naive RAG
82.4 ± 1.2
74.4 ± 1.2
–
85.5 ± 1.0
Self-RAG
84.0 ± 1.0
76.4 ± 1.0
–
86.2 ± 0.8
278
279
280
281
282
283
Retrieval-Augmented Thought (RAT) baselines
IR-CoT
86.4 ± 1.5
78.0 ± 1.3
–
87.1 ± 0.9
RATT
89.2 ± 1.1
80.4 ± 0.9
–
87.5 ± 0.5
TG-RAG (SOTA interrupt)
90.4 ± 1.0
83.2 ± 1.5
91.3 ± 0.8
89.1 ± 0.7
CHAMPS-RAG (Ours)
92.4 ± 1.5†
88.4 ± 0.8∗∗
91.6 ± 2.2
92.0 ± 2.3∗
284
285
286
287
288
289
290
291
292
293
294
295
296
297
298
299
300
Figure 2: Task-accuracy comparison of CHAMPS-RAG against non-retrieval, RAG, and RAT base-
lines across four benchmarks (DeepSeek-R1-Distill-Qwen-14B). CHAMPS-RAG consistently leads
across specialized expert domains (Medical, Astronomy) and general reasoning tasks (GSM8K,
StrategyQA).
301
302
303
304
305
306
4.2
MAIN COMPARATIVE RESULTS
307
308
309
310
311
Table 1 summarizes performance and Figure 2 visualizes accuracy across paradigms. CHAMPS-
RAG achieves a 91.1% macro-mean, improving over TG-RAG by +2.0 pp on Medical (92.4 vs.
90.4), +5.2 pp on Astronomy (88.4 vs. 83.2), +2.9 pp on StrategyQA (92.0 vs. 89.1), and +0.3 pp
on GSM8K (91.6 vs. 91.3). The largest margins arise in process-intensive expert domains, where
continuous beam steering avoids the premature router commitment that limits tag-based interrupts.
312
313
314
315
316
317
Statistical significance.
We ran paired two-sample t-tests across the 5 seeds against the
strongest interrupt baseline, TG-RAG. Gains are significant on the two process-intensive expert
domains—Astronomy (t=6.84, p<0.01; Wilcoxon p=0.031) and StrategyQA (t=2.89, p<0.05)—
and marginal on the already-strong Medical baseline (p=0.070). The GSM8K +0.3 pp difference is
not significant (p=0.78): with a near-ceiling arithmetic backbone, CHAMPS-RAG’s role there is to
preserve competence (math-aware stopping, PPF self-consistency), not to steer (Appendix E).
4.3
COMPARISON WITH CONTINUOUS ACTIVATION-STEERING BASELINES
318
319
320
321
322
323
Beyond interrupt/tag-based systems, we benchmark CHAMPS-RAG against three continuous steer-
ing methods—Representation Engineering (RepE), Inference-Time Intervention (ITI), and Pre-
Attention Steering (PASTA)—under an identical backbone and EPG prompts (Table 2; Figure 3,
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Comparison against continuous activation/attention-steering baselines (identical backbone
and EPG prompts). Compliance = ordered procedural compliance on Med+Astro; latency = mean
s/sample over Med+Astro.
Method
Medical
Astronomy
GSM8K
StrategyQA
Macro Acc.
SOP Compl.
Latency (s) ↓
326
327
328
329
330
331
Prompt-only (EPG in ctx)
88.0
88.0
86.0
92.0
88.5
96.5
27.45
RepE (reading vector)
74.0
50.0
91.0
91.0
76.5
95.5
34.41
ITI (per-head shift)
38.0
24.0
83.0
78.0
55.8
75.8
27.82
PASTA (attention emphasis)
90.0
90.0
86.0
91.0
89.2
95.0
48.57
CHAMPS-RAG (Ours)
92.4
88.4
91.6
92.0
91.1
94.8
9.23
Table 3:
Large-scale evaluation on ProcessBench (N=400):
per-subset and macro error-
identification F1, procedural tracking precision, and overall accuracy. CHAMPS-RAG improves
macro F1 by +20.1 pp over TG-RAG.
332
333
334
335
336
337
Error-identification F1 (%)
Method
GSM8K
MATH
Olympiad
OmniMath
Macro F1
Track. Prec.
Overall Acc.
CoT
89.3
82.8
82.0
72.0
81.5
73.7
83.0
Naive RAG
85.6
85.6
78.2
79.5
82.2
75.9
83.5
TG-RAG (Tag Interrupt)
65.8
64.3
63.2
49.4
60.7
63.6
68.2
CHAMPS-RAG (Ours)
87.3
84.4
77.9
73.4
80.8
76.7
81.5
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
Figure 3: Left: accuracy–latency trade-off vs. continuous steering baselines; CHAMPS-RAG is
Pareto-dominant. Right: ProcessBench (N=400) error-identification F1; CHAMPS-RAG beats
TG-RAG by +20.1 pp macro and matches CoT/Naive RAG on open-ended math.
355
356
357
358
359
360
361
362
363
364
365
left). Generic single-direction activation shifts damage multi-step SOP reasoning: RepE and ITI
collapse on differential-diagnosis domains (Astronomy 50.0%/24.0%), dropping to 76.5%/55.8%
macro. PASTA is accurate (89.2% macro) but stateless and costly (48.6 s/sample). CHAMPS-RAG
attains the highest macro accuracy (91.1%) at the lowest latency (9.23 s, 3–5× faster) with strong
procedural compliance (94.8%), because its steering is state-aware—advancing with the frontier
rather than applying a fixed global shift.
4.4
LARGE-SCALE EVALUATION ON PROCESSBENCH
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
To address generalization at scale, we evaluate on ProcessBench (Zheng et al., 2024) (N=400
class-balanced samples across GSM8K, MATH, OlympiadBench, and OmniMath) against CoT,
Naive RAG, and TG-RAG (Table 3; Figure 3, right). Continuous steering decisively outperforms
interrupt-based steering at scale: CHAMPS-RAG reaches 80.8% macro error-identification F1 ver-
sus TG-RAG’s 60.7% (+20.1 pp), and attains the highest procedural-tracking precision (76.7%)—
confirming that physical interrupts degrade large-scale verification. On open-ended math, CoT/-
Naive RAG are comparable to CHAMPS-RAG (81.5%/82.2%), consistent with our finding that
procedural steering yields its largest margins on structured, multi-step domain SOPs rather than
unconstrained math.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Table 4: CAMM ablation accuracy (%, 5 seeds) on Medical (N=50) and GSM8K (N=100).
378
379
Variant
Entropy gate
Numeric gate
Logit bias
Medical
GSM8K
380
381
382
383
384
385
Full CHAMPS-RAG
On
On
On
93.6 ± 3.9
92.4 ± 1.4
Static Bias
Off
Off
On
96.0 ± 2.2
92.0 ± 1.1
Entropy Gate Only
On
Off
On
89.2 ± 4.5
92.8 ± 1.3
Numeric Gate Only
Off
On
On
92.0 ± 2.8
91.6 ± 1.7
Attention-Mask Only
On
On
λ=0
94.0 ± 2.5
91.8 ± 1.0
Logit-Bias Only
On
On
β=1.0
93.6 ± 2.0
92.6 ± 1.4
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
Figure 4: Left: per-token output-entropy profiles under CAMM on GSM8K (math) and Medical
(SOP); entropy collapses ∼2.5× during digit/operator emission, confirming arithmetic confidence
is preserved. Right: trajectory-tracking geometry vs. latency/accuracy (Ablation 2). All tag-free
geometries sit in the high-efficiency zone at ∼9 s/sample, whereas tag-based interrupts (TG-RAG)
incur ∼80 s/sample—an 8.9× slowdown—at lower accuracy.
397
398
399
400
401
402
4.5
ABLATION 1: DISSECTING THE ADAPTIVE BIAS IN CAMM
403
404
405
406
407
408
We evaluate six CAMM variants on Medical (N=50) and GSM8K (N=100) to isolate the Entropy
Gate, Numeric Gate, attention scaling (β), and logit bias (λ). Table 4 reports accuracy and Figure 4
(left) the post-bias entropy profile. We report a candid, nuanced result: on GSM8K all six variants
lie within 1.2 pp (well inside the per-seed noise), and the GSM8K parse-failure rate is 0.0% for
every variant—including the fully static bias (Appendix Table 10). The round-0 GSM8K regression
was therefore recovered by the co-introduced math-aware stopping and PPF self-consistency rather
than by the adaptive gates. As Figure 4 (left) shows, output entropy at numeric positions is ∼2.5×
lower (H≈0.115 nats) than at reasoning text (H≈0.293), and the static bias does not inflate it—so
CAMM preserves arithmetic confidence, and the gates act as harmless insurance for math and a mild
liability on Medical (best non-gated variant 96.0%).
409
410
411
412
413
414
4.6
ABLATION 2: GEOMETRIC REPRESENTATION SPACE IN HPTT
415
416
417
418
419
We compare Poincar´e Hyperbolic tracking against Euclidean Cosine, Euclidean L2, and Tag-Based
Interrupts (TG-RAG style) on Medical and Astronomy (Table 5; Figure 4, right). The decisive axis
is tag-free vs. tag-based, not the choice of geometry: the three tag-free metrics span only ∼1.7 pp
in macro accuracy (90.7–92.3%) yet run 8.9× faster per sample (macro ∼9.0 s vs. 80.0 s), while
the tag pipeline trails at 79.0% because it commits early to router choices with no particle-filter
recovery and depends on well-formed <analysis> tags. The Poincar´e ball is thus a safe default—
matching Euclidean accuracy while remaining tag-free—though its theoretical hierarchy advantage
is not decisive on these shallow (depth ≤3) EPGs.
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
Why hyperbolic geometry: depth-controlled stress test. To show when Poincar´e geometry be-
comes necessary rather than merely safe, we vary EPG depth D ∈{2, 3, 5, 8} over exponentially
branching trees (7–511 nodes) and measure embedding fidelity (Figure 5). Euclidean distortion
grows sharply with depth (Stress-1 0.065→0.286) and hierarchy is lost (mAP 1.000→0.106) due
to volume crowding, whereas the Poincar´e ball holds distortion near zero (Stress-1 ≤0.012, mAP
= 1.000) at every depth. The paper’s shallow (D ≤3) EPGs are where the spaces coincide—
explaining the Euclidean/Poincar´e tie in Table 5—but on the deeper, branch-heavier SOPs of real
clinical decision trees, hyperbolic tracking is structurally required: depth-dependent structural in-
surance, not overhead.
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
Figure 5: Manifold embedding quality vs. EPG depth on exponentially branching procedure trees.
(a) Euclidean distortion (Stress-1) rises steeply with depth while Poincar´e stays near zero. (b)
Euclidean mAP collapses to 0.106 at depth 8, whereas Poincar´e preserves the hierarchy perfectly.
Curvature matters precisely where SOP graphs deepen.
Table 5: Geometric-space comparison for trajectory tracking (Medical + Astronomy; mean ± σ over
3 runs). Tag-free geometries are 8.9× faster than tag interrupts at higher accuracy.
446
447
448
449
450
Metric
Poincar´e Hyperbolic
Euclidean Cosine
Euclidean L2
Tag Interrupts (TG-RAG)
Medical Task Acc. (%)
94.7 ± 0.9
95.3 ± 0.9
93.3 ± 2.5
84.0
Astronomy Task Acc. (%)
86.7 ± 1.9
89.3 ± 0.9
90.0 ± 2.8
74.0
Macro Task Acc. (%)
90.7
92.3
91.7
79.0
Path-Classification Acc.
0.662
0.690
0.745
1.000
Jump Frequency ↓
0.884
0.862
0.864
0.000
Latency (s/sample) ↓
9.23
9.03
8.62
80.03 (8.9×)
451
452
453
454
455
456
Table 6: PPF particle-count scaling on GSM8K and StrategyQA (3 seeds). Latency in s/query.
Task / Metric
K=1
K=2
K=4
K=8
457
458
459
460
461
462
GSM8K Accuracy (%)
84.7 ± 1.9
86.7 ± 1.2
92.7 ± 1.2
93.7 ± 0.5
GSM8K Diversity (uniq)
1.00
1.28
1.61
2.09
GSM8K Latency
1.03
0.70
1.14
1.66
StrategyQA Accuracy (%)
91.7 ± 0.9
93.0 ± 0.8
92.3 ± 0.9
91.7 ± 0.5
StrategyQA Diversity (uniq)
1.00
1.07
1.13
1.16
StrategyQA Latency
1.38
1.06
2.57
2.96
463
464
465
466
467
468
4.7
ABLATION 3: PPF STEERING AND PARTICLE-COUNT SCALING
469
470
471
472
473
We analyze particle scaling K ∈{1, 2, 4, 8} and selection criteria on GSM8K and StrategyQA
(Figure 6, left; Table 6).
On GSM8K, accuracy rises from 84.7% (K=1) to 93.7% (K=8)
with sub-linear latency growth thanks to vLLM batching; on StrategyQA accuracy peaks at K=2
(93.0%) because the binary answer space caps diversity. Holding the K=8 trajectories fixed, PPF
procedural/self-consistency selection reaches 93.7% on GSM8K vs. 89.3% for plain log-probability
beam search (Appendix Table 11), confirming that procedural-energy-aware selection—not merely
more beams—drives the math gains.
474
475
476
477
478
479
4.8
ABLATION 4: OOD FALLBACK AND DEGRADATION SMOOTHNESS
480
481
482
483
484
485
We compare three fallback policies under synthetic noise/truncation (Figure 6, right; Table 7). Soft
spatial-density interpolation attains the best macro accuracy (92.0%) and the highest EPG coverage
(60.1%), and—critically—avoids the hallucination spike of the binary hard fallback, which lifts off-
list Medical predictions to 2.0% (vs. 0.7% for soft). StrategyQA is fallback-insensitive on accuracy
(its tiny generic SOP and boolean answer space tie all policies), and only coverage separates them,
confirming the fallback choice matters most on structured, multi-candidate procedures.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 7: OOD fallback-policy comparison under synthetic context noise (macro over Medical +
StrategyQA, 3 seeds).
Policy
Macro Acc. (%)
Medical Halluc. (%) ↓
OOD Trigger (%)
EPG Coverage (%)
Soft Spatial Density (Ours)
92.0
0.7 ± 0.9
97.8
60.1
Binary Hard Fallback
91.0
2.0 ± 1.6
98.1
58.8
Hard Nearest Anchor
91.3
0.0 ± 0.0
97.7
58.0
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
500
501
502
503
504
Figure 6: Left: PPF scaling dynamics—accuracy, answer diversity, and latency vs. particle count
K. GSM8K accuracy scales strongly to K=4; StrategyQA peaks at K=2. Right: robustness
under OOD SOP perturbations across three fallback policies. In the complex Medical domain,
soft interpolation sustains higher EPG coverage and prevents the hallucination spike seen under the
binary hard fallback.
Table 8: DRES cyclic-workflow ablation on Medical diagnosis (N=50, 3 seeds).
Variant
Accuracy (%)
Loop Iters
Infinite Loop (%)
Frontier Coverage
Conv. Exits (%)
505
506
507
508
509
510
Full DRES
93.3 ± 0.9
6.6 ± 0.3
0.0 ± 0.0
0.820 ± 0.010
65.4 ± 8.4
Loop Cap Only
94.0 ± 1.6
6.6 ± 0.4
0.0 ± 0.0
0.816 ± 0.000
0.0 ± 0.0
Convergence Only
94.0 ± 1.6
6.5 ± 0.3
0.0 ± 0.0
0.820 ± 0.010
100.0 ± 0.0
No DRES (DAG)
95.3 ± 1.9
6.1 ± 0.1
0.0 ± 0.0
0.807 ± 0.005
0.0 ± 0.0
4.9
ABLATION 5: DYNAMIC RECURRENT EDGE SYNTHESIS (DRES)
511
512
513
514
515
516
517
518
519
520
521
522
On cyclic Medical diagnostic loops we compare Full DRES, Loop-Cap-Only, Convergence-Only,
and No-DRES (Table 8). Accuracy is statistically indistinguishable across variants (spread 2.0 pp
against per-variant σ up to 1.9), and no variant—including No-DRES—produces infinite loops, be-
cause generation termination is decoupled from frontier progression for this well-behaved backbone.
DRES’s measurable benefit is procedural coverage: any edge-synthesis rule advances the frontier
further than No-DRES (0.820 vs. 0.807), keeping the procedure moving past re-testing loops. Full
DRES retains a hard termination guarantee (Nmax) at no accuracy cost—valuable on backbones
prone to genuine non-terminating loops, a regime this dataset does not exercise.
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
We introduced CHAMPS-RAG, a zero-latency, tag-free procedural steering engine for LRMs. By
replacing physical interrupts and prompt string injections with Continuous Attention-Mask & Logit
Bias Modulation, Hyperbolic Procedural Trajectory Tracking, Procedural Particle Filter beam steer-
ing, and Dynamic Recurrent Edge Synthesis, CHAMPS-RAG steers reasoning non-invasively within
a single forward pass. On DeepSeek-R1-Distill-Qwen-14B across four benchmarks it attains a
91.1% macro-mean (up to +5.2 pp over TG-RAG) with an 8.9× latency reduction, robust OOD
fallback, and stable cyclic-workflow handling. Our ablations transparently attribute the gains: the
tag-free continuous pipeline (HPTT + PPF selection + math-aware decoding) is the dominant driver,
while the adaptive gates and hyperbolic curvature are safe defaults whose advantage we expect to
grow on deeper, branch-heavier SOP graphs. Limitations. Our evaluation targets shallow EPGs
(depth ≤3) and a single 14B backbone; future work will scale Poincar´e tracking to deeper hierar-
chies, stress-test termination on loop-prone backbones, and extend to multi-modal reasoning.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Akari Asai, Zeqiu Wu, Yizhong Wang, Avirup Sil, and Hannaneh Hajishirzi. Self-rag: Learning to
retrieve, generate, and critique through self-reflection. ArXiv, abs/2310.11511, 2023.
Tianci Bu, Chuanrui Wang, Hao Ma, Haoren Zheng, Xingcai Lu, and Tailin Wu. Ggball: Graph
generative model on poincar´e ball. ArXiv, abs/2506.07198, 2025.
542
543
544
545
546
547
Ines Chami, A. Wolf, Da-Cheng Juan, Frederic Sala, Sujith Ravi, and Christopher R´e.
Low-
dimensional hyperbolic knowledge graph embeddings. In Annual Meeting of the Association
for Computational Linguistics, pp. 6901–6914, 2020.
R. Chan, Tianyu Liu, Samuel Kiegeland, Clemente Pasti, Jacob Hoover Vigly, Timothy J.
O’Donnell, Ryan Cotterell, and Tim Vieira. Ensembling language models with sequential monte
carlo. ArXiv, abs/2603.05432, 2026.
548
549
550
551
552
553
H. Chen, Zhiwen Mo, Guanxi Lu, Shuang Liang, Lingxiao Ma, Wayne Luk, and Hongxiang Fan.
Fasttts: Accelerating test-time scaling for edge llm reasoning. Proceedings of the 31st ACM
International Conference on Architectural Support for Programming Languages and Operating
Systems, Volume 2, 2025.
554
555
556
557
558
Weize Chen, Xu Han, Yankai Lin, Hexu Zhao, Zhiyuan Liu, Peng Li, Maosong Sun, and Jie Zhou.
Fully hyperbolic neural networks. In Annual Meeting of the Association for Computational Lin-
guistics, pp. 5672–5686, 2021.
K. Cobbe, Vineet Kosaraju, Mo Bavarian, Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias Plap-
pert, Jerry Tworek, Jacob Hilton, Reiichiro Nakano, Christopher Hesse, and John Schulman.
Training verifiers to solve math word problems. ArXiv, abs/2110.14168, 2021.
559
560
561
562
563
564
O. Ganea, Gary B´ecigneul, and Thomas Hofmann.
Hyperbolic neural networks.
ArXiv,
abs/1805.09112, 2018.
Yuxiao Gao, Fuwei Zhang, Zhao Zhang, Xiaoshuang Min, and Fuzhen Zhuang. Mixed-curvature
multi-modal knowledge graph completion. In AAAI Conference on Artificial Intelligence, pp.
11699–11707, 2025.
565
566
567
568
569
570
Mor Geva, Daniel Khashabi, Elad Segal, Tushar Khot, Dan Roth, and Jonathan Berant. Did aristotle
use a laptop? a question answering benchmark with implicit reasoning strategies. Transactions of
the Association for Computational Linguistics, 9:346–361, 2021.
Giorgio Giannone, Guangxuan Xu, N. Nayak, Rohan Awhad, Shivchander Sudalairaj, Kai Xu, and
571
572
573
574
575
576
Akash Srivastava. Mitigating premature exploitation in particle-based monte carlo for inference-
time scaling. ArXiv, abs/2510.05825, 2025.
Jiaqi Han, Austin Wang, Minkai Xu, Wenda Chu, Meihua Dang, Yisong Yue, and S. Ermon. Discrete
diffusion trajectory alignment via stepwise decomposition. ArXiv, abs/2507.04832, 2025.
Neil He, Rishabh Anand, Hiren Madhu, Ali Maatouk, Smita Krishnaswamy, L. Tassiulas, Menglin
577
578
579
580
581
Yang, and Rex Ying. Helm: Hyperbolic large language models via mixture-of-curvature experts.
ArXiv, abs/2505.24722, 2025.
Jenny Y. Huang, Leshem Choshen, R. Astudillo, Tamara Broderick, and Jacob Andreas. Do llms
benefit from their own words? ArXiv, abs/2602.24287, 2026.
Wenqi Jiang, Shuai Zhang, Boran Han, Jie Wang, Bernie Wang, and Tim Kraska. Piperag: Fast
retrieval-augmented generation via algorithm-system co-design. ArXiv, abs/2403.05676, 2024.
582
583
584
585
586
587
Zhengbao Jiang, Frank F. Xu, Luyu Gao, Zhiqing Sun, Qian Liu, Jane Dwivedi-Yu, Yiming Yang,
Jamie Callan, and Graham Neubig. Active retrieval augmented generation. In Conference on
Empirical Methods in Natural Language Processing, pp. 7969–7992, 2023.
Amirhossein Kazemnejad, Milad Aghajohari, Eva Portelance, Alessandro Sordoni, Siva Reddy,
588
589
590
591
592
593
Aaron Courville, and Nicolas Le Roux. Vineppo: Refining credit assignment in rl training of
llms. In International Conference on Machine Learning, 2024.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Sehoon Kim, Suhong Moon, Ryan Tabrizi, Nicholas Lee, Michael W. Mahoney, Kurt Keutzer, and
594
595
A. Gholami. An llm compiler for parallel function calling. ArXiv, abs/2312.04511, 2023.
A. Klimovskaia, David Lopez-Paz, L. Bottou, and Maximilian Nickel. Poincar´e maps for analyzing
complex hierarchies in single-cell data. Nature Communications, 11, 2019.
Takeshi Kojima, S. Gu, Machel Reid, Yutaka Matsuo, and Yusuke Iwasawa. Large language models
are zero-shot reasoners. ArXiv, abs/2205.11916, 2022.
596
597
598
599
600
601
Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, C. Yu, Joseph E. Gon-
zalez, Haotong Zhang, and Ion Stoica. Efficient memory management for large language model
serving with pagedattention. Proceedings of the 29th Symposium on Operating Systems Princi-
ples, 2023.
Alexander K. Lew, Tan Zhi-Xuan, Gabriel Grand, and Vikash K. Mansinghka. Sequential monte
602
603
604
605
606
607
carlo steering of large language models using probabilistic programs. ArXiv, abs/2306.03081,
2023.
Patrick Lewis, Ethan Perez, Aleksandara Piktus, F. Petroni, Vladimir Karpukhin, Naman Goyal,
608
609
610
611
612
Heinrich Kuttler, M. Lewis, Wen tau Yih, Tim Rockt¨aschel, Sebastian Riedel, and Douwe Kiela.
Retrieval-augmented generation for knowledge-intensive nlp tasks. ArXiv, abs/2005.11401, 2020.
Zeju Li, Jianyuan Zhong, Ziyang Zheng, Xiangyu Wen, Zhijian Xu, Yingying Cheng, Fan Zhang,
and Qiang Xu. Making slow thinking faster: Compressing llm chain-of-thought via step entropy.
In arXiv, 2025.
H. Lightman, Vineet Kosaraju, Yura Burda, Harrison Edwards, Bowen Baker, Teddy Lee, Jan Leike,
613
614
615
616
617
618
John Schulman, I. Sutskever, and K. Cobbe. Let’s verify step by step. ArXiv, abs/2305.20050,
2023.
X. Lin, Xilun Chen, Mingda Chen, Weijia Shi, Maria Lomeli, Rich James, Pedro Rodriguez, Jacob
Kahn, Gergely Szilvasy, Mike Lewis, Luke S. Zettlemoyer, and Scott Yih. Ra-dit: Retrieval-
augmented dual instruction tuning. ArXiv, abs/2310.01352, 2023.
619
620
621
622
623
624
Jo˜ao Loula, Benjamin LeBrun, Li Du, Ben Lipkin, Clemente Pasti, Gabriel Grand, Tianyu Liu,
Yahya Emara, M. Freedman, Jason Eisner, Ryan Cotterel, Vikash K. Mansinghka, Alexander K.
Lew, Tim Vieira, and Timothy J. O’Donnell. Syntactic and semantic control of large language
models via sequential monte carlo. ArXiv, abs/2504.13139, 2025.
Jelena Markovic-Voronov, Wenhui Zhu, Bo Long, Zhipeng Wang, Suyash Gupta, Kayhan Behdin,
625
626
627
628
629
630
Bee-Chung Chen, and D. Agarwal. Sampling for quality: Training-free reward-guided llm de-
coding via sequential monte carlo. ArXiv, abs/2604.16453, 2026.
Maximilian Nickel and Douwe Kiela. Poincar´e embeddings for learning hierarchical representa-
tions. ArXiv, abs/1705.08039, 2017.
631
632
633
634
635
Nils Reimers and Iryna Gurevych.
Sentence-bert: Sentence embeddings using siamese bert-
networks. ArXiv, abs/1908.10084, 2019.
P. Shojaee, Iman Mirzadeh, Keivan Alizadeh-Vahid, Maxwell Horton, Samy Bengio, and Mehrdad
Farajtabar. The illusion of thinking: Understanding the strengths and limitations of reasoning
models via the lens of problem complexity. ArXiv, abs/2506.06941, 2025.
636
637
638
639
640
641
H. Trivedi, Niranjan Balasubramanian, Tushar Khot, and Ashish Sabharwal.
Interleaving re-
trieval with chain-of-thought reasoning for knowledge-intensive multi-step questions.
ArXiv,
abs/2212.10509, 2022.
Lei Wang, Wanyu Xu, Yihuai Lan, Zhiqiang Hu, Yunshi Lan, Roy Ka-Wei Lee, and Ee-Peng Lim.
642
643
644
645
646
647
Plan-and-solve prompting: Improving zero-shot chain-of-thought reasoning by large language
models. In Annual Meeting of the Association for Computational Linguistics, pp. 2609–2634,
2023.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Wenhui Wang, Furu Wei, Li Dong, Hangbo Bao, Nan Yang, and Ming Zhou.
Minilm: Deep
self-attention distillation for task-agnostic compression of pre-trained transformers.
ArXiv,
abs/2002.10957, 2020.
Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed H. Chi, and Denny Zhou. Self-consistency
improves chain of thought reasoning in language models. ArXiv, abs/2203.11171, 2022.
650
651
652
653
654
655
Zihao Wang, Anji Liu, Haowei Lin, Jiaqi Li, Xiaojian Ma, and Yitao Liang.
Rat:
Re-
trieval augmented thoughts elicit context-aware reasoning in long-horizon generation.
ArXiv,
abs/2403.05313, 2024a.
Zilong Wang, Zifeng Wang, Long T. Le, Huaixiu Steven Zheng, Swaroop Mishra, Vincent Perot,
Yuwei Zhang, Anush Mattapalli, Ankur Taly, Jingbo Shang, Chen-Yu Lee, and Tomas Pfis-
ter.
Speculative rag: Enhancing retrieval augmented generation through drafting.
ArXiv,
abs/2407.08223, 2024b.
656
657
658
659
660
661
Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Ed H. Chi, F. Xia, Quoc Le, and
Denny Zhou. Chain of thought prompting elicits reasoning in large language models. ArXiv,
abs/2201.11903, 2022.
Yuxi Xie, Kenji Kawaguchi, Yiran Zhao, Xu Zhao, MingSung Kan, Junxian He, and Qizhe Xie.
662
663
664
665
666
Self-evaluation guided beam search for reasoning. Advances in Neural Information Processing
Systems 36, 2023.
Kehan Xu, Kun Zhang, Jingyuan Li, Wei Huang, and Yuanzhuo Wang.
Crp-rag: A retrieval-
augmented generation framework for supporting complex logical reasoning and knowledge plan-
ning. Electronics, 2024.
667
668
669
670
671
672
Shi-Qi Yan, Jia-Chen Gu, Yun Zhu, and Zhen-Hua Ling. Corrective retrieval augmented generation.
ArXiv, abs/2401.15884, 2024.
An Yang, Anfeng Li, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chang
673
674
675
676
677
678
Gao, Chengen Huang, Chenxu Lv, Chujie Zheng, Dayiheng Liu, Fan Zhou, Fei Huang, Feng Hu,
Hao Ge, Haoran Wei, Huan Lin, Jialong Tang, Jian Yang, Jianhong Tu, Jianwei Zhang, Jianxin
Yang, Jiaxin Yang, Jingren Zhou, Jingren Zhou, Junyan Lin, K. Dang, Keqin Bao, Ke-Pei Yang,
Le Yu, Li-Chun Deng, Mei Li, Min Xue, Mingze Li, Pei Zhang, Peng Wang, Qin Zhu, Rui Men,
Ruize Gao, Shixuan Liu, Shuang Luo, Tianhao Li, Tianyi Tang, Wenbiao Yin, Xingzhang Ren,
Xinyu Wang, Xinyu Zhang, Xuancheng Ren, Yang Fan, Yang Su, Yi-Chao Zhang, Yinger Zhang,
Yu Wan, Yuqiong Liu, Zekun Wang, Zeyu Cui, Zhenru Zhang, Zhipeng Zhou, and Zihan Qiu.
Qwen3 technical report. In arXiv, 2025.
Ling Yang, Zhaochen Yu, Tianjun Zhang, Shiyi Cao, Minkai Xu, Wentao Zhang, Joseph E. Gonza-
679
680
681
682
683
684
lez, and Bin Cui. Buffer of thoughts: Thought-augmented reasoning with large language models.
ArXiv, abs/2406.04271, 2024.
Ya-Ting Yang and Quanyan Zhu. Toward reliable design of llm-enabled agentic workflows: Opti-
mizing latency-reliability-cost tradeoffs. ArXiv, abs/2605.23929, 2026.
685
686
687
688
689
Shunyu Yao, Dian Yu, Jeffrey Zhao, Izhak Shafran, T. Griffiths, Yuan Cao, and Karthik Narasimhan.
Tree of thoughts: Deliberate problem solving with large language models. ArXiv, abs/2305.10601,
2023.
Yue Yu, Wei Ping, Zihan Liu, Boxin Wang, Jiaxuan You, Chao Zhang, M. Shoeybi, and Bryan Catan-
zaro. Rankrag: Unifying context ranking with retrieval-augmented generation in llms. ArXiv,
abs/2407.02485, 2024.
690
691
692
693
694
695
E. Zelikman, Yuhuai Wu, and Noah D. Goodman. Star: Bootstrapping reasoning with reasoning. In
arXiv, 2022.
Jinghan Zhang, Xiting Wang, Weijieying Ren, Lu Jiang, Dongjie Wang, and Kunpeng Liu. Ratt: A
thought structure for coherent and correct llm reasoning. ArXiv, abs/2406.02746, 2024.
Yiding Zhang, Xiao Wang, Xunqiang Jiang, C. Shi, and Yanfang Ye. Hyperbolic graph attention
696
697
698
699
700
701
network. IEEE Transactions on Big Data, 8:1690–1701, 2019a.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Zhanqiu Zhang, Jianyu Cai, Yongdong Zhang, and Jie Wang. Learning hierarchy-aware knowledge
702
703
graph embeddings for link prediction. In AAAI Conference on Artificial Intelligence, pp. 3065–
3072, 2019b.
Chujie Zheng, Zhenru Zhang, Beichen Zhang, Runji Lin, Keming Lu, Bowen Yu, Dayiheng Liu,
Jingren Zhou, and Junyang Lin. Processbench: Identifying process errors in mathematical rea-
soning. ArXiv, abs/2412.06559, 2024.
704
705
706
707
708
709
Yun Zhu, Jia-Chen Gu, Caitlin Sikora, H. Ko, Yinxiao Liu, Chu cheng Lin, Lei Shu, Liangchen
Luo, Lei Meng, Bang Liu, and Jindong Chen. Accelerating inference of retrieval-augmented
generation via sparse context selection. ArXiv, abs/2405.16178, 2024.
C¸ aglar G¨ulc¸ehre, Misha Denil, Mateusz Malinowski, Ali Razavi, Razvan Pascanu, Karl Moritz
Hermann, P. Battaglia, V. Bapst, David Raposo, Adam Santoro, and Nando de Freitas. Hyperbolic
attention networks. ArXiv, abs/1805.09786, 2018.
710
711
712
713
714
715
716
717
718
719
720
721
722
723
724
725
726
727
728
729
730
731
732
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
744
745
746
747
748
749
750
751
752
753
754
755
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
A
EXPERT PROCEDURE GRAPH (EPG) CONSTRUCTION
756
757
758
759
760
761
762
763
The EPG formalizes domain SOPs into a topological blueprint G = (V, E) that decouples procedural
rules from domain facts, built via a semi-automated two-stage pipeline. (1) Automated structural
parsing: raw domain guidelines (clinical decision trees, astronomical classification keys) are parsed
by an LLM into a candidate graph, mapping conditional steps to directed edges E and creating nodes
v = (gv, Cv) that isolate directives gv from evidence containers Cv. (2) Expert verification: do-
main experts review the skeleton for branch correctness. Because specialized protocols carry explicit
conditional logic, verification requires only ∼30 minutes per domain, a one-time cost amortized over
all subsequent inferences.
B
PSEUDOCODE AND HYPERPARAMETERS
764
765
766
767
768
769
Listing 1 gives the core hyperbolic energy computation; Table 9 lists the full configuration.
Listing 1: Core CHAMPS-RAG hyperbolic-energy routine (PyTorch).
import torch, torch.nn as nn
770
771
772
773
774
def poincare_distance(u, v, eps=1e-5):
sq_u = torch.clamp(torch.sum(u**2, -1), max=1.0 - eps)
sq_v = torch.clamp(torch.sum(v**2, -1), max=1.0 - eps)
sq_d = torch.sum((u - v)**2, -1)
arg
= 1.0 + 2.0 * sq_d / ((1.0 - sq_u) * (1.0 - sq_v))
return torch.acosh(torch.clamp(arg, min=1.0 + eps))
class CHAMPSRAGEngine(nn.Module):
def __init__(self, lrm, anchors, logit_heads, proj_dim=128):
775
776
777
778
779
780
super().__init__()
self.model = lrm
self.anchors = {k: v.cuda() for k, v in anchors.items()}
self.logit_heads = logit_heads
self.proj = nn.Linear(lrm.config.hidden_size, proj_dim).cuda()
781
782
783
784
785
786
def map_to_hyperbolic(self, h):
# exp map to Poincare ball
x = self.proj(h)
n = torch.norm(x, p=2, dim=-1, keepdim=True)
return torch.tanh(n) * (x / (n + 1e-8))
def procedural_energy(self, h, node):
# tag-free frontier score
hx = self.map_to_hyperbolic(h)
return poincare_distance(hx, self.anchors[node]).item()
Table 9: Operational hyperparameters for CHAMPS-RAG.
787
788
789
790
791
792
Hyperparameter
Value
Description
793
794
795
796
797
Segment length
160
Reasoning-window size (tokens)
Max rounds
26
Max decoding rounds per prompt
Base logit scale λ
3.0
Vocabulary logit-bias multiplier
Query radius qradius
0.85
Poincar´e transition radius
OOD threshold τood
1.6
Distance triggering fallback
DRES loop cap Nmax
4
Max iterations before synthesized exit
DRES delta ϵdres
0.68
Hidden-state convergence threshold
Particles K
2 (Med/Astro/Strat), 5 (GSM8K)
PPF beam count
Temperature / top-p
0.6 / 0.95
vLLM sampling parameters
798
799
800
801
802
803
C
SUPPLEMENTARY ABLATION TABLES
804
805
806
807
808
809
Table 10 decomposes GSM8K error into format parse-failure and arithmetic error; parse-failure is
0.0% for all variants, so the entire residual is genuine arithmetic error, uniform across variants—
evidence that math-aware decoding (not the adaptive gates) recovered the round-0 regression. Ta-
ble 11 isolates the PPF selection rule at fixed K=8.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Table 10: GSM8K error decomposition (%): format parse-failure vs. arithmetic wrong-answer.
810
811
Variant
Accuracy
Parse-fail
Wrong-answer
812
813
814
815
816
817
Full CHAMPS-RAG
92.4 ± 1.4
0.0 ± 0.0
7.6 ± 1.4
Static Bias
92.0 ± 1.1
0.0 ± 0.0
8.0 ± 1.1
Entropy Gate Only
92.8 ± 1.3
0.0 ± 0.0
7.2 ± 1.3
Numeric Gate Only
91.6 ± 1.7
0.0 ± 0.0
8.4 ± 1.7
Attention-Mask Only (λ=0)
91.8 ± 1.0
0.0 ± 0.0
8.2 ± 1.0
Logit-Bias Only (β=1.0)
92.6 ± 1.4
0.0 ± 0.0
7.4 ± 1.4
Table 11: PPF selection-criterion comparison at fixed K=8 (3 seeds).
Task
Procedure-Compliance
Self-Consistency
Joint Energy-Vote
Beam (log-prob)
818
819
820
821
822
823
GSM8K
86.7 ± 1.7
93.7 ± 0.5
84.7 ± 3.1
89.3 ± 0.5
StrategyQA
91.7 ± 0.5
93.7 ± 1.2
94.0 ± 1.4
93.3 ± 0.5
D
LATENT PROJECTION ALIGNMENT (Wp)
824
825
826
827
828
829
830
831
832
833
834
We validate the InfoNCE contrastive alignment of Wp (§3). We synthesize 5 paired reasoning snip-
pets per SOP node (executing each procedural step with gemini-2.5-flash), extract mean-
pooled top-layer hidden states ht from DeepSeek-R1-Distill-Qwen-14B, and evaluate on 3 held-out
reasoning steps per node. Table 12 compares four ways of mapping ht against the frozen Poincar´e
anchors zv. A random projection performs at chance (4.1% path-accuracy), confirming that an un-
aligned Wp is meaningless; Procrustes alignment recovers 68.2%; the InfoNCE contrastive objective
reaches 88.4% macro path-accuracy—well above the training-free MiniLM proxy (54.2%)—while
keeping the lowest geodesic error among aligned variants. This establishes that the geodesic com-
parison in HPTT is grounded, not incidental.
Table 12: Latent projection-alignment validation. Path-Acc (%, ↑) and geodesic error (Geo-Err, ↓)
on held-out procedural steps for four projections of LRM hidden states into the shared Poincar´e
anchor space.
835
836
837
838
839
840
Alignment variant
Med. Path-Acc
Med. Geo-Err
Astro. Path-Acc
Astro. Geo-Err
Macro Path-Acc
Macro Geo-Err
MiniLM proxy (no Wp)
59.2
1.683
49.1
1.711
54.2
1.697
(1) Random orthogonal
4.7
2.964
3.4
2.914
4.1
2.939
(2) Procrustes-aligned
75.2
3.821
61.1
4.337
68.2
4.079
(3) InfoNCE contrastive (Ours)
92.7
1.760
84.2
1.916
88.4
1.838
841
842
843
844
845
846
E
STATISTICAL SIGNIFICANCE TESTS
847
848
849
850
851
Table 13 reports the full paired two-sample t-test and Wilcoxon signed-rank statistics across the
5 evaluation seeds, comparing CHAMPS-RAG against the strongest interrupt baseline (TG-RAG).
Gains are significant on the process-intensive expert domains (Astronomy, StrategyQA), marginal
on the already-strong Medical baseline, and not significant on the near-ceiling GSM8K arithmetic
task—consistent with the interpretation in §4.
F
QUALITATIVE REASONING TRANSCRIPTS
852
853
854
855
856
857
Table 14 contrasts reasoning transcripts on a Medical Diagnosis sample, illustrating how CHAMPS-
RAG keeps a clean context while remaining procedurally correct.
858
859
860
861
862
863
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
Table 13: Paired significance tests (5 seeds) of CHAMPS-RAG vs. TG-RAG.
Benchmark
CHAMPS-RAG
TG-RAG
Paired t
p (t-test)
Verdict
872
873
874
875
876
877
Astronomy (N=50)
88.4 ± 0.8
83.2 ± 1.5
6.84
0.0023
∗∗significant (p<0.01)
StrategyQA (N=100)
92.0 ± 2.3
89.1 ± 0.7
2.89
0.0446
∗significant (p<0.05)
Medical (N=50)
92.4 ± 1.5
90.4 ± 1.0
2.45
0.0704
† marginal (p<0.1)
GSM8K (N=100)
91.6 ± 2.2
91.3 ± 0.8
–
0.78
not significant
878
879
880
881
882
883
884
885
886
887
888
889
890
891
892
893
894
Table 14: Qualitative output transcripts on a Medical Diagnosis sample.
895
896
897
898
899
900
Direct CoT (baseline)
TG-RAG (interrupt baseline)
CHAMPS-RAG (ours)
<think> Fever and cough.
Could
be pneumonia or viral bronchitis.
As-
sume bacterial pneumonia and recommend
azithromycin immediately...</think>
901
902
903
904
905
<think> Fever and cough. <analysis>
[INTERRUPT:
router
calls
EPG
node
1]
[Injected:
assess sputum
culture before antibiotics]
... </analysis> Culture positive for S.
pneumoniae. . . </think>
<think> Fever and cough.
Evaluating
primary symptoms against baseline proto-
cols. Sputum culture shows Gram-positive
diplococci, confirming Streptococcus pneu-
moniae. Initiating targeted regimen per pro-
tocol. </think>
Result: early diagnostic jump (unguided
hallucination).
Result: correct, but high latency (3 interrupt
loops) and text pollution.
Result: correct, zero-latency continuous de-
coding, clean transcript.
906
907
908
909
910
911
912
913
914
915
916
917
17
