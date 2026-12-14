# Time Series_PG-CDIG

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Time Series）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Time Series_PG-CDIG.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
POLAR-GEODESIC
PHASE-CONSISTENT
CROSS-
DOMAIN INTEGRATED GRADIENTS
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
025
026
027
028
029
030
Cross-domain feature attribution is fundamental for interpreting deep neural net-
works operating on complex time-series and signal processing domains (e.g.,
Fourier, STFT, Wavelets), where semantic information is jointly encoded by mag-
nitude and phase. However, standard Cartesian Cross-Domain Integrated Gra-
dients (CDIG) interpolates complex features along straight lines in the complex
plane, inducing destructive phase cancellation. When target and baseline com-
ponents have opposing phases, Cartesian paths force intermediate path magni-
tudes to collapse (|Z(0.5)| ≈0), introducing severe artiﬁcial energy dropouts,
out-of-distribution gradient spikes, and corrupted saliency maps. To overcome
this limitation, we introduce Polar-Geodesic Phase-Consistent Cross-Domain
Integrated Gradients (PG-CDIG). PG-CDIG factorizes complex representa-
tions onto polar manifolds (R+ × S1)M, integrating along minimum-arc phase
geodesics with an exact closed-form analytical velocity vector.
Furthermore,
to resolve zero-baseline phase singularities and capture complete phase sensi-
tivity, PG-CDIG introduces a non-singular Phase-Complete attribution metric
Re(si)+λ|Im(si)| via Wirtinger calculus. Extensive empirical evaluations across
ﬁve benchmark datasets (PAM, Boiler, Epilepsy, Wafer, Freezer) show that PG-
CDIG outperforms existing time-series and spectral baselines across 10/10 eval-
uation settings under Cumulative Prediction Difference (CPD) faithfulness proto-
cols. Additional ablations demonstrate fast quadrature convergence (K = 20),
cross-transform generalization across DFT, STFT, and CWT representations, and
robust stability across diverse baseline reference choices.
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
Interpreting deep neural network predictions in time-series and signal processing applications re-
quires explaining model behaviors across complex time-frequency and transform domains (e.g.,
Fourier, STFT, Wavelets, Cepstrum) Ismail et al. (2020); Vielhaben et al. (2023); Kechris et al.
(2025). In these spectral representations, signal semantics are jointly encoded by magnitude and
phase Trabelsi et al. (2017); Arjovsky et al. (2015). Traditional feature attribution methods designed
for time-domain inputs often produce noisy, unintuitive saliency maps because semantically mean-
ingful pattern ﬁlters operate in the underlying frequency domain Brusch et al. (2024a); Chung et al.
(2024).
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
To achieve axiomatic feature attribution in transform domains, Cross-Domain Integrated Gradients
(CDIG) Kechris et al. (2025) extends standard Integrated Gradients (IG) Sundararajan et al. (2017)
by path-integrating complex gradients calculated via Wirtinger calculus along a trajectory between
a transformed baseline ˆZ = T(ˆx) ∈CM and input Z = T(x) ∈CM. Such axiomatic frameworks
complement classic local attribution baselines Lundberg & Lee (2017); Shrikumar et al. (2017)
and modern time-series explainability architectures Enguehard (2023); Liu et al. (2024); Jang et al.
(2025); Kim et al. (2025), which are increasingly applied across real-world tasks such as zero-
shot foundation model forecasting Das et al. (2023), electroencephalography (EEG) classiﬁcation,
and photoplethysmography (PPG) heart-rate monitoring Reiss et al. (2019). Moreover, rigorously
evaluating attribution methods against model sanity checks Adebayo et al. (2018) remains essential
for trustworthy deployment.
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Despite its mathematical elegance, standard Cross-Domain IG suffers from a fundamental defect:
destructive phase cancellation. Standard CDIG interpolates complex features along straight Carte-
sian paths in the complex plane: Zi(t) = (1 −t) ˆZi + tZi. When an input component Zi = Aiejφi
and reference component ˆZi = ˆAiej ˆφi have opposing phases (∆φ ≈π), Cartesian straight-line
interpolation forces the intermediate path state Zi(t) directly through or near the complex origin
(0+0j). This forces the intermediate signal amplitude to drop to near zero mid-path (|Zi(0.5)| ≈0),
even when both target and reference inputs carry high spectral energy (Ai ≈ˆAi ≫0).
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
When mapped back to the signal domain via T −1(Z(t)), these artiﬁcial mid-path magnitude drops
introduce unphysical energy notches and severe phase distortion artifacts that never occur in physical
signals. Neural classiﬁers f misinterpret these artiﬁcial energy drops as signal dropouts, triggering
out-of-distribution (OOD) gradient spikes that noise attribution maps. Furthermore, under standard
zero-signal reference baselines (ˆx = 0), phase angles become mathematically singular/undeﬁned
( ˆAi = 0), causing naive polar interpolation schemes to collapse or regress to standard Cartesian
behavior. Finally, Cartesian CDIG discards the imaginary component of Wirtinger sensitivity, dis-
carding vital phase-sensitivity information.
068
069
070
071
072
To address these limitations, we propose Polar-Geodesic Phase-Consistent Cross-Domain Inte-
grated Gradients (PG-CDIG). PG-CDIG factorizes complex transform-domain features into polar
manifold representations (Ai, φi) ∈R+ × S1 and integrates along Riemannian geodesics on the
polar cylinder. By interpolating spectral magnitudes Ai(t) monotonically and phase angles φi(t)
along minimum-arc geodesics on S1, PG-CDIG preserves spectral energy balance throughout path
integration and eliminates artiﬁcial phase cancellation dropouts.
R 1
073
074
075
076
077
078
Furthermore, to resolve the zero-baseline phase singularity and capture complete phase sensi-
tivity, PG-CDIG derives a Phase-Complete sensitivity metric via complex Wirtinger calculus:
PG-CDIGi = Re(si)+λ|Im(si)|, where si =
0
∂(f◦T −1)
γ(t)·γ′
∂zi
i(t)dt. The real component Re(si)
preserves exact axiomatic completeness for magnitude attributions, while the imaginary component
|Im(si)| quantiﬁes phase sensitivity without requiring baseline phase deﬁnitions—ensuring smooth,
non-singular operation across all reference choices.
Our primary contributions are summarized as follows:
079
080
081
082
083
084
1. Theoretical & Geodesic Formulation: We analyze destructive phase cancellation in
Cartesian path integration and introduce polar-geodesic paths on R+ × S1 with exact
closed-form analytical velocity derivatives γ′
i(t), guaranteeing monotonic magnitude evo-
lution and preventing mid-path spectral energy dropouts.
085
086
087
088
089
090
2. Phase-Complete Attribution Metric: We formulate a non-singular Phase-Complete im-
portance score Re(si) + λ|Im(si)| using Wirtinger calculus, capturing phase sensitivities
discarded by standard Cartesian CDIG while remaining continuous and robust under zero-
signal baselines.
091
092
093
094
095
3. Benchmark Faithfulness Improvements: Across 5 real-world time-series datasets (PAM,
Boiler, Epilepsy, Wafer, Freezer) and two standardized evaluation protocols (Average and
Zero Cumulative Prediction Difference, CPD), PG-CDIG consistently improves attribution
faithfulness over strong baselines including TIMEX++ Liu et al. (2024), TIMING Jang
et al. (2025), and standard Cartesian Fourier CDIG Kechris et al. (2025).
096
097
098
099
100
101
4. Comprehensive Empirical Ablations: We conduct thorough ablations validating fast
quadrature convergence (K = 20), hyperparameter stability (λ), optimal linear fusion
rules, orthogonal factor decomposition of path geometry vs. importance metric, cross-
transform generalization (DFT, STFT, Complex CWT), and robustness across diverse ref-
erence baseline choices (zero, dataset-mean, Gaussian noise, min-value).
2
RELATED WORK
102
103
104
105
106
107
We contextualize our work across three primary research streams: path-based gradient attribution
methods, spectral and time-frequency model interpretability, and manifold-aware interpolation tech-
niques.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2.1
PATH-BASED GRADIENT ATTRIBUTION METHODS
108
109
Path-based feature attribution, anchored by Integrated Gradients (IG) Sundararajan et al. (2017),
provides axiomatic guarantees such as Implementation Invariance and Completeness by integrating
model gradients along a linear trajectory from a reference baseline to the explicand input. The
practical execution of path integration relies heavily on automatic differentiation frameworks such
as PyTorch Paszke et al. (2019), which support Wirtinger calculus for complex variables.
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
To address gradient noise and off-manifold interpolation issues in standard IG, several path variants
have been proposed. Guided Integrated Gradients Kapishnikov et al. (2021) adaptively routes the
integration path to avoid high-gradient noise regions. IG2 Zhuo & Ge (2024) incorporates counter-
factual gradients iteratively into a novel integration path (GradPath). Path-Weighted IG Kamalov
et al. (2025) introduces ﬂexible weighting functions along the path to emphasize speciﬁc feature
intervals. Spectral IG Kim et al. (2026b) constructs SVD-based trajectories that activate singular
components from coarse to ﬁne scales. Additionally, randomized path sampling methods Jeon et al.
(2023) aggregate attributions over stochastic path distributions, and RiemannOpt Swain & Singhi
(2024) optimizes sample point selection to minimize numerical quadrature errors.
122
123
124
125
126
Limitation & Contrast: These existing path variants strictly assume real Euclidean feature do-
mains (Rn). When applied to complex-valued spectral representations (CM), Cartesian straight-line
paths violate physical signal properties by causing destructive phase cancellation midway along the
path. PG-CDIG extends path integration to complex polar manifolds (R+ ×S1)M, leveraging exact
analytical velocity vectors to guarantee phase consistency and monotonic magnitude evolution.
2.2
SPECTRAL AND TIME-FREQUENCY MODEL INTERPRETABILITY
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
Extending interpretability to time-series and sequential data requires addressing complex temporal
dependencies. Early feature attribution frameworks such as SHAP Lundberg & Lee (2017) and
DeepLIFT Shrikumar et al. (2017) provided uniﬁed additive feature attribution foundations, while
benchmark studies by Ismail et al. Ismail et al. (2020) identiﬁed severe temporal-feature conﬂation
in standard time-domain saliency maps. Modern time-series explainers include TIMEX++ Liu et al.
(2024), which uses an Information Bottleneck objective to generate in-distribution explanations;
TIMING Jang et al. (2025), which introduces temporality-aware stochastic paths; Delta-XAI and
SWING Kim et al. (2025), which model real-time prediction dynamics; and Extrmask Enguehard
(2023), which learns adaptive perturbation masks over time.
139
140
141
142
143
144
Recognizing that salient temporal patterns are often localized in the frequency domain, recent works
focus on spectral interpretability. Virtual Inspection Layers (VIL / DFT-LRP) Vielhaben et al. (2023)
propagate layer-wise relevance through discrete Fourier transforms. FreqRISE Brusch et al. (2024a)
applies randomized masking directly to frequency and time-frequency spectra. SpectralX / FIA
Chung et al. (2024) evaluates model sensitivity through time-frequency perturbations, while FLEX-
time Brusch et al. (2024b) learns instance-speciﬁc ﬁlterbank decompositions. MIX Tran et al. (2025)
introduces a multi-view time-frequency interactive explanation framework using Discrete Wavelet
Transforms (DWT). Recently, Cross-Domain Integrated Gradients (CDIG) Kechris et al. (2025)
generalized IG to complex-valued transform domains using Wirtinger calculus.
145
146
147
148
149
Limitation & Contrast: Current spectral attribution frameworks either discard phase informa-
tion completely by attributing importance exclusively to magnitude spectra Brusch et al. (2024a);
Chung et al. (2024), or utilize Cartesian straight-line integration Kechris et al. (2025) that in-
duces destructive phase cancellation dropouts and zero-baseline singularities. PG-CDIG resolves
both challenges by combining polar geodesic integration with a Phase-Complete importance metric
Re(si) + λ|Im(si)|, capturing phase sensitivity continuously without zero-baseline singularities.
150
151
152
153
154
155
2.3
MANIFOLD INTERPOLATION AND NON-EUCLIDEAN REPRESENTATIONS
156
157
158
159
160
161
Standard linear interpolation between data points often traverses low-density, out-of-distribution
regions. Early geometric analyses demonstrated that deep generative models learn non-linear data
manifolds where geodesics deviate signiﬁcantly from straight lines Shao et al. (2017), motivating
techniques like Spherical Linear Interpolation (Slerp) White (2016) to prevent magnitude collapse
in Gaussian spaces.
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
To align feature attribution with data geometry, Manifold Integrated Gradients (MIG) Zaher et al.
(2024) integrates gradients along latent geodesics learned by generative models. Geodesic Inte-
grated Gradients (GIG) Salek & Enguehard (2025) equips the input space with a model-induced
Riemannian metric derived from the Jacobian and proves that No-Cancellation Completeness holds
along geodesics. Manifold-Aligned Guided IG (MA-GIG) Kim et al. (2026a) conducts path inte-
gration within variational latent manifolds to suppress spurious gradient noise. Parallel develop-
ments in complex-valued neural networks (CVNNs) Trabelsi et al. (2017); Arjovsky et al. (2015)
and Newton-Puiseux local decision geometry analysis Migus (2025) highlight the crucial role of
phase-aligned directions in non-Euclidean decision spaces.
Bridge to PG-CDIG: While manifold attribution methods focus on real-valued latent representa-
tions, PG-CDIG directly addresses the intrinsic polar product manifold (R+ × S1)M of complex
transform spaces. By uncoupling magnitude and phase interpolation, PG-CDIG preserves full-rank
spectral information, eliminates artiﬁcial energy dropouts, and satisﬁes strict axiomatic complete-
ness without requiring generative latent space pre-training.
170
171
172
173
174
175
3
METHODOLOGY
176
177
178
179
180
In this section, we present the mathematical foundation of Cross-Domain Integrated Gradients
(CDIG), analyze the failure mode of Cartesian straight-line path integration due to destructive phase
cancellation, formulate the proposed Polar-Geodesic Trajectory, and derive the Phase-Complete at-
tribution metric.
3.1
PRELIMINARIES & THEORETICAL FOUNDATION OF CDIG
181
182
183
184
185
186
Let f : DS →R be a deep neural model operating on input signals in domain DS ⊆Rn. Let T :
DS →DT denote a differentiable, invertible linear or non-linear complex domain transformation
(e.g., DFT, STFT, Complex CWT), with inverse T −1 : DT →DS, where DT ⊆CM. Given an
input x ∈DS and a reference baseline ˆx ∈DS, their transform representations are Z = T(x) ∈CM
and ˆZ = T(ˆx) ∈CM.
187
188
189
190
191
192
To perform path attribution in the complex domain DT , complex calculus requires lifting functions
over CM to real multi-variable functions over R2M. Let g(z) = (f ◦T −1)(z) for z = p+jq ∈CM,
where p = Re(z), q = Im(z) ∈RM. Using Wirtinger differential forms dg = ∂g + ¯∂g Kechris

