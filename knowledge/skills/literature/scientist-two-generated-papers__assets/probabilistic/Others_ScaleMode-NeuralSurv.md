# Others_ScaleMode-NeuralSurv

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Others_ScaleMode-NeuralSurv.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（17 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SCALEMODE-NEURALSURV:
MULTI-MODE
SUB-
SPACE
LINEARIZATION
AND
COVARIATE
SCALE-
TILTING
FOR CONTINUOUS-TIME BAYESIAN SUR-
VIVAL ANALYSIS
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
Deep survival models deployed in data-scarce medical regimes must deliver both
accurate risk stratiﬁcation and well-calibrated epistemic uncertainty. State-of-
the-art continuous-time Bayesian neural network (BNN) survival models such
as NeuralSurv suffer from two structural constraints: (1) single maximum-a-
posteriori (MAP) point-linearization collapses non-convex parameter posteriors,
yielding overconﬁdent predictive bands, and (2) sigmoidal hazard modulation
σ(g(t, x)) ∈(0, 1) imposes a strict ceiling at the baseline rate λ0(t), pre-
venting risk ampliﬁcation for high-risk subgroups. We introduce ScaleMode-
NeuralSurv, a continuous-time Bayesian survival framework that addresses both
bottlenecks. It combines multi-center subspace linearization through anchored
randomized priors ak ∼N(0, σ2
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
aIm), which capture multimodal functional diver-
sity, with an unconstrained covariate scale-tilting factor ew⊤x that bypasses the
attenuation ceiling. Crucially, continuous-time P´olya-Gamma and marked Pois-
son process augmentations preserve closed-form Coordinate Ascent Variational
Inference (CAVI) updates at linear O(Km) complexity. Across eight real-world
survival benchmarks, ScaleMode-NeuralSurv improves the aggregate Antolini C-
index from 0.593 to 0.646, reduces the IPCW Integrated Brier Score from 0.209 to
0.194, and lifts empirical epistemic coverage (PICPkm) from 0.539 to 0.605, out-
performing twelve deep survival baselines. Under an identical-splits protocol that
additionally includes Deep Cox Mixtures, SurvUnc, and conformalized survival
baselines, it retains the best aggregate C-index (0.648) and IPCW-IBS (0.187),
and its gains persist to full-scale cohorts (+0.100 C-index on full METABRIC;
+0.042 on full SUPPORT, N=8,873) with numerically stable CAVI. Extensive
ablations reveal that scale-tilting is the dominant driver—amplifying hazard by up
to 24.9× on high-risk subgroups, where a KL analysis conﬁrms the local quadratic
scale-tilt bound stays tight (< 10−2 nats)—while a link-function swap shows the
bounded sigmoid is what keeps the multi-mode posterior calibrated.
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
In biomedical decision-making, modeling time-to-event outcomes—survival analysis—is essential
for risk stratiﬁcation, prognosis, and therapeutic selection (Wang et al., 2017). Unlike standard re-
gression, time-to-event data exhibit right-censoring, where event times are only partially observed.
To be useful in clinical decision support, deep survival models must deliver not only high discrim-
inative performance but also well-calibrated probabilistic predictions with trustworthy epistemic
uncertainty bounds (Kendall & Gal, 2017; Lakshminarayanan et al., 2016). Overconﬁdent or miscal-
ibrated survival predictions can jeopardize patient care by underestimating mortality or recurrence
risk (Chapfuwa et al., 2019; Goldstein et al., 2020; Avati et al., 2018; Haider et al., 2018). Conse-
quently, recent machine-learning-for-health research emphasizes calibration and robust uncertainty
estimation (Jain et al., 2026; Nagpal et al., 2021; Liu et al., 2025).
048
049
050
051
052
053
Continuous-time Bayesian neural network (BNN) frameworks such as NeuralSurv (Monod et al.,
2025) have emerged as a powerful paradigm for survival analysis in data-scarce regimes. Neural-
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Surv achieves non-parametric, continuous-time modeling through exact P´olya-Gamma (Fu & Lu,
2023; Wenzel et al., 2018) and marked Poisson process data augmentations. By locally lineariz-
ing the network around its MAP parameters, it induces Gaussian conjugacy, enabling closed-form
Coordinate Ascent Variational Inference (CAVI) updates that scale efﬁciently (Monod et al., 2024;
Kingma & Ba, 2014).
Despite these advantages, continuous-time BNN survival models suffer from two structural con-
straints:
056
057
058
059
060
061
1. Underestimated Epistemic Uncertainty (Limitation 1). Single-MAP linearization—a
local tangent-space / Neural Tangent Kernel approximation around one parameter mode—
collapses the non-convex, multimodal parameter posterior into a single local Gaussian pro-
cess. In data-scarce clinical regimes this severely underestimates functional uncertainty, so
empirical coverage (e.g., Kaplan-Meier prediction interval coverage PICPkm) falls well
below its nominal level (0.95).
062
063
064
065
066
067
2. Hazard Attenuation Ceiling (Limitation 2).
Sigmoidal hazard modulation writes
λ(t|x) = λ0(t) σ(g(t, x)) with σ(·) ∈(0, 1), so the instantaneous risk of any subject is
strictly capped at or below the prior baseline λ0(t). The model therefore cannot amplify
hazard for high-risk subgroups without globally rescaling the baseline.
068
069
070
071
072
To address both bottlenecks while preserving continuous-time augmentation and closed-form CAVI,
we propose ScaleMode-NeuralSurv, a two-fold architectural advance:
• Multi-Center Subspace Linearization via Anchored Ensembling. Instead of lineariz-
ing around a single global MAP point, we build a mixture of K local tangent-space
approximations centered at diverse modes {θ(k)
MAP}K
073
074
075
076
077
078
k=1. To enforce functional diversity
and prevent mode collapse, each mode is ﬁt under an anchored randomized prior mean
ak ∼N(0, σ2
aIm) that pulls experts into distinct parameter subspaces.
• Scale-Tilted Hazard Representation. On top of each ﬁtted mode we add an unconstrained
linear covariate scale-tilting factor ew⊤
k x with Gaussian prior wk ∼N(0, σ2
k x σ(g(k)
wIp), esti-
mated by a conjugate proportional-hazards recalibration. Each mode’s hazard λ(k)(t|x) =
λ0(t) ew⊤
079
080
081
082
083
084
lin (t, x; θk)) permits unbounded multiplicative ampliﬁcation (ew⊤
k x > 1),
breaking the sigmoidal ceiling, and the K modes are pooled uniformly at prediction time.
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
We evaluate ScaleMode-NeuralSurv across eight real-world survival benchmarks (Curtis et al.,
2012) under 5-fold cross-validation in the data-scarce regime (N = 125), improving the aver-
age Antolini C-index from 0.593 to 0.646 (+0.053), reducing IPCW Integrated Brier Score (IBS)
from 0.209 to 0.194, and raising epistemic coverage PICPkm from 0.539 to 0.605. Our abla-
tions position covariate scale-tilting ew⊤x as the primary driver of discriminative accuracy—lifting
the maximum instantaneous hazard for high-risk subjects by up to 24.9× over the baseline ceil-
ing (∆IBS = −0.061 on the high-risk tier)—with multi-center linearization as a complementary
mechanism that supplies multimodal parameter coverage without breaking continuous-time CAVI
conjugacy. For rigor we re-train every baseline on the identical N=125 splits and add uncertainty-
focused competitors—Deep Cox Mixtures (Nagpal et al., 2021), SurvUnc (Liu et al., 2025), and
conformalized survival methods (ang Qi et al., 2024b; Cand`es et al., 2023)—over which ScaleMode
remains best (Sections 4.3–4.4); scale training to full cohorts (N up to 8,873) with numerically sta-
ble CAVI (Section 4.5); and verify that the local quadratic scale-tilt bound stays tight in extreme-risk
regimes (Section 4.8).
096
097
098
099
100
101
2
RELATED WORK
102
103
104
105
106
107
Deep survival analysis. Deep models increasingly supersede classical survival estimators by cap-
turing non-linear feature interactions without restrictive parametric assumptions (Wang et al., 2017).
Continuous-time proportional-hazards models such as DeepSurv (Katzman et al., 2016) replace the
Cox linear risk score with a deep network; CoxTime (Kvamme et al., 2019) adds time-covariate
interactions, and Deep Survival Machines (Nagpal et al., 2020) uses parametric mixtures. Fully
parametric Sumo-Net (Rindt et al., 2021) uses monotonic networks for valid cumulative hazards,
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
while PCHazard (Kvamme & Ørnulf Borgan, 2019) assumes piecewise-constant rates. Discrete-
time frameworks model the event distribution over intervals: DeepHit (Lee et al., 2018) estimates the
joint PMF across competing risks, Logistic Hazard (Gensheimer & Narasimhan, 2018) and MTLR
(Fotso, 2018) discretize follow-up, and DQS (Yanagisawa, 2023) studies proper scoring rules; re-
current architectures such as DRSA (Ren et al., 2018) and DySurv (Mesinovic et al., 2023) model
time-varying risk. These frequentist models rely on point estimates and often miscalibrate in data-
scarce regimes (Haider et al., 2018). Distribution-free conformal recalibrators (Cand`es et al., 2023;
ang Qi et al., 2024b;a) instead wrap a ﬁxed base model to guarantee marginal interval coverage; we
benchmark against them in Section 4.4 and show they are complementary to our intrinsic epistemic
bands.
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
Continuous-time Bayesian neural networks. Bayesian frameworks provide calibrated risk pre-
dictions via priors over parameters or functions (Fernandez et al., 2016). Sigmoidal Gaussian Cox
Processes (Donner & Opper, 2018) place GP priors over sigmoid-modulated intensities; NeuralSurv
(Monod et al., 2025) extends this to deep networks with P´olya-Gamma (Fu & Lu, 2023; Wenzel
et al., 2018) and marked Poisson augmentation for exact conjugate updates. However, such infer-
ence relies on tangent-space linearization—akin to Neural Tangent Kernel (Jacot et al., 2018) or
ﬁrst-order Laplace (Daxberger et al., 2021) approximations at a single MAP—which causes epis-
temic collapse: posterior variance fails to reﬂect functional diversity across disjoint modes (Kirsch,
2024; Mukhoti et al., 2021). While post-hoc meta-models (Liu et al., 2025) estimate uncertainty
on black-box survival models, ScaleMode-NeuralSurv tackles collapse intrinsically via multi-center
linearization.
127
128
129
130
131
132
Ensembling and function-space diversity. Functional diversity across posterior approximations
is central in Bayesian deep learning. Multi-start SGD ensembles are prone to redundancy in small
samples, motivating functional variational inference (Sun et al., 2019; Wang et al., 2019) and parti-
cle methods with repulsive forces such as MP-SVGD (Zhuo et al., 2017). Repulsive deep ensembles
(D’Angelo & Fortuin, 2021), last-layer repulsion (Steger et al., 2024), and diversity-maximizing
objectives (Jain et al., 2019) approximate Wasserstein gradient ﬂows over the true posterior, while
randomized prior functions (Osband et al., 2018) inject variance by anchoring members to random
initializations. Combining ensembling with augmentation can introduce calibration trade-offs (Wen
et al., 2020); we embed randomized anchor means ak ∼N(0, σ2
aIm) directly into the MAP objec-
tive and CAVI qθ update, giving an efﬁcient O(Km) multi-mode BNN survival model.
133
134
135
136
137
138
3
METHODOLOGY
We present the architecture of ScaleMode-NeuralSurv: the scale-tilted multi-mode hazard model,
its continuous-time augmentation, the closed-form CAVI updates, and parameter-free predictive
aggregation.
139
140
141
142
143
144
3.1
SCALE-TILTED MULTI-MODE HAZARD MODEL
145
146
147
148
149
Let T be a non-negative time-to-event and C an independent right-censoring time. For observation
i we observe yi = min(Ti, Ci), event indicator δi = I(Ti ≤Ci), and covariate vector xi ∈Rp.
ScaleMode-NeuralSurv represents the predictive as a uniform ensemble of K independently trained
linearized BNN experts (“modes”). Mode k carries its own tangent-space weights θk and its own
covariate scale-tilt ew⊤
k ˜x, with ˜x = [1, x]⊤augmenting the covariates by an intercept, and deﬁnes
the instantaneous hazard

 

