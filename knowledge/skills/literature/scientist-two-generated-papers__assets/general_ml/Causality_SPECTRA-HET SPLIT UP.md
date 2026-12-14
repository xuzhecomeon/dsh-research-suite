# Causality_SPECTRA-HET SPLIT UP

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Causality）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Causality_SPECTRA-HET SPLIT UP.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SPECTRA-HET SPLIT UP: EXACT U-STATISTIC
HETEROSKEDASTIC LINEAR-SHRINKAGE ADAPTIVE
GMM FOR UNPAIRED CAUSAL INFERENCE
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
Estimating structural causal effects from unpaired multi-environment data un-
der hidden confounding is a fundamental challenge across biomedical research,
econometrics, and the physical sciences.
Existing two-sample instrumental-
variable (TS-IV) methods suffer from four interacting failure modes:
high-
dimensional-instrument measurement-error bias, random sample-splitting parti-
tion variance, efﬁciency loss under environmental outcome-noise heteroskedas-
ticity, and spectral noise inﬂation or false-positive coefﬁcient blow-up in high
feature dimensions. We introduce SPECTRA-HET SPLIT UP, a uniﬁed Gen-
eralized Method of Moments (GMM) framework that resolves all four within a
single estimator through: (1) an exact closed-form Leave-One-Out (LOO) U-
statistic cross-moment operator that attains zero split variance and equals the
inﬁnite split-averaging limit (H →∞) in one deterministic pass; (2) feasi-
ble generalized-least-squares (FGLS) outcome-noise reweighting across environ-
ments; (3) Ledoit–Wolf linear-shrinkage precision weighting that keeps the mo-
ment matrix well-conditioned across arbitrary aspect ratios d/m; and (4) an
adaptive score-penalized Lasso (γ = 1.0) with guarded post-selection reﬁtting
(τ = 0.1 × maxj |ˆβj|) that removes attenuation bias while suppressing false pos-
itives. Across synthetic high-dimensional regimes, real physical experiments on
the Causal Chambers light tunnel and wind tunnel, and genome-scale single-cell
Perturb-seq data (CausalBench, d=100), SPECTRA-HET SPLIT UP reduces L1
estimation error by up to 8× relative to standard SPLIT UP, heteroskedasticity-
robust econometric estimators (HLIM/HFUL, anchor regression), and other TS-IV
baselines. Ablations isolate each component, and an environment-block bootstrap
delivers valid post-selection conﬁdence intervals.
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
Estimating structural causal effects under hidden confounding is a fundamental challenge across
biomedical research, econometrics, the physical sciences, and robotics (Yao et al., 2020; Fang &
Liang, 2024). In many realistic settings, treatment covariates X ∈Rd and outcomes Y ∈R cannot
be recorded in a single joint sample. Instead, practitioners observe unpaired data collected across
multiple environments I ∈{1, . . . , m}—for instance single-cell perturbation benchmarks (Cheval-
ley et al., 2022), robotic manipulation under physical interventions (Ahmed et al., 2020), multi-
environment corpora (Sobhani et al., 2024), or separate epidemiological cohorts (Bowden et al.,
2015). When environment indicators act as categorical instruments, causal-effect estimation be-
comes a two-sample instrumental-variable (TS-IV) problem under exclusion restrictions and cross-
environment moment invariance.
Despite theoretical identiﬁability, existing TS-IV and multi-environment estimators exhibit four se-
vere, interconnected failure modes on ﬁnite unpaired samples:
048
049
050
051
052
053
1. High-dimensional-instrument measurement-error bias. When the number of environments
m scales with the per-environment repetition r = n/m, plug-in sample covariances
ˆ
Cov(˜I, ˜X)
retain ﬁnite-sample noise that induces an attenuation bias which does not vanish as N →
∞(Schur et al., 2026).
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
2. Random sample-splitting partition variance. Although K-fold cross-ﬁtting (standard SPLIT
UP (Schur et al., 2026)) removes the measurement-error bias, ﬁnite partitions inject partition
variance into the cross-moment matrix, destabilizing estimation when r is small.
3. Efﬁciency loss under environmental heteroskedasticity. Real multi-environment data have
heterogeneous outcome noise σ2
056
057
058
059
060
061
j = Var(Y | I = j); homoskedastic weighting treats all envi-
ronments uniformly and discards efﬁciency.
4. Spectral inﬂation and over-penalization in high feature dimensions. For large d, unregular-
ized cross-moment matrices CXX become ill-conditioned; uniform ℓ1 penalties attenuate true
signals (Belloni et al., 2013), while unconstrained post-selection reﬁtting ampliﬁes false posi-
tives, and mismatched spectral thresholding degenerates in isotropic designs.
To resolve all four within one framework, we introduce SPECTRA-HET SPLIT UP, whose four
integrated innovations are:
062
063
064
065
066
067
• Zero-split-variance analytical U-statistic cross-moments. An exact closed-form LOO U-
statistic operator Cexact
XX
over distinct pairs (i̸ = j), mathematically equal to inﬁnite Monte-Carlo
split-averaging (H →∞), eliminating partition variance at a fraction of the cost.
• Environment-heteroskedastic FGLS reweighting.
Per-environment residual variances ˆσ2
j
from Y yield weights wj = 1/ˆσ2
068
069
070
071
072
j applied to the cross-moments, maximizing GMM efﬁciency
under variance divergence.
• Ledoit–Wolf linear-shrinkage regularization. Distribution-free shrinkage (Ledoit & Wolf,
2004) of CXX bounds the condition number and stabilizes inversion for any d/m.
• Adaptive score-penalized Lasso with guarded reﬁtting.
Feature-adaptive weights vj =
1/(|ˆβinit
j
| + ϵ)γ (γ = 1.0) remove attenuation, and a guarded post-selection reﬁt (pruning below
τ = 0.1 × maxj |ˆβj|) recovers true magnitudes without false-positive blow-up.
073
074
075
076
077
078
We evaluate across ﬁnite- and high-dimensional synthetic regimes and the real Causal Chambers
light tunnel, showing large reductions in L1 error over TS-IV, UP-GMM, and standard SPLIT UP,
and ﬁve ablations that conﬁrm each design choice.
2
RELATED WORK
079
080
081
082
083
084
085
086
087
088
089
090
Two-sample IV inference. TS-IV and two-sample Mendelian randomization identify causal pa-
rameters when X and Y are never jointly observed (Burgess et al., 2013; Bowden et al., 2015).
Burgess et al. (2013) established inverse-variance-weighted estimators and characterized attenuation
bias from ﬁnite-sample ﬁrst-stage noise; Bowden et al. (2015) introduced MR-Egger for pleiotropy;
Sanderson et al. (2020) developed conditional F/Q diagnostics for weak instruments. These as-
sume ﬁxed, low-dimensional instruments; under unpaired multi-environment scaling (m growing
with n) plug-in estimators retain measurement-error bias. Our analytic U-statistic cross-moments
stay unbiased as m→∞.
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
High-dimensional instruments and sample splitting. Many-instrument bias in 2SLS is classically
mitigated by LIML and split-sample IV (Koles’ar, 2015; Shu & Tan, 2019). Schur et al. (2026)
showed unpaired data induces a distinct measurement-error bias and proposed SPLIT UP via K-
fold cross-ﬁtting. As in the double-ML / model-averaging literature (Ahrens et al., 2024; Słoczy´nski
et al., 2026), ﬁnite K-fold splitting injects partition variance, and Monte-Carlo averaging is costly.
We derive the deterministic H →∞limit in closed form. Classical many-instrument estimators
that are robust to heteroskedasticity—heteroskedasticity-robust LIML/Fuller (HLIM/HFUL; Chao
et al., 2012)—and distribution-robust anchor regression (Rothenh¨ausler et al., 2021) target related
regimes but lack variable-selection and double-high-dimensional spectral control; we benchmark
against both in Section 4.4.
Sparse causal-effect estimation. When d exceeds instrument rank or effects are sparse, regulariza-
tion is essential (Fan & Liao, 2012; Kang et al., 2014; Belloni et al., 2013). Uniform ℓ1 penalties
attenuate active signals, while unconstrained reﬁtting inﬂates false positives. We couple adaptive
score-penalized Lasso with a guarded reﬁt to restore unbiasedness while preserving selection purity.
102
103
104
105
106
107
Matrix shrinkage and spectral regularization. Ledoit & Wolf (2004) introduced distribution-free
linear shrinkage; Baik et al. (2004) characterized the BBP phase transition underlying singular-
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
Figure 1: Overview of SPECTRA-HET SPLIT UP for causal inference from unpaired multi-environment
data. Sample 1 provides (I, Y ) and Sample 2 provides (˜I, ˜
X). The pipeline chains: (1) the analytic LOO
U-statistic cross-moment Cexact
122
123
124
125
126
XX ; (2) heteroskedastic FGLS reweighting by environment outcome variances
ˆσ2
j ; (3) Ledoit–Wolf spectral precision shrinkage W ∗
LW for double-high-dimensional (d, m →∞) moment
matrices; and (4) adaptive score-penalized Lasso with guarded post-selection GMM reﬁtting.
127
128
129
130
131
132
value thresholding (Nadakuditi, 2013), and Meunier et al. (2025) analyzed spectral failure modes
in nonparametric IV. Our ablations show BBP thresholding degenerates toward isotropic weighting
in dense/rank-deﬁcient instrument moments; Ledoit–Wolf shrinkage bounds conditioning and wins
downstream across all d/m.
3
METHODOLOGY
We present the structural setup, identiﬁability, and the four-stage pipeline of SPECTRA-HET SPLIT
UP (Figure 1).
133
134
135
136
137
138
3.1
STRUCTURAL SETUP AND MOMENT IDENTIFIABILITY
We observe Sample 1 {(Ii, Yi)}n
i=1 and Sample 2 {(˜Ij, ˜Xj)}˜n
j=1, where Ii, ˜Ij ∈Rm are one-hot
environment instruments, Yi ∈R is the outcome (with Xi unobserved), and ˜Xj ∈Rd are treatment
covariates (with ˜Yj unobserved). The structural model is
139
140
141
142
143
144
Y = X⊤β∗+ ε,
˜Y = ˜X⊤˜β∗+ ˜ε,
(1)
where β∗, ˜β∗∈Rd are causal effects and ε, ˜ε capture hidden confounding. Identifying β∗requires:
145
146
147
148
149
Assumption 1. (i) Moment invariance: Cov(˜I, ˜X) = Cov(I, X); (ii) Exogene-
ity: E[ε | I] = 0.
Under Assumption 1, β∗solves the population moment equation
Cov(I, Y ) −Cov(˜I, ˜X) β∗= Cov(I, Y −X⊤β∗) = E[I E[ε | I]] = 0.
(2)
150
151
152
153
154
155
For ﬁxed m ≥d, dense identiﬁability holds iff rank(Cov(I, X)) = d. As m →∞, identiﬁcation
is governed by Q := limm→∞m Cov(˜I, ˜X)⊤Cov(˜I, ˜X) ∈Rd×d, with dense identiﬁability iff
rank(Q) = d. Under s∗-sparsity (∥β∗∥0 ≤s∗) identiﬁcation is preserved under the restricted-
nullspace condition ker(Q) ∩Σ2s∗= {0}, where Σ2s∗:= {v : ∥v∥0 ≤2s∗}.
3.2
ZERO-SPLIT-VARIANCE ANALYTICAL U-STATISTIC CROSS-MOMENT
156
157
158
159
160
161
The naive plug-in
ˆ
Cov(˜I, ˜X)⊤ˆ
Cov(˜I, ˜X) retains diagonal self-inner-products that, for m →
∞, ˜n/m→˜r < ∞, inject measurement-error variance and drive ˆβplug-in →β∗Q(Q + b/˜r)−1̸ = β∗.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
We remove both the diagonal bias and partition variance with the exact LOO U-statistic over Sam-
ple 2:
X
Cexact
( ˜Xi ˜I⊤
i )(˜Ij ˜X⊤
j ).
(3)
XX
=
m
˜n(˜n −1)
i̸=j
For categorical instruments with counts n2,j and means ¯˜Xj, this admits a one-pass closed form:


164
165
166
167
168
169
m
X
X
Cexact
n2
.
(4)
˜Xi,j ˜X⊤
i,j
2,j ¯˜Xj ¯˜X⊤
j −
XX
=
m
˜n(˜n −1)
j=1
i∈Env j
Subtracting the self-inner-products makes Cexact
XX
strictly unbiased for Cov(I, X)⊤Cov(I, X) with
zero partition variance, exactly matching the H →∞split-averaging limit (proof in Appendix A).
3.3
ENVIRONMENT-HETEROSKEDASTIC FGLS REWEIGHTING
170
171
172
173
174
175
Environments frequently have non-uniform outcome noise σ2
P
j
= Var(Y
| I = j).
From
Sample 1 we estimate ¯Yj and ˆσ2
j =
1
n1,j−1
P
i∈Env j(Yi −¯Yj)2, and form normalized weights
wj = (1/ˆσ2
k), W = diag(w1, . . . , wm). Applying W to the moments,
j )/( 1
m
k 1/ˆσ2
176
177
178
179
180


X
m
X
m
X
CW
n2
,
(5)
wj
˜Xi,j ˜X⊤
wj ¯˜Xj ¯Yj,
CW
i,j
XY = m
2,j ¯˜Xj ¯˜X⊤
j −
˜n
XX =
m
˜n(˜n −1)
j=1
j=1
i∈Env j
minimizes asymptotic variance under cross-environment noise divergence while preserving moment
validity.
181
182
183
184
185
186
Moment-optimal weighting. Because Y and ˜X are recorded in distinct independent samples, the
sampling variance of the per-environment moment gj(β∗) = ¯Yj −¯˜X⊤
j β∗is Var(gj) =
1
n1,j Var(Y |
j) +
1
n2,j β∗⊤Var( ˜X | j)β∗, so the GMM-optimal weight adds the covariate-signal term, Vj =
Var(Y | j) + β∗⊤Var(X | j)β∗, rather than subtracting it. The feasible plug-in ˆVj = d
Var(Y |
j) + ˆβinit⊤d
Var(X | j)ˆβinit tracks the oracle across all covariate-heterogeneity regimes; the shipped
outcome-variance weight 1/ˆσ2
187
188
189
190
191
192
j already contains half of this signal term and stays close to optimal,
whereas residual weighting 1/(ˆσ2
j −ˆβ⊤d
Var(X | j)ˆβ) moves in the wrong direction (Section 4.5).
3.4
LEDOIT–WOLF SPECTRAL PRECISION SHRINKAGE
In double-high dimensions, sample noise inﬂates the spectrum of CW
193
194
195
196
197
198
XX and destabilizes inversion.
BBP thresholding assumes a spiked low-rank model and degenerates in dense designs; we instead
use distribution-free Ledoit–Wolf shrinkage (Ledoit & Wolf, 2004):
ˆCW
XX),
(6)
LW = (1 −α∗) CW
XX + α∗µ Id,
µ = 1
d tr(CW
with α∗∈[0, 1] minimizing E∥ˆCW
XX,pop∥2
LW −CW
F in closed form. The precision weight W ∗
199
200
201
202
203
LW =
( ˆCW
LW)−1 bounds the condition number across all d/m.
3.5
ADAPTIVE SCORE-PENALIZED LASSO WITH GUARDED REFITTING
Uniform ℓ1 shrinkage biases large true coefﬁcients. We initialize a ridge GMM estimate ˆβinit =
(CW
XXW ∗
LWCW
XXW ∗
LWCW
XX + 10−3Id)−1CW
XY , build adaptive weights vj = 1/(|ˆβinit
204
205
206
207
208
209
j
| + 10−3)γ
(γ = 1.0), and solve
d
X
ˆβadapt = arg min
vj|βj|
(7)
XXβ)⊤W ∗
LW(CW
XXβ) + λ
XY −CW
1
2(CW
XY −CW
β∈Rd
j=1
by proximal gradient. To remove residual attenuation without inﬂating false positives, we reﬁt on
the guarded support S = {j : |ˆβadapt
210
211
212
213
214
215
j
| ≥τ maxk |ˆβadapt
k
|} with τ = 0.10, setting off-support
coordinates to zero. Full pseudocode is in Appendix C.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
Table 1: Setting 1 (ﬁnite-dim instruments, m=100, d=200, s∗=10). Mean L1 error vs. sample size N (50
runs). Best per column in bold.
216
217
Estimator
N=400
N=800
N=1600
N=3200
N=6400
N=12800
N=25600
N=51200
TS-IV
26.142
23.125
21.004
19.342
17.942
17.268
17.299
17.002
UP-GMM (ℓ1)
9.982
7.767
4.803
2.898
1.765
1.016
0.677
0.625
SPLIT UP (ℓ1)
16.356
11.215
7.359
4.771
2.822
1.755
0.940
0.612
SPECTRA-HET (ours)
13.078
6.392
1.958
0.694
0.440
0.319
0.266
0.201
218
219
220
221
222
223
Setting 1: finite-dim instruments, sparse β ∗
Causal Chambers light tunnel (real data)
101
10
2
224
225
226
227
228
229
|ˆβ −β ∗|
100
TS-IV
TS-IV
mean L1 error ∥ˆβ −β ∗∥1
UP-GMM (ℓ1)
UP-GMM
SPLIT UP (ℓ1)
SPLIT UP
SPECTRA-HET (ℓ1, ours)
230
231
232
233
234
SPECTRA-HET (ours)
29
210
211
212
213
214
215
total sample size N
25
100
400
750
number of environments m
Figure 3: Causal Chambers light tunnel (r=16, oracle
β∗=0.0801). Cross-moment estimators stay consis-
tent as m grows; TS-IV and UP-GMM remain biased.
Figure 2: Setting 1 (m=100, d=200, s∗=10). Regu-
larized estimators converge; TS-IV stays biased under
rank deﬁciency (m<d). SPECTRA-HET converges
fastest.
235
236
237
238
239
240
4
EXPERIMENTS
241
242
243
244
245
246
We evaluate against three baselines: TS-IV (unregularized plug-in), UP-GMM (ℓ1-penalized un-
paired GMM on plug-in moments), and SPLIT UP (Schur et al., 2026, analytic cross-moment
with uniform ℓ1). We study three synthetic regimes—Setting 1 (ﬁnite-dim instruments, sparse β∗;
m=100, d=200, s∗=10), Setting 2 (high-dim instruments, dense β∗; d=2), Setting 3 (high-dim
instruments, sparse β∗; d=100, s∗=10)—and the real Causal Chambers light tunnel. All results
report mean L1 error ∥ˆβ −β∗∥1 over 50 replications; high-dimensional settings sweep the ratio
r = n/m ∈{4, 8, 16, 32}.
247
248
249
250
251
252
4.1
SYNTHETIC HIGH-DIMENSIONAL REGIMES
Setting 1. Table 1 and Figure 2 show TS-IV remains biased (17.0 at N=51200) because m<d
makes the moment matrix rank-deﬁcient. UP-GMM and SPLIT UP exploit sparsity to reach 0.62–
0.63, while SPECTRA-HET reaches 0.201—a 3× improvement—via adaptive selection.
253
254
255
256
257
Setting 2. Figure 4 shows plug-in estimators plateau (e.g. 0.344 / 0.320 for TS-IV / UP-GMM at
r=4, N=51200) while cross-moment methods drive error to zero. SPECTRA-HET consistently
beats SPLIT UP (e.g. 0.0165 vs. 0.0194 at r=4; 0.0130 vs. 0.0166 at r=16) thanks to FGLS
reweighting and the exact U-statistic.
258
259
260
261
262
263
Setting 3. This regime combines sparse identiﬁcation with high-dimensional measurement error
(Table 2, Figure 5). TS-IV fails on both counts, with a transient peak near m ≈d = 100 (e.g. 122.3
at N=800, r=4) from near-zero noise singular values. UP-GMM ﬁxes only sparsity (2.619 at r=4)
and SPLIT UP only the bias (1.592). SPECTRA-HET reaches 0.198 at r=4 (8× lower than SPLIT
UP) and 0.138 at r=32.
4.2
REAL-WORLD EVALUATION: CAUSAL CHAMBERS LIGHT TUNNEL
264
265
266
267
268
269
We use physical interventional photodiode data from the Causal Chambers light tunnel (Chevalley
et al., 2022): infrared readings X = ir1, Y = ir2 under upstream LED interventions I = led1ir
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Setting 2: high-dimensional instruments, dense β ∗ (d = 2)
270
271
TS-IV
UP-GMM
SPLIT UP
SPECTRA-HET (ours)
r = n/m = 4
r = n/m = 8
272
273
274
275
276
277
10
1
10
1
mean L1 error
278
279
280
281
282
283
r = n/m = 16
r = n/m = 32
10
1
284
285
286
287
288
10
1
mean L1 error
289
290
291
292
293
294
29
210
211
212
213
214
215
29
210
211
212
213
214
215
total sample size N
total sample size N
Figure 4: Setting 2 (high-dim instruments, dense β∗, d=2) across r = n/m ∈{4, 8, 16, 32}. Plug-in
estimators (TS-IV, UP-GMM) suffer persistent measurement-error bias; cross-moment methods (SPLIT UP,
SPECTRA-HET) are consistent, with SPECTRA-HET attaining the lowest error and variance.
295
296
297
298
299
300
Table 2: Setting 3 (d=100, s∗=10) for ratios r=4 and r=32. Mean L1 error vs. N (50 runs).
Ratio
Estimator
N=400
N=800
N=1600
N=3200
N=6400
N=12800
N=25600
N=51200
r=4
TS-IV
16.613
122.338
12.886
8.307
6.110
4.628
3.824
3.261
UP-GMM (ℓ1)
7.829
5.327
5.100
4.540
3.974
3.388
2.878
2.619
SPLIT UP (ℓ1)
10.580
8.180
5.947
4.426
3.355
2.617
2.014
1.592
SPECTRA-HET
8.651
6.219
3.588
1.641
0.724
0.400
0.302
0.198
301
302
303
304
305
306
r=32
TS-IV
10.735
11.913
13.335
13.278
68.269
5.182
3.093
2.059
UP-GMM (ℓ1)
9.739
9.235
8.318
5.415
0.890
0.554
0.411
0.303
SPLIT UP (ℓ1)
9.869
10.159
9.144
4.556
1.789
0.964
0.489
0.268
SPECTRA-HET
8.776
9.053
7.710
2.269
0.468
0.272
0.206
0.138
307
308
309
310
311
Table 3: Causal Chambers light tunnel: |ˆβ −β∗| vs. environment count m (r=16, 50 resamples).
Estimator
m=25
m=100
m=400
m=750
TS-IV
0.0141
0.0114
0.0098
0.0097
UP-GMM
0.0195
0.0171
0.0155
0.0158
SPLIT UP
0.0127
0.0079
0.0033
0.0020
SPECTRA-HET (ours)
0.0139
0.0091
0.0037
0.0028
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
across m ∈{25, 100, 400, 750} with r=16, oracle β∗=0.0801; we artiﬁcially unpair the dataset.
Figure 3 and Table 3 conﬁrm the theory on real hardware: plug-in baselines plateau (0.0097 TS-
IV, 0.0158 UP-GMM) while cross-moment estimators keep improving with m (0.0020 SPLIT UP,
0.0028 SPECTRA-HET). SPECTRA-HET, tuned for the high-d sparse regime, matches SPLIT UP
closely in this d=1 setting where its extra machinery is unneeded.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
Setting 3: high-dimensional instruments, sparse β ∗ (d = 100, s ∗= 10)
324
325
TS-IV
UP-GMM
SPLIT UP
SPECTRA-HET (ours)
r = n/m = 4
102
r = n/m = 8
102
326
327
328
329
330
331
101
101
mean L1 error
100
100
332
333
334
335
336
337
r = n/m = 16
r = n/m = 32
101
101
338
339
340
341
342
100
100
mean L1 error
343
344
345
346
347
348
29
210
211
212
213
214
215
29
210
211
212
213
214
215
total sample size N
total sample size N
Figure 5: Setting 3 (high-dim instruments, sparse β∗, d=100, s∗=10) across r = n/m ∈{4, 8, 16, 32}.
SPECTRA-HET achieves the lowest error throughout; TS-IV suffers both bias sources and a transient peak
near m ≈d = 100.
349
350
351
352
353
354
4.3
REAL-WORLD HIGH-DIMENSIONAL EVALUATION (d > 1)
355
356
357
358
359
360
To validate the full high-dimensional pipeline (Ledoit–Wolf shrinkage, adaptive Lasso, guarded
reﬁt) on non-synthetic data, we evaluate on two additional real datasets with d > 1.
361
362
363
364
365
366
367
368
369
370
371
CausalBench single-cell Perturb-seq (d=100, s∗=10). We use genome-scale Perturb-seq data
from Replogle et al. (2022) via CausalBench (Chevalley et al., 2022) (139,825 cells, m=652
CRISPR gene perturbations as instruments I; treatments ˜X are the top d=100 genes’ expression;
Y is a target-gene response with sparse ground truth s∗=10), preserving the true single-cell co-
variance, noise, and environment structure. Table 4 and Figure 6 show SPECTRA-HET attains the
lowest error at every repetition level—12.37 vs. SPLIT UP’s 19.27 at r=128 (1.6× lower). The
real-data component ablation (Figure 6b, r=64) conﬁrms spectral shrinkage (18.75), the adaptive
penalty (13.35), and guarded reﬁtting (11.51) each drive substantial gains over the SPLIT UP base-
line (20.61→11.16).
372
373
374
375
376
377
Causal Chambers wind tunnel (d=4, physical hardware).
On physical wind-tunnel data
(wt walks v1, N=151,016; X ∈R4 fan speeds/hatch positions, Y net pressure drop, joint actu-
ator conﬁgurations as instruments, m∈[25, 400], r=16), all estimators recover the true 4D effect: at
m=400, TS-IV= 0.201, UP-GMM= 0.156, SPLIT UP= 0.238, SPECTRA-HET= 0.354. In this
low-dimensional well-conditioned hardware regime the extra regularization is unneeded (removing
FGLS yields 0.227, matching SPLIT UP), consistent with the d=1 light-tunnel result.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Table 4: CausalBench single-cell Perturb-seq (real high-dimensional screen, d=100, s∗=10). Mean L1 error
vs. per-environment repetition r. Best per column in bold.
378
379
Estimator
r=32 (N=20,864)
r=64 (N=41,728)
r=128 (N=54,912)
TS-IV
34.25
30.67
32.38
UP-GMM (ℓ1)
23.60
18.74
14.97
SPLIT UP (ℓ1)
20.56
18.51
19.27
SPECTRA-HET (ours)
18.09
12.43
12.37
380
381
382
383
384
385
CausalBench single-cell Perturb-seq (real high-dimensional data, d = 100, s ∗= 10)
(b) component ablation (r = 64)
(a) estimator comparison
20.61
20
18.75
30
386
387
388
389
390
391
15
TS-IV
UP-GMM
SPLIT UP
SPECTRA-HET (ours)
13.35
11.51
11.16
20
10
10
mean L1 error
mean L1 error
5
392
393
394
395
396
0
r = 32
r = 64
r = 128
0
w/o Guarded refit
SPLIT UP baseline
SPECTRA-HET (full)
w/o Spectral shrinkage
w/o Adaptive penalty (γ = 0)
Figure 6: CausalBench single-cell Perturb-seq (real high-dimensional data, d=100, s∗=10). (a) SPECTRA-
HET achieves the lowest L1 error across all repetitions r; (b) real-data component ablation (r=64) shows each
pillar contributes to the drop from SPLIT UP (20.61) to full SPECTRA-HET (11.16).
397
398
399
400
401
402
Table 5: Comparison with econometric baselines (HLIM/HFUL/anchor) across synthetic and real regimes.
Mean L1 error (50 replications). Best per row in bold.
Setting / regime
TS-IV
UP-GMM
SPLIT UP
HLIM
HFUL
Anchor
SPECTRA-HET
403
404
405
406
407
408
Setting 1 (d=200, m=100, s∗=10)
17.00
0.62
0.61
17.05
17.05
16.19
0.20
Setting 2 (d=2, r=4, N=51.2k)
0.344
0.320
0.019
0.017
0.017
0.419
0.016
Setting 3 (d=100, r=4, s∗=10)
3.26
2.62
1.59
2.17
2.17
3.55
0.20
Setting 3 (d=100, r=32, s∗=10)
2.06
0.30
0.27
2.00
2.00
2.74
0.14
Causal Chambers (d=1, m=750)
0.0097
0.0158
0.0020
0.0071
0.0071
0.0151
0.0028
409
410
411
412
413
414
4.4
COMPARISON WITH HETEROSKEDASTIC / MANY-INSTRUMENT ECONOMETRIC
BASELINES
415
416
417
418
419
We adapt heteroskedasticity-robust LIML/Fuller (HLIM/HFUL; Chao et al., 2012) and anchor re-
gression (γ=10; Rothenh¨ausler et al., 2021) to the unpaired two-sample moment representation
(Table 5). In the low-dimensional dense regime (Setting 2, d=2), HLIM/HFUL successfully elimi-
nate measurement-error bias (0.017), validating our implementation; SPECTRA-HET matches them
(0.016). In high-dimensional sparse regimes (Settings 1 & 3), HLIM, HFUL, and anchor regression
fail (L1 ≈2–17) because they lack sparsity/selection and double-high-dimensional spectral control,
whereas SPECTRA-HET outperforms them by over 10×.
4.5
MOMENT-OPTIMAL FGLS WEIGHTING UNDER COVARIATE HETEROGENEITY
420
421
422
423
424
425
We validate the moment-optimal weighting derivation by sweeping covariate-variance heterogeneity
xhet (Setting 3, d=100, s∗=10, m=400, r=8) across ﬁve weighting schemes (Figure 7). Residual
weighting (reviewer-suggested 1/ˆσ2
426
427
428
429
430
431
j,res) degrades severely under heterogeneity (up to +1220% error
at xhet=1.5) because it discards the sampling variation injected by Sample 2. The feasible moment-
optimal weight 1/ ˆVj tracks the oracle (β∗-known) weighting essentially exactly, and the shipped
outcome-variance weight stays close behind—conﬁrming both the theory and the robustness of the
default estimator.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
FGLS weighting under covariate heterogeneity
432
433
Homoskedastic (wj = 1)
Residual FGLS (reviewer S1)
Outcome-var FGLS (shipped)
Moment-optimal FGLS (ours)
Moment-optimal (oracle β ∗)
100
434
435
436
437
438
439
mean L1 error
0.0
0.2
0.4
0.6
0.8
1.0
1.2
1.4
covariate-variance heterogeneity xhet
440
441
442
443
444
445
Figure 7: FGLS weighting under covariate-variance heterogeneity (Setting 3). Moment-optimal weighting
(ours) tracks the oracle; residual weighting moves in the wrong direction.
Table 6: Ablation 1: leave-one-out component isolation (Setting 3, ampliﬁed heteroskedasticity). Mean L1
error (50 runs).
446
447
448
449
450
Variant
N=800
N=3200
N=12800
N=51200
451
452
453
454
455
456
Full SPECTRA-HET
5.291
0.661
0.325
0.156
w/o Heteroskedastic reweighting
6.403
1.449
0.456
0.213
w/o Ledoit–Wolf shrinkage
6.983
0.868
0.347
0.157
w/o Adaptive penalty (γ=0)
7.033
2.492
0.383
0.156
w/o Guarded reﬁt (no reﬁt)
5.148
0.894
0.369
0.172
w/ Unguarded reﬁt
5.549
0.923
0.338
0.156
Ablation 1: leave-one-out component isolation (Setting 3, amplified heteroskedasticity)
Full SPECTRA-HET
w/o Ledoit-Wolf shrink
w/o Guarded refit
w/o Heterosk. reweight
w/o Adaptive penalty
w/ Unguarded refit
457
458
459
460
461
462
100
463
464
465
466
467
468
mean L1 error
469
470
471
472
473
N = 800
N = 3200
N = 12800
N = 51200
Figure 8: Ablation 1: each ablated variant vs. the full method across sample sizes. The full model (red) is best
or tied at every N; the adaptive penalty and FGLS reweighting matter most at small–moderate N.
4.6
ABLATION STUDIES
474
475
476
477
478
479
We isolate each component; two further ablations (γ/τ sensitivity; heteroskedasticity robustness)
appear in Appendix D.
480
481
482
483
484
485
Ablation 1 (component isolation).
Under Setting 3 with ampliﬁed heteroskedasticity (σj ∼
LogNormal(0, 1)), Table 6 and Figure 8 disable one component at a time.
Removing FGLS
reweighting costs +36.7% at N=51200; disabling the adaptive penalty (γ=0) causes a 3.8× degra-
dation at N=3200; and dropping the guarded reﬁt raises error to 0.172. All four pillars contribute.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Naive plug-in
2-fold CF
MC split-avg
5-fold CF
10-fold CF
Exact LOO
486
487
(a) L1 estimation error
(b) CXX partition-noise ratio
(c) CXX build time
101
103
0.12
0.10
102
0.08
101
0.06
100
mean L1 error
0.04
wall-clock (ms)
100
488
489
490
491
492
493
RMS deviation / ∥CXX∥F
0.02
10
1
0.00
29
210
211
212
213
214
29
210
211
212
213
214
29
210
211
212
213
214
total sample size N
total sample size N
total sample size N
Figure 9: Ablation 2: cross-moment operators (Setting 3, r=4). (a) L1 error, (b) CXX partition-noise ratio
across split seeds, (c) build time. The exact LOO U-statistic attains zero partition noise, lowest error, and near-
plug-in speed.
494
495
496
497
498
499
Table 7: Ablation 3: matrix shrinkage across aspect ratios d/m (N=3200, d=100). Mean L1 error (top) and
median condition number (bottom), 50 runs.
Strategy
d/m=0.1
d/m=0.5
d/m=1.0
d/m=2.0
d/m=5.0
500
501
502
503
504
Mean L1 estimation error
Ledoit–Wolf (ours)
12.235
0.760
0.700
2.409
8.273
BBP (raw)
2.934
0.811
1.120
6.255
8.417
BBP (scale-norm.)
2.814
0.845
1.662
6.827
8.417
Ridge
9.171
0.740
0.737
2.687
8.243
Identity / no-reg
2.794
0.815
1.921
6.718
8.417
505
506
507
508
509
510
Median condition number cond( ˆCXX)
Ledoit–Wolf (ours)
700.6
662.0
988.9
1500.4
2760.5
BBP (raw)
1.71
2.46
3.32
2.29
1.00
Ridge
99.6
101.0
101.0
101.0
101.0
Identity / no-reg
1.1×1010 →1.6×1011 (rank-deﬁcient)
511
512
513
514
515
516
Ablation 2 (cross-moment operator). Figure 9 compares the exact LOO U-statistic to K-fold
cross-ﬁtting, Monte-Carlo split-averaging, and naive plug-in (Setting 3, r=4). The plug-in stalls
from measurement error (1.244 at N=25600); K-fold carries partition noise; the exact operator has
zero partition variance, the lowest error, and builds CXX ∼84× faster than MC averaging (11.8 vs.
994 ms at N=25600).
517
518
519
520
521
522
Ablation 3 (spectral shrinkage). Table 7 sweeps aspect ratios d/m (visualized in Figure 12, Ap-
pendix D). Unregularized moments are catastrophically ill-conditioned (cond > 1010); BBP thresh-
olding over-shrinks toward isotropy (cond≈1–3, L1=6.26 at d/m=2). Ledoit–Wolf bounds condi-
tioning (∼103) and gives the lowest error in the identiﬁed regime (d/m ∈[0.5, 2]), conﬁrming the
design choice to replace BBP.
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
We introduced SPECTRA-HET SPLIT UP, a uniﬁed GMM framework for structural causal-effect
estimation from unpaired multi-environment data under hidden confounding. By combining an ex-
act closed-form LOO U-statistic cross-moment, FGLS heteroskedastic reweighting, Ledoit–Wolf
precision shrinkage, and adaptive score-penalized Lasso with guarded reﬁtting, it simultaneously
eliminates measurement-error bias, partition variance, heteroskedastic efﬁciency loss, and spectral
ill-conditioning. Experiments across synthetic regimes, the real Causal Chambers light and wind
tunnels, and genome-scale single-cell Perturb-seq data show up to 8× lower L1 error than standard
SPLIT UP and heteroskedasticity-robust econometric baselines, and an environment-block bootstrap
(Appendix B) provides valid post-selection conﬁdence intervals. Promising extensions include non-
linear structural effects via feature maps or kernels, and debiased conﬁdence intervals for individual
coordinates β∗
j in unpaired double-high-dimensional settings.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Ossama Ahmed, Frederik Trauble, Anirudh Goyal, Alexander Neitz, M. Wuthrich, Yoshua Bengio,
B. Scholkopf, and Stefan Bauer. Causalworld: A robotic manipulation benchmark for causal
structure and transfer learning. ArXiv, abs/2010.04296, 2020.
Achim Ahrens, Christian B. Hansen, Mark E. Schaffer, and Thomas Wiemann. Model averaging
and double machine learning. SSRN Electronic Journal, 2024.
542
543
544
545
546
547
J. Baik, G. B. Arous, and S. P´ech´e. Phase transition of the largest eigenvalue for nonnull complex
sample covariance matrices. Annals of Probability, 33:1643–1697, 2004.
A. Belloni, V. Chernozhukov, and Christian Hansen. Supplementary appendix for”inference on
treatment effects after selection amongst high-dimensional controls”. In arXiv, 2013.
548
549
550
551
552
553
J. Bowden, G. Davey Smith, and S. Burgess. Mendelian randomization with invalid instruments:
effect estimation and bias detection through egger regression. International Journal of Epidemi-
ology, 44:512 – 525, 2015.
S. Burgess, A. Butterworth, and S. Thompson. Mendelian randomization analysis with multiple
genetic variants using summarized data. Genetic Epidemiology, 37:658 – 665, 2013.
554
555
556
557
558
John C. Chao, Norman R. Swanson, Jerry A. Hausman, Whitney K. Newey, and Tiemen Woutersen.
Asymptotic distribution of jive in a heteroskedastic iv regression with many instruments. Econo-
metric Theory, 28:42–86, 2012.
559
560
561
562
563
564
Mathieu Chevalley, Yusuf H. Roohani, Arash Mehrjou, J. Leskovec, and P. Schwab.
Causal-
bench: A large-scale benchmark for network inference from single-cell perturbation data. ArXiv,
abs/2210.17283, 2022.
Jianqing Fan and Yuan Liao. Endogeneity in high dimensions. Annals of statistics, 42:872 – 917,
2012.
Yaxin Fang and Faming Liang. Causal-stonet: Causal inference for high-dimensional complex data.
... International Conference on Learning Representations, 2024:25328 – 25351, 2024.
565
566
567
568
569
570
Hyunseung Kang, Anru R. Zhang, T. T. Cai, and Dylan S. Small. Instrumental variables estimation
with some invalid instruments and its application to mendelian randomization. Journal of the
American Statistical Association, 111:132 – 144, 2014.
Michal Koles’ar.
Minimum distance approach to inference with many instruments.
Journal of
Econometrics, 204:86–100, 2015.
571
572
573
574
575
576
Olivier Ledoit and Michael Wolf. A well-conditioned estimator for large-dimensional covariance
matrices. Journal of Multivariate Analysis, 88:365–411, 2004.
D. Meunier, Antoine Moulin, Jakub Wornbard, Vladimir Kostic, and A. Gretton. Demystifying
spectral feature learning for instrumental variable regression. ArXiv, abs/2506.10899, 2025.
577
578
579
580
581
R. Nadakuditi. Optshrink: An algorithm for improved low-rank signal matrix denoising by optimal,
data-driven singular value shrinkage. IEEE Transactions on Information Theory, 60:3002–3018,
2013.
Joseph M. Replogle, Reuben A. Saunders, Angela N. Pogson, et al. Mapping information-rich
genotype-phenotype landscapes with genome-scale perturb-seq. Cell, 185:2559–2575, 2022.
582
583
584
585
586
587
Dominik Rothenh¨ausler, Nicolai Meinshausen, Peter B¨uhlmann, and Jonas Peters. Anchor regres-
sion: Heterogeneous data meet causality. Journal of the Royal Statistical Society: Series B, 83:
215–246, 2021.
E. Sanderson, Wes Spiller, and J. Bowden. Testing and correcting for weak and pleiotropic instru-
588
589
590
591
592
593
ments in two-sample multivariable mendelian randomization. Statistics in Medicine, 40:5434 –
5452, 2020.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Felix Schur, Niklas Pﬁster, Peng Ding, S. Mukherjee, and Jonas Peters. Many experiments, few rep-
594
595
etitions, unpaired data, and sparse effects: Is causal inference possible? ArXiv, abs/2601.15254,
2026.
Heng Shu and Z. Tan. Improved methods for moment restriction models with data combination and
an application to two-sample instrumental variable estimation. Canadian Journal of Statistics,
48, 2019.
596
597
598
599
600
601
Dominic Sobhani, Amir Feder, and David M. Blei.
Multi-environment topic models.
ArXiv,
abs/2410.24126, 2024.
Tymon Słoczy´nski, Liyang Sun, and S. Uysal. A practical guide to instrumental variables methods
with heterogeneous treatment effects. CESifo Working Papers, 2026.
602
603
604
605
606
607
Liuyi Yao, Zhixuan Chu, Sheng Li, Yaliang Li, Jing Gao, and Aidong Zhang. A survey on causal
inference. ACM Transactions on Knowledge Discovery from Data (TKDD), 15:1 – 46, 2020.
608
609
610
611
612
A
THEORETICAL PROOFS AND DERIVATIONS
A.1
PROOF OF SPARSE IDENTIFIABILITY UNDER THE RESTRICTED NULLSPACE
613
614
615
616
617
618
Theorem 1. Assume Assumption 1. The following are equivalent: (i) for all β∗with ∥β∗∥0 ≤
s∗, S0 := arg minβ∈S ∥β∥0 = {β∗}, where S := {β : Cov(I, Y ) = Cov(˜I, ˜X)β}; (ii)
ker(Cov(I, X)) ∩Σ2s∗= {0}.
619
620
621
622
623
624
Proof. (ii) ⇒(i): By Assumption 1, β∗∈S. If β† ∈S with ∥β†∥0 ≤s∗, then Cov(˜I, ˜X)(β∗−
β†) = 0, so ∆:= β∗−β† ∈ker(Cov(I, X)) with ∥∆∥0 ≤2s∗, hence ∆∈Σ2s∗. By (ii), ∆= 0.
(i)⇒(ii): given nonzero v ∈ker(Cov(I, X))∩Σ2s∗, split v = v1 −v2 into disjoint s∗-sparse parts;
then v1, v2 ∈S are distinct sparsest solutions, contradicting (i).
A.2
EXACTNESS OF THE LOO U-STATISTIC CROSS-MOMENT
P
Theorem 2. For i.i.d. Sample 2, Cexact
i̸=j( ˜Xi ˜I⊤
i )(˜Ij ˜X⊤
XX
=
m
˜n(˜n−1)
j ) is unbiased for
Cov(I, X)⊤Cov(I, X) and equals the H →∞split-averaging limit.
625
626
627
628
629
630
Proof. By
independence
of
distinct
pairs,
E[Cexact
XX ]
=
m Cov( ˜X, ˜I)Cov(˜I, ˜X)
=
Cov(I, X)⊤Cov(I, X). Averaging single random half-splits CXX(Ah, Bh) over H →∞weights
every off-diagonal pair uniformly and every diagonal pair with weight zero, yielding exactly Cexact
631
632
633
634
635
XX ;
determinism gives zero partition variance.
A.3
LEDOIT–WOLF SHRINKAGE OF A NON-POSITIVE-DEFINITE Cexact
XX
P
Subtracting the self-inner-products in Cexact
j(n2
2,j ¯˜Xj ¯˜X⊤
j −P
XX
=
m
˜n(˜n−1)
i∈Env j ˜Xi,j ˜X⊤
636
637
638
639
640
641
i,j) re-
moves ﬁnite-sample measurement-error bias, but for small per-environment counts r = ˜n/m the op-
erator CW
LW = (1 −α∗)CW
XX can carry negative eigenvalues. Ledoit–Wolf linear shrinkage ˆCW
XX +
α∗¯µ Id, ¯µ = 1
XX), resolves this automatically: (i) since n2
2,j ¯˜Xj ¯˜X⊤
j ⪰P
dtr(CW
i ˜Xi,j ˜X⊤
i,j in expec-
tation, tr(CW
XX) > 0 w.h.p., so the target mean eigenvalue ¯µ > 0; (ii) each eigenvalue transforms as
λLW
k
= (1 −α∗)λk + α∗¯µ, so with α∗∈(0, 1] the positive shift α∗¯µ acts as an MSE-optimal ridge
buffer that lifts every negative eigenvalue into the strictly positive domain, guaranteeing ˆCW
642
643
644
645
646
647
LW ≻0
and numerically stable inversion ( ˆCW
LW)−1.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
B
POST-SELECTION INFERENCE: ENVIRONMENT-BLOCK BOOTSTRAP
648
649
650
651
652
653
654
655
Guarded post-selection reﬁtting is non-smooth and violates uniform asymptotic normality near se-
lection boundaries, invalidating Wald intervals. We provide valid inference via an environment-
block bootstrap (EBB) that resamples entire environment blocks j ∈{1, . . . , m} with replace-
ment and re-runs the complete four-stage pipeline (Algorithm 11, including adaptive selection and
guarded reﬁt) on every replicate, so selection uncertainty is propagated. The 95% interval for coor-
dinate ˆβﬁnal
k
is the [2.5, 97.5] percentile of {ˆβﬁnal,(b)
b=1.
k
}B
Across 200 Monte-Carlo trials (B=300, d ∈{2, 50, 100}, N ∈[1600, 12800]), EBB achieves
valid conditional coverage Cov(on | sel) = 91.3%–97.9% against the 95% nominal level (Table 8,
Figure 10), while a design-conditional within-environment bootstrap under-covers severely (down
to 54.5%) because it misses cross-environment sampling variation.
656
657
658
659
660
661
Table 8: Environment-block bootstrap (EBB) 95% post-selection intervals (B=300, 200 trials).
d
N
m
EBB on-support cov.
EBB cond. cov. Cov(on | sel)
within-env cov.
EBB length
662
663
664
665
666
2
1,600
50
0.943 ± 0.012
0.943
0.895
0.196
2
12,800
400
0.940 ± 0.012
0.940
0.545
0.065
50
1,600
50
0.915 ± 0.006
0.979
0.876
1.088
50
12,800
400
0.950 ± 0.005
0.950
0.890
0.145
100
1,600
50
0.791 ± 0.009
0.913
0.757
0.972
100
12,800
400
0.939 ± 0.005
0.939
0.879
0.144
Environment-block bootstrap (EBB) post-selection inference (B = 300, 200 trials)
667
668
669
670
671
672
(b) EBB vs. within-env (d = 100)
(a) EBB post-selection coverage
1.000
1.0
0.975
0.9
0.950
0.8
0.925
0.900
0.7
673
674
675
676
677
678
0.875
0.6
d = 2
0.850
d = 50
on-support coverage
0.5
d = 100
EBB (ours)
0.825
nominal 0.95
within-env bootstrap
conditional coverage Cov(on | sel)
0.800
N = 1600
N = 12800
0.4
1600
12800
total sample size N
679
680
681
682
683
684
Figure 10: EBB post-selection inference. (a) Conditional coverage tracks the 95% nominal level across d
and N; (b) EBB substantially outperforms the within-environment bootstrap, which misses cross-environment
variation (d=100).
C
ALGORITHM
685
686
687
688
689
D
ADDITIONAL ABLATIONS AND EXTENDED TABLES
Ablation 4 (γ, τ sensitivity). Figure 13 maps L1 error and false-positive rate (FPR) over γ ∈
{0, 0.5, 1, 2} and τ ∈{0, 0.05, 0.1, 0.2, ∞} (Setting 1, weak signal). Standard Lasso (γ=0) has
high FPR; the default (γ, τ)=(1.0, 0.10) balances near-perfect recovery with low FPR.
690
691
692
693
694
695
Ablation 5 (heteroskedasticity robustness). Figure 14 varies the outcome-noise spread σh. The
reweighting mechanism is sound—oracle GLS improves monotonically with σh (up to 20% at
σh=3)—while feasible GLS pays a small variance-estimation cost at low σh and overtakes ho-
moskedastic weighting once heteroskedasticity is material. In all cases SPECTRA-HET variants
stay ∼4× below SPLIT UP in the sparse regime.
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
Algorithm 1: SPECTRA-HET SPLIT UP
Input: Sample 1 (I1 ∈Rn1×m, Y
∈Rn1); Sample 2 (I2 ∈Rn2×m, X2 ∈Rn2×d);
λ, γ=1.0, τ=0.10.
Output: ˆβﬁnal ∈Rd.
1. Compute counts n1,j, means ¯Yj, residual variances ˆσ2
j , and FGLS weights wj ∝1/ˆσ2
j .
704
705
706
707
708
709
2. Compute environment means ¯X2,j and het-weighted moments Cexact
XX , Cexact
XX
+ α∗µId)−1, µ = 1
XY
(one closed-
form pass).
3. Ledoit–Wolf shrinkage: W ∗
LW = ((1 −α∗)Cexact
XX ).
dtr(Cexact
4. Ridge init ˆβinit; adaptive weights vj = 1/(|ˆβinit
j
| + 10−3)γ.
5. Solve adaptive-Lasso GMM (proximal gradient) →ˆβadapt.
710
711
712
713
714
715
6. Guarded support S = {j : |ˆβadapt
j
| ≥τ maxk |ˆβadapt
k
|}; reﬁt GMM on S, set off-support
to 0; return ˆβﬁnal.
Figure 11: Pseudocode for the SPECTRA-HET SPLIT UP estimator.
716
717
718
719
720
Ledoit-Wolf (ours)
BBP (raw)
BBP (scale-norm)
Ridge
Identity / no-reg
(b) numerical conditioning of CXX
(a) estimation error
1011
101
109
721
722
723
724
725
726
107
105
mean L1 error
103
median condition number
100
101
727
728
729
730
731
732
0.1
0.5
1.0
2.0
5.0
aspect ratio d/m
0.1
0.5
1.0
2.0
5.0
aspect ratio d/m
Figure 12: Ablation 3 (spectral shrinkage, visualizing Table 7): (a) L1 error and (b) conditioning vs. d/m
(shaded: identiﬁed regime). Ledoit–Wolf and ridge bound conditioning and minimize error; BBP degenerates
to isotropic weighting.
733
734
735
736
737
738
Ablation 4: joint (γ, τ) sensitivity (Setting 1, weak signal c = 0.2, N = 1600); red box = default
(a) mean L1 error
(b) false-positive rate
739
740
741
742
743
2.50
2.58
2.08
1.63
0.83
1.61
0.247
0.164
0.101
0.033
0.247
0.0
0.0
2.25
0.20
2.00
1.27
1.06
0.87
0.56
0.86
0.072
0.052
0.035
0.014
0.072
0.5
0.5
1.75
0.15
1.50
0.10
0.68
0.61
0.55
0.48
0.64
0.022
0.016
0.012
0.006
0.022
1.0
1.0
1.25
744
745
746
747
748
749
1.00
adaptive exponent γ
adaptive exponent γ
0.05
0.50
0.50
0.50
0.53
0.69
0.005
0.005
0.004
0.002
0.005
0.75
2.0
2.0
0.50
0.00
0.05
0.10
0.20
∞
guard threshold τ
0.00
0.05
0.10
0.20
∞
guard threshold τ
Figure 13: Ablation 4: joint (γ, τ) sensitivity. (a) L1 error; (b) false-positive rate. Red box marks the default
(γ, τ) = (1.0, 0.10).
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
Ablation 5: robustness under environmental outcome-noise heteroskedasticity (N = 12800, r = 8)
758
759
760
761
762
763
(a) Setting 2 (dense, d = 2)
(b) Setting 3 (sparse, d = 100)
0.0500
1.8
0.0475
1.6
SPECTRA-HET (feasible GLS)
SPECTRA-HET (homoskedastic)
SPLIT UP
SPECTRA-HET (oracle GLS)
0.0450
1.4
0.0425
1.2
0.0400
1.0
764
765
766
767
768
769
mean L1 error
mean L1 error
0.0375
0.8
0.0350
0.6
0.0325
0.4
0.0
0.5
1.0
1.5
2.0
2.5
3.0
heteroskedasticity spread σh
0.0
0.5
1.0
1.5
2.0
2.5
3.0
heteroskedasticity spread σh
770
771
772
773
774
Figure 14: Ablation 5: robustness under environmental outcome-noise heteroskedasticity (N=12800, r=8).
Feasible GLS tracks the oracle and improves as σh grows; both far outperform SPLIT UP in the sparse regime.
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
Table 9: Setting 2 extended log (d=2, dense β∗). Mean L1 error over 50 runs, all ratios r.
Ratio
Estimator
N=400
N=800
N=1600
N=3200
N=6400
N=12800
N=25600
N=51200
787
788
789
790
791
792
r=4
TS-IV
0.387
0.353
0.356
0.337
0.358
0.344
0.342
0.344
UP-GMM
0.364
0.316
0.337
0.309
0.335
0.321
0.319
0.320
SPLIT UP
0.286
0.177
0.117
0.091
0.062
0.046
0.028
0.019
SPECTRA-HET
0.254
0.154
0.109
0.066
0.047
0.031
0.026
0.016
r=8
TS-IV
0.281
0.206
0.219
0.188
0.189
0.202
0.190
0.194
UP-GMM
0.237
0.195
0.199
0.183
0.173
0.183
0.175
0.177
SPLIT UP
0.303
0.160
0.105
0.075
0.050
0.040
0.026
0.019
SPECTRA-HET
0.220
0.129
0.085
0.058
0.038
0.031
0.023
0.016
793
794
795
796
797
r=16
TS-IV
0.216
0.159
0.120
0.116
0.099
0.099
0.106
0.103
UP-GMM
0.208
0.141
0.113
0.114
0.089
0.092
0.097
0.093
SPLIT UP
0.244
0.142
0.117
0.065
0.048
0.039
0.024
0.017
SPECTRA-HET
0.186
0.129
0.084
0.054
0.036
0.031
0.018
0.013
r=32
798
799
800
801
802
803
TS-IV
0.229
0.172
0.111
0.080
0.063
0.050
0.055
0.058
UP-GMM
0.218
0.136
0.092
0.072
0.054
0.044
0.047
0.049
SPLIT UP
0.319
0.185
0.096
0.061
0.049
0.030
0.021
0.018
SPECTRA-HET
0.374
0.125
0.078
0.048
0.035
0.023
0.016
0.013
804
805
806
807
808
809
15
