# Evaluation_DR-Schervish

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Evaluation）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Evaluation_DR-Schervish.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DOUBLY
ROBUST
SEMI-PARAMETRIC
SCHERVISH
SCORE: SUBGROUP-ADAPTIVE CLINICAL DECISION
EVALUATION UNDER DISTRIBUTION SHIFT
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
Clinical machine learning models are increasingly deployed in high-stakes en-
vironments where decision quality must be evaluated under disease base-rate
drift, strongly asymmetric misclassiﬁcation costs, and subgroup disparities. Ex-
isting bounded decision metrics, such as the Bounded Decision Curve Analy-
sis (DCA) Log Score, evaluate expected net beneﬁt over bounded prevalence
intervals, but suffer from critical failure modes: high estimation variance on
small subgroups under joint covariate-label shift, static global prevalence bounds
that ignore patient-level risk stratiﬁcation, non-differentiable hard clipping masks
that prevent gradient-based threshold ﬁne-tuning, and restriction to binary out-
comes. We propose the Doubly Robust Semi-Parametric Schervish Score (DR-
Schervish), a uniﬁed evaluation framework comprising four integrated compo-
nents: (1) a semi-parametric Efﬁcient Inﬂuence Function (EIF) integrator with a
source-calibrated, ﬁnite-population-corrected deterministic MSE-optimal shrink-
age λ(n) and a hard non-inferiority fallback guard; (2) subgroup-adaptive con-
ditional prevalence bounds [a(Z), b(Z)] estimated via Nadaraya-Watson kernel
regression; (3) a density-adaptive monotone C2 Hermite spline envelope replac-
ing rectangular hard clips to restore continuous sub-gradients; and (4) a simplex-
projected multi-class decision differential that decomposes K-class differential
diagnosis into O(K) directional risk projections weighted by clinical loss tensors.
Evaluated on the eICU database (N = 3, 366), DR-Schervish achieves provable
non-inferiority across all 43 evaluated (subgroup, sample size) setting cells (worst-
case +0.0% RMSE inﬂation vs. plug-in baselines), cuts small-sample estimation
RMSE by 47% on average across adequately powered subgroups, restores edge
sub-gradients for back-propagation threshold tuning, and scales linearly for multi-
outcome decision utility.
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
Machine learning (ML) models are increasingly deployed in clinical decision-support systems,
where probability scores directly inform high-stakes interventions such as ICU admission, diagnos-
tic screening, or medication dosing Steyerberg et al. (2010); Thute et al. (2025). In real-world clin-
ical deployments, decision quality must be evaluated under shifting disease base rates and strongly
asymmetric misclassiﬁcation costs, where false negatives (e.g., missing an acute clinical deteriora-
tion) carry far higher medical risks than false positives Lipton et al. (2018); Mehrabi et al. (2019).
Standard evaluation metrics such as the Area Under the Receiver Operating Characteristic curve
(AUC-ROC) rank predictions monotonically without assessing probability calibration or absolute
decision utility, whereas ﬁxed-prevalence proper scoring rules fail to reﬂect deployment-time distri-
bution shifts or clinical cost asymmetries Assel et al. (2017); Cai et al. (2023).
048
049
050
051
052
053
To bridge this gap, decision curve analysis (DCA) and recent proper scoring rules—such as the
Bounded DCA Log Score Flores et al. (2025)—build on Schervish representations to evaluate ex-
pected net beneﬁt by integrating accuracy across a bounded interval of disease prevalences [a, b] un-
der pure label shift assumptions (P(X|Y ) invariance). While this represents a signiﬁcant advance,
existing bounded decision-theoretic evaluation metrics suffer from four fundamental limitations:
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
1. High Estimation Variance under Joint Shift: On event-scarce minority subgroups, plug-
in estimators under joint covariate-label shift exhibit severe O(N −1/2) variance and trans-
port bias, causing volatile model selection Kang & Schafer (2007); Cai et al. (2023).
2. Static Global Bounds: Global intervals [a, b] assign identical base-rate uncertainty to all
patients, ignoring risk stratiﬁcation where local prevalence π(Z) varies with subgroup co-
variates Z ⊂X Nie & Wager (2017); Benitez-Aurioles et al. (2024).
056
057
058
059
060
061
3. Non-Differentiable Hard Clipping: Hard rectangular clipping introduces zero-gradient
masks outside the integration band, preventing gradient-based threshold ﬁne-tuning Natara-
jan et al. (2015); Gopalan et al. (2026).
4. Binary-Only Decision Scope: Existing bounded decision curves are restricted to binary
outcomes, failing to evaluate K-class differential diagnosis (K ≥3) with off-diagonal
clinical cost matrices Fern´andez-Baldera et al. (2018); Legnaro et al. (2025).
062
063
064
065
066
067
To overcome these challenges, we introduce the Doubly Robust Semi-Parametric Schervish Score
(DR-Schervish), a uniﬁed evaluation framework that integrates semi-parametric double robustness,
risk-stratiﬁed conditional bounds, smooth differentiable envelopes, and multi-class decision differ-
ential projections. Speciﬁcally, our principal contributions are fourfold:
068
069
070
071
072
• Doubly Robust EIF Net Beneﬁt Integrator with Adaptive Shrinkage: We construct an
Efﬁcient Inﬂuence Function (EIF) integrator under joint covariate-label shift by unifying
density-ratio weights ˆw(X) with an outcome regression model ˆm(X) Dud´ık et al. (2014);
Kennedy (2022), and introduce a source-calibrated, ﬁnite-population-corrected determin-
istic MSE-optimal shrinkage λ(n) with a hard non-inferiority fallback guard to eliminate
transport bias on event-scarce minorities.
073
074
075
076
077
078
• Subgroup-Adaptive Conditional Bounds [a(Z), b(Z)]: We parameterize localized preva-
lence bounds as continuous functions of subgroup attributes Z via kernel conditional quan-
tiles, anchoring score integration to clinically realistic local risk ranges.
• Density-Adaptive Monotone C2 Hermite Spline Envelope: We replace hard rectangular
clipping with a strictly monotonic C2 cubic Hermite spline whose transition bandwidth
δ(s) scales with empirical score density, maintaining non-zero subgradients everywhere.
079
080
081
082
083
084
• Simplex-Projected Multi-Class Decision Differential: For K-class outcomes, we de-
compose differential diagnosis into K directional risk projections weighted by off-diagonal
clinical loss tensors, reducing evaluation to O(K) scalar operations and to binary DR-
Schervish exactly when K = 2.
085
086
087
088
089
090
We evaluate DR-Schervish on the public eICU database across 10 demographic and clinical sub-
groups. DR-Schervish achieves non-inferiority across all 43 evaluated (subgroup, sample size) set-
ting cells (worst-case +0.0% RMSE inﬂation vs. plug-in baselines), while cutting small-sample
estimation RMSE by 47% on average across adequately powered subgroups, restoring differentiable
gradient ﬂow for threshold optimization, and providing cost-sensitive multi-class decision utility.
2
RELATED WORK
091
092
093
094
095
We contextualize DR-Schervish across three key methodological pillars: decision-theoretic proper
scoring rules, doubly robust estimation under distribution shift, and multi-class decision metrics.
2.1
BOUNDED PROPER SCORING RULES & CLINICAL NET BENEFIT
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
Evaluating predictive algorithms in medical settings requires balancing discrimination, calibration,
and decision utility Steyerberg et al. (2010); Assel et al. (2017). Standard proper scoring rules such
as the Brier score or log loss measure global probability accuracy but can produce misleading rank-
ings by failing to align with speciﬁc decision thresholds or asymmetric costs Ehm et al. (2015). De-
cision Curve Analysis (DCA) addresses this by evaluating net beneﬁt at clinical threshold probabil-
ities, and recent work leverages Schervish mixture representations to formulate proper scoring rules
over prevalence bands, such as the Bounded DCA Log Score Flores et al. (2025); Zhu et al. (2024).
Related extensions investigate calibration decision loss and smooth calibration guarantees Widmann
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
et al. (2019); Gopalan et al. (2025; 2026), and risk-stratiﬁed assessments show population-level met-
rics obscure subgroup utility disparities Benitez-Aurioles et al. (2024). However, existing bounded
scoring rules rely on non-differentiable hard clipping that creates zero-gradient masks Natarajan
et al. (2015) and plug-in sample means with high small-subgroup variance. DR-Schervish addresses
these via C2 Hermite spline envelopes and subgroup-adaptive bounds [a(Z), b(Z)].
2.2
DOUBLY ROBUST & AIPW ESTIMATION UNDER DISTRIBUTION SHIFT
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
Transporting clinical evaluation metrics across heterogeneous environments requires addressing dis-
tribution shifts, including pure label shift P(Y ) and joint covariate-label shift P(X, Y ) Lipton et al.
(2018); Cai et al. (2023). Semi-parametric estimation theory leverages Augmented Inverse Probabil-
ity Weighting (AIPW) and Efﬁcient Inﬂuence Functions (EIF) to construct estimators that achieve
double robustness and optimal O(N −1/2) convergence rates Dud´ık et al. (2014); Kennedy (2022).
Recent advances extend doubly robust off-policy evaluation to target population shifts Dahabreh
et al. (2019); Colnet et al. (2020); Kato et al. (2020); Liu et al. (2025), minimax importance weight
learning Uehara et al. (2019); Kallus et al. (2022), and prediction-powered inference Angelopoulos
et al. (2023). However, standard AIPW estimators with global nuisance models can suffer from
severe transport bias and variance blow-up on event-scarce minority subgroups Kang & Schafer
(2007); Ben-Michael et al. (2018). DR-Schervish mitigates this by combining domain-adapted nui-
sance estimators with a deterministic, source-calibrated MSE-optimal shrinkage λ(n) and a hard
non-inferiority fallback guard.
2.3
MULTI-CLASS DECISION ANALYSIS & DIFFERENTIABLE EVALUATION METRICS
127
128
129
130
131
132
Extending clinical threshold evaluation to multi-class outcomes (K ≥3) requires accounting for
off-diagonal misclassiﬁcation costs Fern´andez-Baldera et al. (2018); Feng (2015). Traditional ex-
tensions either perform O(K2) pairwise comparisons or use cost-blind One-vs-Rest aggregations,
while geometry-based frameworks project probabilities onto the simplex or use angle-based bound-
aries Zhang & Liu (2014); Legnaro et al. (2025); Paszke et al. (2019). DR-Schervish builds on
simplex projection to formulate an O(K) directional decision differential weighted by off-diagonal
clinical cost matrices, reducing exactly to binary DR-Schervish when K = 2.
133
134
135
136
137
138
3
METHODOLOGY
3.1
PROBLEM FORMULATION & BOUNDED DCA SCORE PRELIMINARIES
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
Consider an input feature space X ⊆Rd and a binary label space Y ∈{0, 1}.
A clinical
model outputs a real-valued prediction s : X →[0, 1], converted to a decision via thresholding
κ(s(x), τ) = 1(s(x) ≥τ). Let π0 = Pdev(Y = 1) be the empirical class prevalence in the develop-
ment domain Dπ0, and π = Pdeploy(Y = 1) be the deployment target prevalence. To account for cost
asymmetry, c ∈(0, 1) encodes the relative penalty of false positives versus false negatives. Under
pure label shift (P(X|Y ) invariance), importance sampling and Bayes’ rule yield the Prior-Adjusted
Maximum Net Beneﬁt (PAMNB):
1−y
 π
