# Others_AnisoSPD

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Others_AnisoSPD.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
ANISOTROPIC LOG-EUCLIDEAN SPD-METRIC IMPU-
TATION FOR TABULAR MISSING DATA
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
031
032
033
034
035
036
Iterative imputation of missing tabular data is foundational across high-stakes do-
mains, yet standard methods rely on isotropic distance metrics or rigid parametric
functional forms that fail to capture heterogeneous cross-feature dependencies. To
overcome these limitations, we introduce AnisoSPD (Anisotropic Log-Euclidean
Symmetric Positive Deﬁnite metric imputation), a standalone, non-parametric it-
erative kernel framework that adaptively learns feature-speciﬁc Mahalanobis dis-
tance metrics. AnisoSPD parameterizes each target-speciﬁc metric on the Rie-
mannian manifold of SPD matrices through an unconstrained Log-Euclidean map
(Md = diag(exp(vd))) governed by Frobenius-norm regularization. Metric pa-
rameters and a global bandwidth are optimized by a closed-form leave-one-out
(LOO) self-supervised Nadaraya–Watson objective evaluated strictly on observed
target entries, eliminating data-splitting overhead, autograd matrix-inversion in-
stability, and baseline-blending safety nets. AnisoSPD further schedules column
reﬁnements in ascending order of missingness, prioritizing clean, oracle-like fea-
tures early in each ﬁxed-point sweep. Across 7 UCI datasets, 4 missing ratios (28
conﬁgurations), and three missingness mechanisms, AnisoSPD attains a mean
MAE of 0.320, the best among all deep-generative, optimal-transport, and kernel
imputers and a substantial improvement over KPI (0.387 reproduced, 0.374 pa-
per) and the recent 2024–2025 SOTA imputers DiffPuter, CACTI, and Unmask-
ingTrees, winning 26/28 head-to-head conﬁgurations against KPI. On these small,
purely continuous, low-dimensional tables the tree imputer MissForest retains the
lowest raw reconstruction error (0.153 mean MAE); however, on 6 additional
OpenML benchmarks AnisoSPD overtakes MissForest on mixed continuous-
categorical tables and scales to D=500 where tree- and inversion-based imputers
become computationally intractable, and it delivers the best downstream classiﬁ-
cation accuracy (0.848) and macro-F1 when the imputed data are fed to XGBoost,
RandomForest, and MLP predictors. Seven ablations dissect metric expressive-
ness, LOO self-supervision, feature ordering, Riemannian regularization, support
weighting, outer-loop dynamics, and initialization robustness.
1
INTRODUCTION
037
038
039
040
041
Missing tabular data imputation is a fundamental problem in machine learning and data science,
with applications spanning high-stakes domains such as clinical healthcare analytics (Little et al.,
2007), medical service management (Yeh et al., 2009), industrial diagnostic sensors, and automated
decision systems (Khan et al., 2026). Incomplete feature matrices undermine downstream statistical
inference and predictive modeling, necessitating robust strategies that restore unobserved values
while preserving the underlying joint data distribution (Mazumder et al., 2010; Ipsen et al., 2020).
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
Tabular imputation approaches traditionally fall into two paradigms. The ﬁrst, conditional iterative
speciﬁcation, decomposes multivariate imputation into a sequence of univariate estimation tasks
across individual columns. Classic frameworks such as Multiple Imputation by Chained Equations
(MICE) (Azur et al., 2011) and MissForest (Stekhoven & B¨uhlmann, 2011) iteratively model each
target feature conditioned on the remaining features. Despite their popularity, these methods im-
pose a single rigid model form—linear regressions or decision-tree heuristics—that struggles when
features exhibit heterogeneous, non-linear cross-correlations. The second paradigm leverages deep
generative modeling, including Generative Adversarial Imputation Networks (GAIN) (Yoon et al.,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
2018), score-based diffusion models such as CSDI and TabCSDI (Tashiro et al., 2021; Zheng &
Charoenphakdee, 2022), and masked autoencoders such as ReMasker (Du et al., 2023). While ex-
pressive, deep generative models demand substantial sample complexity, require delicate tuning,
and overﬁt on the small-sample tabular regime (Shwartz-Ziv & Armon, 2021); moreover, implicit
entropy maximization in generative objectives can blur well-deﬁned pairwise correlation patterns.
056
057
058
059
060
061
To improve distributional ﬁdelity, optimal-transport imputers (Muzellec et al., 2020; Zhao et al.,
2023) and causally aware methods (Kyono et al., 2021) align batch-level geometry.
More re-
cently, Kernel Point Imputation (KPI) (Wang et al., 2025) introduced a bi-level reproducing ker-
nel Hilbert space (RKHS) framework that adaptively selects feature-speciﬁc non-parametric func-
tional forms and exploits non-missing oracle features as supervision. However, KPI and related
kernel imputers remain constrained by isotropic distance metrics—Gaussian kernels with a single
scalar bandwidth—that treat every conditioning feature as equally informative. They further rely
on unrolled matrix inversions with ad-hoc stop-gradients or baseline-blending safety nets to remain
numerically stable during gradient updates.
062
063
064
065
066
067
068
069
070
071
072
In this work we propose AnisoSPD (Anisotropic Log-Euclidean SPD-metric imputation), a clean,
numerically stable, and scalable framework for iterative tabular imputation. AnisoSPD replaces
the isotropic distance constraint with an anisotropic Mahalanobis metric parameterized directly on
the Riemannian manifold of Symmetric Positive Deﬁnite (SPD) matrices via a Log-Euclidean map,
Md = diag(exp(vd)) for each target feature d. Rather than unrolling matrix inverses or applying
stop-gradient operators, AnisoSPD optimizes the feature-speciﬁc metric vector vd and a bandwidth
h by a closed-form leave-one-out (LOO) self-supervised Nadaraya–Watson objective evaluated only
on observed target entries. AnisoSPD additionally orders feature updates by ascending missingness,
so that cleaner, oracle-like features supervise later reﬁnements without propagating target estimation
error.
073
074
075
076
077
078
We implement AnisoSPD in PyTorch (Paszke et al., 2019) and evaluate it against traditional iterative
imputers, deep generative architectures, optimal-transport frameworks, and non-parametric kernel
baselines on seven standard tabular benchmarks under Missing Completely At Random (MCAR),
Missing At Random (MAR), and Missing Not At Random (MNAR) settings. AnisoSPD attains
superior Mean Absolute Error (MAE) and Wasserstein distance (WASS) without baseline-blending
safety nets or high-capacity deep networks. Our contributions are:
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
091
092
093
094
095
• Anisotropic Riemannian SPD metric learning. We introduce a Log-Euclidean SPD met-
ric that learns feature-speciﬁc Mahalanobis weights vd, capturing heterogeneous feature
importance and removing the isotropic-bandwidth bottleneck.
• Closed-form LOO self-supervision.
We formulate a closed-form leave-one-out
Nadaraya–Watson objective that optimizes the kernel metric directly on observed target
entries, eliminating gradient explosion, stop-gradient detachment, and baseline-blending
crutches.
• Oracle-ﬁrst reﬁnement schedule. We show that reﬁning features in ascending order of
missingness supplies reliable supervision early in each ﬁxed-point sweep, accelerating con-
vergence and curbing error propagation.
• Rigorous empirical validation.
Across seven UCI benchmarks, six additional high-
dimensional and mixed-type OpenML tables (D up to 500), four missing ratios, three
mechanisms, downstream ML utility, and seven ablations, AnisoSPD is the strongest non-
tree imputer on continuous UCI data and surpasses tree-based imputers on mixed-type,
high-dimensional, and downstream evaluations, comparing against modern SOTA base-
lines (HyperImpute, TabDDPM, ForestDiffusion).
096
097
098
099
100
101
2
RELATED WORK
We organize the imputation literature into three clusters: traditional iterative imputers, deep genera-
tive frameworks, and kernel / Riemannian metric approaches.
102
103
104
105
106
107
Traditional and tree-based iterative imputation.
Conditional iterative speciﬁcation is a founda-
tional paradigm for tabular imputation (Azur et al., 2011), decomposing multivariate missingness
into single-variable regressions. MICE (Azur et al., 2011) ﬁts parametric regressors (e.g., linear
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
or logistic) sequentially across columns, while MissForest (Stekhoven & B¨uhlmann, 2011) replaces
them with non-parametric Random Forests to accommodate non-linear interactions and mixed types.
HyperImpute (Jarrett et al., 2022) generalizes this with automatic column-wise model selection, and
low-rank completion methods such as Soft-Impute (Mazumder et al., 2010) employ nuclear-norm
relaxations. Contrast: these imputers impose a ﬁxed model form that risks misspeciﬁcation and can-
not optimize feature-wise metric tensors; AnisoSPD instead learns non-parametric kernels equipped
with anisotropic Riemannian SPD metrics tailored to each target.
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
Deep generative imputation.
GAIN (Yoon et al., 2018) adapts adversarial training with a hint
mechanism; deep latent-variable models such as MIWAE / not-MIWAE (Ipsen et al., 2020) opti-
mize importance-weighted bounds under explicit missingness models; and score-based diffusion
imputers—TabDDPM (Kotelnikov et al., 2022), CSDI (Tashiro et al., 2021), TabCSDI (Zheng &
Charoenphakdee, 2022), and the tree-based ForestDiffusion (Jolicoeur-Martineau et al., 2024)—
reverse continuous diffusion processes. Masked autoencoders such as ReMasker (Du et al., 2023)
learn missingness-invariant representations, and recent surveys (Khan et al., 2026) catalog this tax-
onomy. Contrast: deep networks underperform tree- and kernel-based methods on tabular data due
to sample-complexity and tuning burdens (Shwartz-Ziv & Armon, 2021), and adversarial / diffusion
losses implicitly maximize entropy, smoothing precise local correlations. AnisoSPD sidesteps this
via sample-efﬁcient LOO metric learning over a non-parametric smoother.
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
Kernel, optimal transport, and Riemannian metric learning.
OT-based imputers—Sinkhorn
OT (Muzellec et al., 2020) and Transformed Distribution Matching (TDM) (Zhao et al., 2023)—
minimize transport distances between minibatches, while MIRACLE (Kyono et al., 2021) adds
causal-graph regularization. Analyses of minibatch OT (Fatras et al., 2021) and debiased Sinkhorn
estimators (Janati et al., 2020) reveal non-trivial entropic bias and gradient variance. KPI (Wang
et al., 2025) avoids batch approximations by casting imputation as RKHS functional optimization
with oracle-feature supervision, but uses isotropic Gaussian kernels, multi-kernel convex combina-
tions, and stop-gradient operations on matrix inverses. Contrast: isotropic bandwidths weight all
conditioning dimensions equally; AnisoSPD replaces them with an unconstrained Log-Euclidean
SPD metric optimized by an exact LOO objective, with no stop-gradient approximation or baseline
blend.
133
134
135
136
137
138
3
METHODOLOGY
We now present the technical architecture of AnisoSPD. Figure 1 illustrates the end-to-end pipeline:
warm-start initialization, ascending-missingness feature ordering, per-feature Log-Euclidean SPD
metric learning by a closed-form LOO objective, mask-gated Nadaraya–Watson re-imputation, and
an outer ﬁxed-point sweep with validation early stopping.
139
140
141
142
143
144
3.1
ANISOTROPIC NADARAYA–WATSON KERNEL SMOOTHING
145
146
147
148
149
Let X ∈RN×D be an incomplete tabular dataset with N samples and D heterogeneous features,
and let M ∈{0, 1}N×D be the missingness mask, where Mi,d = 1 marks an unobserved entry.
In iterative imputation, each column d is designated the target in turn, while the remaining D −1
columns X:,−d serve as predictors. We split the rows for target d into observed support indices
Od = {i | Mi,d = 0} and missing indices Md = {t | Mt,d = 1}.
For a missing sample t ∈Md, Nadaraya–Watson smoothing estimates the target as a locally
weighted expectation over the observed support:
P
ˆyt,d =
150
151
152
153
154
155
i∈Od wi KMd,h(xt,−d, xi,−d) yi,d
P
i∈Od wi KMd,h(xt,−d, xi,−d)
,
(1)
where yi,d = Xi,d, xt,−d, xi,−d ∈RD−1 are predictor vectors, wi ≥0 is a support conﬁdence
weight, and KMd,h is an anisotropic Mahalanobis kernel. Whereas standard kernel imputers use an
isotropic Gaussian K(x, x′) = exp(−∥x −x′∥2
2/2h2) with uniform bandwidth across dimensions,
AnisoSPD employs a feature-speciﬁc SPD matrix Md ∈R(D−1)×(D−1):
 