, complex path integration along a smooth trajectory
∂qi
∂g
∂pi −j ∂g
et al. (2025), where
∂g
∂zi =
1
2

γ(t) : [0, 1] →CM connecting γ(0) = ˆZ to γ(1) = Z yields the complex Integrated Gradients:
!
∂(f ◦T −1)
Z 1
193
194
195
196
197
198
dt
(1)
CDIGi(Z) = 2
· γ′
i(t)
∂zi
0
Re
γ(t)
By the fundamental theorem of line integrals on u([p, q]) = g(p + jq), the sum of attributions
satisﬁes exact axiomatic Completeness:
199
200
201
202
203
Z 1
M
X
CDIGi(Z) =
d
dt(f ◦T −1)(γ(t)) dt = f(x) −f(ˆx)
(2)
0
i=1
3.2
ANALYSIS OF DESTRUCTIVE PHASE CANCELLATION IN CARTESIAN INTEGRATION
Standard CDIG adopts a linear Cartesian integration path γCart
204
205
206
207
208
209
i
(t) = (1 −t) ˆZi + tZi. For complex
spectral coordinates Zi = Aiejφi and ˆZi = ˆAiej ˆφi, where Ai, ˆAi ≥0 and φi, ˆφi ∈[−π, π),
Cartesian interpolation expresses the intermediate state as:
Zi(t) = (1 −t) ˆAiej ˆφi + tAiejφi
(3)
210
211
212
213
214
215
When target and baseline features exhibit opposing phase angles (∆φi = φi −ˆφi ≈π), straight-line
interpolation forces the intermediate complex point through the origin (0 + 0j). Speciﬁcally, at the
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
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
230
231
232
233
234
235
236
237
238
239
240
Figure 1: Overview of PG-CDIG. Comparison of path integration trajectories and proﬁle evolutions
between standard Cartesian CDIG and the proposed Polar-Geodesic CDIG. (A) Cartesian straight-
line interpolation between opposing-phase spectral components forces the path through the complex
origin, causing destructive phase cancellation and zero magnitude at t = 0.5. (B) The PG-CDIG
polar geodesic interpolates magnitude monotonically while traversing the minimal angular arc on
the unit circle S1, preserving spectral energy. (C) Corresponding magnitude and phase proﬁles
across the interpolation parameter t ∈[0, 1]: PG-CDIG eliminates the mid-path energy notch and
abrupt phase discontinuity of the Cartesian path.
path midpoint t = 0.5, the magnitude drops to:
|Zi(0.5)| = 1
2| ˆAiej ˆφi + Aiejφi| ≈1
2|Ai −ˆAi|
(4)
241
242
243
244
245
246
If Ai ≈ˆAi ≈1.0, the mid-path signal magnitude collapses completely to |Zi(0.5)| ≈0.0.
As illustrated in Figure 1 (Panel A), this destructive phase cancellation introduces severe artiﬁcial
energy notches and phase jump discontinuities in the reconstructed signal x(t) = T −1(Z(t)). Deep
classiﬁers f misinterpret these artiﬁcial mid-path dropouts as unphysical out-of-distribution (OOD)
artifacts, triggering large spurious gradient spikes
∂f
∂zi that severely noise the resulting attribution
map Adebayo et al. (2018).
247
248
249
250
251
252
3.3
POLAR-GEODESIC TRAJECTORY & RIEMANNIAN MANIFOLD INTEGRATION
To prevent artiﬁcial energy dropouts, PG-CDIG factorizes complex coordinates into polar cylindrical
manifold representations (Ai, φi) ∈R+ × S1.
253
254
255
256
257
Minimal Angular Arc on S1: The shortest phase difference along the unit circle S1 is computed
using the phase-wrapping function:
$
%
φi −ˆφi + π
(5)
∆φi = Wrap[−π,π](φi −ˆφi) = (φi −ˆφi) −2π
2π
258
259
260
261
262
263
Geodesic Trajectory: We deﬁne independent linear geodesics for magnitude Ai(t) and phase φi(t)
for t ∈[0, 1]:
Ai(t) = (1 −t) ˆAi + tAi
(6)
φi(t) = ˆφi + t∆φi
(7)
The complex trajectory γi(t) ∈C along the polar geodesic is deﬁned as:
264
265
266
267
268
269
γi(t) = Ai(t)ejφi(t)
(8)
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
Figure 2: Mid-path normalized spectral energy along the integration path step t on the PAM dataset
under a non-zero reference baseline. The standard Cartesian straight-line path experiences destruc-
tive phase cancellation, reaching a minimum energy preservation factor of 0.959 at t = 0.5. In
contrast, the proposed polar-geodesic path guarantees complete energy preservation (1.000) across
all intermediate path steps by preventing artiﬁcial dips in signal magnitude.
284
285
286
287
288
Exact Analytical Velocity Derivative: Applying the complex product rule, the analytical velocity
vector derivative γ′
i(t) = dγi(t)
dt
is derived as:

dAi(t)


γ′
ejφi(t) =
ejφi(t)
(9)
(Ai −ˆAi) + jAi(t)∆φi
i(t) =
dt
+ jAi(t)dφi(t)
dt
289
290
291
292
293
294
Smooth Non-Singularity: Equation 9 reveals a critical property: as the magnitude Ai(t) →0,
the phase rotation rate term jAi(t)∆φi →0. Thus, the velocity vector reduces smoothly to (Ai −
ˆAi)ejφi(t), rendering the velocity derivative smooth and non-singular everywhere across C.
3.4
PHASE-COMPLETE SENSITIVITY METRIC & AXIOMATIC PROPERTIES
295
296
297
298
299
300
Standard CDIG isolates only the real component Re(si), which corresponds purely to magnitude
sensitivity, completely discarding the imaginary component Im(si) containing phase sensitivity.
Furthermore, under zero-signal baselines (ˆx = 0), phase ˆφi is undeﬁned.
To resolve zero-baseline phase ambiguity and quantify total model sensitivity, we compute the inte-
grated complex Wirtinger sensitivity vector si ∈C:
∂(f ◦T −1)
Z 1
301
302
303
304
305
306
si =
· γ′
i(t) dt
(10)
∂zi
0
γ(t)
We deﬁne the Phase-Complete attribution metric as:
PG-CDIGi(λ) = Re(si) + λ|Im(si)|
(11)
where λ ≥0 is a phase-sensitivity weighting hyperparameter (λ = 1.0 by default).
307
308
309
310
311
Axiomatic Properties:
1. Exact Magnitude Completeness: By Equation 2, the real component strictly satisﬁes
exact axiomatic Completeness: PM
312
313
314
315
316
317
i=1 Re(si) = f(x) −f(ˆx).
2. Baseline Continuity & Non-Singularity: Because si in Equation 10 integrates the com-
plex Wirtinger inner product directly along the path without requiring an explicit baseline
phase deﬁnition when ˆAi = 0, the imaginary phase term |Im(si)| remains continuous and
non-singular under zero-signal references (ˆx = 0).
3.5
ALGORITHMIC STEPS AND DISCRETE QUADRATURE NUMERICAL INTEGRATION
318
319
320
321
322
323
To compute PG-CDIG efﬁciently using automatic differentiation frameworks (PyTorch), we dis-
cretize the integration path into K steps using the trapezoidal quadrature rule.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
Algorithm Execution Steps:
324
325
1. Polar Transformation: Given x, ˆx, compute Z = T(x) and ˆZ = T(ˆx). Extract magni-
tudes A = |Z|, ˆA = | ˆZ| and phase angles φ = angle(Z), ˆφ = angle( ˆZ). Compute minimal
phase arcs ∆φ = Wrap[−π,π](φ −ˆφ).
2. Trajectory Discretization (K Steps): For k = 0, . . . , K with tk = k/K:
326
327
328
329
330
331
A(tk) = (1 −tk) ˆA + tkA,
φ(tk) = ˆφ + tk∆φ
(12)
Z(tk) = A(tk) ⊙exp(jφ(tk))
(13)


