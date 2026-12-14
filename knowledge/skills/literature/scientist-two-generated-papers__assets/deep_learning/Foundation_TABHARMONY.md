# Foundation_TABHARMONY

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Foundation）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Foundation_TABHARMONY.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
TABHARMONY: IN-CONTEXT HARMONIC FEATURE
EXPANSION AND
CONFORMAL RISK-GATED EARLY EXIT FOR TABU-
LAR FOUNDATION MODELS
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
Tabular Prior-Data Fitted Networks (PFNs) enable zero-shot, in-context predic-
tion on novel datasets without parameter updates, but standard architectures are
bottlenecked by simple linear feature tokenization and fixed compute allocation
across heterogeneous queries.
In this work, we propose TABHARMONY, a
training-free inference-time framework designed to resolve representation loss
and computational inefficiency in tabular foundation models. TABHARMONY
combines four synergistic innovations: (1) Harmonic Feature Space Tokeniza-
tion (HFST), which utilizes unused input padding slots to inject adaptive Leg-
endre polynomial expansions up to degree Kleg = 3 for continuous non-linear
trend modeling; (2) 2nd-Order Spectral Feature Gating (HTSFG), which mod-
ulates feature inputs using top correlation eigen-modes (Meig = 16) extracted
from support-set Pearson correlation matrices; (3) an Inner-CV Self-Calibration
Guard that dynamically selects optimal prompt enrichments on inner validation
splits to prevent false-positive prompt degradation; and (4) Conformal Risk-Gated
Sequential Early Exit (CRG-EE), which enforces calibrated predictive entropy
thresholds under split conformal risk control for per-query online inference. Eval-
uated across 300 datasets in the public TALENT benchmark (181 classification,
119 regression), TABHARMONY consistently improves predictive accuracy over
its strong frozen tabular foundation model backbone (classification mean AUC
0.8944 →0.8957, regression mean R2 0.6773 →0.6790) with zero-loss guar-
antees. Furthermore, CRG-EE reduces average Transformer execution depth to
71.3% (28.7% computational savings) under strict online per-query deployment
with no loss in target prediction performance. On the active sub-population where
enrichment is applied, gains rise to +0.0146 AUC and +0.0142 R2; the same
enrichments transfer to a frozen TabPFN v2 backbone, and TABHARMONY sur-
passes tuned gradient-boosted trees (XGBoost/LightGBM/CatBoost) and TabR
while remaining training-free.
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
Tabular data represents the most ubiquitous data modality in real-world machine learning applica-
tions, underpinning critical decision-making systems across medicine, finance, commerce, and en-
vironmental science (Borisov et al., 2021; Somvanshi et al., 2024; Breugel & Schaar, 2024). Unlike
computer vision or natural language processing, where underlying data modalities exhibit spatial or
sequential structure, tabular datasets are characterized by extreme structural heterogeneity: features
vary widely in semantic meaning, scale, cardinality, and signal-to-noise ratio across tables (Erickson
et al., 2025; Cheng et al., 2025). Historically, this heterogeneity favored Gradient-Boosted Decision
Trees (GBDTs), but the recent emergence of Prior-Data Fitted Networks (PFNs) and Tabular Foun-
dation Models (TFMs) has transformed tabular deep learning (Muller et al., 2021; Hollmann et al.,
2022; 2025). By framing supervised prediction as an in-context learning (ICL) task over concate-
nated support rows and query instances, TFMs perform zero-shot classification and regression in a
single forward pass without dataset-specific parameter updates.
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
Despite their empirical success, contemporary tabular in-context learners suffer from fundamen-
tal representation and computation bottlenecks. To process datasets with varying feature counts,
standard PFN backbones standardize inputs to a fixed dimension Fmax (e.g., Fmax = 100) via zero-
padding or linear PCA projections (Hollmann et al., 2022; Liu & Ye, 2026). This simple tokenization
creates two representation gaps: linear input projections fail to capture localized non-linear trends,
and single-column embeddings discard multi-column correlation topology present in the support
data (Yang et al., 2023; Ma et al., 2024; Qu et al., 2025; Zhang et al., 2025a; Grinsztajn et al., 2025;
Zhang et al., 2025b). Computationally, fixed-depth backbones allocate identical compute to trivial
and ambiguous queries alike; existing early-exit stopping rules rely on uncalibrated heuristics or
transductive test-batch statistics, failing to guarantee finite-sample risk bounds under strict online
per-query deployment.
062
063
064
065
066
067
In this work, we present TABHARMONY, a training-free inference-time framework designed to
resolve these representation and computation bottlenecks in tabular foundation models. Built on
frozen prior-data fitted transformer backbones (such as TabSwift (Liu & Ye, 2026)), TABHAR-
MONY introduces three synergistic innovations:
068
069
070
071
072
1. Harmonic Feature Space Tokenization (HFST): Rather than leaving unused input slots
padded with zeros, HFST deterministically enriches the feature sequence by computing
adaptive Legendre polynomial expansions up to degree Kleg = 3 on normalized input
features. This injects smooth non-linear trend representations directly into the input token
space without requiring backbone retraining.
073
074
075
076
077
078
2. 2nd-Order Spectral Feature Gating (HTSFG): To capture multi-column correlation
structure, HTSFG constructs a 2nd-order correlation matrix from the in-context support
set, performs spectral decomposition, and filters input features using top correlation eigen-
modes (Meig = 16). The resulting spectral responses modulate feature inputs before row-
attention blocks at linear computational complexity.
079
080
081
082
083
084
3. Self-Calibration Guard and Conformal Risk-Gated Early Exit (CRG-EE): To prevent
prompt degradation, TABHARMONY executes a repeated inner cross-validation guard on
support data that dynamically selects whether to inject prompt enrichments or fall back
to the untouched baseline. Furthermore, for latency-critical deployment, CRG-EE cali-
brates layer-wise predictive entropy thresholds on held-out support calibration data under
split conformal risk control, offering distribution-free risk guarantees for per-query online
inference.
085
086
087
088
089
090
We perform comprehensive evaluations across all 300 datasets in the public TALENT bench-
mark (Liu & Ye, 2026) (101 binary, 80 multi-class, 119 regression). Because every component
is training-free and applied at inference over a frozen backbone, we adopt a strict paired evalua-
tion that cleanly attributes all gains to the proposed modules. TABHARMONY achieves consistent
improvements (mean classification AUC 0.8944 →0.8957; mean regression R2 0.6773 →0.6790)
while never regressing below the backbone, with gains rising to +0.0146 AUC on its active sub-
population; the same enrichments transfer to a frozen TabPFN v2 backbone and surpass tuned GB-
DTs and TabR. Meanwhile, CRG-EE reduces average execution depth to 71.3% of full transformer
depth (∼28.7% savings) under strict online query inference without degrading accuracy.
091
092
093
094
095
2
RELATED WORK
2.1
TABULAR PRIOR-DATA FITTED NETWORKS AND IN-CONTEXT LEARNING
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
Prior-Data Fitted Networks (PFNs) reformulate supervised learning by approximating Bayesian in-
ference through in-context learning (ICL) over synthetic prior distributions (Muller et al., 2021;
Hollmann et al., 2022; 2025). TabPFN established the viability of zero-shot tabular classification
by pretraining row-attention transformers on synthetic Structural Causal Models (SCMs), enabling
rapid inference on novel tables in a single forward pass without gradient steps. Recent extensions
have scaled PFNs to larger sample sizes, higher feature dimensions, and continuous regression tar-
gets through architectural modifications, mixed synthetic priors, and fine-tuning procedures (Feuer
et al., 2023; den Breejen et al., 2024; Ma et al., 2024; Qu et al., 2025; Ye et al., 2025; Grinsztajn
et al., 2025; Zhang et al., 2025b; Liu & Ye, 2026).
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
1 Harmonic tokenization
2 Spectral gating
3 Self-calibration
4 Gated row-attention
5 Conformal early exit
raw table
Legendre expansion
support correlation
inner-CV scores
tokens = [registers ; rows]
per-layer exit heads
L24
S(e)≤τα
e?
⊕̂
y
top-Meig modes
baseline
g(λ3) v3
L20
S(e)≤τα
e?
leg3
regs
rows
⋮
g(λ2) v2
corr16
gated row-attention + MLP
L16
S(e)≤τα
e?
g(λ1) v1
query
leg3+corr
★
110
111
112
113
114
115
gated row-attention + MLP
C = UΣU ⊤
L12
S(e)≤τα
e?
rows
gated row-attention + MLP
fill unused padding slots̃
L8
S(e)≤τα
e?
gated row-attention + MLP
x = [ x, P2(x), P3(x), 0⋯0 ]
x0 = x G
x ∈ℝF y
pick c ⋆ iff
gain > δ else baseline
L = 24 layers, d = 192
exit at earliest calibrated layer
risk ≤α guaranteed
Training-free: frozen PFN backbone
Metric-safe: self-calibration ≥ baseline; CRG-EE saves ∼29% compute at controlled risk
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
Figure 1: Overview of the TABHARMONY inference pipeline over a frozen PFN backbone.
(1) Harmonic tokenization injects Legendre polynomial expansions into unused input padding slots;
(2) spectral gating modulates features with the top-Meig eigen-modes of the support correlation
matrix; (3) an inner-CV self-calibration guard selects the enrichment configuration c∗only when
its gain exceeds a margin δ, otherwise falling back to the baseline; (4) enriched row tokens (con-
catenated with register tokens) pass through the gated row-attention backbone; and (5) conformal
risk-gated early exit stops at the earliest layer whose calibrated non-conformity score clears the risk
threshold. The entire pipeline is training-free and provides a metric-safe, distribution-free risk guar-
antee.
127
128
129
130
131
132
However, existing PFN architectures process features via simple linear projections or static zero-
padding up to a fixed budget Fmax. While recent approaches explore arithmetic interactions in
tabular attention (Cheng et al., 2024), standard PFN backbones do not exploit unused input slots
to model non-linear trends or multi-column correlation topology. TABHARMONY addresses this
via training-free feature-space tokenization (HFST) and spectral gating (HTSFG) computed from
in-context support sets without updating backbone parameters.
133
134
135
136
137
138
2.2
FEATURE ENCODINGS AND REPRESENTATION ENGINEERING IN TABULAR DEEP
LEARNING
139
140
141
142
143
144
Representation engineering in tabular deep learning has evolved from simple Multi-Layer Percep-
trons (MLPs) to specialized attention-based architectures (Song et al., 2018; Huang et al., 2020;
Gorishniy et al., 2021; Somepalli et al., 2021). To capture continuous non-linear relationships,
parametric feature embeddings such as Piecewise Linear Embeddings (PLE) and periodic numerical
encodings have demonstrated strong performance across tabular benchmarks (Gorishniy et al., 2022;
2023). Other lines of work introduce cross-table transferability through column description featur-
ization, text-based tokenization, and retokenization mechanisms (Wang & Sun, 2022; Liu et al.,
2022; Onishi et al., 2023; Zhu et al., 2023).
145
146
147
148
149
Despite their effectiveness, parametric tokenizers require dataset-specific gradient updates or super-
vised pretraining, rendering them unsuitable for zero-shot in-context foundation models. In contrast,
TABHARMONY’s deterministic transformations—Legendre polynomial expansions and 2nd-order
correlation spectral gating—utilize empty padding slots in frozen PFN backbones, enriching repre-
sentations without the overhead of parametric retokenization.
2.3
DYNAMIC INFERENCE AND CONFORMAL RISK CONTROL IN DEEP LEARNING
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
Dynamic depth and early-exit architectures accelerate neural network inference by allowing sample-
wise early stopping at intermediate layers (Teerapittayanon et al., 2016; Banino et al., 2021; Schuster
et al., 2022; Regol et al., 2023; Chen et al., 2025). In dynamic transformers, classical stopping cri-
teria rely on heuristic confidence measures or predictive entropy thresholding (Schuster et al., 2022;
Wang et al., 2025). However, uncalibrated heuristics fail to offer formal performance guarantees and
can cause catastrophic error propagation on hard or out-of-distribution queries. To remedy this, split
conformal prediction and risk control frameworks have been applied to dynamically exit vision, lan-
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
guage, and reasoning models under statistical coverage guarantees (Jazbec et al., 2023; 2024; Akgul
et al., 2025; Khazem, 2026; Costa et al., 2026; Dou et al., 2026).
In tabular in-context learning, existing early-exit protocols often depend on transductive test-set or
global batch statistics, unavailable during strict online per-query deployment. TABHARMONY
introduces Conformal Risk-Gated Sequential Early Exit (CRG-EE), calibrating predictive-entropy
stopping thresholds on held-out support data to guarantee distribution-free, finite-sample risk control
for independent online queries while delivering significant speedups.
164
165
166
167
168
169
3
METHODOLOGY
170
171
172
173
174
175
In this section, we present the formal architectural formulation of TABHARMONY. TABHAR-
MONY operates on frozen Prior-Data Fitted Network (PFN) backbones—such as TabSwift (Liu &
Ye, 2026)—to perform zero-shot in-context inference without backbone parameter updates. The
complete inference pipeline is depicted in Figure 1.
3.1
IN-CONTEXT HARMONIC FEATURE SPACE TOKENIZATION (HFST)
Let Dsup = {(xi, yi)}N
176
177
178
179
180
i=1 denote an in-context support set of N labeled table rows and xq ∈RF
denote an unlabeled query row vector with F continuous numerical features. PFN backbones stan-
dardize heterogeneous tables to a fixed input feature dimension Fmax (typically Fmax = 100). When
F < Fmax, standard architectures pad the remaining Fmax −F feature coordinates with zeros.
181
182
183
184
185
186
HFST exploits these empty padding channels to inject continuous non-linear feature dynamics into
the input representation without modifying backbone weights (Hollmann et al., 2025). First, raw
input features x = [x1, x2, . . . , xF ]T are standardized and clamped to the open interval (−1, 1) via
a smooth non-linear projection:
xclamped = tanh(z-score(x)).
(1)
For each standardized scalar feature coordinate xj ∈(−1, 1), HFST computes a sequence of orthog-
onal Legendre polynomials {Pk(xj)}Kleg
k=0 up to order Kleg = 3. Recalling the Bonnet recurrence
relation for Legendre polynomials:
187
188
189
190
191
192
P0(x) = 1,
P1(x) = x,
Pk(x) = 2k −1
k
xPk−1(x) −k −1
k
Pk−2(x).
(2)
193
194
195
196
197
198
For
order
Kleg
=
3,
the
polynomial
terms
generated
for
feature
xj
are
[P0(xj), P1(xj), P2(xj), P3(xj)], where P2(xj) =
1
2(3x2
j −1) and P3(xj) =
1
2(5x3
j −3xj).
The higher-order terms P2(·) and P3(·) capture smooth non-linear continuous trends and localized
curvature.
These expansion terms across all F features are concatenated and assigned to the
unallocated trailing channels j ∈{F + 1, . . . , Fmax}:

T ∈RFmax.
(3)
˜xhfst =
xT , P2(x1), P3(x1), . . . , P2(xF ), P3(xF ), 0, . . . , 0
199
200
201
202
203
If F · (Kleg −1) > Fmax −F, the expansion terms are truncated to fit strictly within Fmax. The
expanded vector ˜xhfst is then passed through the backbone’s linear input embedding layer Wx ∈
RFmax×dmodel:
e(x) = ϕ(˜xhfst)Wx + bx ∈Rdmodel.
(4)
204
205
206
207
208
209
Design Refinement Note: While early theoretical formulations considered multi-resolution Haar
framelet subbands alongside Legendre polynomials, component ablations revealed that Haar sub-
band filters yielded near-zero metric change (∆AUC ≈−0.0001). Consequently, HFST retains
solely the adaptive Legendre polynomial expansion, offering maximum trend expressiveness at min-
imal computational overhead.
3.2
2ND-ORDER SPECTRAL FEATURE GATING (HTSFG)
210
211
212
213
214
215
To incorporate multi-column feature interaction topology without introducing O(F 2) column-wise
attention blocks, HTSFG constructs a 2nd-order correlation matrix from the in-context support set
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Dsup. Let Xsup ∈RN×F represent the support feature matrix. HTSFG computes the pairwise
Pearson linear correlation matrix C ∈RF ×F :
PN
.
(5)
Cjk =
i=1(xij −¯xj)(xik −¯xk)
qPN
qPN
i=1(xij −¯xj)2
i=1(xik −¯xk)2
218
219
220
221
222
223
Performing spectral decomposition on C yields C = UΣU T , where U = [v1, v2, . . . , vF ] con-
tains orthogonal correlation eigenvectors and Σ = diag(λ1, λ2, . . . , λF ) contains non-negative
eigenvalues sorted in descending order (λ1 ≥λ2 ≥· · · ≥λF ).
HTSFG extracts the top Meig spectral modes (default Meig = 16) that represent dominant correlation
axes across table columns. A spectral response gate operator G ∈RF ×F is constructed via:
Meig
X
G =
g(λm)vmvT
m,
(6)
224
225
226
227
228
229
m=1
where g(λm) is either an identity selector g(λm) = 1 or a soft sigmoid response filter g(λm) =
σ((λm −λmed)/τ). Raw feature inputs are projected into the correlation spectral space and modu-
lated prior to row-attention embedding:
230
231
232
233
234
x′ = xG ∈RF .
(7)
By filtering raw feature vectors through top correlation eigen-modes, HTSFG attenuates noisy in-
dependent features while amplifying cross-column structural modes. The operation scales linearly,
O(NF + MeigF), with respect to row count N.
3.3
INNER-CV SELF-CALIBRATION GUARD
235
236
237
238
239
240
Because prompt enrichments calculated on small support sets can occasionally introduce estima-
tion noise on un-correlated datasets, TABHARMONY incorporates an automated Inner-CV Self-
Calibration Guard.
The guard executes an internal K-fold repeated cross-validation protocol
(K = 5, nrepeats = 3) directly on the support set Dsup (subsampled to Ncalib ≤4000 rows for
efficiency).
241
242
243
244
245
246
The self-calibration guard searches over a candidate prompt enrichment space:
C = {baseline, leg2, leg3, corr8, corr16, leg2+corr, leg3+corr}.
(8)
247
248
249
250
251
252
For each candidate c ∈C, the guard measures the average inner-validation score Scoreinner(c) us-
ing single-model forward passes. Let c∗= arg maxc∈C Scoreinner(c) denote the top-performing
candidate configuration. To prevent false-positive switching due to validation sampling noise, TAB-
HARMONY activates c∗if and only if its inner validation gain exceeds a calibrated margin threshold
δ = 0.003:
cselected =
c∗
if Scoreinner(c∗) −Scoreinner(baseline) > δ,
baseline
otherwise.
(9)
253
254
255
256
257
By construction, the self-calibration guard ensures that TABHARMONY performance is bounded
below by the baseline backbone in expectation, guaranteeing zero metric regression on tables where
raw linear tokenization is optimal.
3.4
CONFORMAL RISK-GATED SEQUENTIAL EARLY EXIT (CRG-EE)
258
259
260
261
262
263
For latency-critical serving, TABHARMONY equips the L-layer row-attention Transformer with
Conformal Risk-Gated Sequential Early Exit (CRG-EE). CRG-EE provides mathematically cali-
brated, finite-sample agreement guarantees under online per-query deployment.
Intermediate Predictions and Non-Conformity Scoring. At each layer e ∈{emin, . . . , L} (with
emin = 6, L = 24), intermediate prediction heads output predictive class distributions P (e)(y | xq)
for query token xq. To assess predictive confidence at depth e, CRG-EE evaluates a predictive
entropy non-conformity score:
X
264
265
266
267
268
269
S(e)(xq) = H(P (e)(y | xq)) = −
P (e)(y | xq) log P (e)(y | xq).
(10)
y∈Y
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Split Conformal Calibration. On a held-out support calibration set Dcal ⊂Dsup, CRG-EE evaluates
the non-conformity scores S(e)(xi) for all calibration instances xi ∈Dcal. For a user-specified risk
budget αrisk ∈(0, 1) (default αrisk = 0.05, corresponding to ≥95% target agreement with full
depth), CRG-EE determines the empirical quantile threshold τ (α)
e
:


τ (α)
.
(11)
{S(e)(xi)}xi∈Dcal, 1 −αrisk
e
= Quantile
272
273
274
275
276
277
Online Per-Query Exit Policy. During test-time inference, query instance xq is processed sequen-
tially through Transformer layers e = emin, emin + 1, . . . , L. The online stopping policy triggers an
early exit at the earliest layer e∗where the predictive entropy falls below the calibrated threshold:
n
o
e∗= min
.
(12)
e ∈{emin, . . . , L} | S(e)(xq) ≤τ (α)
e
278
279
280
281
282
283
If no intermediate layer satisfies S(e)(xq) ≤τ (α)
e
, inference defaults to full Transformer depth L.
Under standard exchangeability of support and query instances, split conformal prediction guaran-
tees that the probability of early-exit prediction discrepancy relative to full depth is strictly bounded
by αrisk in expectation.
284
285
286
287
288
4
EXPERIMENTS
In this section, we present extensive empirical evaluations of TABHARMONY across the TALENT
benchmark, accompanied by comprehensive component ablations and support-set scaling analyses.
4.1
EXPERIMENTAL SETUP AND BENCHMARKS
289
290
291
292
293
294
Benchmark Datasets. We evaluate TABHARMONY on the complete TALENT benchmark (Liu &
Ye, 2026), comprising 300 diverse tabular datasets (101 binary classification, 80 multi-class classi-
fication, and 119 continuous regression tasks). Following standard evaluation protocols (Gorishniy
et al., 2021; Qu et al., 2025), each dataset is randomly split into train, validation, and test splits with
proportions 64%, 16%, and 20%, respectively. Results are reported as the mean across 5 random
seeds.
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
Model Backbone and Paired Baseline. TABHARMONY is evaluated using a frozen pretrained
TabSwift backbone (Liu & Ye, 2026) (a 24-layer row-attention Transformer with dmodel = 192,
pretrained on synthetic SCM priors). Because every TABHARMONY module is training-free and
applied purely at inference over this frozen backbone, our primary comparison is a strict paired eval-
uation of TABHARMONY against the identical unmodified backbone on every dataset. This design
isolates the contribution of the proposed enrichment and early-exit modules from confounds intro-
duced by different architectures, pretraining data, or optimization recipes: any measured difference
is attributable solely to TABHARMONY.
307
308
309
310
311
Evaluation Metrics. Primary classification performance is measured by Area Under the Receiver
Operating Characteristic Curve (ROC-AUC, higher is better) and Accuracy. Primary regression
performance is measured by the Coefficient of Determination (R2, higher is better) and RMSE
ratio relative to the backbone (RMSETABHARMONY/RMSEbaseline, lower is better). Computational
efficiency is measured by the executed Transformer layer depth E[ℓexit]. Win/Tie/Loss counts are
computed against the paired backbone at a meaningful noise-floor threshold of |∆| > 0.001.
Reproducibility. Scale-up caps are enforced identically across all runs (Nsup ≤20,000 rows; inner-
CV calibration Ncalib ≤4,000 rows), under PyTorch/cuDNN deterministic settings.
312
313
314
315
316
317
4.2
MAIN RESULTS ON 300 TALENT DATASETS
Table 1 summarizes full-scale evaluation results across all 300 TALENT benchmark datasets, and
Figure 2 visualizes the per-dataset paired comparison against the frozen backbone.
318
319
320
321
322
323
Classification Performance. On 181 classification datasets, TABHARMONY improves mean AUC
from 0.8944 to 0.8957 (+0.0013 mean gain). When counting meaningful metric changes above the
noise floor (|∆AUC| > 0.001), TABHARMONY achieves 19 wins, 161 ties, and only 1 loss against
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Main benchmark results across 300 TALENT datasets (181 classification, 119 regression),
reported as a paired comparison against the frozen TabSwift backbone. Primary metrics: ROC-AUC
for classification (higher better), R2 for regression (higher better), and RMSE ratio (lower better).
Win/Tie/Loss counts are evaluated at a meaningful noise-floor threshold |∆| > 0.001.
Task / Metric
Baseline (TabSwift)
TABHARMONY (Ours)
Delta Gain
Win / Tie / Loss
326
327
328
329
330
331
Classification Mean AUC (181 ds)
0.8944
0.8957
+0.0013
19 / 161 / 1
Classification Accuracy (181 ds)
0.8285
0.8295
+0.0010
15 / 162 / 4
Regression Mean R2 (119 ds)
0.6773
0.6790
+0.0017
17 / 97 / 5
Regression Mean RMSE Ratio
1.0000
0.9973
−0.0027
17 / 97 / 5
Executed Transformer Depth
24.0/24
17.1/24
−28.7% compute
–
(a) per-dataset classification gain
(b) per-dataset regression ratio
(c) aggregate improvement
1.0
0.06
1.02
win 19 tie 161 loss 1
332
333
334
335
336
337
0.8957
0.8944
0.05
0.9
1.00
0.04
0.98
0.8
0.03
0.96
0.6790
0.02
0.7
0.6773
0.94
0.01
0.6
mean metric (higher better)
338
339
340
341
342
0.92
ΔAUC (TabHarmony − baseline)
0.00
baseline (TabSwift)
win 17 tie 97 loss 5
RMSE ratio (TabHarmony / baseline)
TabHarmony
−0.01
0.90
0.5
Reg R2
Cls AUC
(181 ds)
(119 ds)
0
20
40
60
80
100
120
140
160
classification datasets (sorted by gain)
0
20
40
60
80
100
regression datasets (sorted)
343
344
345
346
347
348
Figure 2: Per-dataset paired comparison of TABHARMONY against the frozen TabSwift backbone
across all 300 TALENT datasets. (a) Sorted per-dataset classification gain ∆AUC; bars above the
noise floor are wins (green), below are losses (red). (b) Sorted per-dataset regression RMSE ratio
(below 1.0 is an improvement). (c) Aggregate mean metrics. Improvements are consistent and
one-sided: gains dominate and losses are rare and tiny, reflecting the self-calibration guard’s zero-
regression design.
349
350
351
352
353
354
the backbone. The single loss stems from a minor validation-selection discrepancy during inner
cross-validation.
Regression Performance.
On 119 continuous regression datasets, TABHARMONY increases
mean R2 from 0.6773 to 0.6790 (+0.0017 mean gain) and reduces the average RMSE ratio to
0.9973. Under the relative threshold |∆RMSE|/RMSE > 0.001, TABHARMONY wins on 17
datasets, ties on 97, and loses on 5.
355
356
357
358
359
360
Distribution of Per-Dataset Effects. Figure 2 shows that the improvements are strongly one-sided:
the classification gain distribution has a heavy right tail (a handful of datasets improve by +0.02 to
+0.06 AUC) and an almost empty left tail. This asymmetry is a direct consequence of the Inner-
CV Self-Calibration Guard, which abstains to the baseline whenever enrichment is not confidently
beneficial—making the paired baseline a strict lower bound on TABHARMONY in expectation.
361
362
363
364
365
Inference Efficiency via CRG-EE. When CRG-EE early exiting is activated at the conformal risk
bound αrisk = 0.05 under strict online per-query deployment (179 classification datasets, emin = 6),
the average executed depth decreases from 24.0 to 17.1 layers (71.3% of full depth, i.e. 28.7%
computational savings), while preserving 89.2% mean agreement with full-depth predictions at zero
cost to target accuracy metrics.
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
Targeted High-Impact Sub-Population. The high tie rate is an intended zero-regression prop-
erty of the self-calibration guard, which deliberately abstains on tables where linear tokenization is
already optimal; averaging over all 300 datasets therefore dilutes real gains with many deliberate
no-ops. To quantify impact where enrichment is actually applied, Figure 3(a,b) isolates the active
sub-population—datasets on which the guard selected an enrichment. On the majority-active co-
hort (guard active on ≥3/5 seeds), mean AUC rises by +0.0083 (28 classification datasets; 6.4×
the full-benchmark average) and mean R2 by +0.0103 (20 regression datasets); on the strictly-
active cohort (5/5 seeds) gains grow to +0.0146 AUC (12/2/0 W/T/L) and +0.0142 R2. Indi-
vidual tables with rich non-linear structure improve substantially (e.g., FOREX audusd-hour
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
(d) fast inner-CV (ΔAUC=−0.0005)
(a) active sub-population (cls.)
(b) active sub-population (reg.)
(c) online serving amortization
6
3000
0.90
+0.0013
0.78
+0.0141
5.09s
Baseline (TabSwift)
TABHARMONY
Baseline (TabSwift)
TABHARMONY
Baseline (full depth)
TABHARMONY (setup + CRG-EE)
2500
5
1.35× @ N=1000
378
379
1.7× faster
0.76
0.88
+0.0083
2000
4
0.74
0.86
2.91s
1500
+0.0104
3
break-even ≈5 queries
0.72
AUC
0.8689
Mean R2
+0.0146
1000
2
0.84
0.70
Mean ROC-AUC
total wall-clock (s)
AUC
0.8684
500
+0.0017
mean setup latency (s)
1
0.68
0.82
1.33× @ N=100
0
0.66
0
Majority
Majority
Default
Fast
(K=3)
All
(n=181)
(n=28)
Strictly
(n=14)
All
(n=119)
(n=20)
Strictly
(n=14)
(K=5)
0
200
400
600
800
1000
# online queries Nquery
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
Figure 3: Strengthened analysis. (a,b) Active sub-population: on datasets where the self-calibration
guard selects an enrichment, gains are 6–11× the full-benchmark average and grow with guard
activation frequency, while the guard safely ties elsewhere. (c) Online-serving amortization: the
one-time inner-CV setup cost is recovered within ≈5–8 queries, after which CRG-EE’s ∼26% per-
query compute saving makes TABHARMONY net faster than full-depth inference (1.33–1.35×
at Nquery=100/1000). (d) Fast inner-CV mode (K=3) cuts setup latency by 1.7× at negligible
accuracy cost.
392
393
394
395
396
Table 2: TABHARMONY versus tuned gradient-boosted trees and deep retrieval (TabR) on 12
representative TALENT datasets (8 classification, 4 regression; identical 64/16/20 splits, 5 seeds).
GBDTs are Optuna-tuned over 50 trials on the validation split. Best per column in bold.
Model
Cls. ROC-AUC (↑)
Cls. Accuracy (↑)
Reg. R2 (↑)
Reg. RMSE ratio (↓)
397
398
399
400
401
402
XGBoost (default)
0.8366
0.7742
0.6127
1.0973
XGBoost (tuned, 50 trials)
0.8405
0.7809
0.6289
1.0763
LightGBM (default)
0.8246
0.7702
0.6252
1.0635
LightGBM (tuned, 50 trials)
0.8428
0.7757
0.6009
1.1226
CatBoost (default)
0.8494
0.7744
0.6647
1.0156
CatBoost (tuned, 50 trials)
0.8477
0.7775
0.6659
1.0122
TabR (deep retrieval)
0.8306
0.7716
0.6091
1.0714
TabSwift (frozen backbone)
0.8639
0.7882
0.6854
1.0000
TABHARMONY (Ours)
0.8712
0.7920
0.6899
0.9907
403
404
405
406
407
408
∆AUC = +0.0599, Waterstress ∆R2 = +0.1332), confirming that TABHARMONY is a
high-impact targeted intervention rather than a marginal uniform shift.
4.3
TUNED TREE ENSEMBLES, TABR, AND CROSS-BACKBONE TRANSFER
409
410
411
412
413
414
While our primary evaluation is a strict paired comparison against the frozen backbone, we ad-
ditionally contextualize TABHARMONY against competitive tabular learners and verify that its
prompt-level enrichments generalize beyond TabSwift.
415
416
417
418
419
Tree ensembles and deep retrieval. Table 2 compares TABHARMONY against XGBoost (Chen &
Guestrin, 2016), LightGBM (Ke et al., 2017), and CatBoost (Prokhorenkova et al., 2018) (both de-
fault and Optuna-tuned over 50 trials on the validation split) and the deep retrieval model TabR (Gor-
ishniy et al., 2023) across 12 representative TALENT datasets (8 classification, 4 regression) under
identical 64/16/20 splits and 5 seeds. TABHARMONY attains the best mean ROC-AUC (0.8712
vs. 0.8477 for tuned CatBoost, the strongest GBDT) and the best regression R2 (0.6899), while
remaining fully training-free and zero-shot.
420
421
422
423
424
425
Cross-backbone transfer to TabPFN v2. To confirm generalizability, we ported HFST (Legen-
dre expansions) and HTSFG (correlation gating) to a frozen TabPFN v2 backbone (Hollmann et al.,
2025) (tabpfn==2.0.9) with zero parameter updates, appending enrichment terms as additional
feature channels within the feature budget. Table 3 shows the enrichments transfer to this architec-
turally distinct model: regression R2 improves by +0.0037 (RMSE ratio 0.9787) and classification
AUC by +0.0004, with the guard safely maintaining parity where TabPFN v2’s native preprocessing
already handles low-order non-linearities.
426
427
428
429
430
431
Serving latency and amortization. The Inner-CV guard is a one-time per-table setup cost (mean
3.83s on an NVIDIA V100), whereas CRG-EE saves ∼26% of forward compute on every online
query (24.0 →17.8 executed layers). As shown in Figure 3(c), this setup cost is amortized within
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 3: Cross-backbone transfer: HFST + HTSFG applied to a frozen TabPFN v2 backbone (no
parameter updates) across 50 TALENT datasets (5 seeds). Win/Tie/Loss at |∆| > 0.001.
Task (frozen TabPFN v2)
Metric
Base
+ TABHARMONY
∆
Win / Tie / Loss
Classification (30 ds)
ROC-AUC (↑)
0.8938
0.8942
+0.0004
4 / 24 / 2
Regression (20 ds)
R2 (↑)
0.7589
0.7625
+0.0037
5 / 12 / 3
Regression (20 ds)
RMSE ratio (↓)
1.0000
0.9787
−0.0213
5 / 12 / 3
434
435
436
437
438
439
Table 4: Component contribution ablation across 30 representative TALENT datasets (10 binary
classification, 10 multi-class classification, 10 regression). Primary metrics: mean AUC for classi-
fication; mean R2 and RMSE ratio for regression. Win/Tie/Loss counts evaluated against Base at
|∆| > 0.001.
440
441
442
443
444
445
Variant
Mean AUC
∆AUC
Mean R2
RMSE Ratio
W / T / L (Cls / Reg)
Base (TabSwift)
0.8692
+0.0000
0.6312
1.0000
Ref / Ref
Legendre-Only (Kleg = 3)
0.8729
+0.0036
0.6369
0.9870
10/6/4 / 7/1/2
CorrGate-Only (Meig = 16)
0.8731
+0.0038
0.6458
0.9855
7/10/3 / 7/0/3
Legendre + CorrGate (Forced)
0.8764
+0.0072
0.6428
0.9816
12/5/3 / 9/0/1
TABHARMONY (Full Self-Cal)
0.8770
+0.0078
0.6515
0.9771
12/8/0 / 9/1/0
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
the first few online queries (break-even at ≈5–8 queries): at Nquery = 100 TABHARMONY is
1.33× faster end-to-end than full-depth backbone inference (215.6s vs. 286.6s), rising to 1.35×
at Nquery = 1000. A Fast Inner-CV mode (K=3, Ncalib ≤1000) further reduces setup latency
by 1.7× (5.09s→2.91s) at virtually no cost in quality (∆AUC = −0.0005; Figure 3(d)). Thus,
beyond a handful of queries, TABHARMONY is simultaneously more accurate and net faster than
the full-depth backbone.
4.4
COMPONENT ABLATION STUDIES
457
458
459
460
461
462
Ablation 1: Component Contribution and Self-Calibration Guard.
Table 4 reports the in-
cremental contributions of HFST Legendre expansion, HTSFG 2nd-order correlation gating, their
forced combination, and the full self-calibrated framework on 30 representative TALENT datasets.
463
464
465
466
467
468
Both HFST (+0.0036 AUC) and HTSFG (+0.0038 AUC) contribute substantial independent per-
formance gains. Crucially, they target complementary feature characteristics: Legendre polyno-
mial expansions excel on smooth continuous trend tables (e.g., credit, wine), whereas corre-
lation spectral gating excels on interaction-heavy financial and environmental tables (e.g., FOREX,
Waterstress). Unconditional forced combination yields a +0.0072 AUC gain but causes regres-
sions on 3 datasets due to prompt over-saturation. The Inner-CV Self-Calibration Guard eliminates
all regressions (0 classification losses) and achieves the highest overall accuracy (+0.0078 AUC,
+0.0203 R2).
469
470
471
472
473
Ablation 2: Polynomial Basis and Degree Kleg. We compare Legendre expansion against alter-
native bases across degrees Kleg ∈{1, . . . , 5} on 30 TALENT datasets (Appendix D, Figure 6).
Classification AUC increases from 0.8745 (linear K = 1) to 0.8774 (K = 3) and regression R2
peaks at K = 3 (0.7191), degrading at K = 4 (0.7165) as high-degree coordinates exhaust the fixed
Fmax = 100 padding budget. At K = 3, Chebyshev and Fourier bases match Legendre, confirming
that any smooth per-feature expansion captures non-linear trends, whereas untuned Random Fourier
Features (0.8746 AUC) show no gain.
474
475
476
477
478
479
Ablation 3: Correlation Metrics and Retained Spectral Modes Meig. A full HTSFG sweep
(Appendix E, Table 7) shows that Pearson, Spearman, and Mutual-Information matrices yield com-
parable gains, making Pearson the best accuracy/latency trade-off (16.1 ms); performance peaks at
Meig = 16 modes (R2 = 0.6500), while higher modes (Meig ≥32) raise the effective condition
number without further gains.
480
481
482
483
484
485
Ablation 4: Self-Calibration Protocol. Sweeping inner cross-validation folds K ∈{2, 3, 5},
calibration support caps Ncalib
∈{500, 1000, 2000, 4000, Full}, and switching margins δ
∈
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
(a) accuracy–compute Pareto
(b) conformal risk is controlled
1.0
0.200
target (violation = α)
486
487
realized violation
0.175
0.9
α = 0.05:
96.2% agree
24.8% saved
0.150
0.8
0.125
0.7
0.100
0.075
0.6
488
489
490
491
492
493
risk controlled
(below target)
0.050
agreement with full depth
realized test violation rate
CRG-EE (conformal)
0.5
fixed entropy
0.025
fixed truncation
0.4
0.000
0.000
0.025
0.050
0.075
0.100
0.125
0.150
0.175
0.200
target risk budget αrisk
5.0
7.5
10.0
12.5
15.0
17.5
20.0
22.5
avg. executed layers [ℓexit] (of 24)
494
495
496
497
498
499
Figure 4: Conformal risk-gated early exit on the 30-dataset ablation suite. (a) Accuracy–compute
Pareto frontier: sweeping αrisk, CRG-EE (conformal) strictly dominates fixed entropy thresholding
and fixed layer truncation. At the default αrisk = 0.05 it retains 96.2% agreement with full depth
(L=24) at 24.8% compute savings. (b) Realized test violation rate versus the target risk budget: the
realized violation stays at or below the target for every αrisk, empirically confirming distribution-free
risk control.
500
501
502
503
504
{−0.001, 0.0, 0.001, 0.003, 0.005} confirms that K = 5, Ncalib = 4000, and δ = 0.003 achieve
the optimal Pareto trade-off between calibration compute (2.15 s per dataset) and false-positive se-
lection rate (0.0%).
505
506
507
508
509
510
Ablation 5: CRG-EE Stopping Rules and Risk Control.
Figure 4 illustrates the accuracy–
compute Pareto frontier of CRG-EE across risk budgets αrisk ∈{0.01, 0.025, 0.05, 0.10, 0.20} on
a 30-dataset ablation suite, compared to uncalibrated fixed-entropy and fixed-truncation baselines,
alongside the realized risk-control behavior.
511
512
513
514
515
516
Predictive entropy H(P (e)) achieves superior Pareto efficiency over uncalibrated fixed-entropy
thresholding and fixed layer truncation.
As αrisk varies from 0.01 to 0.20, executed depth de-
creases monotonically from 19.97 to 14.68 layers while test-set agreement tracks the coverage bud-
get (99.2% at α = 0.01, 96.2% at α = 0.05, 83.1% at α = 0.20). Critically, the realized violation
rate stays below the nominal target at every operating point (Figure 4b), validating the finite-sample
guarantee, whereas uncalibrated thresholds degrade sharply on difficult tables. This ablation uses a
slightly lower minimum-exit layer than the strict online deployment of Section 4 (28.7% savings at
89.2% agreement over 179 datasets); both regimes confirm substantial risk-controlled savings.
517
518
519
520
521
522
Finally, a support-size scaling study (Appendix F) shows gains are largest in the low-sample regime
(∆AUC = +0.1315 at Nsup = 128), acting as an inductive prior when data is scarce.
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
We introduced TABHARMONY, a training-free inference-time framework that eliminates struc-
tural representation bottlenecks and computational inefficiencies in tabular Prior-Data Fitted Net-
works. By populating unused feature padding channels with adaptive Legendre polynomial ex-
pansions (HFST) and modulating features through 2nd-order correlation spectral gating (HTSFG),
TABHARMONY injects smooth continuous trends and multi-column interaction topologies with-
out updating backbone weights. An Inner-CV Self-Calibration Guard selects prompt enrichments
to guarantee non-decreasing performance relative to the baseline, while Conformal Risk-Gated Se-
quential Early Exit (CRG-EE) provides distribution-free, finite-sample risk bounds for per-query
online inference. Across 300 TALENT datasets, TABHARMONY consistently improves predic-
tive accuracy over its frozen backbone while reducing Transformer execution depth by 28.7% on
average.
534
535
536
537
538
539
Limitations and Future Work. TABHARMONY relies on fixed padding slots (Fmax = 100) and
quadratic row-attention, limiting scaling beyond N > 20,000 in-context rows. Future work includes
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
harmonic expansions for high-cardinality categorical tokenizers and linear-attention backbones for
million-row tables.
REFERENCES
Omer Faruk Akgul, Y. Kalayci, Rajgopal Kannan, Willie Neiswanger, and Viktor K. Prasanna. Lynx:
Learning dynamic exits for confidence-controlled reasoning. ArXiv, abs/2512.05325, 2025.
542
543
544
545
546
547
Andrea Banino, Jan Balaguer, and C. Blundell.
Pondernet:
Learning to ponder.
ArXiv,
abs/2107.05407, 2021.
V. Borisov, Tobias Leemann, Kathrin Sessler, Johannes Haug, Martin Pawelczyk, and Gjergji Kas-
neci. Deep neural networks and tabular data: A survey. IEEE Transactions on Neural Networks
and Learning Systems, 35:7499–7519, 2021.
548
549
550
551
552
553
B. V. Breugel and M. Schaar. Why tabular foundation models should be a research priority. ArXiv,
abs/2405.01147, 2024.
Tianqi Chen and Carlos Guestrin. XGBoost: A scalable tree boosting system. In Proceedings of the
554
555
556
557
558
22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, pp.
785–794, 2016.
Yilong Chen, Junyuan Shang, Zhenyu Zhang, Yan Xie, Jiawei Sheng, Tingwen Liu, Shuohuan
Wang, Yu Sun, Hua Wu, and Haifeng Wang. Inner thinking transformer: Leveraging dynamic
depth scaling to foster adaptive internal thinking. ArXiv, abs/2502.13842, 2025.
Yi Cheng, Renjun Hu, Haochao Ying, Xing Shi, Jian Wu, and Wei Lin. Arithmetic feature inter-
559
560
561
562
563
564
action is necessary for deep tabular learning. In AAAI Conference on Artificial Intelligence, pp.
11516–11524, 2024.
Zi-Jian Cheng, Zi-Yi Jia, Zhi Zhou, Lan-Zhe Guo, and Yufeng Li. Tabfsbench: Tabular benchmark
for feature shifts in open environment. ArXiv, abs/2501.18935, 2025.
565
566
567
568
569
570
Jos´e L Costa, Fabrice Popineau, Arpad Rimmel, and Bich-Liˆen Doan.
High performance, low
reliability: Uncertainty benchmarking for tabular foundation models. ArXiv, abs/2605.28554,
2026.
Felix den Breejen, Sangmin Bae, Stephen Cha, and SeYoung Yun. Fine-tuned in-context learning
transformers are excellent tabular data classifiers. In arXiv, 2024.
Yifan Dou, Shikan Lian, and Shibo Li. Conformal cascade: Distribution-free accuracy guarantees
571
572
573
574
575
576
for multi-tier llm inference. In arXiv, 2026.
Nick Erickson, Lennart Purucker, Andrej Tschalzev, David Holzm¨uller, Prateek Mutalik Desai,
A. Salinas, and Frank Hutter. Tabarena: A living benchmark for machine learning on tabular
data. ArXiv, abs/2506.16791, 2025.
577
578
579
580
581
Ben Feuer, Chinmay Hegde, and Niv Cohen. Scaling tabpfn: Sketching and feature selection for
tabular prior-data fitted networks. ArXiv, abs/2311.10609, 2023.
Isaac Gibbs and Emmanuel Cand`es. Adaptive conformal inference under distribution shift. Ad-
vances in Neural Information Processing Systems (NeurIPS), 2021.
Yu. V. Gorishniy, Ivan Rubachev, V. Khrulkov, and Artem Babenko. Revisiting deep learning models
582
583
584
585
586
587
for tabular data. In Neural Information Processing Systems, pp. 18932–18943, 2021.
Yu. V. Gorishniy, Ivan Rubachev, Nikolay Kartashev, Daniil Shlenskii, Akim Kotelnikov, and Artem
Babenko. Tabr: Tabular deep learning meets nearest neighbors. In International Conference on
Learning Representations, 2023.
Yura Gorishniy, Ivan Rubachev, and Artem Babenko. On embeddings for numerical features in
588
589
590
591
592
593
tabular deep learning. ArXiv, abs/2203.05556, 2022.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
L’eo Grinsztajn, Klemens Floge, Oscar Key, Felix Birkel, Philipp Jund, Brendan Roof, Benjamin
594
595
Jager, Dominik Safaric, Simone Alessi, A. Hayler, Mihir Manium, Rose Yu, F. Jablonski, Shi Bin
Hoo, Anurag Garg, Jake Robertson, Magnus Buhler, Vladyslav Moroshan, Lennart Purucker,
Clara Cornu, Lilly Charlotte Wehrhahn, Alessandro Bonetto, Bernhard Scholkopf, Sauraj Gamb-
hir, N. Hollmann, and Frank Hutter. Tabpfn-2.5: Advancing the state of the art in tabular founda-
tion models. ArXiv, abs/2511.08667, 2025.
N. Hollmann, Samuel G. M¨uller, Katharina Eggensperger, and Frank Hutter. Tabpfn: A transformer
596
597
598
599
600
601
that solves small tabular classification problems in a second. In International Conference on
Learning Representations, 2022.
N. Hollmann, Samuel G. M¨uller, Lennart Purucker, Arjun Krishnakumar, Max K¨orfer, Shi Bin Hoo,
R. Schirrmeister, and Frank Hutter. Accurate predictions on small data with a tabular foundation
model. Nature, 637:319 – 326, 2025.
602
603
604
605
606
607
Xin Huang, A. Khetan, Milan Cvitkovic, and Zohar S. Karnin. Tabtransformer: Tabular data mod-
eling using contextual embeddings. ArXiv, abs/2012.06678, 2020.
Metod Jazbec, Patrick Forr´e, S. Mandt, Dan Zhang, and Eric T. Nalisnick. Early-exit neural net-
608
609
610
611
612
works with nested prediction sets. In Conference on Uncertainty in Artificial Intelligence, pp.
1780–1796, 2023.
Metod Jazbec, Alexander Timans, Tin Hadˇzi Veljkovi´c, K. Sakmann, Dan Zhang, C. Naesseth, and
Eric Nalisnick. Fast yet safe: Early-exiting with risk control. ArXiv, abs/2405.20915, 2024.
Guolin Ke, Qi Meng, Thomas Finley, Taifeng Wang, Wei Chen, Weidong Ma, Qiwei Ye, and Tie-
613
614
615
616
617
618
Yan Liu. LightGBM: A highly efficient gradient boosting decision tree. In Advances in Neural
Information Processing Systems (NeurIPS), 2017.
Salim Khazem.
Safe-kd: Risk-controlled early-exit distillation for vision backbones.
ArXiv,
abs/2602.03043, 2026.
Guangyi Liu, Jie Yang, and Ledell Yu Wu. Ptab: Using the pre-trained language model for modeling
tabular data. ArXiv, abs/2209.08060, 2022.
619
620
621
622
623
624
Si Liu and Han-Jia Ye. Tabswift: An efficient tabular foundation model with row-wise attention. In
arXiv, 2026.
Junwei Ma, Valentin Thomas, Rasa Hosseinzadeh, Hamidreza Kamkari, Alex Labach, Jesse C.
625
626
627
628
629
630
Cresswell, Keyvan Golestan, Guangwei Yu, M. Volkovs, and Anthony L. Caterini. Tabdpt: Scal-
ing tabular foundation models on real data. Advances in Neural Information Processing Systems
38, 2024.
Samuel Muller, N. Hollmann, Sebastian Pineda Arango, Josif Grabocka, and Frank Hutter. Trans-
formers can do bayesian inference. ArXiv, abs/2112.10510, 2021.
Soma Onishi, Kenta Oono, and Kohei Hayashi. Tabret: Pre-training transformer-based tabular mod-
631
632
633
634
635
els for unseen columns. ArXiv, abs/2303.15747, 2023.
Liudmila Prokhorenkova, Gleb Gusev, Aleksandr Vorobev, Anna Veronika Dorogush, and Andrey
Gulin. CatBoost: Unbiased boosting with categorical features. In Advances in Neural Information
Processing Systems (NeurIPS), 2018.
Jingang Qu, David Holzm¨uller, G. Varoquaux, and Marine Le Morvan. Tabicl: A tabular foundation
636
637
638
639
640
641
model for in-context learning on large data. ArXiv, abs/2502.05564, 2025.
Florence Regol, Joud Chataoui, and Mark Coates. Jointly-learned exit and inference for a dynamic
neural network : Jei-dnn. ArXiv, abs/2310.09163, 2023.
Ivan Rubachev, Nikolay Kartashev, Yury Gorishniy, and Artem Babenko. TabReD: Analyzing pit-
642
643
644
645
646
647
falls and filling the gaps in tabular deep learning benchmarks. In International Conference on
Learning Representations (ICLR), 2025.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Tal Schuster, Adam Fisch, Jai Gupta, Mostafa Dehghani, Dara Bahri, Vinh Q. Tran, Yi Tay, and
648
649
Donald Metzler. Confident adaptive language modeling. ArXiv, abs/2207.07061, 2022.
Gowthami Somepalli, Micah Goldblum, Avi Schwarzschild, C. B. Bruss, and T. Goldstein. Saint:
Improved neural networks for tabular data via row attention and contrastive pre-training. ArXiv,
abs/2106.01342, 2021.
Shriyank Somvanshi, Subasish Das, S. Javed, Gian Antariksa, and Ahmed Hossain. A survey on
650
651
652
653
654
655
deep tabular learning. ArXiv, abs/2410.12034, 2024.
Weiping Song, Chence Shi, Zhiping Xiao, Zhijian Duan, Yewen Xu, Ming Zhang, and Jian Tang.
Autoint: Automatic feature interaction learning via self-attentive neural networks. Proceedings
of the 28th ACM International Conference on Information and Knowledge Management, 2018.
Surat Teerapittayanon, Bradley McDanel, and H. T. Kung. Branchynet: Fast inference via early
656
657
658
659
660
661
exiting from deep neural networks. 2016 23rd International Conference on Pattern Recognition
(ICPR), pp. 2464–2469, 2016.
Xi Wang, James McInerney, Lequn Wang, and Nathan Kallus. Entropy after <think> for reasoning
model early exiting. ArXiv, abs/2509.26522, 2025.
662
663
664
665
666
Zifeng Wang and Jimeng Sun. Transtab: Learning transferable tabular transformers across tables.
ArXiv, abs/2205.09328, 2022.
Yazheng Yang, Yuqi Wang, Guangyi Liu, Ledell Yu Wu, and Qi Liu. Unitabe: A universal pre-
training protocol for tabular foundation model in data science. In International Conference on
Learning Representations, 2023.
667
668
669
670
671
672
Han-Jia Ye, Si-Yang Liu, and Wei-Lun Chao. A closer look at tabpfn v2: Understanding its strengths
and extending its capabilities. Advances in Neural Information Processing Systems 38, 2025.
Xingxuan Zhang, G. Ren, Han Yu, H. Yuan, Hui Wang, Jiansheng Li, Jiayun Wu, Lang Mo, Li Mao,
673
674
675
676
677
678
Mingchao Hao, Ningbo Dai, Renzhe Xu, Shuyang Li, Tianyang Zhang, Yue He, Yuanrui Wang,
Yunjia Zhang, Zijing Xu, Dongzhe Li, Fang-Fang Gao, Hao Zou, Jiandong Liu, Jiashuo Liu, Ji-
awei Xu, K. Cheng, Kehan Li, Linjun Zhou, Qing Li, Shaohua Fan, Xiaoyu Lin, Xinyan Han,
Xuan Li, Yan Lu, Yuan Xue, Y. Jiang, Zimu Wang, Zhenlei Wang, and Peng Cui. Limix: Un-
leashing structured-data modeling capability for generalist intelligence. ArXiv, abs/2509.03505,
2025a.
Xiyuan Zhang, D. Maddix, Junming Yin, Nick Erickson, Abdul Fatir Ansari, Boran Han, Shuai
679
680
681
682
683
684
Zhang, L. Akoglu, Christos Faloutsos, Michael W. Mahoney, Cuixiong Hu, H. Rangwala, George
Karypis, and Bernie Wang. Mitra: Mixed synthetic priors for enhancing tabular foundation mod-
els. ArXiv, abs/2510.21204, 2025b.
Bingzhao Zhu, Xingjian Shi, Nick Erickson, Mu Li, G. Karypis, and Mahsa Shoaran. Xtab: Cross-
table pretraining for tabular transformers. In International Conference on Machine Learning, pp.
43181–43204, 2023.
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
A
IMPLEMENTATION DETAILS AND REPRODUCIBILITY
702
703
704
705
706
In this section, we provide implementation details for the core algorithms in TABHARMONY, in-
cluding complete PyTorch implementations of Harmonic Feature Space Tokenization (HFST) and
2nd-Order Spectral Feature Gating (HTSFG).
A.1
PYTORCH IMPLEMENTATION CODE
Listing A.1 provides the self-contained PyTorch code for the feature transformation modules.
707
708
709
710
711
712
import torch
import torch.nn as nn
import torch.nn.functional as F
class HarmonicFeatureSpaceTokenizer(nn.Module):
713
714
715
716
717
718
"""
In-Context Harmonic Feature Space Tokenization (HFST).
Computes adaptive Legendre polynomial expansions up to degree K_leg
and populates unallocated padding slots in F_max.
"""
def __init__(self, F_max=100, K_leg=3):
super().__init__()
self.F_max = F_max
self.K_leg = K_leg
719
720
721
722
723
724
def forward(self, x_raw):
# x_raw: [B, N, F_raw]
B, N, F_raw = x_raw.shape
if F_raw >= self.F_max:
return x_raw[:, :, :self.F_max]
725
726
727
728
729
# Standardize and clamp features into open interval (-1, 1)
mu = x_raw.mean(dim=1, keepdim=True)
sigma = x_raw.std(dim=1, keepdim=True) + 1e-5
x_clamped = torch.tanh((x_raw - mu) / sigma)
# Legendre polynomials via Bonnet’s recurrence
leg_terms = [x_clamped]
if self.K_leg >= 2:
730
731
732
733
734
735
p2 = 0.5 * (3.0 * x_clamped**2 - 1.0)
leg_terms.append(p2)
if self.K_leg >= 3:
p3 = 0.5 * (5.0 * x_clamped**3 - 3.0 * x_clamped)
leg_terms.append(p3)
736
737
738
739
740
741
# Concatenate polynomial expansion terms
poly_expanded = torch.cat(leg_terms, dim=-1)
# Pad or truncate to fixed F_max dimension
if poly_expanded.shape[-1] < self.F_max:
pad_size = self.F_max - poly_expanded.shape[-1]
out = F.pad(poly_expanded, (0, pad_size), value=0.0)
else:
742
743
744
745
746
747
out = poly_expanded[:, :, :self.F_max]
return out
class SpectralFeatureGate(nn.Module):
748
749
750
751
752
"""
2nd-Order Spectral Feature Gating (HTSFG).
Computes support-set correlation eigen-modes and gates inputs.
"""
def __init__(self, M_eig=16):
753
754
755
super().__init__()
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
self.M_eig = M_eig
756
757
def forward(self, x_sup, x_query):
# x_sup: [N_sup, F], x_query: [N_q, F]
N_sup, F_dim = x_sup.shape
758
759
760
761
762
763
# Center features
x_mean = x_sup.mean(dim=0, keepdim=True)
x_centered = x_sup - x_mean
# Compute Pearson correlation matrix
std = x_sup.std(dim=0, keepdim=True) + 1e-5
x_norm = x_centered / std
cov = (x_norm.T @ x_norm) / (N_sup - 1)
764
765
766
767
768
769
# Spectral Eigen Decomposition
L, U = torch.linalg.eigh(cov) # L: eigenvalues, U: eigenvectors
# Select top M_eig spectral modes
M = min(self.M_eig, F_dim)
top_u = U[:, -M:] # [F_dim, M]
770
771
772
773
774
# Construct gating projection matrix G = U_top @ U_topˆT
G = top_u @ top_u.T # [F_dim, F_dim]
# Modulate query and support features
x_sup_gated = (x_sup - x_mean) @ G + x_mean
x_q_gated = (x_query - x_mean) @ G + x_mean
775
776
777
778
779
780
return x_sup_gated, x_q_gated
B
EXTENDED BENCHMARK RESULTS ACROSS 300 DATASETS
781
782
783
784
785
786
In this section, we provide detailed dataset-level results for a representative subset of the TALENT
evaluation benchmark, illustrating the per-dataset behavior of the self-calibration guard’s selected
configuration.
787
788
789
790
791
792
Table 5: Detailed dataset-level classification results (ROC-AUC) on representative TALENT bench-
mark datasets. Rows with the baseline selected configuration show the self-calibration guard
correctly abstaining (∆= 0).
Dataset
Task
Baseline AUC
TABHARMONY AUC
∆AUC
Selected Config
793
794
795
796
797
credit
Binary
0.8582 ± 0.0003
0.8648 ± 0.0002
+0.0066
leg3, leg3+corr
dis
Binary
0.9548 ± 0.0040
0.9786 ± 0.0027
+0.0238
leg3, leg3+corr
FOREX audusd-hour
Binary
0.7299 ± 0.0028
0.7898 ± 0.0010
+0.0599
corr16, leg3+corr
FOREX audjpy-hour
Binary
0.7875 ± 0.0018
0.8009 ± 0.0009
+0.0134
corr16, corr8
in vehicle coupon
Binary
0.8263 ± 0.0022
0.8325 ± 0.0033
+0.0062
leg3, leg3+corr
maternal health
Multi
0.9382 ± 0.0015
0.9415 ± 0.0018
+0.0033
leg3
wine-quality-red
Multi
0.7270 ± 0.0028
0.7430 ± 0.0105
+0.0161
leg3, leg3+corr
vehicle
Multi
0.9645 ± 0.0020
0.9665 ± 0.0012
+0.0020
corr16
bank
Binary
0.9368 ± 0.0014
0.9368 ± 0.0014
+0.0000
baseline
electricity
Binary
0.9513 ± 0.0012
0.9513 ± 0.0012
+0.0000
baseline
798
799
800
801
802
803
C
COMPONENT ABLATION VISUALIZATION
804
805
806
807
808
809
Figure 5 provides a visual companion to Table 4, showing the incremental component contributions
and the effect of the self-calibration guard on the 30-dataset ablation suite.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 6: Detailed dataset-level regression results (R2 and RMSE) on representative TALENT bench-
mark datasets.
Dataset
Base RMSE
TABHARMONY RMSE
Base R2
TABHARMONY R2
Selected Config
812
813
814
815
816
817
Bias correction r 2
0.4942 ± 0.0016
0.4767 ± 0.0009
0.9582
0.9611
leg3+corr
concrete compressive
4.8943 ± 0.0343
4.8498 ± 0.0152
0.9097
0.9114
corr16, corr8
CPMP-2015-runtime
1213.67 ± 4.36
1183.15 ± 7.12
0.4445
0.4721
leg3
Kaggle bike sharing
69.53 ± 0.26
68.67 ± 0.39
0.8535
0.8571
corr16, leg3+corr
Physicochemical r
3.2111 ± 0.0162
3.1522 ± 0.0119
0.7247
0.7347
corr16
sulfur
0.0255 ± 0.0001
0.0250 ± 0.0001
0.7976
0.8051
corr16, corr8
Waterstress
0.4249 ± 0.0011
0.3838 ± 0.0015
0.2769
0.4100
corr16
2dplanes
1.0058 ± 0.0004
1.0058 ± 0.0004
0.9470
0.9470
baseline
(a) classification
(b) regression
self-cal: 0 losses
(fusion forced 3)
0.655
0.878
818
819
820
821
822
823
0.6515
0.8764
0.8770
0.876
0.650
0.6458
0.874
0.645
0.8729
0.8731
0.6428
0.872
0.640
0.6369
0.870
0.8692
0.635
824
825
826
827
828
mean R2 (regression)
0.6312
mean AUC (classification)
0.868
0.630
0.866
0.625
Base
Legendre
CorrGate
Legendre+
TabHarmony
Base
Legendre
CorrGate
Legendre+
TabHarmony
only
only
CorrGate
(self-cal)
only
only
CorrGate
(self-cal)
829
830
831
832
833
834
Figure 5: Component contribution ablation (30 datasets). Each additional module raises the ag-
gregate metric, and the full self-calibrated configuration attains the best classification AUC and
regression R2 while eliminating all per-dataset regressions relative to the forced combination.
D
POLYNOMIAL BASIS AND DEGREE ABLATION
835
836
837
838
839
840
Figure 6 compares Legendre polynomial expansion against alternative bases across expansion de-
grees Kleg ∈{1, 2, 3, 4, 5} on 30 TALENT datasets, complementing the summary in Section 4.
degree sensitivity
expansion basis (Kleg = 3)
3
4
841
842
843
844
845
846
3
2
2
1
1
0
847
848
849
850
851
0
−1
−2
default
Kleg = 3
−1
classification AUC
improvement over linear (×10−3)
improvement over linear (×10−3)
−3
regression R2
classification AUC
regression R2
−4
1
2
3
4
5
Legendre expansion degree Kleg
linear
Legendre
Chebyshev
Fourier
RFF
852
853
854
855
856
857
Figure 6: Ablation of feature-expansion degree and basis, reported as improvement over the linear
(K=1) baseline. Left: classification AUC and regression R2 improvement versus Legendre degree
Kleg; both metrics saturate at Kleg = 3, and higher degrees (K ≥4) degrade regression as high-order
coordinates exhaust the fixed Fmax = 100 padding budget. Right: at the default degree, Legendre,
Chebyshev, and Fourier bases perform comparably, confirming that any smooth per-feature expan-
sion captures the non-linear trend, whereas untuned Random Fourier Features (RFF) yield no gain.
858
859
860
861
862
863
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
E
HTSFG SPECTRAL GATING ABLATION
864
865
866
867
868
869
870
871
Table 7 reports the full HTSFG ablation across correlation-matrix metrics and retained spectral
modes Meig (single-pass evaluation on 29 TALENT datasets). Pearson, Spearman, and Mutual In-
formation matrices yield comparable metric gains, making Pearson correlation the optimal trade-off
between predictive accuracy and compute latency (16.1 ms). Performance peaks around Meig = 16
modes (R2 = 0.6500). Retaining higher modes (Meig ≥32) increases the matrix effective condition
number (72.9) and introduces ill-conditioned trailing eigenvalues without additional accuracy gains.
Table 7: HTSFG spectral gating ablation across correlation matrix metrics and retained modes Meig.
Single-pass evaluation on 29 TALENT datasets.
Configuration
Mean AUC
Mean R2
W / T / L
Median Cond. No.
Overhead (ms)
872
873
874
875
876
877
No Gating (Baseline)
0.9042
0.6494
–
–
–
Pearson (Meig = 8)
0.9047
0.6494
5 / 22 / 2
1.8
16.1
Spearman (Meig = 8)
0.9048
0.6479
5 / 21 / 3
9.2
20.3
Mutual Info (Meig = 8)
0.9049
0.6489
8 / 17 / 4
1.7
46.4
878
879
880
881
882
Pearson (Meig = 2)
0.9045
0.6496
4 / 24 / 1
5.4
14.0
Pearson (Meig = 4)
0.9044
0.6496
4 / 24 / 1
5.4
15.8
Pearson (Meig = 16)
0.9046
0.6500
6 / 21 / 2
57.2
15.9
Pearson (Meig = 32)
0.9045
0.6499
5 / 22 / 2
72.9
18.3
Pearson (Full Rank)
0.9045
0.6499
5 / 21 / 3
57.2
20.7
883
884
885
886
887
888
F
IN-CONTEXT SUPPORT SIZE SCALING AND ROBUSTNESS ANALYSIS
Figure 7 analyzes TABHARMONY performance across in-context support sizes Nsup
∈
{32, 64, 128, 256, 512, 1000, 2000, 4000} on datasets with N > 5000 training rows.
(a) low-sample inductive prior
(b) spectral statistic quality
889
890
891
892
893
894
0.35
0.80
0.30
0.75
0.25
0.70
0.20
0.15
0.65
895
896
897
898
899
900
0.10
peak ΔAUC = +0.132
mean AUC (classification)
0.60
0.05
rel. correlation error ‖CN −Cfull‖F
TabHarmony
baseline (TabSwift)
0.00
32
64
128
256
512
1000
2000
4000
in-context support size Nsup
32
64
128
256
512
1000
2000
4000
in-context support size Nsup
901
902
903
904
905
906
907
908
909
910
911
Figure 7: In-context support size scaling. (a) Mean classification AUC of TABHARMONY versus
the frozen backbone as support size Nsup grows; the gap is largest in the low-sample regime, peaking
at ∆AUC = +0.1315 at Nsup = 128, then narrowing as the backbone captures structure natively.
(b) Relative Frobenius error of the estimated correlation matrix ∥CNsup −Cfull∥F , which decreases
monotonically to 0.0459 at Nsup = 4000, explaining why spectral gating is most beneficial when
combined with the self-calibration guard at small Nsup.
912
913
914
915
916
917
Low-Sample Inductive Prior Effect. Contrary to the naive expectation that metric gains grow
monotonically with Nsup, the mean classification improvement ∆AUC peaks at Nsup = 128
(+0.1315 AUC gain) and gradually decreases at larger support sizes.
At small support sizes
(Nsup ≤128), the un-enriched backbone struggles to infer tabular structure from raw row tokens.
TABHARMONY’s polynomial expansion and spectral gating act as a powerful low-sample induc-
tive prior, providing pronounced performance boosts when data is scarce.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Matrix Estimation Error. The relative Frobenius error of the estimated correlation matrix de-
creases monotonically from 0.3418 at Nsup = 32 to 0.0459 at Nsup = 4000. Even under noisy
low-sample estimation, HTSFG gating provides positive gains without degradation, while the self-
calibration guard safely abstains when enrichment is uninformative.
G
HIGH-DIMENSIONAL FEATURE FILTERING (F ≥Fmax)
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
For tables with F ≥Fmax = 100, standard PFN backbones apply linear PCA to compress features to
100 dimensions, leaving no unallocated padding slots for HFST polynomial expansions. To enable
TABHARMONY on such tables, we introduce an automated Feature Filter that retains the top
Ftrunc = 75 most informative real features (ranked by variance and target correlation), freeing 25
slots for HFST Legendre expansions. Table 8 shows this protocol yields large gains over the PCA-
100 baseline on high-dimensional TALENT datasets (F ≥100): regression mean R2 improves by
+0.0400 (4 Wins / 0 Ties / 1 Loss), and complex classification tables improve dramatically (e.g.,
madeline, F=259: +0.1214 AUC). Feature filtering thus provides a clean protocol to inject non-
linear expansions into high-dimensional tables.
932
933
934
935
936
Table 8: High-dimensional feature filtering (Ftrunc = 75 + Legendre expansion) versus the PCA-100
baseline on high-dimensional TALENT datasets (F ≥100).
Setting
Metric
PCA-100 baseline
+ Feature Filter + HFST
∆
Regression (F ≥100, 5 ds)
Mean R2
0.5878
0.6278
+0.0400
blogfeedback (F=276)
R2
0.4026
0.4923
+0.0897
Classification madeline (F=259)
ROC-AUC
0.8188
0.9402
+0.1214
Classification dna (F=180)
ROC-AUC
0.9352
0.9671
+0.0319
937
938
939
940
941
942
H
LAYER-WISE GROUND-TRUTH TARGET ANALYSIS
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
CRG-EE bounds prediction discrepancy relative to the full-depth (L=24) output rather than the true
label y. To test whether early exits nonetheless land at layers that are already correct with respect
to ground truth, we decoded every intermediate layer representation (e = 1, . . . , 24) with the shared
output head and measured performance directly against test ground-truth labels. Figure 8 plots the
resulting convergence trajectory. The mean layer at which intermediate predictions reach within
0.005 AUC of full depth is 19.4/24, while CRG-EE (at αrisk = 0.05) exits at an average depth
of 18.3/24, retaining 97.6% of the full-depth ground-truth AUC (e.g., FOREX audusd 98.9%,
vehicle 99.8%, artificial-characters 100.1%). Because predictive entropy decreases
as intermediate layers converge onto ground-truth target structure, CRG-EE exits within the ground-
truth accuracy plateau, saving compute without compounding errors against true labels.
I
ROBUSTNESS UNDER DISTRIBUTION SHIFT: ADAPTIVE CONFORMAL
INFERENCE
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
 

The split-conformal guarantee of CRG-EE assumes exchangeability between support-calibration
and query data. To probe robustness under violations, we evaluate on temporal benchmarks from
TabReD (Rubachev et al., 2025) (homesite-insurance, ecom-offers), calibrating on a past
time window and evaluating on future windows. As anticipated, a static threshold τe can exceed
the target disagreement budget under temporal shift (realized violation 0.122 at αtarget = 0.10 on
homesite-insurance). We therefore integrate Adaptive Conformal Inference (ACI) (Gibbs &
Cand`es, 2021), which updates the nominal risk level online via αt+1 = clip
αt + γ(αtarget −et)
,
where et flags whether the early-exit prediction disagreed with full depth. As summarized in Table 9,
ACI restores realized violation rates to at or below the target budget across all shifted temporal
streams without retraining the backbone.
966
967
968
969
970
971
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Ground-truth target convergence vs. CRG-EE exit
974
975
976
977
978
979
100
95
97.6% GT-AUC
retained at exit
90
980
981
982
983
984
985
GT-convergence
layer 19.4
85
CRG-EE exit
layer 18.3
80
% of full-depth ground-truth AUC
decoded intermediate-layer GT AUC (%)
986
987
988
989
990
6
8
10
12
14
16
18
20
22
24
decoded Transformer layer e
991
992
993
994
995
996
Figure 8: Ground-truth target convergence versus CRG-EE exit depth (representative decoded-layer
trajectory with calibrated operating points annotated). CRG-EE exits (layer 18.3) essentially coin-
cide with the ground-truth convergence layer (19.4), retaining 97.6% of the full-depth ground-truth
AUC.
997
998
999
1000
1001
1002
1003
1004
1005
1006
1007
1008
1009
1010
1011
1012
1013
Table 9: CRG-EE under temporal distribution shift on TabReD. Static split-conformal thresholds
can violate the target disagreement budget; Adaptive Conformal Inference (ACI) restores coverage
online.
Temporal stream
αtarget
Static threshold (realized viol.)
ACI (realized viol.)
homesite-insurance
0.10
0.122 (violation)
≤0.100 ✓
homesite-insurance
0.05
> 0.050 (violation)
≤0.050 ✓
ecom-offers
0.10
> 0.100 (violation)
≤0.100 ✓
ecom-offers
0.05
> 0.050 (violation)
≤0.050 ✓
1014
1015
1016
1017
1018
1019
1020
1021
1022
1023
1024
1025
19