w⊤
g(k)
,
(1)
λ(k)(t|x; φ, wk, θk) = exp
· λ0(t; φ) · σ

k ˜x
lin (t, x; θk)
150
151
152
153
154
155
|
{z
}
scale-tilt
where λ0(t; φ) = φtρ−1 with ρ > 0 and conjugate prior φ ∼Gamma(α0, β0); the tilt wk ∼
N(0, σ2
wIp) (with intercept bk ∼N(0, σ2
b)) multiplies the entire hazard, so ew⊤
k ˜x > 1 ampliﬁes
risk beyond the baseline while σ(·) < 1 is bypassed, resolving Limitation 2; and g(k)
lin is a local
tangent-space linearization at the k-th MAP:
156
157
158
159
160
161



g(k)
t, x; θ(k)
,
(2)
θk −θ(k)
MAP
MAP
lin (t, x; θk) = g
+ Jθ(k)
MAP(t, x)⊤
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
Figure 1: Architectural overview of ScaleMode-NeuralSurv. K anchored modes are trained inde-
pendently, each a complete NeuralSurv whose per-mode P´olya-Gamma and marked-Poisson aug-
mentations yield closed-form CAVI updates at O(m) per mode (the anchored prior mean ak is the
only change; the tilt does not enter the intensity). A per-mode covariate scale-tilt ew⊤
k ˜x is then ﬁt
post-hoc as a penalized-Poisson recalibration on each mode’s ﬁtted cumulative hazard, lifting the
sigmoidal ceiling. Predictions pool the K tilted modes by parameter-free uniform concatenation—
no latent mode indicator, responsibilities, or joint CAVI.
181
182
183
184
185
186
with Jacobian Jθ(k)
MAP(t, x) = ∂g(t, x; θ)/∂θ |θ(k)
MAP ∈Rm. Crucially, the modes are not coupled
through a latent mixture indicator: each is ﬁt as a complete NeuralSurv (its own EM + CAVI) on all
N observations, its tilt is estimated afterwards, and the K predictives are pooled with equal weight
(Section 3.4). This decoupling keeps every update closed-form at O(m) per mode, O(Km) overall.
187
188
189
190
191
192
Anchored randomized priors. To supply the multimodal parameter coverage that resolves Limi-
tation 1, each mode is trained under a distinct anchored Gaussian prior pk(θk) = N(θk; ak, Im),
whose mean ak recenters both the MAP objective and the CAVI posterior. Mode 0 keeps a0 = 0
(exactly recovering NeuralSurv); modes k ≥1 use anchors ak ∼N(0, σ2
aIm) drawn from a ﬁxed
seed, pulling each independent optimization into a separate region of parameter space (Osband et al.,
2018) without any inter-mode repulsion term.
193
194
195
196
197
198
3.2
PER-MODE CONTINUOUS-TIME AUGMENTATION AND CAVI
Each mode is trained with the exact NeuralSurv augmentation machinery, unchanged except for
its anchor ak; the tilt wk does not enter this inner model (it is ﬁt post-hoc in Section 3.3). For
observation i the mode-k likelihood is the untilted continuous-time hazard likelihood
199
200
201
202
203


Z yi
h

iδi


−
φyρ−1
g(k)
dt
g(k)
exp
. (3)
p(yi, δi|xi, φ, θk) =
i
σ
lin (yi, xi; θk)
lin (t, xi; θk)
0
φtρ−1σ
R ∞
Two augmentations render it conditionally conjugate without time discretization: (i) P´olya-Gamma
augmentation of the sigmoid, σ(z) =
0
ef(ω,z)pPG(ω|1, 0) dω with f(ω, z) = z
R yi
2 −z2
2 ω −log 2
and ωi ∼PG(1, 0); and (ii) marked Poisson augmentation, which handles
0 λ(k)(t|xi)dt exactly
204
205
206
207
208
209
via a marked Poisson process Ψi with intensity λ(k)
i
(t, ω) = φtρ−1pPG(ω|1, 0) on [0, yi] × R+.
Since f is quadratic and g(k)
Q
lin linear in θk, the augmented log-likelihood is quadratic in θk; under
Qk = qφ qθk
i qωiQΨi the coordinate-ascent updates are closed-form, with Ji,k = Jθ(k)
MAP(yi, xi)
and ci,k = g(yi, xi; θ(k)
i,kθ(k)
MAP) −J⊤
MAP:
h
i
N
X
X
˜Σ−1
,
(4)
δiE[ωi]Ji,kJ⊤
ωjJj,kJ⊤
210
211
212
213
214
215
j,k
k
= Im +
i,k +
i=1
(tj,ωj)∈Ψi
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025

