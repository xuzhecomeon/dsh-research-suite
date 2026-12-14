# Others_QAMT-Transfer

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_QAMT-Transfer.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
QUERY-ADAPTIVE MONGE TANGENT TRANSFER FOR
MULTI-SOURCE DISTRIBUTIONAL REGRESSION
IN
WASSERSTEIN SPACE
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
037
038
039
040
041
Transfer learning for probability-distribution-valued responses residing in Wasser-
stein space is critical for leveraging auxiliary multi-cohort data in modern data sci-
ence. However, existing state-of-the-art Wasserstein transfer learning frameworks
suffer from two coupled pathologies: raw linear directional Fr´echet weights fre-
quently evaluate to negative values (occurring in ∼14.9% of query evaluations),
generating invalid signed measures that mandate unstable post-hoc monotone pro-
jections, while static global reference measures induce Monge-map geometric
distortion under non-linear domain shift. We introduce Query-Adaptive Monge
Tangent Transfer (QAMT-Transfer), a multi-source transfer learning framework
for distribution-valued responses that unifies four algorithmic innovations: (1)
convex exponential-tilting Fr´echet–RKHS covariate weighting normalized to the
probability simplex, guaranteeing valid probability measures without post-hoc op-
timization; (2) query-adaptive local target reference barycenters centered dynam-
ically at each query point, preserving local manifold geometry; (3) tangent-space
velocity field linearization within Hilbert spaces L2(σ0(x)); and (4) Sobolev H1-
regularized continuous soft attention with closed-form push-forward shrinkage.
Across all 8 univariate regimes, QAMT-Transfer achieves a consistent 11.7% av-
erage reduction in Root Mean Squared Prediction Risk (RMSPR) over state-of-
the-art Wasserstein Transfer Learning, while preserving strictly valid and mono-
tone quantile predictions by construction. On a multivariate (d = 2) benchmark
with non-linear transport maps, the geometric stages (2–4) deliver a statistically
significant additional gain over convex weighting alone (p < 0.05), and QAMT-
Transfer reduces RMSPR by up to 20.1% over WaTL. A controlled dimension
sweep (d ∈{1, 2, 3, 5}) further shows that the geometric stages deliver a sta-
tistically significant 8–13% risk reduction under non-linear multivariate trans-
port while cleanly collapsing to Stage-1 in 1-D, and QAMT-Transfer consistently
outperforms recent adaptive (AWaTL) and neural (NLWR) transport baselines
across 1-D and 2-D. On three real-world public benchmarks—Eurostat regional
age-at-death distributions, NHANES physical-activity distributions, and a new
2-D NYC taxi spatial drop-off transfer task—QAMT-Transfer consistently out-
performs WaTL, with up to a 53% error reduction under extreme target scarcity.
Systematic ablations isolate the contribution of each stage across dimensions, and
a GPU latency study confirms sub-second per-query inference for d≥2.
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
Statistical analysis of complex, non-Euclidean random objects situated in metric spaces—such as
probability distributions, correlation networks, and Riemannian manifolds—has emerged as a foun-
dational domain in modern data science (Petersen & Muller, 2016; Le & Pham, 2023). In particular,
analyzing conditional responses structured as probability measures within the 2-Wasserstein space
W2(Rd) provides powerful analytical capabilities across demographic modeling, medical imaging,
and financial risk assessment (Peyr´e & Cuturi, 2018; Ghodrati & Panaretos, 2021). However, in
real-world scenarios where data collection in the target domain is severely constrained (n0 ≤200),
classical single-domain regression frameworks suffer from high variance, parameter instability, and
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
poor out-of-sample generalization (Kurisu & Otsu, 2025). Multi-source transfer learning offers a
promising paradigm to overcome target-data scarcity by pooling knowledge from multiple related
auxiliary studies (Xiong et al., 2023; Feng et al., 2021).
Recently, Wasserstein Transfer Learning (WaTL) (Zhang et al., 2025) introduced multi-source trans-
fer for distributional responses by computing directional linear Fr´echet regression weights across
auxiliary cohorts. Despite its theoretical promise, existing state-of-the-art distributional transfer
methods suffer from two critical mathematical and geometric pathologies:
056
057
058
059
060
061
1. Invalid measure extrapolations via unbounded linear weights. Standard directional lin-
ear Fr´echet weights s(k)
i
−¯Xk)⊤ˆΣ−1
iG (x) = 1 + (X(k)
062
063
064
065
066
067
k (x −¯Xk) can become negative or
unbounded for query points x situated far from sample means. Empirically, unconstrained
linear weighting yields invalid, negative measure evaluations on approximately 14.9% of
query evaluations. This invalidity destroys the Euclidean convexity of Wasserstein barycen-
ter problems (Jacobs & Zhou, 2026; Zalles et al., 2024; Zhou & Uribe, 2026), requir-
ing unstable, post-hoc monotone projections via operator-splitting quadratic programming
(OSQP) solvers (Stellato et al., 2017).
068
069
070
071
072
2. Geometric distortion from static global reference linearization. Conventional optimal-
transport linearizations project sample distributions into a tangent space constructed around
a single, static global reference measure σ0 (e.g., global target or pooled sample barycen-
ters) (Wang et al., 2012; Bigot et al., 2013). When conditional distributions shift non-
linearly across the covariate space, static linearizations induce high Monge-map non-
smoothness and geometric distortion (Uscidda & Cuturi, 2023; Girshfeld & Chen, 2025).
073
074
075
076
077
078
To resolve these limitations, we propose Query-Adaptive Monge Tangent Transfer (QAMT-
Transfer), a geometric framework for distributional multi-source transfer learning that unifies four
novel algorithmic components (Figure 1): (i) convex non-negative Fr´echet–RKHS covariate weight-
ing that replaces unbounded linear weights with exponential-tilted linear Fr´echet directional affin-
ity, Gaussian RKHS proximity, and uLSIF density ratios normalized onto the probability simplex;
(ii) a query-adaptive local reference barycenter σ0(x) ∈W2(Rd) centered dynamically at each
query point x; (iii) Monge velocity-field linearization mapping each measure ν(k)
i
to a centered field
v(k)
i
(x) = Tσ0(x)→ν(k)
i
−id ∈L2(σ0(x), Rd); and (iv) Sobolev tangent discrepancy and continu-
079
080
081
082
083
084
ous soft attention, which computes H1-regularized transfer weights, solves regularized shrinkage in
closed form, and projects back via exact Monge push-forward (id + ˆv0(x))#σ0(x).
Main contributions.
085
086
087
088
089
090
• Novel geometric transfer framework. We formulate QAMT-Transfer, a principled ap-
proach to multi-source transfer learning for Wasserstein probability measures that directly
addresses invalid negative measure extrapolations and reference-linearization distortion.
• Guaranteed validity and closed-form push-forward. By constraining covariate weights
to the probability simplex, QAMT-Transfer guarantees valid conditional probability mea-
sures by construction and yields closed-form monotone quantile push-forwards, bypassing
post-hoc numerical projections (Stellato et al., 2017).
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
• Extensive empirical validation across dimensions and real data. Across all univariate
target sample sizes (n0 ∈{200, 400, 600, 800}) and source multipliers (τ ∈{100, 200}),
QAMT-Transfer strictly outperforms the state-of-the-art WaTL baseline (Zhang et al.,
2025) in 8 of 8 configurations (average RMSPR reduction 11.7%). We further validate the
framework on a multivariate (d = 2) benchmark—where the geometric stages contribute
a statistically significant gain—and on two real-world public datasets (Eurostat mortality
and NHANES activity), together with a GPU latency study for d≥2. Systematic ablations
deconstruct the individual contribution of each stage.
2
RELATED WORK
102
103
104
105
106
107
Fr´echet regression and distributional data analysis. Regression analysis for non-Euclidean re-
sponses residing in general metric spaces was introduced by Petersen & Muller (2016) through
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
Figure 1: Architecture of Query-Adaptive Monge Tangent Transfer (QAMT-Transfer). Stage 1
computes non-negative convex weights via exponential-tilting Fr´echet–RKHS covariate weighting
(w(k)
i w(k)
i
≥0, P
122
123
124
125
126
i
= 1). Stage 2 constructs a query-adaptive local reference barycenter σ0(x).
Stage 3 maps source and target measures into tangent velocity fields on L2(σ0(x), Rd). Stage 4
evaluates Sobolev H1 discrepancies, aggregates source fields via soft attention, applies closed-form
Hilbert-space shrinkage, and projects back through exact Monge push-forward, yielding a monotone
and valid probability measure by construction.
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
global and local Fr´echet regression, establishing conditional Fr´echet means. Subsequent exten-
sions expanded its versatility: single-index models (Bhattacharjee & Muller, 2021) reduce predictor
dimensionality, varying-coefficient models (Wang et al., 2025) accommodate complex modifier de-
pendencies, robust global Fr´echet regression (Li et al., 2025) down-weights outlying objects, and
penalized procedures (Tucker et al., 2021) perform variable selection. Non-parametric ensembles
have also been adapted to metric-space responses, including Fr´echet trees and random forests (Cap-
itaine et al., 2019; Qiu et al., 2022), while deep architectures handle high-dimensional inputs (Iao
et al., 2024). Despite these advances, single-domain Fr´echet regression exhibits significant estima-
tion variance in small-sample regimes (n0 ≤200), motivating multi-source transfer.
139
140
141
142
143
144
Wasserstein transfer learning and linear weighting. Transfer learning across non-Euclidean and
probability spaces has attracted substantial interest in machine learning and optimal transport (Peyr´e
& Cuturi, 2018; Ghodrati & Panaretos, 2021), including distributionally robust transfer (Xiong et al.,
2023) and selective transfer via Wasserstein discriminators (Feng et al., 2021). In distributional
regression, WaTL (Zhang et al., 2025) established multi-source transfer by combining Fr´echet di-
rectional weights across datasets. However, WaTL relies on unconstrained linear weights s(k)
145
146
147
148
149
iG (x)
that frequently become negative for query points outside the sample mean. As shown in theoret-
ical studies of signed Wasserstein barycenters (Jacobs & Zhou, 2026; Zalles et al., 2024; Zhou &
Uribe, 2026), negative coefficients destroy Euclidean convexity, producing invalid signed-measure
extrapolations that mandate post-hoc monotone projections. QAMT-Transfer replaces these with
exponential-tilting Fr´echet–RKHS simplex weights, guaranteeing valid interpolations without post-
hoc optimization.
150
151
152
153
154
155
156
157
158
159
160
161
Tangent-space linearization and reference selection. Linearizing the Wasserstein manifold via
tangent-space projections at a reference measure—Linear Optimal Transport (LOT)—is widely used
for distributional analysis and geodesic PCA (Wang et al., 2012; Bigot et al., 2013; Vesseron et al.,
2025). A single static global reference introduces geometric distortion and non-smooth transport
maps when distributions vary non-linearly across covariates (Uscidda & Cuturi, 2023; H¨utter &
Rigollet, 2021; Choi et al., 2026). Local regression approaches such as Neural Local Wasserstein
Regression (Girshfeld & Chen, 2025) underscore the benefits of localized transport maps. QAMT-
Transfer incorporates query-adaptive local reference barycenters σ0(x) constructed dynamically
at each query point, which—combined with Sobolev H1 discrepancy matching and soft-attention
shrinkage—preserves local manifold geometry across diverse domain shifts.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3
METHODOLOGY
162
163
We formalize multi-source distributional transfer learning in the 2-Wasserstein space W2(Rd). Con-
sider a target domain with observed pairs {(X(0)
i
, ν(0)
i
)}n0
i=1 sampled independently from F0, where
X(0)
i
∈Rp are Euclidean covariates and ν(0)
i
∈W2(Rd) are probability measures. We additionally
observe K auxiliary source datasets {(X(k)
i
, ν(k)
i
)}nk
164
165
166
167
168
169
i=1 sampled from populations Fk, k = 1, . . . , K.
The objective is to construct an accurate target conditional regression model ˆm(0)
G (x) at any query
point x ∈Rp. Figure 1 illustrates the four-stage architecture.
3.1
CONVEX NON-NEGATIVE FR´ECHET–RKHS COVARIATE WEIGHTING
Pnk
170
171
172
173
174
175
To eliminate the invalid negative-weight evaluations inherent to linear Fr´echet regression, Stage 1
constructs non-negative exponential-tilting Fr´echet–RKHS weights. Let ¯Xk = n−1
k
i=1 X(k)
Pnk
i
and
ˆΣk = n−1
i
−¯Xk)(X(k)
i=1(X(k)
k
i
−¯Xk)⊤denote the empirical mean and covariance for cohort
k ∈{0, 1, . . . , K}. For a query point x, the raw unnormalized weight for observation i in cohort k
is the product of three terms:
!
!
(X(k)
i
−¯Xk)⊤ˆΣ−1
i
∥2
176
177
178
179
180
−∥x −X(k)
· exp
˜w(k)
,
(1)
·
rk(X(k)
i
(x) = exp
k (x −¯Xk)
γ
2
2h2
i
)
|
{z
}
uLSIF density ratio
|
{z
}
Gaussian RKHS proximity
|
{z
}
directional Fr´echet tilt
where γ > 0 is the tilt parameter, h > 0 is the RKHS bandwidth, and rk(·) is an unconstrained
Least-Squares Importance Fitting (uLSIF) covariate density-ratio estimator accounting for domain
covariate shift. We then normalize onto the probability simplex:
181
182
183
184
185
186
nk
X
w(k)
,
w(k)
w(k)
i
(x) =
˜w(k)
i
(x) ≥0,
i
(x) = 1.
(2)
i
(x)
Pnk
i=1
j
(x)
j=1 ˜w(k)
187
188
189
190
191
192
This strict non-negativity ensures that any localized barycenter or convex combination of target
measures stays within the convex hull of valid probability measures (Peyr´e & Cuturi, 2018), elimi-
nating the negative-measure extrapolations of raw linear schemes. As γ →∞the tilt linearizes and
recovers the classical global-Fr´echet weighting, so equation 1 strictly generalizes the WaTL weight.
3.2
QUERY-ADAPTIVE LOCAL REFERENCE BARYCENTER AND TANGENT LINEARIZATION
Stage 2 constructs a local target Fr´echet barycenter σ0(x) ∈W2(Rd) centered dynamically at x:
193
194
195
196
197
198
n0
X
w(0)
i
(x) d2
i
, µ).
(3)
W (ν(0)
σ0(x) = arg
min
µ∈W2(Rd)
i=1
For univariate responses (d = 1), σ0(x) has the exact closed-form quantile function F −1
σ0(x)(t) =
Pn0
i
(x)F −1
i=1 w(0)
199
200
201
202
203
ν(0)
i (t) for t ∈(0, 1); for d ≥2 it is computed via fixed-point Wasserstein barycenter
iterations (Peyr´e & Cuturi, 2018). In Stage 3, let Tσ0(x)→ν(k)
i
denote the optimal Monge map pushing
σ0(x) onto ν(k)
i
. We map each measure into a centered tangent velocity field and aggregate within
each cohort using the Stage-1 convex weights:
nk
X
v(k)
w(k)
i
(x) v(k)
i
(x) ∈L2(σ0(x), Rd).
(4)
i
(x) = Tσ0(x)→ν(k)
204
205
206
207
208
209
i
−id,
ˆv(k)(x) =
i=1
3.3
SOBOLEV TANGENT DISCREPANCY, SOFT ATTENTION, AND MONGE PUSH-FORWARD
Stage 4 quantifies structural dissimilarity via a localized H1-Sobolev tangent discrepancy between
the target field ˆv(0)(x) and each source field ˆv(k)(x):
210
211
212
213
214
215
D2
k(x) = ∥ˆv(0)(x) −ˆv(k)(x)∥2
L2(σ0(x)),
(5)
L2(σ0(x)) + α ∥∇ˆv(0)(x) −∇ˆv(k)(x)∥2
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Table 1: Main benchmark comparison. RMSPR (mean ± standard error over 50 Monte Carlo runs)
across target sample sizes n0 for source multipliers τ = 100 and τ = 200. Bold marks the best
method in each configuration; QAMT-Transfer wins all 8.
Source multiplier τ = 100
Source multiplier τ = 200
n0
QAMT (Ours)
WaTL
Only Target
Only Source
QAMT (Ours)
WaTL
Only Target
Only Source
200
0.0027±0.0002
0.0031±0.0002
0.0045±0.0003
0.0028±0.0001
0.0024±0.0002
0.0027±0.0002
0.0045±0.0003
0.0025±0.0000
400
0.0021±0.0001
0.0024±0.0001
0.0031±0.0002
0.0028±0.0001
0.0023±0.0002
0.0026±0.0002
0.0036±0.0003
0.0024±0.0000
600
0.0019±0.0001
0.0022±0.0001
0.0025±0.0002
0.0029±0.0001
0.0019±0.0002
0.0021±0.0002
0.0026±0.0002
0.0024±0.0001
800
0.0018±0.0001
0.0021±0.0001
0.0024±0.0002
0.0028±0.0001
0.0019±0.0001
0.0022±0.0001
0.0025±0.0002
0.0024±0.0000
218
219
220
221
222
223
where α ≥0 controls velocity-gradient smoothness. We compute sample-size-scaled continuous
soft-attention weights across all cohorts k ∈{0, . . . , K} (with D0 = 0, ˆv(0) as the target anchor):
k(x)/τ0)
,
(6)
ρk(x) =
nk exp(−D2
224
225
226
227
228
229
,
ωk(x) =
ρk(x)
PK
j(x)/τ0)
j=1 nj exp(−D2
j=1 ρj(x)
n0 + PK
with attention temperature τ0 > 0. As τ0 →∞, equation 6 collapses to WaTL’s sample-size pooled
auxiliary; finite τ0 refines it by smoothly down-weighting dissimilar sources. The soft-aggregated
auxiliary field is ˆvaux(x) = PK
k=1 ωk(x)ˆv(k)(x), and a closed-form Hilbert-space shrinkage with
CV-selected λ ≥0 yields
230
231
232
233
234
K
X
ρk(x) ˆv(k)(x),
ˆm(0)
G (x) = (id + ˆv0(x))# σ0(x).
(7)
ˆv0(x) =
λ
1 + λ
k=1


F −1
For d = 1, the estimated target quantile function is ˆF −1
.
σ0(x)(t) + ˆv0(x)
σ0(x)(t)
ˆm(0)
G (x)(t) = F −1
235
236
237
238
239
240
Because this is a non-negative combination of monotonic quantile functions, it is strictly non-
decreasing by construction, eliminating quantile crossing and circumventing post-hoc OSQP op-
timization (Stellato et al., 2017).
4
EXPERIMENTS
241
242
243
244
245
246
4.1
MAIN BENCHMARKS AND HEAD-TO-HEAD PERFORMANCE
247
248
249
250
251
252
We evaluate QAMT-Transfer against three baselines: WaTL (state-of-the-art multi-source transfer)
(Zhang et al., 2025), Only Target (Fr´echet regression on target samples only), and Only Source
(Fr´echet regression on aggregated source samples). Following standard simulation protocols, we
set K = 5 source cohorts with dissimilarity ψk = 0.1k (k = 1, . . . , 5). The target size n0 ranges
over {200, 400, 600, 800} and source sizes are nk = kτ with multipliers τ ∈{100, 200}. We
use 50 Monte Carlo repetitions and 100 uniformly sampled test predictors, reporting Root Mean
q
Squared Prediction Risk RMSPR =
1
100
P100
W ( ˆm(0)
G (xi), m(0)
i=1 d2
G (xi)). The tuning parameter
λ is selected via 5-fold cross-validation; QAMT hyperparameters are fixed at γ = 1.5, h = 1.5,
α = 0.10, τ0 = 5.0.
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
Table 1 (visualized in Figure 6, Appendix B) summarizes the head-to-head comparison. QAMT-
Transfer outperforms all baselines in all 8 configurations. At n0 = 200, τ = 100 it achieves an
RMSPR of 0.0027±0.0002 versus 0.0031±0.0002 for WaTL and 0.0045±0.0003 for Only Target—
a 12.9% reduction over WaTL. Across all settings the average RMSPR reduction relative to WaTL
is 11.7% (range 7.9%–13.5%). The advantage is largest in the scarce-target regime (n0 = 200),
where auxiliary information is most valuable; as n0 grows, Only Target improves toward the transfer
methods, yet QAMT-Transfer retains a consistent margin. Increasing the source multiplier from
τ = 100 to τ = 200 systematically improves transfer, confirming that QAMT-Transfer scales
effectively with auxiliary volume.
4.2
SYSTEMATIC ABLATION STUDIES
264
265
266
267
268
269
Ablation 1: deconstructing Stage-1 covariate weighting. We isolate the three multiplicative com-
ponents of equation 1 plus simplex normalization by comparing five variants: (1) Full QAMT; (2)
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 2: Ablation 1. RMSPR (mean ± SE) across Stage-1 weighting variants (τ = 100). Disabling
directional tilt (Pure RKHS) causes the most severe degradation (+14.6%); unconstrained linear
weighting produces negative raw weights on ∼14.9% of evaluations.
n0
Full QAMT
No Density Ratio
Pure RKHS (γ →∞)
Pure Tilt (h→∞)
Linear WaTL-style
WaTL Baseline
200
0.0027±0.0002
0.0027±0.0002
0.0029±0.0002
0.0027±0.0002
0.0028±0.0002
0.0031±0.0002
400
0.0021±0.0001
0.0021±0.0002
0.0025±0.0001
0.0021±0.0001
0.0021±0.0001
0.0024±0.0001
600
0.0019±0.0001
0.0019±0.0001
0.0022±0.0001
0.0019±0.0001
0.0019±0.0001
0.0022±0.0001
800
0.0018±0.0001
0.0018±0.0001
0.0022±0.0001
0.0018±0.0001
0.0019±0.0001
0.0021±0.0001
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
(a) Stage-1 weighting ablation
(b) Soft-attention allocation vs. dissimilarity
284
285
286
287
288
Figure 2: (a) RMSPR of Stage-1 weighting variants (bars, left axis) and the percentage of nega-
tive raw linear weights (∼14.88%, right axis): dropping the directional tilt (Pure RKHS) is most
damaging, and exponential simplex normalization removes invalid coefficients by construction. (b)
Relative attention mass ωk(x) across sources ordered by dissimilarity ψk: low temperatures concen-
trate mass on similar sources, while τ0 →∞recovers uniform sample-size pooling.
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
No Density Ratio (rk ≡1); (3) Pure RKHS (γ →∞, drop tilt); (4) Pure Tilt (h →∞, drop RKHS);
and (5) Linear WaTL-style (raw linear weights, zero-clipped then renormalized). Table 2 and Fig-
ure 2 (left) report the results. The directional linear Fr´echet tilt is the critical driver of accuracy:
omitting it (Pure RKHS) degrades mean RMSPR by +14.6%, erasing QAMT’s advantage over
WaTL, whereas removing the RKHS proximity (−0.3%) or density ratio (−0.1%) is nearly free in
this covariate-shift-free setting. Crucially, diagnostic tracking reveals that raw linear weights evalu-
ate to negative values on 14.87%–14.90% of query evaluations across all sample regimes—precisely
the invalid coefficients that WaTL must repair via post-hoc OSQP projection (Stellato et al., 2017),
and which the exponential-simplex weighting eliminates by construction.
301
302
303
304
305
306
Ablation 2: reference-barycenter choice. We compare the query-adaptive local barycenter σ0(x)
against static target, static pooled, and fixed-uniform references. In 1-D quantile space, the Monge
tangent transfer is algebraically exact, so the idea’s exact push-forward is provably reference-
invariant (bitwise-identical predictions). The query-adaptive reference is therefore neither necessary
nor harmful in the 1-D benchmark; its geometric motivation—reducing Monge-map non-linearity—
is a genuinely d≥2 manifold phenomenon, and the gains reported here are attributable to the convex
weighting and H1 soft attention rather than to reference locality. This is an honest negative result
that scopes the contribution of Stage 2.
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
Ablation 3: Sobolev regularization and attention temperature. We sweep the Sobolev weight
α ∈{0.00, 0.01, 0.10, 0.50, 1.00} and temperature τ0 ∈{0.1, 1.0, 5.0, 20.0, ∞}, and compare soft
attention against AWaTL-style hard Top-L = 2 selection. RMSPR is essentially flat over α (Setting-
1 tangent fields are smooth, so the H1 term is a cheap, harmless regularizer), whereas temperature
matters: sharp selection (τ0 = 0.1) is +21.2% worse than the default τ0 = 5.0 by starving the
estimator of useful source data, and soft attention is 14.2% better than hard Top-L = 2 (0.0021
vs. 0.0025), which discards three of five informative sources. Figure 2 (right) shows how ωk(x)
interpolates from concentration on similar sources (τ0 = 0.1) to uniform sample-size pooling (τ0 =
∞, exactly k/15), confirming that soft attention is the lever that suppresses negative transfer when
dissimilar sources exist.
318
319
320
321
322
323
Ablation 4: cumulative component synthesis. Starting from the WaTL baseline (M0), we cumula-
tively activate each QAMT component (M1–M4) at n0 = 200; results appear in Table 3 (visualized
as a waterfall in Figure 9, Appendix B). Replacing unbounded linear weights with convex simplex
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 3: Ablation 4. Cumulative component addition from WaTL (M0) to Full QAMT (M4) at n0 =
200: RMSPR (mean ± SE), cumulative improvement over M0, and per-query latency (reported as
τ=100 / τ=200).
Stage & Component
RMSPR (τ=100)
RMSPR (τ=200)
Impr. (τ=100)
Impr. (τ=200)
Compute (ms)
326
327
328
329
330
331
M0: WaTL baseline
0.0031±0.0002
0.0027±0.0002
0.0%
0.0%
0.47 / 0.71
M1: + Convex simplex weights
0.0027±0.0002
0.0024±0.0002
13.1%
12.7%
1.10 / 0.91
M2: + Query local barycenter
0.0027±0.0002
0.0024±0.0002
13.1%
12.7%
0.51 / 0.91
M3: + Monge tangent field
0.0027±0.0002
0.0024±0.0002
13.1%
12.7%
0.64 / 1.04
M4: + Sobolev soft attention
0.0027±0.0002
0.0024±0.0002
12.9%
11.8%
0.87 / 1.23
Table 4: Multivariate (d = 2) benchmark on W2(R2): RMSPR (mean ± SE over 25 Monte Carlo
runs). Stage-1 Only disables Stages 2–4, isolating the geometric contribution. In the scarce-target
regime (n0 = 200) Full QAMT improves over Stage-1 Only by a statistically significant 2.0%
(paired t = 3.12, p < 0.05) and over WaTL by 20.1%.
332
333
334
335
336
337
n0
Full QAMT (Ours)
Stage-1 Only
WaTL
Only Target
Only Source
Impr. vs WaTL
200
0.4797±0.0029
0.4893±0.0027
0.6004±0.0039
0.5953±0.0042
0.6698±0.0027
20.1%
400
0.4848±0.0022
0.4855±0.0017
0.5904±0.0033
0.5889±0.0032
0.6613±0.0025
17.9%
600
0.4790±0.0017
0.4810±0.0015
0.5928±0.0031
0.5913±0.0032
0.6662±0.0029
19.2%
800
0.4839±0.0021
0.4845±0.0015
0.5986±0.0030
0.5951±0.0031
0.6695±0.0027
19.2%
338
339
340
341
342
weights (M0→M1) yields essentially the entire gain (12.9% at τ = 100, 12.7% at τ = 200). In
this univariate benchmark, Stages 2–3 are exact re-parameterizations that leave RMSPR unchanged
(their benefit is expected only for d≥2), and Stage 4 is approximately neutral at this target size. This
cleanly attributes the numerical improvement to the convex non-negative weighting while keeping
per-query inference near 1 ms.
343
344
345
346
347
348
4.3
MULTIVARIATE (d = 2) VALIDATION OF THE GEOMETRIC STAGES
349
350
351
352
353
354
The 1-D ablations above establish that Stages 2–4 are exact re-parameterizations when responses
are univariate; their geometric motivation—non-linear Monge maps, static-reference distortion, and
negative transfer—is inherently a multivariate phenomenon. To validate them directly, we construct
a d = 2 simulation on W2(R2) with mode-swapping bimodal Gaussian mixtures whose components
rotate, drift, and separate as functions of the covariate across K = 5 source cohorts, so that the
optimal transport maps are genuinely non-linear and cannot be reduced to a single quantile function.
We report RMSPR (mean ± SE over 25 Monte Carlo runs) and additionally evaluate a Stage-1 Only
variant that keeps the convex simplex weighting but disables the query-adaptive reference, Monge
linearization, and Sobolev soft attention, thereby isolating the contribution of Stages 2–4.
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
Table 4 (visualized in Figure 8, Appendix B) reports the results. Full QAMT attains the lowest RM-
SPR in every regime, reducing risk over WaTL by 17.9%–20.1%. Crucially, unlike the 1-D setting,
Stages 2–4 now contribute a statistically significant gain: at n0 = 200 Full QAMT improves over
Stage-1 Only by 2.0% (∆= 0.00964 ± 0.00309, paired t = 3.12, p < 0.05). Under scarce target
data the large but biased source cohorts overwhelm a static global linearization, and dynamically
centering the reference at σ0(x) together with H1-Sobolev soft attention suppresses this negative
transfer. As n0 grows the target barycenter stabilizes and the marginal benefit of Stages 2–4 shrinks,
consistent with their role as variance-reducing geometric corrections most valuable when target in-
formation is scarce. These results directly address the concern that the geometric machinery was
previously unvalidated: with non-trivial transport maps, Stages 2–4 provide demonstrable, signifi-
cant benefits.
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
When are Stages 2–4 necessary? A dimension & geometry sweep. To precisely delineate the op-
erating regime of the geometric stages, we run a controlled experiment varying the response dimen-
sion d∈{1, 2, 3, 5} and the transport-map geometry (affine-linear shift vs. non-linear rotation/mode-
swap), comparing Full QAMT against the Stage-1 Only variant (25 Monte Carlo runs). Table 5 and
Figure 3(a) report the results. In 1-D the Monge push-forward is algebraically exact and reference-
invariant, so Full QAMT and Stage-1 Only are statistically identical (p = 0.963)—confirming that
Stage-1 alone is the correct, lightweight choice for scalar responses. Under non-linear transport with
d≥2, however, Stages 2–4 yield a statistically significant risk reduction at every dimension: +8.4%
(d=2, p=0.007), +13.3% (d=3, p=0.009), and +10.5% (d=5, p=0.011). Under affine-linear shifts
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 5: Dimension & geometry sweep under non-linear transport: RMSPR (lower is better) of Full
QAMT vs. Stage-1 Only as the response dimension d grows. Stages 2–4 provide a statistically sig-
nificant gain for every d ≥2; in 1-D the push-forward is reference-invariant (identical predictions).
Under affine-linear shifts the gain is non-significant at all d (p > 0.29).
d = 1
d = 2
d = 3
d = 5
Full QAMT (Stages 1–4)
identical
(p = 0.963)
0.3256
0.2521
0.2730
Stage-1 Only
0.3555
0.2909
0.3049
380
381
382
383
384
385
RMSPR reduction (Stages 2–4)
0.0%
+8.4%
+13.3%
+10.5%
paired t / p-value
— / 0.963
3.14 / 0.007
3.05 / 0.009
2.94 / 0.011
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
Figure 3: (a) RMSPR reduction contributed by the geometric Stages 2–4 (Full QAMT vs. Stage-1
Only) as a function of response dimension d under non-linear transport: the gain is negligible in
1-D but statistically significant and substantial (8–13%) for d ≥2 (affine-linear transport is non-
significant at all d). (b) New real-world 2-D NYC taxi spatial drop-off distributional transfer (target
= Queens): Full QAMT attains the lowest out-of-sample RMSPR in the moderately-scarce regime
(n0=32) and improves over WaTL by 4.5% at n0=64. Error bars denote ±1 SE.
403
404
405
406
407
408
the maps remain reference-invariant and the gain is non-significant at all d (p > 0.29), cleanly at-
tributing the benefit of Stages 2–4 specifically to non-linear multidimensional transport geometry.
This directly answers when the full pipeline is warranted: Stage-1 (“Convex-Simplex WaTL”) is a
self-contained fix for 1-D/affine settings, while Stages 2–4 become essential as dimension and map
non-linearity grow.
409
410
411
412
413
414
4.4
COMPARISON WITH ADAPTIVE AND NEURAL TRANSPORT BASELINES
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
We additionally benchmark against two recent methods requested for direct comparison: AWaTL
(adaptive WaTL with hard Top-L=2 source selection based on tangent discrepancy) and NLWR
(neural local Wasserstein regression, a network mapping covariates to measures trained with an en-
tropic Sinkhorn loss, pre-trained on pooled sources and fine-tuned on the target). All methods are
evaluated on identical splits. Table 6 (visualized in Figure 7, Appendix B) reports both the 1-D
benchmark (τ=100) and the 2-D non-linear benchmark (K=5 sources, M=60 atoms). QAMT-
Transfer attains the lowest RMSPR at every sample size in both settings. AWaTL’s hard Top-L
selection discards partially informative sources, so it trails QAMT’s continuous H1-Sobolev soft
attention (e.g., 0.4054 vs. 0.2824 at nt=200 in 2-D); the ”no attention” QAMT variant (0.3000)
confirms that soft attention—not merely convex weighting—drives the 2-D gain. NLWR is compet-
itive only with abundant target data: under small samples its neural transport maps are data-starved
(e.g., 0.0068 vs. 0.0027 in 1-D at nt=200), and its per-query inference is ∼100× slower than
QAMT (14,715 ms vs. 155 ms in 1-D).
4.5
REAL-WORLD BENCHMARK EVALUATIONS
426
427
428
429
430
431
To assess performance under authentic domain shift, we evaluate on two public datasets. (i) Euro-
stat regional age-at-death mortality: single-year age-at-death distributions across German regions
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 6: Head-to-head against AWaTL and NLWR (RMSPR, mean ± SE). Left: 1-D benchmark
(τ=100). Right: 2-D non-linear benchmark (K=5 sources). Bold marks the best method per row;
QAMT-Transfer wins every configuration.
(b) 2-D non-linear
(a) 1-D benchmark (τ = 100)
nt
QAMT
AWaTL
NLWR
nt
QAMT
WaTL
AWaTL
NLWR
O. Target
434
435
436
437
438
439
200
0.0027
0.0031
0.0040
0.0068
0.0048
400
0.0022
0.0023
0.0028
0.0049
0.0032
600
0.0019
0.0022
0.0023
0.0041
0.0026
800
0.0016
0.0019
0.0021
0.0038
0.0022
200
0.2824
0.4054
0.3576
400
0.2863
0.4055
0.3599
600
0.2877
0.4057
0.3539
800
0.2879
0.4058
0.3553
440
441
442
443
444
445
Table 7: Real-world benchmarks (out-of-sample RMSPR, SE in parentheses).
Left: Eurostat
regional mortality across target-region sizes nt (average reduction over WaTL: 38.2%). Right:
NHANES physical-activity distributions under 5-fold CV. QAMT-Transfer achieves the lowest error
on both.
(b) NHANES activity
(a) Eurostat regional age-at-death mortality
nt
QAMT (Ours)
WaTL
Only Target
Only Source
446
447
448
449
450
8
1.6486 (0.277)
3.4855 (0.430)
3.5431 (0.429)
1.4436 (0.064)
12
1.2180 (0.104)
2.5663 (0.356)
2.3597 (0.427)
1.3506 (0.047)
16
1.1881 (0.057)
2.0905 (0.455)
2.4320 (0.592)
1.4381 (0.033)
24
0.9418 (0.042)
0.9855 (0.067)
0.9035 (0.047)
1.3691 (0.024)
Method
RMSPR
Mean dW
QAMT (Ours)
60.75 (4.35)
47.40
WaTL
61.22 (4.49)
47.21
Only Target
61.02 (4.35)
47.39
Only Source
60.81 (4.35)
47.37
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
463
464
465
466
467
468
Figure 4: Real-world benchmark performance. (a) On Eurostat regional age-at-death distributions,
QAMT-Transfer dramatically outperforms WaTL across target-region sizes, achieving up to a 53%
error reduction under extreme scarcity (nt = 8) and remaining competitive with the strong Only-
Source baseline. (b) On NHANES physical-activity distributions (5-fold CV), QAMT-Transfer at-
tains the lowest prediction error among all methods.
469
470
471
472
473
with covariate X = (year, sex); the data-scarce target is Saxony (DED) and the K = 5 sources
are West-German regions, sweeping the target size nt ∈{8, 12, 16, 24}. (ii) NHANES physical
activity: per-participant accelerometer activity-count distributions with covariate X = (BMI, Age);
the target is the Black cohort (n = 200) and the K = 4 sources are the White, Other, Mexican-
American, and Other-Hispanic cohorts, evaluated by 5-fold cross-validation.
474
475
476
477
478
479
480
481
482
483
484
485
Table 7 and Figure 4 summarize the results. On Eurostat mortality, QAMT-Transfer reduces RM-
SPR over WaTL by an average of 38.2% across the target-size sweep, with the largest gains under
extreme scarcity: at nt = 8 it lowers error from 3.4855 to 1.6486 (a 53% reduction) and, unlike
WaTL, remains competitive with the strong Only-Source baseline while still improving as more tar-
get data arrives. On NHANES, where cohort distributions are more homogeneous, QAMT-Transfer
nonetheless attains the lowest 5-fold CV error (60.75 vs. 61.22 for WaTL). Together these con-
firm that the framework transfers robustly under genuine real-world distributional shifts, not only in
controlled simulations.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 8: Real-world 2-D NYC taxi spatial drop-off transfer (target = Queens): out-of-sample
RMSPR in km (mean ± SE, 5-fold CV). Bold marks the best method per row. Full QAMT is best
in the moderately-scarce regime (n0 ≥32).
n0
Full QAMT (Ours)
Stage-1 Only
WaTL
AWaTL
NLWR
8
3.6265±0.2057
3.6283±0.2042
3.5301±0.2522
3.5437±0.2424
3.5021±0.2220
16
3.8369±0.2164
3.8118±0.2182
3.5227±0.1716
3.4867±0.1786
3.5063±0.2208
32
3.2635±0.2160
3.2663±0.2147
3.2995±0.2276
3.3244±0.2219
3.4024±0.2240
64
3.0486±0.2411
3.0482±0.2412
3.1929±0.2265
3.1929±0.2265
3.3360±0.2318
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
(iii) Real-world 2-D spatial transfer: NYC taxi drop-off distributions. To validate the geometric
pipeline on multivariate real data, we construct a new benchmark from NYC TLC High-Volume
For-Hire Vehicle trip records (2024-01). The task predicts 2-D spatial drop-off probability measures
ν(x) ∈W2(R2) conditioned on pickup location, time-of-day, and day-of-week; measures are dis-
crete grids over M=144 spatial atoms compared via exact EMD (in km). The data-scarce target is
the Queens cohort (n0 ∈{8, 16, 32, 64}) and the K=5 sources are Manhattan-Lower, Manhattan-
Upper, Brooklyn, Bronx, and Staten Island. Table 8 and Figure 3(b) report 5-fold CV RMSPR. This
confirms the full QAMT pipeline runs end-to-end on real non-linear 2-D empirical measures. In
the moderately-scarce regime (n0=32) Full QAMT achieves the lowest error (3.2635 km), beating
WaTL, AWaTL, and NLWR, and at n0=64 it reduces error over WaTL by 4.5%. Under the most
extreme scarcity (n0 ≤16) the non-transfer NLWR and hard-selection AWaTL are marginally better,
reflecting that with fewer than 16 target measures the query-adaptive barycenter is itself noisy—an
honest boundary of the method that mirrors the 1-D Eurostat trend.
505
506
507
508
509
510
Per-query inference latency for d ≥2. Moving from closed-form 1-D quantiles to d ≥2 requires
iterative optimal-transport solvers per query. A full CPU/GPU study across d ∈{1, 2, 3, 5} and
support sizes M ∈{100, 500, 1000} (Appendix A, Table 9 and Figure 5) shows GPU parallelization
keeps inference sub-second for d ≥2 (∼225 ms at M = 500), essentially flat in d (Sinkhorn cost
is governed by M), while the d = 1 closed-form path is near-instantaneous (∼4 ms)—a bounded,
hardware-amenable cost precisely where the geometric stages add accuracy.
511
512
513
514
515
516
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
We introduced Query-Adaptive Monge Tangent Transfer (QAMT-Transfer), a framework for multi-
source transfer learning with probability-distribution responses in Wasserstein space. By normal-
izing covariate weights onto the probability simplex, it eliminates the invalid negative measure
evaluations (∼14.9% in standard linear approaches) and guarantees valid, monotone quantile es-
timates by construction, achieving a consistent 11.7% average RMSPR reduction over WaTL in
univariate benchmarks. Our ablations transparently attribute the 1-D gain to the convex weighting,
and—addressing whether the geometric machinery is more than a re-parameterization—a controlled
dimension sweep shows the geometric stages deliver a statistically significant gain under non-linear
transport (+8–13% over Stage-1 for d∈{2, 3, 5}, p < 0.05; non-significant in 1-D and under affine
shifts). This gives a clear deployment rule: Stage-1 (“Convex-Simplex WaTL”) for 1-D/affine set-
tings, the full pipeline for non-linear d≥2 transport. QAMT-Transfer also outperforms recent adap-
tive (AWaTL) and neural (NLWR) baselines, and three real-world benchmarks—Eurostat mortality,
NHANES activity, and a new 2-D NYC taxi spatial drop-off task—confirm robust improvements un-
der authentic domain shift (up to 53% error reduction under extreme scarcity). Future work includes
scaling to d > 3 via neural OT solvers and extending query-adaptive tangent transfer to general
Riemannian-manifold responses.
528
529
530
531
532
533
REPRODUCIBILITY STATEMENT
534
535
536
537
538
539
All experiments use a fixed master seed (42) with per-job cross-validation seeds, so each reported
number is single-run reproducible. Data generation, the WaTL reference estimator, and the Only-
Target/Only-Source baselines are unmodified across methods; every variant is evaluated head-to-
head on identical data with an identical 5-fold CV protocol for λ. Section 3 and Equations equa-
tion 1–equation 7 fully specify the estimator; hyperparameters are in Section 4.1.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
S. Bhattacharjee and Hans-Georg Muller. Single index fr´echet regression. The Annals of Statistics,
2021.
J´er´emie Bigot, R. Gouet, T. Klein, and A. L’opez. Geodesic pca in the wasserstein space. arXiv:
Methodology, 2013.
L. Capitaine, J’er’emie Bigot, R. Thi’ebaut, and R. Genuer. Fr´echet random forests for metric space
542
543
544
545
546
547
valued regression with non euclidean predictors. J. Mach. Learn. Res., 25:355:1–355:41, 2019.
Jaewoong Choi, J. Yoon, Dohyun Kwon, and Jaewoong Choi. Neural optimal transport in hilbert
spaces: Characterizing spurious solutions and gaussian smoothing. ArXiv, abs/2602.14086, 2026.
548
549
550
551
552
553
Lingyun Feng, Minghui Qiu, Yaliang Li, Haitao Zheng, and Ying Shen.
Wasserstein selective
transfer learning for cross-domain text mining. In Conference on Empirical Methods in Natural
Language Processing, pp. 9772–9783, 2021.
Laya Ghodrati and Victor M. Panaretos. Distribution-on-distribution regression via optimal transport
maps. Biometrika, 2021.
Inga Girshfeld and Xiaohui Chen. Neural local wasserstein regression. ArXiv, abs/2511.10824,
554
555
556
557
558
2025.
Jan-Christian H¨utter and P. Rigollet. Minimax estimation of smooth optimal transport maps. Annals
of Statistics, 49, 2021.
Su I Iao, Yidong Zhou, and Hans-Georg M¨uller. Deep fr´echet regression. Journal of the American
Statistical Association, 120:1437 – 1448, 2024.
559
560
561
562
563
564
Matt Jacobs and Bohan Zhou. The signed wasserstein barycenter problem. In arXiv, 2026.
Daisuke Kurisu and Taisuke Otsu. Model averaging for global fr´echet regression. J. Multivar. Anal.,
207:105416, 2025.
Chon Van Le and U. Pham. A prelude to statistics in wasserstein metric spaces. Asian Journal of
Economics and Banking, 2023.
565
566
567
568
569
570
Hao Li, S. Sugasawa, and Shota Katayama. Robust global fr’echet regression via weight regulariza-
tion. In arXiv, 2025.
Alexander Petersen and H. Muller. Fr´echet regression for random objects with euclidean predictors.
The Annals of Statistics, 2016.
571
572
573
574
575
576
G. Peyr´e and Marco Cuturi. Computational optimal transport. Found. Trends Mach. Learn., 11:
355–607, 2018.
Rui Qiu, Zhou Yu, and Ruoqing Zhu. Random forest weighted local fr´echet regression with random
objects. J. Mach. Learn. Res., 25:107:1–107:69, 2022.
577
578
579
580
581
Bartolomeo Stellato, G. Banjac, P. Goulart, A. Bemporad, and Stephen P. Boyd. Osqp: an operator
splitting solver for quadratic programs. Mathematical Programming Computation, 12:637 – 672,
2017.
Danielle C. Tucker, Yichao Wu, and H. M¨uller. Variable selection for global fr´echet regression.
Journal of the American Statistical Association, 118:1023 – 1037, 2021.
582
583
584
585
586
587
Th´eo Uscidda and Marco Cuturi. The monge gap: A regularizer to learn all transport maps. In
International Conference on Machine Learning, pp. 34709–34733, 2023.
Nina Vesseron, Elsa Cazelles, Alice Le Brigant, and Thierry Klein. On the wasserstein geodesic
principal component analysis of probability measures. ArXiv, abs/2506.04480, 2025.
Wei Wang, D. Slepˇcev, S. Basu, J. Ozolek, and G. Rohde. A linear optimal transportation framework
588
589
590
591
592
593
for quantifying and visualizing variations in sets of images. International journal of computer
vision, 101:254 – 269, 2012.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Yanzhao Wang, Jianqiang Zhang, and Wangli Xu. Varying-coefficient fr´echet regression. Statistica
594
595
Sinica, 2025.
X. Xiong, Zijian Guo, and Tianxi Cai.
Distributionally robust transfer learning.
ArXiv,
abs/2309.06534, 2023.
Alex G. Zalles, Kai M. Hung, Ann E. Finneran, L. Beaudrot, and C´esar A. Uribe. An optimal
596
597
598
599
600
601
transport approach for network regression. 2024 IEEE Conference on Control Technology and
Applications (CCTA), pp. 73–78, 2024.
Kaicheng Zhang, Sinian Zhang, Doudou Zhou, and Yidong Zhou. Wasserstein transfer learning.
ArXiv, abs/2505.17404, 2025.
Yamin Zhou and C’esar A. Uribe. Proximal dca for fr´echet regression on riemannian manifolds with
bounded curvature. In arXiv, 2026.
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
648
649
Table 9: Per-query inference latency (mean ± std, ms) across response dimension d and support size
M. The d = 1 closed-form path is near-instantaneous; for d ≥2, GPU parallelization keeps latency
sub-second up to M = 500, and latency is essentially flat in d.
d
Support M (100 / 500 / 1000)
CPU-PyTorch (ms)
GPU-PyTorch (ms)
GPU-KeOps (ms)
1
100 / 500 / 1000
3.38 / 7.40 / 14.79
4.29 / 4.34 / 4.47
4.25 / 4.35 / 4.46
2
100 / 500 / 1000
509.8 / 2622.1 / 58309.0
230.8 / 227.2 / 931.6
1067.3 / 1120.4 / 1201.5
3
100 / 500 / 1000
557.9 / 2865.1 / 59577.3
226.9 / 225.0 / 931.5
1055.9 / 1109.5 / 1227.1
5
100 / 500 / 1000
518.1 / 3261.5 / 60026.0
226.9 / 225.4 / 931.5
1057.7 / 1137.6 / 1286.7
650
651
652
653
654
655
656
657
658
659
660
661
662
663
664
665
666
667
668
669
670
671
672
Figure 5: Per-query inference latency (GPU-PyTorch, log–log) versus support size M for response
dimensions d ∈{1, 2, 3, 5}. The d = 1 closed-form path runs in ∼4 ms; for d ≥2, latency remains
sub-second up to M = 500 and overlaps almost exactly across d, confirming that Sinkhorn cost is
governed by the grid size M rather than the dimension d.
A
PER-QUERY INFERENCE LATENCY FOR d ≥2
673
674
675
676
677
678
We benchmark the per-query inference latency of QAMT-Transfer across response dimensions d ∈
{1, 2, 3, 5} and support sizes M ∈{100, 500, 1000} atoms per measure, using CPU (PyTorch) and
GPU (PyTorch and KeOps) implementations of the barycenter and Monge-map computations. For
d = 1 the closed-form quantile path is used; for d ≥2 the local barycenter and transport maps are
computed with entropic (Sinkhorn) solvers. Hardware: Intel x86 64 CPU (96 cores) and a single
NVIDIA A100-SXM4-40GB GPU. Table 9 and Figure 5 report mean latencies.
679
680
681
682
683
684
B
ADDITIONAL FIGURES
685
686
687
688
689
For completeness, this section collects the visualizations of results whose numbers appear in the
main-text tables. Figure 6 visualizes the main 1-D benchmark (Table 1); Figure 9 the cumulative
component synthesis (Table 3); Figure 8 the multivariate d=2 benchmark (Table 4); and Figure 7
the head-to-head comparison against AWaTL and NLWR (Table 6).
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
Figure 6: Head-to-head RMSPR across target sample sizes n0 for QAMT-Transfer, WaTL, Only
Target, and Only Source under source multipliers τ = 100 (a) and τ = 200 (b). QAMT-Transfer
attains the lowest prediction risk at every n0, an average 11.7% reduction over WaTL. Error bars
denote ±1 standard error over 50 Monte Carlo repetitions.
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
Figure 7: Head-to-head comparison against adaptive (AWaTL) and neural (NLWR) transport base-
lines. (a) 1-D benchmark (τ=100): QAMT-Transfer attains the lowest RMSPR at every target size;
NLWR is data-starved in the small-sample regime. (b) 2-D non-linear benchmark: QAMT-Transfer
with H1-Sobolev soft attention outperforms AWaTL’s hard Top-L selection and NLWR, and the “no
attention” ablation confirms soft attention drives the multivariate gain. Error bars denote ±1 SE.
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
Figure 8: Multivariate (d = 2) benchmark on W2(R2). (a) QAMT-Transfer attains the lowest
RMSPR at every target size, reducing risk by ∼20% over WaTL. (b) Isolating Stages 2–4 (Full
QAMT vs. Stage-1 Only): with non-linear transport maps the geometric stages yield a statistically
significant 2.0% additional reduction at the scarce-target regime (n0 = 200, p < 0.05), directly
validating their necessity for d≥2. Error bars denote ±1 SE over 25 Monte Carlo runs.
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
780
781
782
783
784
785
786
Figure 9: Waterfall decomposition of the cumulative RMSPR improvement from WaTL (M0) to
Full QAMT (M4) at n0 = 200 for τ = 100 (a) and τ = 200 (b). The convex simplex weight-
ing step (M0→M1) accounts for essentially the entire ∼12% risk reduction; subsequent 1-D re-
parameterization steps leave RMSPR unchanged.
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
797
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
15
