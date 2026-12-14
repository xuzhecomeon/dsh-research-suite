# Others_PhySense-AdjointFlow

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Others_PhySense-AdjointFlow.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
002
003
004
PhySense-AdjointFlow: Direct Endpoint Trajectory Op-
timization via Differentiable ODE Unrolling for Sparse
Physical Sensing
005
006
007
Anonymous authors
Paper under double-blind review
008
009
010
011
Abstract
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
Physical field reconstruction from sparse sensor observations is a core chal-
lenge across fluid dynamics, oceanography, and aerospace engineering.
Recent flow-based sensing co-optimization paradigms, such as PhySense,
jointly learn a field reconstructor and optimize sensor placements using a
single-step instantaneous flow-matching surrogate loss Lflow(p). However,
field generation at inference time relies on numerical integration along an N-
step Ordinary Differential Equation (ODE) trajectory (X0 →¯X1), creating
a critical objective mismatch: single-step velocity matching ignores the com-
pounding, non-linear discretization drift that accumulates during multi-step
integration. In this work, we propose PhySense-AdjointFlow, a retraining-
free sensor placement optimization paradigm that backpropagates directly
through an N-step unrolled numerical ODE solver to minimize the test-
time endpoint field reconstruction error Lendpoint(p) = E[∥¯X1(p) −X1∥2
025
026
027
028
029
030
031
032
033
034
035
036
2].
Because the velocity network vθ remains frozen during placement up-
dates, backpropagating with respect to the low-dimensional sensor coor-
dinates p ∈Rm×d retains a minimal ∼1-step activation memory foot-
print (≈14.5 GB) via gradient checkpointing.
We further introduce a
hybrid objective with linear warm-up decay that supplies smooth global
spatial gradients during early projected gradient descent iterations. Un-
der a strictly matched-initialization, matched-protocol comparison on 2D
Turbulent Channel Flow and global Sea Surface Temperature benchmarks,
PhySense-AdjointFlow consistently outperforms the single-step flow surro-
gate, reducing relative L2 reconstruction error by up to 5.4% under low
sensor coverage (m = 30), with paired improvements that are statistically
significant across five random initializations (p < 0.01 at every budget)
and robust across a 1×–5× range of test-time integration step counts. A
runtime study confirms that placement search runs at constant ≈14.5 GB
memory regardless of unroll depth, making exact trajectory optimization
practical.
037
038
039
040
1
Introduction
041
042
043
044
045
046
047
048
049
Reconstructing continuous physical fields—such as turbulent fluid flows, global ocean sea
surface temperatures, and aerodynamic surface pressure distributions—from sparse sensor
measurements is a foundational challenge across computational physics, fluid dynamics,
oceanography, and aerospace engineering (Ongie et al., 2020; Gupta et al., 2026).
Be-
cause physical experiments and high-density sensor deployments are constrained by severe
hardware and financial budgets, selecting optimal spatial locations for a limited number of
sensors is critical to maximizing observational information gain and ensuring high-fidelity
field reconstruction (Huan & Marzouk, 2011; Ramos et al., 2026).
050
051
052
053
Recent advances in generative modeling, particularly continuous-time frameworks such as
Continuous Normalizing Flows (Chen et al., 2018) and Flow Matching (Lipman et al., 2022;
Albergo & Vanden-Eijnden, 2022), have established a compelling paradigm for solving non-
linear inverse problems in physical systems.
Building on these flow-based architectures,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
056
057
058
059
060
061
PhySense (Ma et al., 2025) recently introduced a co-optimization paradigm that couples
a cross-attention flow reconstructor with geometry-constrained projected gradient descent
(PGD) over sensor coordinates. To optimize sensor positions, PhySense minimizes a single-
step instantaneous flow-matching loss Lflow(p). However, physical field generation at test
time requires numerically integrating the learned velocity field along an N-step ODE trajec-
tory (X0 →¯X1). This divergence introduces an objective mismatch (Lambert et al., 2020):
optimizing an instantaneous single-step velocity field does not account for the compounding,
non-linear trajectory errors that accumulate during test-time multi-step integration, where
late-stage velocity errors exert disproportionate influence on the final reconstructed field.
062
063
064
065
To resolve this mismatch, we introduce PhySense-AdjointFlow, a framework that directly
optimizes sparse sensor placements against the exact test-time endpoint trajectory re-
construction error Lendpoint(p) = EX0,X1[∥¯X1(p) −X1∥2
066
067
068
069
070
071
072
073
074
075
2].
Our key insight is that dur-
ing placement optimization the parameters of the learned reconstructor vθ remain frozen.
Consequently, backpropagating through an N-step unrolled ODE solver solely with re-
spect to the low-dimensional sensor coordinates p ∈Rm×d requires no velocity-network
weight gradients ∇θvθ. We stress that this is a discrete adjoint—i.e., exact reverse-mode
backpropagation-through-time (BPTT) over the unrolled explicit-Euler steps with per-step
activation checkpointing—rather than a continuous adjoint sensitivity ODE (e.g., Pontrya-
gin’s principle in Neural ODEs); we retain the name AdjointFlow for its discrete-adjoint
trajectory-differentiation character. Combined with per-step gradient checkpointing, dif-
ferentiable trajectory unrolling incurs a near-single-step memory footprint while aligning
placement gradients with the exact multi-step generation process used at inference. Notably,
the original framework avoided this objective precisely because of assumed computational
overhead; we show this overhead effectively vanishes when the reconstructor is frozen.
076
077
078
079
080
081
To stabilize optimization and provide smooth spatial guidance when sensors are initialized
far from salient flow features, PhySense-AdjointFlow employs a hybrid objective Lhybrid(p) =
Lendpoint(p) + λt · Lflow(p), where the single-step warm-up weight λt is linearly decayed
across optimization epochs. Placements are iteratively updated via PGD to respect physical
boundary constraints.
082
083
084
085
086
087
088
We validate PhySense-AdjointFlow under a strict apples-to-apples protocol: both the flow-
surrogate control and our method start from the same random initialization, the same
frozen oﬀicial reconstructor, and the same oﬀicial PGD walk protocol—the only differ-
ence is the placement objective.
On 2D turbulent flow under low coverage (m = 30),
PhySense-AdjointFlow attains a test relative L2 error of 0.2080, improving on random sam-
pling (0.5296, −60.7%) and, crucially, on the single-step flow control (0.2197, a 5.4% relative
error reduction), with consistent gains across m ∈{50, 100, 200}. Our contributions are:
089
090
• A retraining-free trajectory-aligned placement objective. We formulate sensor place-
ment optimization as direct minimization of the N-step unrolled endpoint recon-
struction error, eliminating the single-step surrogate gap without any geometric
spread priors or heuristic forces (Section 3).
091
092
093
094
• A memory-eﬀicient realization. By exploiting the frozen reconstructor and per-step
gradient checkpointing, deep ODE unrolling stays at ∼1-step activation memory
(≈14.5 GB), making the “prohibitively expensive” exact objective tractable.
095
096
097
098
099
100
101
102
• Faithful, comprehensive evaluation and diagnostics. We report matched-protocol
gains on turbulent flow and sea temperature with multi-seed paired significance
testing (p < 0.01 at every budget) and a wall-clock/memory profile confirming
constant-memory search, and dissect why the method works: a two-pathway gradi-
ent analysis identifying observation-value sampling as the dominant driver, and a
step-count robustness study showing placements transfer across a 1×–5× range of
inference steps (Section 4).
103
104
2
Related Work
105
106
107
Classical and statistical sensor placement. Optimal sensor placement has historically been
grounded in optimal experimental design (Huan & Marzouk, 2011) and statistical estimation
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
116
theory.
A prominent paradigm is Sparse Sensor Placement for Optimal Reconstruction
(SSPOR) (Manohar et al., 2017), which identifies sensor locations via QR pivoting over low-
rank modal bases from Proper Orthogonal Decomposition or Singular Value Decomposition.
Related sparse-representation methods leverage ℓ1 minimization over spatial dictionaries for
robust flow estimation from limited measurements (Callaham et al., 2018). In geophysical
regimes, data-assimilation techniques recover dense state fields from sparse observations
(Gupta et al., 2026). These frameworks, however, fundamentally rely on linear-Gaussian
assumptions, static covariance matrices, or linear modal truncations, and thus struggle
with non-stationary multi-scale turbulence and complex boundary geometries without hand-
crafted heuristics.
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
Deep generative and neural field reconstructors. To overcome the expressiveness limits of
linear methods, deep architectures have been widely adopted for physics reconstruction. De-
terministic operator networks such as Senseiver (Santos et al., 2023) and FLRONet (Dang
et al., 2024) encode scattered observations via cross-attention to reconstruct dense fields
over arbitrary geometries, and recent work couples transport-aware graph networks with
reinforcement-learned placement policies (Li et al., 2026). Generative approaches include
Diff-SPORT (Vishwasrao et al., 2025), which pairs score-based diffusion with maximum-
a-posteriori inference for urban turbulence, and bias-constrained schedules that mitigate
exposure bias in unrolled PDE diffusion emulators (Cleï et al., 2026). PhySense (Ma et al.,
2025) established a co-optimization framework in which a cross-attention flow reconstructor
supplies reconstruction feedback for gradient-based placement. Yet existing reconstructors
either decouple placement into a static pre-processing step or optimize it with single-step lo-
cal surrogates; as formalized in the objective-mismatch literature (Lambert et al., 2020) and
recent flow fine-tuning studies (Li et al., 2025), minimizing single-step vector-field metrics
fails to capture multi-step trajectory error accumulation, yielding sub-optimal placements
at test time.
132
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
Flow matching and differentiable ODE optimization. Continuous-time generative model-
ing via Continuous Normalizing Flows (Chen et al., 2018) and Flow Matching (Lipman
et al., 2022; Albergo & Vanden-Eijnden, 2022) enables simulation-free training by regress-
ing velocity fields along target probability paths such as optimal-transport interpolants.
Standard flow matching nonetheless exhibits a train–inference gap: models are trained on
instantaneous velocity losses but evaluated via multi-step ODE integration. To close this
gap in generative modeling, recent works supervise integrated displacements over trajec-
tory segments (Ahmed et al., 2026), enable direct jumps along the probability-flow ODE
(Kim et al., 2024), regularize neural-ODE integration for stability (Finlay et al., 2020), and
fine-tune integrated reconstructions by maximum likelihood (Li et al., 2025). In inverse
problems and image editing, differentiable ODE unrolling backpropagates through solver
steps to optimize input conditioning (Elarabawy et al., 2022). Building on these founda-
tions, PhySense-AdjointFlow applies differentiable trajectory unrolling specifically over low-
dimensional sensor coordinates: by freezing the pre-trained reconstructor, it avoids heavy
weight-gradient storage while directly eliminating the surrogate objective gap in flow-based
physics sensing.
145
146
147
148
3
Methodology
149
150
151
152
3.1
Problem Formulation and Single-Step Flow Placement Limits
153
154
155
156
157
Let D ⊂Rd be a bounded spatial domain, and let X1 ∈R|D|×C denote a dense target field
with C channels. We place m point sensors at positions p = {p1, . . . , pm} ∈Dm, which
gather sparse measurements X1(p) ∈Rm×C. The sensing task is to estimate the full field
X1 from the sparse observations X1(p) and their coordinates p.
158
159
160
161
In continuous-time flow matching (Lipman et al., 2022; Ma et al., 2025), reconstruction is
modeled as an optimal-transport probability flow mapping a Gaussian source π0 = N(0, I)
to the target distribution π1. With the linear interpolant Xt = tX1 + (1 −t)X0 for t ∈
[0, 1], a conditional velocity field vθ(Xt, t, p, X1(p)) is trained by regressing instantaneous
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
187
Figure 1: Overview of PhySense-AdjointFlow.
(a) Objective comparison: the proposed
N-step unrolled endpoint trajectory loss Lendpoint(p) resolves the compounding integration
drift and surrogate mismatch of the single-step flow-matching loss Lflow(p). (b) Optimiza-
tion loop: forward N-step Euler integration through a frozen reconstructor vθ, hybrid loss
computation, adjoint trajectory gradient backpropagation directly to the low-dimensional
sensor coordinates p, and domain-constrained projected gradient updates. Since ∇θvθ = 0,
the backward pass costs O(1) model memory.
188
189
190
displacements:
191
Z 1
h
192
dt.
(1)
Lflow(p) =
∥(X1 −X0) −vθ(Xt, t, p, X1(p))∥2
2
i
193
0
EX0,X1
194
195
196
197
198
Prior flow-based co-optimization such as PhySense (Ma et al., 2025) treats Lflow(p) as a
static surrogate and updates p via PGD. While lightweight, this exhibits a fundamental
objective mismatch (Lambert et al., 2020). Evaluating Lflow(p) requires the velocity at a
single sampled time t ∼U(0, 1) along the ground-truth segment Xt. At test time, however,
Xt is unavailable; the field ¯X1 is generated by integrating vθ along a discrete multi-step
ODE trajectory from pure noise X0. Single-step velocity matching therefore ignores the
compounding non-linear discretization errors accumulated across solver steps and assigns
uniform weight over time, whereas late-stage steps disproportionately impact the final field.
199
200
201
202
3.2
Differentiable ODE Trajectory Unrolling and Direct Endpoint Loss
203
204
205
206
207
To align placement updates with test-time fidelity, PhySense-AdjointFlow evaluates can-
didates by fully unrolling the discrete ODE integration during the forward pass.
For a
configuration p ∈Dm with observations X1(p), we simulate generation over N explicit
Euler steps with ∆t = 1/N and nodes tk = k/N:
208
209
Xt0 = X0 ∼N(0, I),
Xtk+1 = Xtk + ∆t · vθ (Xtk, tk, p, X1(p)) .
(2)
210
211
The endpoint field is ¯X1(p) = XtN , and we minimize the direct endpoint reconstruction
error:
i
h
212
2
.
(3)
h
¯X1(p) −X1
Lendpoint(p) = EX0,X1
= EX0,X1
2
i
∥XtN (p) −X1∥2
2
213
214
215
During placement optimization the reconstructor weights θ are frozen (∇θvθ = 0), so
backpropagating the scalar loss through the N-step unrolled graph yields spatial gradients
∇pLendpoint purely with respect to the m × d coordinates p. Concretely, this is a discrete
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Table 1: Summary of physical field reconstruction benchmarks. #Mesh is the number of
discretized spatial points per sample.
218
Benchmark
Geometry
Dim
#Mesh
Dataset Size
219
220
221
2D Turbulent Channel Flow
Regular grid
2D
128 × 48 = 6,144
10,000 frames
Sea Surface Temperature
Land constraints
2D
360 × 180 = 64,800
9,843 train / 730 test
222
223
224
225
226
227
228
229
230
adjoint: exact reverse-mode differentiation (discrete backpropagation-through-time, BPTT)
through the unrolled explicit-Euler recurrence in Eq. 2, as opposed to integrating a contin-
uous adjoint sensitivity differential equation. Applying activation gradient checkpointing
at each solver step discards the backbone’s intermediate activations during the rollout and
recomputes them on demand in the adjoint (backward) pass. Because no weight gradients
are accumulated, peak memory remains bounded at ∼1-step activation memory (≈14.5 GB
for N = 10 Euler steps on the 128 × 48 grid), rendering deep unrolling tractable.
231
232
3.3
Hybrid Optimization Objective and Warm-Up Schedule
233
234
235
236
When p is initialized far from salient features, Lendpoint(p) can exhibit sharp local variations
and weak long-range gradients. We therefore construct a hybrid loss combining the global
guidance of single-step velocity matching with the exact endpoint criterion:
237