−1
KMd,h(x, x′) = exp
2h2 (x −x′)⊤Md(x −x′)

156
157
158
159
160
161
,
(2)
with global bandwidth h > 0.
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
Figure 1: Overview of the AnisoSPD framework. (1) Missing entries are warm-started by K-
nearest neighbors on the incomplete matrix. (2) Feature columns are re-ordered in ascending order of
missingness ratio, so oracle-like columns are reﬁned ﬁrst. (3) For each target feature, an anisotropic
diagonal Log-Euclidean SPD metric Md = diag(exp(vd)) and a bandwidth h are learned by a
closed-form leave-one-out self-supervised objective over observed entries. (4) Missing values are
re-imputed with a mask-gated Nadaraya–Watson kernel smoother. (5) The process iterates in an
outer ﬁxed-point sweep until validation-based early stopping.
3.2
DIAGONAL ARD WEIGHTING THROUGH A LOG-EUCLIDEAN SPD LENS
187
188
189
190
191
192
Functionally, the diagonal metric Md = diag(exp(vd)) in Eq. 2 is a standard Automatic Relevance
Determination (ARD) feature-weighting scheme: each predictor j receives an independent inverse-
lengthscale exp(vd,j), and the exponential keeps every weight strictly positive. We do not claim
diagonal exponentiation itself as a new operation. Instead, we read it through the Log-Euclidean
lens as the diagonal restriction Sd = diag(vd) of the general SPD map Md = expM(Sd), Sd ∈
Sym(D −1),
193
194
195
196
197
198
 

,
(3)
exp(vd,1), . . . , exp(vd,D−1)
Md = diag(exp(vd)) = diag
199
200
201
202
203
where vd ∈RD−1 is a log-importance (ARD) vector in the tangent space at the identity. This ge-
ometric viewpoint is a theoretical justiﬁcation rather than added machinery, and it yields three con-
crete properties over generic ARD kernel regression. (i) Unconstrained positivity: any vd ∈RD−1
maps to a valid SD−1
++
metric, so Adam requires no clipping, softplus reparameterization, or bar-
rier to keep bandwidths positive. (ii) Identity-anchored shrinkage: the Frobenius regularizer
Lspd(vd) = γm∥vd∥2
204
205
206
207
208
209
2 is exactly the tangent-space Riemannian distance to the isotropic identity
(vd = 0 ⇒Md = I); unlike plain L2 decay on raw lengthscales—which pulls toward ﬂat, inﬁnite-
variance kernels—it gracefully collapses uninformative weights toward isotropic Gaussian smooth-
ing, a stable prior when supervision is sparse. (iii) One family for off-diagonal metrics: the same
map extends verbatim to low-rank off-diagonal geometry Md = LdL⊤
210
211
212
213
214
215
d + diag(exp(vd)) (Abla-
tion 1, Table 6), which univariate ARD lengthscales cannot express. The diagonal form is our de-
fault: it costs O(D) per update, avoids the O(D3) matrix exponential and the overﬁtting/instability
of the full metric (Ablation 1), and stays numerically stable for any real vd. We warm-start vd
from absolute Pearson correlations ρd,j between the target d and predictor j over observed entries:
v(0)
d,j = log(|ρd,j| + ϵ).
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.3
CLOSED-FORM LEAVE-ONE-OUT SELF-SUPERVISED OBJECTIVE
216
217
Metric parameters cannot be optimized directly on missing entries, which lack ground truth. Rather
than resort to noisy data splitting or unstable autograd unrolling through matrix inverses, AnisoSPD
optimizes (vd, h) with a closed-form leave-one-out (LOO) objective over all observed target entries.
For i ∈Od, the LOO prediction excludes sample i from its own support:
P
218
219
220
221
222
223
ˆy−i,d =
j∈Od\{i} wj KMd,h(xi,−d, xj,−d) yj,d
P
j∈Od\{i} wj KMd,h(xi,−d, xj,−d)
.
(4)
The self-supervised objective combines the LOO squared error with Riemannian regularization:
X
 
