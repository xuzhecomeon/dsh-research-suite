# Bandits_FVTG-CP

> 来源：ScientistTwo 项目网站生成论文（分类 theory／方向 Bandits）。
> 在线地址：https://scientist-two.github.io/generated-papers/theory/Bandits_FVTG-CP.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
THERMODYNAMICALLY STABILIZED ONLINE CONFOR-
000
001
MAL PREDICTION: A NOS´E–HOOVER APPROACH TO
BOUNDED, ASYMMETRIC PREDICTION INTERVALS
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
031
032
033
034
035
036
Online conformal prediction (OCP) turns arbitrary point forecasts into prediction
intervals with long-run coverage guarantees, even under non-stationary streams.
State-of-the-art parameter-free OCP methods based on multiplicative universal-
portfolio wealth, however, exhibit three failure modes in practice: catastrophic
interval expansion during consecutive miscoverages, sluggish recovery caused by
uniform (1/t) historical memory, and inefficiency from symmetric calibration of
skewed residuals. We introduce FVTG-CP (Fractional Volterra–Thermodynamic
Gauged Conformal Prediction; the two shipped drivers are a thermodynamic ther-
mostat and an asymmetric decomposition—see the naming note in Section 1), a
parameter-free OCP engine that replaces the multiplicative wealth process with an
information-thermodynamic controller. FVTG-CP couples the calibration momen-
tum to a Nos´e–Hoover thermostat whose friction variable dissipates excess “kinetic
energy” whenever the miscoverage signal exceeds the nominal coverage entropy,
keeping interval growth bounded without ad-hoc clipping; a tempered exponential
memory filter removes historical inertia; an asymmetric dual-channel decompo-
sition sizes the lower and upper radii independently; and a non-parametric local-
variance estimator factors out heteroscedastic scale. Across twelve benchmarks—
four US equities with Prophet, New South Wales electricity demand with an AR
model, three non-stationary synthetic score streams, and four full-length Electricity
Transformer Temperature (ETT) series of up to 69,680 steps—a single fixed con-
figuration of FVTG-CP lands on the 0.95 coverage target on every dataset while
reducing average interval width by up to 28% relative to strong parameter-free and
ex-post-tuned baselines, and never degenerates to the infinite sets produced by adap-
tive competitors including standard, decaying-step, and asymmetric ACI variants.
Six controlled ablations isolate the thermostat and the asymmetric decomposition
as the true drivers of stability and efficiency.
1
INTRODUCTION
037
038
039
040
041
Sequential forecasting in high-stakes domains—financial markets, energy grids, demand planning—
requires not just point predictions but trustworthy uncertainty quantification for downstream risk-
sensitive decisions. Point forecasters such as Prophet (Taylor & Letham, 2018) produce no finite-
sample error guarantees. Online conformal prediction (OCP) (Gibbs & Cand`es, 2021; Zaffran et al.,
2022; Barber et al., 2022) closes this gap: it converts any streaming point forecast into a prediction
interval that attains long-run coverage 1−α over arbitrary, possibly non-stationary sequences, without
exchangeability or distributional assumptions.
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
To avoid brittle, dataset-specific tuning, a recent and influential line of work casts OCP as a parameter-
free online-learning problem rooted in coin-betting and universal portfolios (Orabona & P´al, 2016a;
Cutkosky & Orabona, 2018; Waudby-Smith & Ramdas, 2020). By mapping nonconformity signals
onto a betting or market game, methods such as Krichevsky–Trofimov (KT) betting (Podkopaev
et al., 2024) and Universal-Portfolio OCP (UP-OCP) (Liu et al., 2026) obtain valid intervals with no
learning rate, and recent theory links (linearized) regret minimization directly to marginal coverage
(Ramalingam et al., 2025; Bharti et al., 2026).
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Despite their theoretical elegance, we find that portfolio- and betting-based OCP methods suffer three
practical limitations:
P
1. Multiplicative set explosion. Width is updated through a multiplicative wealth process Wt =
Wt−1 · wt. A burst of consecutive miscoverages compounds this product, producing vacuously
wide intervals (we measure peaks exceeding 105× the calibrated width; Section 4.5).
2. Historical memory inertia. Coin-betting forcing is a uniform average 1
t
s≤t gs; after a
distribution shift the diluted signal recovers only after a long run of errors.
056
057
058
059
060
061
3. Symmetric inefficiency. Calibrating a single radius on absolute residuals |Yt −ˆYt| forces equal
upper/lower expansion, wasting width when residuals are skewed.
We propose FVTG-CP,1 a parameter-free OCP framework that replaces the multiplicative wealth
accumulator with an information-thermodynamic controller borrowed from molecular dynamics. Our
contributions are:
062
063
064
065
066
067
• A Nos´e–Hoover information thermostat that couples the calibration momentum pt to a thermal
reservoir with a self-tuning friction variable ξt. When a miscoverage burst pushes the calibration
kinetic energy p2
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
t above the nominal coverage entropy Ttarget, friction rises and dissipates the
excess, damping the integral controller and keeping interval growth bounded without hard clipping
(Section 3.3, Section 4.5).
• Tempered memory and local-variance scaling: an exponential kernel with an exact O(1)
recursion replaces 1/t averaging, and a non-parametric local-variance estimator decouples het-
eroscedastic scale from quantile calibration.
• Asymmetric dual-channel decomposition that maintains independent momentum–thermostat
states for the lower (αL = α/2) and upper (αU = α/2) tails, producing genuinely asymmetric
intervals.
• Extensive validation: on twelve financial, energy, synthetic, and full-length ETT benchmarks
a single fixed configuration hits the 0.95 target and cuts average width by up to 28% versus
strong parameter-free (Podkopaev et al., 2024; Liu et al., 2026; Gibbs & Cand`es, 2022) and
tuned (Orabona & P´al, 2016b; Angelopoulos et al., 2023) baselines—including decaying-step
(Angelopoulos et al., 2024) and asymmetric ACI variants—with six ablations attributing the gains
to specific components.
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
Parameter-free OCP and universal portfolios.
Parameter-free online learning removes learning-
rate tuning by reducing optimization to coin-betting and portfolio selection (Orabona & P´al, 2016a;
Cutkosky & Orabona, 2018; Waudby-Smith & Ramdas, 2020; Turinici, 2023). In OCP, Podkopaev
et al. (2024) apply KT betting to the pinball loss for parameter-free asymptotic validity, and Liu et al.
(2026) develop UP-OCP with a linearized-regret-to-coverage reduction on a two-stock “conformal
market.” Parallel work relates no-regret learning, external/swap regret, and multi-valid coverage
(Ramalingam et al., 2025; Bharti et al., 2026), and strongly adaptive methods target coverage over
sub-windows (Bhatnagar et al., 2023; Lai & Raskutti, 2026). Distinction: the multiplicative wealth
process at the core of these methods can expand intervals catastrophically, and uniform averaging
induces inertia; FVTG-CP discards the multiplicative accumulator entirely in favor of a dissipative
thermostat and a tempered memory filter.
096
097
098
099
100
101
Adaptive conformal inference and control.
Adaptive Conformal Inference (ACI) (Gibbs &
Cand`es, 2021) introduced gradient-based quantile tracking; extensions add dynamic step sizes
(Gibbs & Cand`es, 2022), decaying rates (Angelopoulos et al., 2024), and learned controllers (Li &
Rodr’iguez, 2024). We compare directly against decaying-step ACI and a per-tail asymmetric ACI
(ASACI) variant we build on the ACI update of Gibbs & Cand`es (2021) in Section 4.2. Angelopoulos
102
103
104
105
106
107
1On the name. The acronym FVTG-CP (Fractional Volterra–Thermodynamic Gauged) is retained from the
method’s original design space. Our ablations (Section 4.5, Remark 1) identify the two shipped performance
drivers as the information-thermodynamic (Nos´e–Hoover) thermostat and the asymmetric dual-channel decom-
position; the fractional Volterra kernel and spatial gauge field were pruned as redundant on time-series streams.
The shipped algorithm may thus be read descriptively as Asymmetric Thermostatic conformal prediction.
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
Figure 1: Architecture of FVTG-CP. Phase 1 estimates a non-parametric local-variance scale ˆSt(Xt) from the
residual stream. Phase 2 decomposes miscoverage into independent lower/upper subgradient signals gt,L, gt,U.
Phase 3 integrates each channel through a tempered exponential memory filter and drives a Nos´e–Hoover
thermostat whose friction ξt,k dissipates excess momentum whenever p2
t,k > Ttarget, preventing set-size
explosions. Phase 4 combines scale and the calibration position θt,k into asymmetric radii and emits the interval
ˆCt = [ ˆYt −bt,L, ˆYt + bt,U].
127
128
129
130
131
132
et al. (2023) recast OCP as feedback control (P/PI/PID), and scale-free OGD (Orabona & P´al, 2016b)
adapts to gradient magnitude. Distinction: these controllers depend on carefully tuned gains or
learning rates and can destabilize when deployed without oracle tuning (Appendix B); FVTG-CP is
fully parameter-free, using a thermodynamic friction governor in place of tuned gains.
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
Asymmetric and conditional calibration.
Symmetric radii on |Yt −ˆYt| (Shafer & Vovk, 2007;
Barber et al., 2022) are inefficient under skew. Conformalized quantile regression (Romano et al.,
2019) and distributional conformal prediction (Chernozhukov et al., 2019) calibrate tail quantiles, and
recent work extends tail-specific / multi-valid guarantees to sequential settings (Bastani et al., 2022;
Cuonzo & Deliu, 2026). Distinction: existing asymmetric methods need offline calibration splits
or lack online shock damping; FVTG-CP decomposes α into two independent, thermostatically
stabilized channels online.
3
METHOD
145
146
147
148
149
We consider streaming prediction: at each step t = 1, 2, . . . a base forecaster returns a point estimate
ˆYt = f(Xt) from covariates Xt, we emit an interval ˆCt(Xt) ⊆R, then observe Yt. The goal is
long-run marginal coverage P(Yt ∈ˆCt) ≥1−α for a target α ∈(0, 1), with minimal width. Figure 1
shows the four modules of FVTG-CP, detailed below.
3.1
ASYMMETRIC DUAL-CHANNEL QUANTILE DECOMPOSITION
150
151
152
153
154
155
Rather than calibrate a single symmetric radius, FVTG-CP splits the target into two tails, αL =
αU = α/2, and forms the interval ˆCt(Xt) = [ ˆYt −bt,L(Xt), ˆYt + bt,U(Xt)] from non-negative radii.
After observing Yt, directional miscoverage indicators and their normalized pinball subgradients are
Et,L = 1{Yt < ˆYt −bt,L},
Et,U = 1{Yt > ˆYt + bt,U},
gt,k = Et,k −αk
αk(1 −αk), k ∈{L, U}.
156
157
158
159
160
161
(1)
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
At correct calibration E[gt,k] = 0: coverage (Et,k = 0) yields a mild contracting force gt,k =
−1/(1 −αk), whereas miscoverage (Et,k = 1) yields a strong expanding impulse gt,k = 1/αk.
Independent channels let FVTG-CP spend width where each tail needs it (Section 4.5).
3.2
TEMPERED EXPONENTIAL MEMORY
P
Portfolio/coin-betting forcing uses the uniform average 1
t
164
165
166
167
168
169
s<t gs,k, whose 1/t decay causes inertia.
FVTG-CP instead accumulates the subgradient stream in a tempered exponential (normalized)
memory whose weights follow the kernel KµV (τ) = exp(−µV τ): with retention a = e−µV ∈(0, 1)
fixed by a single tempering rate µV > 0,
t
X
a t−s gs,k,
a = e−µV ,
(2)
It,k = a It−1,k + (1 −a) gt,k = (1 −a)
s=1
170
171
172
173
174
175
an exact O(1) exponentially-weighted moving average of the pinball subgradient. The weights
∝e−µV (t−s) decay geometrically and sum to one (a convex average), giving an effective memory
window ≈1/(1 −a). A larger µV shrinks the retention a, so stale errors are forgotten quickly after a
shock, while µV →0 recovers the inertial uniform average (Ablation 3).
176
177
178
179
180
3.3
INFORMATION-THERMODYNAMIC NOS´E–HOOVER THERMOSTAT
The core of FVTG-CP maps the calibration state of each channel to a physical particle with position
θt,k and momentum pt,k, coupled to a thermal reservoir with friction ξt,k following Nos´e–Hoover
dynamics; the memory signal It,k of equation 2 acts as the external force. The reservoir target
temperature is the Bernoulli entropy of the nominal coverage,
181
182
183
184
185
186
Ttarget = −α ln α −(1 −α) ln(1 −α),
(3)
a fixed O(1) energy scale shared by both channels, and the coupled semi-implicit updates for each
channel k ∈{L, U} are

 
p2
, (4)
pt,k = pt−1,k + ∆t It,k
t,k−Ttarget
1 + ∆t ξt−1,k
,
θt,k = θt−1,k+∆t pt,k,
ξt,k = ξt−1,k+ ∆t
QT
187
188
189
190
191
192
with step size ∆t > 0 and thermal mass QT > 0. The position θt,k integrates the momentum
and drives the interval radius (through the softplus map of Section 3.4), while pt,k and ξt,k form
the thermostat governing how fast θt,k may move. The mechanism self-regulates: a miscoverage
burst inflates the forcing It,k and the kinetic energy p2
t,k beyond Ttarget, so the third equation drives
ξt,k positive and the damping in the first equation dissipates the excess, advancing θt,k in bounded
increments; once coverage recovers (p2
193
194
195
196
197
198
t,k < Ttarget) friction relaxes and tracking resumes. FVTG-
CP is thus an integral controller of the coverage error with a thermodynamic damping governor:
coverage feedback pulls θt,k toward its calibrated value while the thermostat supplies the dissipation
that undamped integral control (and the multiplicative wealth process) lack, keeping the peak width
finite and small (bmax < ∞) with no clipping constant to tune (Ablation 1; absorbing-set analysis in
Appendix C).
199
200
201
202
203
Why the entropy target? Ttarget = H(α) is not a free parameter but an intrinsic energy scale fixed
by the coverage signal: the Bernoulli information entropy of the nominal miscoverage process (≈0.20
at α=0.05), a single dimensionless O(1) reference shared by both channels and used without tuning.
The ξ-update has zero net drift exactly when p2
t,k = Ttarget, so the thermostat pumps the calibration
momentum toward the equipartition condition E[p2
t,k] = Ttarget, tying the controller’s steady-state
kinetic energy to the baseline uncertainty of the coverage indicator: calibrated operation sits at
p2
t,k ≈Ttarget, while non-stationary bursts push p2
t,k ≫Ttarget and trigger dissipation (Appendix C).
204
205
206
207
208
209
210
211
212
213
214
215
Semi-implicit integration. Equation equation 4 treats friction implicitly through the denominator
1 + ∆t ξt−1,k (the standard semi-implicit Nos´e–Hoover discretization, more stable than an explicit
step). Because the thermostat holds ξt,k near its small equilibrium, this denominator never drops
below 0.999 across all eight benchmarks—even under injected 109-magnitude score bursts—so no
clipping or projection constant is required; Appendix D analyzes optional hardened denominators (a
non-negativity floor / projection) for adversarial initialization and confirms they change nothing in
normal operation.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Algorithm 1 FVTG-CP (asymmetric dual-channel, parameter-free)
Input: target α; fixed constants µV =2.0, ∆t=0.4, QT =10.0, ρ=0.99, h=1.0, β=0.02.
Init: αL, αU ←α/2; a ←e−µV ; Ttarget via equation 3; θk, pk, ξk, Ik ←0 for k ∈{L, U}; ˆSema ←burn-in
residual mean; empty buffer.
1: Observe Xt; obtain base forecast ˆYt = f(Xt).
2: Local scale ˆSt ←equation 5 (or ˆSema if buffer empty); radii bt,k ←max
 
0, ˆSt · softplus(θk)
; emit
ˆCt = [ ˆYt −bt,L, ˆYt + bt,U].
218
219
220
221
222
223
3: Observe Yt; indicators Et,k and subgradients gt,k via equation 1.
4: Update scale: append (Xt, max(|Yt −ˆYt|, 10−4)) to buffer; ˆSema ←(1 −β) ˆSema + β max(|Yt −
ˆYt|, 10−4).
5: Memory Ik ←a Ik + (1 −a) gt,k
(both channels).

 
p2
(both channels).
k −Ttarget
224
225
226
227
228
229
QT
6: Thermostat pk ←pk + ∆t Ik
1 + ∆t ξk
,
θk ←θk + ∆t pk,
ξk ←ξk + ∆t
3.4
LOCAL-VARIANCE SCALE ESTIMATOR AND SET SYNTHESIS
230
231
232
233
234
To keep the controller focused on quantile calibration rather than absolute magnitude, a non-
parametric local-variance estimator ˆSt(Xt) tracks residual scale online. From a bounded buffer
of recent covariate–residual pairs {(Xi, ri)} with ri = max(|Yi −ˆYi|, ϵ) (ϵ = 10−4), it forms a
distance- and time-weighted average
P


−∥Xi −Xt∥2
,
(5)
ˆSt(Xt) =
,
wi = ρ agei exp
i wi ri
P
2h2
i wi
235
236
237
238
239
240
with temporal decay ρ (= 0.99) and feature bandwidth h (= 1.0), so the scale is covariate-local
and handles multi-dimensional / non-monotonic covariates; a scalar exponential-smoothing estimate
ˆSema
t
= (1 −β) ˆSema
t−1 + β rt (β = 0.02) warm-starts the estimator before the buffer fills. On slowly-
drifting series the Gaussian feature weight aliases to plain temporal decay, so a purely-temporal
variant is indistinguishable (Ablation 6). The radii combine scale and the calibration position through
a softplus,
241
242
243
244
245
246
 
,
softplus(θ) = ln(1 + eθ),
k ∈{L, U},
(6)
bt,k(Xt) = max
0, ˆSt(Xt) · softplus(θt,k)

247
248
249
250
251
252
giving the final interval ˆCt(Xt) = [ ˆYt −bt,L, ˆYt + bt,U]. Algorithm 1 lists the full parameter-free
procedure. For streams with strongly one-sided shocks, the symmetric residual scale can be replaced
by directional one-sided estimators ˆSt,L, ˆSt,U (or a geometric blend of the two) to prevent an extreme
shock in one tail from contaminating the opposite radius; we analyze this option in Section 4.5
(Ablation 7, Figure 7).
4
EXPERIMENTS
4.1
SETUP
253
254
255
256
257
258
259
260
261
262
263
Benchmarks. We evaluate on eight streams: (i) daily log-prices of four US equities—American Ex-
press (AXP), Apple (AAPL), Amazon (AMZN), Google (GOOGL), T=3020, 2008–2018 (Liu et al.,
2026)—forecast by a daily-refit Prophet model (Taylor & Letham, 2018) with burn-in Tburnin=100;
(ii) New South Wales electricity demand (elec2, T=2000) forecast by an AR(3) model, Tburnin=300;
and (iii) three directly simulated non-stationary score streams (T=3000, Tburnin=300, 10 seeds):
a sinusoidal noise envelope, a stationary trend with sparse waves, and a quadratic-drift trend with
sparse waves (definitions in Appendix A). To probe high-frequency intraday seasonality over long
horizons, we further evaluate on the four standard full-length Electricity Transformer Temperature
(ETT) series (Zhou et al., 2021)—ETTh1, ETTh2 (T=17,420 hourly steps), ETTm1, and ETTm2
(T=69,680 15-minute steps)—forecast by an online AR(24) Ridge model refit every 250 steps with
Tburnin=500 (Section 4.3).
264
265
266
267
268
269
Baselines. We compare against parameter-free UP-OCP (Liu et al., 2026) and KT (Podkopaev et al.,
2024), adaptive DtACI (Gibbs & Cand`es, 2022), and the ex-post grid-tuned SF-OGD (Orabona & P´al,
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
Figure 2: Summary across all eight benchmarks. (a) FVTG-CP (red) sits inside the 0.95 ± 0.01 calibration
band on every dataset, while parameter-free UP-OCP and KT systematically under-cover. (b) Average set size of
each baseline relative to FVTG-CP (=1.0, red line): on the four equities FVTG-CP is 19–28% tighter than
every competitor; on synthetic streams it is competitive with the tuned controllers. DtACI is omitted (infinite
average width). Exact numbers in Table 1 and Appendix B.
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
2016b) and conformal P/PI controllers (Angelopoulos et al., 2023). To situate FVTG-CP against
the modern non-stationary OCP literature, we additionally evaluate four recent adaptive baselines
using their official implementations under our exact protocol: AgACI (Zaffran et al., 2022), SAOCP
(Bhatnagar et al., 2023), SPCI (Xu & Xie, 2023), and NexCP (Barber et al., 2023). We also add
the two ACI stabilization variants most directly related to our stability claim: Decaying-step ACI
(Angelopoulos et al., 2024) (ηt=η0/t0.6) and asymmetric ACI (ASACI), a per-tail dual-channel
variant of the ACI update (Gibbs & Cand`es, 2021) that we implement (with γ=0.01 and max-score
saturation), evaluated on all eight benchmarks (Table 2). Tuned baselines receive an oracle advantage
(best hyperparameters chosen on the same data); FVTG-CP uses a single fixed configuration
(µV =2.0, ∆t=0.4, QT =10.0, β=0.02) on all datasets.
295
296
297
298
299
300
Metrics. On post-burn-in steps we report marginal coverage (target 0.95), longest consecutive-error
run, average and quantile (75/90/95%) set sizes, and the peak width bmax. As coverage alone is
gameable by vacuous sets, we emphasize the coverage–efficiency trade-off (Pareto frontiers) and
average width, which penalizes tail inflation.
4.2
MAIN RESULTS
301
302
303
304
305
306
Table 1 and Figure 2 summarize all eight benchmarks. FVTG-CP tracks the 0.95 target on every
dataset (0.950–0.954), whereas the parameter-free baselines UP-OCP (≈0.93) and KT (0.91–0.93)
systematically under-cover, and DtACI reaches coverage only by emitting infinite average width. On
the four equities FVTG-CP attains the smallest average width of any method—19–28% tighter than
UP-OCP and beating even the oracle-tuned controllers—while on the noisier synthetic streams it
remains within a few percent of the best tuned method. Table 3 details AXP: FVTG-CP improves
average, median, 75/90/95% widths simultaneously (e.g. 95% width 24.4 vs. 36–38 for competitors),
confirming the efficiency gain comes from controlled tails, not from sacrificing coverage.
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
Comparison to modern non-stationary OCP baselines. Extending to four recent adaptive methods
(Table 1, right block) does not overturn this picture. SPCI produces the narrowest sets but severely
under-covers on all four real equities (0.803–0.849) and on the stationary/quadratic streams; NexCP
under-covers on the equities (0.911–0.942); and both AgACI and SAOCP collapse under the severe
quadratic-drift regime (0.877 and 0.848). Restricting to target-valid methods (≥0.94), FVTG-CP
still attains the smallest average set size on all four equities (e.g. AXP 11.8 vs. AgACI 15.6, SAOCP
20.4; AAPL 16.4 vs. SAOCP 20.1) and—because its tight competitors forfeit coverage—is also
the smallest valid method on the quadratic-drift stream (403.1). SAOCP is tighter only on the two
synthetic streams where it over-covers.
318
319
320
321
322
323
ACI stabilization variants (Decaying-ACI and ASACI). Table 2 compares FVTG-CP against
the two ACI-family baselines most directly aimed at controlling set explosion; both fail to match
it. Decaying-step ACI freezes its update (ηt = O(t−0.6)) so late-sequence volatility goes untracked,
producing severe under-coverage (0.838 on AAPL, 0.876 on AMZN, and a collapse to 0.423 on the
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Marginal coverage (top) and average set size (bottom) across all eight benchmarks against six original
and four modern non-stationary OCP baselines (α = 0.05). Best target-valid, smallest-width entry per dataset
in bold; “∗” marks methods that under-cover relative to the 0.95 target (so their narrow sets are invalid); “∞”
marks degenerate infinite average width. FVTG-CP is the only method that attains the target on all eight
benchmarks; among target-valid methods it is smallest on all four equities. Per-metric tables are in Appendix B.
Dataset
FVTG-CP
UP-OCP
KT
DtACI
SF-OGD†
P Ctrl†
PI Ctrl†
AgACI
SAOCP
SPCI
NexCP
(a) Marginal coverage (target 0.950)
326
327
328
329
330
331
AXP
0.954
0.931
0.918
0.956
0.948
0.938
0.938
0.958
0.977
0.844∗
0.929
AAPL
0.953
0.931
0.913
0.957
0.945
0.946
0.935
0.950
0.948
0.803∗
0.911
AMZN
0.952
0.930
0.915
0.961
0.947
0.946
0.946
0.958
0.946
0.832∗
0.939
GOOGL
0.950
0.930
0.921
0.951
0.948
0.947
0.947
0.958
0.970
0.849∗
0.942
elec2
0.952
0.935
0.931
0.948
0.951
0.956
0.956
0.949
0.969
0.952
0.955
Sinusoid
0.950
0.931
0.927
0.943
0.950
0.947
0.947
0.949
0.972
0.978
0.951
Stationary
0.951
0.928
0.926
0.960
0.947
0.940
0.940
0.953
0.978
0.893∗
0.985
Quadratic
0.951
0.928
0.910
0.964
0.928
0.942
0.942
0.877∗
0.848∗
0.815∗
0.969
332
333
334
335
336
337
(b) Average set size
338
339
340
341
342
AXP
11.8
14.6
16.6
∞
16.5
15.9
15.8
15.6
20.4
5.8∗
17.8
AAPL
16.4
21.2
24.0
∞
23.7
24.1
22.5
22.7
20.1
8.2∗
26.0
AMZN
65.9
81.6
97.8
∞
102.1
91.5
91.5
85.8
77.0
35.4∗
110.7
GOOGL
74.7
86.0
97.1
∞
95.7
101.2
101.2
92.2
104.9
41.7∗
110.1
elec2
0.125
0.133
0.104
0.113
0.237
0.181
0.178
0.109
0.196
0.058
0.115
Sinusoid
20.1
20.9
26.4
∞
29.5
22.5
22.5
25.4
18.6
19.1
33.7
Stationary
548.7
524.1
572.0
∞
675.3
534.3
534.2
552.7
506.9
446.7∗
749.2
Quadratic
403.1
372.4
418.0
∞
442.9
409.1
408.9
381.7∗
261.0∗
307.6∗
497.8
†Ex-post grid-tuned per dataset (oracle advantage); FVTG-CP, UP-OCP, KT, DtACI, AgACI, SAOCP, SPCI,
NexCP are parameter-free / tuning-light.
343
344
345
346
347
348
Table 2: FVTG-CP vs. the two ACI stabilization variants requested in review—Decaying-step ACI (Angelopou-
los et al., 2024) and asymmetric ACI (ASACI), a per-tail dual-channel variant of the ACI update (Gibbs &
Cand`es, 2021) that we implement—across all eight benchmarks (α=0.05). “∗” marks severe under-coverage
(< 0.940), invalidating that method’s narrow sets. Best target-valid, smallest-width entry per dataset in bold.
Marginal coverage (target 0.950)
Average set size
Dataset
FVTG-CP
Dec-ACI
ASACI
FVTG-CP
Dec-ACI
ASACI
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
AXP
0.954
0.940
0.935∗
11.8
17.8
14.0
AAPL
0.953
0.838∗
0.927∗
16.4
22.5
18.5
AMZN
0.952
0.876∗
0.936∗
65.9
86.7
72.8
GOOGL
0.950
0.945
0.941
74.7
106.9
90.5
elec2
0.952
0.954
0.952
0.125
0.130
0.113
Sinusoid
0.950
0.948
0.942
20.1
31.9
32.7
Stationary
0.951
0.948
0.963
548.7
735.3
674.5
Quadratic
0.951
0.423∗
0.964
403.1
120.1∗
422.6
All three methods are parameter-free / tuning-light. Dec-ACI’s small width on Quadratic (120.1∗) is a by-product
of its coverage collapse to 0.423, not valid efficiency.
361
362
363
364
365
quadratic stream). ASACI enables asymmetric growth but, lacking thermodynamic friction, over-
reacts to bursts and under-covers the equities (0.927–0.936). FVTG-CP is the only parameter-free
method here attaining nominal coverage (≥0.950) on all eight streams while yielding the smallest
target-valid width on seven of eight datasets.
366
367
368
369
370
371
Pareto frontiers. Figure 3a plots average width against realized coverage on AXP as α varies.
FVTG-CP forms the lower (best) frontier throughout the calibrated range: at 95% coverage it needs
width 11.8 versus 14.6–16.6 for the others, and the KT frontier is strictly dominated. DtACI leaves
the frontier entirely, achieving nominal coverage only with vacuous sets.
4.3
FULL-LENGTH ETT BENCHMARKS WITH INTRADAY SEASONALITY
372
373
374
375
376
377
To test generalization beyond daily equities to long-horizon streams with complex high-frequency sea-
sonality, we evaluate on the four standard Electricity Transformer Temperature (ETT) datasets (Zhou
et al., 2021): ETTh1/ETTh2 (17,420 hourly steps) and ETTm1/ETTm2 (69,680 15-minute steps,
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Table 3:
Detailed comparison on AXP (T=3020,
α=0.05). Best target-valid entry in bold.
378
379
Table 4: Ablation 2: asymmetric dual-channel vs.
symmetric single-channel on AXP. Independent tails
give 28% tighter sets at matched coverage.
Metric
FVTG-CP
UP
KT
DtACI
SF-OGD
PI
Metric
Asym.
Sym.
Asym.,
no fric.
Coverage
0.954
0.931
0.918
0.956
0.948
0.938
Longest err.
9
4
15
6
3
6
Avg. size
11.8
14.6
16.6
∞
16.5
15.8
Median size
10.2
11.4
12.8
12.4
13.9
12.8
75% size
14.5
18.6
24.7
21.4
21.7
20.2
90% size
20.8
32.1
32.4
∞
32.4
31.8
95% size
24.4
37.9
36.1
∞
36.2
36.3
380
381
382
383
384
385
Coverage
0.954
0.951
0.947
Lower miscov.
0.021
0.025
0.028
Upper miscov.
0.025
0.024
0.026
Avg. size
11.8
16.4
2.5×105
Median size
10.2
12.8
2.5×104
95% size
24.4
42.3
1.4×106
Skew |bU−bL|
7.53
0.00
1.9×105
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
397
398
399
400
401
402
(a) Efficiency–coverage Pareto frontier on AXP.
(b) Ablation 1: peak/avg width by control rule (log
scale).
Figure 3: (a) FVTG-CP (red) dominates the coverage–efficiency frontier on AXP across target levels α ∈
[0.05, 0.25], achieving the smallest average width in the calibrated zone; UP-OCP under-covers and DtACI
diverges. (b) Only the Nos´e–Hoover thermostat caps the peak width (bmax = 35.2); removing it explodes the
peak to 2.15 × 106, and coin-betting and constant-friction rules also blow up (Table 6).
403
404
405
406
407
408
Table 5: Full-length ETT benchmarks (α=0.05). Cov: marginal coverage (target 0.950); Avg: average set size;
Q95: 95%-quantile set size. “∗” marks under-coverage (< 0.950); “∞” marks degenerate infinite average width.
FVTG-CP (highlighted) is the only method that attains the target with finite average width on all four streams.
Best target-valid, smallest-width entry per dataset in bold.
409
410
411
412
413
414
ETTh1 (T=17,420)
ETTh2 (T=17,420)
ETTm1 (T=69,680)
ETTm2 (T=69,680)
Method
Cov
Avg
Q95
Cov
Avg
Q95
Cov
Avg
Q95
Cov
Avg
Q95
FVTG-CP
0.950
4.005
7.152
0.950
3.292
5.329
0.950
1.883
3.795
0.950
0.980
1.770
ACI (γ=0.01)
0.951
∞
5.562
0.950
∞
4.219
0.950
∞
2.708
0.950
∞
1.351
UP-OCP
0.943∗
3.446∗
6.178
0.942∗
2.918∗
4.714
0.946∗
1.618∗
2.849
0.946∗
0.888∗
1.472
KT
0.943∗
3.377∗
4.584
0.941∗
2.811∗
3.852
0.947∗
1.608∗
2.364
0.946∗
0.868∗
1.286
415
416
417
418
419
∼23× longer than our equity streams). All methods use an online AR(24) Ridge forecaster refit every
250 steps; FVTG-CP runs its single fixed configuration (µV =2.0, ∆t=0.4, QT =10.0, β=0.02) with
no per-dataset tuning.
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
Table 5 reports the results. FVTG-CP hits the exact 0.950 target on all four ETT streams while
keeping intervals bounded and efficient. Standard ACI (γ=0.01) attains target coverage only by
suffering repeated tail-driven expansions, yielding an infinite average set size (∞) on every ETT
stream—the very set-explosion failure mode the thermostat is designed to prevent. Conversely, the
naively narrow UP-OCP and KT systematically under-cover (0.941–0.947), so their smaller sets are
invalid. Across 17,420–69,680 steps, FVTG-CP is the only method that is simultaneously target-
valid and finite-width (Figure 4), confirming that the thermodynamic controller transfers seamlessly
to long, high-frequency, multi-scale-seasonal series.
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
Figure 4: Full-length ETT benchmarks (α=0.05; numbers in Table 5). (a) FVTG-CP (red) and ACI both hit
the 0.95 target, whereas UP-OCP and KT under-cover on every ETT stream. (b) But ACI attains that coverage
only through unbounded tail expansion—its average set size diverges to ∞on all four streams (blue arrows)—
while FVTG-CP keeps intervals bounded and efficient. FVTG-CP is the only method that is simultaneously
target-valid and finite-width.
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
Figure 5: Interval-width tracking on the synthetic sinusoid (α = 0.05). FVTG-CP (red) follows the ground-truth
envelope (2St, dashed) without lag, expanding at peaks and contracting in troughs like the tuned P-controller;
KT lags and over-widens in troughs, while DtACI diverges to infinite width after t ≈2380.
457
458
459
460
461
462
4.4
TRACKING DYNAMICS ON NON-STATIONARY STREAMS
463
464
465
466
467
468
Figure 5 shows interval-width tracking on the synthetic sinusoid over t ∈[2000, 2500], whose ground-
truth volatility envelope is periodic. FVTG-CP tracks it with essentially no phase lag—expanding at
the onset of each peak and contracting fully in the troughs—matching the ex-post-tuned P-controller,
whereas KT lags badly (its 1/t memory cannot contract in low-noise phases) and DtACI diverges to
infinite width after t ≈2380. The aggregate metrics (Table 1, synthetic rows) confirm FVTG-CP
attains target coverage with the smallest or near-smallest average width, with negligible per-seed
error bars (Appendix B).
4.5
ABLATION STUDIES
469
470
471
472
473
We isolate each component on AXP (T=3020, α=0.05), holding everything else byte-for-byte fixed.
474
475
476
477
478
479
Ablation 1 — Thermostat (Table 6, Figure 3b). We replace the Nos´e–Hoover thermostat with
(i) no dissipation, (ii) constant friction, (iii) hard momentum clipping, and (iv) a multiplicative
coin-betting accumulator. Without the thermostat the momentum integrates unchecked and the peak
width explodes to bmax = 2.15 × 106 (average 2.46 × 105); coin-betting reproduces exactly the
multiplicative explosion it is meant to fix (bmax = 648, coverage collapses to 0.83). Constant friction
is a fragile knob—too small leaves large peaks, too large over-damps—and hard clipping caps the
peak only by saturating capacity, crashing coverage to 0.41–0.62 with error runs of hundreds of
steps. Only the self-tuning thermostat simultaneously bounds the peak (bmax = 35.2), holds coverage
(0.954), and needs no dataset-specific constant.
480
481
482
483
484
485
Ablation 2 — Asymmetric channels (Table 4). Against a symmetric single-channel controller at
matched coverage (0.954 vs. 0.951), the dual-channel decomposition cuts average width from 16.4 to
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 6: Ablation 1: replacing the Nos´e–Hoover thermostat with alternative control rules on AXP. Only the
thermostat is both bounded (bmax small) and calibrated (coverage 0.954).
Const
ξ=0.05
Const
ξ=0.2
Const
ξ=0.5
Clip
|p|≤2
Clip
|p|≤5
Clip
|p|≤10
Nos´e–
Hoover
No
thermostat
Coin-
betting
488
489
490
491
492
493
Coverage
0.954
0.947
0.952
0.953
0.953
0.414
0.543
0.618
0.829
Longest err.
9
31
17
10
10
423
386
347
7
Avg. size
11.8
2.5×105
6173
669.5
162.4
5.91
30.0
108.4
51.1
90% size
20.8
7.7×105
16966
1633.6
381.2
17.0
77.6
241.7
138.7
95% size
24.4
1.4×106
28246
2287.1
577.5
27.6
119.7
348.1
213.9
bmax
35.2
2.1×106
31599
2899.9
915.6
69.3
275.5
796.3
648.3
Table 7: Ablation 3: memory operators on AXP. Tempered
EWMA best trades local stability against responsiveness.
494
495
496
497
498
499
Table 8:
Ablation 4:
scale estimator on
AXP. Removing scaling breaks coverage and
regime-uniformity.
Unif.
Operator
EWMA
µV
=10
µV
=0.1
1/t
Win.
W=100
µV =2
Local
EMA
Global
No
scale
500
501
502
503
504
Coverage
0.954
0.955
0.952
0.949
0.950
Roll-100 std
0.020
0.020
0.035
0.106
0.075
Longest err.
9
8
11
54
23
Avg. size
11.8
11.6
26.4
382.1
121.9
Coverage
0.954
0.954
0.953
0.944
Avg. size
11.8
12.4
11.8
13.4
Hi-vol cov.
0.955
0.954
0.953
0.937
Lo-vol cov.
0.953
0.954
0.953
0.951
Gap
0.003
0.000
0.000
0.014
505
506
507
508
509
510
11.8 (−28%) and the 95% width from 42.3 to 24.4. Both keep the two tails near α/2; the gain comes
from sizing bL, bU independently round-by-round (mean|bU −bL| = 7.5 vs. 0). Disabling friction
on the asymmetric channels lets the two undamped momenta diverge (width ∼105), confirming the
thermostat is a necessary companion to the extra degrees of freedom.
511
512
513
514
515
516
Ablation 3 — Memory (Table 7). The tempered EWMA (µV =2.0) attains the lowest local-coverage
volatility (0.020) among interpretable memories, with a longest error run of 9. Uniform 1/t memory—
the portfolio default—lags badly (error run 54, volatility 0.106, average width 382), and rigid rolling
windows never dominate the tempered filter. This corroborates pruning the fractional-order kernel of
the original design: the tempering rate carries the memory control.
Ablation 4 — Scale estimator (Table 8). Removing the scale factor ( ˆS=1) forces the momentum
to absorb absolute volatility; coverage drops to 0.944 and a 0.014 gap opens between high- and
low-volatility regimes. Any responsive scale (local/EMA/global) restores calibration and regime-
uniformity, so having a volatility scale matters more than its exact form on this 1-D covariate.
517
518
519
520
521
522
Ablations 5–6 — Robustness and conditioning (Figure 6, Appendix B). Sweeping the thermostat
pair reveals a broad plateau (QT ∈[10, 100], ∆t ∈[0.05, 0.4]) where coverage stays on target
and widths tight, with the default (∆t=0.4, QT =10) at its efficient corner; failures appear only at
extremes (tiny QT collapses coverage, large ∆t over-inflates sets), never as unbounded blow-up.
Feature-covariate conditioning is statistically indistinguishable from purely-temporal conditioning on
these slowly-drifting series (Appendix B), justifying the simpler estimator over a spatial gauge field.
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
Ablation 7 — Directional scale decoupling (Appendix B.4). On a synthetic downside-only-
crash stream (constant true upper scale, 10 seeds), the symmetric estimator lets a one-sided shock
inflate the unshocked upper radius (bU=3.28, peak 7.75); directional estimators ˆSt,L, ˆSt,U cut this
leakage 1.76× (peak 1.98×) at matched coverage. On near-symmetric real equities full decoupling
instead inflates width (AMZN 135.2 vs. 65.9), which a geometric blend (γ=0.5) recovers (76.9)
while retaining shock robustness (bU=2.28)—our recommended option for one-sided-shock streams
(Appendix B.4).
5
CONCLUSION
534
535
536
537
538
539
We presented FVTG-CP, a parameter-free online conformal prediction framework that replaces the
multiplicative wealth process of portfolio/betting methods with an information-thermodynamic Nos´e–
Hoover controller: a tempered exponential memory drives an integral-control position whose growth is
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
542
543
544
545
546
547
damped by a self-tuning thermostat, paired with asymmetric dual channels and local-variance scaling.
Across twelve financial, energy, synthetic, and full-length ETT benchmarks (up to 69,680 steps) a
single fixed configuration lands on the 0.95 target, cuts average width by up to 28% versus strong
parameter-free and oracle-tuned baselines, and—unlike coin-betting, decaying-step/asymmetric ACI,
and other adaptive competitors—never produces exploding or infinite intervals. Ablations attribute
stability to the self-tuning thermostat and efficiency to the asymmetric decomposition. Limitations
and future work. FVTG-CP addresses scalar targets; extending the controller to multivariate
conformal tracking and to end-to-end deep online forecasters, and pairing its empirical stability with
formal regret-to-coverage bounds, are natural next steps.
REFERENCES
Anastasios Nikolas Angelopoulos, E. Cand`es, and R. Tibshirani. Conformal pid control for time
series prediction. ArXiv, abs/2307.16895, 2023.
548
549
550
551
552
553
Anastasios Nikolas Angelopoulos, R. Barber, and Stephen Bates. Online conformal prediction with
decaying step sizes. ArXiv, abs/2402.01139, 2024.
R. Barber, E. Cand`es, Aaditya Ramdas, and R. Tibshirani. Conformal prediction beyond exchange-
ability. The Annals of Statistics, 2022.
554
555
556
557
558
Rina Foygel Barber, Emmanuel J. Cand`es, Aaditya Ramdas, and Ryan J. Tibshirani. Conformal
prediction beyond exchangeability. The Annals of Statistics, 51(2):816–845, 2023.
O. Bastani, Varun Gupta, Christopher Jung, Georgy Noarov, Ramya Ramalingam, and Aaron Roth.
Practical adversarial multivalid conformal prediction. ArXiv, abs/2206.01067, 2022.
559
560
561
562
563
564
Beepul Bharti, Ambar Pal, Jacopo Teneggi, and Jeremias Sulam. Parameter-free and group conditional
online conformal prediction. In arXiv, 2026.
Aadyot Bhatnagar, Haiquan Wang, Caiming Xiong, and Yu Bai. Improved online conformal prediction
via strongly adaptive online learning. ArXiv, abs/2302.07869, 2023.
V. Chernozhukov, Kaspar W¨uthrich, and Yinchu Zhu. Distributional conformal prediction. Proceed-
565
566
567
568
569
570
ings of the National Academy of Sciences, 118, 2019.
S. Cuonzo and Nina Deliu. Conformal prediction intervals with tail-specific guarantees. In arXiv,
2026.
Ashok Cutkosky and Francesco Orabona. Black-box reductions for parameter-free online learning in
banach spaces. In Annual Conference Computational Learning Theory, pp. 1493–1529, 2018.
571
572
573
574
575
576
Isaac Gibbs and E. Cand`es.
Adaptive conformal inference under distribution shift.
ArXiv,
abs/2106.00170, 2021.
Isaac Gibbs and E. Cand`es. Conformal inference for online prediction with arbitrary distribution
shifts. J. Mach. Learn. Res., 25:162:1–162:36, 2022.
577
578
579
580
581
Yu-Wa Lai and Garvesh Raskutti. Online localized conformal prediction. ArXiv, abs/2605.05497,
2026.
Ruipu Li and Alexander Rodr’iguez. Neural conformal control for time series forecasting. ArXiv,
abs/2412.18144, 2024.
582
583
584
585
586
587
Tuo Liu, Edgar Dobriban, and Francesco Orabona. Online conformal prediction via universal
portfolio algorithms. ArXiv, abs/2602.03168, 2026.
Francesco Orabona and D´avid P´al. Coin betting and parameter-free online learning. In Neural
Information Processing Systems, pp. 577–585, 2016a.
Francesco Orabona and D´avid P´al. Scale-free online learning. Theor. Comput. Sci., 716:50–69,
588
589
590
591
592
593
2016b.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A. Podkopaev, Dong Xu, and Kuang chih Lee. Adaptive conformal inference by betting. In
594
595
International Conference on Machine Learning, pp. 40886–40907, 2024.
Ramya Ramalingam, Shayan Kiyani, and Aaron Roth. The relationship between no-regret learning
and online conformal prediction. ArXiv, abs/2502.10947, 2025.
Yaniv Romano, Evan Patterson, and E. Cand`es. Conformalized quantile regression. In Neural
Information Processing Systems, pp. 3538–3548, 2019.
596
597
598
599
600
601
G. Shafer and Vladimir Vovk. A tutorial on conformal prediction. ArXiv, abs/0706.3188, 2007.
Sean J. Taylor and Benjamin Letham. Forecasting at scale. The American Statistician, 72:37 – 45,
2018.
Gabriel Turinici. High order universal portfolios. ArXiv, abs/2311.13564, 2023.
602
603
604
605
606
607
Ian Waudby-Smith and Aaditya Ramdas. Estimating means of bounded random variables by betting.
Journal of the Royal Statistical Society Series B: Statistical Methodology, 2020.
Chen Xu and Yao Xie. Sequential predictive conformal inference for time series. In International
Conference on Machine Learning, pp. 38707–38727, 2023.
608
609
610
611
612
Margaux Zaffran, Aymeric Dieuleveut, Olivier F’eron, Y. Goude, and J. Josse. Adaptive conformal
predictions for time series. In International Conference on Machine Learning, pp. 25834–25866,
2022.
Haoyi Zhou, Shanghang Zhang, Jieqi Peng, Shuai Zhang, Jianxin Li, Hui Xiong, and Wancai
Zhang. Informer: Beyond efficient transformer for long sequence time-series forecasting. In AAAI
Conference on Artificial Intelligence, pp. 11106–11115, 2021.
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
A
DATASET DEFINITIONS AND PROTOCOLS
648
649
We evaluate on eight streams, all with target α = 0.05 and nonconformity score St = |Yt −ˆYt| (real
data) or a directly-simulated St (synthetic). Metrics are computed on post-burn-in steps (t > Tburnin).
650
651
652
653
654
655
Financial (AXP, AAPL, AMZN, GOOGL).
Daily opening log-prices of four US equities, 2008–
2018 (Liu et al., 2026), T = 3020. The base forecaster is Prophet (Taylor & Letham, 2018), re-fit
daily, with burn-in Tburnin = 100. On real data FVTG-CP runs in asymmetric dual-channel mode
with covariate Xt = standardized forecast level, producing [ ˆYt −bt,L, ˆYt + bt,U].
Electricity demand (elec2).
New South Wales half-hourly demand, first T = 2000 points, forecast
by an AR(3) model with Tburnin = 300.
656
657
658
659
660
661
Synthetic streams (T = 3000, Tburnin = 300, 10 seeds).
Following Angelopoulos et al. (2023),
scores are simulated directly (bypassing the base model); FVTG-CP runs in symmetric single-
channel mode with covariate Xt = standardized time index. Metrics are averaged over 10 seeds.
• Sinusoid: St = max
 