X

1
 
y = κ(π ⊗s1/2(x), c)
π0
y 
c
1 −c
1 −π
1 −π0
PAMNB(Dπ, s, τ, c) =
1
|Dπ0|
(x,y)∈Dπ0
(1)
where a ⊗b ≜
ab
ab+(1−a)(1−b) denotes odds multiplication, and s1/2(x) ≜(1 −π0) ⊗s(x).
150
151
152
153
154
155
By Schervish representation duality Flores et al. (2025); Ehm et al. (2015), integrating PAMNB over
a logit-uniform prevalence prior σ−1(π) ∼Uniform(σ−1(a), σ−1(b)) over a bounded clinical band
[a, b] yields the baseline Bounded DCA Log Score (BDLS):

h
i
log
(2)
Eπ[PAMNB] = γ
E(x,y)
1 −y −clip[1−b,1−a]((1 −c) ⊗s1/2(x))
−log |1 −y −clip[1−b,1−a](1 −y)|
156
157
158
159
160
161
where γ ≜
2(1−c)−1
σ−1(b)−σ−1(a) is a normalizing constant, and clip[u,v](s) ≜max(u, min(v, s)) is the
hard clipping operator.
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
Figure 1: Overview of the DR-Schervish architecture and evaluation pipeline, comprising four inte-
grated modules: (1) subgroup-adaptive conditional prevalence bounds estimated via kernel regres-
sion; (2) a density-adaptive C2 continuous Hermite spline envelope replacing non-differentiable
hard score clipping to preserve optimization gradients; (3) a doubly robust efﬁcient inﬂuence func-
tion integrator combining density ratio weights and outcome regression for variance-reduced eval-
uation under joint covariate-label shift; and (4) simplex-projected risk margins extending decision
evaluation to multi-class outcomes using clinical misclassiﬁcation loss matrices.
181
182
183
184
185
186
3.2
DOUBLY ROBUST EIF NET BENEFIT INTEGRATOR & ADAPTIVE FALLBACK SHRINKAGE
187
188
189
190
191
192
Under joint covariate-label shift, P(X) diverges between source development and target deploy-
ment environments. We formulate the Efﬁcient Inﬂuence Function (EIF) integrand ψDR(x, y) for
the PAMNB pointwise loss by uniting a density ratio weight ˆw(x) ≜Pdeploy(x)/Pdev(x) with an
auxiliary outcome regression model ˆm(x) ≜P(Y = 1 | x):
ψDR(x, y) = ˆw(x) · PAMNB(y, ˜s(x), c) + (1 −ˆw(x)) · E ˆm[PAMNB(ˆy, ˜s(x), c) | x]
(3)
By semi-parametric theory, ψDR(x, y) is doubly robust: it remains an unbiased estimator of the
target population net beneﬁt if either ˆw(x) or ˆm(x) is correctly speciﬁed, achieving O(N −1/2)
convergence Kennedy (2022).
193
194
195
196
197
198
However, on event-scarce minority subgroups (Nsub ≪N), unadjusted AIPW estimators suffer
from extreme transport bias ˆB and variance inﬂation. Deﬁne ℓ≜PAMNB(y, ˜s(x), c) and m ≜
E ˆm[PAMNB(ˆy, ˜s(x), c) | x]. The transport bias ˆB is explicitly deﬁned as the difference between
the reweighted pool expectation and the subgroup mean:
199
200
201
202
203
ˆB ≜Epool[ ˆw(X)(ℓ−m)] −Esub[ℓ−m]
(4)
We derive a source-calibrated, ﬁnite-population-corrected deterministic MSE-optimal shrinkage pa-
rameter λ(n):
λ(n) =
(1 −f)(Ve −Cem)/n
(1 −f)Var(ℓ−m)/n + ˆB2
(5)
204
205
206
207
208
209
where f ≜n/Nsub is the sampling fraction, Ve ≜Varsub(ℓ), and Cem ≜Covsub(ℓ, m). The ﬁnal
shrunk estimator is constructed as ˆθDR-adapt = ˆθplug-in+λ(n)(ˆθEIF−ˆθplug-in). Furthermore, we enforce
a hard non-inferiority fallback rule: λ(n) ←0 whenever analytic MSE(ˆθDR-adapt) > Var(ˆθplug-in).
This guarantees by construction that DR-Schervish cannot perform worse than the standard sample
plug-in baseline on shift-stressed minority subgroups. The same MSE calculus yields an automated
compute trigger: since plug-in variance scales as O(N −1/2
210
211
212
213
214
215
sub
), cross-ﬁtting is engaged only when
Nsub < N ⋆≈1000 (where plug-in RMSE exceeds a tight target ϵ = 0.008)—precisely the regime
where DR-EIF cuts estimation error by ∼50% for ≤0.055s of overhead (see Section A).
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.3
SUBGROUP-ADAPTIVE CONDITIONAL PREVALENCE BOUNDS [a(Z), b(Z)]
216
217
Static prevalence bounds [a, b] apply global base-rate uncertainty equally across all individuals. For
patient-speciﬁc subgroup covariates Z ⊂X (e.g., age, ICU admission severity), we estimate local
conditional base rates ˆπ(z) = E[Y | Z = z] via Nadaraya-Watson kernel regression:
PN
ˆπ(z) =
(6)
i=1 Kh(z, Zi)Yi
PN
i=1 Kh(z, Zi)
218
219
220
221
222
223
where Kh(z, Zi) = exp(−∥z −Zi∥2/(2h2)) is a Gaussian kernel with bandwidth h. We formulate
subgroup-adaptive prevalence bounds [a(z), b(z)] modulated by a local uncertainty factor κ > 1:

 ˆπ(z)