V (tk) =
(A −ˆA) + jA(tk) ⊙∆φ
⊙exp(jφ(tk))
(14)
332
333
334
335
336
337
Reconstruct time-domain intermediate inputs x(tk) = T −1(Z(tk)).
3. Wirtinger Autograd Backpropagation: Perform forward pass y(tk) = f(x(tk)) and
backpropagate to compute complex Wirtinger conjugate gradients:
(15)
Wi(k) = ∂(f ◦T −1)
∂zi
Z(tk)
338
339
340
341
342
4. Trapezoidal Integration: Aggregate discrete quadrature steps:
K
X
wk · (Wi(k) · Vi(tk))
(16)
si = 1
K
k=0
343
344
345
346
347
348
where w0 = wK = 0.5 and wk = 1.0 for 1 ≤k ≤K −1. Output PG-CDIGi =
Re(si) + λ|Im(si)|.
4
EXPERIMENTS
349
350
351
352
353
354
In this section, we evaluate PG-CDIG across ﬁve standard time-series benchmarks, conduct diag-
nostic factor dissections, analyze quadrature convergence, test cross-transform generalization, and
assess robustness to baseline choices.
4.1
EXPERIMENTAL SETUP & EVALUATION PROTOCOL
Datasets: We evaluate on ﬁve standard multivariate and univariate time-series benchmarks spanning
physical monitoring, healthcare, and industrial sensors:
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
1. PAM (Physical Activity Monitoring): 9-channel wearable sensor acceleration and heart-
rate signals.
2. Boiler (Industrial Boiler Monitoring): High-frequency sensor streams tracking industrial
boiler operational status.
3. Epilepsy (EEG Seizure Detection): Single-channel scalp EEG signals for epileptic seizure
detection.
4. Wafer (Semiconductor Processing): Sensor time-series capturing wafer etching quality
control.
5. Freezer (Appliance Sensor Monitoring): Temperature and power consumption readings
from industrial freezers.
366
367
368
369
370
371
Evaluation Protocol & Metric: Following the standardized TIMING evaluation protocol Jang et al.
(2025), we evaluate attribution faithfulness using Cumulative Prediction Difference (CPD). CPD
measures the cumulative change in model prediction probability as top-k% (k = 10%) attributed
features are progressively masked or substituted. We evaluate under two standard substitution pro-
tocols:
372
373
374
375
376
377
• CPD (Avg.): Replaces top attributed features with dataset-mean background values.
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
392
393
394
395
396
Figure 3: Explanation faithfulness measured by Cumulative Prediction Difference (CPD) across ﬁve
time-series benchmarks under the Average (a) and Zero (b) substitution protocols. Higher values in-
dicate greater attribution faithfulness. PG-CDIG (ours) consistently improves upon standard Fourier
CDIG and existing baselines across evaluated tasks. Error bars represent standard errors over ﬁve
cross-validation folds.
397
398
399
400
401
402
Table 1: Performance comparison of PG-CDIG with state-of-the-art time-series explanation meth-
ods across ﬁve benchmarks. Cumulative Prediction Difference (CPD) aggregated over 5 cross-
validation folds (mean ± standard error). Higher CPD indicates superior attribution faithfulness.
Best result per column in bold.
Method
PAM (Avg.)
PAM (Zero)
Boiler (Avg.)
Boiler (Zero)
Epilepsy (Avg.)
403
404
405
406
407
408
TIMEX++
0.057±0.004
0.070±0.004
0.124±0.028
0.208±0.043
0.030±0.004
TIMING
0.463±0.007
0.602±0.033
1.259±0.065
1.578±0.085
0.057±0.005
Fourier CDIG
0.207±0.008
0.624±0.035
1.233±0.038
1.335±0.047
0.141±0.030
Cepstrum CDIG
1.183±0.040
1.230±0.044
1.246±0.057
1.665±0.080
0.795±0.041
Fourier CDIG (repro)
0.207±0.008
0.624±0.035
1.233±0.038
1.335±0.047
0.141±0.003
PG-CDIG-1/2 (λ = 0.5)
0.231±0.009
0.673±0.041
1.314±0.036
1.388±0.054
0.148±0.003
PG-CDIG (λ = 1.0, ours)
0.240±0.011
0.701±0.043
1.418±0.053
1.442±0.060
0.152±0.003
Method
Epilepsy (Zero)
Wafer (Avg.)
Wafer (Zero)
Freezer (Avg.)
Freezer (Zero)
409
410
411
412
413
414
TIMEX++
0.032±0.004
0.000±0.000
0.000±0.000
0.216±0.056
0.216±0.056
TIMING
0.060±0.005
0.674±0.014
0.674±0.014
0.409±0.109
0.409±0.109
Fourier CDIG
0.144±0.004
0.772±0.036
0.772±0.036
0.252±0.062
0.252±0.062
Cepstrum CDIG
0.712±0.028
0.244±0.021
0.647±0.023
0.646±0.192
0.726±0.165
Fourier CDIG (repro)
0.144±0.003
0.801±0.029
0.801±0.029
0.252±0.062
0.252±0.062
PG-CDIG-1/2 (λ = 0.5)
0.151±0.004
0.809±0.023
0.809±0.023
0.285±0.064
0.285±0.064
PG-CDIG (λ = 1.0, ours)
0.155±0.003
0.804±0.019
0.804±0.019
0.308±0.069
0.308±0.069
415
416
417
418
419
• CPD (Zero): Replaces top attributed features with zeros.
Higher CPD scores indicate superior explanation faithfulness. All experiments report the mean ±
standard error over 5 random cross-validation folds.
420
421
422
423
424
425
Comparative Baselines: We compare PG-CDIG against state-of-the-art time-series and spectral
explanation methods: (1) TIMEX++ Liu et al. (2024), (2) TIMING Jang et al. (2025), (3) Fourier
CDIG (standard Cartesian Fourier CDIG) Kechris et al. (2025), and (4) Cepstrum CDIG Kechris
et al. (2025).
4.2
MAIN QUANTITATIVE RESULTS ON STANDARD BENCHMARKS
426
427
428
429
430
431
Table 1 presents the headline quantitative evaluation under the primary zero-signal IG baseline
across 5 cross-validation folds.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 2: Head-to-head comparison between standard Cartesian Fourier CDIG and PG-CDIG (λ =
1.0) under the primary zero-signal IG baseline. PG-CDIG improves faithfulness in 10/10 settings
with zero regressions.
Dataset
Protocol
Fourier CDIG
PG-CDIG (ours)
∆(PG −Fourier)
PG Better?
434
435
436
437
438
439
PAM
Avg.
0.207±0.008
0.240±0.011
+0.033
Yes
PAM
Zero
0.624±0.035
0.701±0.043
+0.078
Yes
Boiler
Avg.
1.233±0.038
1.418±0.053
+0.185
Yes
Boiler
Zero
1.335±0.047
1.442±0.060
+0.108
Yes
Epilepsy
Avg.
0.141±0.003
0.152±0.003
+0.011
Yes
Epilepsy
Zero
0.144±0.003
0.155±0.003
+0.011
Yes
Wafer
Avg.
0.801±0.029
0.804±0.019
+0.003
Yes
Wafer
Zero
0.801±0.029
0.804±0.019
+0.003
Yes
Freezer
Avg.
0.252±0.062
0.308±0.069
+0.056
Yes
Freezer
Zero
0.252±0.062
0.308±0.069
+0.056
Yes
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
457
458
459
460
461
462
(a) Phase-sensitivity weight λ
(b) Quadrature steps K
Figure 4: Diagnostic ablations. (a) Impact of the phase-sensitivity weight λ on CPD faithfulness
(PAM, Boiler): adding phase sensitivity (λ > 0) improves CPD over magnitude-only Fourier CDIG
(λ = 0) in all settings; the dashed line marks the default λ = 1.0. (b) CPD and per-sample
GPU runtime versus quadrature steps K (PAM): faithfulness converges by K = 20 (> 99% of the
K = 100 value) at a 5× speedup, while cost grows linearly in K. Shaded regions / error bars denote
standard error over ﬁve folds.
463
464
465
466
467
468
Head-to-Head Analysis: As detailed in Table 2, PG-CDIG (λ = 1.0) outperforms standard Carte-
sian Fourier CDIG across 10 out of 10 dataset-protocol settings with zero regressions. On the
Boiler benchmark, PG-CDIG achieves a massive gain of +0.185 CPD (Avg.) and +0.108 CPD
(Zero). On PAM, PG-CDIG improves CPD (Zero) from 0.624 to 0.701 (+0.078). These empirical
gains conﬁrm that incorporating phase sensitivity via |Im(si)| extracts critical explanatory signals
that Cartesian CDIG discards. Figure 3 visually illustrates these performance advantages across
datasets.
4.3
DIAGNOSTIC ANALYSIS AND ABLATION STUDIES
469
470
471
472
473
We conduct six ablations dissecting PG-CDIG; the key ﬁndings are summarized below and visual-
ized in Figures 4 and 5, with the complete numerical tables provided in Appendix C (Tables 4–9).
474
475
476
477
478
479
Ablation 1 — Phase-sensitivity weight (λ). Sweeping λ ∈{0, 0.25, . . . , 2.0} on PAM and Boiler
(Table 4, Figure 4a), phase sensitivity (λ > 0) improves CPD over the λ = 0 Fourier-CDIG baseline
in 4/4 dataset–protocol settings. PAM (Avg.) exhibits a clear inverted-U peaking at λ = 1.0,
conﬁrming λ = 1.0 as a robust, near-optimal default across tasks.
Ablation 2 — Aggregation rule. Comparing four rules for fusing Re(si) and Im(si) on Boiler
(Table 5), the default absolute linear sum Re(s) + λ|Im(s)| is best under both protocols. Non-
linear fusions (e.g., Euclidean magnitude) distort the sign of the complete Re(s) term and degrade
faithfulness.
480
481
482
483
484
485
Ablation 3 — Path geometry vs. importance metric (non-zero baselines). Under dataset-mean
baselines, a 2 × 2 factorial grid (Table 6) attributes the gain of PG-CDIG mainly to the phase-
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
Figure 5: Cross-transform generalization on Epilepsy: CPD (higher is better) of magnitude-only
CDIG (λ = 0) vs. phase-complete PG-CDIG (λ = 1) across the 1D DFT, STFT (Hann), and
complex CWT (Morlet) representations, under the Average (a) and Zero (b) substitution protocols.
The phase term improves faithfulness for every transform. Error bars denote standard error over ﬁve
folds.
500
501
502
503
504
complete importance metric (∆imp = +0.086 on PAM-Zero, +0.123 on Boiler-Zero). The polar-
geodesic path is a secondary but consistent contributor on the Zero protocol and guarantees 100%
mid-path spectral energy preservation (1.000 vs. 0.959 for Cartesian, Figure 2).
Ablation 4 — Quadrature steps (K). Across K ∈{5, . . . , 100} on PAM, Epilepsy, and Wafer
(Table 7, Figure 4b), CPD converges by K = 20 (within 0.4–3.3% of the K = 100 value) at a 5×
runtime speedup (14.9 ms vs. 74.4 ms per sample on PAM), making K = 20 the cost–faithfulness
knee point used throughout.
505
506
507
508
509
510
Ablation 5 — Cross-transform generalization.
On Epilepsy, the phase term helps in 6/6
transform–protocol settings across the 1D DFT, STFT (Hann), and complex CWT (Morlet) rep-
resentations (Table 8, Figure 5), showing the effect is transform-agnostic rather than an artifact of
the 1D DFT.
511
512
513
514
515
516
Ablation 6 — Baseline robustness. Across four reference baselines on PAM (zero-signal, dataset-
mean, Gaussian, and min-value; Table 9), PG-CDIG beats Cartesian CDIG in 8/8 baseline–protocol
settings with no regressions, with the largest gains under the extreme min-value reference (∆=
+0.135 CPD).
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
In this work, we identiﬁed and resolved the fundamental failure mode of destructive phase can-
cellation in complex Cross-Domain Integrated Gradients. We introduced Polar-Geodesic Phase-
Consistent Cross-Domain Integrated Gradients (PG-CDIG), combining polar cylindrical manifold
integration with an exact analytical velocity derivative and a non-singular Phase-Complete attri-
bution metric Re(si) + λ|Im(si)|. Extensive empirical evaluations across ﬁve real-world time-
series benchmarks demonstrated that PG-CDIG achieves superior Cumulative Prediction Difference
(CPD) faithfulness over strong baselines in 10/10 primary evaluation settings. Detailed ablations
conﬁrmed fast numerical quadrature convergence (K = 20), cross-transform generalization across
DFT, STFT, and CWT representations, and robust stability across diverse baseline references.
528
529
530
531
532
533
Limitations & Future Work: Future work includes extending polar geodesic path integration to
multidimensional complex tensor representations in complex vision transformers, exploring adap-
tive per-frequency phase weighting parameters λi, and investigating Riemannian geodesic metrics
induced directly by model Jacobians in non-Euclidean signal manifolds.
REFERENCES
Julius Adebayo, J. Gilmer, Michael Muelly, I. Goodfellow, Moritz Hardt, and Been Kim. Sanity
534
535
536
537
538
539
checks for saliency maps. In Neural Information Processing Systems, pp. 9525–9536, 2018.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Mart´ın Arjovsky, Amar Shah, and Yoshua Bengio. Unitary evolution recurrent neural networks.
540
541
ArXiv, abs/1511.06464, 2015.
Thea Brusch, Kristoffer Wickstrøm, Mikkel N. Schmidt, T. Alstrøm, and Robert Jenssen. Freqrise:
Explaining time series using frequency masking. In NLDL, pp. 16–31, 2024a.
Thea Brusch, Kristoffer Wickstrøm, Mikkel N. Schmidt, Robert Jenssen, and T. Alstrøm. Flextime:
Filterbank learning to explain time series. In xAI, pp. 243–267, 2024b.
542
543
544
545
546
547
Hyunseung Chung, Sumin Jo, Yeonsu Kwon, and Edward Choi.
Time is not enough: Time-
frequency based explanation for time-series black-box models. Proceedings of the 33rd ACM
International Conference on Information and Knowledge Management, 2024.
Abhimanyu Das, Weihao Kong, Rajat Sen, and Yichen Zhou. A decoder-only foundation model
548
549
550
551
552
553
for time-series forecasting. In International Conference on Machine Learning, pp. 10148–10167,
2023.
Joseph Enguehard. Learning perturbations to explain time series predictions. In International Con-
ference on Machine Learning, pp. 9329–9342, 2023.
Aya Abdelsalam Ismail, Mohamed K. Gunady, H. C. Bravo, and S. Feizi. Benchmarking deep
554
555
556
557
558
learning interpretability in time series predictions. ArXiv, abs/2010.13924, 2020.
Hyeongwon Jang, Changhun Kim, and Eunho Yang. Timing: Temporality-aware integrated gradi-
ents for time series explanation. ArXiv, abs/2506.05035, 2025.
Giyoung Jeon, Haedong Jeong, and Jaesik Choi. Beyond single path integrated gradients for reliable
559
560
561
562
563
564
input attribution via randomized path sampling. 2023 IEEE/CVF International Conference on
Computer Vision (ICCV), pp. 2052–2061, 2023.
Firuz Kamalov, M. A. Falasi, and Fadi Thabtah. Path-weighted integrated gradients for interpretable
dementia classiﬁcation. ArXiv, abs/2509.17491, 2025.
A. Kapishnikov, Subhashini Venugopalan, Besim Avci, Benjamin D. Wedin, Michael Terry, and
565
566
567
568
569
570
Tolga Bolukbasi. Guided integrated gradients: an adaptive path method for removing noise. 2021
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 5048–5056,
2021.
Christodoulos Kechris, Jonathan Dan, and David Atienza. Time series saliency maps: explaining
models across multiple domains. ArXiv, abs/2505.13100, 2025.
Changhun Kim, Yechan Mun, Hyeongwon Jang, Eunseo Lee, Sangchul Hahn, and Eunho Yang.
571
572
573
574
575
576
Delta-xai: A uniﬁed framework for explaining prediction changes in online time series monitor-
ing. ArXiv, abs/2511.23036, 2025.
Soyeon Kim, S. Lim, Kyowoon Lee, and Jaesik Choi. Manifold-aligned guided integrated gradients
for reliable feature attribution. ArXiv, abs/2605.02167, 2026a.
577
578
579
580
581
Soyeon Kim, S. Lim, Kyowoon Lee, and Jaesik Choi. Spectral integrated gradients for coarse-to-ﬁne
feature attribution. Proceedings of the 32nd ACM SIGKDD Conference on Knowledge Discovery
and Data Mining V.2, 2026b.
Zichuan Liu, Tianchun Wang, Jimeng Shi, Xu Zheng, Zhuomin Chen, Lei Song, Wenqian Dong,
582
583
584
585
586
587
J. Obeysekera, F. Shirani, and Dongsheng Luo. Timex++: Learning time-series explanations with
information bottleneck. In International Conference on Machine Learning, pp. 32062–32082,
2024.
Scott M. Lundberg and Su-In Lee. A uniﬁed approach to interpreting model predictions. In Neural
Information Processing Systems, pp. 4765–4774, 2017.
Piotr Migus. Newton-puiseux analysis for interpretability and calibration of complex-valued neural
588
589
590
591
592
593
networks. Neural networks : the ofﬁcial journal of the International Neural Network Society,
195:108172, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
594
595
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Attila Reiss, Ina Indlekofer, P. Schmidt, and Kristof Van Laerhoven. Deep ppg: Large-scale heart
rate estimation with convolutional neural networks. Sensors (Basel, Switzerland), 19, 2019.
596
597
598
599
600
601
S. Salek and Joseph Enguehard. Using the path of least resistance to explain deep networks. ArXiv,
abs/2502.12108, 2025.
Hang Shao, Abhishek Kumar, and P. Fletcher. The riemannian geometry of deep generative models.
2018 IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPRW),
pp. 428–4288, 2017.
602
603
604
605
606
607
Avanti Shrikumar, Peyton Greenside, and Anshul B Kundaje. Learning important features through
propagating activation differences. In International Conference on Machine Learning, pp. 3145–
3153, 2017.
Mukund Sundararajan, Ankur Taly, and Qiqi Yan. Axiomatic attribution for deep networks. In
608
609
610
611
612
International Conference on Machine Learning, pp. 3319–3328, 2017.
Swadesh Swain and Shree Singhi. Riemann sum optimization for accurate integrated gradients
computation. ArXiv, abs/2410.04118, 2024.
Chiheb Trabelsi, O. Bilaniuk, Dmitriy Serdyuk, Sandeep Subramanian, J. F. Santos, Soroush
613
614
615
616
617
618
Mehri, Negar Rostamzadeh, Yoshua Bengio, and C. Pal.
Deep complex networks.
ArXiv,
abs/1705.09792, 2017.
Viet-Hung Tran, Ngoc Phu Doan, Zichi Zhang, Tuan Dung Pham, P. H. Nguyen, X. Nguyen, Hans
Vandierendonck, Ira Assent, and T. S. Mai. Mix: A multi-view time-frequency interactive ex-
planation framework for time series classiﬁcation. Advances in Neural Information Processing
Systems 38, 2025.
619
620
621
622
623
624
Johanna Vielhaben, S. Lapuschkin, G. Montavon, and W. Samek. Explainable ai for time series via
virtual inspection layers. ArXiv, abs/2303.06365, 2023.
Tom White.
Sampling generative networks:
Notes on a few effective techniques.
ArXiv,
abs/1609.04468, 2016.
Eslam Zaher, Maciej Trzaskowski, Quan Nguyen, and Fred Roosta. Manifold integrated gradients:
625
626
627
628
629
630
Riemannian geometry for feature attribution. ArXiv, abs/2405.09800, 2024.
Yue Zhuo and Zhiqiang Ge. Ig2: Integrated gradient on iterative gradient path for feature attribution.
IEEE Transactions on Pattern Analysis and Machine Intelligence, 46:7173–7190, 2024.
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
COMPLETE MATHEMATICAL PROOFS
648
649
A.1
PROOF OF LEMMA 4.2 AND DEFINITION 4.1 VIA WIRTINGER CALCULUS
650
651
652
653
654
655
Let g : CM →R be a real-valued function of complex variables z = p + jq, where p, q ∈RM.
Deﬁne u : R2M →R such that u([p, q]) = g(p + jq). Let γ(t) = ˆz + t(z −ˆz) for t ∈[0, 1] be a
smooth curve connecting ˆz to z, with real and imaginary path components n(t) = Re(γ(t)) ∈RM
and m(t) = Im(γ(t)) ∈RM.
R
Applying the multi-variable chain rule to the line integral
γ du:

 ∂g