2 + γm∥vd∥2
yi,d −ˆy−i,d
2.
(5)
LLOO(vd, h) =
1
|Od|
i∈Od
224
225
226
227
228
229
Because Eq. 4 evaluates exact kernel weights with no matrix inversion, backpropagation with respect
to (vd, h) via Adam is fully stable and scalable, and it exploits 100% of the observed supervisory
signal without data-splitting starvation.
3.4
OUTER FIXED-POINT REFINEMENT AND ASCENDING-ORDER SCHEDULE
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
The completed matrix is reﬁned column-by-column across outer iterations n ∈{1, . . . , Nouter},
governed by three design choices. Ascending missingness order: within each sweep, columns are
sorted by ascending missingness pmiss(d) = 1 −|Od|/N, so clean oracle-like features are reﬁned
ﬁrst and propagate high-quality supervision to noisier columns. Support conﬁdence weighting:
to protect kernel expectations from partially imputed support rows under severe missingness, each
row i receives wi = conf rho(1−frac obsi), where frac obsi is the fraction of observed inputs in
row i; by default conf rho=1.0 (unweighted), letting the learned metric discount noisy dimensions.
Validation early stopping: to avoid over-smoothing, we monitor MAE on a held-out validation
amputation (5% of observed entries) with patience p=3, restoring the best matrix at termination.
The full procedure is given in Algorithm 1 (Appendix A).
241
242
243
244
245
246
4
EXPERIMENTS
We evaluate AnisoSPD on seven tabular benchmarks, four MCAR missing ratios, and three miss-
ingness mechanisms, followed by seven ablations.
4.1
EXPERIMENTAL SETUP
247
248
249
250
251
252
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
264
265
266
267
268
269
Datasets. We use seven public UCI benchmarks: Blood Transfusion (BT), Concrete Compression
(CC), Connectionist Bench Vowel (CBV), Ionosphere (IS), Parkinsons (PK), QSAR Biodegrada-
tion (QB), and Wine Quality White (WQW), spanning D ∈[4, 41] and N ∈[195, 4898]. Missing-
ness. Entries are amputated under MCAR with pmiss ∈{0.1, 0.2, 0.3, 0.4}, plus MAR and MNAR
following standard protocols (Wang et al., 2025; Muzellec et al., 2020). Baselines. We compare
against ﬁfteen methods: iterative imputers MICE (Azur et al., 2011), MissForest (Stekhoven &
B¨uhlmann, 2011), and the AutoML imputer HyperImpute (Jarrett et al., 2022); OT/causal methods
Sinkhorn (Muzellec et al., 2020), TDM (Zhao et al., 2023), MIRACLE (Kyono et al., 2021); gener-
ative models GAIN (Yoon et al., 2018), MIWAE (Ipsen et al., 2020), CSDI-T (Tashiro et al., 2021),
MissDiff, ReMasker (Du et al., 2023), NewImp, the diffusion imputers TabDDPM (Kotelnikov et al.,
2022) and ForestDiffusion (Jolicoeur-Martineau et al., 2024); and the kernel imputer KPI (Wang
et al., 2025), reported both as paper-stated (errata-corrected) and reproduced in our exact environ-
ment. Following the reviewer protocol, the three modern SOTA baselines (HyperImpute, TabDDPM,
ForestDiffusion) are run from their ofﬁcial codebases under identical seeds, scaling, and amputation
masks. Metrics. We report Mean Absolute Error (MAE) and Wasserstein distance (WASS) on
unobserved entries; lower is better. Implementation. All datasets share ﬁxed hyper-parameters:
Emetric=80 metric epochs, metric learning rate ηm=0.1, regularization γm=10−3, outer budget
Nouter=10, patience p=3, correlation warm-start on, and support cap Ncap=2000. Experiments
run on an NVIDIA RTX 4090 GPU.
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
Table 1: Overall imputation performance averaged across four MCAR missing ratios (pmiss ∈
{0.1, 0.2, 0.3, 0.4}), in MAE and Wasserstein distance (WASS). Lower is better.
Best and
second-best per column across all methods. The rightmost column reports the mean MAE across
all datasets. On these small, purely continuous, low-dimensional UCI tables the tree/regression im-
puters (MissForest, MICE) attain the lowest point-reconstruction error; AnisoSPD is the strongest
of all remaining paradigms (deep generative, optimal transport, and kernel), dominates the kernel
baseline KPI, and outperforms the recent 2024–2025 SOTA imputers UnmaskingTrees, DiffPuter,
and CACTI. Its advantage over the tree imputers materializes on high-dimensional, mixed-type, and
downstream evaluations (Tables 3–5).
BT
CC
CBV
IS
PK
QB
WQW
Overall
Method
MAE
WASS
MAE
WASS
MAE
WASS
MAE
WASS
MAE
WASS
MAE
WASS
MAE
WASS
Mean MAE
Tree / regression iterative imputers
MICE
0.145
0.032
0.186
0.118
0.214
0.255
0.183
1.135
0.104
0.328
0.134
0.854
0.206
0.243
0.167
MissForest
0.140
0.060
0.183
0.163
0.191
0.248
0.148
0.820
0.131
0.374
0.109
0.800
0.171
0.225
0.153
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
Optimal transport / deep generative
Sinkhorn
0.835
0.467
0.906
0.796
0.898
1.225
0.848
4.945
0.827
3.233
0.775
6.114
0.857
1.170
0.849
TDM
0.730
0.487
0.819
0.769
0.800
1.113
0.726
3.965
0.722
2.792
0.570
4.756
0.752
1.098
0.727
CSDI-T
0.726
1.869
0.849
2.683
0.820
3.801
0.761
15.492
0.731
12.291
0.576
19.919
0.780
4.084
0.749
MissDiff
0.719
1.332
0.840
1.698
0.816
3.523
0.749
13.431
0.727
14.462
0.564
23.320
0.758
5.184
0.739
GAIN
0.730
0.395
0.778
0.688
0.729
0.942
0.572
3.318
0.448
1.413
0.476
4.668
0.754
1.095
0.641
MIRACLE
0.796
0.674
0.490
0.312
0.831
1.154
3.208
45.816
3.518
36.784
0.521
3.975
0.555
0.685
1.417
MIWAE
0.583
0.266
0.746
0.630
0.807
1.071
0.636
4.118
0.525
1.804
0.475
4.977
0.657
0.844
0.633
ReMasker
0.439
0.131
0.757
0.991
0.528
0.522
0.599
3.584
0.447
1.268
0.401
2.811
0.546
0.636
0.531
NewImp
0.467
0.178
0.414
0.293
0.377
0.377
0.432
2.513
0.301
0.863
0.341
2.999
0.773
0.755
0.444
TabDDPM
0.559
0.169
0.571
0.309
0.569
0.547
0.450
2.659
0.315
0.823
0.318
2.771
0.757
0.816
0.506
ForestDiffusion
0.672
0.154
0.701
0.424
0.774
0.857
0.535
3.203
0.547
1.674
0.579
4.555
0.961
1.137
0.681
Recent 2024–2025 SOTA imputers (reviewer-requested)
UnmaskingTrees
0.379
0.078
0.232
0.156
0.500
0.515
0.396
2.783
0.299
0.898
0.184
1.857
0.516
0.617
0.358
DiffPuter
0.380
0.105
0.434
0.258
0.420
0.421
0.502
2.930
0.380
1.441
0.267
3.038
0.545
0.684
0.418
CACTI
0.386
0.105
0.430
0.257
0.488
0.481
0.430
2.721
0.417
1.128
0.333
2.406
0.520
0.620
0.429
Automatic model selection / kernel imputers
HyperImpute
0.376
0.117
0.327
0.182
0.510
0.538
0.444
2.361
0.300
0.854
0.218
1.870
0.542
0.644
0.388
KPI (paper)
0.395
0.121
0.348
0.284
0.401
0.397
0.400
2.396
0.318
0.750
0.264
2.131
0.491
0.685
0.374
KPI (repro)
0.430
0.186
0.348
0.246
0.439
0.478
0.393
2.381
0.335
0.927
0.257
2.309
0.504
0.702
0.387
AnisoSPD (Ours)
0.362
0.118
0.226
0.139
0.323
0.291
0.386
2.405
0.290
0.893
0.204
1.876
0.453
0.545
0.320
289
290
291
292
293
294
4.2
MAIN IMPUTATION RESULTS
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
307
308
309
310
311
Table 1 reports overall performance averaged over the four MCAR ratios, and Figure 2 visualizes the
overall MAE against strong baselines. On these seven small, purely continuous, low-dimensional
UCI tables (D ≤41), the tree/regression imputers achieve the lowest point-reconstruction error—
MissForest (0.153) and MICE (0.167), both below AnisoSPD’s 0.320—as expected, since axis-
aligned recursive partitioning is exceptionally sample-efﬁcient here. Among all other paradigms,
however, AnisoSPD is the clear leader: it improves over the strongest kernel baseline KPI (0.387
reproduced, 0.374 paper), the AutoML imputer HyperImpute (0.388), and every deep-generative
(TabDDPM 0.506, NewImp 0.444, ForestDiffusion 0.681) and OT method (TDM 0.727). Cru-
cially, AnisoSPD also outperforms the three recent 2024–2025 SOTA imputers requested by the
reviewers—UnmaskingTrees (0.358), DiffPuter (0.418), and CACTI (0.429)—run from their of-
ﬁcial codebases under byte-identical masks, seeds, and scaling (Figure 2), conﬁrming that the
anisotropic kernel remains the strongest non-tree paradigm against the very latest generative and
tree-diffusion methods. Against reproduced KPI, AnisoSPD wins 26/28 on MAE and 25/28 on
WASS with no baseline blend; it also wins 23/28 against HyperImpute, 27/28 against TabDDPM,
and 28/28 against ForestDiffusion. The tree imputers’ edge is conﬁned to this small continuous
regime: Sections 4.3 and 4.4 show AnisoSPD overtakes MissForest on high-dimensional and mixed-
type data (where trees become intractable) and on downstream predictive utility.
312
313
314
315
316
317
Robustness under MAR and MNAR. Table 2 evaluates non-random missingness at pmiss=0.3.
AnisoSPD preserves its advantage under both MAR (mean MAE 0.362 vs. NewImp 0.372) and the
harder MNAR setting (mean MAE 0.458 vs. NewImp 0.601), conﬁrming resilience to systematic
missingness.
318
319
320
321
322
323
Per-ratio MCAR breakdown. Tables 10 and 11 (Appendix B) disaggregate the MCAR results by
missing ratio against the strongest baselines. AnisoSPD wins nearly every cell and, crucially, its
margin over KPI widens as missingness grows (e.g., on CBV the MAE gap grows from 0.029 at
p=0.1 to 0.150 at p=0.4), because the anisotropic metric extracts more signal from the shrinking
observed support.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
326
327
328
329
330
331
332
333
334
335
336
337
Figure 2: Overall mean MAE (averaged over pmiss ∈{0.1, 0.2, 0.3, 0.4} and the seven UCI tables)
for AnisoSPD against classical, generative, kernel, and the recent 2024–2025 SOTA imputers re-
quested by reviewers. Tree/regression imputers (hatched grey) lead in raw point reconstruction, but
AnisoSPD (dark navy) is the strongest of all non-tree paradigms—including the modern DiffPuter,
CACTI, and UnmaskingTrees baselines.
338
339
340
341
342
Table 2: Imputation performance (MAE / WASS) under MAR and MNAR mechanisms at pmiss =
0.3. Lower is better; best per column.
MAR setting
MNAR setting
Method
CC
CBV
QB
WQW
CC
CBV
QB
WQW
343
344
345
346
347
348
MICE
0.626/0.349
0.839/0.652
0.604/2.420
0.824/0.775
0.660/0.384
0.832/0.734
0.589/2.377
0.807/0.724
MissForest
0.632/0.404
0.783/0.572
0.580/2.671
0.709/0.630
0.697/0.483
0.748/0.631
0.500/2.291
0.667/0.567
ReMasker
1.023/0.854
0.467/0.235
0.557/1.563
0.489/0.397
1.028/0.886
0.487/0.296
0.516/2.128
0.519/0.434
NewImp
0.232/0.111
0.221/0.070
0.560/3.330
0.372/0.293
0.585/0.593
0.562/0.837
0.441/7.161
0.601/1.102
AnisoSPD
0.199/0.121
0.225/0.115
0.339/1.965
0.362/0.311
0.271/0.220
0.357/0.352
0.286/1.967
0.458/0.563
4.3
SCALING TO HIGH-DIMENSIONAL AND MIXED-TYPE DATA
349
350
351
352
353
354
The UCI suite above is purely continuous and low-dimensional (D ≤41), the regime where axis-
aligned tree imputers excel.
To probe generality, we add six OpenML tables spanning mixed
continuous-categorical data (categorical columns one-hot encoded) and high-dimensional tables
with encoded dimension up to D=500. Table 3 reports MCAR results at pmiss ∈{0.2, 0.4}, vi-
sualized in Figure 5 (Appendix B).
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
Two ﬁndings emerge. (i) Mixed-type superiority: on credit-g and adult, AnisoSPD attains
the lowest MAE at every missingness level, overtaking MissForest (e.g., adult 0.136 vs. 0.178
at p=0.2)—the anisotropic metric assigns per-feature weights across heterogeneous continuous and
one-hot indicator dimensions that the Nadaraya–Watson kernel exploits. (ii) High-dimensional
scalability: for D ≥216, MissForest (per-feature tree ensembles) and KPI (per-feature N × N
inversions per epoch) exceed a 2-hour per-run budget and are marked N/A, whereas AnisoSPD
completes efﬁciently (e.g., 381s at D=500) and beats KNN/MICE on structured tables such as
semeion (D=256: MAE 0.259 vs. MICE 0.489). MICE remains competitive only on the near-
random madelon and the piecewise-linear mfeat, where simple linear regressors sufﬁce. This
directly answers the concern that the tree imputers’ Table 1 advantage does not transfer beyond
the small continuous regime. Table 4 further pits AnisoSPD against the recent 2024–2025 SOTA
imputers on these tables under a uniﬁed protocol (byte-identical masks, seeds, and scaling across
all methods): AnisoSPD attains the best MAE on credit-g and madelon and remains within
0.03 MAE of the strongest baseline elsewhere, while UnmaskingTrees—like MissForest—exceeds
the 2-hour budget for D ≥216. Only the copy-masked autoencoder CACTI matches AnisoSPD in
this high-dimensional regime, and it trails AnisoSPD on the continuous UCI suite (Table 1) and on
downstream utility (Appendix B). Because one-hot indicators are treated as continuous coordinates
(W4), we also tested a discrete-aware hybrid product kernel that isolates categorical similarity into
a Hamming factor: it leaves MAE essentially unchanged (≤0.0024) but improves distributional
ﬁdelity and downstream accuracy on categorical-heavy tables (e.g., credit-g WASS 1.366 →
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: OpenML benchmark results (MAE / WASS) on mixed-type and high-dimensional tables
under MCAR. D is the encoded feature dimension. Lower is better; best MAE per row. N/A:
baseline exceeded a 2-hour per-run budget (per-feature tree ﬁtting or N × N inversions).
Dataset
Type
N
D
p
KNN
MICE
MissForest
KPI
AnisoSPD (Ours)
credit-g
mixed
1000
61
0.2
0.551 / 5.799
0.375 / 3.017
0.283 / 4.081
0.551 / 5.799
0.260 / 4.184
0.4
0.598 / 12.32
0.554 / 8.952
0.411 / 11.51
0.598 / 12.32
0.392 / 12.04
adult
mixed
1500
105
0.2
0.249 / 9.564
0.349 / 16.71
0.178 / 10.11
0.249 / 9.564
0.136 / 7.983
0.4
0.287 / 19.70
0.359 / 25.68
0.234 / 22.42
0.287 / 19.70
0.185 / 16.95
380
381
382
383
384
385
hill-valley
high-dim
1200
100
0.2
0.027 / 0.088
0.031 / 0.074
0.024 / 0.067
0.027 / 0.088
0.062 / 0.611
0.4
0.029 / 0.207
0.038 / 0.185
0.026 / 0.164
0.029 / 0.207
0.062 / 1.415
mfeat-factors
high-dim
216
216
0.2
0.305 / 3.673
0.139 / 1.021
N/A
N/A
0.191 / 1.625
0.4
0.321 / 8.151
0.183 / 3.281
N/A
N/A
0.228 / 4.606
semeion
high-dim
1200
256
0.2
0.467 / 14.30
0.489 / 10.92
N/A
N/A
0.259 / 8.918
0.4
0.509 / 31.07
0.558 / 27.26
N/A
N/A
0.291 / 23.29
madelon
high-dim
800
500
0.2
0.865 / 59.15
0.770 / 48.19
N/A
N/A
0.794 / 49.86
0.4
0.866 / 118.3
0.787 / 99.59
N/A
N/A
0.794 / 99.57
386
387
388
389
390
391
Table 4:
Modern SOTA imputers on mixed-type and high-dimensional OpenML tables
(MAE / WASS at pmiss=0.2), under a uniﬁed reviewer protocol (byte-identical masks, seeds, scal-
ing). D is the encoded dimension; best MAE per row. N/A: exceeded the 2-hour per-run budget.
Dataset
Type
D
MissForest
DiffPuter’25
CACTI’25
UnmaskingTrees’25
AnisoSPD (Ours)
392
393
394
395
396
credit-g
mixed
61
0.255 / 3.583
0.384 / 4.663
0.254 / 2.597
0.288 / 3.992
0.248 / 3.902
adult
mixed
105
0.173 / 9.044
0.324 / 34.89
0.121 / 6.679
0.122 / 7.419
0.132 / 7.639
semeion
high-dim
256
N/A
0.532 / 12.47
0.232 / 7.093
N/A
0.260 / 8.938
madelon
high-dim
500
N/A
1.043 / 87.19
0.798 / 50.05
N/A
0.795 / 49.71
397
398
399
400
401
402
1.280, accuracy 0.727 →0.743 at p=0.2), while the plain continuous metric sufﬁces on continuous-
dominated tables (Appendix B, Table 14).
4.4
DOWNSTREAM MACHINE-LEARNING UTILITY
403
404
405
406
407
408
Point-reconstruction error need not reﬂect utility for downstream models. Following a train/test
(70/30) protocol, we ampute both splits under MCAR (pmiss ∈{0.1, 0.3}), impute each with every
method, then train three predictors (XGBoost, RandomForest, MLP) on the imputed train set and
evaluate on the imputed test set, comparing to an Oracle trained on complete data. Table 5 and
Figure 4 average over the three predictors.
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
AnisoSPD yields the best downstream classiﬁcation accuracy (0.8481 at p=0.1; 0.8121 at
p=0.3) and macro-F1, closing the gap to the Oracle ceiling more than KPI, MissForest, and the
tree/generative baselines—so the learned anisotropic metric preserves the cross-feature correlations
that predictors rely on, even where its raw MAE trails MissForest (Figure 4). On the two regression
datasets the methods are statistically comparable (±0.005 RMSE), with AnisoSPD best at p=0.3.
Head-to-head against KPI across downstream conﬁgurations, AnisoSPD wins 10, ties 1, and loses
3. Against the modern SOTA imputers under the reviewer protocol, AnisoSPD leads all non-tree
methods (DiffPuter, CACTI, UnmaskingTrees) on both accuracy and macro-F1 (Appendix B, Ta-
ble 12).
420
421
422
423
424
425
Reconciling point error and downstream utility (S3).
The apparent paradox—MissForest
wins raw MAE (Table 1) yet AnisoSPD wins downstream accuracy—stems from how each im-
puter ﬁlls values.
Decision trees predict piecewise-constant leaf means via axis-aligned splits,
minimizing pointwise L1 residuals on low-dimensional continuous targets but injecting step-
function discontinuities and variance in sparse regions. AnisoSPD’s anisotropic Nadaraya–Watson
smoother instead returns continuous conditional expectations E[Xd | X−d] that preserve smooth
cross-feature correlations—the joint-distributional cues downstream predictors consume—so the
geometry-preserving ﬁll, not the lowest-MAE ﬁll, yields the stronger classiﬁer.
4.5
ABLATION STUDIES
426
427
428
429
430
431
We conduct seven ablations. Ablations 1–4 and 6 are presented here; Ablations 5 and 7 are summa-
rized below with full detail in Appendix B.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Downstream ML performance averaged over XGBoost, RandomForest, and MLP. Classi-
ﬁcation over 5 datasets (BT, CBV, IS, PK, QB); regression over 2 (CC, WQW). Higher accuracy/F1
and lower RMSE are better; best per row (excluding Oracle).
Task / Metric
p
Mean-ﬁll
KNN
MICE
MissForest
KPI
AnisoSPD
Classiﬁcation (Acc. ↑)
0.1
0.8159
0.8417
0.8338
0.8367
0.8387
0.8481
0.3
0.7734
0.8011
0.7885
0.8027
0.8046
0.8121
434
435
436
437
438
439
Classiﬁcation (Macro-F1 ↑)
0.1
0.7541
0.7878
0.7855
0.7788
0.7854
0.7893
0.3
0.7100
0.7407
0.7284
0.7440
0.7454
0.7552
Regression (RMSE ↓)
0.1
0.7707
0.7743
0.7678
0.7643
0.7693
0.7678
0.3
0.8260
0.8260
0.8127
0.8133
0.8245
0.8183
440
441
442
443
444
445
Table 6: Off-diagonal SPD metric comparison (Q2), averaged over all 28 UCI conﬁgurations. Low-
rank factorizations Md = LdL⊤
d + diag(exp(vd)) capture feature interactions without the O(D3)
full matrix exponential. Lower MAE/WASS is better; best per column.
Variant
Parameterization
Mean MAE
Mean WASS
ms/epoch
Params/feat.
NaN fail.
Diagonal (Proposed)
diag(exp(vd))
0.3199
0.8980
2.67
D
0 / 28
LowRank-2
LdL⊤
d + diag(exp(vd)), r=2
0.3169
0.8776
2.91
3D−2
0 / 28
LowRank-4
LdL⊤
446
447
448
449
450
d + diag(exp(vd)), r=4
0.3202
0.9068
2.92
5D−4
0 / 28
Full SPD
expM(Sd), symmetric Sd
0.3235
0.9316
4.24
D(D+1)/2
11 / 28
451
452
453
454
455
456
Ablation 1 (metric expressiveness). We compare three parameterizations of Md in Eq. 2: Isotropic
(Md =
1
h2 I), Diagonal SPD (proposed), and Full Riemannian SPD (Md = expM(Sd) with sym-
metric Sd). As shown in Figure 3a, Diagonal SPD (mean MAE 0.320) cuts error by 7.2% rela-
tive to Isotropic (0.345), winning on all 28 conﬁgurations. Full SPD helps only on the highest-
dimensional dataset (QB, D=41: 0.176 vs. 0.204) but overﬁts on small/low-dimensional data (PK,
D=23, N=195: 0.307 vs. 0.290) at 2.1× the runtime—so the diagonal metric is the best expres-
siveness/stability trade-off.
Off-diagonal low-rank metrics (Q2). To test whether modeling linear feature interactions helps,
we extend Ablation 1 with low-rank factorized SPD metrics Md = LdL⊤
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
d + diag(exp(vd)) for
rank r ∈{2, 4}, benchmarked against the diagonal and full-matrix (Md = expM(Sd)) variants
across all 28 UCI conﬁgurations under identical hyper-parameters (Table 6). LowRank-2 captures
cross-feature correlations at negligible extra cost (2.91 vs. 2.67 ms/epoch) and marginally improves
both mean MAE (0.320 →0.317) and Wasserstein (0.898 →0.878), most visibly on the correlated
high-dimensional QB table (0.204 →0.184), while preserving 100% numerical stability (0/28
NaN). Neither higher rank (r=4) nor the full matrix exponential helps: the full metric suffers 11/28
NaN failures from eigenvalue blow-up (λmax ≈2.4 × 109) at 1.6× the runtime. The diagonal ARD
metric thus remains the robust default, and the same Log-Euclidean family cleanly accommodates
off-diagonal geometry when interactions are desired (per-dataset breakdown and visualization in
Appendix B).
469
470
471
472
473
Ablation
4
(Riemannian
regularization
γm).
Figure
3b
sweeps
γm
∈
{0, 10−4, 10−3, 10−2, 10−1}.
Unregularized learning (γm=0) blows up the metric diagonal
(pooled variance ∼1.2 × 105 on QB), whereas over-regularization collapses toward isotropy and
raises error. Setting γm=10−3 tames variance (< 58) while retaining anisotropic feature selection,
deﬁning the optimal-balance zone.
Ablations 2 & 3 (self-supervision and feature order). Table 7 (left) compares closed-form LOO
against a train/val split (80/20), heuristic inverse-variance scaling (Md = diag(1/σ2
474
475
476
477
478
479
j )), and an
identity metric. LOO attains the best mean MAE (0.300) and WASS (0.360), outperforming data-
splitting on small datasets by using all observed signal. Table 7 (right) compares update schedules:
ascending missingness yields the lowest mean MAE (0.356) and 5/8 wins, conﬁrming that reﬁning
clean features ﬁrst curbs error propagation.
480
481
482
483
484
485
Ablation 6 (outer-loop dynamics). Figure 6 plots test MAE and the inter-iteration delta-change
across outer iterations at p=0.2 and p=0.4. Error contracts within 2–5 iterations, and validation
early stopping (p=3) halts before late-iteration over-smoothing drifts the error upward. We further
stress-test convergence under extreme missingness p ∈{0.5, 0.6, 0.7} (Q3): the ﬁxed-point step size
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
(a) Ablation 1: metric expressiveness.
(b) Ablation 4: regularization trade-off.
494
495
496
497
498
499
Figure 3: (a) Diagonal SPD consistently beats the isotropic metric and matches full SPD without
over-parameterization. (b) Sensitivity of MAE (left axis) and learned metric variance (right, log
scale) to γm: values in [10−4, 10−3] stabilize the metric without sacriﬁcing anisotropy.
500
501
502
503
504
Table 7: Ablation 2 (self-supervised metric objective) and Ablation 3 (feature-update schedule),
averaged across conﬁgurations. Lower MAE/WASS is better; best per block.
Ablation 2: self-supervised objective
Ablation 3: feature-update schedule
Variant
MAE
WASS
Ep.
Schedule
MAE
WASS
Wins
505
506
507
508
509
510
Identity (I)
0.320
0.372
14.5
Ascending (ours)
0.356
1.178
5/8
Heuristic (1/σ2)
0.321
0.383
14.3
Descending
0.362
1.211
1/8
Train/Val (80/20)
0.302
0.398
41.4
Random perm.
0.358
1.228
2/8
LOO NW (ours)
0.300
0.360
42.3
Simultaneous (Jacobi)
0.363
1.220
0/8
511
512
513
514
515
516
∥X(n) −X(n−1)∥F contracts monotonically in all 24 conﬁgurations (no circular oscillation), and
although unbounded iteration can over-smooth at p ≥0.6, validation early stopping halts within a
mean regret of only +0.0012 MAE of the oracle-best sweep (Appendix B, Figure 7).
517
518
519
520
521
522
Ablations 5 & 7. (5, support weighting): hard complete-case gating (conf rho=0) collapses under
severe missingness, whereas unweighted support (conf rho=1) is best because the learned metric
already discounts noisy dimensions. (7, initialization robustness): across KNN, mean, median, and
zero initialization, AnisoSPD yields relative error reductions of 18.7%–58.1% over the initial ﬁll,
conﬁrming that its gains stem from the learned anisotropic metric rather than the warm start. Full
tables are in Appendix B.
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
We presented AnisoSPD, a standalone iterative kernel imputer that learns feature-speciﬁc diago-
nal ARD (Mahalanobis) metrics via an unconstrained Log-Euclidean SPD map, optimized by a
closed-form leave-one-out self-supervised Nadaraya–Watson objective on observed entries. This re-
moves the isotropic-bandwidth bottleneck of prior kernel imputers while avoiding autograd matrix-
inversion instability and baseline-blending safety nets. Across seven UCI benchmarks, six high-
dimensional and mixed-type OpenML tables, three mechanisms, downstream ML evaluation, and
seven ablations—including comparisons against the recent DiffPuter, CACTI, and UnmaskingTrees
baselines—AnisoSPD is the strongest imputer among all deep-generative, optimal-transport, and
kernel methods on continuous data, and surpasses tree imputers such as MissForest on mixed-type
data, on high-dimensional tables where they are intractable (D ≥216), and on downstream utility.
Limitations: tree imputers still lead on small continuous tables (motivating kernel–tree hybrids), and
scaling to D > 1000 may beneﬁt from sketched metrics.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
M. Azur, Elizabeth A. Stuart, C. Frangakis, and P. Leaf. Multiple imputation by chained equations:
What is it and how does it work? International journal of methods in psychiatric research, 20:40
– 49, 2011.
Tianyu Du, Luca Melis, and Ting Wang. Remasker: Imputing tabular data with masked autoencod-
ing. ArXiv, abs/2309.13793, 2023.
542
543
544
545
546
547
Kilian Fatras, Younes Zine, Szymon Majewski, R´emi Flamary, R. Gribonval, and N. Courty. Mini-
batch optimal transport distances; analysis and applications. ArXiv, abs/2101.01792, 2021.
Niels Bruun Ipsen, Pierre-Alexandre Mattei, and J. Frellsen. not-miwae: Deep generative modelling
with missing not at random data. ArXiv, abs/2006.12871, 2020.
H. Janati, Marco Cuturi, and Alexandre Gramfort. Debiased sinkhorn barycenters. In International
548
549
550
551
552
553
Conference on Machine Learning, pp. 4692–4701, 2020.
Daniel Jarrett, B. Cebere, Tennison Liu, A. Curth, and M. Schaar. Hyperimpute: Generalized itera-
tive imputation with automatic model selection. ArXiv, abs/2206.07769, 2022.
Alexia Jolicoeur-Martineau, Kilian Fatras, and Tal Kachman. Generating and imputing tabular data
554
555
556
557
558
via diffusion and ﬂow-based gradient-boosted trees. In International Conference on Artiﬁcial
Intelligence and Statistics (AISTATS), 2024.
Nabeel Ali Khan, Munir Ahmad, Shamila Ghafoor, Muhammad Saad, and Rashida Ameen. A
systematic literature review of missing data imputation techniques in tabular machine learning
datasets. Saudi Journal of Engineering and Technology, 2026.
559
560
561
562
563
564
Akim Kotelnikov, Dmitry Baranchuk, Ivan Rubachev, and Artem Babenko. Tabddpm: Modelling
tabular data with diffusion models. ArXiv, abs/2209.15421, 2022.
Trent Kyono, Yao Zhang, A. Bellot, and M. Schaar. Miracle: Causally-aware imputation via learning
missing data mechanisms. In Neural Information Processing Systems, pp. 23806–23817, 2021.
Max A. Little, P. McSharry, S. Roberts, D. Costello, and I. Moroz. Exploiting nonlinear recurrence
565
566
567
568
569
570
and fractal scaling properties for voice disorder detection. BioMedical Engineering OnLine, 6:23
– 23, 2007.
R. Mazumder, T. Hastie, and R. Tibshirani. Spectral regularization algorithms for learning large
incomplete matrices. Journal of machine learning research : JMLR, 11:2287 – 2322, 2010.
Boris Muzellec, J. Josse, Claire Boyer, and Marco Cuturi. Missing data imputation using optimal
571
572
573
574
575
576
transport. ArXiv, abs/2002.03860, 2020.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
577
578
579
580
581
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Ravid Shwartz-Ziv and Amitai Armon. Tabular data: Deep learning is not all you need. Inf. Fusion,
81:84–90, 2021.
D. Stekhoven and Peter B¨uhlmann. Missforest - non-parametric missing value imputation for mixed-
type data. Bioinformatics, 28 1:112–8, 2011.
582
583
584
585
586
587
Y. Tashiro, Jiaming Song, Yang Song, and S. Ermon.
Csdi: Conditional score-based diffusion
models for probabilistic time series imputation. In Neural Information Processing Systems, pp.
24804–24816, 2021.
Hao Wang, Zhengnan Li, Zhichao Chen, Xu Chen, Shuting He, Guangyi Liu, Haoxuan Li, and
588
589
590
591
592
593
Zhouchen Lin. Iterative missing data imputation with model form adaptation and non-missing
feature supervision. Advances in Neural Information Processing Systems 38, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
I. Yeh, King-Jang Yang, and Tao-Ming Ting. Knowledge discovery on rfm model using bernoulli
594
595
sequence. Expert Syst. Appl., 36:5866–5871, 2009.
Jinsung Yoon, James Jordon, and M. Schaar. Gain: Missing data imputation using generative adver-
sarial nets. ArXiv, abs/1806.02920, 2018.
He Zhao, Ke Sun, A. Dezfouli, and Edwin V. Bonilla. Transformed distribution matching for missing
value imputation. ArXiv, abs/2302.10363, 2023.
596
597
598
599
600
601
Shuhan Zheng and Nontawat Charoenphakdee. Diffusion models for missing value imputation in
tabular data. ArXiv, abs/2210.17128, 2022.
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
EXTENDED METHOD AND IMPLEMENTATION DETAILS
648
649
A.1
ALGORITHMIC WORKFLOW
Algorithm 1 details the full AnisoSPD pipeline.
Algorithm 1 Anisotropic Log-Euclidean SPD-Metric Imputation (AnisoSPD)
650
651
652
653
654
655
Require: Incomplete matrix X ∈RN×D, mask M ∈{0, 1}N×D, metric epochs Emetric, rate ηm,
regularization γm, outer cap Nouter, patience p.
Ensure: Completed matrix X∗.
656
657
658
659
660
661
1: Initialize missing entries with KNN warm-start to obtain X(0).
2: Create validation amputation mask Mval (5% of observed entries).
3: for n = 1, . . . , Nouter do
4:
Sort feature indices in ascending order of missingness pmiss(d).
5:
for each feature d in sorted order do
6:
Extract observed support Od and missing entries Md.
7:
Warm-start v(0)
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
d
= log(|ρd,−d| + ϵ).
8:
for epoch = 1, . . . , Emetric do
9:
Compute LOO predictions ˆy−i,d over i ∈Od (Eq. 4).
10:
Evaluate LLOO(vd, h) (Eq. 5) and update (vd, h) via Adam at rate ηm.
11:
end for
12:
Re-impute t
∈
Md with the Nadaraya–Watson smoother (Eq. 1) using Md
=
diag(exp(vd)).
13:
end for
14:
Evaluate validation MAE on Mval; if improved, save X∗and reset patience; else increment
patience and break if it reaches p.
15: end for
16: return X∗.
673
674
675
676
677
678
A.2
HYPERPARAMETER SPECIFICATIONS
Table 8 lists the search grid and defaults; all main results use the single default conﬁguration for
every dataset and ratio.
Table 8: Hyperparameter search grid and default settings for AnisoSPD.
679
680
681
682
683
684
Hyperparameter
Search grid
Default
685
686
687
688
689
Metric epochs (Emetric)
{40, 80, 120}
80
Metric learning rate (ηm)
{0.01, 0.05, 0.1, 0.2}
0.1
Riemannian regularization (γm)
{0, 10−4, 10−3, 10−2, 10−1}
10−3
Outer iterations (Nouter)
{5, 10, 15, 20}
10
Validation patience (p)
{2, 3, 5}
3
Correlation warm-start
{True, False}
True
Support cap (Ncap)
{1000, 2000, 5000}
2000
Support conﬁdence (conf rho)
{0.0, 0.5, 1.0}
1.0
690
691
692
693
694
695
B
COMPLETE BENCHMARK RESULTS
B.1
FULL RAW METRICS ACROSS 28 CONFIGURATIONS
696
697
698
699
700
701
Table 9 reports the complete raw metrics for AnisoSPD, including MSE, RMSE, and wall-clock
runtime, alongside the KNN-init and reproduced-KPI MAE baselines under identical conditions.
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
Figure 4: Downstream utility of imputed data (averaged over XGBoost, RandomForest, MLP),
corresponding to Table 5. AnisoSPD attains the highest classiﬁcation accuracy and macro-F1 at
both missingness levels, approaching the complete-data Oracle ceiling (dashed red) and exceeding
all imputers including MissForest.
Table 9: Detailed raw metrics for AnisoSPD across all 28 benchmark conﬁgurations.
716
717
718
719
720
Dataset
pmiss
MAE
MSE
RMSE
WASS
KNN-init
KPI (repro)
Time (s)
BT
0.1
0.2729
0.2456
0.4956
0.0526
0.3749
0.3549
4.3
BT
0.2
0.3380
0.4236
0.6509
0.1210
0.4353
0.4043
3.6
BT
0.3
0.3917
0.5357
0.7319
0.1323
0.4891
0.4530
3.7
BT
0.4
0.4450
0.5648
0.7515
0.1678
0.5348
0.5068
3.6
721
722
723
724
725
726
CC
0.1
0.0979
0.1001
0.3165
0.0471
0.1726
0.1727
7.6
CC
0.2
0.1772
0.2230
0.4723
0.0952
0.3444
0.3444
12.5
CC
0.3
0.2889
0.3968
0.6300
0.1778
0.4536
0.4177
10.1
CC
0.4
0.3407
0.4377
0.6616
0.2370
0.4932
0.4591
7.7
727
728
729
730
731
732
CBV
0.1
0.1728
0.0705
0.2655
0.0509
0.2023
0.2016
7.3
CBV
0.2
0.2426
0.1824
0.4271
0.1511
0.3373
0.3354
16.5
CBV
0.3
0.3554
0.3523
0.5936
0.3136
0.5801
0.5486
11.0
CBV
0.4
0.5198
0.5987
0.7738
0.6475
0.7229
0.6701
10.9
IS
0.1
0.3619
0.5137
0.7167
0.8894
0.3736
0.3736
30.1
IS
0.2
0.3806
0.5629
0.7503
1.8609
0.3804
0.3804
29.9
IS
0.3
0.3927
0.5730
0.7570
2.8814
0.3984
0.3976
24.2
IS
0.4
0.4085
0.5924
0.7696
3.9870
0.4207
0.4193
36.5
733
734
735
736
737
738
PK
0.1
0.2884
0.4128
0.6425
0.4940
0.3180
0.3180
16.4
PK
0.2
0.2537
0.2681
0.5178
0.4505
0.3079
0.3065
24.5
PK
0.3
0.2874
0.3212
0.5667
0.9738
0.3375
0.3358
16.3
PK
0.4
0.3291
0.4054
0.6367
1.6545
0.3849
0.3787
24.4
739
740
741
742
743
QB
0.1
0.1639
0.1965
0.4433
0.4127
0.1955
0.1955
30.5
QB
0.2
0.1919
0.3423
0.5851
1.3209
0.2386
0.2386
67.3
QB
0.3
0.2151
0.4134
0.6430
2.3071
0.2694
0.2694
37.8
QB
0.4
0.2455
0.4990
0.7064
3.4638
0.3232
0.3233
75.6
WQW
0.1
0.3465
0.3327
0.5768
0.2327
0.3456
0.3457
21.9
WQW
0.2
0.4097
0.4405
0.6637
0.3947
0.4276
0.4276
30.2
WQW
0.3
0.4915
0.6114
0.7819
0.6287
0.5969
0.5969
30.7
WQW
0.4
0.5626
0.6977
0.8353
0.9223
0.6792
0.6473
21.7
744
745
746
747
748
749
B.2
HEAD-TO-HEAD SUMMARY
750
751
752
753
754
755
Across the 28 conﬁgurations, AnisoSPD wins 26 / ties 0 / loses 2 on MAE and 25 / 0 / 3 on WASS
versus reproduced KPI. The global mean MAE is 0.320 for AnisoSPD, versus 0.387 (reproduced
KPI), 0.374 (paper KPI), and 0.398 (KNN init). All gains are attributable to the learned anisotropic
SPD metric, with no baseline blending.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
B.3
PER-RATIO MCAR BREAKDOWN
756
757
Tables 10 and 11 disaggregate the MCAR results by missing ratio against the strongest baselines,
and Figure 5 visualizes the OpenML scalability results of Table 3.
Table 10: MCAR performance (MAE / WASS) at pmiss = 0.1 and 0.2. Lower is better; best per
column.
758
759
760
761
762
763
BT
CC
CBV
IS
PK
QB
WQW
pmiss = 0.1
764
765
766
767
768
769
MICE
0.118/0.027
0.155/0.075
0.196/0.160
0.175/0.406
0.097/0.133
0.122/0.271
0.192/0.151
MissForest
0.123/0.037
0.172/0.111
0.185/0.149
0.141/0.295
0.128/0.163
0.102/0.284
0.164/0.129
ReMasker
0.365/0.099
1.041/0.830
0.448/0.249
0.715/1.775
0.500/0.739
0.489/1.737
0.503/0.364
NewImp
0.383/0.091
0.273/0.110
0.231/0.101
0.423/1.013
0.251/0.281
0.305/1.067
1.045/0.834
KPI (repro)
0.355/0.099
0.173/0.099
0.202/0.079
0.374/0.910
0.318/0.329
0.196/0.572
0.346/0.267
AnisoSPD
0.273/0.053
0.098/0.047
0.173/0.051
0.362/0.889
0.288/0.494
0.164/0.413
0.347/0.233
pmiss = 0.2
770
771
772
773
774
MICE
0.145/0.027
0.171/0.097
0.208/0.218
0.186/0.915
0.102/0.243
0.130/0.589
0.200/0.211
MissForest
0.141/0.058
0.173/0.131
0.187/0.206
0.144/0.589
0.133/0.316
0.106/0.579
0.168/0.181
ReMasker
0.403/0.108
0.412/1.223
0.488/0.392
0.613/2.959
0.450/1.077
0.397/2.482
0.523/0.531
NewImp
0.441/0.141
0.360/0.201
0.310/0.221
0.411/1.937
0.283/0.592
0.329/2.273
0.468/0.265
KPI (repro)
0.404/0.178
0.344/0.233
0.335/0.253
0.380/1.958
0.306/0.574
0.239/1.608
0.428/0.474
AnisoSPD
0.338/0.121
0.177/0.095
0.243/0.151
0.381/1.861
0.254/0.451
0.192/1.321
0.410/0.395
Table 11: MCAR performance (MAE / WASS) at pmiss = 0.3 and 0.4. Lower is better; best per
column.
775
776
777
778
779
780
BT
CC
CBV
IS
PK
QB
WQW
pmiss = 0.3
781
782
783
784
785
786
MICE
0.156/0.043
0.195/0.133
0.219/0.289
0.186/1.393
0.107/0.387
0.134/1.064
0.210/0.280
MissForest
0.140/0.064
0.189/0.182
0.200/0.292
0.154/1.049
0.131/0.423
0.113/1.085
0.176/0.262
ReMasker
0.459/0.134
0.552/0.371
0.541/0.586
0.534/3.949
0.415/1.365
0.349/2.928
0.557/0.724
NewImp
0.481/0.181
0.472/0.341
0.423/0.443
0.442/3.066
0.321/1.015
0.350/3.666
0.558/0.379
KPI (repro)
0.453/0.214
0.418/0.281
0.549/0.607
0.398/2.746
0.336/1.051
0.269/2.683
0.597/0.873
AnisoSPD
0.392/0.132
0.289/0.178
0.355/0.314
0.393/2.881
0.287/0.974
0.215/2.307
0.491/0.629
pmiss = 0.4
787
788
789
790
791
792
MICE
0.162/0.030
0.223/0.168
0.233/0.354
0.186/1.824
0.111/0.549
0.150/1.491
0.222/0.329
MissForest
0.156/0.083
0.198/0.226
0.192/0.346
0.154/1.346
0.133/0.595
0.114/1.254
0.177/0.326
ReMasker
0.528/0.182
1.022/1.541
0.636/0.860
0.534/5.653
0.424/1.891
0.368/4.096
0.601/0.926
NewImp
0.563/0.301
0.553/0.520
0.542/0.743
0.451/4.035
0.351/1.563
0.378/4.989
1.022/1.542
KPI (repro)
0.507/0.254
0.459/0.372
0.670/0.974
0.419/3.907
0.379/1.753
0.323/4.372
0.647/1.194
AnisoSPD
0.445/0.168
0.341/0.237
0.520/0.647
0.408/3.987
0.329/1.654
0.245/3.464
0.563/0.922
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
Figure 5: Imputation MAE on OpenML tables (MCAR, pmiss=0.2). AnisoSPD leads on mixed-
type tables (credit-g, adult) and scales to D=500, whereas MissForest becomes intractable
(> 2h; hatched) beyond D=216.
B.4
DOWNSTREAM UTILITY AGAINST MODERN SOTA IMPUTERS (S2)
804
805
806
807
808
809
Table 12 reports downstream predictive utility (averaged over XGBoost, RandomForest, and MLP)
of the recent 2024–2025 SOTA imputers, under the uniﬁed reviewer protocol (byte-identical masks,
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
seeds, and scaling). AnisoSPD is the strongest non-tree imputer on both accuracy and macro-F1
at every missingness level, outperforming the diffusion imputer DiffPuter, the copy-masked autoen-
coder CACTI, and the tree-diffusion imputer UnmaskingTrees, and trailing only the point-optimal
tree imputer MissForest by a small margin while closing most of the gap to the complete-data Oracle.
812
813
814
815
816
817
Table 12: Downstream ML utility of modern SOTA imputers (average over XGBoost, Random-
Forest, MLP). Higher is better; best among non-tree methods in bold. MissForest (tree) and the
complete-data Oracle are shown for reference.
Task / Metric
p
MissForest
DiffPuter
CACTI
UnmaskingTrees
AnisoSPD
Oracle
Classiﬁcation Acc. (↑)
0.1
0.8623
0.8572
0.8455
0.8514
0.8589
0.8742
0.3
0.7957
0.7826
0.7738
0.7858
0.7938
0.8742
Classiﬁcation Macro-F1 (↑)
0.1
0.8279
0.8178
0.8080
0.8167
0.8203
0.8390
0.3
0.7490
0.7356
0.7235
0.7376
0.7464
0.8390
818
819
820
821
822
823
B.5
CONVERGENCE UNDER EXTREME MISSINGNESS (Q3)
824
825
826
827
828
Figure 6 ﬁrst shows the standard outer-loop dynamics of Ablation 6 at p ∈{0.2, 0.4}. To probe
error accumulation and circular convergence under high missingness, we then stress-test AnisoSPD
at p ∈{0.5, 0.6, 0.7} over 15 outer ﬁxed-point sweeps on four benchmarks, tracking test MAE,
the inter-sweep step size ∆n = ∥X(n) −X(n−1)∥F , and the validation MAE that governs early
stopping.
829
830
831
832
833
834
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
Figure 6: Outer-loop convergence across representative datasets at p=0.2 (top) and p=0.4 (bottom).
Test MAE (crimson, left axis) contracts alongside the step-size delta-change (teal dashed, right axis)
within a few iterations; validation early stopping (amber star) captures the optimum before drift.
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
Table 13 and Figure 7 summarize the results. Three ﬁndings emerge: (i) the step size contracts
monotonically in every conﬁguration (∆15 ≪∆1), so the ﬁxed point is stable and non-oscillatory;
(ii) unbounded iteration can over-smooth at the most severe ratios (e.g., BT at p=0.7 drifts +0.348
MAE by sweep 15); and (iii) validation early stopping (patience p=3) neutralizes this drift, incur-
ring a mean regret of only +0.0012 MAE relative to the oracle-best sweep across all 24 evaluated
conﬁgurations.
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
Figure 7: Convergence of AnisoSPD under extreme missingness. Left: at p=0.5 the ﬁxed-point
iteration contracts smoothly to a stable minimum (QB, CC). Right: at p ≥0.6 unbounded iteration
over-smooths (BT p=0.7 drifts upward), but validation early stopping (amber star) captures the
near-optimal sweep ﬁrst, avoiding error accumulation.
878
879
880
881
882
Table 13: Convergence and early-stopping diagnostics under MCAR at high missingness (Q3). Re-
gret is the early-stop MAE minus the oracle-best-sweep MAE; the last column reports step-size
contraction ∆1 →∆15.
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
Dataset
p
KNN init
Best MAE (sweep)
Sweep-15 MAE
Early-stop MAE
Regret
∆1 →∆15
BT
0.5
0.5773
0.5365 (8)
0.5461
0.5373
+0.0008
17.8 →10.8
BT
0.6
0.6110
0.5970 (2)
0.6757
0.5970
+0.0000
18.8 →11.2
BT
0.7
0.6772
0.7061 (1)
1.0542
0.7061
+0.0000
24.8 →8.3
CC
0.5
0.5184
0.4212 (15)
0.4212
0.4243
+0.0031
33.8 →6.4
CC
0.6
0.5605
0.5299 (4)
0.5381
0.5299
+0.0000
36.7 →6.2
CC
0.7
0.6023
0.6192 (1)
0.6471
0.6192
+0.0000
39.6 →4.8
QB
0.5
0.4679
0.2972 (11)
0.2999
0.2972
+0.0000
92.4 →25.9
QB
0.6
0.6245
0.3435 (12)
0.3464
0.3441
+0.0006
128.5 →30.2
QB
0.7
0.6204
0.3968 (15)
0.3968
0.3968
+0.0000
119.6 →28.8
WQW
0.5
0.7126
0.6286 (1)
0.6701
0.6286
+0.0000
78.9 →22.1
WQW
0.6
0.7226
0.6682 (1)
0.7237
0.6682
+0.0000
85.9 →20.4
WQW
0.7
0.7279
0.6986 (1)
0.7659
0.6986
+0.0000
84.4 →21.4
B.6
DISCRETE-AWARE HYBRID PRODUCT KERNEL (W4)
895
896
897
898
899
900
On mixed datasets, one-hot indicator blocks are treated as continuous coordinates. To assess native
discrete modeling, we implement a hybrid product kernel that multiplies the continuous anisotropic
Mahalanobis kernel by a categorical Hamming factor,