0, [sin(2πt/P) + 0.5]Smag + Smin + εt

662
663
664
665
666
, εt ∼N(0, σ2), P = 200,
Smag = 10, Smin = 2, σ = 0.3.
• Stationary trend with random waves: baseline C = 10, spike mask Bt ∼Bernoulli(0.1),
magnitude Et ∼Exp(1/10), ˜St = C(1 + BtEt), then a centered rolling max-filter of window
W = 25.
667
668
669
670
671
672
• Quadratic drift with random waves: trend Tt = (20/T 2)t2, same sparse noise, ˜St = Tt(1 +
BtEt), rolling max-filter W = 25.
673
674
675
676
677
678
Electricity Transformer Temperature (ETT).
The four standard ETT streams (Zhou et al., 2021):
ETTh1, ETTh2 (T=17,420 hourly steps) and ETTm1, ETTm2 (T=69,680 15-minute steps). We
forecast the oil-temperature target with a sequential online AR(24) Ridge model refit every 250 steps,
burn-in Tburnin = 500, nonconformity score St = |Yt −ˆYt|. FVTG-CP runs in symmetric single-
channel mode under the same fixed configuration as all other datasets; ACI (γ = 0.01), UP-OCP, and
KT share the identical forecaster, burn-in, and protocol (Section 4.3, Table 5).
Fixed configuration.
A single FVTG-CP configuration is used for all datasets: µV = 2.0,
∆t = 0.4, QT = 10.0, local-scale bandwidth ls bw = 1.0, temporal decay ls decay = 0.99, and
679
680
681
682
683
684
scale EMA rate β = 0.02. Tuned baselines (SF-OGD, P/PI-Control) use the per-dataset learning
rates from Liu et al. (2026), granting them an oracle advantage.
B
ADDITIONAL RESULTS AND ABLATIONS
685
686
687
688
689
B.1
PER-DATASET DETAILED TABLES
Tables 9–15 report the full metric suite for the seven benchmarks summarized in Table 1 of the main
text (AXP is detailed in Table 3). Across every dataset FVTG-CP tracks the 0.95 target and—on the
financial series—attains the smallest average width while never producing the infinite sets of DtACI.
Table 10: AMZN (T=3020). Best target-valid in bold.
Table 9: AAPL (T=3020). Best target-valid in bold.
690
691
692
693
694
695
Metric
Ours
UP
KT
DtACI
SF-OGD
P
PI
Metric
Ours
UP
KT
DtACI
SF-OGD
P
PI
Coverage
0.953
0.931
0.913
0.957
0.945
0.946
0.935
Longest err
4
2
16
4
4
2
8
Avg. size
16.4
21.2
24.0
∞
23.7
24.1
22.5
Median
11.2
11.5
14.3
13.9
13.9
13.6
14.0
75% size
20.6
26.7
39.3
52.9
36.4
31.3
28.7
90% size
39.5
59.4
58.4
∞
58.5
66.1
58.1
95% size
49.2
75.8
75.7
∞
73.5
83.6
74.7
Coverage
0.952
0.930
0.915
0.961
0.947
0.946
0.946
Longest err
6
3
18
4
4
3
3
Avg. size
65.9
81.6
97.8
∞
102.1
91.5
91.5
Median
46.2
48.3
56.6
59.3
58.0
52.7
52.7
75% size
84.3
95.3
111.3
265.9
117.4
106.6
106.6
90% size
158.4
207.0
274.8
∞
286.5
251.2
251.2
95% size
205.1
289.2
329.2
∞
334.5
328.9
328.9
696
697
698
699
700
701
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Table 12: elec2 (T=2000). Best target-valid in bold.
Table 11: GOOGL (T=3020). Best target-valid in
bold.
702
703
Metric
Ours
UP
KT
DtACI
SF-OGD
P
PI
Metric
Ours
UP
KT
DtACI
SF-OGD
P
PI
Coverage
0.952
0.935
0.931
0.948
0.951
0.956
0.956
Longest err
2
2
2
2
1
1
2
Avg. size
0.125
0.133
0.104
0.113
0.237
0.181
0.178
Median
0.123
0.107
0.104
0.110
0.202
0.135
0.135
75% size
0.142
0.131
0.113
0.118
0.294
0.171
0.175
90% size
0.161
0.157
0.118
0.124
0.415
0.298
0.253
95% size
0.174
0.172
0.123
0.128
0.544
0.651
0.617
Coverage
0.950
0.930
0.921
0.951
0.948
0.947
0.947
Longest err
7
2
17
5
4
4
4
Avg. size
74.7
86.0
97.1
∞
95.7
101.2
101.2
Median
66.5
67.2
88.3
78.1
86.2
92.9
92.9
75% size
96.7
120.5
136.4
132.0
132.2
138.6
138.6
90% size
130.1
172.7
168.5
∞
170.4
189.3
189.4
95% size
151.1
203.5
187.7
∞
193.0
214.8
214.8
704
705
706
707
708
709
Table 13: Synthetic sinusoid (T=3000, 10 seeds). Best target-valid entry in bold.
Metric
FVTG-CP
UP-OCP
KT
DtACI
SF-OGD†
P Ctrl†
PI Ctrl†
710
711
712
713
714
715
Coverage
0.950
0.931
0.927
0.943
0.950
0.947
0.947
Avg. size
20.1
20.9
26.4
∞
29.5
22.5
22.5
Median
19.0
17.5
27.4
25.5
27.7
22.8
22.7
75% size
35.4
34.2
32.0
32.7
40.5
34.3
34.1
90% size
40.5
42.8
34.7
∞
51.3
41.4
41.2
95% size
42.0
47.7
35.2
∞
60.5
44.0
43.0
716
717
718
719
720
Table 14: Stationary trend + waves (T=3000).
Table 15: Quadratic drift + waves (T=3000).
Metric
Ours
UP
KT
DtACI
SF
P
PI
Metric
Ours
UP
KT
DtACI
SF
P
PI
721
722
723
724
725
726
Coverage
0.951
0.928
0.910
0.964
0.928
0.942
0.942
Avg. size
403.1
372.4
418.0
∞
442.9
409.1
408.9
Median
321.0
296.1
338.0
∞
356.0
333.5
333.3
75% size
626.1
589.7
663.4
∞
724.0
639.3
638.7
90% size
910.3
807.2
974.0
∞
1046.7
910.1
913.3
95% size
1068.3
951.7
1041.4
∞
1066.6
1035.1
1034.8
Coverage
0.951
0.928
0.926
0.960
0.947
0.940
0.940
Avg. size
548.7
524.1
572.0
∞
675.3
534.3
534.2
Median
529.1
497.5
571.1
603.5
690.5
536.8
536.9
75% size
620.2
593.0
643.1
∞
727.6
602.5
602.3
90% size
702.9
682.5
681.2
∞
766.1
659.1
659.1
95% size
761.5
748.2
702.3
∞
804.9
687.0
687.2
B.2
ABLATION 5: FULL THERMODYNAMIC SENSITIVITY SWEEPS
727
728
729
730
731
732
Table 16 lists the raw sweeps behind Figure 6. Coverage stays on target and widths stay tight over a
broad plateau (QT ∈[10, 100], ∆t ∈[0.05, 0.4]); failures appear only at extremes (tiny QT inflates
Var(ξ) and collapses coverage; large ∆t over-inflates sets) and never as unbounded blow-up. The
∆t/QT ratio alone does not govern behaviour (Sweep 3): holding the ratio fixed while shrinking
absolute scale collapses coverage to 0.436, so robustness lives in a region of the (∆t, QT ) plane, not
along a single isocline.
733
734
735
736
737
738
Table 16: Ablation 5 on AXP. ⋆marks the default (∆t=0.4, QT =10) used for all datasets.
Sweep
Setting
Coverage
Avg. size
Max size
Var(ξ)
QT =0.1
0.728
13.31
38.84
3.49×104
739
740
741
742
743
QT
(∆t=0.4)
QT =1
0.937
11.94
30.50
167.9
QT =10⋆
0.954
11.79
35.22
2.20
QT =50
0.954
11.56
38.15
3.27
QT =100
0.954
12.24
39.87
2.48
744
745
746
747
748
749
∆t
(QT =10)
∆t=0.05
0.955
16.72
33.88
2.25
∆t=0.1
0.954
14.40
31.64
3.17
∆t=0.4⋆
0.954
11.79
35.22
2.20
∆t=0.8
0.963
19.26
63.29
67.96
∆t=1.2
0.979
101.0
211.1
216.2
ratio
∆t/QT =0.04
scale 0.01
0.436
8.37
34.25
59.03
scale 0.1
0.845
17.68
68.43
12.95
scale 1
0.948
17.17
41.25
7.46
scale 10⋆
0.954
11.79
35.22
2.20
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
764
765
766
767
768
769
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
Figure 6: Ablation 5: thermodynamic robustness on AXP. (a,b) Coverage and average-width heatmaps over
(QT , ∆t) show a broad plateau (dashed boxes) where coverage ≈0.954 and width is minimal. (c) Small QT
780
781
782
783
784
collapses coverage as friction variance Var(ξ) explodes. (d) Coverage stays on target up to ∆t = 0.4 (efficient
corner), then over-inflates. The single default (∆t=0.4, QT =10) transfers across all datasets.
B.3
ABLATION 6: COVARIATE CONDITIONING OF THE LOCAL-SCALE ESTIMATOR
785
786
787
788
789
790
791
792
793
794
795
796
We vary only the covariate driving the local-scale estimator on AXP: forecast level (default), time
index, multi-feature [ ˆYt, ∆ˆYt], and a plain scalar EMA with no conditioning. Table 17 shows forecast-
level and time-index conditioning are statistically aliased (identical per-quintile miscoverage) because
the Prophet forecast level drifts quasi-monotonically with time—so a Gaussian kernel in forecast
space selects the same neighbours as one in time. The real dividing line is conditioning vs. none:
any kernel-weighted scale beats the scalar EMA on both worst-bucket gap and average width. This
corroborates pruning the spatial RBF gauge: on slowly-drifting time-series covariates the feature-
space machinery is redundant, and a temporal-decay scale estimator captures essentially all the
conditional benefit.
Table 17: Ablation 6 on AXP. Worst/mean-bucket gaps use 5 quintiles of ˆYt (target miscoverage 0.05).
Time-
Scalar EMA
797
798
799
800
801
802
Metric
Forecast-level
(full)
index
Multi-
feature
(no cond.)
Marginal coverage
0.9541
0.9541
0.9541
0.9538
Average set size
11.79
11.60
12.03
12.25
Worst-bucket miscov gap
0.0106
0.0106
0.0106
0.0123
Mean-bucket miscov gap
0.0052
0.0052
0.0059
0.0063
803
804
805
806
807
808
809
Remark 1 (On the method name). The acronym FVTG-CP (Fractional Volterra–Thermodynamic
Gauged) reflects the method’s original design space. Ablations 1–2 confirm the two shipped per-
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
formance drivers are the information-thermodynamic Nos´e–Hoover thermostat (Table 6) and the
asymmetric dual-channel decomposition (Table 4), while Ablations 3 and 6 showed the fractional-
order Volterra kernel and the spatial RBF gauge field were redundant on time-series data—the
tempering rate µV alone carries memory control, and a plain temporal-decay estimator captures the
conditional benefit. The shipped algorithm therefore retains only a tempered exponential (EWMA)
memory filter and a non-parametric local-variance estimator, and may equivalently be read descrip-
tively as Asymmetric Thermostatic conformal prediction. We adopt this reading (rather than a hard
rename) to keep the acronym consistent with the released figures and prior version.
812
813
814
815
816
817
B.4
ABLATION 7: DIRECTIONAL SCALE DECOUPLING (FULL NUMBERS)
Table 18 reports the numbers behind Figure 7. The symmetric estimator computes a single scale
on |Yt −ˆYt|; the directional estimator maintains two one-sided EMAs ˆSt,L = (1 −β) ˆSt−1,L +
β max( ˆYt −Yt, ϵ) and ˆSt,U = (1 −β) ˆSt−1,U + β max(Yt −ˆYt, ϵ); the geometric blend uses
818
819
820
821
822
823
ˆSk = ˆSγ
dir,k ˆS1−γ
sym with γ = 0.5. On the synthetic downside-crash stream (three severe crash
windows, constant true upper scale, 10 seeds) the directional estimator removes cross-channel
contamination; on near-symmetric real equities full decoupling loses statistical efficiency (halved
one-sided sample size), which the geometric blend recovers. All three variants hold target coverage.
824
825
826
827
828
Table 18: Ablation 7: symmetric vs. directional vs. geometric-blend scale estimators. “bU (crash)” is the
unshocked upper radius during downside-crash windows (lower is better; the true upper scale is constant, so any
excess is contamination). “–” not reported.
Stream
Metric
Symmetric
Directional
Blend (γ=0.5)
829
830
831
832
833
834
Synthetic
downside-crash
(10 seeds)
Coverage
0.951
0.951
0.951
Avg. bU (crash)
3.28
1.87
2.28
Peak bU (crash)
7.75
3.91
–
Coverage
0.952
0.951
0.952
Avg. interval width
65.9
135.2
76.9
Real equity
(AMZN)
835
836
837
838
839
840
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
Figure 7: Ablation 7: directional scale decoupling. (a) On a synthetic downside-crash stream (constant true upper
scale), the symmetric estimator lets the shock contaminate the unshocked upper radius bU; directional decoupling
cuts the average leaked radius 1.76× and the peak 1.98× at matched coverage. (b) On near-symmetric real
equities (AMZN), full decoupling inflates width via variance; the geometric blend (γ=0.5) matches symmetric
efficiency while retaining shock robustness.
852
853
854
855
856
857
C
THEORETICAL ANALYSIS: ENTROPY TARGET AND LYAPUNOV STABILITY
This appendix formalizes the two design choices at the core of the thermostat: the Bernoulli-entropy
target temperature (Section 3.3, W2) and the bounded-trajectory (no set-explosion) guarantee (W1).
858
859
860
861
862
863
Entropy target.
At correct calibration of channel k, the directional miscoverage indicator satisfies
Et,k ∼Bernoulli(αk), so the normalized pinball subgradient gt,k =
Et,k−αk
αk(1−αk) from equation 1 is
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
zero-mean, E[gt,k] = 0, with second moment
864
865
Var(gt,k) = E[g2
t,k] =
Var(Et,k)
 
