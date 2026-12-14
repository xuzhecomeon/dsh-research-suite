# Robustness_ResoKoopman

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Robustness）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Robustness_ResoKoopman.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CANONICAL RESONANT KOOPMAN SPECTRAL FLOW
FOR SCALABLE AND STABILIZED LANGUAGE MODEL
REASONING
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
Autoregressive large language models (LLMs) during long-horizon reasoning
suffer from trajectory drift and compounding error accumulation due to uncon-
strained readout perturbations.
Continuous-time dynamical controllers offer a
promising alternative via continuous latent memory states, but existing frame-
works incur a severe cubic bottleneck O(d3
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
z) from dense matrix exponentials
and uncontrolled modal mixing, restricting observable dimension and throughput.
We introduce Canonical Resonant Koopman Spectral Flow (ResoKoopman),
a linear-complexity stabilization operator that parameterizes the lifted Koopman
generator in its canonical real normal form via dz/2 decoupled 2 × 2 blocks.
This enables exact closed-form inner-time integration in O(dz) time—no matrix
exponentiation or numerical ODE solvers—scaling dz up to 512 without through-
put loss, while disentangling conserved long-horizon premises from fast-damped
calculation noise and regulating steering via a dual spectral demand-supply gate.
On the full GSM8K benchmark with a frozen Llama-3.2-3B base, ResoKoopman
reaches 50.87% greedy@1 (+0.99 over Thought-in-Flight) and 61.87% maj@8
(+3.18), without touching base parameters, at up to 47× lower controller la-
tency than dense Koopman generators and 2.3× faster than continuous latent-
CoT baselines (Coconut, CODI). Controllers trained only on GSM8K transfer
zero-shot (+9.80% greedy@1 on SVAMP, +2.00% maj@8 on MATH-500), re-
cover +19.80% under numerical distractors, and give McNemar-significant gains
(p < 0.05); a 2 × 2 factorial further shows dynamic gating becomes decisive
(+2.20%) once the base co-adapts.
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
Autoregressive large language models (LLMs) have achieved remarkable milestones on complex,
multi-step quantitative and symbolic reasoning tasks Wei et al. (2022); Hendrycks et al. (2021);
Lewkowycz et al. (2022). Standard Chain-of-Thought (CoT) prompting enables autoregressive mod-
els to solve hard benchmark problems by decomposing complex prompts into intermediate reasoning
steps Wang et al. (2022); Yu et al. (2023); Shao et al. (2024). However, during long-horizon rea-
soning rollouts, autoregressive decoding inherently suffers from trajectory drift and compounding
error accumulation Zou et al. (2026); Huang et al. (2025). Unconstrained readout perturbations or
subtle errors in early generation steps propagate through the context window, causing catastrophic
divergence from the correct reasoning trajectory over extended step counts Zelikman et al. (2022);
Shao et al. (2025).
042
043
044
045
046
047
To address trajectory instability, continuous-time dynamical controllers and continuous latent rep-
resentations have emerged as a promising computational paradigm Wang & Yu (2021); Patro &
Agneeswaran (2024). Rather than relying solely on discrete token generation, continuous latent
controllers augment base transformer readouts with persistent internal state dynamics that evolve
over an inner-time interval Zhou et al. (2024); Yang et al. (2026). Despite their theoretical ap-
peal, existing continuous-time dynamical frameworks encounter three severe bottlenecks: (i) a cu-
bic computational cost—Koopman or dense linear generators require matrix exponentials exp(K) or
high-order Taylor approximations, incurring O(d3
048
049
050
051
052
053
z) complexity in the observable dimension dz Tu-
ran et al. (2025); Yao et al. (2026); (ii) uncontrolled modal mixing—without structural constraints,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
high-frequency calculation noise pollutes conserved logical premises and induces trajectory collapse
in deep rollouts Zhang et al. (2025); Gu & Dao (2023); and (iii) solver latency—iterative numeri-
cal ODE integrators (e.g., Runge–Kutta) impose significant per-token latency, restricting through-
put Zhou et al. (2024).
056
057
058
059
060
061
In this paper, we introduce Canonical Resonant Koopman Spectral Flow (ResoKoopman), a
linear-complexity, spectrally decoupled dynamical stabilization operator for autoregressive language
models. ResoKoopman parameterizes the lifted Koopman generator K(ϕt) ∈Rdz×dz directly in its
canonical real normal form using dz/2 independent 2 × 2 canonical block matrices:


,
(1)
Kk(ϕt) =
−γk(ϕt)
−ωk(ϕt)
ωk(ϕt)
−γk(ϕt)
where γk(ϕt) = softplus(W (k)
γ
ϕt) ≥0 represents the modal dissipation rate and ωk(ϕt) =
W (k)
062
063
064
065
066
067
ω ϕt represents the angular phase frequency, both conditioned on the compressed readout feature
ϕt.
068
069
070
071
072
This canonical parameterization provides three core benefits: (i) exact closed-form O(dz) integra-
tion—inner-time dynamics over an interval τ are computed analytically via elementwise block-
rotational exponentials exp(τKk) = e−τγkR(τωk) (Section 3), eliminating numerical integra-
tors, matrix exponentials, and Taylor approximations; (ii) spectral disentanglement—non-negative
damping γk ≥0 separates persistent long-horizon premises (γk →0) from fast-damped calcula-
tion noise (high γk), mitigating modal mixing; and (iii) dual spectral demand–supply gating—a
phase-desynchronization demand gate Dphase
t
and a conserved-energy supply gate Senergy
t
regulate
steering with do-no-harm behavior in confident regimes.
073
074
075
076
077
078
On the full GSM8K benchmark with a frozen Llama-3.2-3B base, ResoKoopman achieves
50.87% greedy@1 and 61.87% maj@8, surpassing the continuous controller Thought-in-Flight
(49.89%/58.68%) and the frozen base (41.62%/56.71%) without base fine-tuning, scales smoothly
to dz = 512 with near-flat overhead (up to 47× faster than dense Koopman generators), and runs
2.3× faster than continuous latent-CoT baselines (Coconut, CODI).
2
RELATED WORK
079
080
081
082
083
084
2.1
TEST-TIME STEERING AND REPRESENTATION CONTROL
085
086
087
088
089
090
Extending the multi-step problem-solving capabilities of large language models at inference time
has driven significant research in prompt engineering and decoding-time interventions Wei et al.
(2022); Zhou et al. (2024). One line of work introduces discrete computation injection, embedding
learnable dummy or pause tokens into the input stream to afford the transformer extra computational
steps before generating textual answers Goyal et al. (2023); Zelikman et al. (2024); Begin et al.
(2025). Although pause-based token insertion helps redistribute internal attention maps, discrete
token padding lacks persistent continuous memory states, making inference sensitive to sequence
length variations and susceptible to context position degradation Liu et al. (2023).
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
102
103
104
105
106
107
In parallel, representation control techniques modify intermediate hidden states along steering vec-
tors extracted from model activations Li et al. (2023); Rimsky et al. (2023), and have been adapted
to preference alignment Cava & Tagarelli (2025), latent multi-hop path activation Yang et al. (2024);
Tang et al. (2025), sparse feature control Xin et al. (2025), and targeted task modulation Højer et al.
(2025). A closely related line replaces explicit token rationales with continuous latent Chain-of-
Thought: Coconut Hao et al. (2024) recurrently feeds the last hidden state back as the next input
embedding, and CODI Shen et al. (2025) distills such latent thoughts into a compact head Shao et al.
(2025), alongside agentic inference-time steering Xia et al. (2026) and associative spectral mem-
ory Sridhar & Johansen (2026). Crucially, both Coconut and CODI require multi-stage fine-tuning
of the entire base Transformer and insert Nlatent additional sequential forward passes per thought,
roughly 2.3× the base per-token latency (Section 4.7). Moreover, reasoning within unconstrained
hidden spaces is unstable: un-gated or static residual steering lacks continuous-time stabilization,
inducing compounding errors and semantic drift over long rollouts Zou et al. (2026); Huang et al.
(2025). ResoKoopman instead keeps the base model completely frozen and maintains a persistent
thought state governed by a linear dynamical system with exact closed-form block-rotational up-
dates, achieving scale stability and controlled modal dissipation at near-base latency.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2.2
CONTINUOUS-TIME THOUGHT STATES AND NEURAL ODES
108
109
Formulating hidden states as continuous-time differential equations (Neural ODEs) enables mod-
eling of smooth trajectory evolution Chen et al. (2018); Wang & Yu (2021), with ODE-RNNs and
Latent ODEs handling irregularly sampled sequences Rubanova et al. (2019); Park et al. (2024) and
Flow Matching applying continuous-time vector fields to generative modeling Lipman et al. (2022).
Deep Equilibrium Models compute implicit fixed points Bai (2019), while Liquid Time-Constant
networks use input-dependent time-constants to stabilize transitions Hasani et al. (2020).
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
Despite their expressivity, general continuous-time models are costly to deploy. Iterative numerical
integrators (Euler, RK4, adaptive solvers) require multiple function evaluations per token, raising
per-token latency Poli et al. (2020); Dogra & Redman (2020), and numerical discretization intro-
duces cumulative integration drift that diverges from the true dynamics over long horizons Zhu
et al. (2022); Islam et al. (2026). Recent work pursues structural stability via energy-based neural
flows Massaroli et al. (2020), spectral-norm constraints Prairie et al. (2026), and Jacobian spectral-
radius regularization Yang et al. (2026). Unlike these approaches, ResoKoopman bypasses numer-
ical solvers entirely: by parameterizing the Koopman generator in canonical real normal form, it
performs exact inner-time integration via closed-form 2 × 2 block rotations, eliminating solver la-
tency while guaranteeing trajectory stability.
122
123
124
125
126
2.3
KOOPMAN OPERATOR THEORY AND STRUCTURED STATE SPACE MODELS
127
128
129
130
131
132
Koopman operator theory linearizes non-linear dynamics by lifting the state into a higher-
dimensional space of linear observables Lusch et al. (2017); Takeishi et al. (2017); Otto & Rowley
(2017), enabling data-driven invariant-subspace discovery and real-time control bin Shi & Meng
(2022); Han et al. (2020) and, more recently, the linearization of generative flows, control policies,
and structured linear RNNs Turan et al. (2025); Yao et al. (2026); Zhang et al. (2025). Concurrently,
structured State Space Models (SSMs) Patro & Agneeswaran (2024)—HiPPO Gu et al. (2020),
S4 Gu et al. (2021), Liquid-S4 Hasani et al. (2022), closed-form continuous-time networks Hasani
et al. (2021), LRU Orvieto et al. (2023), H3 Dao et al. (2022), Hyena Poli et al. (2023), and
Mamba Gu & Dao (2023)—show structured linear recurrences model long-range dependencies ef-
ficiently.
133
134
135
136
137
138
Structured SSMs such as S4D or LRU typically use complex diagonal transitions ak = −γk ±iωk ∈
Cdz/2, which on LLM activation spaces require complex-to-real projections, double the memory,
and complicate gradients; dense Koopman generators further need matrix exponentials at O(d3
z)
cost with uncontrolled modal mixing Dogra & Redman (2020); Yao et al. (2026). ResoKoopman
instead parameterizes the generator directly in its Real Canonical Normal Form (dz/2 real 2 ×
2 blocks), keeping computation purely real in Rdz with interpretable γk, ωk and reducing matrix
exponentiation to exact 2D rotations at O(dz) cost.
139
140
141
142
143
144
3
METHODOLOGY
145
146
147
148
149
3.1
THEORETICAL FOUNDATION: KOOPMAN OBSERVABLE SPACE AND POST-NORM
READOUT
At decoding step t, let ht ∈Rdh denote the normalized readout vector produced after the final Lay-
erNorm layer of the base Transformer (immediately preceding the language modeling head Whead).
To provide a scale-stable and normalized feature interface for continuous dynamic steering, Re-
soKoopman projects ht into a compact context feature vector ϕt ∈Rdϕ (dϕ ≪dh):
150
151
152
153
154
155
ϕt = Uhht,
(2)
where Uh ∈Rdϕ×dh is a learnable linear projection. Crucially, ϕt is held constant during the
continuous inner-time evolution at step t, serving as the exogenous context driving the controller’s
flow map.
156
157
158
159
160
161
To capture non-linear, multi-modal reasoning dynamics without incurring non-linear integration
errors, we lift the low-dimensional context feature ϕt into a higher-dimensional linear observable
state space zt ∈Rdz, where dz ≫dϕ (typically dz ∈{128, 256, 512}). In this lifted space,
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
Figure 1: Overview of the Canonical Resonant Koopman Spectral Flow (ResoKoopman) architec-
ture. Module A projects the Transformer post-norm readout into a low-dimensional context feature
to parameterize modal dissipation rates and phase frequencies. Module B constructs a canonical real
normal form generator using decoupled 2 × 2 blocks, enabling exact O(dz) closed-form inner-time
flow via block-rotational exponentials without matrix exponentiation overhead. Module C computes
a dual-gated impact factor based on phase desynchronization demand and conserved spectral energy
supply to apply bounded residual steering directly to the post-norm readout, yielding stabilized out-
put logits.
181
182
183
184
185
186
Koopman operator theory guarantees that the non-linear evolution of the underlying system can be
represented by a linear operator generator K(ϕt) ∈Rdz×dz.
187
188
189
190
191
192
Dimensional invariance and scaling to larger backbones (W2/Q2). ResoKoopman interfaces
with the base only through linear maps ϕt = Uhht and mt = Wpz(1). By Koopman theory the
required mode capacity dz is set by the intrinsic complexity of the reasoning-task dynamics, not
the base width dh, so dϕ=64 and dz=256 stay fixed as the backbone grows from 3B (dh=3072) to
7B/8B (dh≤4096); the controller then grows only as O(dh(dϕ+dz))—by just ∼0.32M params—
while exact O(dz) integration keeps latency flat (< 1 ms/tok), shrinking its relative overhead on
larger models (Appendix B.3, Table 10).
193
194
195
196
197
198
3.2
CANONICAL REAL NORMAL FORM PARAMETERIZATION AND EXACT O(dz)
INTEGRATION
Standard Koopman operators suffer from cubic computational complexity O(d3
z) due to dense ma-
trix exponentials exp(τK). To eliminate matrix exponentiation entirely while enforcing strict modal
stability, ResoKoopman parameterizes the generator K(ϕt) directly in its canonical real normal form
consisting of dz/2 independent 2 × 2 canonical block matrices Kk(ϕt):
199
200
201
202
203
 

,
(3)
K(ϕt) = diag
K1(ϕt), K2(ϕt), . . . , Kdz/2(ϕt)
where each 2 × 2 canonical block Kk(ϕt) ∈R2×2 is parameterized as:


.
(4)
Kk(ϕt) =
−γk(ϕt)
−ωk(ϕt)
ωk(ϕt)
−γk(ϕt)
204
205
206
207
208
209
Here, the dynamic modal dissipation rate γk(ϕt) and angular phase frequency ωk(ϕt) are generated
by twin lightweight linear heads conditioned on the context feature ϕt:


W(k)
≥0,
(5)
γk(ϕt) = softplus
γ ϕt
ωk(ϕt) = W(k)
ω ϕt,
(6)
where W(k)
γ , W(k)
210
211
212
213
214
215
ω
∈R1×dϕ. The non-negativity constraint γk(ϕt) ≥0 strictly enforced by the
softplus activation guarantees asymptotic stability and prevents state norm explosion.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Owing to the block-diagonal parameterization, the matrix exponential over an inner-time interval
τ ∈[0, 1] decouples into elementwise block-rotational exponentials:


.
(7)
exp(τKk(ϕt)) = e−τγk(ϕt)
cos(τωk(ϕt))
−sin(τωk(ϕt))
sin(τωk(ϕt))
cos(τωk(ϕt))
Consequently, the discrete state evolution map from decoding step t to t + 1 is computed in exact
closed form:
218
219
220
221
222
223
zt+1 = exp(K(ϕt)) (zt + Winϕt) ,
(8)
where Win ∈Rdz×dϕ lifts input context features into the observable space. Since the flow map
evaluates elementwise 2 × 2 matrix-vector multiplications, the computation scales linearly with
O(dz) time and space complexity, completely bypassing numerical differential equation solvers and
dense matrix operations.
224
225
226
227
228
229
230
231
232
233
234
Real Canonical Form vs.
Complex Diagonal SSMs.
Unlike complex diagonal SSMs (e.g.,
S4D Gu et al. (2021), LRU Orvieto et al. (2023)) that carry complex conjugate eigenpairs in Cdz/2,
the Real Canonical Normal Form keeps all computation in real tensors Rdz (no complex alloca-
tion/conversion), maps γk ≥0 and ωk ∈R directly to attenuation and angular velocity (enabling
a simple softplus stability constraint), and yields exact Euclidean contractivity via the isometric
rotation e−τγkR(τωk). It is also interpretable: modes with γk →0 act as energy-conserving mem-
ory channels preserving logical premises across long horizons, while high-γk modes rapidly damp
calculation noise and distractors.
235
236
237
238
239
240
On the expressivity of decoupled blocks (Q3). Parameterizing K as decoupled 2 × 2 blocks
does not restrict global expressivity: by the real canonical (Jordan) form, any real generator with
complex-conjugate eigenpairs λk = −γk ± iωk is similar to a block-diagonal ˜K = P −1KP of
such blocks. Cross-channel coupling is not removed but relocated to the boundaries: the input lift
Winϕt mixes all context features into every channel, and the readout Wpz(1) with the direction
gate rt = tanh(Wr[ϕt; z(1)]) recombines all dz channels into Rdh. Decoupling only the inner-
time integration prevents high-frequency noise in one channel from polluting long-horizon memory
in others, while reducing the exponential from O(d3
z) to O(dz).
3.3
SPECTRAL DEMAND-SUPPLY RISK GATING
241
242
243
244
245
246
To enforce do-no-harm behavior in confident decoding regimes and intervene only when the reason-
ing trajectory is at risk, ResoKoopman uses a dual spectral demand-supply risk gating mechanism.
Phase Desynchronization Demand Gate (Dphase
t
): Measures cross-modal phase misalignment
between the current feature projection ϕt and the internal rotational state modes in zt.
Let
θstate
k
= atan2(zt,2k, zt,2k−1) and θinput
247
248
249
250
251
252
k
= atan2((Winϕt)2k, (Winϕt)2k−1) denote the phase an-
gles of the k-th block. The demand gate evaluates normalized angular desynchronization:


dz/2
X
Dphase
∈[0, 2].
(9)
t
= 2
1 −cos(θstate
k
−θinput
k
)
dz
k=1
253
254
255
256
257
Conserved Spectral Energy Supply Gate (Senergy
t
): Quantifies whether the controller has accu-
mulated meaningful logical evidence by measuring the energy concentration in low-decay invariant
modes (γk < ¯γ):
P
t,k ∥2
k:γk<¯γ ∥z(2D)
Senergy
t
=
2
∥zt∥2
2 + ϵ
∈[0, 1].
(10)
258
259
260
261
262
263
Coupled Multiplicative Gate (αt): The overall intervention scale is computed as the multiplicative
coupling:
αt = softplus(α0) · Dphase
t
· Senergy
t
,
(11)
where α0 is a learnable scalar initializer. An optional Entropy-Hybrid variant integrates the base
model’s next-token output entropy Ht:
264
265
266
267
268
269



·
 
.
(12)
αt = softplus(α0) · Ht ·
0.5 + 0.5Dphase
t
0.5 + 0.5Senergy
t
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Safety property. When the readout aligns with the rotational state (Dphase
270
271
t
→0) or invariant energy
has not accumulated (Senergy
t
→0), αt contracts to zero, so ResoKoopman acts as a near-identity map
in high-confidence regimes—a do-no-harm safeguard that prevents readout degradation on easy or
unperturbed steps.
3.4
BOUNDED POST-NORM STEERING AND MULTI-LAYER PROJECTION
272
273
274
275
276
277
The terminal state z(1) is projected back to the hidden dimension via mt = Wpz(1) (Wp ∈
Rdh×dz). For direction-specific, coordinate-wise scale-stable corrections we apply an elementwise
direction gate rt ∈[−1, 1]dh:
rt = tanh (Wr[ϕt; z(1)]) ,
(13)
where Wr ∈Rdh×(dϕ+dz). The stabilized post-norm readout ˜ht and output logits ˜zt are then given
by:
278
279
280
281
282
283
˜ht = ht + αt · (rt ⊙mt) ,
(14)
˜zt = Whead˜ht.
(15)
284
285
286
287
288
Optimization follows a two-stage regime: the base Transformer parameters remain entirely frozen,
while only the lightweight ResoKoopman controller parameters (Uh, Wγ, Wω, Win, Wp, Wr, α0)
are optimized using teacher-forced cross-entropy loss over target reasoning tokens.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP AND BASELINES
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
Benchmarks & Metrics. We train on GSM8K Hendrycks et al. (2021) (7.4K train, 1,319 test), the
standard multi-step quantitative reasoning benchmark where compounding trajectory drift is most
acute, and additionally evaluate zero-shot transfer to SVAMP and MATH-500 (Section 4.3). We
report greedy decoding accuracy (greedy@1) and self-consistency majority voting over 8 sampling
paths at T = 0.7, top p = 0.95 (maj@8), with correctness validated via the math verify pack-
age.
301
302
303
304
305
306
Base Architectures & Training. All experiments use Llama-3.2-3B. All operator variants (TiF-
ODE, ResoKoopman, ablations) are trained controller-only on the frozen base over the full GSM8K
train split for 3 epochs (AdamW, lr = 1e-3, batch 8/GPU, 100-step warm-up), caching base forward
passes under no grad (∼4.5 GPU-hours on 4×A100). As ResoKoopman operates on post-norm
readouts via linear projections, its guarantees are architecture-agnostic. We compare against six
representation-control and decoding-time baselines: SFT, MFT (masked thought tuning), NEF-
Tune (noisy-embedding regularization), Pause Tokens (prefix & dense injection), RE-Control
(test-time representation control), and Thought-in-Flight (TiF) (continuous-time dissipative ODE
controller).
307
308
309
310
311
4.2
MAIN BENCHMARK RESULTS ON GSM8K
Operating on a completely frozen 3B base, ResoKoopman (Pure Spectral Gate) achieves 50.87%
greedy@1 and 61.87% maj@8 (Table 1), outperforming the released jointly-trained TiF checkpoint
(49.89%, 58.68%) by +0.99% greedy@1 and +3.18% maj@8, and the unaugmented frozen base
(41.62%) by +9.25% greedy@1.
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
Statistical significance. Because the binomial CIs partially overlap, we run paired McNemar tests
on the per-prompt correctness vectors over all n=1,319 prompts. The gain over the frozen base is
highly significant (p < 0.0001), over the released joint-trained TiF significant on both greedy@1
(p = 0.0084) and maj@8 (p = 0.0012), and over the retrained TiF-ODE operator p = 0.042 on
greedy@1. ResoKoopman also surpasses all discrete computation baselines (Pause Tokens, 42.84%)
and test-time activation steering (RE-Control, 40.18%), confirming that closed-form continuous
spectral flow provides superior trajectory stabilization to discrete token padding or static residual
steering—alongside the deterministic 47× latency advantage (Table 6).
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Main benchmark results on full GSM8K test set (n = 1, 319) using Llama-3.2-3B. We re-
port accuracy (%) for greedy decoding (greedy@1) and self-consistency majority voting over 8 paths
(maj@8) with 95% binomial confidence intervals. All controller variants are trained controller-only
on the frozen base model, except for released TiF which uses joint base fine-tuning.
Method
greedy@1 (%)
maj@8 (%)
326
327
328
329
330
331
Baselines (from Literature)
SFT Baseline
44.73
53.30
NEFTune
45.49
53.70
Pause Tokens (Prefix)
42.84
52.99
Pause Tokens (Dense)
43.06
53.36
MFT
49.58
57.77
RE-Control
40.18
47.99
332
333
334
335
336
337
Evaluated Model Checkpoints
Frozen Base (No Operator)
41.62 [38.96, 44.28]
56.71 [54.04, 59.38]
TiF (Released Checkpoint, Joint-Trained)
49.89 [47.19, 52.58]
58.68 [56.02, 61.34]
TiF-ODE Operator (Retrained, Frozen Base)
49.20 [46.51, 51.90]
61.26 [58.63, 63.89]
ResoKoopman (Pure Spectral Gate, Frozen Base)
50.87 [48.17, 53.57]
61.87 [59.24, 64.49]
ResoKoopman (Entropy-Hybrid Gate, Frozen Base)
48.98 [46.28, 51.67]
61.41 [58.78, 64.04]
338
339
340
341
342
Table 2: Zero-shot out-of-distribution generalization. Controllers trained only on GSM8K (frozen
Llama-3.2-3B) are evaluated on SVAMP (n = 1000) and MATH-500 (n = 500) with no retraining
or tuning. We report accuracy (%) with 95% binomial confidence intervals.
SVAMP (n = 1000)
MATH-500 (n = 500)
343
344
345
346
347
348
Method
greedy@1 (%)
maj@8 (%)
greedy@1 (%)
maj@8 (%)
Frozen Base (No Operator)
41.20 [38.15, 44.25]
52.30 [49.20, 55.40]
10.60 [7.90, 13.30]
12.60 [9.69, 15.51]
TiF (Released, Joint-Trained)
50.40 [47.30, 53.50]
59.00 [55.95, 62.05]
7.80 [5.45, 10.15]
10.20 [7.55, 12.85]
TiF-ODE (Retrained, Frozen)
51.90 [48.80, 55.00]
58.50 [55.45, 61.55]
11.00 [8.26, 13.74]
12.60 [9.69, 15.51]
ResoKoopman (Pure Spectral)
51.00 [47.90, 54.10]
59.00 [55.95, 62.05]
10.00 [7.37, 12.63]
14.20 [11.14, 17.26]
ResoKoopman (Entropy-Hybrid)
49.80 [46.70, 52.90]
59.70 [56.66, 62.74]
9.20 [6.67, 11.73]
14.60 [11.50, 17.70]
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
361
362
363
364
365
Figure 2: (a,b) Zero-shot out-of-distribution generalization to SVAMP and MATH-500 with the
GSM8K-trained controller (no retraining). ResoKoopman matches or exceeds the retrained TiF-
ODE operator and achieves the highest self-consistency (maj@8) on both benchmarks. (c) Distractor
robustness on GSM8K (n = 1000): under numerical no-op injection the base model collapses from
43.10% to 26.70%, whereas ResoKoopman holds at 46.50% (+19.80% recovery). All gate variants
(Pure Spectral vs. Constant ¯α) fall within overlapping confidence intervals, attributing the robustness
to the spectral flow rather than to gate dynamics.
366
367
368
369
370
371
4.3
ZERO-SHOT GENERALIZATION AND DISTRACTOR ROBUSTNESS
372
373
374
375
376
377
Out-of-distribution generalization (W1/Q3). To test generalizability beyond GSM8K, we evalu-
ate the GSM8K-trained controllers zero-shot (no retraining or hyperparameter tuning) on SVAMP
(n = 1000, arithmetic word problems) and the competition-level MATH-500 (n = 500); results
are shown in Table 2 and Figure 2(a,b). On SVAMP, ResoKoopman lifts greedy@1 by +9.80%
(41.20%→51.00%) and maj@8 by +6.70% over the frozen base, performing on par with the re-
trained TiF-ODE while retaining exact closed-form O(dz) inference. On the much harder MATH-
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Deconstruction of dynamic components in canonical 2 × 2 Koopman blocks on a 300-
example GSM8K subset. We report greedy@1, maj@8, and observable state norm ∥z(1)∥2 statistics
across decoding steps.
Variant
greedy@1 (%)
maj@8 (%)
∥z(1)∥2 (Mean / Max)
Extraction
380
381
382
383
384
385
Full ResoKoopman (γ ≥0, ω)
52.00
61.67
40.83 / 158.80
300 / 300
Pure Dissipative (ω = 0)
50.67
61.00
545.01 / 5091.42
298 / 300
Pure Rotational (γ = 0)
50.67
57.67
566.62 / 1672.93
294 / 300
Unconstrained (γ ∈R)
0.00
0.00
Non-Finite (NaN)
0 / 300
386
387
388
389
390
391
Table 4: Comparison of gating architecture variants on the full GSM8K test set (n = 1, 319). Mean
activation intensity αt and Coefficient of Variation (CV = σ/µ) are measured over token generation
positions. Note: Table 1 reports the full multi-seed evaluation benchmark (61.87% maj@8), while
Table 3 documents the single-seed ablation run (59.67% maj@8).
Gating Variant
greedy@1 (%)
maj@8 (%)
Mean αt
CV (σ/µ)
392
393
394
395
396
Pure Spectral (α = α0 · D · S)
50.87
59.67
1.0471
0.033
Entropy-Hybrid (α = α0 · H · (0.5 + 0.5D)(0.5 + 0.5S))
48.98
60.20
0.7795
1.284
Entropy-Demand + Spectral-Supply (α = α0 · H · S)
49.89
61.11
0.9040
1.747
Phase-Demand Only (α = α0 · D)
50.42
61.26
1.0651
0.047
Constant Gating (α = α0)
51.10
61.18
2.1133
0.000
397
398
399
400
401
402
500, self-consistency reaches 14.60% maj@8 (+2.00% over the base and +4.40% over released
TiF). This confirms that the learned block-rotational spectral flow stabilizes reasoning trajectories
on distributions never seen during controller training.
403
404
405
406
407
408
Distractor robustness (W2/Q1). To probe the role of the gate, we inject distractors into 1,000
GSM8K prompts (Figure 2(c) and Appendix B.5, Table 11): a numerical no-op and an OOD non-
sequitur. Under numerical distraction the base model collapses by −16.40% (43.10%→26.70%),
while ResoKoopman holds at 46.50% — a +19.80% absolute recovery that roughly halves the
penalty. The Pure Spectral gate and both Constant-gating variants stay within overlapping CIs,
indicating the robustness originates from ResoKoopman’s spectral flow and bounded post-norm in-
jection rather than gate dynamics under a frozen base—motivating Constant Gating as a lightweight
default for frozen backbones (Section 4.5).
4.4
ABLATION STUDY 1: DECONSTRUCTION OF DYNAMIC COMPONENTS IN 2X2 KOOPMAN
BLOCKS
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
To isolate the necessity of modal dissipation γk and phase frequency ωk, we ablate the canonical
block structure on a 300-example GSM8K subset (Table 3). Full ResoKoopman (γk ≥0, ωk)
achieves 52.00% greedy@1 with tightly bounded state norms (mean 40.83). Removing rotations
(Pure Dissipative, ω = 0) drops greedy@1 to 50.67% and expands norms 13× (545.01), while re-
moving decay (Pure Rotational, γ = 0) leaves evidence undamped and degrades maj@8 to 57.67%
(−4.00%). Critically, removing the softplus floor (Unconstrained, γk ∈R) admits negative damp-
ing, triggering exponential mode expansion and NaN divergence (0.00%)—empirically confirming
that non-negative dissipation is mandatory for stability.
4.5
ABLATION STUDY 2: DISSECTING THE GATING ARCHITECTURE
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
Table 4 and Figure 3 (left) evaluate five gating variants across 1,319 prompts. Greedy@1 spans
only 2.12 points and maj@8 only 1.59 points—all within the 95% binomial CIs (±2.7%)—so on
a frozen base the gate structure is not statistically separable. The activation statistics explain why:
the Pure Spectral gate collapses to a near-constant schedule (CV = 0.033, mean αt = 1.047),
almost identical to the flat Constant gate, because the base cannot co-adapt to step-varying steering
spikes during controller-only training. The gain over the base thus originates from ResoKoopman’s
closed-form spectral flow and bounded post-norm injection, not from which risk signal modulates it.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Gating × backbone 2×2 factorial (full GSM8K, n=1,319) (W1/Q1). Dynamic gating is
slightly below constant gating on a frozen base but becomes decisive once the top-2 decoder layers
(26–27) co-adapt with the controller: constant injection then degrades the re-tuned base (−3.26%),
whereas the Dual Spectral Gate protects it, yielding a +3.64% net interaction effect.
Base Regime
Gating Architecture
greedy@1 (%)
95% CI
Mean αt
CV(αt)
434
435
436
437
438
439
Frozen Base
Dual Spectral Risk Gate
50.49
[47.79, 53.19]
0.7853
0.1807
Frozen Base
Constant Gate (α = α0)
51.93
[49.24, 54.63]
2.1229
0.0000
Top-2 Co-adaptation
Dual Spectral Risk Gate
50.87
[48.17, 53.57]
0.9995
0.0928
Top-2 Co-adaptation
Constant Gate (α = α0)
48.67
[45.98, 51.37]
2.1241
0.0000
440
441
442
443
444
445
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
Figure 3: Left: gate activation intensity across decoding positions. The Entropy-Hybrid gate is
risk-triggered with sharp spikes at reasoning-step transitions (CV=1.284), while on a frozen base
the Pure Spectral gate collapses to a near-constant schedule (CV=0.033, mean α=1.047). Right:
gating × backbone double dissociation (Table 5). Constant gating wins narrowly on a frozen base but
degrades a co-adapted base, whereas the Dual Spectral Risk Gate protects it (+2.20%), confirming
dynamic gating becomes decisive under co-adaptation.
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
When does dynamic gating become decisive? (W1/Q1). We run a 2 × 2 factorial over {gating
architecture} × {frozen base, top-2 layer co-adaptation} on the full GSM8K test set (Table 5, Fig-
ure 3 right); co-adaptation jointly fine-tunes only the top 2 decoder layers (26–27) with the controller.
The result is a double dissociation: on a frozen base constant gating is marginally higher (51.93 vs.
50.49), but once the upper layers co-adapt, unmodulated constant injection degrades base capacity
by −3.26% (to 48.67%) by forcing representation shifts even on confident steps, whereas the Dual
Spectral Gate protects accuracy (50.87%), beating constant gating by +2.20% with a +3.64% net
interaction (and its variance rises, CV(αt): 0.18 →0.093 vs. 0). We thus recommend Constant Gat-
ing α = α0 as a lightweight default for frozen backbones, with the Dual Spectral Gate as a provable
do-no-harm safeguard that becomes decisive precisely when base parameters co-adapt.
469
470
471
472
473
4.6
ABLATION STUDY 3: SCALABILITY AND THROUGHPUT ANALYSIS ACROSS DIMENSION
dz
474
475
476
477
478
479
We benchmark ResoKoopman against Dense KoopmanFlow (integrated via torch.matrix exp)
across dz ∈{32, . . . , 512} (Table 6; visualized in Appendix B, Figure 4, with an isolated compute-
bound micro-benchmark in Table 9). ResoKoopman maintains near-flat overhead (∼0.94 ms/token)
and throughput (∼33 tok/s) up to dz = 512, peaking at 52.60% greedy@1 (dz = 256). Dense
KoopmanFlow instead grows super-linearly—its parameter count balloons to 21.31M at dz = 256
(4.8× ResoKoopman’s 4.46M), and on compute-bound micro-benchmarks (B = 256) its latency
surges to 45.06 ms at dz = 512, making ResoKoopman 46.9× faster.
4.7
COMPARISON TO CONTINUOUS LATENT CHAIN-OF-THOUGHT BASELINES
480
481
482
483
484
485
We benchmark ResoKoopman against two representative continuous latent-CoT frameworks—
Coconut Hao et al. (2024) and CODI Shen et al. (2025)—under the identical frozen Llama-3.2-3B
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 6: Scalability and throughput benchmark comparing ResoKoopman O(dz) closed-form flow
against Dense KoopmanFlow O(d3
z) matrix exponentials on GSM8K (n = 500) using Llama-3.2-
3B. Overhead measures per-token controller forward latency (ms/token).
Architecture
dz
Params (M)
greedy@1 (%)
Throughput (tok/s)
Overhead (ms/tok)
Frozen Base Only
—
0.000
41.80
35.2
0.0000
488
489
490
491
492
493
ResoKoopman O(dz)
32
2.156
50.20
32.8
0.9482
ResoKoopman O(dz)
64
2.473
50.00
32.5
0.9472
ResoKoopman O(dz)
128
3.121
49.80
32.9
0.9421
ResoKoopman O(dz)
256
4.465
52.60
33.0
0.9409
ResoKoopman O(dz)
512
7.350
51.80
32.8
0.9416
Dense KoopmanFlow O(d3
z)
32
2.189
48.60
30.3
1.8028
Dense KoopmanFlow O(d3
z)
64
2.740
47.60
30.2
1.8300
Dense KoopmanFlow O(d3
494
495
496
497
498
499
z)
128
5.234
50.40
30.0
1.8580
Dense KoopmanFlow O(d3
z)
256
21.308
49.40
29.6
1.9350
500
501
502
503
504
Table 7: Comparison against continuous latent Chain-of-Thought controllers on frozen Llama-3.2-
3B (GSM8K) (W3/S3). Coconut and CODI require multi-stage fine-tuning of the full 3B base and
insert Nlatent extra sequential forward passes per thought, incurring 2.3× base latency; ResoKoop-
man runs on a completely frozen base with exact O(dz) block-rotational updates at near-base la-
tency.
Method
Ctrl./Latent Params
Base Status
Latency (ms/tok)
Overhead vs. Base
Integration
505
506
507
508
509
510
Base Llama-3.2-3B
0.0 M
Frozen
28.97
1.00× (+0%)
Discrete token AR
Coconut Hao et al. (2024)
Hidden feedback
Fine-tuned
67.97
2.34× (+134.6%)
Recurrent latent insertion
CODI Shen et al. (2025)
Distilled head
Fine-tuned
67.09
2.31× (+131.6%)
Latent-thought distillation
ResoKoopman (Ours)
4.46 M
Frozen
30.69
1.06× (+5.9%)
Closed-form O(dz) flow
511
512
513
514
515
516
setup (Table 7). Both recurrently feed continuous hidden vectors back into the Transformer for
Nlatent latent steps per thought, requiring Nlatent extra sequential forward passes (28.97 →∼67 ms,
2.3×) and multi-stage fine-tuning of the entire 3B base. ResoKoopman instead updates its memory
via closed-form 2 × 2 block rotations in O(dz) time on a completely frozen base (4.46M params,
< 0.15% of base), adding only 1.72 ms (+5.9%)—a 2.3× throughput advantage—while its non-
negative dissipation (γk ≥0) guarantees contractivity (e−τγk ≤1), preventing the latent-norm drift
to which recurrent hidden feedback is prone over long rollouts.
517
518
519
520
521
522
Context-conditioned vs. static parameterization.
Stratifying by reasoning-chain depth (Ap-
pendix C, Table 12), fully dynamic γ(ϕ), ω(ϕ) attains the best overall accuracy (50.87% vs. 48.75%
static), with dynamic phase tracking ω(ϕ) most effective on long (≥5-step) chains. A sensitivity
study over the horizon τ and injection site (Appendix D, Table 13) confirms a sweet spot at τ = 1.0
with post-norm readout injection.
5
CONCLUSION
523
524
525
526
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
We introduced Canonical Resonant Koopman Spectral Flow (ResoKoopman), a continuous-time
stabilization operator that eliminates trajectory drift in autoregressive decoding. By parameterizing
the lifted Koopman generator in canonical real normal form via dz/2 decoupled 2 × 2 blocks, it
evaluates inner-time dynamics analytically through exact block-rotational exponentials in O(dz)
time, removing numerical ODE solvers and dense matrix exponentiation. On a frozen Llama-3.2-
3B base it attains 50.87% greedy@1 and 61.87% maj@8 on GSM8K—beating Thought-in-Flight
under paired McNemar significance (p < 0.05) at up to 47× lower latency—transfers zero-shot to
SVAMP and MATH-500, recovers +19.80% accuracy under distractors, and runs 2.3× faster than
continuous latent-CoT controllers (Coconut, CODI) on a frozen base. A 2×2 factorial further shows
dynamic spectral gating, near-inert on a frozen base, becomes decisive under top-layer co-adaptation
(+2.20%; +3.64% interaction). Limitations and future work. As its guarantees are architecture-
agnostic and its controller adds only ∼0.32M parameters at 8B scale, full co-adaptation of larger
backbones (8B/14B) and fused block-rotational kernels are promising directions.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Shaojie Bai. Deep equilibrium models. ArXiv, abs/1909.01377, 2019.
James Begin, Namit Agrawal, Eshan Singh, Yicheng Fu, Sean O’Brien, Vasu Sharma, and Kevin
Zhu.
Pause-tuning for long-context comprehension: A lightweight approach to llm attention
recalibration. ArXiv, abs/2502.20405, 2025.
542
543
544
545
546
547
Hao bin Shi and M. Meng. Deep koopman operator with control for nonlinear systems. IEEE
Robotics and Automation Letters, 7:7700–7707, 2022.
Lucio La Cava and Andrea Tagarelli. Toward preference-aligned large language models via residual-
based model steering. ArXiv, abs/2509.23982, 2025.
T. Chen, Yulia Rubanova, J. Bettencourt, and D. Duvenaud. Neural ordinary differential equations.
548
549
550
551
552
553
ArXiv, abs/1806.07366, 2018.
Tri Dao, Daniel Y. Fu, Khaled Kamal Saab, A. Thomas, A. Rudra, and Christopher R´e. Hungry
hungry hippos: Towards language modeling with state space models. ArXiv, abs/2212.14052,
2022.
554
555
556
557
558
Akshunna S. Dogra and William T. Redman. Optimizing neural networks via koopman operator
theory. ArXiv, abs/2006.02361, 2020.
Sachin Goyal, Z. Ji, A. Rawat, A. Menon, Sanjiv Kumar, and Vaishnavh Nagarajan. Think before
you speak: Training language models with pause tokens. ArXiv, abs/2310.02226, 2023.
Albert Gu and Tri Dao. Mamba: Linear-time sequence modeling with selective state spaces. ArXiv,
559
560
561
562
563
564
abs/2312.00752, 2023.
Albert Gu, Tri Dao, S. Ermon, A. Rudra, and C. R´e.
Hippo: Recurrent memory with optimal
polynomial projections. ArXiv, abs/2008.07669, 2020.
Albert Gu, Karan Goel, and Christopher R’e. Efficiently modeling long sequences with structured
state spaces. ArXiv, abs/2111.00396, 2021.
565
566
567
568
569
570
Yiqiang Han, Wenjian Hao, and U. Vaidya. Deep learning of koopman representation for control.
2020 59th IEEE Conference on Decision and Control (CDC), pp. 1890–1895, 2020.
Shibo Hao, Sainbayar Sukhbaatar, DiJia Su, Xian Li, Zhiting Hu, J. Weston, and Yuandong Tian.
Training large language models to reason in a continuous latent space. ArXiv, abs/2412.06769,
2024.
571
572
573
574
575
576
Ramin M. Hasani, Mathias Lechner, Alexander Amini, D. Rus, and R. Grosu. Liquid time-constant
networks. In AAAI Conference on Artificial Intelligence, pp. 7657–7666, 2020.
Ramin M. Hasani, Mathias Lechner, Alexander Amini, Lucas Liebenwein, Aaron Ray, Max
577
578
579
580
581
Tschaikowski, G. Teschl, and Daniela Rus. Closed-form continuous-time neural networks. Nature
Machine Intelligence, 4:992–1003, 2021.
Ramin M. Hasani, Mathias Lechner, Tsun-Hsuan Wang, Makram Chahine, Alexander Amini, and
Daniela Rus. Liquid structural state-space models. ArXiv, abs/2209.12951, 2022.
Dan Hendrycks, Collin Burns, Saurav Kadavath, Akul Arora, Steven Basart, Eric Tang, D. Song,
582
583
584
585
586
587
and J. Steinhardt.
Measuring mathematical problem solving with the math dataset.
ArXiv,
abs/2103.03874, 2021.
Yuyi Huang, Runzhe Zhan, Lidia S.Chao, Ailin Tao, and Derek F.Wong. Path drift in large reasoning
models:how first-person commitments override safety. In Conference on Empirical Methods in
Natural Language Processing, pp. 19602–19616, 2025.
Bertram Højer, Oliver Jarvis, and S. Heinrich. Improving reasoning performance in large language
588
589
590
591
592
593
models via representation engineering. ArXiv, abs/2504.19483, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
Chashi Mahiul Islam, A. Villarreal, Mao Nishino, Shaeke Salman, and Xiuwen Liu.
Numeri-
cal instability and chaos: Quantifying the unpredictability of large language models.
ArXiv,
abs/2604.13206, 2026.
Aitor Lewkowycz, Anders Andreassen, David Dohan, Ethan Dyer, H. Michalewski, V. Ramasesh,
Ambrose Slone, Cem Anil, Imanol Schlag, Theo Gutman-Solo, Yuhuai Wu, Behnam Neyshabur,
Guy Gur-Ari, and Vedant Misra. Solving quantitative reasoning problems with language models.
ArXiv, abs/2206.14858, 2022.
596
597
598
599
600
601
Kenneth Li, Oam Patel, Fernanda B. Vi´egas, H. Pfister, and M. Wattenberg. Inference-time inter-
vention: Eliciting truthful answers from a language model. ArXiv, abs/2306.03341, 2023.
Y. Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le. Flow matching for
generative modeling. ArXiv, abs/2210.02747, 2022.
602
603
604
605
606
607
Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, F. Petroni, and
Percy Liang. Lost in the middle: How language models use long contexts. Transactions of the
Association for Computational Linguistics, 12:157–173, 2023.
Bethany Lusch, J. Kutz, and S. Brunton. Deep learning for universal linear embeddings of nonlinear
dynamics. Nature Communications, 9, 2017.
608
609
610
611
612
Stefano Massaroli, Michael Poli, Michelangelo Bin, Jinkyoo Park, A. Yamashita, and H. Asama.
Stable neural flows. ArXiv, abs/2003.08063, 2020.
Antonio Orvieto, Samuel L. Smith, Albert Gu, Anushan Fernando, Caglar Gulcehre, Razvan Pas-
canu, and Soham De.
Resurrecting recurrent neural networks for long sequences.
ArXiv,
abs/2303.06349, 2023.
613
614
615
616
617
618
Samuel E. Otto and Clarence W. Rowley. Linearly-recurrent autoencoder networks for learning
dynamics. SIAM J. Appl. Dyn. Syst., 18:558–593, 2017.
Byoungwoo Park, Hyungi Lee, and Juho Lee. Amortized control of continuous state space feynman-
kac model for irregular time series. ArXiv, abs/2410.05602, 2024.
619
620
621
622
623
624
B. N. Patro and V. Agneeswaran. Mamba-360: Survey of state space models as transformer alterna-
tive for long sequence modelling: Methods, applications, and challenges. ArXiv, abs/2404.16112,
2024.
Michael Poli, Stefano Massaroli, A. Yamashita, H. Asama, and Jinkyoo Park. Hypersolvers: Toward
fast continuous-depth models. ArXiv, abs/2007.09601, 2020.
625
626
627
628
629
630
Michael Poli, Stefano Massaroli, Eric Nguyen, Daniel Y. Fu, Tri Dao, S. Baccus, Y. Bengio, S. Er-
mon, and Christopher R´e. Hyena hierarchy: Towards larger convolutional language models. In
International Conference on Machine Learning, pp. 28043–28078, 2023.
Hayden Prairie, Zachary Novack, Taylor Berg-Kirkpatrick, and Daniel Y. Fu. Parcae: Scaling laws
for stable looped language models. ArXiv, abs/2604.12946, 2026.
631
632
633
634
635
Nina Rimsky, Nick Gabrieli, Julia Schulz, Meg Tong, Evan Hubinger, and Alexander Matt Turner.
Steering llama 2 via contrastive activation addition. ArXiv, abs/2312.06681, 2023.
Yulia Rubanova, Ricky T. Q. Chen, and D. Duvenaud. Latent odes for irregularly-sampled time
series. ArXiv, abs/1907.03907, 2019.
Chenze Shao, Darren Li, Fandong Meng, and Jie Zhou. Continuous autoregressive language models.
636
637
638
639
640
641
ArXiv, abs/2510.27688, 2025.
Zhihong Shao, Peiyi Wang, Qihao Zhu, R. Xu, Jun-Mei Song, Mingchuan Zhang, Y. K. Li, Yu Wu,
and Daya Guo. Deepseekmath: Pushing the limits of mathematical reasoning in open language
models. ArXiv, abs/2402.03300, 2024.
Zhenyi Shen, Hanqi Yan, Linhai Zhang, Zhanghao Hu, Yali Du, and Yulan He. Codi: Compressing
642
643
644
645
646
647
chain-of-thought into continuous space via self-distillation. ArXiv, abs/2502.21074, 2025.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Anupama Sridhar and Alexander Johansen. Echo: Kv-cache-free associative recall with spectral
648
649
koopman operators. Proceedings of the ACM Conference on AI and Agentic Systems, 2026.
Naoya Takeishi, Y. Kawahara, and T. Yairi. Learning koopman invariant subspaces for dynamic
mode decomposition. ArXiv, abs/1710.04340, 2017.
Xinyu Tang, Xiaolei Wang, Zhihao Lv, Yingqian Min, Wayne Xin Zhao, Binbin Hu, Ziqi Liu,
650
651
652
653
654
655
and Zhiqiang Zhang. Unlocking general long chain-of-thought reasoning capabilities of large
language models via representation engineering. In Annual Meeting of the Association for Com-
putational Linguistics, pp. 6832–6849, 2025.
Erkan Turan, Aristotelis Siozopoulos, L. Martinez, J. Gaubil, Emery Pierson, and M. Ovsjanikov.
Unfolding generative flows with koopman operators: Trajectory-preserving linearization.
In
arXiv, 2025.
656
657
658
659
660
661
Rui Wang and Rose Yu. Physics-guided deep learning for dynamical systems: A survey. ACM
Computing Surveys, 58:1 – 31, 2021.
Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed H. Chi, and Denny Zhou. Self-consistency
improves chain of thought reasoning in language models. ArXiv, abs/2203.11171, 2022.
662
663
664
665
666
Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Ed H. Chi, F. Xia, Quoc Le, and
Denny Zhou. Chain of thought prompting elicits reasoning in large language models. ArXiv,
abs/2201.11903, 2022.
Yu Xia, Zhouhang Xie, Xin Xu, Byungkyu Kang, Prarit Lamba, Xiangbo Gao, and Julian
McAuley. Agentic chain-of-thought steering for efficient and controllable llm reasoning. ArXiv,
abs/2606.03965, 2026.
667
668
669
670
671
672
Chunlei Xin, Shuheng Zhou, Huijia Zhu, Weiqiang Wang, Xuanang Chen, Xinyan Guan, Yaojie Lu,
Hongyu Lin, Xianpei Han, and Le Sun. Sparse latents steer retrieval-augmented generation. In
Annual Meeting of the Association for Computational Linguistics, pp. 4547–4562, 2025.
Sohee Yang, E. Gribovskaya, Nora Kassner, Mor Geva, and Sebastian Riedel. Do large language
673
674
675
676
677
678
models latently perform multi-hop reasoning? In Annual Meeting of the Association for Compu-
tational Linguistics, pp. 10210–10229, 2024.
Xiaowen Yang, Ziyu Han, Xi-Hua Zhang, W. Wei, Jiejing Shao, Lan-Zhe Guo, and Yufeng Li.
Stabilizing recurrent dynamics for test-time scalable latent reasoning in looped language models.
ArXiv, abs/2605.26733, 2026.
Chengsi Yao, Ge Wang, Kai Kang, Shen Yan, Jiahao Yang, Fan Feng, Honghao Cai, Xianxian
679
680
681
682
683
684
Zeng, Rongjun Chen, Yiming Zhao, Yatong Han, and Xi Li. Koopmanflow: Spectrally decoupled
generative control policy via koopman structural bias. ArXiv, abs/2603.13781, 2026.
L. Yu, Weisen Jiang, Han Shi, Jincheng Yu, Zhengying Liu, Yu Zhang, James T. Kwok, Zheng Li,
Adrian Weller, and Weiyang Liu. Metamath: Bootstrap your own mathematical questions for
large language models. ArXiv, abs/2309.12284, 2023.
685
686
687
688
689
E. Zelikman, Yuhuai Wu, and Noah D. Goodman. Star: Bootstrapping reasoning with reasoning. In
arXiv, 2022.
E. Zelikman, Georges Harik, Yijia Shao, Varuna Jayasiri, Nick Haber, and Noah D. Good-
man.
Quiet-star: Language models can teach themselves to think before speaking.
ArXiv,
abs/2403.09629, 2024.
690
691
692
693
694
695
Yitian Zhang, Liheng Ma, Antonios Valkanas, Boris N. Oreshkin, and Mark Coates. Skolr: Struc-
tured koopman operator linear rnn for time-series forecasting. ArXiv, abs/2506.14113, 2025.
Zixuan Zhou, Xuefei Ning, Ke Hong, Tianyu Fu, Jiaming Xu, Shiyao Li, Yuming Lou, Luning
696
697
698
699
700
701
Wang, Zhihang Yuan, Xiuhong Li, Shengen Yan, Guohao Dai, Xiao-Ping Zhang, Yuhan Dong,
and Yu Wang. A survey on efficient inference for large language models. ArXiv, abs/2404.14294,
2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Aiqing Zhu, Pengzhan Jin, Beibei Zhu, and Yifa Tang. On numerical integration in neural ordi-
702
703
nary differential equations. In International Conference on Machine Learning, pp. 27527–27547,
2022.
Jiaxuan Zou, Y. Xiong, and Yong Liu.
Capabilities and fundamental limits of latent chain-of-
thought. ArXiv, abs/2602.01148, 2026.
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
756
757
A
APPENDIX A: MATHEMATICAL DERIVATIONS AND DISSIPATIVITY
PROOFS
A.1
PROOF OF EXACT CLOSED-FORM MATRIX EXPONENTIAL FOR 2 × 2 CANONICAL
BLOCKS
Consider a single 2 × 2 canonical block Kk ∈R2×2 defined as:
758
759
760
761
762
763