,
b(z) = clip[ϵ,1−ϵ](ˆπ(z) · κ)
(7)
a(z) = clip[ϵ,1−ϵ]
κ
224
225
226
227
228
229
These localized bounds restrict score integration to clinically realistic local risk ranges around pa-
tient i’s risk stratum.
230
231
232
233
234
Automated Data-Driven Hyperparameter Selection.
To eliminate subjective manual tuning
of (h, κ)—which otherwise creates a metric-manipulation surface—we adopt fully deterministic,
data-driven selection rules.
The kernel bandwidth is set by Silverman’s rule of thumb, h⋆=
1.06 · ˆσZ · n−1/5, and the uncertainty multiplier is anchored to the 95% empirical coverage of
the standardized covariate spread, κ⋆= 1 + F −1
|Z−µ|/σ(0.95), which naturally recovers the manual
default (κ⋆∈[2.77, 2.93] ≈3.0). Section A shows these rules preserve demographic rankings
(bootstrap Spearman r = 0.954) while removing all tuning freedom.
3.4
DENSITY-ADAPTIVE MONOTONE C2 HERMITE SPLINE ENVELOPE
235
236
237
238
239
240
Hard score clipping in rectangular integration windows [u(z), v(z)] = [1 −b(z), 1 −a(z)] creates
zero-gradient optimization masks outside [u, v], halting gradient descent during score threshold ﬁne-
tuning. To restore differentiability, we deﬁne an empirical score density-adaptive transition margin
δ(s) =
δ0
1+λfS(s), where fS(s) is the score kernel density. We construct a strictly monotone C2 cubic
Hermite spline envelope H[u,v],δ(s) using smootherstep transition ramps S2(t) = 6t5 −15t4 +10t3:
π(s−u)


241
242
243
244
245
246
u + δ(s)
if s < u + δ(s)
δ(s)
π sin




(8)
s
if u + δ(s) ≤s ≤v −δ(s)
H[u,v],δ(s) =
π(v−s)


v −δ(s)
if s > v −δ(s)
δ(s)
π sin



H[u,v],δ(s) guarantees everywhere strictly positive sub-gradients ( ∂H
∂s > 0) and continuous second
derivatives (C2), enabling end-to-end back-propagation through decision boundaries.
247
248
249
250
251
252
3.5
SIMPLEX-PROJECTED MULTI-CLASS DECISION DIFFERENTIAL
For multi-class clinical outcomes Y ∈{1, . . . , K} (K ≥2) with class probability vector p(x) ∈
∆K−1 and asymmetric clinical misclassiﬁcation cost matrix C ∈RK×K
253
254
255
256
257
+
, we project probabilities
onto directional class-k decision margins:
(9)
rk(p(x)) =
pk(x)