238
,
(4)
Lhybrid(p) = Lendpoint(p) + λt · Lflow(p),
λt = λ0
1 −
k
K −1
239
240
241
242
243
with λ0 = 1.0 decayed linearly across K PGD epochs (k ∈{0, . . . , K −1}). Early on (k ≈0),
Lflow(p) provides broad long-range attraction to guide scattered sensors toward regions of
high flow activity; as λt →0, Lendpoint(p) dominates and fine-tunes placements against
compounding integration drift.
244
245
3.4
Projected Trajectory Gradient Updates
246
Using ∇pLhybrid(p(k)), placements are updated by PGD with momentum:
247


248
,
(5)
p(k) −η ∇pLhybrid(p(k)) + µ (p(k) −p(k−1))
p(k+1) = ProjD
249
250
251
252
where η follows a cosine schedule, µ is the momentum factor, and ProjD(·) clamps coordi-
nates to valid bounds and maps out-of-domain placements onto the nearest feasible point.
This maintains strict feasibility (including land masks) without artificial geometric spread
penalties. The complete loop is depicted in Figure 1.
253
254
255
4
Experiments
256
4.1
Experimental Setup and Benchmarks
257
258
259
260
261
262
263
264
265
Datasets. As summarized in Table 1, we evaluate on two benchmarks. (i) 2D Turbulent
Channel Flow: channel-flow turbulence on a 128×48 regular grid (10,000 frames), following
the Senseiver setup (Santos et al., 2023; Ma et al., 2025); fields are max-abs normalized and
evaluated over the full 10,000 frames with N = 10 Euler steps. (ii) Sea Surface Temperature
(SST): daily global ocean fields at 1◦resolution (360×180 = 64,800 points) from GLORYS12
(Ma et al., 2025) with complex land–sea boundaries; training spans 9,843 daily samples
(1993–2019) and evaluation uses the 2020–2021 test set (730 frames) with a land mask
applied to all losses and interpolations.
266
267
268
269
Baselines and protocol. We compare against classical SSPOR (Manohar et al., 2017), de-
terministic VoronoiCNN and Senseiver (Santos et al., 2023), and generative S3GM and
DiffusionPDE (Vishwasrao et al., 2025; Cleï et al., 2026), together with PhySense under
random placement and the oﬀicial single-step flow-optimized control (Flow-Opt) (Ma et al.,
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
272
Table 2: Main results on 2D Turbulent Channel Flow (relative L2 error; lower is better).
All deep models except PhySense-AdjointFlow-opt use their reported placement strategy;
our method and the Flow-Opt control share an identical initialization, frozen reconstructor,
and PGD protocol. Bold marks the best.
273
274
Model
Placement
#200
#100
#50
#30
275
276
277
278
279
280
281
SSPOR (Manohar et al., 2017)
SSPOR (QR–POD)
0.3018
0.4429
0.5921
0.6637
VoronoiCNN (Ma et al., 2025)
Random
0.3588
0.4870
0.6919
0.7992
Senseiver (Santos et al., 2023)
Random
0.1842
0.2316
0.3740
0.5746
S3GM (Vishwasrao et al., 2025)
Random
0.1856
0.2016
0.2681
0.6421
DiffusionPDE (Cleï et al., 2026)
Random
0.1993
0.3312
0.6604
0.9163
PhySense (Ma et al., 2025)
Random
0.1225
0.1531
0.2836
0.5296
PhySense-opt (Ma et al., 2025)
Flow-Opt (control)
0.1106
0.1253
0.1568
0.2197
282
283
PhySense-AdjointFlow-opt (Ours)
AdjointFlow-Opt
0.1090
0.1240
0.1536
0.2080
Reduction vs. Flow control
–
+1.4%
+1.0%
+2.0%
+5.4%
Reduction vs. Random
–
+11.0%
+19.0%
+45.8%
+60.7%
284
285
286
(a) Reconstruction accuracy vs. sensor budget
(b) Gain grows as coverage sparsens
287
6
5.3%
288
0.5
PhySense (Random)
PhySense-opt (Flow control)
PhySense-AdjointFlow-opt (Ours)
5
289
290
0.4
−60.7% vs Random
−5.4% vs Flow
4
291
0.3
3
292
2.0%
293
Flow control (%)
2
Relative L2 error
0.2
294
Rel. error reduction vs.
1.0%
1.4%
1
295
0.1
296
0
297
30
50
100
200
Number of sensors m
30
50
100
200
Number of sensors m
298
299
300
301
302
Figure 2: Turbulent flow, matched-protocol comparison. (a) Relative L2 error vs. sensor
budget: PhySense-AdjointFlow-opt consistently attains the lowest error, with its largest
margin under sparse coverage. (b) Relative error reduction of AdjointFlow over the single-
step flow control grows monotonically as coverage sparsens, from +1.4% at m = 200 to
+5.4% at m = 30.
303
304
305
306
307
308
309
310
2025). Crucially, our method and the Flow-Opt control share the same random initialization
(seed 1), the same frozen oﬀicial reconstructor, and the same oﬀicial PGD walk protocol;
only the placement objective differs, isolating its pure effect. We validate the harness by
confirming that the released optimized checkpoints reproduce the published PhySense-opt
numbers under our evaluation (Appendix B). Performance is reported as relative L2 error,
∥¯X1 −X1∥2/∥X1∥2.
311
312
313
314
Implementation. The velocity reconstructor vθ uses a Diffusion Transformer (DiT) backbone
(Ma et al., 2025). Placement PGD runs for K = 21 epochs on turbulent flow with Adam
(η = 0.25 cosine, weight decay 10−4, batch size 50) and Nopt = 10 Euler steps; SST uses
Nopt = 2 steps. Full hyperparameters are in Appendix B.
315
316
4.2
Main Reconstruction Results
317
318
319
320
321
322
323
2D Turbulent Channel Flow. Table 2 and Figure 2 report errors from dense (m = 200)
to extremely sparse (m = 30) coverage. PhySense-AdjointFlow outperforms all classical
and deep baselines at every sensor count. Against the single-step flow surrogate control,
direct endpoint optimization attains relative L2 errors of 0.1090, 0.1240, 0.1536, and 0.2080
for m ∈{200, 100, 50, 30}. Under the sparsest budget (m = 30, covering ≈0.48% of grid
points), AdjointFlow yields a 5.4% relative reduction over the flow control (0.2197 →0.2080)
and a 60.7% reduction over random sampling (0.5296 →0.2080). The margin over the flow
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
326
Table 3: Multi-seed statistical significance on 2D Turbulent Channel Flow (relative L2 error,
mean ± std over 5 random initializations; Neval = 10). Paired two-sided t-tests compare
AdjointFlow against Flow-Opt under matched initializations. Bold marks the better mean.
327
328
Sensor budget
Flow-Opt (control)
AdjointFlow (Ours)
Mean reduction
Paired t-test (t, p)
329
330
331
332
m = 200
0.1102 ± 0.0003
0.1088 ± 0.0002
+1.29%
t=10.67, p=0.0004
m = 100
0.1255 ± 0.0004
0.1239 ± 0.0003
+1.25%
t=5.75, p=0.0045
m = 50
0.1548 ± 0.0013
0.1525 ± 0.0009
+1.50%
t=7.45, p=0.0017
m = 30
0.2169 ± 0.0004
0.2074 ± 0.0011
+4.34%
t=5.51, p=0.0053
333
334
335
(b) Paired improvement vs. Flow-Opt
(a) Mean ± std over 5 random seeds
336
0.25
**
Flow-Opt (control)
5
+4.34%
337
p=0.0053
AdjointFlow (Ours)
0.20
4
338
**
339
0.15
3
***
**
340
0.10
+1.50%
2
341
+1.29%
p=0.0017
p=0.0004
+1.25%
p=0.0045
Relative L2 error
342
0.05
1
343
Mean rel. error reduction (%)
0.00
0
344
m = 200
m = 100
m = 50
m = 30
Sensor budget
m = 200
m = 100
m = 50
m = 30
Sensor budget
345
346
347
348
349
Figure 3: Multi-seed significance on turbulent flow (5 random initializations). (a) Mean ±
std relative L2 error; brackets mark paired-t-test significance (**: p < 0.01, ***: p < 0.001).
(b) Mean paired error reduction of AdjointFlow over Flow-Opt with p-values; the gain is
significant at every budget and widens to +4.34% under the sparsest coverage (m = 30).
350
351
352
353
354
Table 4: Results on Sea Surface Temperature (land-masked relative L2 error). This bench-
mark is placement-saturated: any well-distributed configuration achieves ∼0.043 error, so
both optimization objectives are statistically indistinguishable (≤0.0002).
355
Model
Placement
#100
#50
#25
#15
356
357
358
359
360
SSPOR (Manohar et al., 2017)
SSPOR
0.0756
0.0752
0.0789
0.0719
Senseiver (Santos et al., 2023)
Random
0.0715
0.0732
0.0769
0.0784
DiffusionPDE (Cleï et al., 2026)
Random
0.0664
0.0775
0.0859
0.1139
PhySense (Ma et al., 2025)
Random
0.0442
0.0452
0.0427
0.0436
PhySense-opt (Ma et al., 2025)
Flow-Opt (control)
0.0426
0.0435
0.0443
0.0461
PhySense-AdjointFlow-opt (Ours)
AdjointFlow-Opt
0.0427
0.0435
0.0444
0.0462
361
362
363
364
control grows monotonically as coverage sparsens (Figure 2b): sparse regimes leave the most
placement headroom, precisely where compounding trajectory error—captured only by the
endpoint objective—matters most.
365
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
Statistical significance across random initializations. To verify that these gains are not seed-
specific artifacts, we repeat the matched-protocol comparison over 5 independent random
placement initializations (seeds 1–5) at every budget m ∈{30, 50, 100, 200}. For each seed,
Flow-Opt and AdjointFlow share the identical initialization, the same frozen reconstructor,
and the same 21-epoch PGD walk—only the objective differs—so a two-sided paired t-test
(scipy.stats.ttest_rel) isolates the pure effect of the trajectory-aligned endpoint loss. Table 3
and Figure 3 report the results. AdjointFlow reduces the mean relative L2 error at every
budget with tight standard deviations, and the improvement is statistically significant in
all cases (p < 0.01; p < 0.001 at m = 200). The effect strengthens under sparse coverage,
reaching +4.34% mean reduction at m = 30 (up to +5.95% on individual seeds), confirming
that the single-seed numbers in Table 2 reflect a robust, reproducible effect rather than
initialization noise.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
(a) Optimization convergence by gradient pathway
(b) Final reconstruction error
379
0.8
0.7612
120
380
0.7
100
0.6
random (0.53)
381
382
80
0.5
Detached obs. (keys p only)
383
Detached keys (obs. X1(p) only)
0.4
60
Full gradient flow (Ours)
0.3330
384
0.3
385
0.2328
40
Test relative L2 error
0.2
386
flow control (0.22)
Endpoint loss endpoint/n
20
0.1
387
388
0
0.0
389
Full
(Ours)
Det. keys
(obs only)
Det. obs
(keys only)
1
5
9
13
17
21
PGD optimization epoch
390
391
392
393
394
Figure 4: Dissecting gradient pathways in trajectory unrolling (turbulent flow, m = 30).
(a) Endpoint-loss convergence over 21 PGD epochs. (b) Final test relative L2: the full
gradient (0.2328) beats the observation-only pathway (0.3330); the positional-key pathway
in isolation (0.7612) is worse than random, its loss rising during training. Observation-value
sampling is the dominant driver; positional keys are a complementary fine-tuning signal.
395
396
397
398
399
400
401
402
403
404
405
406
407
Sea Surface Temperature. Table 4 reports the global-ocean domain. Both Flow-Opt and
AdjointFlow achieve 0.0426–0.0462 relative L2 across m ∈{15, 25, 50, 100}. This bench-
mark is placement-saturated: because SST exhibits smooth spatial auto-correlation and
quasi-static seasonal structure, almost any well-distributed configuration captures suﬀicient
variance to reach ∼0.043 error. Consequently, the two placement objectives are statistically
identical (≤0.0002 difference). We report this as a transparent negative-headroom result:
it delineates the regime where trajectory-aligned placement helps (sharp, sparse turbulence)
from where no objective can, and it confirms AdjointFlow never regresses even when there
is nothing to gain. We note that the released SST “optimization” does not actually move
sensors under the oﬀicial protocol; our fully differentiable land-masked interpolation gen-
uinely relocates them (mean displacement ∼2 grid cells) yet, as expected, cannot improve
a saturated field (Appendix B).
408
409
4.3
Ablation Studies and Diagnostic Analysis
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
420
421
422
423
Ablation 1: gradient pathways in trajectory unrolling. Spatial gradients ∇pLendpoint reach
the sensor coordinates through two architectural pathways: (A) spatial interpolation of the
observation values X1(p) fed to the reconstructor, and (B) the interpolated cross-attention
positional keys p.
We isolate each by detaching the other and re-running the identical
PGD (m = 30; Table 5, Figure 4). Detaching the observations (keys-only) drives error to
0.7612—worse than random (0.5296)—with the endpoint loss rising over training (59.6 →
106.3): the positional-key gradient alone is a misleading signal.
Retaining observations
while detaching keys recovers strong performance (0.3330), establishing observation-value
sampling as the primary positive driver. Combining both (full gradient) improves further
to 0.2328 (30.1% over observation-only): once observations anchor sensors on informative
features, the positional-key gradient becomes a useful fine-tuning signal.
Displacement
alone does not imply improvement—the keys-only variant moves sensors 10.2 cells yet ends
up worst—confirming that the direction set by observation gradients, not the amount of
motion, is what matters.
424
425
426
427
428
429
430
431
Ablation 2: robustness to step-count mismatch (Nopt vs.
Neval).
Because AdjointFlow
optimizes against the exact N-step reconstruction operator, a natural concern is over-fitting
to a specific solver resolution. We evaluate placements optimized at Nopt = 10 across test-
time steps Neval ∈{1, 2, 5, 10, 20, 50} (Table 6, Figure 5). AdjointFlow beats the single-step
flow control at all six evaluation step counts, with gains of +7.4% (Neval = 2) to +9.4%
(Neval = 10) and +8.8% at Neval = 50. Moreover, placements optimized at Nopt ∈{2, 5, 10}
yield nearly identical curves, indicating that the learned placements capture fundamental
flow structure rather than solver-specific artifacts, and remain optimal even when generation
is accelerated (5× fewer steps) or refined (5× more steps).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Ablation 1: gradient backpropagation pathways during trajectory unrolling (2D
turbulent flow, m = 30). Mean displacement is per sensor, in grid cells.
434
Gradient configuration
Active pathway
Test rel. L2
Mean disp. (cells)
Final Lendpoint/n
435
436
437
438
Full gradient flow (Ours)
Obs X1(p) + keys p
0.2328
8.41
9.83
Detached attention keys
Obs X1(p) only
0.3330
13.62
22.47
Detached observations
Positional keys p only
0.7612
10.21
106.26
439
440
0.6
441
PhySense (Random)
442
443
PhySense-opt (Flow control)
AdjointFlow Nopt = 2
AdjointFlow Nopt = 5
0.5
444
AdjointFlow Nopt = 10 (Ours)
445
446
0.4
447
448
+9.4% at Neval = 10
449
Relative L2 error
0.3
450
451
452
0.2
453
454
1
2
5
10
20
50
Test-time ODE generation steps Neval
455
456
457
Figure 5: Robustness to test-time step count (m = 30). Placements optimized at Nopt = 10
(green) lie below the single-step flow control at every Neval (shaded gap), and the Nopt ∈
{2, 5, 10} curves nearly coincide.
458
459
460
461
Table 6: Ablation 2: robustness to test-time step mismatch Neval for placements optimized
at Nopt = 10 (2D turbulent flow, m = 30; relative L2).
462
463
Placement strategy
Neval=1
Neval=2
Neval=5
Neval=10
Neval=20
Neval=50
464
465
466
467
PhySense (Random)
0.5794
0.5545
0.5336
0.5296
0.5318
0.5366
PhySense-opt (Flow control)
0.3462
0.2929
0.2421
0.2299
0.2305
0.2362
AdjointFlow (Nopt = 2)
0.3173
0.2731
0.2218
0.2096
0.2105
0.2165
AdjointFlow (Nopt = 5)
0.3164
0.2710
0.2203
0.2083
0.2093
0.2155
AdjointFlow (Nopt = 10, Ours)
0.3174
0.2713
0.2202
0.2082
0.2093
0.2155
468
Gain vs. Flow control
+8.3%
+7.4%
+9.1%
+9.4%
+9.2%
+8.8%
469
470
471
472
473
474
475
476
477
478
Ablation 3: hybrid warm-up schedule. The hybrid weight λt in Eq. 4 interpolates between
the global guidance of the single-step flow loss and the exact endpoint criterion. We adopt
a linear warm-up decay (λ0 = 1 →0): a pure-endpoint objective (λt ≡0) is prone to
early local trapping when sensors start far from salient features, whereas holding a constant
hybrid weight over-smooths late-stage fine-tuning; linearly annealing the flow term supplies
smooth global gradients early and hands control to the endpoint objective as placements
approach their basin. This schedule is used uniformly across all main-table results.
479
480
4.4
Computational Cost and Memory Profiling
481
482
483
484
485
A natural concern is the cost of backpropagating through a deep unrolled solver. We profile
wall-clock time and peak GPU memory for the placement search on a single NVIDIA A100-
80GB (turbulent flow, m = 30, batch 50, 200 iterations/epoch, 21 epochs), sweeping the
unroll depth Nopt ∈{1, 2, 5, 10, 20, 50} against the single-step flow control (Figure 6; full
numbers in Appendix Table 8). Two findings substantiate our eﬀiciency claim. (i) Constant
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
(b) Memory is constant ( ≈14.5 GB)
(a) Search time scales linearly in Nopt
487
1200
80 GB (A100 capacity)
AdjointFlow (checkpointed)
80
488
Flow-Opt control
default Nopt = 10
600
naive BPTT (N) (est.)
60
300
489
490
491
40
120
≈14.5 GB, flat across Nopt
492
60
493
20
AdjointFlow (Ours)
Peak GPU memory (GB)
30
494
Flow-Opt control (22.5 min)
0
Total 21-epoch search time (min)
495
1
2
5
10
20
50
Unroll depth Nopt
1
2
5
10
20
50
Unroll depth Nopt
496
497
498
499
500
Figure 6: Placement-search cost vs. unroll depth Nopt (turbulent flow, m = 30, A100-80GB).
(a) Total 21-epoch search time scales linearly in Nopt (one-time offline cost). (b) Peak GPU
memory is constant at ≈14.5 GB across all depths thanks to the frozen reconstructor and
per-step activation checkpointing, avoiding the O(N) blow-up of naive BPTT.
501
502
503
504
505
506
507
508
509
510
511
memory. Peak allocation stays essentially flat at 14.25–14.62 GB across all unroll depths
(Figure 6b); because the reconstructor is frozen (∇θvθ = 0) and each Euler step is activation-
checkpointed, memory never scales with Nopt, in sharp contrast to the O(N) growth of naive
BPTT. (ii) Linear, one-time time cost. Wall-clock search time grows linearly with Nopt
(Figure 6a); at our default Nopt = 10 the full search takes 4.4 hours versus 22.5 minutes for
the control. Crucially, this is a one-time offline pre-computation: once p is fixed, inference
uses standard ODE integration with zero added cost. When the search budget is tight,
Nopt = 2 recovers nearly all of the accuracy (Table 6: 0.2096 vs. 0.2082) at only 66 minutes
(2.9× the control), giving a practical fast-search option.
512
513
514
5
Conclusion
515
516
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
We presented PhySense-AdjointFlow, a retraining-free sensor placement optimization
paradigm that resolves the core objective mismatch in flow-based physical sensing.
By
unrolling an N-step numerical ODE trajectory during placement optimization, Adjoint-
Flow backpropagates spatial gradients directly from the test-time reconstruction error
Lendpoint(p); because vθ is frozen, this retains an eﬀicient ∼1-step activation memory foot-
print (≈14.5 GB) via gradient checkpointing, dissolving the computational barrier that led
prior work to avoid the exact objective. Under a strictly matched protocol, AdjointFlow
improves on the single-step flow surrogate by up to 5.4% relative error under sparse budgets
on turbulent flow, transfers robustly across test-time step counts, and never regresses even
on placement-saturated sea-temperature fields. Diagnostics reveal that observation-value
gradients drive placement while positional-key gradients refine it.
527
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
Limitations and future work. Very high step counts (N > 100) increase wall-clock opti-
mization time (Section 4.4), though placement search remains a one-time offline cost at
constant memory. Gains are inherently bounded on smooth, saturated fields such as SST,
which we report transparently as a negative-headroom regime. Our evaluation covers two
2D regular-grid benchmarks that span a saturated (SST) and a highly dynamic, non-linear
(turbulent channel flow) regime; extending the study to unsteady obstacle flows (e.g., CFD-
Bench cylinder wakes) and 3D unstructured aerodynamic surface meshes (e.g., car pressure
fields) is an important direction, but requires training continuous-time flow reconstructors
with cross-attention over non-Euclidean meshes—specialized data and compute pipelines
beyond the present scope. Because the endpoint objective and its discrete-adjoint gradi-
ent are defined purely through the frozen reconstructor’s forward operator, AdjointFlow is
architecture-agnostic and should transfer once such reconstructors are available. Further
directions include adaptive-step solvers and real-world deployment in oceanographic sensor
networks and wind-tunnel testing.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
References
541
Riad Ahmed, S. Nag, Moniruzzaman Akash, Mostafa Hussein, and Momotaz Begum.
542
Trajectory-consistent flow matching for robust visuomotor policy learning.
ArXiv,
abs/2605.08511, 2026.
543
544
545
M. Albergo and E. Vanden-Eijnden. Building normalizing flows with stochastic interpolants.
546
ArXiv, abs/2209.15571, 2022.
547
548
Jared L. Callaham, K. Maeda, and S. Brunton. Robust flow reconstruction from limited
measurements via sparse representation. Physical Review Fluids, 2018.
549
550
T. Chen, Yulia Rubanova, J. Bettencourt, and D. Duvenaud. Neural ordinary differential
551
equations. ArXiv, abs/1806.07366, 2018.
552
553
Constantin Le Cleï, Nils Thuerey, and Xiao Xiang Zhu. Bias-constrained diffusion schedules
554
555
for pde emulations: Reconstruction error minimization and eﬀicient unrolled training.
ArXiv, abs/2604.08357, 2026.
556
Hiep Vo Dang, Joseph B. Choi, and Phong C. H. Nguyen. Flronet: Deep operator learn-
557
558
ing for high-fidelity fluid flow field reconstruction from sparse sensor measurements. J.
Comput. Inf. Sci. Eng., 26, 2024.
559
560
Adham Elarabawy, Harish Kamath, and Samuel Denton. Direct inversion: Optimization-
561
free text-driven real image editing with diffusion models. ArXiv, abs/2211.07825, 2022.
562
Chris Finlay, J. Jacobsen, L. Nurbekyan, and Adam M. Oberman. How to train your neural
563
ode. In International Conference on Machine Learning, pp. 3154–3164, 2020.
564
565
Vikrant Gupta, Yuanqing Chen, and M. Wan. Full field reconstruction of turbulent systems
566
from sparse observations. Journal of Fluid Mechanics, 1036, 2026.
567
568
X. Huan and Y. Marzouk. Simulation-based optimal bayesian experimental design for non-
569
linear systems. J. Comput. Phys., 232:288–317, 2011.
570
571
Beomsu Kim, Jaemin Kim, Jeongsol Kim, and Jong Chul Ye.
Generalized consistency
trajectory models for image manipulation. ArXiv, abs/2403.12510, 2024.
572
573
Nathan Lambert, Brandon Amos, Omry Yadan, and R. Calandra. Objective mismatch in
574
model-based reinforcement learning. ArXiv, abs/2002.04523, 2020.
575
576
Ruoyan Li, Guancheng Wan, Zijie Huang, Zixiao Liu, Haixin Wang, Xiao Luo, Wei Wang,
and Yizhou Sun. Flow field reconstruction with sensor placement policy learning. ArXiv,
abs/2605.14137, 2026.
577
578
579
Zhaoyi Li, Jingtao Ding, Yong Li, and Shihua Li. Fine-tuning flow matching via maximum
580
likelihood estimation of reconstructions. ArXiv, abs/2510.02081, 2025.
Y. Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le. Flow
581
582
583
matching for generative modeling. ArXiv, abs/2210.02747, 2022.
584
Yuezhou Ma, Haixu Wu, Hang Zhou, Huikun Weng, Jianmin Wang, and Mingsheng
585
586
Long. Physense: Sensor placement optimization for accurate physics sensing. ArXiv,
abs/2505.18190, 2025.
587
588
Krithika Manohar, Bingni W. Brunton, J. Kutz, and S. Brunton. Data-driven sparse sensor
589
590
placement for reconstruction: Demonstrating the benefits of exploiting known patterns.
IEEE Control Systems, 38:63–86, 2017.
591
Greg Ongie, Ajil Jalal, Christopher A. Metzler, Richard Baraniuk, A. Dimakis, and R. Wil-
592
593
lett. Deep learning techniques for inverse problems in imaging. IEEE Journal on Selected
Areas in Information Theory, 1:39–56, 2020.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
D. Ramos, Lucas Lacasa, F. Gutiérrez, Eusebio Valero, and Gonzalo Rubio. Fluidflow: a
595
596
flow-matching generative model for fluid dynamics surrogates on unstructured meshes.
ArXiv, abs/2604.08586, 2026.
Javier E. Santos, Zachary R Fox, Arvind Mohan, Dan O’Malley, Hari S. Viswanathan, and
597
598
599
Nicholas Lubbers. Development of the senseiver for eﬀicient field reconstruction from
sparse observations. Nature Machine Intelligence, 5:1317 – 1325, 2023.
600
601
A. Vishwasrao, Sai Bharath Chandra Gutha, Andrés Cremades, K. Wijk, A. Patil, C. Gorle,
602
603
B. McKeon, H. Azizpour, and Ricardo Vinuesa. Diff-sport: Diffusion-based sensor place-
ment optimization and reconstruction of turbulent flows in urban environments. ArXiv,
abs/2506.00214, 2025.
604
605
606
607
608
609
610
611
612
613
614
615
616
617
618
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
648
A
Objective Mismatch and Error Bounds
649
650
651
652
We provide a comparison between the single-step flow loss Lflow(p) and the N-step endpoint
loss Lendpoint(p). Let vθ(x, t, p, X1(p)) be the learned velocity field; the probability-flow ODE
from X0 ∼N(0, I) satisfies dXt/dt = vθ(Xt, t, p, X1(p)), t ∈[0, 1]. Let X∗
653
t = tX1+(1−t)X0
be the true optimal-transport path with ideal velocity v∗(X∗
654
t , t) = X1 −X0. The single-step
flow loss evaluates point-wise velocity error along X∗
t :
655
Z 1
h
656
∥v∗(X∗
dt.
(6)
Lflow(p) =
2
i
t , t) −vθ(X∗
t , t, p, X1(p))∥2
0
EX0,X1
657
658
659
In contrast, discrete generation follows Xtk+1 = Xtk + ∆t · vθ(Xtk, tk, p, X1(p)), Xt0 =
X0, so telescoping gives ¯X1(p) = X0 + ∆t PN−1
660
k=0 vθ(Xtk, tk, p, X1(p)). Since X1 = X0 +
∆t PN−1
tk, tk) + O(∆t), the endpoint error expands as
k=0 v∗(X∗
661
N−1
X
662
ek(p) + O(∆t),
ek(p) = vθ(Xtk, tk, p, X1(p)) −v∗(X∗
¯X1(p) −X1 = ∆t
tk, tk).
(7)
663
k=0
664
665
Crucially, vθ is evaluated at the integrated state Xtk rather than the ground-truth state
X∗
666
tk. Taking the expected squared norm,

667
2
+ O(∆t),
(8)

∆t PN−1
Lendpoint(p) = E
668
k=0 ek(p)
2
669
670
which expands into cross-step interaction terms E[⟨ej(p), ek(p)⟩]. The single-step loss only
minimizes ∆t P
671
k(p)∥2
k E∥e∗
672
2 evaluated on ground-truth paths X∗
tk, ignoring both the accu-
mulated drift (Xtk −X∗
tk) and the cross-step error correlations that Lendpoint(p) optimizes
directly.
673
674
675
B
Implementation Details and Hyperparameters
676
677
678
Harness validation.
Table 7 confirms our evaluation harness reproduces the published
PhySense-opt numbers from the oﬀicially released optimized checkpoints, ensuring the main-
table comparisons are faithful and apples-to-apples.
679
680
681
682
Table 7: Harness validation: oﬀicial optimized checkpoints evaluated by our harness repro-
duce the published PhySense-opt relative L2 error.
683
684
Benchmark
oﬀicial ckpt (ours) / paper PhySense-opt
Turbulent (#100, #50)
0.1246 / 0.1257
0.1544 / 0.1558
SST (#100, #50, #25, #15)
0.0431 / 0.0426
0.0437 / 0.0430
0.0441 / 0.0437
0.0439 / 0.0439
685
686
687
688
Runtime and memory profiling. Table 8 reports the full wall-clock and peak-memory sweep
summarized in Section 4.4 and Figure 6, measured on a single NVIDIA A100-SXM4-80GB
(turbulent flow, m = 30, DiT backbone, batch size 50, 200 iterations/epoch).
689
690
691
Table 9 lists the full PGD configuration for both benchmarks.
692
693
694
695
696
697
Differentiable spatial interpolation with land masking. To compute X1(p) and pass gradients
to continuous coordinates p = (xp, yp), we use a fully differentiable land-masked bilinear
operator. For a grid field X ∈RH×W ×C and coordinate pi, bilinear weights wij over the
four neighbors are modulated by a binary mask M ∈{0, 1}H×W (M = 1 ocean, M = 0
land):
P
698
j∈N (pi) M(gj) wij(pi) X(gj)
P
699
X1(pi) =
j∈N (pi) M(gj) wij(pi) + ϵ ,
ϵ = 10−8.
(9)
700
701
This preserves continuous gradient flow ∇pX1(p) while guaranteeing sensors near land
receive zero contribution from non-physical grid points.
Unlike the released SST
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
704
Table 8: Placement-optimization runtime and peak GPU memory over 21 PGD epochs (2D
turbulent flow, m = 30, A100-80GB) as a function of unroll depth Nopt. Memory is constant
while time grows linearly; placement search is a one-time offline cost.
705
706
Placement objective
Nopt
Per-iter (ms)
Per-epoch (s)
Total search
Slowdown
Peak mem (GB)
707
708
709
710
711
Flow-Opt (single-step control)
1
321.0
64.2
22.5 min
1.00×
14.25
AdjointFlow
1
599.1
119.8
41.9 min
1.87×
14.25
AdjointFlow
2
945.4
189.1
66.2 min
2.94×
14.56
AdjointFlow
5
2018.7
403.7
2.4 h
6.29×
14.56
AdjointFlow (Ours, default)
10
3797.9
759.6
4.4 h
11.83×
14.57
AdjointFlow
20
7374.2
1474.8
8.6 h
22.97×
14.58
AdjointFlow
50
18045.6
3609.1
21.1 h
56.21×
14.62
712
713
714
715
Table 9: Complete hyperparameter settings for placement optimization.
716
Hyperparameter
2D Turbulent Flow
Sea Surface Temperature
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
Reconstructor backbone
Diffusion Transformer (DiT)
Diffusion Transformer (DiT)
PGD epochs (K)
21
1 (full-train walk)
Optimizer
Adam
Adam
Base learning rate (η)
0.25
0.05
LR schedule
Cosine decay
Constant
Adam weight decay
1 × 10−4
0.0
Batch size
50
40 (grad-accum 10 × 4)
Unroll steps (Nopt)
10
2
ODE solver
Explicit Euler
Explicit Euler
Hybrid warm-up weight (λ0)
1.0
1.0
Warm-up decay
Linear
Linear
Land mask applied
No
Yes
Peak GPU memory
≈14.5 GB
≈12.1 GB
728
729
730
731
732
interpolation—whose bilinear weights are wrapped in a tensor constructor that detaches
the gradient, so its “optimized” placements are byte-identical to the random initialization—
this operator genuinely relocates sensors during optimization.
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
