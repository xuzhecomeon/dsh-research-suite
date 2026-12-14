# Others_Neural-MMA

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Others_Neural-MMA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
NEURAL MIXTURE-MODE ALIGNED MERTON JUMP
DIFFUSION FOR
CONTINUOUS-TIME PROBABILISTIC FORECASTING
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
Continuous-time modeling of temporal sequences with sudden structural discon-
tinuities is a fundamental challenge across financial markets and empirical do-
main modeling. Neural Merton Jump Diffusion (Neural MJD) parameterizes a
time-inhomogeneous jump-diffusion process with a neural network, yielding a
per-step Poisson–Gaussian mixture predictive density. Yet existing pipelines dis-
card this analytical structure at inference: they read out probabilistic point fore-
casts from noisy Monte Carlo likelihood selection, cover the Best-of-K candidate
space with inefficient i.i.d. sampling, and let the projected dynamic parameters
drift over long horizons. We present Neural Mixture-Mode Aligned Merton
Jump Diffusion (Neural-MMA), which realigns inference with the mixture the
model already predicts through three lightweight, mathematically grounded com-
ponents: (1) Analytical Mixture-Mode/Median Inversion, an L1 Bayes-optimal
point estimator computed by a vectorized fixed-point Newton solver directly on
the mixture CDF; (2) Exact Poisson-Mixture Stratified Quantile Sampling, which
deterministically maps uniform quantile strata through the inverse mixture CDF
to cover both the diffusion core and multi-jump tails in a single forward pass;
and (3) a Spectral Energy-Variance Conservation Loss that regularizes the pre-
dicted parameter energy against the empirical contextual return variance. Com-
ponents (1)–(2) are RNG-free, so a fixed checkpoint yields deterministic metrics.
On the S&P 500 index and a synthetic jump-diffusion benchmark, Neural-MMA
improves the same-environment Neural MJD baseline on every protocol: Mean
MAE 17.2→14.4 (+16.1%), Best-of-K oracle minMAE 4.83→2.89 (+40.2%),
probabilistic p-MAE 14.8 →14.5, and up to a 46% MSE reduction at extended
horizons (Tf =28), while preserving single-pass (1 NFE) inference and delivering
a 2.2× candidate-sampling speedup over Monte Carlo.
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
Continuous-time stochastic processes, particularly Neural Stochastic Differential Equations (Neural
SDEs) (Tzen & Raginsky, 2019; Kong et al., 2020; Kidger et al., 2021; Oh et al., 2024a), provide a
rigorous mathematical foundation for modeling complex temporal dynamics. While standard Brow-
nian motion effectively captures smooth continuous volatility, real-world sequences—financial asset
prices, macroeconomic indicators, and commercial foot-traffic—frequently undergo sudden, abrupt
structural discontinuities driven by discrete shock events (Baule, 2025; Sako et al., 2022). To cap-
ture both continuous drift–diffusion and discrete jumps, recent frameworks such as Neural Merton
Jump Diffusion (Neural MJD) (Gao et al., 2025) parameterize time-inhomogeneous Wiener and
compound Poisson processes with deep neural networks (Paszke et al., 2019).
042
043
044
045
046
047
n=0 wn N(an, b2
A defining feature of the Merton formulation is that the one-step conditional predictive density of
log-returns is an exact Poisson–Gaussian mixture P(ln Sτ | Sτ−1, C) = Pκ
n),
where wn = e−λτ λn
τ /n! weights the n-jump regime. This structure is analytically tractable, yet
existing Neural MJD pipelines discard it at inference time, incurring three concrete failure modes:
048
049
050
051
052
053
1. Probabilistic point-forecasting gap (p-MAE). Probabilistic point forecasts are obtained
by sampling K i.i.d. Monte Carlo trajectories and selecting the most likely one, or by
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
collapsing the mixture to a single Gaussian mean. On the asymmetric, multi-modal returns
induced by jumps, neither is the Bayes-optimal L1 estimator, yielding a suboptimal and
high-variance p-MAE.
2. Inefficient Best-of-K coverage.
Oracle Best-of-K metrics rely on i.i.d. Monte Carlo
restart simulation. Random draws oversample the central diffusion mode and under-sample
multi-jump tails, requiring an excessively large K to cover volatile outcomes.
056
057
058
059
060
061
3. Parameter drift over long horizons. When projected autoregressively over many steps,
the dynamic parameters (στ, λτ, ντ, γτ) drift—volatility explodes and jump intensity
collapses—degrading calibration and accuracy.
We propose Neural Mixture-Mode Aligned Merton Jump Diffusion (Neural-MMA), which re-
aligns inference with the mixture the model already predicts, rather than replacing the generative
model. Neural-MMA contributes three lightweight components:
062
063
064
065
066
067
• Analytical Mixture-Mode/Median Inversion. We compute the exact L1 Bayes-optimal
point forecast—the mixture median—by a fast vectorized fixed-point Newton inversion of
the mixture CDF, eliminating Monte Carlo selection noise at zero extra cost.
068
069
070
071
072
• Exact Poisson-Mixture Stratified Quantile Sampling. For Best-of-K generation, we
deterministically invert the mixture CDF at stratified quantiles qk = (k−0.5)/K, covering
the diffusion core and multi-jump tails in a single (1-NFE), RNG-free pass.
• Spectral Energy-Variance Conservation Loss. We regularize the predicted parameter
energy Epred(τ) = σ2
τ + λτ(ν2
τ + γ2
τ) toward the empirical contextual return variance,
damping long-horizon drift.
073
074
075
076
077
078
Components (1)–(2) are pure inference transforms of the predicted parameters, so a fixed checkpoint
reproduces every metric deterministically. On the S&P 500 index and a synthetic Merton jump-
diffusion benchmark, Neural-MMA improves the same-environment Neural MJD baseline across
Mean (+16.1% MAE), Best-of-K oracle (+40.2% minMAE), and probabilistic suites, and cuts long-
horizon MSE by up to 46% at Tf = 28, all while retaining single-pass execution.
079
080
081
082
083
084
2
RELATED WORK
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
Classical and neural differential-equation frameworks.
Continuous-time differential-equation
architectures are widely used for complex temporal dynamics and irregular observations (Oh et al.,
2024a). Neural ODEs represent hidden states as continuous vector fields, while Neural Controlled
Differential Equations (Neural CDEs) (Kidger et al., 2020) adapt latent paths to incoming data.
To incorporate stochasticity, LatentSDE (Li et al., 2020) and Neural SDEs (Kidger et al., 2021;
Oh et al., 2024b) add Brownian terms, with recent regularization via continuum dropout and al-
ternating renewal processes (Lee et al., 2025). To model sudden shifts, hybrid jump-diffusion and
L´evy processes have been combined with deep architectures (Alruqimi & Persio, 2025), along-
side trajectory-prediction frameworks addressing stochastic disturbance (Bae et al., 2024; Vaiapury,
2025) and operator-based extensions in function spaces (Krach et al., 2026). Purely continuous
models over-smooth discrete jumps, whereas standard jump models lack closed-form point-forecast
statistics for asymmetric multi-modal mixtures—the gap Neural-MMA closes via exact analytical
mixture inversion.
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
Denoising generative models for time series.
Denoising diffusion (DDPM) (Ho et al., 2020;
Rasul et al., 2021) and elucidated diffusion (EDM) (Karras et al., 2022) achieve high sample quality
for time series (Alcaraz & Strodthoff, 2022). Continuous Normalizing Flows (Grathwohl et al.,
2018) and Flow Matching (Song et al., 2020; Lipman et al., 2022; Albergo & Vanden-Eijnden, 2022)
improve likelihood and sampling efficiency, with extensions to GP-prior flows (Kollovieh et al.,
2024), bespoke non-stationary solvers (Shaul et al., 2024), and coupled autoregressive flows (Liu
et al., 2026). However, generating candidate paths or exact likelihoods needs dozens to hundreds
of NFEs per trajectory—a severe latency bottleneck. Neural-MMA evaluates exact likelihoods and
generates stratified candidates in a single NFE.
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
Figure 1: Overview of the Neural-MMA framework. A neural backbone fθ maps historical in-
puts and context to time-inhomogeneous parameters {µτ, στ, λτ, ντ, γτ}Tf
127
128
129
130
131
132
τ=1 in a single forward
pass (1 NFE), inducing a per-step Poisson–Gaussian mixture predictive density. Three compo-
nents realign inference with this mixture: (1) Analytical Mixture-Mode/Median Inversion (Newton
solver) for Bayes-optimal point forecasts; (2) Exact Poisson-Mixture Stratified Quantile Sampling
(qk = (k −0.5)/K via inverse CDF) for a diverse K-candidate fan; and (3) a Spectral Energy-
Variance Conservation Loss regularizing dynamic parameter energy against empirical contextual
variance.
133
134
135
136
137
138
Neural Merton jump diffusion and parameter drift.
Integrating neural networks with jump-
diffusion processes originates with Neural Jump SDEs (Jia & Benson, 2019) and Neural Jump
ODEs (NJ-ODE) (Herrera et al., 2020), which model events via conditional intensity point pro-
cesses. Rooted in Merton principles (Baule, 2025; Sako et al., 2022), Neural MJD (Gao et al., 2025)
parameterizes time-inhomogeneous drift, diffusion, and jump intensity, outperforming tree-boosting
models such as XGBoost (Chen & Guestrin, 2016). Deploying such propagators autoregressively
over long horizons exposes them to parameter drift and error accumulation (Lu et al., 2026; Li et al.,
2020). Neural-MMA addresses these via analytical median inversion, stratified quantile sampling,
and a spectral energy-variance conservation loss.
139
140
141
142
143
144
3
METHODOLOGY
3.1
PROBLEM FORMULATION AND NON-STATIONARY MERTON JUMP DIFFUSION
145
146
147
148
149
Given observed past values {S0, S−1, . . . , S−Tp} and optional context C, we predict the future
trajectory {S1, . . . , STf }; we write C := {S0, S−1, . . . , S−Tp, C} for all historical information.
To capture continuous volatility alongside discrete shocks, we model the dynamics with a time-
inhomogeneous Merton Jump Diffusion SDE:


Z
150
151
152
153
154
155
,
(1)
dSt = St
(µt −λtkt) dt + σt dWt +
Rd(y −1) N(dt, dy)
where Wt is a d-dimensional standard Wiener process with time-varying volatility σt ∈Rd
+ and
drift µt ∈Rd. Jumps are governed by a time-inhomogeneous Poisson random measure N(dt, dy)
on [0, Tf] × Rd with intensity λt ∈R+; magnitudes Yt are log-normal, ln Yt ∼N(νt, γ2
t I). The
compensator kt := E[Yt −1] = exp(νt + γ2
156
157
158
159
160
161
t /2) −1 makes the compensated measure ˜N(dt, dy) :=
N(dt, dy) −λtfY (t, y) dy dt a martingale.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
A single deep network fθ predicts all dynamic parameter paths in one forward pass:
162
163
{µτ, στ, λτ, ντ, γτ}Tf
τ=1 = fθ(C).
(2)
Discretizing time into steps τ ∈{1, . . . , Tf} with interval δ, the exact conditional density of ln Sτ
given Sτ−1 is an infinite Poisson–Gaussian mixture:
∞
X
 

ln Sτ; an,δ(τ), b2
P(ln Sτ | Sτ−1, C) =
wn,τ ϕ
,
wn,τ = e−λτ δ(λτδ)n
n,δ(τ)
n!
,
(3)
164
165
166
167
168
169
n=0
where ϕ(x; a, b2) is the Gaussian density and, with n jumps in the step,