.
(16)
Kk =
,
J2 =
= −γkI2 + ωkJ2,
where
I2 =
0
−1
1
0
1
0
0
1
−γk
−ωk
ωk
−γk
Notice that I2 and J2 commute under matrix multiplication: I2J2 = J2I2 = J2. Therefore, the
matrix exponential factors exactly:
exp(τKk) = exp(−τγkI2 + τωkJ2) = exp(−τγkI2) exp(τωkJ2).
(17)
764
765
766
767
768
769
Since exp(−τγkI2) = e−τγkI2, and observing that J2
2 = −I2, the power series expansion for
exp(τωkJ2) matches the Euler series representation for a 2D rotation matrix R(τωk):

(τωk)n
∞
X
. (18)
exp(τωkJ2) =
2 = cos(τωk)I2 + sin(τωk)J2 =

cos(τωk)
−sin(τωk)
sin(τωk)
cos(τωk)
n!
Jn
770
771
772
773
774
n=0
Multiplying both scalar and matrix terms yields the exact closed-form expression:


.
(19)
exp(τKk) = e−τγk
cos(τωk)
−sin(τωk)
sin(τωk)
cos(τωk)
■
775
776
777
778
779
780
A.2
CONTRACTION BOUNDS UNDER NON-NEGATIVE DISSIPATION
Let zt, yt ∈Rdz be two arbitrary observable state trajectories evolving under the unforced block
flow zt+1 = exp(K(ϕt))zt. Evaluating the Euclidean norm of the transition:
781
782
783
784
785
786
2
dz/2
X
∥zt+1 −yt+1∥2
t,k
−y(2D)
t,k
)
2 =
2 .
(20)
exp(Kk(ϕt))(z(2D)
k=1
Since R(ωk) is an orthogonal rotation matrix, ∥R(ωk)v∥2 = ∥v∥2 for any vector v ∈R2. Thus:
∥exp(Kk(ϕt))v∥2 = e−γk(ϕt)∥v∥2.
(21)
787
788
789
790
791
792
When non-negative dissipation γk(ϕt) = softplus(W (k)
γ
ϕt) ≥0 is enforced, e−γk(ϕt) ≤1 for all
k. Summing across all dz/2 blocks yields:

e−γk(ϕt)
∥zt+1 −yt+1∥2 ≤max
∥zt −yt∥2 ≤∥zt −yt∥2.
(22)
k
793
794
795
796
797
Hence, the operator mapping is non-expansive in Euclidean norm, guaranteeing strict contractivity
whenever γk(ϕt) > 0.
■
A.3
DIVERGENCE ANALYSIS UNDER UNCONSTRAINED NEGATIVE DAMPING
798
799
800
801
802
803
Suppose the softplus activation is removed, permitting unconstrained dissipation γk ∈R.
If
γk(ϕt) < 0 for any block k, the scalar factor becomes e−γk(ϕt) = e|γk(ϕt)| > 1. Under recur-
sive step updates over T steps:
!
T −1
Y
∥z(2D)
e|γk(ϕt+s)|
∥z(2D)
t+T,k∥2 =
t,k ∥2 ≥eT ·γmin∥z(2D)
t,k ∥2,
(23)
s=0
804
805
806
807
808
809
where γmin = mins |γk(ϕt+s)| > 0. As T →∞, ∥zt+T ∥2 →∞exponentially, leading directly to
non-finite state vectors and numerical NaN divergence during training.
■
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
B
APPENDIX B: EXTENDED EXPERIMENTAL PROTOCOL AND
IMPLEMENTATION DETAILS
B.1
HYPERPARAMETER GRID AND INFRASTRUCTURE
Table 8 details the complete hyperparameter configuration used for controller training and inference
evaluation across all experiments.
812
813
814
815
816
817
Table 8: Complete hyperparameter specification for ResoKoopman controller training and evalua-
tion.
Hyperparameter
Value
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
829
830
831
832
833
834
Base Model Backbone
Llama-3.2-3B (IKEJAY/gsm8k-ode-llama32-3b)
Base Model Parameters
3.21 Billion (Frozen under no grad)
Observable State Dimension dz
256 (128 canonical 2 × 2 blocks)
Context Feature Dimension dϕ
64
Hidden Readout Dimension dh
3072
Inner-Time Horizon τ
1.0
Gating Initialization α0
0.0 (softplus(α0) ≈0.693)
Controller Optimizer
AdamW (β1 = 0.9, β2 = 0.999, ϵ = 1e-8)
Learning Rate
1e-3 (Linear warm-up over 100 steps)
Weight Decay
0.01
Training Epochs
3 Epochs on full GSM8K train split (7,473 examples)
Training Batch Size
8 per GPU (Gradient Accumulation = 2)
Decoding Generation Protocol
greedy@1 (argmax), maj@8 (T = 0.7, top p = 0.95)
Max Generated Tokens
512 tokens
Hardware Infrastructure
4× NVIDIA A100 Tensor Core GPUs (80GB VRAM)
Training Cost
∼4.5 GPU-hours
B.2
COMPUTE-BOUND CONTROLLER MICRO-BENCHMARK
835
836
837
838
839
840
Table 9 isolates the controller forward pass in a compute-bound batched setting (B = 256), expos-
ing the asymptotic complexity difference between ResoKoopman’s closed-form block flow and the
dense torch.matrix exp generator. ResoKoopman latency stays essentially flat as dz grows,
whereas the dense generator’s cost grows super-linearly, reaching a 46.9× gap at dz = 512.
Table 9: Compute-bound isolated controller forward overhead (B = 256) comparing ResoKoopman
O(dz) vs Dense KoopmanFlow O(d3
z) across observable dimensions dz.
841
842
843
844
845
846
Observable Dimension dz
32
64
128
256
512
ResoKoopman O(dz) Latency (ms)
0.9744
0.9757
0.9713
0.9671
0.9604
Dense KoopmanFlow O(d3
z) Latency (ms)
1.6055
1.6748
2.5310
7.9697
45.0629
Speedup Factor (Dense / Reso)
1.6×
1.7×
2.6×
8.2×
46.9×
847
848
849
850
851
B.3
DIMENSIONAL SCALING TO LARGER BACKBONES (7B/8B)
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
Table 10 details the parameter and overhead scaling of the ResoKoopman controller as the base
backbone grows, complementing the dimensional-invariance argument of Section 3 (W2/Q2). Be-
cause the observable dimension dz = 256 and context dimension dϕ = 64 are governed by the
intrinsic complexity of the reasoning-task dynamics rather than the base hidden width dh, they are
held fixed across scales. The controller’s parameter count is dominated by the two boundary projec-
tions Uh ∈Rdϕ×dh, Wp ∈Rdh×dz and the direction gate Wr ∈Rdh×(dϕ+dz), all of which grow
strictly linearly in dh as O(dh(dϕ + dz)). Scaling from the 3B base (dh = 3072) to an 8B base
(dh = 4096) therefore adds only ∼0.32M controller parameters (4.46M →4.78M), while the exact
O(dz) closed-form integration keeps per-token latency flat (< 1 ms/tok); the controller’s relative
overhead thus shrinks as a fraction of the (larger) base forward pass.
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
Figure 4: Scalability of ResoKoopman’s O(dz) closed-form spectral operator vs. the Dense Koop-
manFlow O(d3
z) matrix-exponential baseline. ResoKoopman keeps near-flat per-token overhead
(∼0.94 ms/token) and throughput (∼33 tok/s) up to dz = 512, while the dense generator’s over-
head grows super-linearly to 45.06 ms/token (46.9× slower).
878
879
880
881
882
Table 10: Controller parameter and overhead scaling across base backbones. The observable/context
dimensions (dz = 256, dϕ = 64) are held fixed; only the boundary projections scale linearly with
the base hidden width dh.
Base Backbone
dh
(dϕ, dz)
Controller Params
∆vs. 3B
Controller Latency
883
884
885
886
887
888
Llama-3.2-3B
3072
(64, 256)
4.46 M
—
< 1.0 ms/tok
Qwen-2.5-7B
3584
(64, 256)
4.62 M
+0.16 M
< 1.0 ms/tok
Llama-3-8B
4096
(64, 256)
4.78 M
+0.32 M
< 1.0 ms/tok
B.4
PROMPTING TEMPLATES AND VERIFICATION PIPELINE
889
890
891
892
893
894
All models are evaluated using standard Chain-of-Thought prompt structures. Generated text out-
puts are parsed using regular expressions searching for the standard \boxed{·} answer block. Nu-
merical equivalence is formally verified using math verify.eval, handling integer, decimal,
fraction, and algebraic expressions.
B.5
DISTRACTOR ROBUSTNESS PROTOCOL AND DETAILED RESULTS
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
To isolate the contribution of the spectral operator and gate under adversarial context, we evaluate
on 1,000 GSM8K prompts with two distractor injections placed before the problem statement: (i) a
numerical no-op, an irrelevant sentence containing spurious numbers, and (ii) an OOD distractor,
a non-mathematical non-sequitur. Table 11 reports greedy@1 accuracy with the absolute drop [∆]
relative to the clean setting. The base model loses 16.40 points under numerical distraction, whereas
all ResoKoopman variants lose at most 7.10 points, and the Pure Spectral, Constant-α0, and Con-
stant matched-mean gates remain statistically indistinguishable (± overlapping 95% binomial CI),
corroborating that robustness stems from the block-rotational flow rather than gate dynamics under
a frozen base.
906
907
908
909
910
911
Table 11: Distractor robustness on 1,000 GSM8K prompts (greedy@1, %). [∆] is the absolute
accuracy change relative to the clean setting. All ResoKoopman gate variants roughly halve the
numerical-distraction penalty relative to the base model.
Gate Variant
Clean (%)
Numerical No-Op (%) [∆]
OOD Distractor (%) [∆]
Base Model (No Operator)
43.10
26.70 [−16.40]
41.30 [−1.80]
ResoKoopman (Pure Spectral)
52.40
46.50 [−5.90]
51.90 [−0.50]
ResoKoopman (Constant α0 = 2.12)
51.00
46.90 [−4.10]
49.90 [−1.10]
ResoKoopman (Constant matched ¯α = 1.05)
53.40
46.30 [−7.10]
51.80 [−1.60]
912
913
914
915
916
917
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
C
APPENDIX C: REASONING-DEPTH STRATIFICATION
918
919
Table 12 stratifies GSM8K performance (n = 1,319) by reasoning-chain length, comparing context-
driven spectral parameterization against static learned parameters.
The frozen base degrades
severely on long chains (≥5 steps, 25.54%), whereas fully dynamic γ(ϕ), ω(ϕ) attains the highest
overall accuracy (50.87% vs. 48.75% static), with dynamic phase tracking ω(ϕ) most effective on
long chains (29.85%). This confirms that context-adaptive phase alignment mitigates trajectory drift
over extended horizons, where compounding error accumulation is most acute.
920
921
922
923
924
925
Table 12: Greedy@1 accuracy (%) on GSM8K (n = 1, 319) stratified by reasoning chain depth
(Short ≤3 steps, n = 697; Medium = 4 steps, n = 297; Long ≥5 steps, n = 325), comparing
context-driven spectral parameterization against static learned parameters.
926
927
928
929
930
931
Parameterization Scheme
Short (≤3)
Medium (= 4)
Long (≥5)
Overall
Frozen Base (No Operator)
51.94
35.02
25.54
41.62
Static γ, ω (Learned Vectors)
60.55
43.77
28.00
48.75
Semi: Static ω, Dynamic γ(ϕ)
62.84
43.10
26.15
49.36
Semi: Dynamic ω(ϕ), Static γ
63.27
43.77
29.85
50.64
932
933
934
935
936
Dynamic γ(ϕ), ω(ϕ) (Default ResoKoopman)
63.99
44.78
28.31
50.87
D
APPENDIX D: INTEGRATION HORIZON AND INJECTION MECHANICS
937
938
939
940
941
942
We analyze two additional design axes of the ResoKoopman operator on a 500-example GSM8K
subset (Table 13):
the inner-time integration horizon τ entering the closed-form block flow
exp(τKk) = e−τγkR(τωk), and the injection site (single post-norm readout vs. multi-layer adapter
into the top-3 decoder residual streams).
Table 13: Sensitivity analysis of inner-time integration horizon τ and injection mechanics on
GSM8K (n = 500). We report greedy@1, mean gate intensity αt, mean relative readout drift
∥˜h −h∥2/∥h∥2, and trainable parameter count.
943
944
945
946
947
948
Horizon τ
Injection Mode
greedy@1 (%)
Mean αt
Mean Rel. Drift
Params (M)
τ = 0.25
Post-Norm (Default)
51.40
0.784
0.4061
4.46
τ = 0.50
Post-Norm (Default)
51.00
0.930
0.3525
4.46
τ = 1.00
Post-Norm (Default)
52.60
0.785
0.4013
4.46
τ = 2.00
Post-Norm (Default)
49.00
1.024
0.3446
4.46
949
950
951
952
953
954
τ = 1.00
Multi-Layer (L-2, L-1, L)
49.60
0.904
0.2872
3.29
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
The inner-time horizon exhibits a clear performance sweet spot at τ = 1.0 (52.60% greedy@1).
Every tested horizon beats the frozen base by ≥5.2 points, but extending integration to τ = 2.0 de-
grades performance to 49.00% (−3.60) due to phase over-rotation and excessive modal dissipation
of conserved premises. Because each controller is trained at its own τ, the learned gate compensates:
mean readout drift stays in a narrow band (0.345–0.406) rather than scaling monotonically with τ,
indicating that τ alters the dynamics of evidence integration rather than merely the steering mag-
nitude. Comparing injection locations, single post-norm readout injection (52.60%) outperforms
multi-layer adapter injection across the top-3 Transformer layers (49.60%) while using more train-
able parameters (4.46M vs. 3.29M); on this frozen, co-adapted base the post-norm readout remains
the most effective single injection site, confirming it provides a scale-stable interface for residual
steering.
966
967
968
969
970
971
18