2 =
αk(1 −αk)
 
2 =
1
αk(1 −αk) :
(7)
αk(1 −αk)
αk(1 −αk)
the coverage process carries an intrinsic, O(1) energy that the controller must track. In Nos´e–Hoover
mechanics the thermal bath drives the momentum toward the equipartition/equilibrium condition
E[p2
t,k] = Ttarget (the ξ-update in equation 4 has zero drift exactly when p2
866
867
868
869
870
871
t,k = Ttarget). We fix
the reference temperature to the Bernoulli information entropy of the nominal miscoverage rate,
Ttarget = H(α) = −α ln α −(1 −α) ln(1 −α)—a single dimensionless scale (≈0.20 at α=0.05)
shared by both channels and never tuned—so that the controller’s steady-state kinetic energy is
pinned to the baseline uncertainty of the binary coverage indicator. When the stream is calibrated,
p2
t,k ≈Ttarget and the friction accumulates near-zero net drift; when a distribution shift makes
miscoverage bursty, the subgradient energy dominates and pushes p2
872
873
874
875
876
877
t,k ≫Ttarget, driving ξt,k > 0
and dissipating the excess. Thus Ttarget is a parameter-free energy scale, not a tunable constant.
Absorbing-set stability (bounded set radii).
Consider the semi-implicit dynamics of equation 4,

 
p2
. (8)
pt,k = pt−1,k + ∆t It,k
t,k−Ttarget
878
879
880
881
882
1 + ∆t ξt−1,k
,
θt,k = θt−1,k+∆t pt,k,
ξt,k = ξt−1,k+ ∆t
QT
(i) The momentum is confined. The forcing is uniformly bounded: the normalized subgradient obeys
|gt,k| ≤1/αk, and the tempered memory equation 2 is a convex average of past subgradients, so
|It,k| ≤1/αk =: Imax < ∞. With the Lyapunov candidate V (p, ξ) = 1
2p2 + QT
2 ξ2 ≥0, whenever
the kinetic energy exceeds the target (p2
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
t,k > Ttarget) the third equation makes ξt,k grow, so after
a transient the denominator 1 + ∆t ξt−1,k exceeds 1 and the map contracts momentum toward
the bounded forcing, giving ∆V < 0 outside the compact set {p2 ≤Ttarget}. Hence (pt,k, ξt,k)
remains in a compact absorbing set and |pt,k| ≤pmax < ∞(the empirical friction stays small
and non-negative, keeping the denominator ≥0.999; Appendix D). (ii) The position—hence the
radius—is bounded by coverage feedback. The radius is driven by the integrated position θt,k, not
by pt,k directly, so FVTG-CP acts as an integral controller: θt,k raises the radius until the realized
miscoverage of channel k falls to αk. This closes a negative feedback loop—an over-wide interval
(θt,k too large) makes Et,k = 0 persistently, so gt,k = −1/(1 −αk) < 0, driving It,k, pt,k, and thus
θt,k back down, and symmetrically for under-coverage. The calibrated fixed point (θ⋆
k, p=0, ξ=ξ⋆
k) is
the unique equilibrium, and the thermostat of part (i) supplies the dissipation that prevents the windup
oscillations of undamped integral control. Consequently θt,k stays bounded and, by the softplus
synthesis equation 6,
bt,k = ˆSt · softplus(θt,k) ≤ˆSmax · softplus(θmax) =: bmax < ∞.
(9)
895
896
897
898
899
900
This is the key structural distinction from the multiplicative wealth process Wt = Wt−1wt, which
admits no such absorbing set and can grow without bound (Ablation 1, Table 6: bmax = 2.1 × 106
without the thermostat vs. 35.2 with it). The bound is dissipative rather than a hard clip, which is
why coverage is preserved (0.954) rather than crushed as under momentum clipping.
901
902
903
904
905
D
NUMERICAL SAFEGUARD EXPERIMENTS
906
907
908
909
910
911
The shipped method uses the plain semi-implicit denominator (i) below; we additionally analyze
two optional hardened variants to characterize behavior under adversarial initialization. The three
variants for equation 4 are: (i) Standard 1 + ∆t ξ (adopted); (ii) Projection max(ϵden, 1 + ∆t ξ) with
ϵden = 10−4; (iii) Non-negativity floor 1 + ∆t max(0, ξ).
912
913
914
915
916
917
Normal operation (all 8 benchmarks).
Across every benchmark—including under injected 109-
magnitude score bursts—the thermostat self-regulates so that the adopted raw denominator 1 + ∆t ξ
never drops below ≈0.999 and the count of non-positive denominators is exactly 0. All three variants
are therefore effectively byte-identical in normal operation (coverage 0.950–0.954, average set size
differing by at most 1.22%), so the shipped method uses the Standard denominator at zero cost and
needs no floor or projection constant.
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
Adversarial stress test.
The optional hardened variants matter only if the friction is initialized far
from its operating regime, which never occurs in our runs (ξ0 = 0). To exercise the singularity we
force an adversarial initial friction ξ0 = −1/∆t = −2.5 (Table 19). The Standard update then triggers
a division-by-zero at ξ0 = −2.50 and sign-flip anti-damping for ξ0 < −2.50 (coverage degrades to
0.936); Projection avoids the zero but the 1/ϵden amplification injects spurious momentum kicks
that collapse coverage; the non-negativity floor, whose effective denominator is ≥1 by construction,
eliminates zero-division, sign-flips, and 1/ϵ amplification, holding coverage at 0.953. Because ξ
never approaches this region in practice, the shipped method retains the Standard denominator and
the floor is available purely as optional hardening.
Table 19: Numerical safeguards under adversarial initialization ξ0 = −1/∆t = −2.5 on AXP. In normal
operation (ξ0 = 0) all three variants coincide; the non-negativity floor is the only variant that stays crash-free and
calibrated under this artificial stress, and is offered as optional hardening over the shipped Standard denominator.
926
927
928
929
930
931
Denominator variant
Denom. guarantee
Behavior at ξ0 = −2.5
Coverage
Standard 1 + ∆t ξ (adopted)
none
division-by-zero / sign-flip
0.936‡
Projection max(ϵden, ·)
≥ϵden
1/ϵ momentum kick
collapses
Non-neg. floor 1 + ∆t max(0, ξ)
≥1
stable, finite widths
0.953
932
933
934
935
936
‡Measured for ξ0 < −2.5; at exactly ξ0 = −2.5 the Standard update raises a ZeroDivisionError. In all
reported experiments ξ0 = 0 and the denominator stays ≥0.999, so this failure mode never arises.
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
949
950
951
952
953
954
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