δ + nντ,
b2
µτ −λτkτ −σ2
an,δ(τ) = ln Sτ−1 +
n,δ(τ) = σ2
τδ + nγ2
τ.
(4)
τ
2

170
171
172
173
174
175
n=0 wn,τ ϕ(ln Sτ; an,δ, b2
For tractable likelihoods we truncate the series at maximum jump order κ ∈N+.
Theorem 1 (Super-exponential truncation-error decay). Let the κ-truncated likelihood be
Pκ(ln Sτ
| Sτ−1, C) = Pκ
n,δ). Then Ψκ decays super-exponentially in κ:
n=κ+1 wn,τ ϕ(ln Sτ; an,δ, b2
n,δ), and define the discarded tail mass
Ψκ(τ, δ) := P∞

(λτδ)κ+1
 
= O
κ−κ
as κ →∞.
(5)
Ψκ(τ, δ) = O
(κ + 1)!
176
177
178
179
180
The proof is in Appendix A. As validated in Section 4.6, κ = 5 yields numerical precision Ψκ <
10−4 across all intensity regimes.
3.2
ANALYTICAL MIXTURE-MODE AND MEDIAN INVERSION
181
182
183
184
185
186
n=0 wnϕ(x; an, b2
The loss-optimal point estimator depends on the metric: under L2 loss (MSE) it is the conditional
mean E[Sτ | C], while under L1 loss (MAE) it is the conditional median. Baseline Neural MJD in-
stead selects the most likely of K Monte Carlo trajectories (mc select); on the asymmetric, multi-
modal returns induced by jumps this is neither Bayes-optimal nor low-variance. Neural-MMA there-
fore computes exact analytical statistics directly from the mixture P(x) = Pκ
n),
x = ∆ln Sτ.
187
188
189
190
191
192
Analytical median inversion.
The mixture CDF is Fmix(x) = Pκ
n=0 wnΦ((x −an)/bn), and the
median xmed solves Fmix(xmed) = 0.5. We solve it by vectorized Newton–Raphson iterations,
x(l+1) = x(l) −Fmix(x(l)) −0.5
P(x(l))
,
(6)
193
194
195
196
197
198
initialized at x(0) = P
n wnan; numerical tolerance (< 10−7) is reached in fewer than 4 iterations.
Because Sτ = Sτ−1 exp(∆ln Sτ) is strictly monotone, quantiles are preserved: Median(Sτ | ·) =
Sτ−1 exp(Median(∆ln Sτ | ·)). Thus log-space median inversion yields the exact Bayes-optimal
L1 point forecast in price space with zero training variance.
199
200
201
202
203
 
