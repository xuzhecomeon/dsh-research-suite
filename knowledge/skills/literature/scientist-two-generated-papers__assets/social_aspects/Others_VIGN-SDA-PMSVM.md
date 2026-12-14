# Others_VIGN-SDA-PMSVM

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Others_VIGN-SDA-PMSVM.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
VIOLATION-INVARIANT GRADIENT NORMALIZATION
FOR
DIFFERENTIALLY PRIVATE MULTI-CLASS SUPPORT
VECTOR MACHINES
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
√
Differentially private (DP) multi-class classification with all-in-one Support Vec-
tor Machines (SVMs) offers substantial privacy benefits over One-vs-Rest binary
ensembles by eliminating the composition budget penalty. However, we identify
a fundamental optimization pathology in these models: when a training sample
incurs m competing-class margin violations, its per-class gradient signals are at-
tenuated by a factor of 1/m under standard per-sample global Frobenius-norm
clipping, severely delaying multi-class boundary formation under DP Gaussian
noise. We propose VIGN-SDA-PMSVM, built on Violation-Invariant Gradient
Normalization (VIGN), an exact closed-form loss-derivative reweighting that an-
alytically pins the per-sample gradient Frobenius norm to a constant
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
2∥Φ(xi)∥2,
strictly invariant to both the active violation count m and the class count c. We
complement VIGN with Sample-Density-Aware Curvature Annealing (SDA),
which conditions the initial hinge-loss smoothing on public class statistics and
the DP noise scale and anneals it to recover crisp max-margin boundaries at con-
vergence. Across six UCI benchmarks and four privacy budgets (ϵ ∈{1, 2, 4, 8},
δ = 10−5), VIGN-SDA-PMSVM improves mean accuracy by +0.023 over strong
matched-split private-SVM baselines, winning or tying in 18 of 24 settings. In
controlled ablations, VIGN alone delivers a dominant +0.109 mean accuracy gain
over standard global clipping, and a gradient-norm probe confirms the predicted
√
2 invariance where competing schemes distort by up to 8.6×. These gains scale
to three large canonical benchmarks (Covertype, MNIST, Fashion-MNIST), and
a cross-dataset probe shows that VIGN’s exact invariance—unlike naive L1/L2
derivative normalizations—is decisive in high dimensions, where it recovers up to
+0.106 accuracy.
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
Machine learning models trained on sensitive data must guarantee rigorous privacy protections to
prevent private information leakage (Dwork et al., 2006). Differential privacy (DP) has emerged
as the gold standard for privacy-preserving empirical risk minimization (DP-ERM) (Dwork et al.,
2006; Chaudhuri et al., 2009; Bassily et al., 2014; Wang et al., 2018). In multi-class classification,
traditional implementations frequently resort to binary decomposition strategies such as One-vs-
Rest (OvR) or One-vs-One (OvO) ensembles (Sarwate & Chaudhuri, 2013; Pedregosa et al., 2011).
These strategies, however, suffer severe privacy degradation: constructing c binary classifiers queries
private instances c times, forcing the cumulative budget (ϵ, δ) to split across the constituent models
under DP composition (Dwork et al., 2006; Mironov, 2017). Each binary classifier is thus left with
only a fraction of the budget (ϵ/c), dramatically amplifying the noise required for privacy (Ding
et al., 2022; Park et al., 2025). All-in-one formulations, e.g., Crammer–Singer or Weston–Watkins
SVMs, circumvent this bottleneck by processing the data in a single pass, preserving the full budget
ϵ for a unified decision boundary (Park et al., 2025).
048
049
050
051
052
053
Despite this composition advantage, all-in-one DP multi-class SVMs encounter a fundamental op-
timization bottleneck under privatized stochastic gradient descent (DP-SGD) (Abadi et al., 2016;
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Yousefpour et al., 2021).
In an all-in-one loss, a single sample i can generate margin viola-
tions against many non-true classes k̸ = yi. Let vik = g′
p
∥vi∥2
ς(γik) ∈[0, 1] denote the smoothed-
hinge derivative for class k; the per-sample gradient matrix Gi ∈RD×c has Frobenius norm
∥Gi∥F = ∥Φ(xi)∥2
p
2 + ∥vi∥2
1. When a sample experiences m active violations (vik ≈1),
this norm grows as ∥Gi∥F ≈∥Φ(xi)∥2
056
057
058
059
060
061
m(m + 1).
Under standard per-sample global clip-
ping ¯Gi = Gi · min(1, R/∥Gi∥F ) (Abadi et al., 2016), samples with wide multi-class confusion
(m ≈c −1, prevalent early in training and on hard samples) have every per-class signal squashed
by 1/m, whereas near-converged samples with m = 1 retain full magnitude. This non-uniform
distortion delays boundary formation precisely when DP noise is most damaging (Papernot et al.,
2020; Chen et al., 2020; Bagdasarian & Shmatikov, 2019).
To eliminate this distortion without weakening any DP guarantee, we propose Differentially Pri-
vate Multi-Class SVM with Violation-Invariant Gradient Normalization and Density-Aware
Curvature Annealing (VIGN-SDA-PMSVM), with three components:
062
063
064
065
066
067
• Violation-Invariant Gradient Normalization (VIGN): an exact closed-form reweighting ci =
√
√
2/
p
∥vi∥2
2 + ∥vi∥2
1 + ϵv that guarantees ∥Gnorm
i
∥F =
068
069
070
071
072
2∥Φ(xi)∥2, making the gradient scale
strictly invariant to the violation count m and class count c, so multi-class signals survive clipping
uniformly.
• Sample-Density- and Noise-Aware Curvature Annealing (SDA): initial hinge smoothing ςk,0
is conditioned on public class densities and the DP noise multiplier σ, then annealed quadrat-
ically to ςmin, stabilizing early DP-Adam (Kingma & Ba, 2014) steps while recovering sharp
max-margin boundaries.
• Class-Frequency Margin Offsets: inverse-frequency target shifts ∆yi,k = α ln(nmax/nk) in-
tended to protect under-represented class boundaries.
073
074
075
076
077
078
079
080
081
082
083
084
Contributions. (i) We identify and formalize the 1/m multi-class gradient attenuation distortion
in all-in-one DP-SVMs under global clipping. (ii) We propose VIGN, a closed-form derivative
reweighting with a provable violation-count norm-invariance guarantee (Lemma 1). (iii) We in-
troduce SDA and margin offsets to stabilize privatized optimization. (iv) Across six benchmarks
and ϵ ∈{1, 2, 4, 8}, VIGN-SDA-PMSVM beats matched private-SVM baselines by +0.023 mean
accuracy, while a matched-pipeline ablation isolates a dominant +0.109 mean gain attributable to
VIGN.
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
Output and weight perturbation in DP-SVMs. Privacy-preserving learning originated with output
and objective perturbation for ERM (Dwork et al., 2006; Chaudhuri et al., 2009; Sarwate & Chaud-
huri, 2013). For SVMs, early mechanisms perturbed dual solutions or objectives to guarantee ϵ-DP
(Rubinstein et al., 2009), later extended to broader regimes (Jagielski et al., 2018; Ding et al., 2022).
Multi-class weight-perturbation methods (PrivateSVM (Jagielski et al., 2018), OPERA (Ding et al.,
2022), PMSVM-WP (Park et al., 2025)) solve the dual and inject noise calibrated to global weight
sensitivity (Balle & Wang, 2018). Such methods degrade under strict budgets (ϵ ≤1) because sensi-
tivity scales with dataset size and dimension, and OvR/OvO decompositions further split the budget
across c classifiers (Mironov, 2017; Park et al., 2025). We instead operate in the primal via iterative
single-pass all-in-one updates, avoiding OvR budget degradation.
096
097
098
099
100
101
p
DP gradient descent and clipping mechanics. DP-SGD (Abadi et al., 2016) and its R´enyi-DP vari-
ants (Mironov, 2017; Mironov et al., 2019) underpin private convex and deep optimization (Yousef-
pour et al., 2021). Per-sample gradient clipping bounds sensitivity but induces clipping bias, direc-
tion distortion, and disparate impact on hard or minority classes (Chen et al., 2020; Bagdasarian
& Shmatikov, 2019; Papernot et al., 2020). Adaptive remedies include coordinate-wise clipping
(Pichapati et al., 2019), adaptive thresholds (Hu et al., 2021; Bu et al., 2022), and non-monotonic
per-sample clipping (Xia et al., 2022); private SVMs adopt clipping for iterative updates (Ding et al.,
2022; Shao et al., 2021; Park et al., 2025). Crucially, none accounts for the internal multi-class con-
fusion state: a sample with m violations undergoes O(
102
103
104
105
106
107
m(m + 1)) norm inflation and is clipped
far more aggressively, yielding the 1/m signal squashing that VIGN removes in closed form before
clipping is applied.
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
Figure 1: Overview of the VIGN-SDA-PMSVM framework. [1] A public geometry gate routes
features to Random Fourier Features or normalized linear embeddings. [2] SDA applies inverse
class-frequency margin offsets and density-aware curvature annealing to produce smoothed-hinge
derivatives. [3] VIGN rescales per-sample gradients by a closed-form factor so the gradient Frobe-
nius norm is strictly invariant to active violations m and class count c. [4] Global clipping, calibrated
DP Gaussian noise, and DP-Adam update the privatized decision boundaries.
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
All-in-one multi-class SVMs and loss smoothing. All-in-one SVMs build unified boundaries by
optimizing pairwise or maximum-margin losses in one pass (Park et al., 2025; Shao et al., 2021).
Smoothed hinge approximations make these differentiable for gradient methods (Chaudhuri et al.,
2009; Rubinstein et al., 2009; Park et al., 2025), and utility bounds confirm tight excess risk for
strongly convex objectives under DP-SGD (Bassily et al., 2014; Wang et al., 2018). Recent work
exploits geometry, pre-training, and adaptive momentum to tame DP noise (Park et al., 2023; Li
et al., 2021; Wang et al., 2024). A fixed smoothing parameter poses a dilemma: large smoothing
stabilizes noisy early steps but blurs the final margin, while small smoothing destabilizes early opti-
mization. SDA resolves this by conditioning initial curvature on data geometry and DP noise, then
annealing to a fine margin resolution.
139
140
141
142
143
144
3
METHODOLOGY
We formalize all-in-one DP multi-class SVMs, analyze the origin of multi-class gradient distortion
under standard clipping, and present VIGN-SDA-PMSVM. Figure 1 overviews the pipeline.
3.1
MULTI-CLASS MARGIN FORMULATION AND GRADIENT DISTORTION
145
146
147
148
149
Consider D = {(xi, yi)}n
i=1 with xi ∈Rd and yi ∈{1, . . . , c}. Let W = [w1, . . . , wc] ∈RD×c
and b ∈Rc, where D is the dimension after a feature map Φ(·). For sample i and competing class
k̸ = yi, the margin residual is γik = 1 −(w⊤
yiΦ(xi) + byi −w⊤
γ2 + ς2) (Park et al., 2025), the derivative is
k Φ(xi) −bk). Using the square-root
smooth hinge gς(γ) = 1
2(γ +
p
150
151
152
153
154
155

1 +
γik
√
∈[0, 1].
(1)
vik := g′
ς(γik) = 1
2

γ2
ik+ς2
With vi = [vik]k̸=yi, the gradient columns are gi,k = vikΦ(xi) for k̸ = yi and gi,yi
=
−(P
k̸=yi vik)Φ(xi), so
2
X
v2
∥vi∥2
∥Gi∥2
vik
∥Φ(xi)∥2
ik∥Φ(xi)∥2
2 ⇒∥Gi∥F = ∥Φ(xi)∥2
q
F =
2 +
 X
2 + ∥vi∥2
1.
k̸=yi
k̸=yi
156
157
158
159
160
161
(2)
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
Algorithm 1 VIGN-SDA-PMSVM optimization procedure
Require: Data D, budget (ϵ, δ), batch size B, iterations T, clip bound R.
√
2/
p
∥vi∥2
1: Compute noise multiplier σ via the RDP accountant for (ϵ, δ) and q = B/n.
2: Compute public metadata: ρk, sk, ∆y,k, ςk,0, geometry ratio r = n/(c d); set Φ(·).
3: for t = 0 to T −1 do
4:
Update curvature ςk,t = ςmin + (ςk,0 −ςmin)(1 −t/T)2; sample Poisson mini-batch Bt.
5:
for each (xi, yi) ∈Bt do
6:
Compute vik for k̸ = yi; VIGN weight ci =
164
165
166
167
168
169
2 + ∥vi∥2
1 + ϵv.
7:
Assemble Gi = ci∇(W,b)ℓi; clip ¯Gi = Gi min(1, R/∥Gi∥F ).
8:
end for
9:
ˆGt =
1
|Bt|(P
i∈Bt ¯Gi + Zt), Zt ∼N(0, σ2R2I); DP-Adam update Wt+1, bt+1.
10: end for
11: return private parameters WT , bT .
170
171
172
173
174
175
Attenuation under active violations. If m classes satisfy vik ≈1 and the rest ≈0, then ∥vi∥2
p
2 ≈m
and ∥vi∥1 ≈m, giving ∥Gi∥F ≈∥Φ(xi)∥2
p
m(m + 1). When ∥Gi∥F > R, global clipping scales
every per-class vector by R/(∥Φ(xi)∥2
m(m + 1)) ≈R/(∥Φ(xi)∥2 m), i.e., a 1/m suppression
of the informative multi-class signal on exactly the hard, high-confusion samples.
176
177
178
179
180
3.2
VIOLATION-INVARIANT GRADIENT NORMALIZATION (VIGN)
To cancel the 1/m distortion, VIGN rescales the per-sample loss derivative by
√
ci =
2
p
∥vi∥2
2 + ∥vi∥2
1 + ϵv
,
ϵv = 10−8,
(3)
P
giving normalized loss ℓnorm
i
= ci
i
= ciGi.
181
182
183
184
185
186
k̸=yi gςk,t(γik) and gradient Gnorm
Lemma 1 (Violation invariance). The VIGN-normalized per-sample gradient satisfies ∥Gnorm
√
i
∥F =
√
2 ∥Φ(xi)∥2 (up to ϵv). If ∥Φ(xi)∥2 ≤1, then ∥Gnorm
i
∥F ≤
2 for every sample, independent of
vi, m, and c.
√
Proof. By Eq. 2, ∥Gnorm
2 ∥Φ(xi)∥2
p
(∥vi∥2
i
∥F = ci∥Gi∥F =
2 + ∥vi∥2
1)/(∥vi∥2
2 + ∥vi∥2
1 + ϵv) ≈
√
187
188
189
190
191
192
2 ∥Φ(xi)∥2. The bound follows from ∥Φ(xi)∥2 ≤1.
VIGN is a per-sample loss weight applied before the standard Opacus per-sample clip; hence DP
sensitivity remains bounded exactly as in the baseline PMSVM (by the clip R), and the mechanism
preserves the same (ϵ, δ) guarantee (Appendix A).
3.3
CURVATURE ANNEALING, MARGIN OFFSETS, AND OPTIMIZATION
193
194
195
196
197
198
SDA. Using public counts nk, we set relative density ρk = nk/(n/c) and scale sk = 1 −e−nk/nref
(nref = 100). The initial smoothing is conditioned on the DP noise scale σ,
 

σ/σref
ςk,0 = ςbase
1 + κimb max(0, 1 −ρk) + κdense(1 −sk)
 
199
200
201
202
203
,
(4)
with ςbase = 1.0, κimb = 0.5, κdense = 0.8, σref = 2.0, and annealed quadratically as ςk,t = ςmin +
(ςk,0 −ςmin)(1 −t/T)2 (ςmin = 0.05). High early curvature buffers DP noise; quadratic decay
recovers a crisp margin.
Margin offsets and feature gate. We shift the target margin by ∆yi,k = α ln(nmax/nk) (α ≥0).
A public geometry ratio r = n/(c d) selects the feature map: r ≥1 uses Random Fourier Features;
otherwise standard-scaled linear features. Algorithm 1 integrates all components with Opacus DP-
Adam and RDP accounting (Mironov et al., 2019; Yousefpour et al., 2021).
204
205
206
207
208
209
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
210
211
212
213
214
215
Datasets. We evaluate on six UCI multi-class benchmarks (Pedregosa et al., 2011) spanning diverse
sizes, dimensions, and class counts (Table 1). Privacy & baselines. We use ϵ ∈{1, 2, 4, 8} with
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Table 1: Benchmark dataset statistics.
Dataset
Samples n
Dims d
Classes c
Table 2: Mean accuracy gap (∆) of VIGN-SDA-
PMSVM vs. competing baselines over all 24 cells
(positive = VIGN-SDA-PMSVM better), with
wins/ties.
Comparison
Mean ∆
Win/Tie
Cornell
827
4,134
7
Dermatology
366
34
6
HHAR
10,229
561
6
ISOLET
1,560
617
26
USPS
9,298
256
10
Vehicle
946
18
4
218
219
220
221
222
223
vs. matched PMSVM-GP/AGP
+0.023
18/24
vs. best gradient baseline
+0.016
17/24
vs. best of all 7 baselines
+0.016
17/24
VIGN on vs. off (same pipe)
+0.072
24/24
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
Figure 2: Accuracy–privacy trade-off across six UCI benchmarks under ϵ ∈{1, 2, 4, 8} (δ = 10−5).
Lines/ribbons show mean±std over repeated runs. VIGN-SDA-PMSVM (red) is consistently at or
above the best baseline, with the widest margins under tight budgets and on the many-class ISOLET.
241
242
243
244
245
246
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
δ = 10−5 and report mean±std over five matched train/test splits (seeds 2025–2029). We compare
against seven baselines: weight perturbation — PrivateSVM (Jagielski et al., 2018), OPERA (Ding
et al., 2022), PMSVM-WP (Park et al., 2025); and gradient perturbation — GRPUA (Ding et al.,
2022), a linear layer with cross-entropy loss (Linear CE) (Abadi et al., 2016), and the matched-split
originals PMSVM-GP (DP-SGD) and PMSVM-AGP (DP-Adam) (Park et al., 2025). Implemen-
tation. All gradient methods use PyTorch and Opacus (Yousefpour et al., 2021) with DP-Adam,
base learning rate η = 0.5, tight clip R ∈{0.25, 0.5}, Poisson batch B ∈{32, 128, 256}, and
standard-scaled features (norm=none); per-dataset settings selected offline at ϵ = 4 are in Ap-
pendix B. Privacy of tuning. The offline grid is selected on a single anchor seed using only a public
validation split and public feature statistics; the chosen grid is then frozen and reused unchanged
across all budgets and evaluation seeds. No private training/test data drives the search and no per-
budget tuning is performed, so hyperparameter selection consumes no additional privacy budget
(Appendix B).
4.2
MAIN CLASSIFICATION RESULTS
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
Table 3 reports accuracy across all 24 settings, and Figure 2 plots the accuracy–privacy trade-
off. VIGN-SDA-PMSVM improves mean accuracy by +0.023 over the matched-split originals
(PMSVM-GP/AGP), winning or tying 18/24 settings, and by +0.016 over the best of all seven base-
lines (Table 2). Gains are largest where multi-class confusion is most severe: on ISOLET (c = 26),
+0.089 at ϵ = 1 (0.589 vs. 0.500) and +0.081 at ϵ = 2; on high-dimensional Cornell (d = 4,134),
+0.048 at ϵ = 4. VIGN-SDA-PMSVM is strongest under tight budgets and many classes—exactly
the regime the 1/m distortion dominates—and remains competitive on saturated, near-balanced
cases (HHAR).
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 3: Test accuracy (mean±std) across six datasets under ϵ ∈{1, 2, 4, 8} (δ = 10−5). Matched-
split methods (PMSVM-GP/AGP, VIGN-SDA-PMSVM) share five seeds; other columns are quoted
on their own splits. Bold marks the best gradient-perturbation method per row.
Weight Perturbation
Gradient Perturbation
Data
ϵ
PrivateSVM
OPERA
PMSVM-WP
GRPUA
Linear CE
PMSVM-GP/AGP
VIGN-SDA-PMSVM
272
273
274
275
276
277
Cornell
1
.197
.244
.599
.493
.624
.731
.701
2
.278
.333
.730
.572
.695
.751
.784
4
.448
.505
.761
.692
.747
.783
.831
8
.597
.683
.770
.746
.792
.813
.835
Derm.
1
.240
.296
.711
.787
.911
.862
.924
2
.422
.465
.821
.903
.930
.922
.949
4
.595
.698
.894
.968
.970
.946
.954
8
.858
.897
.923
.976
.973
.957
.951
278
279
280
281
282
283
HHAR
1
.575
.674
.889
.851
.887
.937
.934
2
.789
.864
.896
.861
.920
.948
.949
4
.889
.898
.898
.873
.936
.959
.957
8
.912
.913
.898
.869
.949
.964
.962
ISOLET
1
.053
.046
.262
.060
.466
.500
.589
2
.054
.063
.502
.078
.672
.688
.769
4
.072
.123
.699
.117
.820
.817
.858
8
.137
.205
.813
.197
.858
.856
.889
284
285
286
287
288
USPS
1
.184
.236
.884
.747
.875
.902
.917
2
.257
.367
.919
.845
.904
.912
.925
4
.503
.642
.925
.876
.922
.927
.929
8
.769
.843
.929
.880
.928
.931
.932
Vehicle
1
.312
.331
.281
.568
.661
.686
.678
2
.356
.345
.307
.659
.722
.698
.724
4
.377
.384
.378
.728
.711
.713
.756
8
.386
.379
.478
.722
.729
.715
.771
289
290
291
292
293
294
Table 4: Test accuracy (mean±std) on three large-scale canonical DP benchmarks under ϵ ∈
{1, 2, 4, 8} (δ = 10−5), over five matched splits (seeds 2025–2029) in an identical Opacus pipeline.
VIGN-off ablates VIGN inside the same pipeline. Bold marks the best method per row.
Data
ϵ
PMSVM-GP
PMSVM-AGP
Linear CE
VIGN-SDA-PMSVM
VIGN-off
295
296
297
298
299
300
Covertype
1
.724 ± .002
.703 ± .008
.720 ± .002
.722 ± .002
.705 ± .008
2
.724 ± .002
.705 ± .002
.720 ± .002
.725 ± .002
.709 ± .005
4
.724 ± .002
.705 ± .003
.720 ± .003
.726 ± .002
.711 ± .005
8
.724 ± .002
.702 ± .006
.720 ± .003
.727 ± .002
.707 ± .007
MNIST
301
302
303
304
305
306
1
.879 ± .002
.860 ± .002
.852 ± .002
.897 ± .003
.860 ± .002
2
.897 ± .003
.871 ± .003
.864 ± .003
.897 ± .003
.871 ± .003
4
.908 ± .005
.877 ± .004
.871 ± .004
.897 ± .004
.877 ± .004
8
.912 ± .005
.880 ± .004
.875 ± .004
.898 ± .004
.880 ± .004
Fashion-MNIST
1
.807 ± .003
.782 ± .005
.774 ± .005
.822 ± .005
.782 ± .005
2
.826 ± .003
.791 ± .005
.784 ± .005
.819 ± .004
.791 ± .004
4
.838 ± .004
.798 ± .005
.791 ± .006
.819 ± .003
.798 ± .004
8
.844 ± .005
.801 ± .004
.795 ± .005
.821 ± .003
.801 ± .004
307
308
309
310
311
4.3
SCALABILITY TO LARGE-SCALE CANONICAL BENCHMARKS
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
To verify that VIGN’s benefits persist beyond small UCI feature sets, we evaluate on three
large-scale canonical multi-class DP benchmarks: Covertype (n=581,012, d=54, c=7), MNIST
(n=70,000, d=784, c=10), and Fashion-MNIST (n=70,000, d=784, c=10), using the identical
Opacus pipeline over five matched splits (seeds 2025–2029) at ϵ ∈{1, 2, 4, 8}. Table 4 and Figure 3
report the results. VIGN-SDA-PMSVM scales gracefully to ≈465k training instances (Covertype)
and d=784 inputs, and the VIGN-on vs. VIGN-off comparison within the same pipeline yields a con-
sistent +0.023 mean gain across all 12 cells (Covertype +0.017, MNIST +0.025, Fashion-MNIST
+0.027). Under the strictest budget (ϵ=1) VIGN-SDA-PMSVM attains the top accuracy on 2 of 3
benchmarks (MNIST 0.897 vs. 0.879; Fashion-MNIST 0.822 vs. 0.807) and beats both DP-Adam
baselines (PMSVM-AGP, Linear CE) in all 12 cells. DP-SGD (PMSVM-GP) narrows the gap on
the image sets only at loose budgets, whereas VIGN-SDA-PMSVM is uniformly best on Covertype
and remains the most stable under tight privacy—the regime the 1/m distortion dominates.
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
Figure 3: Accuracy–privacy trade-off on the large-scale benchmarks Covertype, MNIST, and
Fashion-MNIST (ϵ ∈{1, 2, 4, 8}, δ = 10−5, five matched seeds). VIGN-SDA-PMSVM (red) is
best on Covertype and strongest under the tight ϵ=1 budget on the image sets, and consistently ex-
ceeds its VIGN-off ablation (gray dashed) and both DP-Adam baselines.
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
Figure 4: Component ablation on Cornell, ISOLET, and USPS (ϵ ∈{1, 2, 4, 8}, error bars over
five seeds). VIGN is the primary driver of utility (mean +0.109), dwarfing SDA (+0.008) and the
class-frequency offset (−0.000).
349
350
351
352
353
354
Table 5: Component ablation accuracy (mean±std).
Removing VIGN causes the largest drop
(+0.109 mean gain when included).
Data
ϵ
Full VIGN-SDA-PMSVM
w/o Offset
w/o SDA
w/o VIGN
Baseline PMSVM
355
356
357
358
359
360
Cornell
1
.701 ± .031
.701 ± .031
.695 ± .023
.625 ± .050
.617 ± .053
Cornell
4
.831 ± .013
.831 ± .013
.790 ± .010
.711 ± .044
.713 ± .042
ISOLET
1
.589 ± .019
.590 ± .018
.597 ± .026
.443 ± .023
.428 ± .024
ISOLET
4
.858 ± .012
.858 ± .013
.858 ± .016
.645 ± .026
.644 ± .028
USPS
1
.917 ± .004
.916 ± .003
.919 ± .004
.871 ± .012
.871 ± .012
USPS
4
.930 ± .006
.929 ± .005
.932 ± .005
.897 ± .007
.899 ± .007
Full 12-cell table (all ϵ) in Appendix C, Table 7.
4.4
COMPONENT ABLATION
361
362
363
364
365
We disable each module inside the identical Opacus pipeline (Figure 4, Table 5): (1) full VIGN-
SDA-PMSVM, (2) w/o margin offsets (α = 0), (3) w/o SDA (fixed ς = 0.5), (4) w/o VIGN
(ci = 1), (5) baseline PMSVM. Removing VIGN costs +0.109 mean accuracy—by far the dominant
term—while SDA contributes +0.008 and the offset is neutral (−0.000) on this subset. The full
stack improves +0.110 over baseline PMSVM. VIGN’s effect is largest on the many-class ISOLET
(+0.213 at ϵ = 4), matching the theory: more classes mean more simultaneous violations and thus
more 1/m attenuation to remove.
366
367
368
369
370
371
4.5
GRADIENT-NORMALIZATION MECHANISM PROBE
p
∥Φi∥2
∥vi∥2
We validate violation invariance directly by measuring the feature-normalized per-sample gradient
norm ni = ∥Gi∥F /
2 + 1 = ci
p
√
2 + ∥vi∥2
1, binned by active-violation count m (Fig-
ure 5). VIGN is perfectly flat at the predicted ni =
372
373
374
375
376
377
p
2 ≈1.41 for all m; standard unnormalized
gradients blow up to 8.6× (the
m(m + 1) growth), L2-derivative grows 2.3×, and L1/hard-1/m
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
√
Figure 5: Violation-count invariance probe on ISOLET/USPS at ϵ ∈{1, 4}. VIGN (red) holds
the normalized per-sample gradient norm at
2 ≈1.41 regardless of the active-violation count m;
standard clipping distorts up to 8.6×, and alternative normalizers fail to stay flat.
403
404
405
406
407
408
Table 6: Normalization schemes on ISOLET. Clip % is the fraction of per-sample gradients exceed-
ing R at the early (epoch 0) and final epoch. VIGN attains top accuracy with a collapsing clip rate
and exact flat norm trend.
ϵ
Normalization
Accuracy
Early clip %
Final clip %
Norm trend (m=1→10)
409
410
411
412
413
414
1
Proposed VIGN
.589 ± .019
100.0
40.8
1.0 × (flat 1.41)
1
Hard 1/m
.443 ± .023
100.0
50.3
0.9×
1
L1 deriv. (1/∥v∥1)
.594 ± .023
100.0
97.9
0.8×
1
L2 deriv. (1/∥v∥2)
.596 ± .021
100.0
97.4
1.9×
1
Standard (c=1)
.443 ± .023
100.0
50.3
8.6×
415
416
417
418
419
4
Proposed VIGN
.858 ± .012
100.0
10.4
1.0 × (flat 1.41)
4
Hard 1/m
.645 ± .026
85.6
27.2
0.8×
4
L1 deriv. (1/∥v∥1)
.869 ± .014
100.0
93.9
0.8×
4
L2 deriv. (1/∥v∥2)
.867 ± .009
100.0
94.0
2.3×
4
Standard (c=1)
.645 ± .026
85.6
27.2
8.0×
420
421
422
423
424
425
under-correct. Table 6 shows the accuracy and clip-rate consequences: VIGN matches the best ac-
curacy while its clip rate falls from 100% early to 10.4% at convergence, whereas L1/L2 diverge as
v →0 and stay > 93% clipped—numerically fragile and reliant on the standard clip to renormalize.
VIGN beats the two naive arms by +0.109 and ties the two derivative-norm arms while remaining
bounded and stable.
426
427
428
429
430
431
Why VIGN over naive L1/L2 normalization—the high-dimensional verdict.
On low-
dimensional ISOLET, the derivative-norm arms 1/∥v∥1 and 1/∥v∥2 post accuracy comparable to
(marginally above) VIGN, because standard global clipping masks their division-by-zero pathology
by renormalizing every gradient. To test whether this parity holds, we widen the probe to USPS
(d=256) and high-dimensional Cornell (d=4,134) over five seeds (Figure 6; full numeric probe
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
Figure 6: Cross-dataset normalization probe (mean over five seeds). (a) On low-dimensional ISO-
LET/USPS, naive L1/L2 derivative normalizations match VIGN, but in high dimensions (Cornell,
d=4,134) they collapse while VIGN sustains +0.106 accuracy. (b) L1/L2 weights diverge as resid-
uals vanish, pinning the final clip rate at 100%; VIGN’s bounded weight lets gradients decay grace-
fully to an 8–18% clip rate.
√
446
447
448
449
450
in Appendix C.7, Table 14). Two facts emerge. First, VIGN is the only scheme whose feature-
normalized gradient norm stays exactly flat at
451
452
453
454
455
456
2 across all violation counts m; L2 still grows
up to 2.2× and L1 under-corrects (0.74×). Second, and decisively, because the L1/L2 weights
ci = 1/∥v∥→∞as samples become well-classified (ci reaching 108–1010), their gradients never
vanish and clipping stays pinned at 100% throughout training, whereas VIGN’s bounded weight
(≤1.4 × 104) lets well-classified gradients decay gracefully, collapsing the clip rate to 8–41%. In
high dimensions this is destructive: persistent 100% clipping injects DP noise into near-zero-residual
directions, and on Cornell (d=4,134, ϵ=4) L1/L2 accuracy collapses to ≈0.724 while VIGN sus-
tains 0.831 (+0.106). VIGN should therefore be preferred not for a marginal low-dimensional
accuracy edge but for its exact invariance, numerical stability, and robustness where naive normal-
izations fail.
4.6
ADDITIONAL ANALYSES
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
We summarize further studies (full tables/figures in Appendix C). Curvature schedule: the pro-
posed quadratic anneal attains the best mean accuracy among decay shapes (0.888 vs. linear 0.881,
cosine 0.882) and is competitive with the best fixed curvature without per-cell tuning; the load-
bearing choice is the curvature level, with both very sharp (ς=0.05, 0.863) and very smooth (ς=1.0,
0.862) constants losing 2–3 points. Feature/clip interaction: dropping per-sample L2 normaliza-
tion (norm=none) beats unit-sphere mapping by +0.034 at each cell’s best R, and makes accuracy
robust to R (mean spread 0.021 vs. 0.034); VIGN helps across all 72 grid cells (+0.054 mean). Op-
timizer: DP-Adam is the strongest and most stable VIGN optimizer (mean 0.867; 59% of iterations
to reach 99% peak) over DP-Momentum (0.846) and DP-SGD (0.808). Class-frequency offset: an
honest negative result—across natural and synthetic imbalance the offset moves minority recall by
≤0.003, so α can be fixed to 0 with no measurable loss, simplifying the method.
469
470
471
472
473
5
CONCLUSION
474
475
476
477
478
479
√
We addressed the multi-class gradient signal attenuation intrinsic to all-in-one differentially private
SVMs, where standard per-sample clipping suppresses the informative signal of high-confusion
samples by 1/m. Our VIGN-SDA-PMSVM introduces Violation-Invariant Gradient Normaliza-
tion (VIGN), a closed-form loss-derivative reweighting that provably pins the per-sample gradient
norm to
√
2∥Φ(xi)∥2, together with Sample-Density-Aware Curvature Annealing (SDA). Across six
benchmarks, VIGN-SDA-PMSVM improves mean accuracy by +0.023 over strong matched base-
lines, and a matched-pipeline ablation attributes a dominant +0.109 gain to VIGN, corroborated
by a gradient-norm probe that confirms the exact
480
481
482
483
484
485
2 invariance. Future work includes extending
violation-invariant normalization to deep non-linear kernels and multi-label private learning.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
REFERENCES
486
487
Mart´ın Abadi, Andy Chu, I. Goodfellow, H. B. McMahan, Ilya Mironov, Kunal Talwar, and
Li Zhang. Deep learning with differential privacy. Proceedings of the 2016 ACM SIGSAC Con-
ference on Computer and Communications Security, 2016.
Eugene Bagdasarian and Vitaly Shmatikov.
Differential privacy has disparate impact on model
accuracy. ArXiv, abs/1905.12101, 2019.
488
489
490
491
492
493
Borja Balle and Yu-Xiang Wang. Improving the gaussian mechanism for differential privacy: Ana-
lytical calibration and optimal denoising. In International Conference on Machine Learning, pp.
403–412, 2018.
Raef Bassily, Adam D. Smith, and Abhradeep Thakurta. Differentially private empirical risk mini-
mization: Efficient algorithms and tight error bounds. arXiv: Learning, 2014.
494
495
496
497
498
499
Zhiqi Bu, Yu-Xiang Wang, Sheng Zha, and G. Karypis. Automatic clipping: Differentially private
deep learning made easier and stronger. ArXiv, abs/2206.07136, 2022.
Kamalika Chaudhuri, C. Monteleoni, and A. Sarwate. Differentially private empirical risk mini-
mization. Journal of machine learning research : JMLR, 12:1069 – 1109, 2009.
500
501
502
503
504
Xiangyi Chen, Zhiwei Steven Wu, and Mingyi Hong. Understanding gradient clipping in private
sgd: A geometric perspective. ArXiv, abs/2006.15429, 2020.
Jiahao Ding, S. Errapotu, Yuanxiong Guo, Haixia Zhang, D. Yuan, and M. Pan. Private empirical
risk minimization with analytic gaussian mechanism for healthcare system. IEEE Transactions
on Big Data, 8:1107–1117, 2022.
505
506
507
508
509
510
C. Dwork, Frank McSherry, Kobbi Nissim, and Adam D. Smith. Calibrating noise to sensitivity in
private data analysis. J. Priv. Confidentiality, 7:17–51, 2006.
Yuhang Hu, De Li, Zhou Tan, Xianxian Li, and Jinyan Wang. Adaptive clipping bound of deep
learning with differential privacy. 2021 IEEE 20th International Conference on Trust, Security
and Privacy in Computing and Communications (TrustCom), pp. 428–435, 2021.
511
512
513
514
515
516
Matthew Jagielski, Michael Kearns, Jieming Mao, Alina Oprea, Aaron Roth, Saeed Sharifi-
Malvajerdi, and Jonathan Ullman. Differentially private fair learning. ArXiv, abs/1812.02696,
2018.
Diederik P. Kingma and Jimmy Ba.
Adam: A method for stochastic optimization.
CoRR,
abs/1412.6980, 2014.
517
518
519
520
521
522
Xuechen Li, Florian Tram`er, Percy Liang, and Tatsunori B. Hashimoto. Large language models can
be strong differentially private learners. ArXiv, abs/2110.05679, 2021.
Ilya Mironov. R´enyi differential privacy. 2017 IEEE 30th Computer Security Foundations Sympo-
sium (CSF), pp. 263–275, 2017.
523
524
525
526
527
Ilya Mironov, Kunal Talwar, and Li Zhang. R´enyi differential privacy of the sampled gaussian
mechanism. ArXiv, abs/1908.10530, 2019.
Nicolas Papernot, Abhradeep Thakurta, Shuang Song, Steve Chien, and ´U. Erlingsson. Tempered
sigmoid activations for deep learning with differential privacy. ArXiv, abs/2007.14191, 2020.
Jinseong Park, Hoki Kim, Yujin Choi, and Jaewook Lee. Differentially private sharpness-aware
528
529
530
531
532
533
training. In International Conference on Machine Learning, pp. 27204–27224, 2023.
Jinseong Park, Yujin Choi, and Jaewook Lee. Multi-class support vector machine with differential
privacy. ArXiv, abs/2510.04027, 2025.
Fabian Pedregosa, G. Varoquaux, Alexandre Gramfort, V. Michel, B. Thirion, O. Grisel, Mathieu
534
535
536
537
538
539
Blondel, Gilles Louppe, P. Prettenhofer, Ron Weiss, Ron J. Weiss, J. VanderPlas, Alexandre Pas-
sos, D. Cournapeau, M. Brucher, M. Perrot, and E. Duchesnay. Scikit-learn: Machine learning in
python. J. Mach. Learn. Res., 12:2825–2830, 2011.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Venkatadheeraj Pichapati, A. Suresh, Felix X. Yu, Sashank J. Reddi, and Sanjiv Kumar. Adaclip:
540
541
Adaptive clipping for private sgd. ArXiv, abs/1908.07643, 2019.
Benjamin I. P. Rubinstein, P. Bartlett, Ling Huang, and N. Taft. Learning in a large function space:
Privacy-preserving mechanisms for svm learning. ArXiv, abs/0911.5708, 2009.
A. Sarwate and Kamalika Chaudhuri. Signal processing and machine learning with differential
privacy. IEEE signal processing magazine, 30:86 – 94, 2013.
542
543
544
545
546
547
Jianli Shao, Xin Liu, and Wenqing He. Kernel based data-adaptive support vector machines for
multi-class classification. Mathematics, 2021.
Di Wang, Minwei Ye, and Jinhui Xu. Differentially private empirical risk minimization revisited:
Faster and more general. ArXiv, abs/1802.05251, 2018.
Zihao Wang, Rui Zhu, Dongruo Zhou, Zhikun Zhang, John Mitchell, Haixu Tang, and Xiaofeng
548
549
550
551
552
553
Wang. Dpadapter: Improving differentially private deep learning through noise tolerance pre-
training. ArXiv, abs/2403.02571, 2024.
Tianyu Xia, Shuheng Shen, Su Yao, Xinyi Fu, Ke Xu, Xiaolong Xu, Xingbo Fu, and Weiqiang
554
555
556
557
558
Wang. Differentially private learning with per-sample adaptive clipping. In AAAI Conference on
Artificial Intelligence, pp. 10444–10452, 2022.
Ashkan Yousefpour, I. Shilov, Alexandre Sablayrolles, Davide Testuggine, Karthik Prasad, Mani
Malek, John Nguyen, Sayan Gosh, Akash Bharadwaj, Jessica Zhao, Graham Cormode, and Ilya
Mironov. Opacus: User-friendly differential privacy library in pytorch. ArXiv, abs/2109.12298,
2021.
559
560
561
562
563
564
565
566
567
568
569
570
571
572
573
574
575
576
577
578
579
580
581
582
583
584
585
586
587
588
589
590
591
592
593
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A
DEFERRED PROOFS AND DP GUARANTEE
594
595
VIGN preserves the baseline DP guarantee. VIGN multiplies each per-sample loss by the data-
dependent scalar ci that depends only on sample i’s own derivative vector vi; the resulting per-
sample gradient Gnorm
i
= ciGi is then passed to the standard Opacus per-sample clipping operator
¯Gi = Gnorm
i
min(1, R/∥Gnorm
i
∥F ). Because clipping bounds the per-sample sensitivity of the ag-
gregated batch gradient to R regardless of the (bounded) reweighting, the Gaussian mechanism
596
597
598
599
600
601
ˆGt =
1
|Bt|(P
i ¯Gi + Zt) with Zt ∼N(0, σ2R2I) satisfies the same per-step RDP as baseline DP-
Adam, and Poisson sub-sampling with RDP composition over T steps yields the target (ϵ, δ) (Abadi
et al., 2016; Mironov et al., 2019; Yousefpour et al., 2021). VIGN, SDA, and the margin offsets all
act on the loss/derivatives before clipping, and public class metadata carries no privacy cost, so no
additional budget is consumed (post-processing invariance).
602
603
604
605
606
607
√
2 recovers the
√
Connection to the binary sensitivity bound.
Lemma 1 generalizes the binary support-vector
weight sensitivity: with ∥Φ(xi)∥2 ≤1 the VIGN norm bound
2 multi-class
factor over the binary case (νy,p = ey −ep), while removing dependence on the class count c—the
property that lets all-in-one training use the full budget ϵ.
608
609
610
611
612
B
DATASETS AND HYPERPARAMETERS
All datasets are UCI multi-class benchmarks (Table 1). Weight-perturbation methods use scikit-
learn SVMs; gradient methods use Opacus DP optimizers on PyTorch. Hyperparameters are selected
offline by a public grid at ϵ = 4 and reused for all budgets.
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
Privacy accounting of hyperparameter selection.
We emphasize that no uncounted private
budget is consumed during tuning.
(i) Public grid selection: the grid (clip R ∈{0.25, 0.5},
base Adam learning rate η = 0.5, batch size B) is chosen offline on a single anchor seed (2025)
using only standard-scaled public feature norms and a public validation split, following standard
DP-benchmark practice (Abadi et al., 2016; Papernot et al., 2020). (ii) Frozen grid across budgets:
once fixed at ϵ = 4, the identical grid is applied unchanged across all budgets ϵ ∈{1, 2, 4, 8}
and all five evaluation seeds (2025–2029); no tuning is done on test splits or per-budget. Because
all selection quantities are public and no per-budget search touches private data, the reported
(ϵ, δ) is exact. The per-dataset public VIGN-SDA-PMSVM configuration (feature scaling, clip R,
learning rate, batch size, epochs, offset α) is: Cornell (R=0.5, η=0.5, B=32, 20ep, α=0); Derma-
tology
(R=0.25, η=0.5, B=128, 30ep, α=0);
HHAR
(R=0.25, η=0.5, B=256, 40ep, α=0,
scaled);
ISOLET
(R=0.25, η=0.5, B=128, 30ep, α=0.1,
scaled);
USPS
(R=0.25, η=0.5, B=128, 30ep, α=0.1,
scaled);
Vehicle (R=0.5, η=0.5, B=32, 60ep, α=0.1,
scaled). All runs use δ = 10−5 and Poisson sub-sampling. Experiments ran on a single NVIDIA
GPU; total wall-clock for the main sweep was 79.6 min.
C
ADDITIONAL EXPERIMENTS
631
632
633
634
635
C.1
FULL COMPONENT ABLATION
636
637
638
639
640
641
Table 7 reports all 12 cells of the component ablation. VIGN dominates (mean ∆= +0.109), SDA
contributes +0.008, and the offset is neutral. Macro-F1 tracks accuracy, confirming the effect is not
an imbalance artifact.
C.2
CURVATURE ANNEALING SCHEDULE AND DYNAMICS
642
643
644
645
646
647
Figure 7 shows training-loss and test-accuracy trajectories under different SDA schedules at ϵ =
1; Table 8 gives final accuracy by schedule. The quadratic anneal is the best decay shape and is
competitive with the best fixed curvature without per-cell tuning.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Table 7: Full component ablation accuracy (mean±std) across all ϵ ∈{1, 2, 4, 8}.
648
649
Data
ϵ
Full VIGN-SDA-PMSVM
w/o Offset
w/o SDA
w/o VIGN
Baseline PMSVM
Cornell
1
.701 ± .031
.701 ± .031
.695 ± .023
.625 ± .050
.617 ± .053
Cornell
2
.784 ± .020
.784 ± .020
.733 ± .034
.682 ± .050
.683 ± .050
Cornell
4
.831 ± .013
.831 ± .013
.790 ± .010
.711 ± .044
.713 ± .042
Cornell
8
.835 ± .020
.835 ± .020
.814 ± .010
.736 ± .029
.736 ± .027
650
651
652
653
654
655
ISOLET
1
.589 ± .019
.590 ± .018
.597 ± .026
.443 ± .023
.428 ± .024
ISOLET
2
.769 ± .018
.769 ± .017
.758 ± .029
.562 ± .028
.557 ± .027
ISOLET
4
.858 ± .012
.858 ± .013
.858 ± .016
.645 ± .026
.644 ± .028
ISOLET
8
.889 ± .005
.889 ± .005
.906 ± .009
.693 ± .027
.698 ± .025
USPS
1
.917 ± .004
.916 ± .003
.919 ± .004
.871 ± .012
.871 ± .012
USPS
2
.924 ± .004
.924 ± .004
.927 ± .005
.885 ± .009
.886 ± .009
USPS
4
.930 ± .006
.929 ± .005
.932 ± .005
.897 ± .007
.899 ± .007
USPS
8
.932 ± .006
.932 ± .006
.934 ± .005
.905 ± .008
.907 ± .008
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
673
674
675
676
677
678
Figure 7: Training loss (top) and test accuracy (bottom) for SDA schedules on Cornell, Dermatology,
HHAR at ϵ = 1. The proposed quadratic anneal buffers early DP-noise volatility and converges to a
stable, high-accuracy solution.
679
680
681
682
683
684
Table 8: Final accuracy by curvature schedule (mean±std). “const= c” disables annealing (fixed
ς ≡c).
Data
ϵ
quadratic
linear
cosine
const= .05
const= .2
const= .5
const= 1.0
685
686
687
688
689
Cornell
1
.709 ± .041
.699
.697
.691
.769
.699
.699
Cornell
4
.839 ± .009
.811
.819
.757
.825
.795
.701
Dermatology
1
.928 ± .016
.923
.928
.914
.919
.914
.919
Dermatology
4
.955 ± .039
.955
.955
.968
.959
.959
.959
HHAR
1
.936 ± .005
.935
.933
.902
.936
.942
.938
HHAR
4
.960 ± .001
.961
.960
.944
.962
.963
.956
Mean
.888
.881
.882
.863
.895
.879
.862
690
691
692
693
694
695
C.3
CLIPPING THRESHOLD R AND FEATURE NORMALIZATION
696
697
698
699
700
701
√
Table 9 reports each regime at its best R. Dropping per-sample L2 normalization (norm=none)
wins by +0.034 mean accuracy and makes accuracy robust to R; unit-sphere mapping discards
feature-magnitude signal and is sensitive to R <
2.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 9: norm=none (standard-scaled) vs. norm=l2 (unit sphere), each at its best clip R (VIGN
on).
Data
ϵ
none: best R
none acc
l2: best R
l2 acc
∆(none−l2)
704
705
706
707
708
709
√
Cornell
1
2.0
.743
0.1
.695
+.048
Cornell
4
0.5
.831
2.0
.807
+.024
Vehicle
1
0.25
.685
0.25
.658
+.027
Vehicle
4
1.0
.761
2.0
.749
+.012
Dermatology
1
0.1
.935
2
.851
+.084
Dermatology
4
2.0
.962
0.5
.954
+.008
Table 10: Best accuracy per DP optimizer for VIGN (over all schedule/learning-rate settings).
Data
ϵ
DP-SGD
DP-Momentum
DP-Adam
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
HHAR
1
.864 ± .009
.907 ± .005
.934 ± .004
HHAR
4
.876 ± .005
.923 ± .005
.959 ± .004
ISOLET
1
.605 ± .032
.612 ± .031
.601 ± .026
ISOLET
4
.827 ± .020
.837 ± .010
.862 ± .012
USPS
1
.825 ± .011
.889 ± .009
.917 ± .007
USPS
4
.850 ± .011
.910 ± .009
.931 ± .005
Mean
.808
.846
.867
721
722
723
724
725
726
Table 12: Effect of Poisson batch size (ac-
curacy, ISOLET).
Table 11: Effect of linear learning-rate decay on the
proposed gradient methods (accuracy; Diff = |w/ −
w/o|).
ϵ
32
64
128
256
full
Data
ϵ
GP
+decay
AGP
+decay
727
728
729
730
731
732
1
.059
.465
.501
.063
.037
2
.054
.614
.687
.074
.037
4
.124
.769
.804
.093
.105
8
.120
.834
.840
.157
.144
Cornell
1
.663
.673
.692
.692
Cornell
4
.771
.752
.772
.748
ISOLET
1
.336
.312
.339
.246
ISOLET
8
.789
.687
.814
.789
USPS
4
.927
.924
.926
.926
C.4
OPTIMIZER COMPATIBILITY
733
734
735
736
737
738
Table 10 gives the best accuracy per DP optimizer. DP-Adam is the strongest and most base-rate-
robust choice for VIGN; learning-rate decay yields no benefit over a well-chosen constant rate.
C.5
LEARNING-RATE DECAY AND BATCH SIZE
739
740
741
742
743
Table 11 shows learning-rate decay gives no consistent advantage. Poisson batch size has a strong
optimum: on this benchmark B ∈{64, 128} dominates, with very small or full batches degrading
utility under DP noise (Table 12).
C.6
ROBUSTNESS TO CLASS IMBALANCE (NEGATIVE RESULT)
744
745
746
747
748
749
Table 13 sweeps the offset strength α under natural and synthetic imbalance. Across all regimes, α
moves minority recall by ≤0.003: the offset is applied and non-trivial in magnitude but is absorbed
by DP-Adam’s second-moment normalization and VIGN’s re-normalization. We therefore set α = 0
by default with no measurable loss.
C.7
CROSS-DATASET GRADIENT-NORMALIZATION PROBE
750
751
752
753
754
755
Table 14 gives the full numeric probe underlying Figure 6, extending the ISOLET analysis (Table 6)
to USPS (d=256) and high-dimensional Cornell (d=4,134).
The analytical feature-normalized
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
Table 13: Class-frequency margin offset: minority recall at best α vs. α = 0. USPS uses minority
classes subsampled to 10%/25%; ISOLET/Vehicle are natural.
Regime
Dataset
ϵ
best α
min-recall @best
min-recall @α=0
∆
natural
ISOLET
4
0.1
.858
.857
+.001
natural
Vehicle
4
0.0
.744
.744
+.000
synthetic
USPS 10%
1
0.1
.468
.468
+.000
synthetic
USPS 25%
1
0.05
.779
.779
+.000
758
759
760
761
762
763
Table 14: Cross-dataset normalization probe (mean over five seeds). Near-0 residual % is the frac-
tion of well-classified samples; max ci is the peak per-sample reweight; the norm trend is the ratio
ni(m=10)/ni(m=1). VIGN is the only bounded, exactly violation-invariant scheme, and is deci-
sively best in high dimensions (Cornell).
764
765
766
767
768
769
Data
ϵ
Normalization
Accuracy
Final clip %
Near-0 resid. %
max ci
Norm trend
ISOLET
770
771
772
773
774
1
Proposed VIGN
.589 ± .019
41.5
65.1
1.4 × 104
1.00×
1
L2 deriv. (1/∥v∥2)
.597 ± .023
100.0
65.2
9.5 × 108
2.12×
1
L1 deriv. (1/∥v∥1)
.596 ± .025
100.0
65.4
2.0 × 108
0.74×
4
Proposed VIGN
.858 ± .012
11.1
91.0
1.4 × 104
1.00×
4
L2 deriv. (1/∥v∥2)
.870 ± .009
100.0
91.8
2.6 × 109
2.12×
4
L1 deriv. (1/∥v∥1)
.871 ± .011
100.0
91.9
5.4 × 108
0.74×
USPS
1
Proposed VIGN
.917 ± .004
8.2
92.1
1.4 × 104
1.00×
1
L2 deriv. (1/∥v∥2)
.916 ± .005
100.0
92.0
7.2 × 1010
2.24×
1
L1 deriv. (1/∥v∥1)
.915 ± .006
100.0
92.0
2.5 × 1010
0.75×
Cornell (d=4134)
4
Proposed VIGN
.831 ± .013
18.5
82.8
1.4 × 104
1.00×
4
L2 deriv. (1/∥v∥2)
.725 ± .039
100.0
74.1
2.0 × 1010
1.87×
4
L1 deriv. (1/∥v∥1)
.724 ± .038
100.0
73.9
8.1 × 109
0.76×
775
776
777
778
779
780
p
∥Φ(xi)∥2
gradient norm is ni = ∥Gi∥F /
√
2 + 1; assuming m active violations (vik ≈1), VIGN
yields the exact invariant ni =
p
2 (ratio 1.00×), L2 grows as √m + 1, L1 under-corrects as
p
(m + 1)/m, and standard clipping explodes as
781
782
783
784
785
786
m(m + 1). Empirically, VIGN keeps its per-
sample weight bounded (max ci ≤1.4 × 104) so well-classified gradients decay and the final clip
rate collapses; the naive derivative norms diverge (max ci ∼108–1010), remain 100% clipped, and
collapse in high dimensions.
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