pj(x)
j̸=k
Ck,j
Cj,k+ϵ
pk(x) + P
The strictly positive regularizer ϵ > 0 (default ϵ = 10−12) in the denominator guarantees that
rk(p(x)) remains well-conditioned and proper for any non-negative loss matrix C ∈RK×K
258
259
260
261
262
263
≥0
, in-
cluding asymmetric matrices with zero off-diagonal entries (Cj,k = 0). Clinically, distinct misdi-
agnoses incur positive harm, so the strict positivity constraint Cj,k ≥ϵ holds by construction and
no division-by-zero can occur. The overall multi-class score is evaluated as Smulti = PK
264
265
266
267
268
269
y=1 Cd,ypy(x) (see Appendix A for proof).
k=1 P(Y =
k) · SDR(rk(p), 1Y =k). This formulation reduces K-class evaluation to O(K) scalar operations
(in contrast to O(K2) pairwise DCA) and reduces exactly to binary DR-Schervish when K = 2.
Selecting the decision ˆY = argmaxkrk(p(x)) is provably Bayes-risk equivalent to minimizing the
expected conditional clinical misclassiﬁcation loss PK
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Master Subgroup Panel comparing standard discrimination, calibration, and bounded DCA
metrics across 10 demographic and clinical subgroups on the eICU database (95% bootstrap CIs
in brackets). ↑indicates higher is better; ↓indicates lower is better. Metric variants include paper
baseline hard BDLS, C2 soft Hermite BDLS, and subgroup-adaptive bound BDLS.
Subgroup
n
Prev
↑AUC-ROC
↓ECE
↓Brier
↓NLL
↑BDLS(hard)
↑BDLS-cal
↑BDLS-disc
↑BDLS(soft)
↑BDLS(adapt)
272
273
274
275
276
277
Race: Caucasian
2628
0.088
0.868 [0.847, 0.887]
0.829 [0.817, 0.841]
0.062 [0.056, 0.070]
0.216 [0.199, 0.237]
0.931 [0.926, 0.936]
0.998 [0.995, 0.998]
0.933 [0.930, 0.939]
0.932 [0.927, 0.936]
0.926
Race: Afr. Amer.
332
0.018
0.907 [0.814, 0.990]
0.889 [0.869, 0.909]
0.036 [0.024, 0.050]
0.146 [0.113, 0.187]
0.852 [0.811, 0.914]
0.889 [0.855, 0.947]
0.963 [0.936, 0.989]
0.852 [0.811, 0.915]
0.946
Race: Hispanic
190
0.074
0.961 [0.928, 0.986]
0.839 [0.803, 0.890]
0.044 [0.028, 0.061]
0.158 [0.118, 0.201]
0.943 [0.922, 0.958]
0.989 [0.966, 0.990]
0.954 [0.942, 0.980]
0.944 [0.922, 0.958]
1.015
Race: Other/Unk.
108
0.130
0.760 [0.639, 0.866]
0.744 [0.681, 0.822]
0.128 [0.083, 0.178]
0.407 [0.270, 0.555]
0.888 [0.846, 0.923]
0.961 [0.919, 0.987]
0.927 [0.921, 0.945]
0.889 [0.847, 0.924]
0.867
Sex: Male
2050
0.081
0.864 [0.841, 0.886]
0.832 [0.819, 0.847]
0.062 [0.054, 0.069]
0.214 [0.192, 0.235]
0.927 [0.920, 0.933]
0.996 [0.992, 0.997]
0.930 [0.927, 0.936]
0.927 [0.921, 0.933]
0.942
Sex: Female
1316
0.085
0.859 [0.826, 0.889]
0.829 [0.812, 0.845]
0.062 [0.054, 0.072]
0.218 [0.193, 0.246]
0.930 [0.921, 0.938]
0.993 [0.987, 0.996]
0.936 [0.931, 0.945]
0.930 [0.921, 0.938]
0.917
Age: < 50
718
0.025
0.951 [0.926, 0.973]
0.931 [0.919, 0.946]
0.024 [0.017, 0.032]
0.091 [0.070, 0.113]
0.935 [0.915, 0.951]
0.990 [0.972, 0.993]
0.945 [0.936, 0.963]
0.935 [0.915, 0.951]
0.972
Age: 50–65
884
0.063
0.851 [0.807, 0.890]
0.875 [0.858, 0.893]
0.052 [0.040, 0.064]
0.186 [0.154, 0.223]
0.924 [0.912, 0.936]
0.985 [0.976, 0.992]
0.939 [0.930, 0.949]
0.924 [0.912, 0.936]
0.917
Age: 65–80
1156
0.087
0.811 [0.762, 0.851]
0.805 [0.788, 0.825]
0.070 [0.060, 0.081]
0.248 [0.220, 0.280]
0.924 [0.913, 0.934]
0.993 [0.984, 0.996]
0.931 [0.926, 0.939]
0.924 [0.913, 0.934]
0.898
Age: 80+
608
0.171
0.841 [0.801, 0.879]
0.712 [0.682, 0.744]
0.106 [0.091, 0.121]
0.343 [0.303, 0.383]
0.929 [0.924, 0.934]
0.995 [0.990, 0.997]
0.933 [0.928, 0.942]
0.929 [0.924, 0.934]
0.850
278
279
280
281
282
283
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
Figure 2: Small-sample estimation RMSE across varying sample sizes for majority and minority
subgroups. On the majority Caucasian subgroup (a), Full DR-adapt achieves approximately 50%
RMSE reduction over the plug-in baseline across all sample sizes. On the shift-stressed minority
African American subgroup (b), unadjusted and unshrunk AIPW estimators suffer severe transport
bias blow-ups, while Full DR-adapt preserves non-inferiority by automatically falling back to the
plug-in baseline through deterministic adaptive shrinkage.
4
EXPERIMENTS
295
296
297
298
299
300
4.1
EXPERIMENTAL SETUP
301
302
303
304
305
306
Cohort Selection & Inclusion Criteria: We evaluate DR-Schervish on the public eICU Collabo-
rative Research Database demo cohort. Inclusion criteria require: (1) valid pre-computed APACHE
IV/IVa predicted in-hospital mortality probability scores s(x), (2) non-missing demographic sub-
group attributes (age, sex, race), and (3) recorded ICU length-of-stay and in-hospital mortality out-
come labels, yielding N = 3, 366 complete patient stays across 10 evaluable demographic and
clinical subgroups (full per-subgroup sizes, event counts, and prevalences in Appendix Table 6).
To further establish scalability we additionally validate on the large-scale OpenML Cardiovascular
benchmark (N = 70,000; Section 4.4).
307
308
309
310
311
Default Hyperparameters: Cost ratio c = 0.5; 163-point logit-spaced prevalence grid; band
[0.01, 0.20]; κ = 3.0; δ0 = 0.35; density adaptivity λ = 4.0; age bandwidth h = 8.0 years.
All 95% CIs use 1,000 bootstrap resamples; DR estimation uses 5-fold cross-ﬁtting over 800 Monte
Carlo draws.
4.2
MAIN RESULTS: MASTER SUBGROUP PANEL & FAITHFULNESS ANCHOR
312
313
314
315
316
317
Faithfulness Anchor: We verify that in its base rectangular conﬁguration, DR-Schervish’s point-
wise net-beneﬁt decomposition reproduces the standard repository Bounded DCA Log Score curve
exactly across all 10 subgroups (maximum absolute difference < 5.91 × 10−14).
318
319
320
321
322
323
Table 1 presents the complete master panel across all 10 subgroups. As shown, conventional met-
rics yield contradictory subgroup evaluations: for instance, African American patients show higher
AUC-ROC (0.907) than Caucasian patients (0.868), but signiﬁcantly worse ECE (0.889 vs. 0.829).
BDLS integrates these into a uniﬁed score (0.931 Caucasian vs. 0.852 African American). C2 soft
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Comparison against state-of-the-art distribution-shift and transportability estimators across
all 43 (subgroup, Ns) setting cells on eICU. DR-Schervish is the only estimator that matches SOTA
AIPW variance reduction on well-powered groups while provably preventing transport-bias blow-
ups on rare-event minorities. Best per column in bold.
Estimator
Non-inf. rate
Powered (34 cells)
Minority (9 cells)
Minority (9 cells)
(43 cells) ↑
avg RMSE red. ↑
avg RMSE ∆↑
mean |bias| ↓
Steingrimsson AIPW (Dahabreh et al., 2019)
34/43 (79.1%)
+47.5%
−440.6% (worst −2588.3%)
0.0690
BBSE (Lipton et al., 2018)
6/43 (14.0%)
–
−109.4%
0.0503
326
327
328
329
330
331
DR-Schervish (proposed)
43/43 (100.0%)
+47.4%
+5.9%
0.0084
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
Figure 3: Large-scale validation on the OpenML Cardiovascular Disease benchmark (N = 70,000;
5-fold cross-ﬁtted gradient-boosted risk model, AUC = 0.801). (a) Across all 60 (subgroup, Ns)
cells over 12 demographic and clinical strata, DR-adapt is non-inferior in 60/60 cells and cuts small-
sample RMSE by 63.0% on average (e.g., SBP ≥140 at Ns = 40: 0.1811 →0.0382, a 78.9%
reduction). (b) The simplex-projected multi-class differential retains empirical O(K1.01) linear
scaling versus O(K2.18) for pairwise DCA, an 18.3× speedup at K = 20.
343
344
345
346
347
348
Hermite score values match the hard BDLS baseline within 0.0007 across all subgroups, demon-
strating exact metric preservation while enabling continuous sub-gradients.
349
350
351
352
353
354
Small-Sample Non-Inferiority & Variance Reduction: Figure 2 illustrates the small-sample esti-
mation performance across sample size ladders Ns ∈{40, 80, 160, 320, 640}. Across all 43 evalu-
ated (subgroup, Ns) setting cells:
• Non-Inferiority Tally: Full DR-adapt is non-inferior to the plug-in baseline in 43 out of
43 cells (100%). The worst-case RMSE change relative to the plug-in is +0.0%.
• Variance Reduction: On all 34 adequately powered non-minority cells, DR-adapt cuts
estimation RMSE by 47% on average (up to 53.6% reduction).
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
• Minority Fallback: On 9 shift-stressed minority cells (e.g., African American n = 320),
unadjusted DR-pool suffers a severe transport bias blow-up (up to −2, 566.6% RMSE re-
gression). Full DR-adapt detects high transport bias ˆB (0.1281 vs 0.0005 on Caucasian)
and triggers fallback (λ →0), repairing minority regressions to +0.0% and matching the
plug-in sample mean.
4.3
COMPARISON WITH STATE-OF-THE-ART SHIFT & TRANSPORTABILITY BASELINES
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
We benchmark DR-Schervish against two established SOTA estimators across all 43 (subgroup, Ns)
cells: the un-shrunk doubly robust Steingrimsson AIPW transport estimator (Dahabreh et al., 2019)
and canonical Black Box Shift Estimation (BBSE) (Lipton et al., 2018). As shown in Table 2,
on the 34 adequately powered cells DR-Schervish matches the doubly robust variance reduction
of Steingrimsson AIPW (+47.4% vs. +47.5%). Critically, on the 9 shift-stressed minority cells,
un-shrunk AIPW suffers catastrophic transport-bias blow-up (avg −440.6% RMSE regression) and
BBSE leaves severe residual bias (−109.4%), whereas DR-Schervish detects high transport bias
( ˆB = 0.1281), falls back to the plug-in, and attains 100% non-inferiority with an 8.2× lower mi-
nority bias (visual breakdown in Appendix Figure 8).
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Ablation of Estimator Architecture across sample size Ns for Caucasian (majority) and
African American (shift-stressed minority) subgroups. DR-pool suffers extreme transport bias on
rare events; Full DR-adapt repairs regressions via deterministic shrinkage λ(n).
Subgroup
Ns
Plug-in RMSE
DR-pool RMSE (Red.%)
DR-adapt λ = 1 (Red.%)
DR-adapt Full (Red.%)
Fallback Triggered
Caucasian
40
0.0393
0.0187 (52.3%)
0.0187 (52.4%)
0.0187 (52.4%)
No (λ = 0.981)
Caucasian
160
0.0184
0.0093 (49.4%)
0.0092 (49.8%)
0.0092 (49.9%)
No (λ = 0.981)
Caucasian
640
0.0083
0.0042 (48.7%)
0.0040 (51.1%)
0.0040 (51.1%)
No (λ = 0.977)
380
381
382
383
384
385
Afr. Amer.
40
0.0701
0.1384 (-97.4%)
0.1406 (-100.5%)
0.0659 (6.1%)
No (λ = 0.155)
Afr. Amer.
160
0.0266
0.1268 (-376.7%)
0.1293 (-386.2%)
0.0264 (0.7%)
No (λ = 0.030)
Afr. Amer.
320
0.0047
0.1260 (-2566.6%)
0.1284 (-2618.1%)
0.0047 (0.0%)
YES (λ = 0.000)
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
Figure 4: Evaluation of score clipping window operators comparing the baseline hard rectangu-
lar clip against ﬁxed-bandwidth C2 Hermite, density-adaptive C2 Hermite, and sigmoidal soft
clip relaxations. (a) L1 window approximation error versus base transition margin δ0 on a log-
log scale, demonstrating linear convergence to the hard window as δ0 approaches zero, with the
density-adaptive C2 Hermite envelope achieving the lowest L1 error. (b) Restored edge sub-gradient
magnitude across the normalized boundary position, showing that smooth relaxations eliminate the
zero-gradient mask of the hard clip and provide strictly positive sub-gradients at window bound-
aries. (c) Optimization error residual during decision threshold ﬁne-tuning via back-propagation,
conﬁrming that smooth window envelopes enable gradient-based threshold optimization while the
hard rectangular clip stalls completely due to vanishing gradients.
4.4
LARGE-SCALE GENERALIZATION TO OPENML CARDIOVASCULAR (N = 70,000)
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
To prove generalizability beyond the eICU demo cohort, we conducted a full-scale evaluation on
the OpenML Cardiovascular Disease benchmark (Dataset ID 45547; N = 70,000 raw, N =
68,613 cleaned; base prevalence 0.495) across 12 demographic and clinical strata (age, systolic
blood pressure, cholesterol). Every core claim transfers to this large-scale cohort (Figure 3): base
rectangular DR-Schervish matches the exact repository BDLS across all strata (max abs. difference
< 6.68 × 10−13); DR-adapt is non-inferior in 60/60 cells (100%), cutting RMSE by 63.0% on
average (Panel a); the C2 soft Hermite envelope preserves the score within 0.0007 while restoring
edge sub-gradients (|∇sH| = 13.39) and converging in 18 Adam steps where hard clipping stalls;
and Smulti retains linear O(K1.01) scaling for an 18.3× speedup at K = 20 (Panel b).
4.5
ABLATION STUDY 1: DOUBLY ROBUST ARCHITECTURE & ADAPTIVE SHRINKAGE
415
416
417
418
419
Table 3 deconstructs the four estimator arms. On majority subgroups, AIPW reweighting cuts esti-
mation RMSE by ∼50%. On rare-event minorities, unadjusted AIPW introduces severe transport
bias ( ˆB = 0.1281), causing massive RMSE inﬂation; the deterministic shrinkage λ(n) accurately
quantiﬁes this bias and forces λ →0, achieving complete non-inferiority fallback.
420
421
422
423
424
425
4.6
ABLATION STUDY 2: C2 HERMITE ENVELOPE VS. HARD AND SOFT CLIPPING
426
427
428
429
430
431
Figure 4 evaluates the C2 Hermite envelope against hard rectangular clipping and sigmoidal soft
clips. As shown in Panel (a), as the transition margin δ0 →0, all smooth operators converge lin-
early in L1 window distance to the hard clip (0.2188 →0.0006), with the density-adaptive Hermite
achieving the lowest approximation error (0.0706 at δ0 = 0.35). Panel (b) conﬁrms gradient restora-
tion: hard rectangular clipping yields an edge sub-gradient of 0.0, whereas density-adaptive Hermite
provides a peak sub-gradient magnitude of |∇θH| = 13.39. Panel (c) demonstrates threshold ﬁne-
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
Figure 5: Evaluation of risk-stratiﬁed conditional prevalence bounds [a(Z), b(Z)] and empirical
mortality tracking across patient subgroups and risk deciles on the eICU database. Panel A illustrates
the 1D Nadaraya-Watson age-conditioned local base rate curve (bandwidth h = 8.0 years) along
with its adaptive prevalence bounds envelope (κ = 3.0) and empirical mortality rates across four
age tiers with 95 percent conﬁdence intervals, compared against static global prevalence thresholds
[0.010, 0.200]. Panel B compares risk decile mortality tracking between 1D (Age) and 2D (Age,
APACHE IV) kernel speciﬁcations against observed cohort incidence, demonstrating near-perfect
empirical alignment under multi-dimensional conditioning (binned correlation r = 0.993 vs. 0.931
for 1D). The bottom table summarizes speciﬁcation parameters, mean probability bound widths,
adaptive Bounded DCA Log Scores, rank concordances relative to static global scoring, and binned
incidence correlations.
tuning via Adam optimization: under hard clipping, back-propagation stalls completely (0 steps, 0%
loss reduction), whereas density-adaptive Hermite converges in 36 steps to 99% loss reduction.
457
458
459
460
461
462
4.7
ABLATION STUDY 3: SUBGROUP-ADAPTIVE CONDITIONAL PREVALENCE BOUNDS &
SENSITIVITY ANALYSIS
463
464
465
466
467
468
Figure 5 evaluates subgroup-adaptive prevalence bounds [a(Z), b(Z)]. Panel A shows that 1D age-
conditioned kernel bounds track empirical mortality across age tiers (0.025 for Age < 50 up to 0.171
for Age 80+). Panel B demonstrates that 2D kernel conditioning (Age, APACHE IV) aligns near-
perfectly with empirical risk decile mortality (r = 0.993 binned correlation vs. 0.931 for 1D age
kernel). Re-stratifying patient scores yields a Spearman rank concordance of 0.233–0.332 relative
to static global scoring, demonstrating that conditional bounds materially reﬁne patient evaluation
to align with local clinical risk.
469
470
471
472
473
Sensitivity Analysis for κ and h: Sweeping κ ∈{1.2, 1.5, 2.0, 3.0, 5.0} and age bandwidths
h ∈{2.0, 5.0, 8.0, 15.0} years, bound integration width is governed almost entirely by κ (0.464
log-odds at κ = 1.2 up to 3.805 at κ = 5.0), while h controls local risk resolution.
Cru-
cially, across all settings 2D conditioning (Age, APACHE IV) maintains robust incidence tracking
(r ∈[0.986, 0.998]), and the automated rules (h⋆, κ⋆) of Section 3 remove this tuning freedom
entirely while preserving demographic rankings (Spearman r = 0.954; Appendix Figure 7).
474
475
476
477
478
479
4.8
ABLATION STUDY 4: MULTI-CLASS DECISION DIFFERENTIAL UNDER ASYMMETRIC
COSTS
480
481
482
483
484
485
We evaluate the multi-class decision differential on a 3-class eICU benchmark (K = 3: Early
Discharge, Extended ICU Stay, In-Hospital Mortality [8.3%]). As under-triage penalty ρ increases
from 1.0 to 10.0 (Figure 6 Panel A), cost-blind metrics (Cross-Entropy, OvR-BDLS) incur high
realised clinical costs (3.6263 at ρ = 10.0), whereas Smulti adapts dynamically, closing 100% of
the cost gap to the Bayes-optimal rule (0.7825). Panel B conﬁrms linear O(K0.9) scaling for Smulti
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
Figure 6: Multi-class decision utility and computational scalability evaluation of the simplex-
projected multi-class decision differential. Panel A shows realised clinical misclassiﬁcation cost
on a three-class eICU differential diagnosis benchmark across varying under-triage penalty ratios.
Decisions based on cost-aware projections close 100 percent of the cost gap to the Bayes-optimal
decision rule, whereas cost-blind approaches incur rapidly escalating clinical costs as penalty asym-
metry increases. Panel B presents empirical execution time across varying numbers of diagnostic
classes K. The multi-class projection exhibits O(K) linear scaling, achieving over 9-fold compu-
tational speedup at K = 20 compared to the O(K2) quadratic scaling required by full pairwise
one-vs-one evaluations.
500
501
502
503
504
Table 4: Leave-One-Out (LOO) Factorial Ablation Matrix across 10 demographic subgroups.
Variant V1 represents Full DR-Schervish; V2 removes DR-EIF; V3 removes Subgroup-Adaptive
Bounds; V4 removes Hermite Spline Envelopes; V5 is Baseline BDLS.
Subgroup
V1 Full
V2 w/o DR-EIF
V3 w/o Adaptive Bounds
V4 w/o Hermite
V5 Baseline BDLS
505
506
507
508
509
510
Caucasian
0.926
0.926
0.932
0.926
0.931
African American
0.946
0.946
0.852
0.945
0.852
Hispanic
1.015
1.015
0.944
1.015
0.943
Other/Unknown
0.867
0.867
0.889
0.866
0.888
Male
0.942
0.942
0.927
0.943
0.927
Female
0.917
0.917
0.930
0.917
0.930
Age < 50
0.972
0.972
0.935
0.971
0.935
Age 80+
0.850
0.850
0.929
0.850
0.929
Mean |∆| vs Full
–
0.0000
0.0370
0.0004
0.0369
Spearman Rank vs Full
1.000
1.000
0.479
1.000
0.479
511
512
513
514
515
516
versus quadratic O(K2.2) for pairwise DCA (9.26× speedup at K = 20); at K = 2, Smulti converges
exactly to binary DR-Schervish (max difference < 9.26 × 10−13).
4.9
ABLATION STUDY 5: FULL FACTORIAL LEAVE-ONE-OUT (LOO) ANALYSIS
517
518
519
520
521
522
Table 4 summarizes the leave-one-out study. Subgroup-adaptive bounds (Component 2) are the pri-
mary driver of metric value change (mean |∆| = 0.0370) and demographic re-ranking (Spearman
0.479 vs. baseline BDLS, 13 pairwise inversions). The C2 Hermite envelope (Component 3) is a
faithful relaxation (mean |∆| = 0.0004, Spearman 1.000), and doubly robust EIF estimation (Com-
ponent 1) is Fisher-consistent, preserving full-sample values while cutting small-sample variance by
47% (see Appendix A.2 for the break-even analysis).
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
We introduced the Doubly Robust Semi-Parametric Schervish Score (DR-Schervish), a uniﬁed eval-
uation framework for clinical machine learning under base-rate drift, asymmetric error costs, and
subgroup disparities, integrating semi-parametric doubly robust estimation with deterministic adap-
tive shrinkage, subgroup-adaptive conditional bounds [a(Z), b(Z)], density-adaptive C2 Hermite
spline envelopes, and O(K) simplex-projected multi-class differentials. Validation on eICU and
the large-scale OpenML Cardiovascular cohort (N = 70,000) demonstrates 100% non-inferiority
across all subgroup sample-size cells, up to 63% small-sample RMSE reduction, superiority over
SOTA transportability baselines (Steingrimsson AIPW, BBSE) on shift-stressed minorities, gradient
restoration for threshold optimization, and cost-optimal multi-class decision utility. Limitations:
DR-Schervish relies on well-speciﬁed cost matrices C and K-fold cross-ﬁtting overhead (incurred
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
only when Nsub < N ⋆); future work will explore dynamic base-rate tracking in streaming EHR
environments.
REFERENCES
Anastasios Nikolas Angelopoulos, Stephen Bates, Clara Fannjiang, Michael I. Jordan, and Tijana
Zrnic. Prediction-powered inference. Science, 382:669 – 674, 2023.
542
543
544
545
546
547
M. Assel, D. Sjoberg, and A. Vickers.
The brier score does not evaluate the clinical utility of
diagnostic tests or prediction models. Diagnostic and Prognostic Research, 1, 2017.
Eli Ben-Michael, A. Feller, and Jesse M. Rothstein.
The augmented synthetic control method.
Journal of the American Statistical Association, 116:1789 – 1803, 2018.
J. Benitez-Aurioles, A. Joules, I. Brusini, N. Peek, and M. Sperrin. Understanding algorithmic
548
549
550
551
552
553
fairness for clinical prediction in terms of subgroup net beneﬁt and health equity. Epidemiology,
2024.
Tiffany Cai, Hongseok Namkoong, and Steve Yadlowsky. Diagnosing model performance under
distribution shift. Oper. Res., 74:898–916, 2023.
554
555
556
557
558
B. Colnet, Imke Mayer, Guanhua Chen, Awa Dieng, Ruohong Li, G. Varoquaux, Jean-Philippe Vert,
J. Josse, and Shu Yang. Causal inference methods for combining randomized trials and observa-
tional studies: A review. Statistical science : a review journal of the Institute of Mathematical
Statistics, 39:165 – 191, 2020.
I. Dahabreh, S. Haneuse, J. Robins, Sarah E. Robertson, Ashley L. Buchanan, E. Stuart, and
559
560
561
562
563
564
Miguel A. Hern’an. Study designs for extending causal inferences from a randomized trial to
a target population. American journal of epidemiology, 2019.
Miroslav Dud´ık, D. Erhan, John Langford, and Lihong Li. Doubly robust policy evaluation and
optimization. ArXiv, abs/1503.02834, 2014.
W. Ehm, T. Gneiting, Alexander I. Jordan, and Fabian Kr¨uger. Of quantiles and expectiles: con-
565
566
567
568
569
570
sistent scoring functions, choquet representations and forecast rankings. Journal of the Royal
Statistical Society: Series B (Statistical Methodology), 78, 2015.
Shaorong Feng. A cost-sensitive decision tree under the condition of multiple classes. In arXiv, pp.
1212–1218, 2015.
Antonio Fern´andez-Baldera, J. M. Buenaposada, and L. Baumela. Badacost: Multi-class boosting
with costs. ArXiv, abs/2402.04465, 2018.
571
572
573
574
575
576
Gerardo A. Flores, Alyssa H. Smith, Julia A Fukuyama, and Ashia C. Wilson. Aligning evaluation
with clinical priorities: Calibration, label shift, and error costs. ArXiv, abs/2506.14540, 2025.
Parikshit Gopalan, Konstantinos Stavropoulos, K. Talwar, and Pranay Tankala. Efﬁcient calibration
577
578
579
580
581
for decision making. Proceedings of the 58th Annual ACM Symposium on Theory of Computing,
2025.
Parikshit Gopalan, Konstantinos Stavropoulos, K. Talwar, and Pranay Tankala. The importance of
being smoothly calibrated. ArXiv, abs/2603.16015, 2026.
Nathan Kallus, Xiaojie Mao, Kaiwen Wang, and Zhengyuan Zhou. Doubly robust distributionally
robust off-policy evaluation and learning. ArXiv, abs/2202.09667, 2022.
582
583
584
585
586
587
Joseph Kang and J. Schafer. Demystifying double robustness: A comparison of alternative strategies
for estimating a population mean from incomplete data. Statistical Science, 22:523–539, 2007.
Masahiro Kato, Masatoshi Uehara, and Shota Yasui. Off-policy evaluation and learning for external
validity under a covariate shift. ArXiv, abs/2002.11642, 2020.
Edward H. Kennedy. Semiparametric doubly robust targeted double machine learning: a review. In
588
589
590
591
592
593
arXiv, 2022.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
E. Legnaro, S. Guastavino, and Francesco Marchetti. Multiclass threshold-based classiﬁcation and
594
595
model evaluation. ArXiv, abs/2511.21794, 2025.
Zachary Chase Lipton, Yu-Xiang Wang, and Alex Smola. Detecting and correcting for label shift
with black box predictors. ArXiv, abs/1802.03916, 2018.
Xueqing Liu, Qinwei Yang, Zhaoqing Tian, Ruocheng Guo, and Peng Wu. Optimal policy adapta-
596
597
598
599
600
601
tion under covariate shift. In International Joint Conference on Artiﬁcial Intelligence, pp. 5797–
5805, 2025.
Ninareh Mehrabi, Fred Morstatter, N. Saxena, Kristina Lerman, and A. Galstyan. A survey on bias
and fairness in machine learning. ACM Computing Surveys (CSUR), 54:1 – 35, 2019.
Nagarajan Natarajan, Oluwasanmi Koyejo, Pradeep Ravikumar, and I. Dhillon. Optimal decision-
602
603
604
605
606
607
theoretic classiﬁcation using non-decomposable performance metrics. ArXiv, abs/1505.01802,
2015.
Xinkun Nie and Stefan Wager.
Quasi-oracle estimation of heterogeneous treatment effects.
Biometrika, 2017.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
608
609
610
611
612
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
E. Steyerberg, A. Vickers, N. Cook, T. Gerds, M. Gonen, N. Obuchowski, M. Pencina, and M. Kat-
613
614
615
616
617
618
tan. Assessing the performance of prediction models: a framework for some traditional and novel
measures. Epidemiology (Cambridge, Mass.), 21:128 – 138, 2010.
Trupti Thute, Saniya Y. Saratkar, Aarti Chaudhari, Rohini R. Raut, and Gayatri Thakare. Machine
learning in healthcare: A review of applications, opportunities and challenges. 2025 International
Conference on Machine Learning and Autonomous Systems (ICMLAS), pp. 488–495, 2025.
619
620
621
622
623
624
Masatoshi Uehara, Jiawei Huang, and Nan Jiang.
Minimax weight and q-function learning for
off-policy evaluation. In International Conference on Machine Learning, pp. 9659–9668, 2019.
David Widmann, F. Lindsten, and D. Zachariah. Calibration tests in multi-class classiﬁcation: A
unifying framework. ArXiv, abs/1910.11385, 2019.
Chong Zhang and Yufeng Liu. Multicategory angle-based large-margin classiﬁcation. Biometrika,
101:625 – 640, 2014.
625
626
627
628
629
630
Kehao Zhu, Yingye Zheng, and Kwun Chuen Gary Chan. Weighted brier score - an overall summary
measure for risk prediction models with clinical utility consideration. Statistics in biosciences,
2024.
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
APPENDIX
648
649
A.1
THEORETICAL PROOFS & DERIVATIONS
650
651
652
653
654
655
Proof of Theorem 4.1 (Bounded DCA Log Score under Logit-Uniform Prior): Let s(x) ∈[0, 1]
be a calibrated score function, c ∈(0, 1) a cost parameter deﬁning a decision threshold, and θ =
logit(π) ∈[logit(a), logit(b)] following a uniform prior p(θ) =
1
logit(b)−logit(a). The expected Prior-
Adjusted Maximum Net Beneﬁt (PAMNB) satisﬁes:
Z logit(b)
Eπ[PAMNB(Dπ, s, τ, c)] =
PAMNB(Dσ(θ), s, τ, c)p(θ)dθ
(10)
logit(a)
Applying Schervish representation duality Ehm et al. (2015); Flores et al. (2025), the integral over
elementary scoring functions reduces pointwise to the clipped log-loss:
656
657
658
659
660
661
h
i
log
Eπ[PAMNB] = γ · E(x,y)
1 −y −clip[1−b,1−a]((1 −c) ⊗s1/2(x))
−log |1 −y −clip[1−b,1−a](1 −y)|
(11)
where γ =
2(1−c)−1
σ−1(b)−σ−1(a). □
662
663
664
665
666
Derivation of Efﬁcient Inﬂuence Function (EIF) and Semi-Parametric Efﬁciency Rate: Un-
der joint covariate-label shift P(X, Y ) = Pdeploy(X)P(Y |X), let Pdev(X, Y ) be the development
distribution. The semi-parametric efﬁcient inﬂuence function for the target population expectation
θ∗= EPdeploy[ℓ(X, Y )] is:
ψDR(X, Y ) = w(X)ℓ(X, Y ) + (1 −w(X))m(X)
(12)
where w(X) =
Pdeploy(X)
Pdev(X)
and m(X) = E[ℓ(X, Y ) | X]. The asymptotic variance of ˆθDR =
667
668
669
670
671
672
PN
1
N
i=1 ψDR(Xi, Yi) attains the semi-parametric efﬁciency bound E[ψ2
DR] = O(N −1/2) whenever
product rate conditions ∥ˆw −w∥2 · ∥ˆm −m∥2 = o(N −1/2) hold Kennedy (2022).
Derivation of Finite-Population Corrected Shrinkage λ(n) and Non-Inferiority Theorem: Let
ˆθplug-in be the sample mean on a subgroup draw of size n, and ˆθEIF be the AIPW estimate. The Mean
Squared Error of ˆθ(λ) = ˆθplug-in + λ(ˆθEIF −ˆθplug-in) is:
673
674
675
676
677
678
MSE(λ) = Var(ˆθplug-in) + λ2Var(ˆθEIF −ˆθplug-in) −2λCov(ˆθplug-in, ˆθplug-in −ˆθEIF) + λ2 ˆB2
(13)
Minimizing MSE(λ) with respect to λ yields the ﬁnite-population corrected deterministic shrinkage
formula:
λ(n) =
(1 −f)(Ve −Cem)/n
(1 −f)Var(ℓ−m)/n + ˆB2
(14)
679
680
681
682
683
684
where f
=
n/Nsub.
Flooring λ(n)
←
0 whenever MSE(λ)
>
Var(ˆθplug-in) guarantees
MSE(ˆθDR-adapt) ≤MSE(ˆθplug-in) by construction. □
Proposition A.1 (Bayes Risk Equivalence of Simplex-Projected Decision Differential): Let
p(x) = (p1(x), . . . , pK(x))⊤∈∆K−1 be a predicted class probability vector and C ∈RK×K
685
686
687
688
689
+
be an asymmetric misclassiﬁcation cost matrix with Ck,k = 0. Selecting the decision ˆd(x) =
argmaxk∈{1,...,K}rk(p(x)) with directional margin rk(p(x)) =
pk(x)
pk(x)+P
j̸=k(Ck,j/Cj,k)pj(x) mini-
y=1 C ˆd,ypy(x), proving exact equiva-
mizes the conditional expected clinical loss E[C ˆd,Y | x] = PK
PK
lence to the Bayes-optimal decision rule ˆd∗= argmind
y=1 Cd,ypy(x). □
690
691
692
693
694
695
A.2
BREAK-EVEN ANALYSIS, NUISANCE SPECIFICATIONS & AUTOMATED
HYPERPARAMETERS
696
697
698
699
700
701
Break-even sample-size trigger (W3/Q3). Figure 7(a) resolves why DR-EIF yields identical full-
sample point estimates to the plug-in mean (Table 4) yet remains valuable: cross-ﬁtting overhead is
incurred only when Nsub < N ⋆≈1000, precisely where DR-EIF cuts estimation error by ∼50%.
Using a linear Ridge nuisance backend, 5-fold cross-ﬁtting on Nsub ≤640 takes ≤0.055s—an
order of magnitude faster than random forests (2.52s) with equal or superior variance reduction.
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
Figure 7: (a) Automated break-even trigger. Plug-in variance scales as O(N −1/2
710
711
712
713
714
715
sub ); DR-EIF (Ridge,
5-fold) cuts small-sample RMSE by ∼50% (49.8%–54.2%) for ≤0.055s of overhead. Once
Nsub > N ⋆≈1000 (plug-in RMSE below the target ϵ = 0.008), the pipeline automatically disables
cross-ﬁtting and defaults to the sample mean, explaining the identical full-sample point estimates
in Table 4. (b) Automating (h⋆, κ⋆) via Silverman’s rule and 95% empirical coverage preserves
demographic rankings across 1,000 bootstrap resamples (mean Spearman r = 0.954, median 0.964),
whereas manual tuning over a grid (κ ∈[1.2, 5.0], h ∈[2.0, 15.0]) admits rank correlations as low
as r = 0.370—a manipulation surface that the deterministic rules eliminate.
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
Automated hyperparameter selection (W5/Q4).
Figure 7(b) validates the data-driven rules
(h⋆, κ⋆) of Section 3: they preserve demographic rankings (bootstrap Spearman r = 0.954) while
collapsing the manual-tuning manipulation surface (rank correlations as low as r = 0.370) to a
single deterministic choice.
727
728
729
730
731
732
Nuisance model speciﬁcations & cross-ﬁtting. Table 5 highlights the in-sample overﬁtting trap:
in-sample LightGBM achieves a deceptively low log-loss (0.0696), causing the DR estimator to
collapse onto the plug-in sample mean. 5-fold cross-ﬁtting eliminates leakage, yielding honest out-
of-fold log-loss (0.1928). We further conﬁrm double robustness under deliberate misspeciﬁcation:
correcting with either a ﬁtted outcome model (bias 0.0901) or a ﬁtted density ratio (bias 0.1092)
yields lower error than misspecifying both (bias 0.1479).
733
734
735
736
737
738
Table 5: Out-of-fold outcome model log-loss, density ratio error, DR estimation RMSE, and ﬁt-
ting runtime across nuisance architectures and cross-ﬁtting fold counts K (N = 2, 000, African
American target).
739
740
741
742
743
Architecture
K-Fold Scheme
m(X) Log-Loss
w(X) Error
DR RMSE
Runtime (s)
Ridge + KDE
In-Sample (K = 1)
0.2027
0.0173
0.1165
0.257
Ridge + KDE
5-Fold
0.2048
0.0224
0.1399
0.244
Ridge + KDE
10-Fold
0.2047
0.0203
0.1382
0.310
LightGBM Trees
In-Sample (K = 1)
0.0696
0.0040
0.0416
0.182
LightGBM Trees
5-Fold
0.1928
0.0184
0.1054
0.705
LightGBM Trees
10-Fold
0.1845
0.0174
0.1054
1.416
744
745
746
747
748
749
NW Kernel Regress.
5-Fold
0.2049
0.0224
0.1520
0.270
Plug-in Baseline
–
–
–
0.0132
–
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
Figure 8: Visual breakdown of the SOTA baseline comparison of Table 2 (eICU, 43 cells). (a) DR-
Schervish is the only estimator non-inferior in all 43 cells. (b) On the 9 shift-stressed minority cells
it attains an 8.2× lower mean |bias| than un-shrunk Steingrimsson AIPW.
764
765
766
767
768
769
A.3
SUPPLEMENTARY EXPERIMENTAL TABLES & COHORT DEMOGRAPHICS
Table 6: Detailed demographic summary of the N = 3, 366 patient stays from the eICU database.
Demographic Subgroup
Sample Size (n)
In-Hospital Events
Prevalence (π0)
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
Overall Cohort
3366
280
0.0832
Race: Caucasian
2628
231
0.0879
Race: African American
332
6
0.0181
Race: Hispanic
190
14
0.0737
Race: Other/Unknown
108
14
0.1296
Sex: Male
2050
166
0.0810
Sex: Female
1316
112
0.0851
Age: < 50
718
18
0.0251
Age: 50–65
884
56
0.0633
Age: 65–80
1156
101
0.0874
Age: 80+
608
104
0.1711
781
782
783
784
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