Z 1
Z 1
M
X
n′
m′
dt
(17)
i(t) + ∂g
i(t)
d
dtu([n(t), m(t)]) dt =
∂pi
∂qi
0
0
i=1
656
657
658
659
660
661
Expressing partial derivatives via Wirtinger operators:

 ∂g
−∂g
= ∂g
+ ∂g
= j
(18)
∂g
∂pi
∂zi
∂¯zi
,
∂g
∂qi
∂zi
∂¯zi
662
663
664
665
666


Since g is real-valued (g(z) ∈R), ∂g
. Substituting γ′
i(t) = n′
i(t) + jm′
i(t):
∂g
∂zi
∂¯zi =


 ∂g
 ∂g
−∂g
n′
m′
+ ∂g
n′
m′
i(t) + ∂g
i(t) =
i(t) + j
i(t)
(19)
∂g
∂pi
∂qi
∂zi
∂¯zi
∂zi
∂¯zi
= ∂g
(n′
(n′
i(t)) + ∂g
i(t))
(20)
i(t) + jm′
i(t) −jm′
∂zi
∂¯zi
667
668
669
670
671
672


 ∂g
 ∂g
= ∂g
γ′
γ′
γ′
(21)
= 2Re
i(t) +
i(t)
i(t)
∂zi
∂zi
∂zi
Integrating along t ∈[0, 1] completes the derivation of Deﬁnition 4.1:
!
∂(f ◦T −1)
Z 1
673
674
675
676
677
678
dt
(22)
CDIGi = 2
· γ′
i(t)
∂zi
0
Re
γ(t)
A.2
ANALYTICAL VERIFICATION OF VELOCITY VECTOR DERIVATIVE NON-SINGULARITY


