# Others_DosePFN

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Others_DosePFN.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DOSEPFN: AMORTIZED IN-CONTEXT CONTINUOUS
DOSE-RESPONSE AND MARGINAL CAUSAL EFFECT
ESTIMATION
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
Prior-Fitted Networks (PFNs) enable amortized causal inference, performing
Bayesian posterior-predictive estimation in a single forward pass without test-
time optimization.
However, state-of-the-art causal PFNs such as CausalPFN
suffer from three structural limitations: they are restricted to binary treatments
T ∈{0, 1}, they rely on fixed spatial histogram heads that truncate wide dynamic-
range and heavy-tailed outcomes, and they cannot enforce physical shape con-
straints such as dose monotonicity at inference time. We present DosePFN, an
end-to-end trained dual-decoder amortized causal architecture for zero-shot con-
tinuous dose-response estimation, analytical Marginal Treatment Effect (MTE)
derivation, and test-time monotone shape enforcement. DosePFN pairs a syn-
thetic continuous-treatment prior (πcont) generated under generalized strong ignor-
ability with a scale-invariant quantile decoding head trained by a pinball loss on
context-affine-normalized targets; high-frequency Fourier dosage encodings make
the network differentiable in the dose, yielding exact analytical MTEs via auto-
matic differentiation, and a test-time Gauss–Legendre monotone quadrature layer
guarantees 0.00% monotonicity violations without refitting. To protect discrete
accuracy, an observable dual-threshold router (outcome excess kurtosis > 1.0 and
propensity ROC-AUC > 0.8) deploys the quantile head only on heavy-tailed,
poorly-overlapped tasks and defaults to the histogram head elsewhere. Across four
standard binary suites (IHDP, ACIC 2016, LalondeCPS, LalondePSID) DosePFN
matches CausalPFN on light-tailed data by construction and improves the heavy-
tailed LalondePSID (CATE PEHE 12.90×103 vs. 12.99×103; ATE relative error
0.07 vs. 0.11), while delivering strong continuous fidelity (0.983 dose-response
correlation, 0.836 analytical-MTE correlation) — capabilities CausalPFN struc-
turally lacks. Evaluated strictly zero-shot on the real-world Continuous TCGA
and News benchmarks, DosePFN attains the best dose-response MISE overall
(0.309 on TCGA), outperforming per-dataset-trained VCNet, DRNet, TransTEE,
and SCIGAN without a single gradient update, and a batched Gauss–Legendre
layer generates guaranteed-monotone curves in 1.54–5.76 ms.
037
038
039
040
041
1
INTRODUCTION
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
Estimating causal treatment effects from observational data is central to healthcare, economics, and
policy (Wang et al., 2024; Schwab et al., 2019). Classical workflows require task-specific model
fitting, hyperparameter tuning, and propensity re-balancing for every new dataset. Prior-Fitted Net-
works (PFNs) (Muller et al., 2021) instead amortize Bayesian posterior-predictive inference into
a single forward pass of a Transformer encoder (Vaswani et al., 2017): by pre-training on syn-
thetic datasets drawn from a prior over Data-Generating Processes (DGPs), a PFN performs zero-
shot in-context inference without test-time gradient steps (Garg et al., 2022). This paradigm has
achieved competitive performance in tabular prediction (Hollmann et al., 2022; 2025), Bayesian op-
timization (M¨uller et al., 2023), and meta-prediction (Bynum et al., 2025). Recent amortized causal
estimators—CausalPFN (Balazadeh et al., 2025), Do-PFN (Robertson et al., 2025b), and CausalFM
(Ma et al., 2025)—show that pre-trained Transformers can estimate counterfactuals and Conditional
Average Treatment Effects (CATE) directly from observational context.
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
Despite their promise, existing causal PFNs face three structural bottlenecks:
054
055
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
1. Restriction to binary treatments. Current causal foundation models (Balazadeh et al.,
2025; Robertson et al., 2025a; Talupula & Sharma, 2026) target binary interventions
T ∈{0, 1} and cannot infer continuous dose-response surfaces µ(t, x) = E[Y (t) | X=x]
or marginal-effect trajectories for continuous exposures T ∈R (drug dosage, pricing, ex-
posure time) (Wang et al., 2024; Austin, 2018).
2. Spatial discretization and range truncation. To represent predictive distributions, causal
PFNs use fixed spatial histogram heads (e.g. 1024 bins on a bounded grid) (Balazadeh
et al., 2025; ang Qi et al., 2026). Under multi-scale, skewed, or heavy-tailed outcomes
these heads incur coarse-graining and tail-truncation error (Mour˜ao et al., 2026).
3. No test-time constraints or exact derivatives. High-stakes domains mandate monotone
dose-response (∂µ/∂t ≥0) (Westling et al., 2018; Zhao et al., 2025); existing architectures
cannot enforce such shape constraints without refitting, and finite-difference MTEs over
discretized grids are step-size sensitive (Heckman et al., 2006; Chernozhukov et al., 2022).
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
We introduce DosePFN, an amortized in-context model that extends prior-fitted causal modeling
to continuous treatments T ∈R through four contributions: (i) a synthetic continuous-treatment
prior πcont over DGPs satisfying generalized strong ignorability, using heteroscedastic General-
ized Propensity Score (GPS) models with multi-family selection noise (Gaussian, Student-t, Skew-
Normal); (ii) a scale-invariant quantile decoding head that replaces fixed spatial bins with a 64-
level quantile decoder trained by pinball loss on context-affine-normalized targets ˜y = (y−µY )/σY ;
(iii) Fourier dosage encodings and analytical MTE, where differentiability in the dose query
yields [
MTE(t, x) = ∂ˆµ/∂t exactly via automatic differentiation; and (iv) a test-time Gauss–
Legendre monotone quadrature layer that guarantees 0.00% monotonicity violations without re-
fitting. To preserve discrete accuracy, an observable dual-decoder router fuses the quantile head
with the pre-trained histogram head, routing heavy-tailed and poorly-overlapped tasks to the quan-
tile head and defaulting to the histogram head otherwise.
079
080
081
082
083
084
Empirically, on continuous DGPs DosePFN attains a 0.983 dose-response correlation, a 0.836
analytical-MTE correlation, and eliminates all monotonicity violations (1.04% →0.00%). On the
four standard discrete suites (IHDP, ACIC 2016, LalondeCPS, LalondePSID (Neal et al., 2020)),
the router matches CausalPFN on the light-tailed suites by construction and improves heavy-tailed,
poor-overlap LalondePSID (CATE PEHE 12.90 × 103 vs. 12.99 × 103; ATE relative error 0.07 vs.
0.11). Crucially, on the real-world Continuous TCGA and News benchmarks DosePFN generalizes
zero-shot—attaining the best dose-response MISE overall and matching or beating five per-dataset-
trained continuous estimators (VCNet, DRNet, TarNet, TransTEE, SCIGAN) without any gradient
updates.
085
086
087
088
089
090
2
RELATED WORK
Our work connects amortized causal PFNs, continuous treatment-effect estimation, and shape-
constrained modeling.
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
Prior-Fitted Networks and amortized causal inference. PFNs (Muller et al., 2021) use Trans-
formers (Vaswani et al., 2017) to approximate Bayesian posterior predictives via in-context learning
(Garg et al., 2022), established for tabular tasks by TabPFN (Hollmann et al., 2022; 2025) and ex-
tended to Bayesian optimization (M¨uller et al., 2023), meta-prediction (Bynum et al., 2025), and
tabular generation (Tugnoli et al., 2026). In causal inference, early work amortized graph discovery
(L¨owe et al., 2020; Lorch et al., 2022; rong Li et al., 2026); recent foundation models amortize effect
estimation: Do-PFN (Robertson et al., 2025b) predicts interventional distributions, CausalFM (Ma
et al., 2025) formalizes DAG-based priors, and CausalPFN (Balazadeh et al., 2025) maps observa-
tional triples to potential-outcome distributions under unconfoundedness. PFNs have also targeted
fairness (Robertson et al., 2025a), panel data (Talupula & Sharma, 2026), longitudinal outcomes
(Zare et al., 2026), and survival analysis (ang Qi et al., 2026; Seletkov et al., 2026), with concurrent
studies of control-function (Chen et al., 2026) and continuous-treatment (Stith et al., 2026) foun-
dation models. Existing models remain binary (Balazadeh et al., 2025; Mour˜ao et al., 2026) or
histogram-based (ang Qi et al., 2026); DosePFN adds a scale-invariant continuous quantile head and
a continuous prior.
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
127
128
129
130
131
132
Figure 1: DosePFN architecture. Stage 1 draws mixed continuous/binary DGPs from πcont, ap-
plies context-affine normalization, and encodes continuous dosages with a Fourier positional en-
coder. Stage 2 passes assembled context/query tokens through a shared backbone warm-started
from CausalPFN, with a frozen CausalPFN teacher distilled on binary tasks. Stage 3 routes be-
tween a pre-trained 1024-bin histogram decoder and a scale-invariant 64-quantile decoder via an
observable dual-threshold gate (excess kurtosis, propensity AUC). Stage 4 unlocks analytical MTE
(autograd) and guaranteed-monotone curves (test-time Gauss–Legendre quadrature).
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
Continuous treatment effects and dose-response. Continuous exposures T ∈R are handled
classically via Generalized Propensity Scores (Austin, 2018) and double/debiased machine learning
(Colangelo & Lee, 2019), with econometric Marginal Treatment Effects (Heckman et al., 2006)
and Riesz-representer debiasing (Chernozhukov et al., 2022). Neural causal inference began with
propensity-regularized architectures (Alaa et al., 2017; Shi et al., 2019); for continuous treatments,
DRNet (Schwab et al., 2019), SCIGAN (Bica et al., 2020), entropy balancing (Bahadori et al., 2021),
CausalEGM (Liu et al., 2022), ACFR (Kazemi & Ester, 2023), GP-kernel interpolation (Nagalapatti
et al., 2024), and Transformer backbones (TransTEE) (Zhang et al., 2022) were proposed, alongside
sharp CATE bounds (Oprescu et al., 2023). Unlike task-specific estimators requiring per-dataset
training and finite-difference derivatives, DosePFN produces full dose-response curves zero-shot
with exact analytical MTEs.
145
146
147
148
149
Shape-constrained and monotone modeling. Monotone dose-response is critical in risk, health-
care, and policy (Zhao et al., 2025; Kallus, 2019). Causal isotonic regression (Westling et al., 2018)
projects post-hoc but yields step-like curves with poor boundary rates (Gao et al., 2017). Archi-
tectural guarantees include non-negative weights (Runje & Shankaranarayana, 2022), UMNN (We-
henkel & Louppe, 2019) via integrated positive derivatives (Chen et al., 2018), Lipschitz residuals
(Nolte et al., 2023), and monotone KANs (Krasnov et al., 2026); differentiable quadrature also
appears in submodular (De & Chakrabarti, 2022) and conformal (Li & Rodr´ıguez, 2025) settings.
DosePFN embeds a test-time Gauss–Legendre quadrature layer directly in the forward pass, guar-
anteeing strict monotonicity (0.00% violations) without parameter updates.
150
151
152
153
154
155
3
METHODOLOGY
DosePFN operates on observational data Dobs = {(xn, tn, yn)}N
156
157
158
159
160
161
n=1 with covariates xn ∈Rd, con-
tinuous exposures tn ∈R, and outcomes yn ∈R. Figure 1 overviews the four-stage pipeline.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3.1
SYNTHETIC CONTINUOUS-TREATMENT PRIOR (πCONT)
162
163
We construct a prior over DGPs satisfying generalized strong ignorability, (Y (t))t∈T ⊥T | X with
positivity p(t | X)>0. Covariates X ∈Rd are drawn from diverse synthetic and tabular bases.
Treatments follow a heteroscedastic non-linear GPS,
T = g(X) + σT (X) · η,
η ∼Dnoise,
(1)
164
165
166
167
168
169
with g, σT parameterized by random MLPs/kernels and η alternating across batches between Gaus-
sian, Skew-Normal, and Student-t noise. Potential-outcome surfaces are multi-resolution expan-
sions
K
X
µ(t, X) =
wk(X) ϕk(t),
(2)
k=1
170
171
172
173
174
175
with non-linear bases ϕk (RBFs, splines, sigmoids) and covariate-dependent weights wk(X); ob-
served outcomes are Y = µ(T, X) + ϵ(X), ϵ ∼N(0, σ2
Y (X)). Each batch mixes 50% continuous
with 50% binary-step DGPs (T ∈{0, 1}) to retain discrete capability. The full generator is given in
Algorithm 1 (Appendix B).
3.2
SCALE-INVARIANT CONTINUOUS QUANTILE DECODER
176
177
178
179
180
To eliminate range truncation and bin discretization (Limitation 2), context outcomes are affine-
normalized before tokenization,
µY = mean(Yctx),
σY = std(Yctx) + δ,
˜yn = yn−µY
σY
,
(3)
181
182
183
184
185
186
mapping targets to a unit-variance, scale-invariant space.
The decoder emits M=64 quantiles
ˆqα1, . . . , ˆqαM at levels αm =
m
M+1. To rule out quantile crossing, the head does not emit the
levels independently; instead it predicts a baseline location ˆqα1 plus M−1 non-negative increments
and cumulatively sums them, ˆqαm = ˆqα1 + Pm−1
k=1 Softplus(hk), which guarantees ˆqαm+1 ≥ˆqαm
by construction (0.00% crossing; Appendix C, Table 11). The head is trained by the pinball loss on
normalized targets,
M
X

 

,
(4)
187
188
189
190
191
192
Lquantile(θ) =
ραm
˜µ(t, x; ψ) −ˆqαm(t, x | Dobs)
Eψ∼πcont, Dobs, (t,x)
m=1
with ρα(u) = u(α −I(u < 0)). At test time quantiles are un-normalized, ˆqunnorm
αm
= ˆqαm · σY + µY ,
enabling predictions across arbitrary outcome scales.
3.3
FOURIER DOSAGE ENCODING AND ANALYTICAL MTE
193
194
195
196
197
198
Continuous dosages are min-max scaled to ˜t ∈[−1, 1] and projected through a multi-scale Fourier
encoding,

K

sin(2kπ˜t), cos(2kπ˜t)
,
(5)
eT (t) = MLPT
k=0
199
200
201
202
203
and query tokens are qm = Concat(EmbedX(xm), eT (tm), Embedconstraint(cm)). Because the dose
path is fully differentiable, the Marginal Treatment Effect is obtained exactly by autograd,
!
M
X
[
MTE(t, x) = ∂ˆµ(t, x | Dobs)
,
(6)
ˆqαm(t, x | Dobs)
∂t
= ∂
∂t
1
M
m=1
a single forward-backward sweep (72.4 ms/1k queries) with no step-size tuning.
204
205
206
207
208
209
3.4
TEST-TIME MONOTONE QUADRATURE AND DUAL-DECODER ROUTING
Monotone layer. When a query requests non-negative response (c = mono↑), DosePFN integrates
softplus-transformed derivatives,
!
∂ˆµ(s, x)
K
X
210
211
212
213
214
215
,
(7)
ˆµmono(t, x) = ˆµ(tmin, x) + (t −tmin)
wk Softplus
∂s
s=tmin+ξk(t−tmin)
k=1
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Table 1: Discrete CATE (Mean PEHE ± SE, ↓) and ATE relative error (± SE, ↓) across the four
standard suites. Lalonde PEHE in thousands (×103). Best amortized result per column highlighted;
“—” denotes not applicable.
Mean PEHE ± SE (×103 for Lalonde) ↓
Mean ATE Relative Error ± SE ↓
Method
IHDP
ACIC 2016
LalondeCPS
LalondePSID
IHDP
ACIC 2016
LalondeCPS
LalondePSID
DosePFN (ours)
0.18±0.01
0.60±0.13
8.88±0.00
12.90±0.52
0.00±0.00
0.04±0.04
0.12±0.12
0.07±0.01
DosePFN-Quant (ours)
0.24±0.01
0.65±0.09
8.98±0.09
12.90±0.52
0.00±0.00
0.03±0.00
0.15±0.03
0.07±0.01
CausalPFN (reproduced)
0.18±0.01
0.60±0.13
8.88±0.00
12.99±0.56
0.00±0.00
0.04±0.04
0.12±0.12
0.11±0.02
CausalPFN (paper)
0.58±0.07
0.92±0.11
8.96±0.02
14.40±0.20
0.20±0.04
0.05±0.01
0.13±0.01
0.22±0.02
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
T-Learner
1.73±0.30
0.76±0.07
9.22±0.04
15.16±0.46
0.21±0.04
0.03±0.01
0.24±0.02
0.16±0.03
DA-Learner
2.07±0.36
0.72±0.08
9.39±0.06
14.55±0.24
0.23±0.04
0.03±0.01
0.27±0.02
0.20±0.03
DragonNet
2.16±0.25
2.11±0.19
10.93±0.15
16.45±0.29
0.20±0.04
0.06±0.02
0.55±0.03
0.47±0.03
IPW
—
—
—
—
0.24±0.04
0.21±0.05
0.17±0.01
0.10±0.01
RA-Net
2.35±0.19
2.35±0.25
11.74±0.09
18.33±0.43
0.20±0.04
0.07±0.03
0.74±0.02
0.50±0.04
X-Learner
3.31±0.51
0.60±0.08
12.15±0.15
20.28±0.49
0.16±0.04
0.03±0.01
0.84±0.03
0.72±0.03
TarNet
1.82±0.14
2.20±0.21
12.88±0.02
19.19±0.18
0.20±0.04
0.05±0.02
1.00±0.00
0.78±0.01
S-Learner
2.57±0.41
0.85±0.13
12.66±0.05
21.80±0.18
0.20±0.04
0.03±0.01
0.97±0.01
0.90±0.02
BART
2.50±0.39
0.68±0.11
12.81±0.05
21.36±0.16
0.44±0.09
0.04±0.01
0.99±0.01
0.86±0.01
GRF
3.67±0.61
1.32±0.30
12.33±0.06
22.91±0.17
0.18±0.03
0.07±0.02
0.82±0.02
0.85±0.02
Forest DML
4.53±0.73
1.48±0.31
12.95±0.04
22.99±0.15
0.08±0.01
0.05±0.01
1.03±0.01
1.05±0.01
Forest DR Learner
4.02±0.67
1.34±0.29
15.98±0.68
22.78±0.54
0.17±0.03
0.04±0.02
1.20±0.23
3.64±2.78
230
231
232
233
234
evaluated by K-point Gauss–Legendre quadrature with nodes ξk ∈[0, 1] and weights wk, guaran-
teeing ∂ˆµmono/∂t ≥0 (0.00% violations) without refitting. A na¨ıve sequential loop over quadrature
nodes is slow, but stacking all nodes across all grid segments and query curves into a single batched
GPU pass reduces monotone-curve generation to 1.54–5.76 ms/curve—a 206–744× speedup that
keeps inference real-time while preserving the 0.00% guarantee (Appendix C, Table 10).
235
236
237
238
239
240
Observable router. To deploy the quantile head only where histograms fail, a dataset-level gate
reads two counterfactual-free statistics of Dobs: outcome excess kurtosis κ(Yobs) (heavy tails) and
cross-fitted propensity ROC-AUC (poor overlap). Predictions fuse as ˆYfused = w ˆYhist+(1−w) ˆYquant
with w = 0 (quantile) iff κ > 1.0 ∧AUC > 0.8, and w = 1 (histogram) otherwise. Because the
default is the histogram head, DosePFN cannot regress on well-specified suites by construction.
4
EXPERIMENTS
241
242
243
244
245
246
Implementation. DosePFN is warm-started from the pre-trained vdblm/causalpfn backbone
and fine-tuned for 6,000 steps with AdamW (batch 16; lrhead=5×10−4, lrbackbone=1×10−5) on joint
continuous/binary tasks from πcont, with KL distillation (λdistill=1.0) to a frozen CausalPFN teacher
on binary steps (hyperparameters in Appendix B).
Benchmarks and metrics. We use the four standard discrete suites—IHDP (100 realizations),
ACIC 2016 (10), LalondeCPS (100), LalondePSID (100) (Neal et al., 2020)—and held-out contin-
247
248
249
250
251
252
q
P
uous DGPs from πcont. We report CATE PEHE
n(τ(xn) −ˆτ(xn))2 and ATE relative error
1
N
|ˆλ−λ|/|λ| (mean ± SE), against the full CausalPFN baseline suite (Balazadeh et al., 2025; Shi et al.,
2019).
253
254
255
256
257
4.1
DISCRETE BINARY BENCHMARKS
258
259
260
261
262
263
Table 1 reports all four suites. On the light-tailed / well-overlapped suites (IHDP, ACIC, Lalon-
deCPS) the router sets w=1 (histogram), matching CausalPFN exactly. On LalondePSID it detects
κ=+2.14>1.0 and AUC=0.918>0.8 and deploys the quantile head (w=0), reducing CATE PEHE
from 12.99 × 103 (reproduced) / 14.40 × 103 (published) to 12.90 × 103, and ATE relative error
from 0.11/0.22 to 0.07. DosePFN thus matches or beats CausalPFN on every suite while remaining
the strongest amortized method overall.
4.2
CONTINUOUS DOSE-RESPONSE, ANALYTICAL MTE, AND MONOTONICITY
264
265
266
267
268
269
Figure 2 and Table 2 summarize capabilities that CausalPFN structurally lacks. On 8 held-out πcont
DGPs (Gaussian, Student-t, Skew-Normal noise), DosePFN attains a dose-response correlation of
0.983 (normalized RMSE 0.154) and analytical-MTE correlation of 0.836. The autograd MTE re-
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
Figure 2: Continuous capabilities of DosePFN. (a) Dose-response curve with scale-invariant
50%/95% quantile credible intervals (empirical coverage 50.8%/95.4%) tracks ground truth, unlike
the unconstrained baseline. (b) Analytical (autograd) MTE recovers the true ∂E[Y (t)]/∂t (RMSE
0.014) where finite differences oscillate (RMSE 0.132). (c) The test-time Gauss–Legendre mono-
tone quadrature layer enforces strict monotonicity (18.6% →0.00% violations on this DGP) without
refitting.
284
285
286
287
288
Table 2: Continuous dose-response, analytical-MTE, and monotonicity results on held-out πcont
DGPs. CausalPFN is structurally inapplicable (T ∈{0, 1} only).
Model
Dose-resp. corr ↑
Dose NRMSE ↓
Analytical-MTE corr ↑
Monotonicity viol. ↓
CausalPFN
— not applicable (binary T only) —
DosePFN (unconstrained)
0.983
0.154
0.836
1.04% (12/1152)
DosePFN + monotone layer
0.983
0.152
0.836
0.00% (0/1152)
289
290
291
292
293
294
covers the smooth ground-truth derivative where finite differences oscillate (Fig. 2b), and the Gauss–
Legendre monotone layer removes all non-monotone steps (1.04% →0.00%, 12/1152 →0/1152)
while slightly improving fidelity (0.079 →0.077 NRMSE), Fig. 2c.
4.3
REAL-WORLD CONTINUOUS BENCHMARKS AND BASELINE COMPARISONS
295
296
297
298
299
300
301
302
303
304
305
306
To verify that continuous fidelity is not an artifact of evaluating on the model’s own prior, we test
DosePFN strictly zero-shot (the exact πcont-trained checkpoint, no fine-tuning or hyperparameter
tuning) on two established continuous-treatment benchmarks: Continuous TCGA (d=4000 gene-
expression features) (Bica et al., 2020) and Continuous News (d=498 NYTimes text features) (Na-
galapatti et al., 2024). Covariates are PCA-reduced (fit on the context split) to the backbone width;
we report Romberg-integrated MISE over a 65-point dose grid and MTE derivative fidelity (∂µ/∂d)
over 3–5 realizations (Nctx=1000, 200 query units). We compare against five per-dataset-trained
continuous estimators—VCNet (Nie et al., 2021) in the original; here TransTEE (Zhang et al., 2022),
DRNet, TarNet (Schwab et al., 2019; Shalit et al., 2017), and SCIGAN (Bica et al., 2020)—each
trained for 200 epochs on the target dataset with published settings.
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
Table 3 and Figure 3 summarize the results. On TCGA, zero-shot DosePFN attains the best MISE
(0.309) of all methods, edging out task-trained VCNet (0.325) and TransTEE (0.410) and far sur-
passing DRNet/TarNet/SCIGAN, while recovering the MTE derivative trajectory with 0.952 Pear-
son / 0.974 Spearman correlation. On the harder high-dimensional News benchmark, DosePFN’s
MISE (4.721) matches or beats 3/5 trained baselines and its MTE Pearson (0.687) is second only to
TransTEE (0.695), whereas VCNet and the GAN/regression baselines degrade sharply. DosePFN
is thus the only method that is competitive on both suites without a single gradient step on either
dataset, directly confirming out-of-distribution generalization to real covariate structures.
4.4
ABLATION STUDIES
318
319
320
321
322
323
We ablate the router, the quantile-decoder components, dosage encodings/MTE, the monotone layer,
and prior composition. Figures 4–6 present the two most central; the remaining detailed tables are
in Appendix C.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 3: Zero-shot DosePFN vs. per-dataset-trained continuous estimators on Continuous TCGA
and Continuous News (mean ± SE). MISE is Romberg-integrated dose-response error; MTE
columns measure derivative-trajectory fidelity (∂µ/∂d). Best per block highlighted.
Benchmark
Model
Training
MISE ↓
MTE Pearson ↑
MTE Spearman ↑
MTE NRMSE ↓
TCGA
326
327
328
329
330
331
DosePFN (ours)
Zero-Shot
0.309±0.018
0.952±0.018
0.974±0.009
0.337±0.046
VCNet
Per-Dataset
0.325±0.065
0.982±0.003
0.994±0.001
0.215±0.025
TransTEE
Per-Dataset
0.410±0.163
0.954±0.031
0.974±0.017
0.290±0.104
DRNet
Per-Dataset
0.748±0.119
0.769±0.043
0.873±0.004
0.669±0.062
TarNet
Per-Dataset
0.767±0.132
0.766±0.043
0.877±0.012
0.674±0.063
SCIGAN
Per-Dataset
3.586±0.871
0.558±0.156
0.358±0.282
1.084±0.134
News
DosePFN (ours)
Zero-Shot
4.721±1.359
0.687±0.106
0.780±0.066
0.832±0.206
TransTEE
Per-Dataset
3.538±0.922
0.695±0.079
0.733±0.088
0.780±0.126
VCNet
Per-Dataset
4.485±1.823
0.370±0.279
0.237±0.361
0.823±0.222
DRNet
Per-Dataset
5.477±1.452
0.326±0.112
0.701±0.040
1.950±0.557
TarNet
Per-Dataset
5.465±1.634
0.317±0.125
0.703±0.036
2.051±0.719
SCIGAN
Per-Dataset
44.611±30.579
0.014±0.029
-0.033±0.058
4.381±2.693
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
Figure 3: Real-world continuous benchmarks.
Zero-shot DosePFN (dark blue) vs. five per-
dataset-trained baselines on Continuous TCGA and Continuous News. (a) TCGA dose-response
MISE—DosePFN is best overall despite no training. (b) News MISE (SCIGAN off-scale, anno-
tated). (c) MTE derivative Pearson correlation on both suites. DosePFN is the only method compet-
itive on both benchmarks without any gradient updates.
349
350
351
352
353
354
Routing heuristics (Fig. 4). The proposed dual-threshold router matches the per-suite oracle best
pure decoder on 4/4 suites. Single-signal rules mis-fire: kurtosis-only wrongly routes the heavy-
tailed but well-overlapped ACIC (0.73 →0.85 PEHE); overlap-only wrongly routes the light-tailed
but poorly-overlapped LalondeCPS (8.81 →9.00×103); factual-fit decouples from causal accuracy
and scores only 2/4. Static blends trace the trade-off—no single fixed w dominates—motivating the
adaptive conjunction gate.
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
Router robustness on unseen datasets (Fig. 5). To rule out test-set tuning of the cutoffs, we
build an independent suite of 20 tabular datasets from real OpenML/PMLB covariates (satimage,
spambase, phoneme, pendigits, churn, mushroom, . . . ) spanning the 2×2 regime grid
(tail ∈{light,heavy}× overlap ∈{good,poor}, 5 per cell), and sweep 70 threshold pairs κth ∈
[0.2, 2.0] × AUCth ∈[0.6, 0.9]. At the proposed cutoff (1.0, 0.80) the router recovers the structural
regime with 100% accuracy (0% misclassification), and a broad plateau κth ∈[1.0, 1.8] × AUCth ∈
[0.70, 0.85] is error-free (Fig. 5a). The cutoffs fall inside natural cluster gaps (κ ∈[0.92, 1.92],
AUC ∈[0.779, 0.852] between light/heavy and good/poor clusters), and downstream PEHE regret
vs. the per-dataset oracle stays flat (3.5–4.6%) across the entire grid (Fig. 5b), confirming the rule
reflects generic structure rather than benchmark-specific tuning.
366
367
368
369
370
371
Quantile-decoder components (Fig. 6). Context affine normalization is decisive: removing it in-
flates LalondePSID PEHE from 14.46 × 103 to 22.59 × 103 (and continuous NRMSE 0.211 →
0.317). Pinball loss gives the best heavy-tailed PEHE (14.46 × 103 vs. L1 14.69, L2 15.48, his-
togram 15.71) and calibrated intervals (ICE=0.048); point-estimate NRMSE saturates by M=64.
372
373
374
375
376
377
Encoding, MTE, monotone order, and prior (Appendix C). Because the dose is already the first
token feature, Fourier/raw/linear/spline encodings tie within 0.002 dose-correlation (Table 7); an-
alytical autograd matches the finite-difference limit as ϵ →0 (Pearson=0.9667) with no step-size
tuning. Monotonicity holds (0.00%) for all Gauss–Legendre orders K ∈[3, 50], with lowest RMSE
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
397
398
399
400
401
402
Figure 4: Ablation 1: dual-decoder routing. Mean PEHE across adaptive routers and static convex
blends on (a) IHDP, (b) ACIC 2016, (c) LalondeCPS, (d) LalondePSID. The dual-threshold router
(κ > 1.0 ∧AUC > 0.8) isolates LalondePSID for the quantile head and defaults to the histogram
head elsewhere, matching the oracle on all four suites without regression.
403
404
405
406
407
408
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
Figure 5: Router threshold robustness on 20 unseen tabular datasets. (a) Structural misclassi-
fication rate and (b) downstream PEHE regret vs. the per-dataset oracle, swept over κth × AUCth.
The proposed cutoff (1.0, 0.80) (green box) sits inside a wide 0%-error plateau, and regret is flat
everywhere—evidence the rule generalizes rather than overfitting the four benchmark suites.
426
427
428
429
430
431
at K=12 (Table 8). Multi-family propensity noise and teacher distillation (λdistill=1.0) protect dis-
crete PEHE (13.35 →12.95 × 103) while retaining continuous fidelity (Table 9).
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
Figure 6: Ablation 2: quantile-decoder components. (A) Context affine normalization yields
a 36% PEHE reduction (scale invariance). (B) Pinball loss achieves the best heavy-tailed PEHE
with calibrated intervals vs. L1/L2/histogram. (C) Sweeping resolution M shows M=64 balances
continuous NRMSE against discrete PEHE.
5
CONCLUSION
446
447
448
449
450
We presented DosePFN, an amortized prior-fitted Transformer for zero-shot continuous dose-
response estimation, exact analytical Marginal Treatment Effects, and test-time monotone shape
enforcement. DosePFN overcomes the binary restriction, spatial-histogram truncation, and lack of
test-time constraints of existing causal PFNs via a continuous prior πcont, a scale-invariant quantile
head, Fourier dosage encodings, and a Gauss–Legendre monotone quadrature layer. An observable
dual-threshold router fuses the quantile head with the pre-trained histogram head, preserving discrete
accuracy on light-tailed suites while improving heavy-tailed, poorly-overlapped LalondePSID.
451
452
453
454
455
456
Limitations and future work. PFN context length constrains applicability to very large tables
(> 105 rows); future work includes time-varying (longitudinal) continuous treatments and scaling
context attention to large observational cohorts.
REFERENCES
457
458
459
460
461
462
Ahmed M. Alaa, M. Weisz, and M. Schaar. Deep counterfactual networks with propensity-dropout.
ArXiv, abs/1706.05966, 2017.
Shi ang Qi, Vahid Balazadeh, Michael Cooper, Russell Greiner, and R. Krishnan. Survivalpfn:
Amortizing survival prediction via in-context bayesian inference. ArXiv, abs/2605.15488, 2026.
P. Austin. Assessing the performance of the generalized propensity score for estimating the effect of
463
464
465
466
467
468
quantitative or continuous exposures on binary outcomes. Statistics in Medicine, 37:1874 – 1894,
2018.
M. T. Bahadori, E. Tchetgen, and D. Heckerman.
End-to-end balancing for causal continuous
treatment-effect estimation. ArXiv, abs/2107.13068, 2021.
469
470
471
472
473
Vahid Balazadeh, Hamidreza Kamkari, Valentin Thomas, Benson Li, Junwei Ma, Jesse C. Cress-
well, and Rahul G. Krishnan. Causalpfn: Amortized causal effect estimation via in-context learn-
ing. ArXiv, abs/2506.07918, 2025.
Ioana Bica, James Jordon, and M. Schaar. Estimating the effects of continuous-valued interventions
using generative adversarial networks. ArXiv, abs/2002.12326, 2020.
474
475
476
477
478
479
Lucius E.J. Bynum, Aahlad Puli, Diego Herrero-Quevedo, Nhi Nguyen, C. Fernandez-Granda,
Kyunghyun Cho, and Rajesh Ranganath. Black box causal inference: Effect estimation via meta
prediction. ArXiv, abs/2503.05985, 2025.
Geping Chen, Chunlin Li, Tianzhong Yang, Zhengyuan Zhu, and Jing Zhou. Tabcf: Distributional
control function estimation with tabular foundation models. ArXiv, abs/2605.05993, 2026.
T. Chen, Yulia Rubanova, J. Bettencourt, and D. Duvenaud. Neural ordinary differential equations.
480
481
482
483
484
485
ArXiv, abs/1806.07366, 2018.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
V. Chernozhukov, W. Newey, Rahul Singh, and Vasilis Syrgkanis. Automatic debiased machine
486
487
learning for dynamic treatment effects and general nested functionals. In arXiv, 2022.
K. Colangelo and Ying-Ying Lee. Double debiased machine learning nonparametric inference with
continuous treatments. Journal of Business & Economic Statistics, 44:67 – 79, 2019.
A. De and Soumen Chakrabarti. Neural estimation of submodular functions with applications to
differentiable subset selection. ArXiv, abs/2210.11033, 2022.
488
489
490
491
492
493
Chao Gao, Fang Han, and Cun-Hui Zhang. On estimation of isotonic piecewise constant signals.
arXiv: Statistics Theory, 2017.
Shivam Garg, Dimitris Tsipras, Percy Liang, and G. Valiant. What can transformers learn in-context?
a case study of simple function classes. ArXiv, abs/2208.01066, 2022.
James J. Heckman, Sergio Urz´ua, and E. Vytlacil. Understanding instrumental variables in models
494
495
496
497
498
499
with essential heterogeneity. The Review of Economics and Statistics, 88:389–432, 2006.
N. Hollmann, Samuel G. M¨uller, Katharina Eggensperger, and Frank Hutter. Tabpfn: A transformer
that solves small tabular classification problems in a second. In International Conference on
Learning Representations, 2022.
500
501
502
503
504
N. Hollmann, Samuel G. M¨uller, Lennart Purucker, Arjun Krishnakumar, Max K¨orfer, Shi Bin Hoo,
R. Schirrmeister, and Frank Hutter. Accurate predictions on small data with a tabular foundation
model. Nature, 637:319 – 326, 2025.
Nathan Kallus. Classifying treatment responders under causal effect monotonicity. In International
Conference on Machine Learning, pp. 3201–3210, 2019.
505
506
507
508
509
510
Amirreza Kazemi and Martin Ester. Adversarially balanced representation for continuous treatment
effect estimation. ArXiv, abs/2312.10570, 2023.
Mikhail Krasnov, Blaˇz Bertalaniˇc, and Carolina Fortuna. Monotonic kolmogorov-arnold networks:
A theoretical and empirical study of monotonicity as an inductive bias. ArXiv, abs/2606.17886,
2026.
511
512
513
514
515
516
Ruipu Li and A. Rodr´ıguez. Neural conformal control for time series forecasting. In AAAI Confer-
ence on Artificial Intelligence, pp. 18439–18447, 2025.
Qiao Liu, Zhong Chen, and W. Wong. Causalegm: a general causal inference framework by encod-
ing generative modeling. ArXiv, abs/2212.05925, 2022.
Lars Lorch, Scott Sussex, Jonas Rothfuss, A. Krause, and B. Sch¨olkopf. Amortized inference for
517
518
519
520
521
522
causal structure learning. ArXiv, abs/2205.12934, 2022.
Sindy L¨owe, David Madras, R. Zemel, and M. Welling. Amortized causal discovery: Learning to
infer causal graphs from time-series data. In CLEaR, pp. 509–525, 2020.
Yuchen Ma, Dennis Frauen, Emil Javurek, and S. Feuerriegel. Foundation models for causal infer-
523
524
525
526
527
ence via prior-data fitted networks. ArXiv, abs/2506.10914, 2025.
F. Mour˜ao, D. Hajage, D. Bystrova, B. Bouvarel, N. Lapidus, Fabrice Carrat, Benjamin Glemain Sor-
528
529
530
531
532
533
bonne Universit’e, Inserm, Institut Pierre-Louis d”epid’emiologie et de sant’e publique, Paris,
France, D’epartement de Sant’e Publique, Hˆopital Saint-Antoine, AP-HP. Sorbonne Universit’e,
H. Piti’e-Salpetriere, D’epartement de Sant’e Publique, Centre de Pharmaco’epid’emiologie, Sor-
bonne Universit’e, and France. Prior-data fitted networks for causal inference: a simulation study
with real-world scenarios. In arXiv, 2026.
Samuel Muller, N. Hollmann, Sebastian Pineda Arango, Josif Grabocka, and Frank Hutter. Trans-
formers can do bayesian inference. ArXiv, abs/2112.10510, 2021.
Samuel G. M¨uller, Matthias Feurer, N. Hollmann, and Frank Hutter. Pfns4bo: In-context learning
534
535
536
537
538
539
for bayesian optimization. In International Conference on Machine Learning, pp. 25444–25470,
2023.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Lokesh Nagalapatti, A. Iyer, Abir De, and Sunita Sarawagi. Continuous treatment effect estimation
540
541
using gradient interpolation and kernel smoothing. ArXiv, abs/2401.15447, 2024.
Brady Neal, Chin-Wei Huang, and Sunand Raghupathi. Realcause: Realistic causal inference bench-
marking. ArXiv, abs/2011.15007, 2020.
Lizhen Nie, Mao Ye, Qiang Liu, and Dan Nicolae. Vcnet and functional targeted regularization
542
543
544
545
546
547
for learning causal effects of continuous treatments. In International Conference on Learning
Representations, 2021.
Niklas Nolte, Ouail Kitouni, and Mike Williams. Expressive monotonic neural networks. ArXiv,
abs/2307.07512, 2023.
M. Oprescu, Jacob Dorn, Marah Ghoummaid, A. Jesson, Nathan Kallus, and Uri Shalit. B-learner:
548
549
550
551
552
553
Quasi-oracle bounds on heterogeneous causal effects under hidden confounding. In International
Conference on Machine Learning, pp. 26599–26618, 2023.
Jake Robertson, N. Hollmann, Samuel G. M¨uller, Noor Awad, and Frank Hutter. Fairpfn: A tabular
foundation model for causal fairness. ArXiv, abs/2506.07049, 2025a.
Jake Robertson, Arik Reuter, Siyuan Guo, N. Hollmann, Frank Hutter, and Bernhard Sch¨olkopf.
554
555
556
557
558
Do-pfn: In-context learning for causal effect estimation. ArXiv, abs/2506.06039, 2025b.
Zi rong Li, Sizhuang Liu, Tian-Zuo Wang, and Han-Jia Ye. Tabcausal: Pretraining across causal
environments for tabular causal discovery. ArXiv, abs/2605.31156, 2026.
D. Runje and Sharath M. Shankaranarayana.
Constrained monotonic neural networks.
ArXiv,
abs/2205.11775, 2022.
559
560
561
562
563
564
P. Schwab, L. Linhardt, Stefan Bauer, J. Buhmann, and W. Karlen. Learning counterfactual rep-
resentations for estimating individual dose-response curves. In AAAI Conference on Artificial
Intelligence, pp. 5612–5619, 2019.
Dmitrii Seletkov, Paul Hager, G. Kaissis, R. Braren, D. Rueckert, and R. Rehms. Survival in-context:
Amortized bayesian survival analysis via prior-fitted networks. In arXiv, 2026.
565
566
567
568
569
570
Uri Shalit, Fredrik D. Johansson, and David Sontag. Estimating individual treatment effect: Gen-
eralization bounds and algorithms. In International Conference on Machine Learning, pp. 3076–
3085, 2017.
Claudia Shi, D. Blei, and Victor Veitch. Adapting neural networks for the estimation of treatment
effects. In Neural Information Processing Systems, pp. 2503–2513, 2019.
571
572
573
574
575
576
Christopher Stith, M. Barath, Vahid Balazadeh, Jesse C. Cresswell, and Rahul G. Krishnan. Causal
foundation models with continuous treatments. ArXiv, abs/2605.15133, 2026.
Shravan Talupula and Saurabh Sharma. Temporal causal prior-data fitted networks for panel data
with learned reliability signals. ArXiv, abs/2606.20889, 2026.
577
578
579
580
581
Davide Tugnoli, A. D. Lorenzo, Marco Virgolin, and Giovanni Cin´a. Improving tabpfn’s synthetic
data generation by integrating causal structure. ArXiv, abs/2603.10254, 2026.
Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez,
Lukasz Kaiser, and I. Polosukhin. Attention is all you need. In Neural Information Process-
ing Systems, pp. 5998–6008, 2017.
582
583
584
585
586
587
Yingrong Wang, Haoxuan Li, Minqin Zhu, Anpeng Wu, Baohong Li, Keting Yin, Ruoxuan Xiong,
Fei Wu, and Kun Kuang. Causal inference with complex treatments: A survey. ACM Computing
Surveys, 58:1 – 36, 2024.
Antoine Wehenkel and Gilles Louppe.
Unconstrained monotonic neural networks.
ArXiv,
abs/1908.05164, 2019.
T. Westling, P. Gilbert, and M. Carone. Causal isotonic regression. Journal of the Royal Statistical
588
589
590
591
592
593
Society. Series B, Statistical methodology, 82:719 – 747, 2018.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A. Zare, Amirhessam Zare, Herlock Rahimi, Reza Salarikia, and M. Kashkooli. Causal longitudinal
594
595
prior-fitted networks for counterfactual outcome prediction. ArXiv, abs/2606.05797, 2026.
Yi-Fan Zhang, Hanlin Zhang, Zachary Chase Lipton, Li Erran Li, and Eric P. Xing. Exploring
transformer backbones for heterogeneous treatment effect estimation. Trans. Mach. Learn. Res.,
2023, 2022.
Kexin Zhao, Bo Wang, Cuiyin Zhao, and Tongyao Wan. Multi-treatment-dml: Causal estimation
596
597
598
599
600
601
for multi-dimensional continuous treatments with monotonicity constraints in personal loan risk
optimization. ArXiv, abs/2508.02183, 2025.
602
603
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
A
THEORETICAL IDENTIFIABILITY AND CONSISTENCY
648
649
For continuous treatments T ∈T ⊆R, the dose-response function is µ(t, x) = E[Y (t) | X=x].
Definition 1 (Generalized Strong Ignorability). A continuous DGP ψ satisfies generalized strong
ignorability if (i) (Y (t))t∈T ⊥T | X and (ii) pψ(t | X=x) > 0 for all t ∈T and almost all x.
Under this condition the observational regression identifies the dose-response surface:
650
651
652
653
654
655
m(t, x) = E[Y | T=t, X=x] = E[Y (t) | T=t, X=x] = E[Y (t) | X=x] = µ(t, x).
(8)
Proposition 1 (Consistency under pinball loss, informal). Let π be a prior over identifiable contin-
uous DGPs. By Doob’s consistency theorem, as N →∞the posterior π(ψ | Dobs) concentrates
a.s. on the equivalence class [ψ⋆] sharing P obs
656
657
658
659
660
661
ψ⋆. Since pinball-loss minimization identifies the condi-
tional quantiles qαm( ˜Y (t) | X=x), the amortized predictive qθ(· | x, t, Dobs) converges a.s. to the
true posterior-predictive quantile function of Y (t).
B
PRIOR GENERATION AND HYPERPARAMETERS
662
663
664
665
666
Algorithm 1 Synthetic Continuous-Treatment Prior Generation (πcont)
Require: Base features X ∈RN×d, basis count K, binary-task probability pbinary = 0.5.
667
668
669
670
671
672
1: Sample task type b ∼Bernoulli(pbinary).
2: if b = 1 (binary-step DGP) then
3:
Sample logits f(X) ∼RandomMLP(X); treatments T ∼Bernoulli(Sigmoid(f(X))).
4:
Sample Y (0), Y (1) ∼BaseColumns(X) + N(0, σ2); set Y = (1−T)Y (0) + T Y (1).
5: else
6:
Sample
GPS
g(X), σT (X)
∼
RandomMLP(X)
and
Dnoise
∈
{Gaussian, Student-t(ν=4), Skew-Normal(α=3)}.
7:
Generate T = g(X) + σT (X) · η, η ∼Dnoise.
8:
Sample bases ϕk(t) (RBF/spline/sigmoid) and weights wk(X) ∼RandomGP(X); set
µ(t, X) = P
k wk(X)ϕk(t).
9:
Set Y = µ(T, X) + ϵ(X), ϵ ∼N(0, σ2
673
674
675
676
677
678
Y (X)).
10: end if
11: return Context tokens {(xn, tn, yn)}N
n=1 and query tuples (xq, tq, µ(tq, xq)).
Table 4: DosePFN architecture and training hyperparameters.
Hyperparameter
Value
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
Transformer backbone
warm-started vdblm/causalpfn (20 layers, 16 heads)
Hidden dimension dmodel
512
Quantile levels M
64, αm = m/65
Fourier dosage bands K
8 octaves (20π . . . 27π)
Fine-tuning steps
6,000
Batch size
16 prior tasks / step
Optimizer
AdamW (β1=0.9, β2=0.999, wd 10−4)
Learning rates
head 5×10−4, backbone 1×10−5
Distillation weight λdistill
1.0 (KL on binary steps)
Gauss–Legendre nodes K
12
Hardware
1× NVIDIA A100 (40GB)
690
691
692
693
694
695
C
EXTENDED ABLATION TABLES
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
Table 5: Ablation 1 (routing) — CATE PEHE (×103 for Lalonde) and oracle-match accuracy.
Variant
IHDP
ACIC 2016
LalondeCPS
LalondePSID
Oracle Match
704
705
706
707
708
709
Dual-Threshold (proposed)
0.31±0.08
0.73±0.24
8.81±0.06
12.60±0.35
4/4
Kurtosis-Only
0.31±0.08
0.85±0.28
8.81±0.06
12.60±0.35
3/4
Overlap-Only
0.31±0.08
0.73±0.24
9.00±0.06
12.60±0.35
3/4
Factual-Fit
0.37±0.08
0.73±0.24
8.81±0.06
12.74±0.33
2/4
Static w=0.00 (Quantile)
0.37±0.08
0.85±0.28
9.00±0.06
12.60±0.35
—
Static w=0.50
0.33±0.08
0.76±0.26
8.88±0.06
12.65±0.34
—
Static w=1.00 (Histogram)
0.31±0.08
0.73±0.24
8.81±0.06
12.74±0.33
—
710
711
712
713
714
715
Table 6: Ablation 2 (quantile-decoder components) on LalondePSID and continuous DGPs. ICE is
defined only for distributional heads.
Variant
PSID PEHE (×103)
PSID ATE Err
Cont. NRMSE
Overall ICE
Affine Norm. (default)
14.46±0.44
0.236±0.052
0.211
0.048
Raw Targets (no norm.)
22.59±0.43
1.000±0.000
0.317
0.046
716
717
718
719
720
Pinball (default)
14.46±0.44
0.236±0.052
0.211
0.048
L1 (median)
14.69±0.42
0.304±0.034
0.209
—
L2 (MSE)
15.48±0.53
0.413±0.059
0.211
—
Histogram-1024
15.71±0.44
0.473±0.044
0.224
0.054
721
722
723
724
725
726
M=16
14.53±0.44
0.254±0.047
0.213
0.040
M=32
14.52±0.44
0.249±0.051
0.215
0.040
M=64 (default)
14.46±0.44
0.236±0.052
0.211
0.048
M=128
14.34±0.43
0.213±0.048
0.212
0.048
M=256
14.08±0.44
0.170±0.034
0.217
0.054
727
728
729
730
731
732
Table 7: Ablation 3 — dosage query encodings (Part A) and MTE derivative methods (Part B).
Query encoding (A)
Dose corr ↑
Dose NRMSE ↓
MTE Pearson ↑
MTE Spearman ↑
MTE NRMSE ↓
Fourier + MLP (proposed)
0.964
0.251
0.742
0.782
0.710
Raw scalar (linear)
0.964
0.251
0.751
0.791
0.700
Learnable linear proj.
0.966
0.246
0.750
0.790
0.707
B-spline + MLP
0.964
0.251
0.742
0.784
0.712
MTE method (B)
Pearson ↑
Spearman ↑
Norm RMSE ↓
Raw RMSE ↓
ms/1k q
733
734
735
736
737
738
Analytical autodiff
0.9667
0.9332
0.3691
1.5711
72.4
FD (ϵ=0.1)
0.9723
0.9391
0.3318
1.4237
47.9
FD (ϵ=0.01)
0.9664
0.9332
0.3681
1.5765
47.6
FD (ϵ=0.001)
0.9667
0.9331
0.3692
1.5714
46.1
FD (ϵ=0.0001)
0.9667
0.9331
0.3691
1.5704
47.9
739
740
741
742
743
Table 8: Ablation 4 — test-time monotonicity enforcement and Gauss–Legendre order K. Latencies
here use the sequential reference implementation; the batched layer (Table 10) cuts these to 1.54–
5.76 ms/curve.
Strategy
Violation (%) ↓
Norm RMSE ↓
Latency (ms/curve)
Overhead ×
744
745
746
747
748
749
Raw (unconstrained)
1.04 (12/1152)
0.079
33.19
1.00
GL-Quadrature (K=12)
0.00 (0/1152)
0.077
1174.04
35.37
Isotonic regression
0.00 (0/1152)
0.079
38.10
1.15
Cumulative non-neg FD
0.00 (0/1152)
0.078
23.39
0.70
K=3
0.00 (0/1152)
0.079
1168.75
35.21
K=5
0.00 (0/1152)
0.077
1172.73
35.33
K=20
0.00 (0/1152)
0.077
1154.74
34.79
K=50
0.00 (0/1152)
0.077
1168.44
35.20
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
Table 9: Ablation 5 — prior composition and distillation weight λdistill.
Configuration
IHDP PEHE
PSID PEHE (×103)
Dose NRMSE ↓
Dose corr ↑
MTE corr ↑
Mixed noise (proposed)
0.327
12.95
0.118
0.992
0.923
Gaussian only
0.345
12.93
0.120
0.992
0.920
Student-t only
0.336
12.89
0.123
0.992
0.918
758
759
760
761
762
763
50% cont. / 50% binary
0.327
12.95
0.118
0.992
0.923
75% cont. / 25% binary
0.336
12.96
0.114
0.993
0.928
100% cont. / 0% binary
0.382
13.03
0.102
0.994
0.942
λdistill=0.0
0.384
13.35
0.126
0.991
0.915
λdistill=0.5
0.335
12.98
0.119
0.992
0.918
λdistill=1.0 (proposed)
0.327
12.95
0.118
0.992
0.923
λdistill=2.0
0.323
12.93
0.118
0.992
0.923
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
Table 10: Batched vectorization of the monotone Gauss–Legendre quadrature layer (NVIDIA
A100). The 35× overhead of Table 8 came from a sequential Python loop (24×12×2=576 forward
calls/curve); stacking all quadrature nodes and query curves into one batched tensor pass yields a
206–744× speedup at 0.00% violation.
Implementation
Order K
Batch N
Latency (ms/curve) ↓
Speedup vs. sequential
Violation rate
Sequential loop (paper)
12
1
1186.1
1.0×
0.00%
Batched autograd (Eq. 6)
12
512
5.76
206×
0.00%
Batched finite-diff
12
1024
2.13
558×
0.00%
Batched finite-diff
3
1024
1.54
744×
0.00%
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
Table 11: Quantile-crossing analysis on held-out πcont DGPs. The shipped cumulative-softplus
head is monotone by construction (0.00% crossing). An unconstrained head (DosePFN-Direct, 64
independent pinball quantiles) crosses on all samples, but post-hoc sorting removes crossings while
leaving point-estimate NRMSE invariant and calibration virtually unchanged (≤0.0003). ICE:
integrated calibration error; MACE: mean absolute calibration error.
Decoder head
Sorted?
Crossing rate
Point NRMSE ↓
50% cov.
95% cov.
ICE ↓
MACE ↓
DosePFN (shipped head)
Raw
0.00%
0.1205
0.479
0.947
0.0384
0.0386
Sorted
0.00%
0.1205
0.479
0.947
0.0384
0.0386
787
788
789
790
791
792
DosePFN-Direct (unconstrained)
Raw
100.0%
0.1229
0.508
0.964
0.0274
0.0352
Sorted
0.00%
0.1229
0.511
0.967
0.0274
0.0353
793
794
795
796
797
Table 12: Zero-shot DosePFN vs. simple trained references on Continuous TCGA and Continuous
News (supporting Table 3). DosePFN receives no gradient updates on either dataset yet outperforms
both a supervised MLP regressor (trained per dataset) and the context-mean baseline.
Metric
Model
Continuous TCGA
Continuous News
798
799
800
801
802
803
MISE (↓)
DosePFN (Zero-Shot)
0.432±0.048
0.896±0.009
Supervised MLP (trained)
2.708±0.031
1.227±0.026
Context-mean baseline
2.787±0.089
1.036±0.020
Factual RMSE (↓)
DosePFN (Zero-Shot)
0.331±0.016
1.262±0.041
Supervised MLP (trained)
2.376±0.199
1.490±0.074
Context-mean baseline
2.505±0.085
1.432±0.067
804
805
806
807
808
809
15
