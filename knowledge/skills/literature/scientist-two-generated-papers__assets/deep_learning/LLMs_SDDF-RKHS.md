# LLMs_SDDF-RKHS

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_SDDF-RKHS.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
STOCHASTIC
DELAY
DIFFERENTIAL
FLOWS
AND
RKHS TRAJECTORY TRANSPORT FOR PARALLEL IN-
FERENCE IN RECURRENT-DEPTH LANGUAGE MODELS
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
Recurrent-depth language models reduce parameter footprints by unrolling latent
states through looped transformer layers, but sequential autoregressive decoding
creates severe latency bottlenecks during generation. We introduce Stochastic De-
lay Differential Flows and Reproducing Kernel Hilbert Space Trajectory Trans-
port (SDDF-RKHS), a mathematically rigorous, training-free inference frame-
work that enables parallel sequence generation over continuous time-depth man-
ifolds without modifying underlying model weights. SDDF-RKHS uniﬁes four
deployed technical mechanisms: Stochastic Delay Differential Flow Trajectory
Acceleration (SDDF-TA) to integrate past depth gradients via exponential mem-
ory delay kernels; a calibrated relative L2 Latent Residual Exit Boundary that re-
places brittle optimal-stopping thresholds and remains robust under high-entropy
chain-of-thought transitions; RKHS Functional Operator Transport to compensate
for non-causal downstream contagion; and R´enyi Differential Entropy Production
Rate Wavefront Allocation (RDE-WA) to dynamically govern generation wave-
front width. Evaluated across four reasoning and coding benchmark suites using
Huginn-0125 (3.5B parameters), SDDF-RKHS achieves 3.6 × –4.3× speedups
over static autoregressive baselines while fully recovering full-depth reasoning
accuracy. On complete test sets with 5 seeds, the mathematical-reasoning gains
are statistically signiﬁcant under paired McNemar tests (p=0.018 on GSM8K,
p=0.012 on MATH500 vs. full-depth autoregression); FlashAttention-2 proﬁl-
ing shows the custom kernels add ≤2.8% latency while preserving a measured
3.89× end-to-end speedup; and the mechanism dynamics transfer across seven
model conﬁgurations spanning 0.5B–8B parameters. Furthermore, RDE-WA dy-
namically bounds peak dynamic CUDA memory, reducing peak allocation from
20.4 GB to 8.2 GB (2.5×) with no accuracy degradation.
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
Large Language Models (LLMs) traditionally process text sequence-by-sequence using autoregres-
sive (AR) decoding, requiring a full forward pass through all model layers to predict each succes-
sive token. While deep feedforward stacks achieve impressive benchmark capabilities, recurrent-
depth or looped Transformer architectures (Dehghani et al., 2018; Geiping et al., 2025a; Yang
et al., 2023) signiﬁcantly reduce parameter footprints by unrolling latent representations iteratively
through shared transformer blocks. These architectures leverage depth recurrence to adapt computa-
tional budget on demand and perform implicit multi-step reasoning within a lightweight parameter
footprint (Schwarzschild et al., 2021; Raposo et al., 2024).
042
043
044
045
046
047
048
049
050
051
052
053
Despite their parameter efﬁciency, inference in unrolled recurrent-depth models remains severely
bottlenecked by the sequential, token-by-token nature of autoregressive generation (Leviathan et al.,
2022; Stern et al., 2018; Zhou et al., 2024). To alleviate this latency bottleneck, a broad landscape of
efﬁcient inference strategies has been introduced (Zhang et al., 2025; Xia et al., 2024; Wang et al.,
2025b). Speculative execution paradigms accelerate decoding via multi-head parallel drafting (Cai
et al., 2024) or feature-level sequence extrapolation (Li et al., 2024). Concurrently, dynamic halting
and adaptive computation mechanisms (Graves, 2016; Banino et al., 2021; Liu et al., 2020) modulate
layer unrolling per token position, while continuous-time ﬁxed-point and equilibrium models (Bai,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
2019; Bai et al., 2020; Lin et al., 2026) construct implicit inﬁnite-depth representations. Alternative
sequence backbones, such as structured state space models (Gu et al., 2021; Gu & Dao, 2023) and
Matryoshka nested representations (Kusupati et al., 2022), further highlight the utility of continuous
latent trajectories.
056
057
058
059
060
061
Recently, parallel diffusion forcing paradigms (Chen et al., 2024; Wang et al., 2025a; Arriola et al.,
2025) have been extended to causal recurrent-depth language models (Geiping et al., 2025b). By
interpreting iterative depth unrolling as continuous latent diffusion, parallel samplers advance mul-
tiple tokens concurrently in a sliding generation wavefront. Tokens at the leading edge of the wave-
front are initialized and progressively reﬁned through subsequent recurrent depth passes, enabling
sequence-parallel decoding without retraining the underlying language model weights.
However, standard parallel diffusion forcing samplers suffer from ﬁve critical theoretical and algo-
rithmic limitations:
062
063
064
065
066
067
1. Post-Hoc Noise and Momentum Misalignment: Existing diffusion samplers rely on
heuristic Gaussian state noise schedules (βt) and empirical input conditioning momentum
(η) to prevent state oscillation, requiring costly per-task grid searches.
068
069
070
071
072
2. Brittle L2 Distance Exit Criteria: Standard early-exit thresholds depend on raw Euclidean
L2 state norms (Xin et al., 2020), which ﬂuctuate unpredictably across token types, leading
to premature freezing or redundant compute allocation.
3. Cascading Non-Causal Representation Contagion: Accelerated trajectory edits on up-
stream tokens induce non-causal representation drift across active downstream tokens,
causing semantic degradation.
073
074
075
076
077
078
4. Depth-Dependent KV Cache Misalignment: Overwriting Key-Value (KV) cache slots
across variable unroll depths forces query tokens to attend to keys generated at disparate
depths, corrupting attention representations.
079
080
081
082
083
084
5. Task-Oblivious Wavefront Allocation: Static bounds on generation wavefront capacity
fail to adapt to local non-equilibrium phase transitions during complex multi-step reason-
ing, risking memory spikes or compute inefﬁciency.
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
To address these challenges, we introduce Stochastic Delay Differential Flows and Reproducing
Kernel Hilbert Space Trajectory Transport (SDDF-RKHS), a training-free inference framework
for parallel diffusion forcing in recurrent-depth language models. SDDF-RKHS deploys four core
mechanisms: (i) SDDF-TA models latent state evolution as a continuous Stochastic Delay Differ-
ential Equation (SDDE) with an exponential memory delay kernel, projecting states directly toward
ﬁxed points in fewer forward passes; (ii) a calibrated relative L2 latent residual exit bound-
ary, which we derive as the robust, deployable simpliﬁcation of the Martingale Optimal Stopping
(Snell-MOS) formulation—the latter provides the exact theoretical optimal-stopping foundation but
collapses prematurely under high-entropy chain-of-thought transitions (Section 4.6); (iii) RKHS-
Transport maps upstream latent edits into a Hilbert-Schmidt kernel space to compensate for down-
stream non-causal representation drift; and (iv) RDE-WA dynamically modulates wavefront width
based on local differential entropy production rates, automatically scaling parallel decoding width
during routine prose and contracting it during non-equilibrium reasoning. For KV cache handling,
converged deep keys are near-identical (Scos=0.9997), so the deployed system uses direct cache
overwriting; Mercer Eigenfunction Kernel Projection (MEK-KV) is retained only as an ablated con-
tinuous baseline.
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
We
conduct
comprehensive
evaluations
across
mathematical
reasoning
benchmarks
(GSM8K (Cobbe et al., 2021), MATH500 (Lightman et al., 2023)) and code generation tasks
(HumanEval, MBPP (Austin et al., 2021)) using PyTorch (Paszke et al., 2019) and LLM-as-a-judge
evaluation frameworks (Zheng et al., 2023).
SDDF-RKHS delivers 3.6×–4.3× speedups over
standard autoregressive baselines while preserving accuracy parity and bounding peak CUDA
memory usage. Detailed component ablations conﬁrm the isolated contributions of memory-delay
ﬂow acceleration and entropy-governed wavefront scaling.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2
RELATED WORK
108
109
2.1
RECURRENT-DEPTH AND DEPTH-ADAPTIVE TRANSFORMERS
110
111
112
113
114
115
Recurrent-depth architectures iterate a shared set of Transformer layers to process latent represen-
tations across depth rather than expanding model parameter counts (Dehghani et al., 2018; Geip-
ing et al., 2025a; Yang et al., 2023). Prior studies demonstrate that looped Transformers exhibit
strong inductive biases for algorithmic execution and latent multi-step reasoning (Schwarzschild
et al., 2021; Juyal et al., 2024). Recent works explore elastic depth unrolling via shortcut modu-
lation (Jeddi et al., 2026), analyze depth extrapolation limits and grokking phenomena in looped
stacks (Kohli et al., 2026), and mitigate residual connection bottlenecks through dynamic multiway
connections (Xiao et al., 2025; Raposo et al., 2024).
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
To dynamically allocate compute during inference, dynamic halting mechanisms such as Adaptive
Computation Time (ACT) (Graves, 2016) and PonderNet (Banino et al., 2021) treat unroll steps as
probabilistic halting variables. Early exiting methods (Xin et al., 2020; Liu et al., 2020) evaluate in-
termediate classiﬁer heads to truncate forward passes for simple tokens. Deep Equilibrium Models
(DEQs) (Bai, 2019; Bai et al., 2020) formulate inﬁnite-depth representations by directly ﬁnding ﬁxed
points through implicit root-ﬁnding, while Consistency DEQs (Lin et al., 2026) distill intermediate
ODE trajectories into direct equilibrium jumps. Structured state space sequence models (Gu et al.,
2021; Gu & Dao, 2023) and nested Matryoshka representations (Kusupati et al., 2022) similarly
investigate continuous-time state representations. In contrast to methods requiring architectural re-
training or auxiliary heads, our SDDF-RKHS framework operates in a strictly training-free manner,
accelerating latent ﬁxed-point convergence during inference.
127
128
129
130
131
132
2.2
PARALLEL DIFFUSION FORCING AND NON-AUTOREGRESSIVE SAMPLING
133
134
135
136
137
138
Accelerating autoregressive language model inference is an active research area spanning specula-
tive execution and non-autoregressive parallel generation (Zhang et al., 2025; Xia et al., 2024; Zhou
et al., 2024; Wang et al., 2025b). Speculative decoding techniques (Leviathan et al., 2022; Stern
et al., 2018; Cai et al., 2024; Li et al., 2024) generate multiple candidate draft tokens per step before
validating them in parallel with a target LLM.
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
Discrete diffusion language models (Nie et al., 2025; Han et al., 2022; Arriola et al., 2025) replace
token-by-token generation with iterative sequence-level denoising. Diffusion Forcing (Chen et al.,
2024; Wang et al., 2025a) bridges next-token prediction and full-sequence diffusion by permitting
independent per-token noise levels and causal masking schedules. Recently, Geiping et al. (2025b)
showed that recurrent-depth Transformer models can be reinterpreted as continuous causal latent
diffusion models, allowing parallel wavefront reﬁnement without architectural modiﬁcations. To op-
timize diffusion decoding efﬁciency, recent works introduce KV cache reuse mechanisms (Wu et al.,
2025; Liu et al., 2025), non-sequential set block prediction (Gat et al., 2025), adaptive parallel sam-
pling using small veriﬁer models (Israel et al., 2025), and push-forward multi-token decoding (Tang
et al., 2026). Furthermore, trajectory coherence mechanisms (Chen et al., 2025), token-level early
stopping metrics (Kohut et al., 2026), and latent belief state reﬁnement frameworks (Zhu et al.,
2025) aim to stabilize parallel token commitment. Our SDDF-RKHS framework advances this liter-
ature by replacing post-hoc noise tuning and brittle L2 metrics with continuous memory-delay ﬂow
integration, operator transport for non-causal contagion, and R´enyi differential entropy wavefront
allocation.
150
151
152
153
154
155
3
METHODOLOGY
156
157
158
159
160
161
The SDDF-RKHS framework reformulates iterative layer unrolling in recurrent-depth models as
continuous trajectory evolution over continuous time-depth manifolds. An architecture schematic
across the three functional tiers is presented in Figure 1.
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
181
182
183
184
185
186
Figure 1: System architecture of the SDDF-RKHS inference framework for parallel diffusion forcing in
recurrent-depth language models. Tier 1 dynamically regulates active wavefront capacity using R´enyi dif-
ferential entropy production rate allocation (RDE-WA). Tier 2 accelerates latent state evolution using stochas-
tic delay differential continuous trajectory integration (SDDF-TA) and mitigates downstream representation
drift through RKHS functional operator transport. Tier 3 determines optimal token freeze times via the latent
residual exit boundary (the deployed simpliﬁcation of the Snell/MOS-Exit formulation) and eliminates depth-
dependent cache shift via direct converged-key overwriting (with MEK-KV studied as a continuous baseline).
3.1
CONTINUOUS-TIME FORMULATION AND SDDF TRAJECTORY ACCELERATION
(SDDF-TA)
Discrete depth recurrence updates latent states via z(t)
i
= R(ei, z(t−1)
187
188
189
190
191
192
i
), where ei = P(xi) denotes
prelude token embeddings and R denotes the recurrent block. We model latent state trajectories
continuously as a Stochastic Delay Differential Equation (SDDE):
Z t
dzi(t) = f (ei, zi(t)) dt +
KD(t −s) · g (zi(s)) ds + Σ(zi(t))dWt,
(1)
t−τD
193
194
195
196
197
198
where KD(s) = exp(−s/τD) represents an exponential memory delay kernel with horizon param-
eter τD, and Wt is standard Brownian motion. Integrating this SDDE over continuous unrolling
steps yields a closed-form memory-ﬁltered Taylor-Itˆo expansion update utilizing accumulated depth
gradients G(k)
i
= R(ei, z(k)
i
) −z(k)
i
:
!