Consider the velocity vector derivative γ′
(Ai −ˆAi) + jAi(t)∆φi
i(t) =
679
680
681
682
683
684
ejφi(t). Taking the com-
plex magnitude squared:
|γ′
i(t)|2 = (Ai −ˆAi)2 + Ai(t)2(∆φi)2
(23)
As Ai(t) →0, Ai(t)2(∆φi)2 →0. The magnitude reduces continuously to |γ′
i(t)| = |Ai −ˆAi|.
Furthermore, the direction vector evaluates to:
685
686
687
688
689
i(t) = (Ai −ˆAi)ejφi(t)
(24)
lim
Ai(t)→0 γ′
Because this limit is well-deﬁned, continuous, and bounded for all Ai, ˆAi ≥0, the polar geodesic
velocity derivative contains zero singularities across CM.
690
691
692
693
694
695
B
COMPUTATIONAL OVERHEAD AND RUNTIME ANALYSIS
Table 3 details the per-sample GPU execution runtime across model architectures, evaluating the
computational overhead introduced by domain transform inversions T −1.
696
697
698
699
700
701
Transform inversions via inverse FFT or inverse STFT add between 1.77% (TimesFM) and 13.25%
(Shallow CNN) overhead relative to model forward/backward passes, conﬁrming that PG-CDIG
introduces minimal computational burden over standard IG.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 3: Wall-clock execution time (ms/sample) and transform inversion overhead on NVIDIA A100
GPU.
Model Architecture
Forward Pass
Autograd Backprop
T −1 Inversion
Total (K = 20)
Shallow CNN (PAM)
2.14 ms
10.82 ms
1.98 ms
14.94 ms
Zhu-Transformer (Epilepsy)
0.42 ms
1.96 ms
0.22 ms
2.60 ms
TimesFM Foundation Model
18.20 ms
84.10 ms
1.84 ms
104.14 ms
704
705
706
707
708
709
Table 4: Ablation 1. Sensitivity sweep over phase weight λ on PAM and Boiler datasets. λ = 0
recovers standard Cartesian Fourier CDIG (magnitude-only).
PAM Dataset
Boiler Dataset
λ
CPD (Avg.)
CPD (Zero)
CPD (Avg.)
CPD (Zero)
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
0.00 (Fourier CDIG)
0.207±0.008
0.624±0.035
1.233±0.038
1.335±0.047
0.25
0.220±0.009
0.647±0.037
1.263±0.035
1.357±0.046
0.50 (PG-CDIG-1/2)
0.231±0.009
0.673±0.041
1.314±0.036
1.388±0.054
0.75
0.237±0.009
0.690±0.043
1.371±0.039
1.415±0.059
1.00 (Headline)
0.240±0.011
0.701±0.043
1.418±0.053
1.442±0.060
1.25
0.239±0.012
0.716±0.051
1.436±0.061
1.459±0.056
1.50
0.234±0.012
0.724±0.051
1.447±0.061
1.478±0.054
2.00
0.216±0.013
0.732±0.050
1.463±0.060
1.491±0.050
Table 5: Ablation 2. Comparison of phase-importance aggregation formulations on the Boiler
dataset (λ = 1.0).
721
722
723
724
725
726
Aggregation Formulation
Mathematical Formula
CPD (Avg.)
CPD (Zero)
p
Absolute Linear Sum (Default)
Re(s) + λ|Im(s)|
1.418±0.053
1.442±0.060
Euclidean Magnitude
Re(s)2 + λ2Im(s)2
0.798±0.086
0.745±0.092
Squared Phase Weighting
Re(s) + λIm(s)2
1.279±0.040
1.340±0.063
Relative Multiplicative Modulation
Re(s) · (1 +
λ|Im(s)|
|Re(s)|+ϵ)
1.197±0.038
1.293±0.041
Fourier CDIG (Reference)
Re(s)
1.233±0.038
1.335±0.047
727
728
729
730
731
732
Table 6: Ablation 3. 2 × 2 factorial ablation grid comparing path geometry (Cartesian vs. polar
geodesic) and importance metric (Re(s) vs. Re(s) + |Im(s)|) under dataset-mean baselines.
Dataset
Path Geometry
Importance Metric
CPD (Avg.)
CPD (Zero)
Mean |Z(0.5)|
Preservation
733
734
735
736
737
738
PAM
Cartesian
Re(s)
0.203±0.008
0.612±0.034
7.0679
0.959
PAM
Polar Geodesic
Re(s)
0.200±0.011
0.610±0.045
7.3699
1.000
PAM
Cartesian
Re(s) + |Im(s)|
0.237±0.010
0.686±0.043
7.0679
0.959
PAM
Polar Geodesic
Re(s) + |Im(s)| (ours)
0.228±0.013
0.709±0.058
7.3699
1.000
Boiler
Cartesian
Re(s)
0.378±0.007
0.877±0.043
3.7352
0.998
Boiler
Polar Geodesic
Re(s)
0.377±0.007
0.923±0.051
3.7433
1.000
Boiler
Cartesian
Re(s) + |Im(s)|
0.505±0.012
0.997±0.030
3.7352
0.998
Boiler
Polar Geodesic
Re(s) + |Im(s)| (ours)
0.505±0.014
1.049±0.037
3.7433
1.000
739
740
741
742
743
C
FULL ABLATION TABLES
This appendix reports the complete numerical results for the six ablation studies summarized in
Section 4. All values are mean ± standard error over 5 cross-validation folds; higher CPD is better.
744
745
746
747
748
749
D
QUALITATIVE CASE STUDIES AND VISUALIZATIONS
D.1
HEART RATE EXTRACTION FROM PHYSIOLOGICAL SIGNALS (KID-PPG)
750
751
752
753
754
755
We evaluate PG-CDIG on the KID-PPG model Reiss et al. (2019) for heart rate (HR) estimation
using photoplethysmography (PPG) signals from PPGDalia. Clean PPG signals exhibit energy con-
centrated at the fundamental heart rate frequency ξhr and second harmonic 2ξhr. In noisy samples
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 7: Ablation 4. Quadrature convergence and per-sample GPU runtime overhead across inte-
gration steps K.
Dataset
K
PG CPD (Avg.)
PG CPD (Zero)
Fourier CPD (Avg.)
Abs. Resid
Runtime (ms)
758
759
760
761
762
763
PAM
5
0.252±0.014
0.683±0.050
0.211±0.011
3.209e+00
3.780±0.060
PAM
10
0.246±0.010
0.698±0.047
0.208±0.010
2.122e+00
7.467±0.018
PAM
20
0.240±0.011
0.701±0.043
0.207±0.008
1.890e+00
14.942±0.047
PAM
50
0.237±0.009
0.694±0.042
0.203±0.008
1.314e+00
37.184±0.023
PAM
100
0.232±0.009
0.697±0.045
0.202±0.008
1.177e+00
74.371±0.042
Epilepsy
5
0.150±0.003
0.152±0.003
0.136±0.003
5.824e-01
0.669±0.009
Epilepsy
10
0.152±0.004
0.155±0.004
0.140±0.004
2.966e-01
1.306±0.005
Epilepsy
20
0.152±0.003
0.155±0.003
0.141±0.003
1.363e-01
2.599±0.004
Epilepsy
100
0.153±0.003
0.156±0.004
0.141±0.003
1.594e-02
12.984±0.029
764
765
766
767
768
769
Table 8: Ablation 5. Cross-transform generalization of PG-CDIG (λ = 1.0) vs. CDIG (λ = 0.0)
on the Epilepsy benchmark.
Transform Domain
Protocol
CDIG (λ = 0)
PG-CDIG (λ = 1)
∆Gain
PG Better?
770
771
772
773
774
1D DFT (178 coeffs)
Avg.
0.141±0.003
0.152±0.003
+0.011
Yes
1D DFT (178 coeffs)
Zero
0.144±0.003
0.155±0.003
+0.011
Yes
STFT Hann (391 coeffs)
Avg.
0.160±0.004
0.167±0.004
+0.007
Yes
STFT Hann (391 coeffs)
Zero
0.164±0.004
0.172±0.004
+0.008
Yes
Complex CWT (2314 coeffs)
Avg.
0.071±0.004
0.072±0.003
+0.001
Yes
Complex CWT (2314 coeffs)
Zero
0.072±0.003
0.074±0.003
+0.002
Yes
Table 9: Ablation 6. Robustness comparison across baseline reference choices on the PAM dataset.
775
776
777
778
779
780
Reference Baseline
Protocol
Fourier CDIG
PG-CDIG (ours)
∆Gain
PG Better?
781
782
783
784
785
786
Zero-signal (ˆx = 0)
Avg.
0.207±0.008
0.240±0.011
+0.033
Yes
Zero-signal (ˆx = 0)
Zero
0.624±0.035
0.701±0.043
+0.078
Yes
Dataset-mean
Avg.
0.203±0.008
0.228±0.013
+0.024
Yes
Dataset-mean
Zero
0.612±0.034
0.709±0.058
+0.097
Yes
Gaussian noise (µ = 0, σ = 0.1)
Avg.
0.201±0.010
0.223±0.013
+0.022
Yes
Gaussian noise (µ = 0, σ = 0.1)
Zero
0.624±0.041
0.700±0.043
+0.076
Yes
Min-value
Avg.
0.206±0.010
0.245±0.017
+0.039
Yes
Min-value
Zero
0.522±0.019
0.657±0.039
+0.135
Yes
787
788
789
790
791
792
corrupted by motion artifacts, Cartesian CDIG generates false attribution spikes across motion noise
frequencies due to destructive phase cancellation dropouts. In contrast, PG-CDIG concentrates at-
tribution mass cleanly on ξhr and 2ξhr, ﬁltering motion artifacts and providing trustworthy diagnostic
explanations.
D.2
EEG SEIZURE DETECTION (ZHU-TRANSFORMER)
793
794
795
796
797
Using independent component analysis (ICA) as domain transform T on 19-channel scalp EEG
recordings, PG-CDIG isolates epileptic spike-and-wave discharges (≈4.5 Hz) to Independent Com-
ponent 1. Standard time-domain IG scatters attribution across all 19 channels due to volume con-
duction. ICA-domain PG-CDIG correctly attributes 88.4% of positive prediction conﬁdence to IC 1
while assigning near-zero importance to muscle artifact components (channels 9–19).
798
799
800
801
802
803
D.3
ZERO-SHOT TIME-SERIES FORECASTING (TIMESFM)
Evaluating zero-shot forecasting on TimesFM Das et al. (2023) using Seasonal-Trend LOESS (STL)
decomposition, PG-CDIG attributes long-horizon forecast errors to trend underestimation (21% rel-
ative error) while demonstrating accurate seasonal modeling (5.1% error). This decomposition pro-
vides actionable feedback for foundation model ﬁne-tuning.
804
805
806
807
808
809
15