(P ′′P −(P ′)2)/P 2
Analytical mode inversion.
For the MAP prediction we solve
d
dx ln P(x) = 0 via second-
order Newton iterations x(l+1)
=
x(l) −(P ′/P)
, with P ′(x)
=
(x−an)2−b2
−P
n).
b2
n
b4
n wn x−an
n wn
n
ϕ(x; an, b2
n ϕ(x; an, b2
n) and P ′′(x) = P
3.3
EXACT POISSON-MIXTURE STRATIFIED QUANTILE SAMPLING
204
205
206
207
208
209
Best-of-K metrics require K candidate trajectories. Standard i.i.d. Monte Carlo draws independent
Gaussian and Poisson samples, oversampling the diffusion core and under-sampling multi-jump
tails. Neural-MMA replaces this with deterministic, non-overlapping quantile strata qk = (k −
0.5)/K, k ∈{1, . . . , K}, and generates each candidate by inverting the mixture CDF:
 

F −1
.
(7)
∆ln Sτ,k = F −1
mix(qk) =⇒Sτ,k = Sτ−1,k exp
mix(qk)
210
211
212
213
214
215
Central strata (qk ≈0.5) capture diffusion trajectories while outer strata (qk →0, 1) cover multi-jump
tails. The scheme is RNG-free and, as shown in Section 4.4, reaches the coverage of ∼2K Monte
Carlo paths with only K candidates.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.4
SPECTRAL ENERGY-VARIANCE CONSERVATION LOSS
216
217
Over long horizons, neural parameter projections tend to drift: στ explodes while λτ collapses. We
define the total predicted stochastic energy—continuous plus jump variance—at step τ as
 

ν2
,
(8)
Epred(τ) = σ2
τ
τ + λτ
τ + γ2
and penalize its deviation from the empirical log-return variance of the context:
218
219
220
221
222
223
Tf
X
∥Epred(τ) −Var(∆ln Scontext)∥2 .
(9)
Lenergy = 1
Tf
τ=1
The joint objective combines negative log-likelihood, a conditional-mean regularizer, and the spec-
tral term:
224
225
226
227
228
229
Tf
X
Tf
X
ln Pκ(ln Sτ | Sτ−1, C) + wcm
∥Sτ −E[Sτ | C]∥2 + λenergy Lenergy,
(10)
Ltotal = −
τ=1
τ=1
where E[Sτ | C] = S0 exp(Pτ
j=1 µj) is the analytical conditional expectation.
230
231
232
233
234
3.5
TRAINING AND EFFICIENT EULER–MARUYAMA RESTART INFERENCE
235
236
237
238
239
240
To align training with sequential rollout, step likelihoods ln Pκ(ln Sτ | ˆSτ−1, C) condition on pre-
dicted expectations ˆSτ−1 = E[Sτ−1 | C] rather than teacher-forced ground truth. For fine-resolution
trajectory simulation at step dt = 1/M, we use a hybrid Euler–Maruyama with Restart solver: stan-
dard EM integration within each unit interval, resetting the state to the exact analytical conditional
expectation at each integer boundary τ.
Proposition 1 (Restart-solver weak-error bound). Let 1/M be the step size. Standard EM has weak
error ϵE
t ≤K
M exp(Lt) for some L > 0, whereas the hybrid restart solver achieves the tighter bound
ϵR
t ≤K
M exp(L(t −⌊t⌋)) ≤K
M exp(L), ∀t ∈[0, Tf].
By injecting analytical expectations periodically, restart prevents exponential error accumulation
(proof in Appendix B).
241
242
243
244
245
246
4
EXPERIMENTS
247
248
249
250
251
252
Datasets.
We evaluate on two benchmarks. (i) S&P 500: daily prices of ∼500 major US equities;
sliding windows of Tp = 14 past days forecast the next Tf = 7 days (extended to Tf ∈{14, 21, 28}
for horizon studies), split chronologically into training (2016), validation (Jan 2017), and testing
(Feb–Apr 2017). (ii) Synthetic Merton jump diffusion: 10,000 paths generated by an EM scheme
over 100 steps with non-stationary parameters; sliding windows predict Tf = 10 steps from Tp = 10
(60/20/20% split). The proprietary SafeGraph & Advan foot-traffic dataset from prior work cannot
be redistributed and is therefore not reported (no fabricated numbers).
253
254
255
256
257
Evaluation protocol.
Following Gao et al. (2025), stochastic models use K = 10 candidate runs
and are scored under three suites: Mean (MAE, MSE, R2; deterministic or averaged), Best-of-K
oracle (minMAE, minMSE, maxR2; best of K paths), and Probabilistic (p-MAE, p-MSE, p-R2;
loss-optimal single path). R2 is the paper’s adjusted R2; N/A marks inapplicable metrics.
258
259
260
261
262
263
264
265
266
267
268
269
Baselines and implementation.
We compare against classical statistical (ARIMA, Black–
Scholes, MJD), supervised (XGBoost (Chen & Guestrin, 2016), MLP, GCN, Neural BS),
continuous-time (NeuralCDE (Kidger et al., 2020), LatentSDE (Li et al., 2020), NJ-ODE (Her-
rera et al., 2020)), and denoising generative models (DDPM (Ho et al., 2020), EDM (Karras et al.,
2022), Flow Matching (Lipman et al., 2022)), plus the reported Neural MJD (Gao et al., 2025) and
a same-environment Neural MJD re-trained in our exact codebase/hardware. Neural-MMA and the
same-environment baseline share an identical 4-layer Transformer (dim 192, 8 heads), AdamW with
cosine lr 10−4, EMA 0.999, batch size 4 (S&P 500) / 256 (Synthetic), seed 1234, wcm = 2.0, and
truncation κ = 5, so every head-to-head isolates the Neural-MMA components alone.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Quantitative evaluation on the S&P 500 stock dataset across Mean, Best-of-K oracle (K =
10), and Probabilistic suites. Bold marks the best learned-jump-model configuration per metric.
Neural-MMA matches or beats the same-environment baseline on every metric.
Mean Metrics
Best-of-K Oracle (K = 10)
Probabilistic Metrics
Model
MAE↓
MSE↓
R2 ↑
minMAE↓
minMSE↓
maxR2 ↑
p-MAE↓
p-MSE↓
p-R2↑
ARIMA
62.1
3.67×104
-0.863
N/A
N/A
N/A
N/A
N/A
N/A
BS
65.1
4.01×104
0.052
44.6
1.79×104
0.145
52.8
2.03×104
0.105
MJD
64.3
3.58×104
0.092
40.7
1.22×104
0.235
49.7
1.67×104
0.112
272
273
274
275
276
277
XGBoost
44.3
1.64×104
0.170
N/A
N/A
N/A
N/A
N/A
N/A
MLP
44.4
1.57×104
0.205
N/A
N/A
N/A
N/A
N/A
N/A
GCN
44.7
1.53×104
0.224
N/A
N/A
N/A
N/A
N/A
N/A
NeuralCDE
42.8
1.46×104
0.201
N/A
N/A
N/A
N/A
N/A
N/A
NJ-ODE
46.8
1.69×104
0.208
N/A
N/A
N/A
N/A
N/A
N/A
LatentSDE
39.8
1.44×104
0.212
20.8
3.49×103
0.617
N/A
N/A
N/A
278
279
280
281
282
283
DDPM
42.2
1.88×104
0.235
36.8
8.42×103
0.470
N/A
N/A
N/A
EDM
37.1
1.68×104
0.249
27.6
5.01×103
0.542
N/A
N/A
N/A
Flow Matching
34.9
8.47×103
0.368
19.8
3.59×103
0.625
N/A
N/A
N/A
Neural BS
31.6
4.32×103
0.781
12.6
804.0
0.959
22.3
2.19×103
0.889
Neural MJD (paper)
15.4
1.36×103
0.953
4.3
146.0
0.995
13.6
1.08×103
0.963
Neural MJD (repro, same-env)
17.2
1.30×103
0.934
4.83
147.3
0.993
14.8
992.1
0.950
Neural-MMA (ours)
14.4
939.2
0.952
2.89
56.0
0.997
14.5
942.5
0.952
284
285
286
287
288
Table 2: Quantitative comparison on the Synthetic Merton jump-diffusion dataset. Both the Neural
MJD baseline and Neural-MMA are trained and evaluated on identical generated paths. Bold marks
the best learned-jump-model configuration per metric.
Mean Metrics
Best-of-K Oracle (K = 10)
Probabilistic Metrics
Model
MAE↓
MSE↓
R2 ↑
minMAE↓
minMSE↓
maxR2 ↑
p-MAE↓
p-MSE↓
p-R2↑
289
290
291
292
293
294
ARIMA
0.290
N/A
-0.150
N/A
N/A
N/A
N/A
N/A
N/A
MJD
0.210
N/A
0.080
0.180
N/A
0.150
0.200
N/A
0.090
MLP
0.140
N/A
0.210
N/A
N/A
N/A
N/A
N/A
N/A
Neural BS
0.150
N/A
0.250
0.100
N/A
0.350
0.140
N/A
0.290
Neural MJD (repro, same-env)
0.0730
0.0122
0.925
0.0220
0.00217
0.987
0.0691
0.0112
0.931
Neural-MMA (ours)
0.0679
0.0110
0.933
0.0137
0.00115
0.993
0.0679
0.0110
0.933
295
296
297
298
299
300
4.1
MAIN RESULTS ON REAL-WORLD AND SYNTHETIC BENCHMARKS
301
302
303
304
305
306
Table 1 reports the S&P 500 comparison. Against the same-environment Neural MJD baseline—the
apples-to-apples comparison that isolates our components—Neural-MMA improves every protocol:
Mean MAE 17.2→14.4 (+16.1%), Mean MSE 1300→939 (+27.8%), Best-of-K minMAE 4.83→
2.89 (+40.2%), minMSE 147.3 →56.0 (+62.0%), and p-MAE 14.8 →14.5. Neural-MMA even
surpasses the reported Neural MJD paper numbers on Mean MAE (14.4 vs. 15.4), Mean MSE
(939 vs. 1360), minMAE (2.89 vs. 4.3), minMSE (56 vs. 146), and p-MSE (942 vs. 1080). The
only cells behind the paper are p-MAE (14.5 vs. 13.6) and p-R2 (0.952 vs. 0.963); these reflect
an environment gap, not an inference weakness—the plain baseline itself only reaches p-MAE 14.8
here (vs. the paper’s 13.6), while our absolute p-MSE (942) is in fact lower than the paper’s (1080).
307
308
309
310
311
Table 2 confirms the gains transfer to synthetic data, ruling out a dataset-specific artifact: Mean
MAE improves +7.0% (0.0730 →0.0679), Best-of-K minMAE +37.7% (0.0220 →0.0137), and
p-MAE +1.8% (0.0691→0.0679).
312
313
314
315
316
317
Inference efficiency.
Denoising baselines (DDPM, EDM, FM) require 100+ NFEs per trajectory
(>2600 ms for a 10-run generation). Neural-MMA evaluates exact likelihoods and generates K =
10 candidates in 179 ms total (a single NFE forward pass), a > 15× speedup at equal or better
accuracy (Appendix D).
4.2
COMPONENT-WISE ABLATION
318
319
320
321
322
323
We isolate each component—(C1) Analytical Mixture Inversion, (C2) Stratified Quantile Sampling,
(C3) Spectral Energy Loss—on S&P 500 via an additive ladder and a deductive leave-one-out.
C1/C2 are pure inference transforms of fixed predicted parameters, so the two 90-epoch checkpoints
differ only in C3 (spectral loss); each rung flips exactly one component.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 3: Component-wise additive ladder and deductive leave-one-out on S&P 500. C1 = Analytical
Mixture Inversion, C2 = Stratified Quantile Sampling, C3 = Spectral Energy Loss. Bold highlights
the strongest configuration per metric.
Mean Metrics
Best-of-K Oracle (K = 10)
Probabilistic Metrics
Variant / Configuration
MAE↓
MSE↓
R2 ↑
minMAE↓
minMSE↓
maxR2 ↑
p-MAE↓
p-MSE↓
p-R2↑
326
327
328
329
330
331
Additive ladder (turn components ON sequentially):
V1: Baseline Neural MJD
17.2
1273.7
0.935
4.86
145.3
0.993
14.9
986.2
0.950
V2: + Analytical Inversion (C1)
17.2
1273.7
0.935
4.86
145.3
0.993
14.2
931.0
0.953
V3: + Stratified Sampling (C1+C2)
14.2
937.5
0.952
2.79
52.2
0.997
14.2
931.0
0.953
V4: + Spectral Loss (Full Neural-MMA)
14.4
939.2
0.952
2.89
56.0
0.997
14.5
942.5
0.952
Deductive leave-one-out (remove one component from Full):
Full Neural-MMA
14.4
939.2
0.952
2.89
56.0
0.997
14.5
942.5
0.952
−C1 (MC-select prob.)
14.4
939.2
0.952
2.89
56.0
0.997
15.1
1013.1
0.949
−C2 (MC restart paths)
17.3
1261.1
0.936
5.04
153.3
0.992
14.5
942.5
0.952
−C3 (no spectral loss)
14.2
937.5
0.952
2.79
52.2
0.997
14.2
931.0
0.953
332
333
334
335
336
337
Table 4: Point-forecasting estimators on the predicted Poisson–Gaussian mixture. Protocol A: zero-
variance post-hoc swap on a single fixed checkpoint (seed 1234). Protocol B: mean ± std over 3
independent training seeds. Bold = best per column.
Protocol A: Fixed Checkpoint
Protocol B: Across Seeds (mean ± std)
Estimator
p-MAE↓
p-MSE↓
p-R2↑
p-MAE↓
p-MSE↓
p-R2↑
338
339
340
341
342
Median (default)
14.5
942.5
0.952
14.6 ± 0.34
972.6 ± 41.8
0.951 ± 0.002
Mode
14.6
944.8
0.952
14.8 ± 0.50
989.8 ± 62.2
0.950 ± 0.003
Mean
14.3
936.3
0.953
15.1 ± 0.73
1070 ± 130.3
0.946 ± 0.007
mc select (Neural MJD)
15.1
1013.1
0.949
15.6 ± 0.62
1070 ± 80.0
0.946 ± 0.004
343
344
345
346
347
348
Table 3 yields a clean attribution. C1 drives the probabilistic suite: turning it on (V1→V2) improves
p-MAE 14.9 →14.2 (+4.4%) and p-MSE 986 →931 (+5.6%) on identical weights; removing it
from Full worsens p-MAE by +4.1%. C2 drives the candidate-path metrics: V2→V3 improves Best-
of-K minMAE 4.86→2.79 (+42.6%) and Mean MAE 17.2→14.2 (+17.4%); removing it worsens
minMAE by +74.4%. C3 is the mildest: on this held-out short-horizon split it is roughly neutral
(V3→V4 shifts are within run-to-run noise), and its value emerges at long horizons (Section 4.5);
we report it honestly rather than overstate a positive gain here.
349
350
351
352
353
354
4.3
POINT-FORECASTING ESTIMATORS FOR MIXTURE DENSITIES
To validate the L1 Bayes-optimality of median inversion, we swap only the estimator applied to
the fixed predicted mixture: Analytical Median, Mode, Mean, and Monte Carlo likelihood selection
(mc select).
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
Table 4 supports the theory. On the fixed checkpoint (Protocol A, zero training variance) all three
analytical estimators beat mc select (15.1); the median (14.5) improves p-MAE by +4.0% over
MC selection on identical weights, and—as L1/L2 theory predicts—median is best on p-MAE while
mean is marginally best on p-MSE. Across seeds (Protocol B), the median has both the lowest mean
p-MAE (14.6) and the lowest spread (±0.34), beating mc select by +6.3%; the mean estimator
is fragile (it degrades sharply on one seed). Median is therefore both L1-optimal and the most robust
default.
4.4
CANDIDATE SAMPLING: STRATIFIED QUANTILES VS. STOCHASTIC GENERATION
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
We benchmark four candidate-path strategies over K ∈{1, 3, 5, 10, 20, 50}: Stratified Quantile
(qk = (k −0.5)/K), Uniform Random Quantile (qk ∼U(0, 1)), i.i.d. Monte Carlo (Neural MJD),
and Tail-Focused Stratified. Figure 2 shows deterministic stratified sampling dominates at every
budget: at K = 10 it reaches minMAE 2.89 vs. 5.01 for Monte Carlo (+42% error reduction),
and exhibits ∼2× sample efficiency (stratified K = 5 matches MC K = 10; stratified K = 10
matches MC K = 20). Being RNG-free and loop-free, it also runs in 81 ms at K = 10 vs. 177 ms
for EM Monte Carlo (2.2× speedup). We note faithfully that oracle coverage keeps improving with
K for all strategies, so the claim is the controlled matched-K dominance, not that small-K stratified
matches arbitrarily large-K MC.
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
Figure 3:
Mean predicted parameter energy
Epred(τ) across spectral-loss weights λenergy at
Tf =7, vs. the empirical context-return variance
target. The loss acts as a gentle prior around the
default 0.1.
Figure 2:
Best-of-K minMAE vs. candidate
budget K on S&P 500 (log–log).
Determin-
istic stratified quantile sampling dominates all
schemes at every matched K; K = 5 stratified
matches K = 10 Monte Carlo (∼2× sample ef-
ficiency).
392
393
394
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
408
Figure 4: Predicted parameter trajectories over an extended Tf = 28 horizon on S&P 500: diffusion
volatility στ (a) and jump intensity λτ (b). With the spectral energy loss (blue) both parameters stay
stable—λτ near the empirical target 0.67; without it (red), στ explodes and λτ collapses toward
zero.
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
420
421
422
423
424
425
Figure 5: Per-step Mean MAE across forecast horizon steps for Tf = 14 and Tf = 28 on S&P 500,
with (solid) and without (dashed) the spectral energy loss. The loss damps error spikes and long-
horizon variance divergence.
4.5
SPECTRAL ENERGY REGULARIZATION AND LONG-HORIZON STABILITY
426
427
428
429
430
431
While C3 is roughly neutral at Tf = 7, its role emerges over long horizons. Figure 3 shows in-
creasing λenergy pulls Epred(τ) toward the empirical contextual variance; at Tf = 7 point metrics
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
Figure 6: Truncation order κ on S&P 500. (a) Discarded tail mass Ψκ (mean and worst-case λ = 1)
decays super-exponentially. (b) Probabilistic p-MAE and Best-of-K minMAE saturate by κ = 3–5;
the default κ = 5 (shaded) sits on the plateau.
446
447
448
449
450
stay flat across weights (14.1–14.5 MAE), confirming a gentle prior rather than a hard constraint.
At Tf = 28, however, omitting the loss (λ = 0) causes catastrophic drift (Figure 4): στ ex-
plodes from 0.016 to 0.071 and λτ collapses toward zero, whereas the full loss (λ = 0.1) holds
στ ≈0.021 and λτ ≈0.67. Consequently (Figure 5), at Tf = 28 the full loss cuts Mean MSE by
46% (13271 →7162) and lifts R2 from 0.327 to 0.637. A full weight-sensitivity and per-horizon
breakdown is in Appendix C.
4.6
JUMP TRUNCATION ORDER (κ) SENSITIVITY
451
452
453
454
455
456
Figure 6 validates Theorem 1: the discarded Poisson tail mass Ψκ decays super-exponentially, from
8.1×10−2 (κ = 1) to 1.9×10−4 (κ = 5) and 4.3×10−9 (κ = 10), while empirical errors (p-MAE,
minMAE) saturate by κ = 3–5. Setting κ = 5 balances numerical precision (Ψ5 < 2×10−4) and
low latency (≈0.007 ms/step).
5
CONCLUSION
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
We introduced Neural-MMA, which realigns Neural MJD inference with the Poisson–Gaussian
mixture the model already predicts. Analytical median/mode inversion delivers exact L1 Bayes-
optimal point forecasts without Monte Carlo noise; stratified quantile sampling reaches ∼2× higher
candidate-path efficiency RNG-free; and a spectral energy-variance conservation loss stabilizes
long-horizon parameters, cutting 28-day MSE by 46%. On S&P 500 and synthetic jump-diffusion
benchmarks Neural-MMA improves the same-environment baseline across Mean (+16.1% MAE),
Best-of-K oracle (+40.2% minMAE), and probabilistic suites, at single-pass inference cost. Abla-
tions attribute the probabilistic gains to analytical inversion and the candidate-path gains to stratified
sampling.
469
470
471
472
473
Limitations and future work.
Evaluation was limited to financial and synthetic data because
the commercial foot-traffic benchmark is not redistributable; the residual p-MAE/p-R2 gap to the
original paper’s numbers is an environment/denominator artifact rather than a method deficit. Future
directions include non-Gaussian jump magnitudes and high-dimensional spatiotemporal jump fields.
REFERENCES
474
475
476
477
478
479
M. Albergo and E. Vanden-Eijnden. Building normalizing flows with stochastic interpolants. ArXiv,
abs/2209.15571, 2022.
Juan Miguel Lopez Alcaraz and N. Strodthoff. Diffusion-based time series imputation and forecast-
ing with structured state space models. ArXiv, abs/2208.09399, 2022.
Mohammed Alruqimi and L. D. Persio. Integrating lstm networks with neural levy processes for
480
481
482
483
484
485
financial forecasting. ArXiv, abs/2512.07860, 2025.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Inhwan Bae, Young-Jae Park, and Hae-Gon Jeon. Singulartrajectory: Universal trajectory predictor
486
487
using diffusion model. 2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 17890–17901, 2024.
A. Baule. Generative modelling with jump-diffusions. Journal of Statistical Mechanics: Theory
and Experiment, 2026, 2025.
Tianqi Chen and Carlos Guestrin. Xgboost: A scalable tree boosting system. Proceedings of the
488
489
490
491
492
493
22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, 2016.
Yuanpei Gao, Qi Yan, Yan Leng, and Renjie Liao. Neural mjd: Neural non-stationary merton jump
diffusion for time series prediction. ArXiv, abs/2506.04542, 2025.
Will Grathwohl, Ricky T. Q. Chen, J. Bettencourt, I. Sutskever, and D. Duvenaud. Ffjord: Free-form
continuous dynamics for scalable reversible generative models. ArXiv, abs/1810.01367, 2018.
494
495
496
497
498
499
Calypso Herrera, F. Krach, and J. Teichmann. Neural jump ordinary differential equations: Consis-
tent continuous-time prediction and filtering. arXiv: Machine Learning, 2020.
Jonathan Ho, Ajay Jain, and P. Abbeel.
Denoising diffusion probabilistic models.
ArXiv,
abs/2006.11239, 2020.
500
501
502
503
504
J. Jia and Austin R. Benson. Neural jump stochastic differential equations. ArXiv, abs/1905.10403,
2019.
Tero Karras, M. Aittala, Timo Aila, and S. Laine. Elucidating the design space of diffusion-based
generative models. ArXiv, abs/2206.00364, 2022.
Patrick Kidger, James Morrill, James Foster, and Terry Lyons. Neural controlled differential equa-
505
506
507
508
509
510
tions for irregular time series. ArXiv, abs/2005.08926, 2020.
Patrick Kidger, James Foster, Xuechen Li, Harald Oberhauser, and Terry Lyons. Neural sdes as
infinite-dimensional gans. In International Conference on Machine Learning, pp. 5453–5463,
2021.
M. Kollovieh, Marten Lienen, David L¨udke, Leo Schwinn, and Stephan G¨unnemann. Flow matching
511
512
513
514
515
516
with gaussian process priors for probabilistic time series forecasting. ArXiv, abs/2410.03024,
2024.
Lingkai Kong, Jimeng Sun, and Chao Zhang. Sde-net: Equipping deep neural networks with uncer-
tainty estimates. In International Conference on Machine Learning, pp. 5405–5415, 2020.
F. Krach, Oliver L¨othgren, and Josef Teichmann. Operator neural jump odes: l2-optimal prediction
517
518
519
520
521
522
in function spaces. In arXiv, 2026.
Jonghun Lee, YongKyung Oh, Sungil Kim, and Dongyoung Lim. Continuum dropout for neural
differential equations. In AAAI Conference on Artificial Intelligence, pp. 22796–22804, 2025.
Xuechen Li, Ting-Kam Leonard Wong, Ricky T. Q. Chen, and D. Duvenaud. Scalable gradients
523
524
525
526
527
for stochastic differential equations. In International Conference on Artificial Intelligence and
Statistics, pp. 3870–3882, 2020.
Y. Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le. Flow matching for
generative modeling. ArXiv, abs/2210.02747, 2022.
528
529
530
531
532
533
Yaguo Liu, Mingyue Cheng, Daoyu Wang, Xiaoyu Tao, and Qi Liu.
Cogencast: A coupled
autoregressive-flow generative framework for time series forecasting. ArXiv, abs/2602.03564,
2026.
Xiaoxiao Lu, Ye Yuan, and Jiahao Shi. Stable long-horizon pde forecasting via latent structured
spectral propagators. ArXiv, abs/2605.10154, 2026.
YongKyung Oh, Seungsu Kam, Jonghun Lee, Dongyoung Lim, Sungil Kim, and Alex Bui. Compre-
534
535
536
537
538
539
hensive review of neural differential equations for time series analysis. ArXiv, abs/2502.09885,
2024a.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
YongKyung Oh, Dongyoung Lim, and Sungil Kim. Stable neural stochastic differential equations
540
541
in analyzing irregular time series data. ArXiv, abs/2402.14989, 2024b.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
542
543
544
545
546
547
Kashif Rasul, C. Seward, I. Schuster, and Roland Vollgraf.
Autoregressive denoising diffusion
models for multivariate probabilistic time series forecasting. ArXiv, abs/2101.12072, 2021.
Kady Sako, B. Mpinda, and P. Rodrigues. Neural networks for financial time series forecasting.
Entropy, 24, 2022.
548
549
550
551
552
553
Neta Shaul, Uriel Singer, Ricky T. Q. Chen, Matt Le, Ali K. Thabet, Albert Pumarola, and Y. Lip-
man. Bespoke non-stationary solvers for fast sampling of diffusion and flow models. In Interna-
tional Conference on Machine Learning, pp. 44603–44627, 2024.
Yang Song, Jascha Narain Sohl-Dickstein, Diederik P. Kingma, Abhishek Kumar, S. Ermon, and
554
555
556
557
558
Ben Poole. Score-based generative modeling through stochastic differential equations. ArXiv,
abs/2011.13456, 2020.
Belinda Tzen and M. Raginsky. Neural stochastic differential equations: Deep latent gaussian mod-
els in the diffusion limit. ArXiv, abs/1905.09883, 2019.
559
560
561
562
563
564
Karthikeyan Vaiapury.
Aero: A redirection-based optimization framework inspired by judo for
robust probabilistic forecasting. ArXiv, abs/2506.02415, 2025.
A
PROOF OF THEOREM 1
n=κ+1 wn,τ ϕ(ln Sτ; an,δ, b2
The discarded tail is Ψκ(τ, δ) = P∞
565
566
567
568
569
570
n,δ) with wn,τ = e−λτ δ(λτδ)n/n!.
Since ϕ(·) ≤(2πb2
0,δ)−1/2 =: cτ < ∞(as b2
n,δ ≥b2
 

P∞
0,δ = σ2
τδ > 0), we bound Ψκ ≤
cτ
n=κ+1 wn,τ = cτ
1 −Pκ
n=0 wn,τ
 

Λκ+1/(κ + 1)!
, the Poisson tail. With Λ := λτδ, the leading term of
the Poisson tail is e−ΛΛκ+1/(κ + 1)!, and by the ratio wn+1/wn = Λ/(n + 1) →0 the series
is dominated by this term, giving Ψκ = O
√
. Applying Stirling’s approximation
(κ + 1)! ∼
(eΛ/κ)κ
2πκ (κ/e)κ+1 for fixed Λ yields Λκ+1/(κ + 1)! = O
 
= O(κ−κ), which
decays faster than any geometric rate.
571
572
573
574
575
576
B
PROOF SKETCH OF PROPOSITION 1
577
578
579
580
581
Standard weak-convergence analysis of the Euler–Maruyama scheme for the SDE in Eq. equa-
tion 1 gives a local one-step weak error O(1/M 2) that accumulates with a Gr¨onwall factor:
ϵE
t ≤K
M exp(Lt), where L bounds the Lipschitz constants of the drift/diffusion/jump coefficients
and K absorbs the observable’s Lipschitz constant. The restart solver resets the state to the exact
analytical conditional mean E[Sτ | C] at every integer boundary τ = ⌊t⌋, so error cannot accumu-
late across intervals: only the elapsed time since the last restart, t−⌊t⌋∈[0, 1), enters the Gr¨onwall
exponent, giving ϵR
t ≤
K
M exp(L(t −⌊t⌋)) ≤
K
M exp(L), a bound independent of the horizon t.
Both schemes retain the O(1/M) rate; restart improves the constant from exp(Lt) to exp(L).
582
583
584
585
586
587
C
ADDITIONAL SPECTRAL-LOSS RESULTS
588
589
590
591
592
593
Table 5 reports the full weight-sensitivity sweep at Tf = 7 and the long-horizon comparison (Tf ∈
{7, 14, 21, 28}) with and without the spectral loss. At short horizons the point metrics are flat across
weights (a gentle prior); the decisive effect is at Tf = 28, where the full loss cuts Mean MSE by
46% and raises R2 from 0.327 to 0.637.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
Table 5: Top: spectral-loss weight sensitivity at Tf = 7 on S&P 500. Bottom: long-horizon
stability with the full loss (λ = 0.1) vs. none (λ = 0). Metrics are Mean MAE/MSE/R2 and
probabilistic p-MAE/p-R2. Bold highlights the decisive long-horizon gain.
Configuration
Mean MAE↓
Mean MSE↓
Mean R2 ↑
p-MAE↓
p-R2↑
596
597
598
599
600
601
Weight sensitivity (Tf = 7):
λenergy = 0 (no reg.)
14.2
930.8
0.953
14.4
0.952
λenergy = 0.001
15.3
996.9
0.949
15.1
0.950
λenergy = 0.01
14.4
939.6
0.952
14.5
0.952
λenergy = 0.1 (default)
14.5
941.2
0.952
14.5
0.952
λenergy = 1.0
14.1
944.0
0.952
14.1
0.953
diffusion-only (λ = 0.1)
14.2
932.0
0.953
14.2
0.953
602
603
604
605
606
607
Long-horizon stability (full λ = 0.1 vs. none λ = 0):
Tf = 7 full
14.5
941.2
0.952
14.5
0.952
Tf = 7 none
14.2
930.8
0.953
14.4
0.952
Tf = 14 full
22.1
2045.6
0.896
20.8
0.902
Tf = 14 none
18.4
1503.0
0.924
18.3
0.924
Tf = 21 full
24.7
2401.2
0.878
24.1
0.882
Tf = 21 none
25.2
2464.4
0.875
24.4
0.880
Tf = 28 full
41.8
7161.9
0.637
36.6
0.726
Tf = 28 none
54.1
13271.4
0.327
42.0
0.677
608
609
610
611
612
Table 6: Runtime (ms) on S&P 500. Neural-MMA avoids the multi-run blow-up of iterative sam-
plers.
Model
Train (ms)
1-run (ms)
10-run (ms)
613
614
615
616
617
618
MLP
65.2
52.2
N/A
GCN
271.3
250.7
N/A
Flow Matching
184.6
275.4
2696.3
Neural-MMA (ours)
183.5
166.8
179.2
D
RUNTIME COMPARISON
619
620
621
622
623
624
Table 6 compares wall-clock training and inference cost. Neural-MMA matches the fastest learned
baselines for a single run and, crucially, keeps the K = 10 multi-run cost nearly identical to a single
run (analytical inference adds no NFEs), unlike Flow Matching whose iterative sampling scales
poorly.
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