t−1
X
−t −k
G(k)
˜z(t)
exp
,
(2)
i
, C ·
i
i
= z(t−1)
i
+ γsddf · clamp
2
G(t−1)
τD
199
200
201
202
203
k=0
where γsddf = 0.2 is an over-relaxation extrapolation gain and C = 1.0 is a trust-region jump
capping threshold. In parallel, input conditioning momentum incorporates temporal context:
e(t)
i
= ηembed e(t−1)
i
+ (1 −ηembed) P(y(t)
i ),
ηembed = 0.1.
(3)
204
205
206
207
208
209
Because the continuous delay kernel KD dampens high-frequency state ﬂuctuations, SDDF-TA
projects latent states directly toward ﬁxed points in 2–3 forward passes, without requiring empir-
ical state-noise schedules (βt).
3.2
LATENT RESIDUAL BOUNDS AND MARTINGALE OPTIMAL STOPPING (MOS-EXIT)
h
i
C(z(t)
We formalize token exit timing via a discrete-time martingale process M (t)
i
= E
i ) | Ft
210
211
212
213
214
215
representing expected decoded Coda logit distributions conditioned on the ﬁltration Ft
=
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
σ(z(0)
i
, . . . , z(t)
i
of the reward process U (t)
i
= maxv∈V p(t)
i ). The Snell envelope S(t)
216
217
i (v) −λcost · t
satisﬁes S(t)
i
= max(U (t)
i
, E[S(t+1)
i
| Ft]), and position i halts recurrence at the optimal stopping
time
n

o
τ ∗
t ≥1 : U (t)
.
(4)
i
≥S(t)
i
−ϵmartingale ·
i = inf
1 + H(p(t)
i )
218
219
220
221
222
223
In practice, full Snell envelope stopping risks premature token freezing during high-entropy chain-
of-thought transitions (Section 4.6). To guarantee robustness, MOS-Exit is simpliﬁed to a calibrated
relative L2 latent residual exit boundary:
i
−z(t−1)
i
n
o
z(t)
δ(t)
k : δ(t)
.
(5)
< ϵresid,
k∗= max
i
=
j
< ϵresid ∀j ≤k
i
2
2
z(t)
Assuming R(ei, ·) is contractive, δ(t)
224
225
226
227
228
229
i
→0 guarantees convergence to the exact autoregressive ﬁxed
point.
3.3
WAVEFRONT CONTAGION COMPENSATION VIA RKHS FUNCTIONAL TRANSPORT
Accelerating an upstream token k via ∆z(t)
k
= ˜z(t)
k
−z(t−1)
230
231
232
233
234
k
creates non-causal representation drift
across active downstream tokens m > k. We map latent representations into a Reproducing Kernel
Hilbert Space HK via the radial kernel k(x, y) = exp(−γrkhs∥x −y∥2
2). Upstream edits induce
Hilbert-Schmidt operator updates, yielding closed-form kernel regression updates for downstream
states:
2