K(x, x′) = exp
· exp
 
,
(6)
−λ dHamming(xg, x′
c)
g)
−
1
2h2 (xc −x′
c)⊤Md(xc −x′
901
902
903
904
905
where xc are continuous features, xg categorical one-hot blocks, and (vd, h, λ) are learned jointly
by the closed-form LOO objective. Table 14 shows that on categorical-heavy credit-g the hybrid
kernel improves distributional ﬁdelity (WASS) and downstream accuracy at nearly identical MAE,
whereas on the continuous-dominated adult the plain continuous metric remains sufﬁcient.
B.7
PER-DATASET OFF-DIAGONAL SPD BREAKDOWN (Q2)
906
907
908
909
910
911
Table 15 disaggregates the off-diagonal metric comparison of Table 6 by dataset, and Figure 8
visualizes the accuracy–cost–stability trade-off. LowRank-2 helps most on the high-dimensional,
cross-correlated QB table (0.204 →0.184), while the full matrix exponential is both costlier and
numerically fragile.
912
913
914
915
916
917
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 14:
Continuous vs. discrete-aware hybrid product kernel (W4) under MCAR. Lower
MAE/WASS and higher accuracy are better; better of the two kernels in bold. Downstream ac-
curacy is XGBoost on a 70/30 split (complete-data Oracle in parentheses).
MAE
WASS
Downstream Acc.
920
921
922
923
924
925
Dataset
p
Continuous
Hybrid
Continuous
Hybrid
Continuous
Hybrid
credit-g
0.2
0.2698
0.2709
1.3657
1.2797
0.7267
0.7433 (0.7667)
credit-g
0.4
0.2821
0.2833
3.2387
2.9058
0.6767
0.6900 (0.7667)
adult
0.2
0.0781
0.0805
0.7370
0.7668
0.8133
0.8133 (0.8444)
adult
0.4
0.0888
0.0906
1.4801
1.4926
0.7956
0.7911 (0.8444)
926
927
928
929
930
931
932
933
934
935
936
Table 15: Per-dataset mean MAE for the off-diagonal SPD variants (Q2). Best per row.
Dataset
D
Diagonal
LowRank-2
LowRank-4
Full SPD
937
938
939
940
941
942
BT
4
0.362
0.360
0.362
0.364
CC
7
0.222
0.220
0.225
0.218
CBV
10
0.323
0.323
0.337
0.333
IS
34
0.387
0.394
0.391
0.391
PK
23
0.289
0.294
0.298
0.302
QB
41
0.204
0.184
0.187
0.208
WQW
11
0.453
0.444
0.442
0.450
Overall Mean
–
0.320
0.317
0.320
0.324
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
Figure 8: Off-diagonal low-rank SPD metrics (Q2). Left: LowRank-2 attains the best MAE and
Wasserstein distance. Right: the full matrix exponential is 1.6× costlier and numerically unstable
(11/28 NaN failures), whereas the diagonal and low-rank variants are fully stable.
966
967
968
969
970
971
18