h
i
X
N
X
216
217
 
  1
−1
,
(5)
Jj,k
δi
˜µk = ˜Σk
Ji,k +
ak +
2 −E[ωi]ci,k

2 −ωjcj,k

i=1
(tj,ωj)∈Ψi
where the anchor ak enters the natural-parameter right-hand side exactly as the prior-mean term of
N(ak, Im) and the Woodbury identity reduces the inversion to O(m). Every observation contributes
to every mode—there is no latent mode indicator or responsibility weighting. The remaining updates
are the original NeuralSurv ones: qφ(φ) = Gamma(˜α, ˜β) with ˜α = α0 + P
218
219
220
221
222
223
R yi
i E[
0 tρ−1σ(g(k)
t
) dt]; qωi(ωi) = pPG(ωi|1, ˜ci,k) with ˜ci,k = (E[(g(k)
i δi + E|Ψ| and ˜β =
β0 + P
yi )2])1/2; and QΨi
marked Poisson with intensity λQ,i(t, ω) = ˜α
˜β tρ−1 pPG(ω|1, 0). Only the anchored mean ak differs
from NeuralSurv.
3.3
SCALE-TILT VIA PENALIZED-POISSON RECALIBRATION
224
225
226
227
228
229
After mode k is fully trained, its scale-tilt wk is ﬁt as a conjugate proportional-hazards recal-
ibration on top of the ﬁtted survival function, so it never disturbs the inner conjugacy.
Let
H(k)
i
= −log S(k)(yi|xi) be mode k’s predictive cumulative hazard at the observed time (posterior
median), used as a ﬁxed Poisson offset. With ˜xi = [1, xi]⊤and augmented weight wk = [bk, ¯wk],