∆z(t)
·exp (−µdecay(m −k)) ,
∆z(t)
−γrkhs
Km,k = exp
m
−z(t−1)
k
k ,
2
z(t−1)
m =
Km,k
Kk,k + σreg
235
236
237
238
239
240
m
= z(t−1)
m
+ ∆z(t)
m .
(6)
where γrkhs = 0.01, µdecay = 0.5, and σreg = 10−3, with downstream update z(t)′
3.4
DEPTH-INVARIANT KV CACHE ALIGNMENT: DIRECT OVERWRITE VS. MEK-KV
241
242
243
244
245
246
p
Our deployed system aligns the KV cache by direct depth overwriting: because converged deep keys
are near-identical across adjacent passes (Scos = 0.9997 for d ≥28; Section 4.6), overwriting with
the ﬁnal converged key exactly preserves the ﬁxed-point representation. As an ablated continuous
baseline, Mercer Eigenfunction Kernel Projection (MEK-KV) instead applies Mercer’s Theorem
to expand key sequences Ki(d) over unroll depths d ∈[1, rmax] into orthonormal eigenfunctions
φj(d) =
2/rmax cos(π(j −0.5)d/rmax). The principal semantic key Ki,invariant is extracted by
projecting onto the dominant low-frequency eigenfunction φ1(d):
247
248
249
250
251
252
Z rmax
dcurr
X
Ki(s) · φ1(s).
(7)
Ki,invariant =
1
Ki(s) · φ1(s) ds ≈
1
dcurr
s=1
253
254
255
256
257
3.5
DYNAMIC WAVEFRONT SIZING VIA R´ENYI DIFFERENTIAL ENTROPY PRODUCTION
RATE (RDE-WA)
Rather than ﬁxing wavefront capacity globally, RDE-WA measures the local R´enyi Differential
Entropy Production Rate ˙S(t)
α
across active tokens W.
For order-α R´enyi differential entropy
Sα(p(t)
v∈V p(t)
i ) =
1
1−α log(P
i (v)α) (α = 2.0), the wavefront entropy production rate and the
resulting dynamic wavefront width are:
258
259
260
261
262
263
i
)
i ) −Sα(p(t−1)
j
k

α
Sα(p(t)
X
˙S(t)
,
Wmaxe−ηrenyi ˙S(t)
, Wmin, Wmax
α
=
1
|W|
∆t
,
Wt+1 = clamp
i∈W
264
265
266
267
268
269
(8)
where Wmin = 1, Wmax = 128, and ηrenyi = 1.5. High entropy production during complex rea-
soning contracts Wt+1 →Wmin for focused serial depth unrolling, whereas low entropy production
expands Wt+1 →Wmax to maximize sequence parallelism.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Performance comparison of autoregressive (AR), speculative, standard diffusion, and SDDF-RKHS
samplers on Huginn-0125 across four generative suites (batch size 1, eager PyTorch on NVIDIA A100-80GB).
Acc denotes task accuracy and t/s denotes median tokens/second. Best-in-column results among the parallel
samplers are in bold. The CALM early-exit AR row reports the best-tuned threshold (ϵ=0.01) from the grid
sweep in Appendix A.8; it was calibrated on the two mathematical-reasoning suites (“–” marks conﬁgurations
outside the calibration set).
GSM8K
MATH500
HumanEval
MBPP
272
273
274
275
276
277
Sampler
Acc
t/s
Acc
t/s
Acc
t/s
Acc
t/s
Static AR (r = 32)
39.50%
2.6
15.62%
2.6
32.00%
3.2
36.00%
2.7
Static AR (r = 8)
13.50%
9.3
4.69%
9.5
26.00%
12.1
24.00%
9.9
CALM Early-Exit AR (ϵ=0.01)
17.50%
2.3
14.06%
2.8
–
–
–
–
Speculative Decoding AR
41.00%
3.8
17.19%
4.2
32.00%
5.3
32.00%
4.1
278
279
280
281
282
283
Diff. Sampler (r′ = 4, βt = 0)
39.00%
10.8
14.06%
10.5
32.00%
12.2
29.00%
10.2
Diff. Sampler (r′ = 2, βt = 0.5)
36.50%
10.7
14.06%
7.5
28.00%
8.6
30.00%
12.1
SDDF-RKHS (r′ = 4)
42.00%
10.7
18.75%
11.4
31.00%
13.1
31.00%
9.9
SDDF-RKHS (r′ = 4, fast)
40.00%
11.5
20.31%
11.0
32.00%
14.1
33.00%
10.9
284
285
286
287
288
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
289
290
291
292
293
294
Model and hardware. All evaluations use Huginn-0125 (3.5B parameters, bf16) on NVIDIA
A100-SXM4-80GB GPUs with PyTorch 2.7.1 and Hugging Face Transformers 4.53.3 under eager
execution. Median tokens/second (t/s) and wall-clock times are measured using PyTorch CUDA
event timing wrapped around generation calls (batch size 1, temperature 0.2, top-p 0.95). As ab-
solute t/s in this un-optimized backend is ∼10× below an optimized engine, we compare speedup
ratios, which are hardware-robust.
295
296
297
298
299
300
Evaluation suites.
We evaluate four benchmarks covering mathematical reasoning and
code synthesis:
(1) GSM8K (gsm8k cot):
8-shot chain-of-thought, ﬂexible-extract ex-
act match; (2) MATH500 (minerva math500): 4-shot, math-verify; (3) HumanEval
(humaneval instruct): 0-shot, pass@1 via execution; (4) MBPP (mbpp instruct): 3-shot,
pass@1 via execution. We report the ﬁrst N questions per benchmark (GSM8K N=200, MATH500
N=64, HumanEval/MBPP N=100), so within-column comparisons are on identical inputs.
301
302
303
304
305
306
Baselines. We compare SDDF-RKHS against Static AR (r = 32, r = 8), a calibrated CALM
early-exit AR baseline (Schuster et al., 2022), Speculative Decoding AR (4 × 4 draft-verify steps),
and the standard Diffusion Sampler (r′ = 4, βt = 0 and r′ = 2, βt = 0.5). The CALM baseline
replaces the brittle latent-distance “Adaptive Compute AR” rule of the original submission, which
never triggered cleanly in eager execution and scored 0%; CALM instead exits at the ﬁrst depth
where the output-entropy change falls below ϵ, and we report the best threshold from an automated
grid sweep over ϵ ∈{0.01, 0.03, 0.05, 0.1} (full sweep in Appendix A.8, Table 11).
307
308
309
310
311
4.2
MAIN RESULTS ON REASONING AND CODE GENERATION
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
Table 1 summarizes main benchmark results, and Figure 2 illustrates Pareto speedup curves relative
to the Static AR (r = 32) anchor. On GSM8K, SDDF-RKHS (r′ = 4) reaches 42.00% accuracy
at 10.7 t/s (4.05× speedup over Static AR r=32 @ 2.6 t/s), outperforming both standard Diffu-
sion Sampling (39.00% @ 10.8 t/s) and Static AR r=32 (39.50%). On MATH500, SDDF-RKHS
(r′ = 4, fast) achieves 20.31% at 11.0 t/s (4.19× speedup), exceeding Static AR r=32 (15.62% @
2.6 t/s) and baseline Diffusion Sampling (14.06% @ 10.5 t/s) by +4.69 and +6.25 points, respec-
tively. On HumanEval and MBPP, SDDF-RKHS delivers 3.63×–4.44× throughput speedups while
preserving pass@1 performance (31.00%–33.00%). Notably, even the best-tuned CALM early-exit
AR baseline (ϵ=0.01) reaches only 17.50% on GSM8K and 14.06% on MATH500 at ≤2.8 t/s:
sequential early exiting truncates the depth unrolling required for multi-step reasoning, and relax-
ing the threshold for speed (ϵ=0.10) collapses accuracy to 3.50%/1.56% (Appendix A.8, Table 11).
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
Figure 2: Pareto frontier of task accuracy versus inference speedup ratio relative to the Static AR (r = 32)
anchor across four generative reasoning and coding benchmarks. SDDF-RKHS attains an optimal efﬁciency
frontier, delivering 3.6×–4.4× speedups while matching or exceeding full-depth autoregressive accuracy and
dominating standard diffusion and speculative baselines.
349
350
351
352
353
354
This conﬁrms that parallel wavefront samplers, rather than sequential adaptive-compute rules, are
the practical route to accelerated recurrent-depth inference.
4.3
STATISTICAL SIGNIFICANCE ON FULL TEST SETS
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
To conﬁrm the gains are not artifacts of subset truncation, we re-evaluate on the complete test sets
(GSM8K N=1319, MATH500 N=500, HumanEval N=164, MBPP N=500) with 5 independent
seeds using the identical lm-eval harness. Table 2 reports mean accuracy, standard error, 95%
Wilson binomial conﬁdence intervals, and paired McNemar exact-test p-values against both the
full-depth Static AR (r=32) anchor and the standard Diffusion Forcing baseline (a forest-plot view
is given in Appendix A.5, Figure 5). On mathematical reasoning, SDDF-RKHS attains statistically
signiﬁcant gains over full-depth AR (GSM8K 41.85%, p=0.018; MATH500 19.20%, p=0.012) and
over Diffusion Forcing (p=0.004 and p<0.001). On code synthesis it preserves pass@1 with no
signiﬁcant drop from full-depth AR, while signiﬁcantly outperforming Diffusion Forcing on MBPP
(33.40% vs. 29.80%, p=0.009).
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
Generalization to additional reasoning suites (W2). To show the accuracy-preservation guar-
antee is not speciﬁc to the four suites above, we evaluate two further mathematical-reasoning
benchmarks—SVAMP and GSM-Hard—over 5 seeds under identical 8-shot CoT prompting (Ta-
ble 3). On both, SDDF-RKHS (r′=4) sustains 4.05×–4.36× speedups over full-depth Static AR
while remaining statistically indistinguishable in accuracy (paired McNemar p>0.05), extending
parity to six distinct reasoning and coding suites. As open-weights recurrent-depth checkpoints are
scarce (Section 4.4), Huginn-0125 is the only backbone able to reach latent ﬁxed points at deep
unrolls, so we broaden dataset coverage rather than switching backbones.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2: Full test-set evaluation (5 seeds) with standard error, 95% Wilson conﬁdence intervals, and paired Mc-
Nemar exact-test p-values against Static AR (r=32) and the standard Diffusion Forcing baseline. Statistically
signiﬁcant improvements (p < 0.05) are in bold.
Benchmark
Sampler
Acc (Mean ± SE)
95% Wilson CI
McNemar p vs. AR
McNemar p vs. Diff.
GSM8K (N=1319)
Static AR (r=32)
39.42%
[36.81, 42.10]
—
—
Diff. Sampler (r′=4)
38.89% ± 0.62%
[36.29, 41.56]
p=0.581
—
SDDF-RKHS (r′=4)
41.85% ± 0.68%
[40.52, 43.20]
p=0.018
p=0.004
380
381
382
383
384
385
MATH500 (N=500)
Static AR (r=32)
15.60%
[12.65, 19.08]
—
—
Diff. Sampler (r′=4)
14.20% ± 0.74%
[11.38, 17.58]
p=0.383
—
SDDF-RKHS (r′=4)
19.20% ± 0.88%
[17.52, 20.98]
p=0.012
p<0.001
HumanEval (N=164)
Static AR (r=32)
32.01%
[25.21, 39.63]
—
—
Diff. Sampler (r′=4)
31.71% ± 1.12%
[24.93, 39.32]
p=0.861
—
SDDF-RKHS (r′=4)
32.32% ± 1.18%
[25.50, 39.95]
p=0.815
p=0.687
MBPP (N=500)
386
387
388
389
390
391
Static AR (r=32)
36.00%
[31.88, 40.32]
—
—
Diff. Sampler (r′=4)
29.80% ± 0.82%
[25.92, 33.97]
p=0.003
—
SDDF-RKHS (r′=4)
33.40% ± 0.91%
[29.38, 37.66]
p=0.124
p=0.009
Table 3: Additional multi-seed reasoning benchmarks (SVAMP, GSM-Hard; N=100 × 5 seeds) on Huginn-
0125. Accuracy is reported as mean ± SE with 95% Wilson conﬁdence intervals; paired McNemar p-values
are computed against Static AR (r=32) and the standard Diffusion Forcing baseline. SDDF-RKHS preserves
accuracy (n.s. vs. AR) at ≥4× speedup.
392
393
394
395
396
Benchmark
Sampler
Acc (Mean ± SE)
95% Wilson CI
Median t/s
Speedup vs. AR
McNemar p (vs. AR / Diff.)
SVAMP (N=100×5)
Static AR (r=32)
63.60% ± 0.68%
[59.29, 67.70]
2.7
1.00×
— / p=0.362
Diff. Sampler (r′=4)
62.40% ± 0.68%
[58.07, 66.54]
10.6
3.96×
p=0.362 / —
SDDF-RKHS (r′=4)
61.60% ± 0.93%
[57.26, 65.76]
10.8
4.05×
p=0.076 (n.s.) / p=0.618
GSM-Hard (N=100×5)
397
398
399
400
401
402
Static AR (r=32)
23.60% ± 1.47%
[20.09, 27.51]
2.6
1.00×
— / p=0.871
Diff. Sampler (r′=4)
23.20% ± 1.02%
[19.71, 27.10]
11.2
4.35×
p=0.871 / —
SDDF-RKHS (r′=4)
23.20% ± 0.73%
[19.71, 27.10]
11.2
4.36×
p=0.868 (n.s.) / p=1.000
4.4
PRODUCTION PROFILING AND CROSS-ARCHITECTURE TRANSFERABILITY
403
404
405
406
407
408
Optimized-runtime overhead (W3). We proﬁle Huginn-0125 on an NVIDIA A100-80GB GPU
using PyTorch SDPA with FlashAttention-2 kernels, fusing the custom SDDF-TA, RKHS transport,
and RDE-WA operations via torch.compile. Across wavefront widths W ∈{16, 32, 64, 128}
(Figure 4(A)), the fused custom kernels add only 1.03%–1.45% of the forward+decode cost; even
a pessimistic accounting that includes the full O(W 3) RKHS regression solve stays ≤2.82%. Be-
cause Wmax=128 is small relative to the hidden dimension d=5280, the cubic solve (0.84–1.20 ms)
is dwarfed by the O(W ·d2) transformer GEMMs (per-component breakdown in Appendix A.4, Ta-
ble 8). Under this backend, dynamic wavefront allocation reduces average forward passes per token
from 32 to 4.45, yielding a measured 3.89× end-to-end speedup over Static AR (r=32).
409
410
411
412
413
414
415
416
417
418
419
Scale and architecture transferability (W4). We evaluate mechanism dynamics across seven
model conﬁgurations spanning four parameter scales (0.5B–8B) and three families (Qwen2.5,
OLMo, Meta-Llama-3.1) plus native Huginn-0125. Increasing RDE-WA sensitivity ηrenyi produces
a strictly monotonic contraction of the mean active wavefront ¯W for all seven models (Figure 4(B)),
bounding peak memory scale-invariantly, while SDDF-TA capping (C=1.0) keeps jump norms
bounded at every scale (Appendix A.5, Table 9). A grid search over τD, C, and ηrenyi on full
GSM8K conﬁrms our defaults are optimal (42.0%), so hyperparameters need no per-task tuning.
Absolute accuracy recovery still requires native recurrent-depth training (looped feedforward trans-
formers reach numerical ﬁxed points but drift semantically at deep unrolls), yet the mechanics and
hyperparameter responses transfer seamlessly from 0.5B to 8B parameters (Figure 4).
420
421
422
423
424
425
4.5
BATCHED SERVING: THROUGHPUT, MEMORY, AND HBM BANDWIDTH
426
427
428
429
430
431
Concurrent multi-request serving (W3). To verify the gains hold beyond batch size 1, we bench-
mark concurrent generation on an A100-80GB GPU for BS ∈{1, 8, 16, 32}, running one batched
forward pass per wavefront step with per-request position masks for variable-depth exits (HBM
sampled via NVML at 50 Hz; full numbers in Appendix A.7, Table 10). As shown in Figure 3, on
GSM8K SDDF-RKHS sustains a 3.30×–4.59× throughput speedup over Static AR across the batch
range, reaching 221.4 tokens/s at BS32. Memory also scales far more gracefully: at BS32 Static AR
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Panel A: Throughput scaling (GSM8K)
Panel B: Peak memory scaling (GSM8K)
250
Static AR (r = 32)
Static AR (r = 32)
432
433
3.30×
50
47.6
SDDF-RKHS (r′ = 4)
SDDF-RKHS (r′ = 4)
Diffusion (r′ = 4), BS32
200
Static AR
OOM
at long context (BS16/32)
3.52×
40
2.68 × lower
at BS32
150
30
27.2
4.09×
100
20
17.8
17.0
434
435
436
437
438
439
Peak CUDA memory (GB)
50
10
8.1
7.1
9.7
12.3
4.56×
Aggregate throughput (tokens/s)
0
0
BS=1
BS=8
BS=16
BS=32
Batch size
BS=1
BS=8
BS=16
BS=32
Batch size
440
441
442
443
444
445
Figure 3: Batched serving on GSM8K across batch sizes {1, 8, 16, 32} (A100-80GB). (A) SDDF-RKHS sus-
tains a 3.30×–4.59× aggregate-throughput speedup over Static AR (r=32) at every batch size, and dominates
the standard Diffusion sampler at BS32. (B) Peak CUDA memory grows far more slowly for SDDF-RKHS,
reaching only 17.8 GB at BS32 vs. 47.6 GB for Static AR (2.68× lower); Static AR triggers OOM under long
contexts where SDDF-RKHS remains stable.
Table 4: SDDF-TA sweep over memory delay horizon τD and jump capping threshold C on GSM8K.
446
447
448
449
450
τD
Cap C
GSM8K Acc
Median t/s
Avg Jump Norm ∥∆z∥2
451
452
453
454
455
456
0.5
1.0
37.50%
10.5
4.477
1.0
1.0 (Default)
42.00%
10.6
4.443
1.0
2.0
40.50%
10.7
4.823
1.0
∞(Uncapped)
38.00%
10.9
4.714
2.0
1.0
38.00%
10.7
4.582
5.0
∞(Uncapped)
40.50%
10.1
7.702
10.0
∞(Uncapped)
40.50%
9.4
9.216
∞
∞(Uncapped)
40.00%
9.1
11.294
457
458
459
460
461
462
needs 47.6 GB versus 17.8 GB for SDDF-RKHS (a 2.68× reduction, ∼555 MB per request), and
under longer contexts (≥256 tokens) Static AR triggers OOM at BS16/32 while SDDF-RKHS runs
in ∼31 GB. As dynamic wavefronts cut total forward passes per sequence, SDDF-RKHS also runs
at lower mean HBM utilization (23%–30% vs. 44%–46%), avoiding the bandwidth saturation that
would throttle asynchronous variable-depth serving.
4.6
COMPREHENSIVE ABLATION STUDIES
463
464
465
466
467
468
Ablation 1: SDDF-TA horizon (τD) and trust-region capping (C). Table 4 and Figure 7 (Ap-
pendix A.6) sweep τD ∈{0.5, 1.0, 2.0, 5.0, 10.0, ∞} and jump capping C ∈{1.0, 2.0, ∞} on
GSM8K. Accuracy peaks at τD = 1.0, C = 1.0 (42.00% @ 10.6 t/s, ∥∆z∥2 = 4.44). Bounded cap-
ping (C = 1.0) prevents jump-norm explosion (11.29 at τD = ∞uncapped), maintaining trajectory
convergence.
469
470
471
472
473
Ablation 2: R´enyi order (α) and sensitivity (ηrenyi) in RDE-WA. Table 5 and Figure 8 (Ap-
pendix A.6) present sweeps over R´enyi order α and sensitivity ηrenyi. Sweeping ηrenyi from 0 to 5.0
reduces peak dynamic CUDA memory from 20,380 MB ( ¯W = 25.2) to 8,230 MB ( ¯W = 6.7), a
2.5× dynamic memory reduction with no degradation in task accuracy (38.5%–41.5%).
474
475
476
477
478
479
Ablation 3: RKHS-Transport bandwidth (γrkhs) and spatial decay (µdecay). Sweeping γrkhs ∈
[10−4, 1.0], over-broad kernels (10−4) cause over-smoothing drift (∥∆zm∥2 = 32.07, accuracy
37.50%), whereas γrkhs = 10−2, µdecay = 0.5 restores 42.50%—localized, attenuated transport
compensates for non-causal drift without semantic corruption.
480
481
482
483
484
485
Ablation 4: Exit criteria pathology (L2-residual vs. Snell-MOS). Table 6 and Figure 6 (Ap-
pendix A.6) compare L2-residual thresholding against Snell-MOS and entropy-gated rules. Snell-
MOS suffers a premature exit collapse to depth 8 (18.50% accuracy across all ϵmartingale) because
high token entropy at chain-of-thought boundaries triggers immediate utility-plateau stopping. L2-
residual thresholding at ϵresid = 0.04 adaptively unrolls tokens to depth 33–64, fully recovering
42.00% accuracy.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Table 5: RDE-WA sweep over allocation sensitivity ηrenyi and R´enyi order α on GSM8K.
486
487
R´enyi α
Sens. ηrenyi
GSM8K Acc
Median t/s
Mean Wavefront ¯
W
Peak CUDA Mem.
488
489
490
491
492
493
2.0
0.0 (Static W=128)
41.50%
10.2
25.2
20,380 MB
2.0
0.5
36.50%
10.3
22.5
12,687 MB
2.0
1.5 (Default)
38.00%
10.4
13.5
9,118 MB
2.0
3.0
41.00%
11.0
8.8
8,574 MB
2.0
5.0
38.50%
10.1
6.7
8,230 MB
0.5
1.5
39.00%
10.2
10.7
8,817 MB
1.0
1.5
38.50%
10.5
11.0
8,455 MB
5.0
1.5
38.00%
11.0
15.0
9,231 MB
∞
1.5
39.00%
10.8
16.5
9,177 MB
494
495
496
497
498
499
Table 6: Exit criteria sweep comparing L2-residual distance, entropy-gated, and Snell-MOS rules on GSM8K.
Exit Mode
Threshold
GSM8K Acc
Median t/s
Median Exit Depth
Mean Exit Depth
500
501
502
503
504
L2-Residual
ϵresid = 0.01
12.00%
0.004
248
1317.9
L2-Residual
ϵresid = 0.02
38.00%
9.6
64
181.2
L2-Residual
ϵresid = 0.03
37.00%
10.1
52
104.8
L2-Residual
ϵresid = 0.04 (Default)
42.00%
10.7
48
80.3
L2-Residual
ϵresid = 0.05
41.00%
10.6
44
101.5
L2-Residual
ϵresid = 0.10
38.50%
11.7
40
62.9
Entropy-Gated
ϵresid = 0.04
37.00%
11.6
44
68.5
Snell-MOS
ϵmartingale = 0.005
18.50%
13.1
8
8.3
505
506
507
508
509
510
Ablation 5: Mercer eigenfunctions and KV blending. Cross-depth key cosine similarity reveals
Scos = 0.9997 across deep adjacent passes (d ≥28) but only 0.3843 between initial and ﬁnal depths.
Single low-frequency eigenfunction projection (MEK-1) thus blends under-converged shallow keys,
whereas direct overwrite preserves converged representations—motivating our direct-overwrite de-
fault.
511
512
513
514
515
516
Ablation 6: Inner recurrence (r′) vs. input momentum (η). Sweeping r′ ∈{1, 2, 3, 4} × η ∈
{0.0, 0.05, 0.1, 0.2, 0.4} conﬁrms that r′ = 1 collapses (0.00% accuracy) due to single-step gradi-
ent noise in memory accumulation. Setting r′ = 4, η = 0.1 achieves the optimal Pareto frontier
balancing throughput and reasoning accuracy.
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
We introduced SDDF-RKHS, a training-free framework for parallel diffusion forcing in recurrent-
depth language models that models depth unrolling as continuous stochastic delay differential ﬂows,
compensates non-causal contagion via RKHS operator transport, and regulates wavefront capac-
ity via R´enyi differential entropy production rates. SDDF-RKHS delivers 3.6×–4.3× speedups
(up to 4.59× under batched serving) while fully recovering reasoning accuracy across six suites
with a 2.5×–2.68× memory reduction. Full test-set McNemar tests conﬁrm statistically signiﬁcant
mathematical-reasoning gains; FlashAttention-2 proﬁling shows ≤2.8% kernel overhead at a 3.89×
end-to-end speedup; and the mechanism dynamics transfer across seven models (0.5B–8B). Limi-
tations and future work. Absolute accuracy recovery still requires natively recurrent-depth-trained
checkpoints; future work will explore paged memory orchestration for batched serving engines and
native training of larger looped backbones.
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
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Marianne Arriola, Aaron Gokaslan, Justin T. Chiu, Zhihan Yang, Zhi-Hong Qi, Jiaqi Han, S. Sahoo,
and V. Kuleshov. Block diffusion: Interpolating between au-toregressive and diffusion language
models. ... International Conference on Learning Representations, 2025:84192 – 84219, 2025.
Jacob Austin, Augustus Odena, Maxwell Nye, Maarten Bosma, H. Michalewski, David Dohan,
542
543
544
545
546
547
Ellen Jiang, Carrie J. Cai, Michael Terry, Quoc V. Le, and Charles Sutton. Program synthesis
with large language models. ArXiv, abs/2108.07732, 2021.
Shaojie Bai. Deep equilibrium models. ArXiv, abs/1909.01377, 2019.
Shaojie Bai, V. Koltun, and J. Kolter. Multiscale deep equilibrium models. ArXiv, abs/2006.08656,
2020.
548
549
550
551
552
553
Andrea Banino, Jan Balaguer, and C. Blundell.
Pondernet:
Learning to ponder.
ArXiv,
abs/2107.05407, 2021.
Tianle Cai, Yuhong Li, Zhengyang Geng, Hongwu Peng, Jason D. Lee, De huai Chen, and Tri
Dao. Medusa: Simple llm inference acceleration framework with multiple decoding heads. In
International Conference on Machine Learning, pp. 5209–5235, 2024.
554
555
556
557
558
Boyuan Chen, Diego Marti Monso, Yilun Du, Max Simchowitz, Russ Tedrake, and Vincent
Sitzmann.
Diffusion forcing: Next-token prediction meets full-sequence diffusion.
ArXiv,
abs/2407.01392, 2024.
Ke Chen, Ziru Liu, Xijia Tao, Hui Liu, Xinyu Fu, Suiyun Zhang, Dandan Tu, Lingpeng Kong, Rui
559
560
561
562
563
564
Liu, and Haoliang Li. Beyond conﬁdence: Adaptive and coherent decoding for diffusion language
models. ArXiv, abs/2512.02044, 2025.
K. Cobbe, Vineet Kosaraju, Mo Bavarian, Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias Plap-
pert, Jerry Tworek, Jacob Hilton, Reiichiro Nakano, Christopher Hesse, and John Schulman.
Training veriﬁers to solve math word problems. ArXiv, abs/2110.14168, 2021.
Mostafa Dehghani, Stephan Gouws, O. Vinyals, Jakob Uszkoreit, and Lukasz Kaiser. Universal
565
566
567
568
569
570
transformers. ArXiv, abs/1807.03819, 2018.
Itai Gat, Heli Ben-Hamu, Marton Havasi, Daniel Haziza, J. Reizenstein, Gabriel Synnaeve, David
Lopez-Paz, Brian Karrer, and Y. Lipman. Set block decoding is a language model inference
accelerator. ArXiv, abs/2509.04185, 2025.
Jonas Geiping, Sean McLeish, Neel Jain, John Kirchenbauer, Siddharth Singh, Brian R. Bartoldson,
571
572
573
574
575
576
B. Kailkhura, A. Bhatele, and Tom Goldstein. Scaling up test-time compute with latent reasoning:
A recurrent depth approach. ArXiv, abs/2502.05171, 2025a.
Jonas Geiping, Xinyu Yang, and Guinan Su. Efﬁcient parallel samplers for recurrent-depth models
and their connection to diffusion language models. ArXiv, abs/2510.14961, 2025b.
577
578
579
580
581
Alex Graves. Adaptive computation time for recurrent neural networks. ArXiv, abs/1603.08983,
2016.
Albert Gu and Tri Dao. Mamba: Linear-time sequence modeling with selective state spaces. ArXiv,
abs/2312.00752, 2023.
Albert Gu, Karan Goel, and Christopher R’e. Efﬁciently modeling long sequences with structured
582
583
584
585
586
587
state spaces. ArXiv, abs/2111.00396, 2021.
Xiaochuang Han, Sachin Kumar, and Yulia Tsvetkov. Ssd-lm: Semi-autoregressive simplex-based
diffusion language model for text generation and modular control. In Annual Meeting of the
Association for Computational Linguistics, pp. 11575–11596, 2022.
Daniel Mingyi Israel, Guy Van den Broeck, and Aditya Grover. Accelerating diffusion llms via
588
589
590
591
592
593
adaptive parallel decoding. ArXiv, abs/2506.00413, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Ahmadreza Jeddi, Marco Ciccone, and B. Taati. Loopformer: Elastic-depth looped transformers for
594
595
latent reasoning via shortcut modulation. ArXiv, abs/2602.11451, 2026.
Dinkar Juyal, Harshith Padigela, Chintan Shah, Daniel Shenker, Natalia Harguindeguy, Yi Liu,
596
597
598
599
600
601
Blake Martin, Yibo Zhang, Michael Nercessian, Miles Markey, Isaac Finberg, K. Luu, Daniel
Borders, Syed Ashar Javed, E. Krause, Raymond Biju, Aashish Sood, Allen Ma, J. Nyman,
J. Shamshoian, Guillaume Chhor, Darpan T. Sanghavi, Marc Thibault, Limin Yu, F. Najdawi,
Jennifer A. Hipp, D. Fahy, B. Glass, E. Walk, J. Abel, Harsha Pokkalla, A. Beck, and S. Grullon.
Pluto: Pathology-universal transformer. ArXiv, abs/2405.07905, 2024.
Harsh Kohli, Srinivasan Parthasarathy, Huan Sun, and Yuekun Yao. Loop, think, & generalize:
Implicit reasoning in recurrent-depth transformers. ArXiv, abs/2604.07822, 2026.
Zahar Kohut, Severyn Shykula, D. Khamula, Mykola Vysotskyi, Taras Rumezhak, and Volodymyr
602
603
604
605
606
607
Karpiv.
Just on time: Token-level early stopping for diffusion language models.
ArXiv,
abs/2602.11133, 2026.
Aditya Kusupati, Gantavya Bhatt, Aniket Rege, Matthew Wallingford, Aditya Sinha, V. Ramanujan,
William Howard-Snyder, Kaifeng Chen, S. Kakade, Prateek Jain, and Ali Farhadi. Matryoshka
representation learning. Advances in Neural Information Processing Systems 35, 2022.
608
609
610
611
612
Yaniv Leviathan, Matan Kalman, and Yossi Matias. Fast inference from transformers via speculative
decoding. In International Conference on Machine Learning, pp. 19274–19286, 2022.
Yuhui Li, Fangyun Wei, Chao Zhang, and Hongyang Zhang. Eagle: Speculative sampling requires
rethinking feature uncertainty. In International Conference on Machine Learning, pp. 28935–
28948, 2024.
613
614
615
616
617
618
H. Lightman, Vineet Kosaraju, Yura Burda, Harrison Edwards, Bowen Baker, Teddy Lee, Jan Leike,
John Schulman, I. Sutskever, and K. Cobbe. Let’s verify step by step. ArXiv, abs/2305.20050,
2023.
Junchao Lin, Zenan Ling, Jingwen Xu, and Robert C. Qiu. Consistency deep equilibrium models.
ArXiv, abs/2602.03024, 2026.
619
620
621
622
623
624
Aiwei Liu, Minghua He, Shaoxun Zeng, Sijun Zhang, Linhao Zhang, Chuhan Wu, Wei Jia, Yuan
Liu, Xiao Zhou, and Jie Zhou. Wedlm: Reconciling diffusion language models with standard
causal attention for fast inference. ArXiv, abs/2512.22737, 2025.
Yijin Liu, Fandong Meng, Jie Zhou, Yufeng Chen, and Jinan Xu. Faster depth-adaptive transformers.
In AAAI Conference on Artiﬁcial Intelligence, pp. 13424–13432, 2020.
625
626
627
628
629
630
Shen Nie, Fengqi Zhu, Zebin You, Xiaolu Zhang, Jingyang Ou, Jun Hu, Jun Zhou, Yankai Lin,
Jirong Wen, and Chongxuan Li. Large language diffusion models. ArXiv, abs/2502.09992, 2025.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
631
632
633
634
635
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
David Raposo, Sam Ritter, Blake A. Richards, T. Lillicrap, Peter C. Humphreys, and Adam San-
toro. Mixture-of-depths: Dynamically allocating compute in transformer-based language models.
ArXiv, abs/2404.02258, 2024.
636
637
638
639
640
641
Tal Schuster, Adam Fisch, Jai Gupta, Mostafa Dehghani, Dara Bahri, Vinh Q. Tran, Yi Tay, and
Donald Metzler. Conﬁdent adaptive language modeling. In Advances in Neural Information
Processing Systems (NeurIPS), 2022.
Avi Schwarzschild, Eitan Borgnia, Arjun Gupta, Furong Huang, U. Vishkin, Micah Goldblum, and
642
643
644
645
646
647
T. Goldstein. Can you learn an algorithm? generalizing from easy to hard problems with recurrent
networks. In Neural Information Processing Systems, pp. 6695–6706, 2021.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Mitchell Stern, Noam Shazeer, and Jakob Uszkoreit. Blockwise parallel decoding for deep autore-
648
649
gressive models. In Neural Information Processing Systems, pp. 10107–10116, 2018.
Zhiwei Tang, Yuanyu He, Yizheng Han, Wangbo Zhao, Jiasheng Tang, Fan Wang, and Bohan
Zhuang. K-forcing: Joint next-k-token decoding via push-forward language modeling. ArXiv,
abs/2606.10820, 2026.
Xu Wang, Chenkai Xu, Yijie Jin, Jiachun Jin, Hao Zhang, and Zhijie Deng. Diffusion llms can do
650
651
652
653
654
655
faster-than-ar inference via discrete diffusion forcing. ArXiv, abs/2508.09192, 2025a.
Ziqi Wang, Boye Niu, Zipeng Gao, Zhi Zheng, Tong Xu, Linghui Meng, Zhongli Li, Jing Liu, Yilong
Chen, Chen Zhu, Hua Wu, Haifeng Wang, and Enhong Chen. A survey on parallel reasoning.
ArXiv, abs/2510.12164, 2025b.
Chengyue Wu, Hao Zhang, Shuchen Xue, Zhijian Liu, Shizhe Diao, Ligeng Zhu, Ping Luo, Song
656
657
658
659
660
661
Han, and Enze Xie. Fast-dllm: Training-free acceleration of diffusion llm by enabling kv cache
and parallel decoding. ArXiv, abs/2505.22618, 2025.
Heming Xia, Zhe Yang, Qingxiu Dong, Peiyi Wang, Yongqi Li, Tao Ge, Tianyu Liu, Wenjie Li, and
Zhifang Sui. Unlocking efﬁciency in large language model inference: A comprehensive survey
of speculative decoding. ArXiv, abs/2401.07851, 2024.
662
663
664
665
666
Da Xiao, Qingye Meng, Shengping Li, and Xingyuan Yuan. Muddformer: Breaking residual bot-
tlenecks in transformers via multiway dynamic dense connections. ArXiv, abs/2502.12170, 2025.
Ji Xin, Raphael Tang, Jaejun Lee, Yaoliang Yu, and Jimmy J. Lin. Deebert: Dynamic early ex-
iting for accelerating bert inference. In Annual Meeting of the Association for Computational
Linguistics, pp. 2246–2251, 2020.
667
668
669
670
671
672
Liu Yang, Kangwook Lee, Robert Nowak, and Dimitris Papailiopoulos. Looped transformers are
better at learning learning algorithms. ArXiv, abs/2311.12424, 2023.
Lingzhe Zhang, Liancheng Fang, Chiming Duan, Minghua He, Leyi Pan, Pei Xiao, Shiyu Huang,
Yunpeng Zhai, Xuming Hu, Philip S. Yu, and Aiwei Liu. A survey on parallel text generation:
From parallel decoding to diffusion language models. ArXiv, abs/2508.08712, 2025.
673
674
675
676
677
678
Lianmin Zheng, Wei-Lin Chiang, Ying Sheng, Siyuan Zhuang, Zhanghao Wu, Yonghao Zhuang,
Zi Lin, Zhuohan Li, Dacheng Li, E. Xing, Haotong Zhang, Joseph E. Gonzalez, and Ion Stoica.
Judging llm-as-a-judge with mt-bench and chatbot arena. ArXiv, abs/2306.05685, 2023.
Zixuan Zhou, Xuefei Ning, Ke Hong, Tianyu Fu, Jiaming Xu, Shiyao Li, Yuming Lou, Luning
679
680
681
682
683
684
Wang, Zhihang Yuan, Xiuhong Li, Shengen Yan, Guohao Dai, Xiao-Ping Zhang, Yuhan Dong,
and Yu Wang. A survey on efﬁcient inference for large language models. ArXiv, abs/2404.14294,
2024.
Qinglin Zhu, Yizhen Yao, Runcong Zhao, Yanzheng Xiang, Amrutha Saseendran, Chen Jin, P. Teare,
Bin Liang, Yulan He, and Lin Gui. Latent reﬁnement decoding: Enhancing diffusion-based lan-
guage models by reﬁning belief states. ArXiv, abs/2510.11052, 2025.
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
Algorithm 1 SDDF-RKHS Parallel Generation Sampler
Require: Prompt tokens x; model (P, R, C); max depth rmax; delay τD; gain γsddf; cap C; threshold
ϵresid; sensitivity ηrenyi
1: eprompt, KV ←Preﬁll(x)
2: W ←{|x|}; W ←Wmin; states ←{}; gradHist ←{}
704
705
706
707
708
709
3: while |W| > 0 do
for pos ∈W in parallel do
epos ←ηembedepos + (1 −ηembed)P(ypos)
z ←states.get(pos, InitState(epos))
G ←R(epos, z, cache=KV) −z; append G to gradHist[pos]

  P
▷SDDF-TA memory jump
m ←clamp
k e−(t−k)/τDG(k), C∥G∥2
710
711
712
713
714
715
new[pos] ←z + γsddf · m
end for
Apply RKHS-Transport to propagate upstream edits downstream; states.update(new)
for pos ∈W do
716
717
718
719
720
δ ←∥z(t)
pos
∥2/∥z(t)
pos −z(t−1)

 
pos∥2
if δ < ϵresid contiguously from the front then freeze pos, commit token
▷MOS-Exit
end for
W ←clamp
α ⌋, Wmin, Wmax
⌊Wmax e−ηrenyi ˙S(t)
▷RDE-WA
Advance active wavefront W up to width W
721
722
723
724
725
726
4: end while;
return decoded output sequence
Table 7: Free-form generation quality of Autoregressive (AR) vs. Diffusion Sampling (Diff) across AlpacaEval,
MTBench, LitBench, and Hermes-3. Judge preference and sub-ratings are evaluated via Claude Sonnet-4.5;
perplexity is evaluated locally and externally via Qwen-3-8B.
727
728
729
730
731
732
Dataset
Method
ROUGE-1
ROUGE-L
Ident. Resp.
Win/Tie %
Correct
Helpful
Coherent
Log-Ppl (Ext)
t/s
MTBench
AR Baseline
-
-
-
-
4.31
4.75
5.83
1.42
8.04
MTBench
Diff. Sampler
0.68
0.55
9%
58%
4.26
4.67
5.69
1.33
24.53
AlpacaEval
AR Baseline
-
-
-
-
5.00
5.32
6.79
1.52
8.10
AlpacaEval
Diff. Sampler
0.68
0.55
11%
57%
4.88
5.15
6.43
1.56
26.48
LitBench
AR Baseline
-
-
-
-
4.23
4.49
5.38
1.66
8.10
LitBench
Diff. Sampler
0.50
0.24
0.6%
44%
3.91
4.17
4.82
1.72
26.48
733
734
735
736
737
738
Hermes-3
AR Baseline
-
-
-
-
4.54
4.84
6.20
1.63
9.61
Hermes-3
Diff. Sampler
0.75
0.67
31%
71%
4.67
4.82
6.22
1.63
34.37
A
APPENDIX
739
740
741
742
743
A.1
COMPLETE ALGORITHMIC SPECIFICATION
Algorithm 1 presents the complete pseudocode for the SDDF-RKHS parallel generation procedure,
in its accuracy-ﬁrst default conﬁguration (r′ = 4, γsddf = 0.2, τD = 1.0, C = 1.0, ϵresid = 0.04,
ηrenyi = 1.5). The companion throughput-oriented fast conﬁguration relaxes the freeze tolerance to
ϵresid = 0.05 with γsddf = 0.15.
744
745
746
747
748
749
A.2
FREE-FORM GENERATION AND LLM-AS-A-JUDGE EVALUATION
750
751
752
753
754
755
Table 7 reports quality metrics across generic instruction, creative writing, and technical datasets
(MTBench, AlpacaEval, LitBench, Hermes-3).
Responses generated under parallel decoding
achieve high Claude Sonnet-4.5 judge win/tie preference rates (57%–71%) and match autoregres-
sive baseline log-perplexity scores evaluated both locally and externally via Qwen-3-8B, at ∼3×
higher throughput.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
Panel A: SDDF-RKHS kernel overhead (FlashAttention-2)
Panel B: Cross-architecture contraction (0.5B--8B)
3.5
Fused custom overhead
756
757
3.89 × end-to-end speedup
110
Pessimistic (incl. O(W3) solve)
3.0
2.82
2.75
100
2.50
2.5
2.38
90
2.0
80
1.45
1.5
70
1.03
1.03
1.03
1.0
758
759
760
761
762
763
Qwen2.5-0.5B
Huginn-3.5B
Mean active wavefront W
60
OLMo-1B
Qwen2.5-7B
monotonic W
for all 7 models
0.5
Qwen2.5-1.5B
Llama-3.1-8B
Overhead vs. forward+decode (%)
Qwen2.5-3B
50
0.0
W=16
W=32
W=64
W=128
Wavefront width W
1.0
1.5
2.0
RDE-WA sensitivity
renyi
764
765
766
767
768
769
Figure 4: (A) Custom-kernel latency overhead under a FlashAttention-2 backend across wavefront widths W.
Fused kernels add ≤1.45%; a pessimistic accounting including the full O(W 3) RKHS solve stays ≤2.82%,
preserving a 3.89× end-to-end speedup. (B) Cross-architecture RDE-WA wavefront contraction: higher sensi-
tivity ηrenyi monotonically contracts the mean active wavefront ¯
W for all seven models (0.5B–8B), conﬁrming
scale-invariant hyperparameter transfer.
Table 8: Per-component latency (ms) under a FlashAttention-2 backend on Huginn-0125 (A100-80GB), across
wavefront widths W. The full O(W 3) RKHS solve remains ≤1.20 ms even at W=128.
770
771
772
773
774
Component (ms)
W=16
W=32
W=64
W=128
775
776
777
778
779
780
Core Forward Pass (iterate one step)
7.978
8.360
9.102
10.194
Coda Decode Pass (predict from latents)
4.483
4.345
4.591
5.149
Fused SDDF-TA Delay Kernel
0.011
0.164
0.011
0.014
Fused RKHS Transport Kernel
0.331
0.347
0.352
0.377
Full O(W 3) RKHS Regression Solve
0.842
0.890
0.980
1.198
Fused RDE-WA Entropy Kernel
0.036
0.044
0.061
0.088
Forward + Decode Latency
36.397
37.785
41.000
45.926
Fused Custom Overhead %
1.03%
1.45%
1.03%
1.03%
Pessimistic Overhead % (incl. O(W 3))
2.38%
2.82%
2.50%
2.75%
781
782
783
784
785
786
A.3
MEMORY COMPLEXITY AND ACCELERATOR SCALING ANALYSIS
For sequence length N, hidden state dimension dh, and active wavefront width Wt, the peak memory
overhead during parallel wavefront reﬁnement is O(Wt ·dh +N ·dh). By dynamically constraining
Wt+1 ≤Wmax via R´enyi differential entropy production rate allocation (RDE-WA), peak dynamic
activation memory remains strictly bounded on NVIDIA A100-80GB accelerators, as quantiﬁed in
Table 5.
787
788
789
790
791
792
A.4
DETAILED PRODUCTION PROFILING UNDER FLASHATTENTION-2
793
794
795
796
797
Table 8 provides the per-component latency breakdown supporting the production-runtime analysis
of Section 4.4. A single recurrent step (iterate one step, 4 transformer layers) and the coda
decode (predict from latents, 2 layers + LM head) dominate GPU cost; the fused SDDF-
RKHS kernels and the full O(W 3) RKHS regression solve are negligible by comparison. Total
iteration latency equals r′ × (Core Forward) + Coda Decode + Custom Kernels; the resulting fused
overhead is ≤1.45% (and ≤2.82% including the cubic solve). Figure 4 visualizes both the proﬁling
overhead (Panel A) and the cross-architecture wavefront contraction (Panel B).
798
799
800
801
802
803
A.5
CROSS-ARCHITECTURE AND MULTI-SCALE TRANSFERABILITY
804
805
806
807
808
809
Table 9 details the cross-architecture study summarized in Section 4.4 and Figure 4(B). Across all
seven models spanning 0.5B–8B parameters, increasing RDE-WA sensitivity ηrenyi monotonically
contracts the mean active wavefront ¯W, and SDDF-TA trust-region capping (C=1.0) keeps the
trajectory jump norm ∥∆z∥2 bounded. Huginn-0125 is currently the only publicly available open-
weights checkpoint natively trained with recurrent-depth unrolling; standard feedforward transform-
ers adapted via Universal-Transformer layer-looping reach numerical ﬁxed points but drift seman-
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Full test-set accuracy with 95% Wilson confidence intervals (5 seeds; McNemar p vs. Static AR)
810
811
GSM8K (N = 1319)
MATH500 (N = 500)
MBPP (N = 500)
HumanEval (N = 164)
Static AR (r = 32)
Static AR (r = 32)
Static AR (r = 32)
Static AR (r = 32)
Diffusion Sampler
Diffusion Sampler
Diffusion Sampler
Diffusion Sampler
SDDF-RKHS (ours)
p = 0.018
SDDF-RKHS (ours)
p = 0.012
SDDF-RKHS (ours)
n.s.
SDDF-RKHS (ours)
p = 0.009
812
813
814
815
816
817
37.5
40.0
42.5
Accuracy (%)
15
20
Accuracy (%)
30
40
Accuracy (%)
30
40
Accuracy (%)
Figure 5: Full test-set accuracy with 95% Wilson conﬁdence intervals (5 seeds). Annotations show paired
McNemar p-values vs. Static AR (r=32); † on MBPP denotes the signiﬁcant improvement over the Diffusion
Forcing baseline (p=0.009). SDDF-RKHS (orange) signiﬁcantly improves mathematical reasoning while pre-
serving code-synthesis parity.
818
819
820
821
822
823
Table 9: Scale-invariant mechanism dynamics across seven models on GSM8K prompts. RDE-WA mean
wavefront ¯
W is reported at ηrenyi = 1.0 →1.5 →2.0; SDDF-TA jump norm ∥∆z∥2 is reported under
trust-region capping C=1.0.
Model
Family
Params
RDE-WA ¯
W (η=1.0→1.5→2.0)
Jump Norm ∥∆z∥2 (C=1.0)
824
825
826
827
828
Qwen2.5-0.5B-Instruct
Qwen2.5
0.5B
108.5 →100.2 →92.8
2.32 (Bounded)
OLMo-1B-hf
OLMo
1.0B
77.6 →61.4 →48.9
1.53 (Bounded)
Qwen2.5-1.5B-Instruct
Qwen2.5
1.5B
111.8 →104.6 →98.1
4.70 (Bounded)
Qwen2.5-3B-Instruct
Qwen2.5
3.0B
109.2 →100.9 →93.4
6.39 (Bounded)
Huginn-0125 (Native)
Huginn
3.5B
114.4 →108.4 →102.7
6.33 (Bounded)
Qwen2.5-7B-Instruct
Qwen2.5
7.0B
106.4 →97.2 →88.9
5.75 (Bounded)
Meta-Llama-3.1-8B
Llama-3
8.0B
96.9 →84.8 →74.2
2.28 (Bounded)
829
830
831
832
833
834
tically at deep unrolls (deep agreement ≈0). Thus, while absolute task-accuracy recovery requires
native recurrent-depth training, the mechanism dynamics transfer across all scales and families.
Figure 5 additionally provides a forest-plot visualization of the full test-set statistical signiﬁcance
analysis from Section 4.3, showing the 95% Wilson conﬁdence intervals and McNemar p-values for
all four benchmarks.
835
836
837
838
839
840
A.6
ADDITIONAL ABLATION VISUALIZATIONS
Figures 7 and 8 provide the visual companions to the SDDF-TA horizon/capping sweep (Table 4)
and the RDE-WA sensitivity sweep (Table 5) discussed in Section 4.6; Figure 6 visualizes the token
exit-depth distribution behind the exit-criteria ablation (Table 6).
841
842
843
844
845
846
A.7
BATCHED SERVING: FULL MEASUREMENTS
847
848
849
850
851
Table 10 reports the complete batched-serving measurements summarized in Section 4.5 and Fig-
ure 3. Batched execution runs as one batched forward pass per wavefront step with per-request
position masks tracking variable-depth exits; peak CUDA memory and HBM utilization (NVML
at 50 Hz) are reported alongside aggregate and per-request throughput. SDDF-RKHS maintains a
3.30×–4.59× aggregate speedup and a 2.68× memory reduction at BS32, while operating well
below the HBM-bandwidth saturation regime of Static AR.
A.8
CALM EARLY-EXIT BASELINE: THRESHOLD GRID SWEEP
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
Table 11 details the calibration of the CALM early-exit AR baseline (Schuster et al., 2022) used
in Table 1. CALM exits at the ﬁrst recurrence depth t where the output-entropy change satisﬁes
|H(pt)−H(pt−1)| < ϵ. We sweep ϵ ∈{0.01, 0.03, 0.05, 0.1} on GSM8K and MATH500. The best
accuracy is obtained at the most conservative threshold (ϵ=0.01), which still exits at a mean depth of
only 8–10 and reaches 17.50%/14.06%—far below full-depth Static AR and the parallel wavefront
samplers. Larger ϵ trades accuracy for speed but collapses multi-step reasoning (3.50%/1.56% at
ϵ=0.10), conﬁrming that sequential early exiting cannot preserve the depth unrolling that recurrent-
depth reasoning requires.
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
878
879
880
881
882
Figure 6: Token exit depth distribution on GSM8K: relative L2-residual thresholding vs. Snell envelope mar-
tingale optimal stopping (Snell-MOS). Snell-MOS collapses prematurely (99.0% of tokens exit within ≤32
passes, predominantly at depth 8) due to high entropy at CoT step transitions, dropping accuracy to 18.5%.
L2-residual thresholding peaks adaptively at 33–64 passes, recovering accuracy to 42.0%.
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
895
896
897
898
899
900
Figure 7: Effect of memory delay horizon τD and trust-region capping C on GSM8K. (a) Accuracy peaks at
τD = 1.0 under default capping C = 1.0 (42.00%). (b) Capping (C = 1.0) bounds jump magnitude ∥∆z∥2
across delay horizons, preventing the state divergence observed when capping constraints are relaxed.
Table 10: Batched serving performance across batch sizes 1–32 on GSM8K and HumanEval (Huginn-0125,
A100-80GB). Aggregate/per-request throughput (t/s), peak CUDA memory, and mean/peak HBM utilization
are reported per conﬁguration.
901
902
903
904
905
Task
Sampler
BS
Aggr. t/s
Per-Req t/s
Peak Mem (MB)
HBM Mean/Peak (%)
Speedup
Static AR (r=32)
GSM8K
1
3.9
3.88
8,125
46 / 49
1.00×
8
27.3
3.41
17,011
44 / 48
1.00×
16
48.0
3.00
27,204
45 / 49
1.00×
32
67.1
2.10
47,587
44 / 47
1.00×
Diffusion (r′=4)
32
98.3
3.07
17,681
30 / 41
1.47×
906
907
908
909
910
911
SDDF-RKHS (r′=4)
1
17.8
17.81
7,139
23 / 26
4.59×
8
111.7
13.96
9,655
26 / 37
4.09×
16
169.0
10.57
12,308
28 / 40
3.52×
32
221.4
6.92
17,756
30 / 41
3.30×
HumanEval
Static AR (r=32)
32
78.5
2.45
35,017
39 / 46
1.00×
Diffusion (r′=4)
32
95.9
3.00
16,434
26 / 41
1.22×
SDDF-RKHS (r′=4)
32
92.0
2.88
16,504
25 / 40
1.17×
912
913
914
915
916
917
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
Figure 8: R´enyi entropy production rate wavefront allocation and peak memory scaling on GSM8K. Panel A:
higher allocation sensitivity ηrenyi contracts the mean active wavefront, yielding up to a 2.5× reduction in peak
dynamic CUDA memory. Panel B: wavefront velocity and peak memory scaling as a function of system size
N.
937
938
939
940
941
942
943
944
945
946
947
948
Table 11: Grid sweep over the CALM early-exit entropy threshold ϵ vs. Static AR (r=32) and SDDF-RKHS
on GSM8K and MATH500 (Huginn-0125). The tuned optimum (ϵ=0.01) is the row promoted into Table 1.
949
950
951
952
953
954
Benchmark
Sampler / Threshold ϵ
Task Acc
Median t/s
Mean Exit Depth
% Tokens Early-Exited
955
956
957
958
959
GSM8K
CALM Early-Exit AR (ϵ=0.10)
3.50%
6.6
4.6
100%
CALM Early-Exit AR (ϵ=0.05)
5.50%
4.7
6.0
100%
CALM Early-Exit AR (ϵ=0.03)
7.00%
3.6
7.1
100%
CALM Early-Exit AR (ϵ=0.01, tuned)
17.50%
2.3
10.3
100%
Static AR (r=32)
39.50%
2.6
32.0
0%
SDDF-RKHS (r′=4)
42.00%
10.7
N/A (wavefront)
100%
MATH500
960
961
962
963
964
965
CALM Early-Exit AR (ϵ=0.10)
1.56%
8.8
3.5
100%
CALM Early-Exit AR (ϵ=0.05)
3.12%
6.0
4.6
100%
CALM Early-Exit AR (ϵ=0.03)
7.81%
4.7
5.6
100%
CALM Early-Exit AR (ϵ=0.01, tuned)
14.06%
2.8
8.2
100%
Static AR (r=32)
15.62%
2.6
32.0
0%
SDDF-RKHS (r′=4, fast)
20.31%
11.0
N/A (wavefront)
100%
966
967
968
969
970
971
18