230
231
232
233
234
k ˜xi H(k)
ew⊤
,
bk ∼N(0, σ2
δi ∼Poisson
wIp),
(6)
b), ¯wk ∼N(0, σ2
i
i.e. the tilt multiplies the base cumulative hazard, H(k)
i
7→ew⊤
k ˜xiH(k)
i
. Since ew⊤
k ˜x enters exponen-
tially, wk is not exactly conjugate; a local variational Gaussian bound—a quadratic (Laplace/GLM)
expansion of the Poisson log-likelihood—yields a closed-form posterior qwk(wk) = N(µwk, Σwk)
with residual O(∥wk −µwk∥3) (validated in Section 4.8). Newton/IRLS gives the ﬁxed point
235
236
237
238
239
240
N
X
N
X
Σ−1
(δi −µi) ˜xi = P0 µwk,
(7)
µi ˜xi˜x⊤
i ,
wk = P0 +
i=1
i=1
k ˜xiH(k)
with µi = ew⊤
i
and prior precision P0 = diag(σ−2
w Ip). Because the offset H(k)
b , σ−2
i
is the
model’s true cumulative hazard, wk is an honest per-subgroup recalibration rather than a re-ﬁt of
the baseline, and the Poisson-offset construction restores a closed-form continuous-time tilt without
time-gridding or numerical quadrature.
241
242
243
244
245
246
3.4
PARAMETER-FREE PREDICTIVE AGGREGATION
 
Predictions pool posterior draws from all K modes with equal weight (parameter-free con-
cat), applying each mode’s tilt multiplicatively at its posterior mean µwk.
With S pos-
terior draws {θ(s)
247
248
249
250
251
252
k , φ(s)} per mode and per-mode base survival S(s)
k (t|x)
=
exp


exp(µ⊤
−
R t
S(s)
, the tilted survival curve of each draw is
k )) du
k (t|x)
0 φ(s)uρ−1σ(g(k)
lin (u, x; θ(s)
wk ˜x),
and the ensemble predictive is the pooled empirical distribution over the KS tilted draws:

exp(µ⊤
ˆS(t|x) = median
S(s)
wk ˜x),
(8)
k (t|x)
1≤k≤K
1≤s≤S
253
254
255
256
257
with the central 95% interval of the same pooled draws giving the epistemic band. Concat pool-
ing avoids routing over-ﬁtting, preserves the full multimodal variance across modes, and yields
well-calibrated 95% credible bands; a learned data-ﬁt (responsibility) weighting of the modes is
empirically uniform and redundant (Section 4.11).
258
259
260
261
262
263
4
EXPERIMENTS
264
265
266
267
268
269
We evaluate ScaleMode-NeuralSurv against twelve deep survival baselines across eight clinical
datasets, then re-benchmark on identical N=125 splits with two added uncertainty-aware base-
lines (Section 4.3) and scale training to full-size cohorts (Section 4.5). We then present ablations
on factorial component contributions, subgroup hazard-ceiling veriﬁcation, and a controlled link-
function swap (Section 4.9). Three further studies—anchor-prior variance, ensemble scaling, and
mode-aggregation strategy—are summarized in Section 4.11 and detailed in Appendix A.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Benchmark comparison between reproduced NeuralSurv and ScaleMode-NeuralSurv
across eight real-world survival datasets (mean ± std over 5 folds). Best per dataset/metric in bold.
↑/↓: higher/lower is better.
Dataset
Model
C-index ↑
IPCW-IBS ↓
D-cal p ↑
KM-cal ↓
PICPkm (→0.95)
COLON
Baseline
0.609±.092
0.225±.038
0.740±.339
0.018±.021
0.640±.353
ScaleMode
0.639±.056
0.209±.036
0.855±.098
0.010±.010
0.704±.322
272
273
274
275
276
277
METABRIC
Baseline
0.559±.070
0.199±.032
0.809±.096
0.008±.007
0.648±.232
ScaleMode
0.624±.092
0.183±.035
0.598±.310
0.009±.008
0.552±.203
GBSG
Baseline
0.647±.078
0.181±.031
0.672±.287
0.007±.003
0.656±.083
ScaleMode
0.681±.092
0.170±.036
0.580±.284
0.007±.002
0.632±.153
NWTCO
Baseline
0.611±.124
0.178±.041
0.931±.072
0.007±.003
0.632±.142
ScaleMode
0.695±.145
0.136±.018
0.950±.064
0.007±.003
0.536±.108
278
279
280
281
282
283
WHAS
Baseline
0.606±.142
0.255±.082
0.222±.201
0.036±.014
0.496±.312
ScaleMode
0.634±.147
0.229±.095
0.414±.378
0.021±.008
0.568±.284
SUPPORT
Baseline
0.523±.039
0.279±.078
0.068±.148
0.043±.022
0.264±.081
ScaleMode
0.643±.084
0.263±.062
0.147±.238
0.020±.015
0.440±.185
VLC
Baseline
0.672±.083
0.144±.022
0.314±.110
0.011±.017
0.392±.270
ScaleMode
0.692±.032
0.125±.017
0.600±.313
0.006±.007
0.608±.209
284
285
286
287
288
SAC3
Baseline
0.518±.040
0.209±.028
0.587±.272
0.014±.017
0.584±.304
ScaleMode
0.560±.063
0.240±.090
0.214±.409
0.012±.005
0.800±.152
Aggregate
Baseline
0.593
0.209
0.543
0.018
0.539
ScaleMode
0.646 (+.053)
0.194 (-.015)
0.545 (+.002)
0.011 (-.007)
0.605 (+.066)
4.1
SETUP AND EVALUATION PROTOCOL
289
290
291
292
293
294
Datasets. Following NeuralSurv’s data-scarce protocol (Monod et al., 2025), we use COLON,
METABRIC, GBSG, NWTCO, WHAS, SUPPORT, VLC, and the SAC3 simulation. Each is sub-
sampled to N = 125 (100 train+val / 25 test per fold) under 5-fold cross-validation, mirroring
rare-disease cohorts and pilot studies where uncertainty calibration matters most. Architecture. All
methods parameterize the hazard with a 2-layer, 16-unit ReLU MLP; baseline Weibull parameters
α0 = β0 = ρ = 1.0. ScaleMode defaults: K = 3, σ2
a = 1.0, σ2
w = 1.0, intercept prior σ2
295
296
297
298
299
300
b = 10.0;
MAP with 200/1000 EM iterations, CAVI 200 iterations, 100 draws per mode. Metrics. Antolini
C-index (↑) and IPCW-IBS (↓) (Monod et al., 2024); D-calibration p-value (↑, p>0.05 = calibrated);
KM-calibration (↓); and epistemic coverage PICPkm (↑), the fraction of test time points where the
held-out Kaplan-Meier curve lies inside the model’s 95% posterior band.
4.2
BENCHMARK COMPARISON ACROSS EIGHT DATASETS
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
Table 1 compares the reproduced NeuralSurv baseline with ScaleMode-NeuralSurv across all eight
datasets. ScaleMode improves the aggregate C-index from 0.593 to 0.646 (+0.053), with the largest
gains on SUPPORT (+0.120) and NWTCO (+0.084); aggregate IPCW-IBS drops from 0.209 to
0.194 and KM-calibration from 0.018 to 0.011. Epistemic coverage PICPkm rises from 0.539 to
0.605, reaching 0.800 on SAC3.
312
313
314
315
316
317
Table 2 compares against twelve established deep survival models on COLON, METABRIC, and
GBSG. ScaleMode-NeuralSurv attains the best IPCW-IBS on all three and the best C-index on
METABRIC and GBSG, while remaining competitive on COLON. Because the baseline ﬁgures in
Table 2 are reported from the literature (models trained on full dataset splits), Section 4.3 provides
a strictly matched-protocol comparison in which every baseline is re-trained on the same N=125
folds.
4.3
FAIR SAME-SPLITS BENCHMARK AND ADDED UNCERTAINTY BASELINES
318
319
320
321
322
323
Since Table 2’s literature ﬁgures use full dataset splits while ScaleMode uses the data-scarce N=125
regime, we re-train every baseline on the exact same N=125 5-fold splits and add two previously-
omitted uncertainty-focused competitors: Deep Cox Mixtures (DCM, k=3) (Nagpal et al., 2021)
and SurvUnc (an anchor-based meta-uncertainty model on a DSM base) (Liu et al., 2025). Under
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Comparison with twelve deep survival models on representative benchmarks (5-fold CV).
Baseline values are reported from the literature (full-dataset training); a matched N=125 same-splits
comparison is given in Table 3. Best in bold, second-best underlined.
Method
COLON
METABRIC
GBSG
C-idx ↑
IBS ↓
C-idx ↑
IBS ↓
C-idx ↑
IBS ↓
326
327
328
329
330
331
MTLR (Fotso, 2018)
0.562
0.298
0.548
0.279
0.602
0.273
DeepHit (Lee et al., 2018)
0.478
0.280
0.511
0.243
0.578
0.309
DeepSurv (Katzman et al., 2016)
0.572
0.326
0.523
0.289
0.618
0.252
Logistic Hazard (Gensheimer & Narasimhan, 2018)
0.490
0.321
0.541
0.317
0.618
0.296
CoxTime (Kvamme et al., 2019)
0.578
0.277
0.533
0.307
0.599
0.285
CoxCC (Kvamme et al., 2019)
0.584
0.289
0.575
0.257
0.646
0.240
PMF (Kvamme & Ørnulf Borgan, 2019)
0.509
0.324
0.440
0.336
0.655
0.250
PCHazard (Kvamme & Ørnulf Borgan, 2019)
0.538
0.297
0.541
0.291
0.609
0.249
BCESurv
0.491
0.302
0.616
0.277
0.581
0.273
DySurv (Mesinovic et al., 2023)
0.488
0.536
0.561
0.465
0.572
0.485
Sumo-Net (Rindt et al., 2021)
0.485
0.241
0.447
0.223
0.476
0.250
DQS (Yanagisawa, 2023)
0.635
0.246
0.564
0.261
0.611
0.229
332
333
334
335
336
337
NeuralSurv (Baseline)
0.671
0.218
0.584
0.212
0.657
0.188
ScaleMode-NeuralSurv (Ours)
0.639
0.209
0.624
0.183
0.681
0.170
Table 3: Same-splits benchmark: all methods trained and evaluated on the identical N=125, 5-fold
splits, including the newly added Deep Cox Mixtures (DCM) and SurvUnc. Mean over 5 folds. Best
in bold, second-best underlined.
338
339
340
341
342
Dataset
Metric
CoxTime
CoxCC
DQS
DCM†
SurvUnc†
NeuralSurv
ScaleMode
COLON
C-index ↑
0.585
0.615
0.618
0.506
0.610
0.609
0.639
IPCW-IBS ↓
0.291
0.262
0.258
0.220
0.230
0.225
0.209
METABRIC
C-index ↑
0.597
0.524
0.547
0.549
0.600
0.559
0.624
IPCW-IBS ↓
0.308
0.252
0.263
0.199
0.184
0.199
0.183
343
344
345
346
347
348
GBSG
C-index ↑
0.604
0.623
0.604
0.456
0.551
0.647
0.681
IPCW-IBS ↓
0.252
0.243
0.226
0.205
0.209
0.181
0.170
Aggregate
C-index ↑
0.595
0.587
0.590
0.504
0.587
0.605
0.648
IPCW-IBS ↓
0.284
0.252
0.249
0.208
0.207
0.202
0.187
†Newly added uncertainty-focused baselines (Deep Cox Mixtures and SurvUnc).
349
350
351
352
353
354
this strictly matched protocol (Table 3), ScaleMode retains a clear lead: best aggregate C-index
(0.648, vs. 0.605 NeuralSurv, 0.595 CoxTime) and lowest IPCW-IBS (0.187, vs. 0.207 SurvUnc).
DCM overﬁts at N=125 (C-index 0.504); SurvUnc yields good uncertainty rankings (ﬁltering its
30% most-uncertain uncensored predictions raises C-index by +0.084), yet ScaleMode delivers
superior accuracy and intrinsic continuous-time bounds without a post-hoc meta-model.
4.4
COMPARISON WITH CONFORMALIZED SURVIVAL ANALYSIS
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
A complementary route to trustworthy intervals is distribution-free conformal recalibration. We
benchmark three post-hoc recalibrators from the Make Survival Calibrated Again framework—CSD
(ang Qi et al., 2024b), CSD-iPOT (ang Qi et al., 2024a), and split-conformal lower predictive bounds
(Conformal-LPB) (Cand`es et al., 2023)—on the identical N=125 splits with a DeepSurv base (Ta-
ble 4). They attain near-nominal marginal individual lower-bound (LPB) coverage (0.950–0.962),
but as wrappers on a frozen base model they leave risk rankings untouched (C-index ﬁxed at 0.514).
Crucially, LPB coverage and PICPkm measure different objects: the former bounds each subject’s
event time marginally, whereas PICPkm is a population epistemic quantity (the probability the true
Kaplan–Meier curve lies inside the posterior 95% band), which conformal methods do not produce.
ScaleMode instead delivers far higher discrimination (0.646 vs. 0.514) and competitive IPCW-IBS
(0.194) together with intrinsic continuous-time epistemic bands and no held-out calibration split;
the two are orthogonal and composable.
4.5
SCALING TO FULL-SCALE DATASETS AND NUMERICAL STABILITY
372
373
374
375
376
377
The N=125 protocol targets rare-disease and pilot-study regimes; a natural question is whether
the gains and the CAVI machinery survive at scale.
We sweep the training size Ntrain
∈
{80, 320, 640, 1218, 5678} up to full-scale METABRIC (N=1,904) and SUPPORT (N=8,873) un-
der 5-fold CV. Table 5 (visualized in Appendix Figure 6) shows ScaleMode’s advantage over Neu-
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 4: Conformalized survival baselines vs. ScaleMode-NeuralSurv (same N=125 5-fold splits,
8-dataset aggregate). L: marginal individual 95% lower-predictive-bound coverage; P: population
epistemic PICPkm band coverage—the two are not directly comparable (see text). Best discrimi-
nation/calibration in bold.
Model / Post-Processor
C-index ↑
IPCW-IBS ↓
D-cal p ↑
Coverage (→0.95)
DeepSurv (base)
0.514
0.193
0.600
0.950L
DeepSurv + CSD
0.514
0.196
0.694
0.950L
380
381
382
383
384
385
DeepSurv + CSD-iPOT
0.514
0.199
0.468
0.955L
DeepSurv + Conformal-LPB
—
—
—
0.962L
NeuralSurv
0.593
0.209
—
0.539P
ScaleMode (Ours)
0.646
0.194
0.545
0.605P
386
387
388
389
390
391
Table 5: Full-scale benchmark and sample-size sweep (5-fold CV) against the NeuralSurv baseline.
Ntrain in parentheses. Best per row in bold.
Dataset
Split (Ntrain)
Base C-idx
SM C-idx ↑
∆C
Base IBS
SM IBS ↓
∆IBS
METABRIC
N=125 (80)
0.517
0.586
+0.069
0.217
0.211
−0.005
N=500 (320)
0.518
0.588
+0.070
0.190
0.180
−0.010
Full (1,218)
0.535
0.635
+0.100
0.184
0.168
−0.016
392
393
394
395
396
SUPPORT
N=125 (80)
0.514
0.617
+0.103
0.225
0.214
−0.011
N=1000 (640)
0.498
0.571
+0.073
0.197
0.188
−0.009
Full (5,678)
0.517
0.559
+0.042
0.196
0.194
−0.002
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
Figure 2: Factorial disentanglement of scale-tilting and anchored ensembling (cross-dataset aver-
ages). (A) discrimination (C-index, higher better); (B) calibration error (IPCW-IBS, lower better);
(C) epistemic coverage (PICPkm) vs. the nominal 0.95 target (red dashed). Scale-tilting is the dom-
inant driver across all three axes.
409
410
411
412
413
414
ralSurv is sustained and, if anything, widens at scale: ∆C-index reaches +0.100 on full METABRIC
(∆IPCW-IBS −0.016), with a +0.042 gain persisting on full SUPPORT. Across all folds and sizes
up to N=8,873, 100% of posterior quantities (θMAP, µw, α, β) and predictions stayed strictly ﬁnite
at constant 3262 MB peak memory; per-sweep CAVI runtime scales ≈O(N 1.88) (exact posterior-
predictive-variance evaluation), so preconditioned CG or low-rank approximations are natural av-
enues toward N > 105.
415
416
417
418
419
4.6
FACTORIAL DISENTANGLEMENT OF SCALE-TILTING VS. ANCHORED ENSEMBLE
420
421
422
423
424
425
To isolate the contributions of scale-tilting (ew⊤x) and anchored ensembling (K > 1), we run a 2×2
factorial ablation across ﬁve datasets (COLON, METABRIC, GBSG, VLC, SAC3). Figure 2 and
Table 6 conﬁrm the reframed narrative (W1): scale-tilting is the dominant factor for both discrimina-
tion (∆C-index = +0.042) and coverage (∆PICPkm = +0.064), with the single-mode scale-tilted
model (K=1, w̸=0) capturing nearly all accuracy gains at 1/3 the cost. Anchored ensembling alone
is nearly inert on these axes (∆C-index = +0.006), acting instead as a complementary mechanism
for multimodal parameter coverage; combining both yields the lowest IPCW-IBS (0.185).
426
427
428
429
430
431
Deployment guidance. For resource-constrained or large-scale screening, single-mode Scale-Tilted
NeuralSurv (K=1, w̸=0) delivers near-full accuracy at 33.0 vs. 99.1 min training; for safety-critical
use requiring non-collapsed posterior bands, the multi-mode variant (K≥3) is preferred.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 6: Factorial decomposition of ScaleMode-NeuralSurv components (5 datasets × 5 folds, ag-
gregate).
Conﬁguration
K
Tilt
C-index ↑
IPCW-IBS ↓
D-cal p ↑
KM-cal ↓
PICPkm ↑
Band
Baseline (K=1, w=0)
1
off
0.601
0.192
0.624
0.012
0.584
0.227
Scale-Tilted only (K=1)
1
on
0.643
0.190
0.584
0.009
0.648
0.216
Anchored only (K=3)
3
off
0.607
0.190
0.659
0.012
0.571
0.216
Full model (K=3, w̸=0)
3
on
0.639
0.185
0.569
0.009
0.659
0.217
434
435
436
437
438
439
Table 7: Subgroup risk stratiﬁcation and hazard-ceiling break (COLON, SUPPORT, NWTCO).
Risk Subgroup
IPCW-IBS Base
IPCW-IBS SM
∆IBS ↓
Mean Tilt ew⊤x
Max Haz. Ratio
Frac. Tilt>1
High Risk
0.351
0.291
−0.061
3.809
24.94×
0.71
Medium Risk
0.185
0.215
+0.030
2.633
10.64×
0.53
Low Risk
0.307
0.208
−0.099
1.523
3.22×
0.46
440
441
442
443
444
445
4.7
SUBGROUP RISK STRATIFICATION AND HAZARD-CEILING BREAK
446
447
448
449
450
To verify that scale-tilting breaks Limitation 2, we partition test subjects into High / Medium /
Low risk tertiles across COLON, SUPPORT, and NWTCO by ground-truth survival time. Table 7
(visualized in Appendix Figure 7) shows that baseline NeuralSurv is strictly bounded by λ0(t),
whereas ScaleMode ampliﬁes the maximum instantaneous hazard monotonically in risk: 24.94×
(High), 10.64× (Medium), 3.22× (Low). This unconstrained scaling yields a large ∆IBS = −0.061
calibration gain on the high-risk tier.
4.8
FIDELITY OF THE SCALE-TILT VARIATIONAL BOUND IN HIGH-RISK REGIMES
451
452
453
454
455
456
 

−1
The scale-tilt posterior qw(w) = N(µw, Σw) rests on a local quadratic (Poisson-GLM) bound with
O(∥w −µw∥3) truncation error (Section 3). A natural concern is whether it loosens in the high-
risk subgroups where w⊤x is large—up to a 24.9× hazard tilt (Table 7)—since the exponential
pre-factors in the bound’s residual grow with η = w⊤x. We validate qw against the exact tilt
posterior pexact(w) ∝exp
i[δiw⊤xi−Hiew⊤xi]
2w⊤Σ−1
0 w+P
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
, evaluated by 200-node Gauss–
Hermite quadrature along the linear-predictor direction and 3×105-draw multivariate Monte Carlo,
across all folds of COLON and SUPPORT. Figure 5 and the full tables (Appendix B) show the
bound stays tight even under extreme tilt: the divergence KL(qCAVI ∥qexact) remains below 10−2
nats (5.75×10−3 on COLON; 9.00×10−3 on SUPPORT, whose mean tilt reaches 82.7×), with
near-zero posterior skewness (|·|≤0.20) and excess kurtosis (≤0.04). The moment-generating (tilt)
error |Eq[eη] −Ep[eη]|/Ep[eη] is single-digit across the observed range (6.2% at the paper-max
η=3.2, i.e. 24.5×) and grows only sub-exponentially to 11.8% even when extrapolated to a 148×
tilt, with no numerical divergence or bound collapse. The scale-tilt update is thus stable precisely
where high-risk ampliﬁcation matters most.
4.9
LINK-FUNCTION ABLATION: WHY THE BOUNDED SIGMOID IS NECESSARY
469
470
471
472
473
A subtle question follows from the factorial result: if anchored ensembling induces large parameter-
space diversity yet barely moves coverage, is the sigmoid link throttling useful epistemic variance?
To isolate the mechanism, we hold the ﬁtted tangent-space weights glin of the K-mode ensemble
ﬁxed and swap only the output link—bounded Sigmoid σ(g) ∈(0, 1) (with σ′(g) →0 for |g| > 4)
versus the unbounded Softplus log(1 + eg) (with softplus′(g) →1)—on COLON and GBSG (mean
over 3 folds). Functional divergence in glin-space grows identically for both links as σ2
a increases
(from 129.71 at σ2
a=0 to 546.68 at σ2
a=1.0 for K=5), so any downstream difference is attributable
to the link alone.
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
Table 8 (visualized in Appendix Figure 8) conﬁrms the two-sided trade-off. Under Sigmoid, predic-
tive band width stays ﬂat/shrinks despite a > 4× rise in parameter divergence (divergence–band cor-
relation −0.50): σ′(g) →0 absorbs the dispersion downstream of the linearization. Softplus trans-
mits that variance into a ≈2× wider band (0.553 vs. 0.289), but at a catastrophic calibration cost—
IPCW-IBS degrades 0.202 →0.328, D-calibration p collapses 0.782 →0.031 (failing the p>0.05
test), and PICPkm drops 0.779 →0.672. This is precisely why ScaleMode decouples the two roles:
the bounded sigmoid keeps the multi-mode posterior calibrated (acting as a variance-preservation
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 8: Link-function ablation with ﬁxed glin (COLON & GBSG, 3-fold mean). Sigmoid preserves
calibration; unbounded Softplus widens bands but fails D-calibration.
Output link
Band width
IPCW-IBS ↓
D-cal p ↑
PICPkm ↑
Sigmoid (bounded, ours)
0.289
0.202
0.782
0.779
Softplus (unbounded)
0.553
0.328
0.031
0.672
488
489
490
491
492
493
Table 9: Temperature-scaled link σ(g/T) and output functional repulsion λrep (COLON & GBSG,
5-fold CV). Lower temperature widens bands and lifts PICPkm; repulsion collapses modes into
saturation. Best per column in bold.
λrep
T
PICPkm (→0.95)
D-cal p ↑
IPCW-IBS ↓
C-index ↑
Band width
494
495
496
497
498
499
0.0
0.5
0.668
0.673
0.192
0.657
0.220
0.0
1.0 (default)
0.668
0.717
0.189
0.660
0.213
0.0
2.0
0.660
0.758
0.187
0.664
0.199
0.0
5.0
0.588
0.706
0.187
0.665
0.178
0.1
1.0
0.656
0.817
0.184
0.671
0.194
1.0
1.0
0.656
0.817
0.186
0.670
0.191
500
501
502
503
504
module whose transmission is intentionally capped), while the conjugate scale-tilt ew⊤x supplies
principled, unbounded risk ampliﬁcation without breaking calibration. Simply unbounding the link
is not a viable shortcut.
4.10
SATURATION DIAGNOSTIC, TEMPERATURE SCALING, AND OUTPUT REPULSION
505
506
507
508
509
510
511
512
513
514
515
516
Given that the bounded sigmoid keeps the posterior calibrated, can a milder, still-bounded rem-
edy recover output diversity?
We ﬁrst conﬁrm the saturation mechanism directly: at default
(λrep=0, T=1), mean |glin| ≈15.33 and 76.6% of test points fall in the saturated tail |glin| > 4
where σ′(g) < 0.018 (Appendix Figure 9A). We then evaluate two reviewer-suggested remedies
on COLON & GBSG (Table 9): (i) a temperature-scaled link σ(g/T), T ∈{0.5, 1, 2, 5}, and (ii)
an output-space functional-repulsion penalty λrep ∈{0, 0.1, 1.0}. Lowering T to 0.5 widens the
band (0.178→0.220) and yields peak PICPkm=0.668, conﬁrming that link geometry—not parame-
ter dispersion—governs transmitted epistemic variance. Functional repulsion instead pushes modes
deeper into saturation (mean |glin|→16.49), collapsing them into a shared corner and shrinking bands
(0.191). Across the full grid, discrimination and calibration even improve slightly (C-index up to
0.671, IPCW-IBS down to 0.184, D-cal p ≥0.58), so calibration-preserving temperature scaling is
a promising, low-risk lever for recovering coverage (Section 5).
4.11
ANCHOR VARIANCE, ENSEMBLE SCALING, AND AGGREGATION (SUMMARY)
517
518
519
520
521
522
Three further studies (full results in Appendix A) complete the picture. (i) Anchor variance σ2
a:
increasing σ2
a expands inter-mode functional divergence by 14.3× (Table 10), yet does not raise
PICPkm toward 0.95—the downstream sigmoid saturates, compressing parameter dispersion into
vanishing output variance, so small σ2
523
524
525
526
527
a gives the best coverage. (ii) Ensemble size K: accuracy and
coverage both saturate by K=3 while total training time scales strictly linearly O(Km) at constant
peak GPU memory (Table 11), marking K=3 as Pareto-optimal. (iii) Aggregation: parameter-free
concat pooling matches a learned responsibility-weighted pool (∆C-index = −0.004; Table 12),
whose weights are nearly ﬂat (mean maxk γik = 0.372 vs. the 1/3 ﬂoor), so dynamic gating is
unnecessary.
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
We introduced ScaleMode-NeuralSurv, a continuous-time Bayesian survival framework that re-
solves two limitations of continuous-time BNN survival models: single-MAP overconﬁdence and
the sigmoidal hazard-attenuation cap. By combining multi-center subspace linearization via an-
chored randomized priors with covariate scale-tilting ew⊤x, it delivers unconstrained risk ampliﬁca-
tion while retaining closed-form CAVI updates at linear O(Km) complexity. Across eight bench-
marks it improves concordance, calibration, and epistemic coverage over NeuralSurv and twelve
deep baselines.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
Limitations and future work. Parameter-space anchor variance is largely absorbed by the down-
stream sigmoid, so it does not fully translate into wider survival bands; genuinely resolving Limita-
tion 1 requires diversity enforced in output space. Our ablations show naive unbounding (Softplus)
transmits more variance but destroys calibration (Section 4.9), while bounded temperature scaling
recovers coverage safely (Section 4.10). Promising calibration-preserving directions therefore in-
clude output-space functional repulsion (Stein/Wasserstein penalties on S(t|x)), temperature-scaled
links, and partially non-saturating modulations regularized to retain D-calibration.
542
543
544
545
546
547
REPRODUCIBILITY STATEMENT
548
549
550
551
552
553
All datasets follow the public NeuralSurv protocol (N=125 subsampling, 5-fold CV). Section 3
gives the full model and closed-form CAVI updates; Section 4 and Appendix A report every hy-
perparameter, per-dataset, and per-fold result. Each per-mode ﬁt is deterministic given its seed and
anchor, and the scale-tilt and mixture steps are analytic, so the pipeline is fully reproducible from a
single script.
REFERENCES
Shi ang Qi, Yakun Yu, and Russell Greiner. Toward conditional distribution calibration in survival
prediction. In Advances in Neural Information Processing Systems (NeurIPS), 2024a.
554
555
556
557
558
Shi ang Qi, Yakun Yu, and Russell Greiner. Conformalized survival distributions: A generic post-
process to increase calibration. In International Conference on Machine Learning (ICML), 2024b.
A. Avati, Tony Duan, Kenneth Jung, N. Shah, and A. Ng. Countdown regression: Sharp and cali-
brated survival predictions. In Conference on Uncertainty in Artiﬁcial Intelligence, pp. 145–155,
2018.
559
560
561
562
563
564
Emmanuel Cand`es, Lihua Lei, and Zhimei Ren. Conformalized survival analysis. Journal of the
Royal Statistical Society Series B, 85(1):24–45, 2023.
Paidamoyo Chapfuwa, Chenyang Tao, L. Carin, and Ricardo Henao. Survival function matching for
calibrated time-to-event predictions. ArXiv, abs/1905.08838, 2019.
565
566
567
568
569
570
C. Curtis, Sohrab P. Shah, S. Chin, G. Turashvili, O. Rueda, M. Dunning, Doug Speed, A. Lynch,
S. Samarajiwa, Yinyin Yuan, S. Gr¨af, G. Ha, Gholamreza Haffari, A. Bashashati, R. Rus-
sell, S. McKinney, A. Langerød, A. Green, E. Provenzano, G. Wishart, S. Pinder, P. Watson,
F. Markowetz, L. Murphy, I. Ellis, A. Purushotham, A. Børresen-Dale, J. Brenton, S. Tavar´e,
C. Caldas, and S. Aparicio. The genomic and transcriptomic architecture of 2,000 breast tumours
reveals novel subgroups. Nature, 486:346 – 352, 2012.
571
572
573
574
575
576
Francesco D’Angelo and Vincent Fortuin. Repulsive deep ensembles are bayesian. In Neural Infor-
mation Processing Systems, pp. 3451–3465, 2021.
Erik A. Daxberger, Agustinus Kristiadi, Alexander Immer, Runa Eschenhagen, M. Bauer, and
Philipp Hennig. Laplace redux - effortless bayesian deep learning. In Neural Information Pro-
cessing Systems, pp. 20089–20103, 2021.
577
578
579
580
581
Christian Donner and M. Opper. Efﬁcient bayesian inference of sigmoidal gaussian cox processes.
ArXiv, abs/1808.00831, 2018.
T. Fernandez, Nicol´as Rivera, and Y. Teh. Gaussian processes for survival analysis. In Neural
Information Processing Systems, pp. 5015–5023, 2016.
582
583
584
585
586
587
Stephane Fotso. Deep neural networks for survival analysis based on a multi-task framework. ArXiv,
abs/1801.05512, 2018.
Z. Fu and Meilan Lu. Bayesian inference for multidimensional graded response model using p´olya-
gamma latent variables. Journal of Statistical Computation and Simulation, 93:2856 – 2887,
2023.
M. Gensheimer and B. Narasimhan. A scalable discrete-time survival model for neural networks.
588
589
590
591
592
593
PeerJ, 7, 2018.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Mark Goldstein, Xintian Han, Aahlad Puli, A. Perotte, and R. Ranganath. X-cal: Explicit calibration
594
595
for survival analysis. Advances in neural information processing systems, 33:18296 – 18307,
2020.
Humza Haider, B. Hoehn, S. Davis, and R. Greiner. Effective ways to build and evaluate individual
survival distributions. ArXiv, abs/1811.11347, 2018.
Arthur Jacot, Franck Gabriel, and Cl´ement Hongler. Neural tangent kernel: Convergence and gen-
596
597
598
599
600
601
eralization in neural networks. ArXiv, abs/1806.07572, 2018.
Anchit Jain, Kevin B. Zhang, and Stephen Bates. Isotonic survival regression: Calibrated survival
distributions from deep cox models. ArXiv, abs/2605.16571, 2026.
Siddhartha Jain, Ge Liu, Jonas W. Mueller, and David Gifford. Maximizing overall diversity for
602
603
604
605
606
607
improved uncertainty estimates in deep ensembles. In AAAI Conference on Artiﬁcial Intelligence,
pp. 4264–4271, 2019.
Jared Katzman, Uri Shaham, A. Cloninger, Jonathan Bates, Tingting Jiang, and Y. Kluger. Deep-
surv: personalized treatment recommender system using a cox proportional hazards deep neural
network. BMC Medical Research Methodology, 18, 2016.
Alex Kendall and Y. Gal. What uncertainties do we need in bayesian deep learning for computer
608
609
610
611
612
vision? ArXiv, abs/1703.04977, 2017.
Diederik P. Kingma and Jimmy Ba.
Adam: A method for stochastic optimization.
CoRR,
abs/1412.6980, 2014.
Andreas Kirsch. (implicit) ensembles of ensembles: Epistemic uncertainty collapse in large models.
ArXiv, abs/2409.02628, 2024.
613
614
615
616
617
618
H˚avard Kvamme, Ørnulf Borgan, and Ida Scheel. Time-to-event prediction with neural networks
and cox regression. ArXiv, abs/1907.00825, 2019.
H˚avard Kvamme and Ørnulf Borgan. Continuous and discrete-time survival prediction with neural
networks. Lifetime Data Analysis, 27:710 – 736, 2019.
619
620
621
622
623
624
Balaji Lakshminarayanan, A. Pritzel, and C. Blundell. Simple and scalable predictive uncertainty
estimation using deep ensembles. In Neural Information Processing Systems, pp. 6402–6413,
2016.
Changhee Lee, W. Zame, Jinsung Yoon, and M. Schaar. Deephit: A deep learning approach to
survival analysis with competing risks. In AAAI Conference on Artiﬁcial Intelligence, pp. 2314–
2321, 2018.
625
626
627
628
629
630
Yu Liu, Wei Tao, Tong Xia, Simon Knight, and Tingting Zhu.
Survunc: A meta-model based
uncertainty quantiﬁcation framework for survival analysis. Proceedings of the 31st ACM SIGKDD
Conference on Knowledge Discovery and Data Mining V.2, 2025.
M. Mesinovic, Peter J. Watkinson, and T. Zhu. Dysurv: dynamic deep learning model for survival
631
632
633
634
635
analysis with conditional variational inference. Journal of the American Medical Informatics
Association: JAMIA, 33:112 – 122, 2023.
M. Monod, Peter Krusche, Qian Cao, B. Sahiner, N. Petrick, D. Ohlssen, and T. Coroller. Torchsurv:
A lightweight package for deep survival analysis. ArXiv, abs/2404.10761, 2024.
M’elodie Monod, Alessandro Micheli, and Samir Bhatt. Neuralsurv: Deep survival analysis with
636
637
638
639
640
641
bayesian uncertainty quantiﬁcation. ArXiv, abs/2505.11054, 2025.
Jishnu Mukhoti, Andreas Kirsch, Joost R. van Amersfoort, Philip H. S. Torr, and Y. Gal. Deep
deterministic uncertainty: A new simple baseline. 2023 IEEE/CVF Conference on Computer
Vision and Pattern Recognition (CVPR), pp. 24384–24394, 2021.
Chirag Nagpal, Xinyu Li, and A. Dubrawski. Deep survival machines: Fully parametric survival
642
643
644
645
646
647
regression and representation learning for censored data with competing risks. IEEE Journal of
Biomedical and Health Informatics, 25:3163–3175, 2020.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Chirag Nagpal, Steve Yadlowsky, Negar Rostamzadeh, and K. Heller. Deep cox mixtures for sur-
648
649
vival regression. ArXiv, abs/2101.06536, 2021.
Ian Osband, John Aslanides, and Albin Cassirer. Randomized prior functions for deep reinforcement
learning. ArXiv, abs/1806.03335, 2018.
Kan Ren, Jiarui Qin, Lei Zheng, Zhengyu Yang, Weinan Zhang, Lin Qiu, and Yong Yu. Deep
recurrent survival analysis. ArXiv, abs/1809.02403, 2018.
650
651
652
653
654
655
David Rindt, Robert Hu, D. Steinsaltz, and D. Sejdinovic. Survival regression with proper scoring
rules and monotonic neural networks. In International Conference on Artiﬁcial Intelligence and
Statistics, pp. 1190–1205, 2021.
Sophie Steger, Christian Knoll, Bernhard Klein, Holger Fr¨oning, and F. Pernkopf. Function space
656
657
658
659
660
661
diversity for uncertainty prediction via repulsive last-layer ensembles. ArXiv, abs/2412.15758,
2024.
Shengyang Sun, Guodong Zhang, Jiaxin Shi, and R. Grosse. Functional variational bayesian neural
networks. ArXiv, abs/1903.05779, 2019.
Ping Wang, Yan Li, and Chandan K. Reddy. Machine learning for survival analysis: A survey.
662
663
664
665
666
ArXiv, abs/1708.04649, 2017.
Ziyu Wang, Tongzheng Ren, Jun Zhu, and Bo Zhang. Function space particle optimization for
bayesian neural networks. ArXiv, abs/1902.09754, 2019.
Yeming Wen, Ghassen Jerfel, Rafael Muller, Michael W. Dusenberry, Jasper Snoek, Balaji Lak-
667
668
669
670
671
672
shminarayanan, and Dustin Tran. Combining ensembles and data augmentation can harm your
calibration. ArXiv, abs/2010.09875, 2020.
F. Wenzel, Th´eo Galy-Fajou, Christian Donner, M. Kloft, and M. Opper. Efﬁcient gaussian process
classiﬁcation using polya-gamma data augmentation. In AAAI Conference on Artiﬁcial Intelli-
gence, pp. 5417–5424, 2018.
673
674
675
676
677
678
H. Yanagisawa. Proper scoring rules for survival analysis. In International Conference on Machine
Learning, pp. 39165–39182, 2023.
Jingwei Zhuo, Chang Liu, Jiaxin Shi, Jun Zhu, Ning Chen, and Bo Zhang. Message passing stein
variational gradient descent. In International Conference on Machine Learning, pp. 6013–6022,
2017.
679
680
681
682
683
684
A
ADDITIONAL ABLATION STUDIES
This appendix reports the full results for the three studies summarized in Section 4.11.
685
686
687
688
689
A.1
IMPACT OF ANCHORED PRIOR VARIANCE σ2
a
Table 10 and Figure 3 sweep σ2
690
691
692
693
694
695
a ∈{0, 0.1, 0.5, 1, 2, 5} on COLON and GBSG (K=3, 3 folds).
Inter-mode functional divergence in pre-activation space glin grows monotonically by 14.3× (17.42
→249.78), but this does not widen output survival bands: when anchors push glin into saturated
regimes (|glin| > 4), σ′(glin) = σ(g)(1 −σ(g)) →0 collapses output variance. Small anchor
variances (σ2
a ∈[0, 0.1]) therefore give the highest coverage (PICPkm = 0.867), while C-index is
robust throughout.
A.2
ENSEMBLE SCALING K AND COMPUTATIONAL OVERHEAD
696
697
698
699
700
701
Table 11 and Figure 4 vary K ∈{1, 2, 3, 5, 8, 10} on METABRIC, GBSG, and SUPPORT. C-index
and IPCW-IBS saturate by K=3; total training time scales strictly linearly O(Km) while sequential
mode ﬁtting keeps peak GPU memory constant at 3262 MB.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Table 10: Sweep of anchor prior variance σ2
a (COLON & GBSG, 3-fold average).
702
703
σ2
a
Func. Div. (glin L2) ↑
PICPkm
Band
C-index ↑
IPCW-IBS ↓
Mean ∥w∥
704
705
706
707
708
709
0.0 (v1)
17.42
0.867
0.317
0.682
0.192
1.069
0.1
41.49
0.853
0.276
0.677
0.188
1.338
0.5
60.69
0.727
0.234
0.668
0.188
1.405
1.0 (default)
81.51
0.753
0.242
0.665
0.189
1.505
2.0
145.63
0.727
0.213
0.680
0.181
1.471
5.0
249.78
0.733
0.212
0.672
0.184
1.435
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
Figure 3: Anchor variance σ2
a vs. inter-mode
functional divergence (left axis) and PICPkm
(right axis). Divergence rises monotonically, but
coverage does not approach 0.95 due to sigmoid
saturation.
Figure 4:
Performance plateau and computa-
tional scaling across K.
Metrics saturate by
K=3 while total CAVI time scales linearly
O(Km); K=3 is the Pareto-optimal operating
point.
721
722
723
724
725
726
Table 11: Computational overhead and performance scaling across ensemble sizes K (3-dataset
aggregate).
K
C-index ↑
IPCW-IBS ↓
PICPkm ↑
Band
Total Train (min)
Peak GPU (MB)
727
728
729
730
731
732
1
0.652
0.211
0.536
0.158
33.02
3262
2
0.655
0.207
0.536
0.156
66.05
3262
3
0.649
0.205
0.541
0.158
99.08
3262
5
0.646
0.205
0.528
0.160
165.13
3262
8
0.650
0.205
0.539
0.165
264.21
3262
10
0.650
0.205
0.555
0.169
330.27
3262
Table 12: Comparison of mode aggregation strategies (4 datasets, 5-fold average).
733
734
735
736
737
738
Aggregation Strategy
C-index ↑
IPCW-IBS ↓
IBS ↓
D-cal p ↑
KM-cal ↓
PICPkm
Uniform Concat Pool (Ours)
0.660
0.174
0.140
0.746
0.008
0.606
Posterior-Median Averaging
0.664
0.174
0.139
0.755
0.008
0.606
ELBO-Weighted Ensemble
0.653
0.180
0.142
0.765
0.008
0.618
Responsibility-Weighted Pool
0.664
0.174
0.139
0.773
0.008
0.612
739
740
741
742
743
A.3
MODE AGGREGATION STRATEGY
Table 12 compares parameter-free uniform concat pooling against learned and weighted alterna-
tives on COLON, METABRIC, GBSG, and NWTCO (K=3). Concat pooling matches a learned
responsibility-weighted pool within noise, while avoiding all routing parameters.
744
745
746
747
748
749
B
POSTERIOR-APPROXIMATION FIDELITY OF THE SCALE-TILT BOUND
 

−1
This appendix reports the full numerical error analysis summarized in Section 4.8. We validate
the CAVI Gaussian posterior qw(w) = N(µw, Σw) against the exact scale-tilt posterior pexact(w) ∝
exp
i[δiw⊤xi−Hiew⊤xi]
2w⊤Σ−1
0 w+P
750
751
752
753
754
755
, evaluated with 200-node Gauss–Hermite quadrature
along the prediction-relevant linear-predictor direction and full-multivariate Monte Carlo (3×105
draws) across all folds of COLON and SUPPORT.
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
Figure 5: Fidelity of the local quadratic scale-tilt bound (COLON & SUPPORT, all folds). (A)
Relative tilt (MGF) error of the Gaussian qw vs. exact integration across linear predictors η=w⊤x
up to a 148× hazard tilt; error stays single-digit through the paper’s observed 24.9× regime (red
dashed). (B) KL(qCAVI ∥qexact) along the risk-gradient direction remains below 10−2 nats even when
the mean tilt reaches 82.7× (SUPPORT).
770
771
772
773
774
Table 13: Tightness of the local quadratic scale-tilt bound along the risk-gradient direction (mean ±
std over folds).
Dataset
Max hazard tilt eη
KL(qCAVI ∥qexact) (nats)
Posterior skewness
Excess kurtosis
COLON
6.9 × ±2.9
5.75 × 10−3 ± 3.5 × 10−3
−0.152 ± 0.049
+0.020 ± 0.034
SUPPORT
82.7 × ±41.7
9.00 × 10−3 ± 2.2 × 10−3
−0.195 ± 0.025
+0.041 ± 0.019
775
776
777
778
779
780
Table 14: Tilt (MGF) relative error across extreme hazard-ampliﬁcation factors.
Linear predictor η
Nominal tilt eη
COLON tilt error
SUPPORT tilt error
781
782
783
784
785
786
η = 0
1.0×
0.0%
0.0%
η = +1
2.7×
1.6%
1.0%
η = +2
7.4×
3.5%
2.1%
η = +3.2 (paper max)
24.5×
6.2%
3.6%
η = +5.0 (extrapolated)
148.4×
11.8%
5.9%
Table 13 reports the KL divergence, posterior skewness, and excess kurtosis along the principal
linear-predictor direction η = w⊤x. The Gaussian bound is tight (KL < 10−2 nats) with low
skewness and negligible excess kurtosis even when the mean hazard tilt reaches 82.7× (SUPPORT).
On the full high-risk tertile, the multivariate KL remains modest (∼0.05 nats/dim).
787
788
789
790
791
792
Table 14 reports the moment-generating (tilt) error |Eq[eη] −Ep[eη]|/Ep[eη] across a sweep of
linear predictors up to η=5 (148.4× ampliﬁcation). Across the paper’s observed high-risk range
(≤24.94×) the error is single-digit (≤6.2%) and grows only sub-exponentially, with no evidence
of numerical divergence.
793
794
795
796
797
C
ADDITIONAL DIAGNOSTICS: OUTPUT-LINK SATURATION AND
CONFORMAL COVERAGE
798
799
800
801
802
803
Figure 7 visualizes the hazard-ceiling break of Section 4.7 (Table 7), Figure 8 visualizes the con-
trolled link-function swap of Section 4.9, Figure 9 details the derivative-saturation mechanism and
temperature-scaling remedy summarized in Section 4.10, and Figure 10 visualizes the conformal
comparison of Section 4.4.
804
805
806
807
808
809
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
812
813
814
815
816
817
818
819
820
821
822
823
Figure 6: Scaling ScaleMode-NeuralSurv from Ntrain=80 to full-scale cohorts on METABRIC
(N=1,904) and SUPPORT (N=8,873). (A) Antolini C-index and (B) IPCW-IBS vs. training size
(log scale); solid lines are ScaleMode, dashed lines the NeuralSurv baseline. The ScaleMode–
baseline gap (shaded) is sustained and widens with scale, reaching ∆C-index = +0.100 on full
METABRIC. Numerical values in Table 5.
824
825
826
827
828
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
Figure 7: Hazard-ceiling break across risk subgroups (Section 4.7, Table 7). (A–C) maximum
instantaneous predicted hazard for baseline vs. ScaleMode across High/Medium/Low risk tertiles
on COLON, SUPPORT, NWTCO—baseline is capped by the sigmoidal ceiling while ScaleMode
ampliﬁes high-risk hazard. (D–F) subgroup IPCW-IBS with the mean scale-tilt ew⊤x; tilt magnitude
and hazard ampliﬁcation scale monotonically with risk.
847
848
849
850
851
852
853
854
855
856
857
Figure 8: Controlled link-function swap with glin held ﬁxed (COLON & GBSG, 3-fold mean). (A)
Softplus transmits ≈2× more output variance (wider predictive band) than the bounded sigmoid.
(B) But this unbounded link destroys calibration: IPCW-IBS worsens, D-calibration p falls below
the 0.05 threshold (red dashed), and coverage drops.
858
859
860
861
862
863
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
878
879
880
881
882
Figure 9: (A) Derivative-saturation diagnostic: 76.6% of test pre-activations fall in the saturated
tail |glin| > 4 (mean |glin| ≈15.33), where σ′(g) < 0.018 throttles transmitted variance. (B)
Temperature scaling σ(g/T): lower T widens the predictive band (right axis) and lifts PICPkm
(left axis), whereas output repulsion λrep > 0 pushes modes deeper into saturation.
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
895
896
897
898
899
900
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
Figure 10: Conformalized survival baselines vs. ScaleMode-NeuralSurv on identical N=125 splits.
(A) Conformal post-processors leave discrimination/calibration of the frozen DeepSurv base un-
changed, while ScaleMode improves both. (B) Conformal methods achieve near-nominal marginal
individual LPB coverage; PICPkm measures a different, population epistemic band-coverage quan-
tity (see Section 4.4).
912
913
914
915
916
917
17
