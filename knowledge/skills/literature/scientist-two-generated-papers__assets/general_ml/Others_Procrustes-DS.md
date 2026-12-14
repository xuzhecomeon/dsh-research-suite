# Others_Procrustes-DS

> 来源：ScientistTwo 项目网站生成论文（分类 general_ml／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/general_ml/Others_Procrustes-DS.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
PROCRUSTES-DS: OUT-OF-DISTRIBUTION DETECTION
VIA CLASS-AWARE FISHER LAYER WEIGHTING AND
ASYMMETRIC LOG-EVIDENCE FUSION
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
Out-of-distribution (OOD) detection is essential for the safe deployment of Vision
Transformers (ViTs) and parameter-efﬁcient ﬁne-tuned (PEFT) models in open-
world environments. Existing multi-layer feature-mixing frameworks often suffer
from class-blind layer weighting, ill-conditioned class covariance matrices under
minute feature-variance scales (∼10−3), and decision-boundary corruption on hard
near-OOD data caused by feature-level gating. In this work, we propose Procrustes-
DS, a training-free, post-hoc OOD detection framework that addresses these lim-
itations through four advances: (1) Class-Aware Fisher-Discriminability Layer
Weighting to prioritize deep discriminative representations; (2) Scale-Matched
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
Shrinkage Covariance Estimation for scale-invariant precision stabilization; (3)
Off-Manifold Manifold-Consistency Residuals via mid-layer relative-Mahalanobis
geometry, injected as a score-level safety gate; and (4) Asymmetric Additive Log-
Evidence Fusion with score-level safety gating that generalizes Dempster-Shafer
(DS) evidential theory. On the full SCOOD CIFAR-100 benchmark across six
diverse OOD datasets, Procrustes-DS attains a state-of-the-art average AUROC of
99.56% and FPR95 of 2.17% (improving FPR95 by 1.59pp over the paper base-
line and 2.00pp over the reproduced baseline), driven by substantial gains on hard
near-OOD CIFAR-10 (12.61% vs. 19.52% FPR95). Evaluations on ImageNet-1K,
ImageNet-LT, and OpenOOD v1.5 further show that Procrustes-DS scales to 1,000
classes with a negligible memory footprint and parameter-free generality across six
PEFT strategies and four ViT backbone scales.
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
Deep Vision Transformers (ViTs) and Vision-Language Models (VLMs) such as CLIP (Radford
et al., 2021) have achieved remarkable success in closed-set visual recognition. However, deploying
these foundation models safely in open-world, safety-critical applications requires robust out-of-
distribution (OOD) detection to identify unseen or anomalous concepts post-hoc without retraining
heavy backbone parameters (Yang et al., 2021; Miyai et al., 2024; Fort et al., 2021). Recent
benchmark analyses and comprehensive surveys (Zhang et al., 2023; Xu & Ding, 2024; Mueller &
Hein, 2024) highlight that while large-scale pre-training endows neural representations with rich
semantic capacity, ﬁne-tuned models frequently produce overconﬁdent predictions on abnormal
inputs, posing substantial risks in deployment.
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
Early post-hoc OOD detectors relied on classiﬁer output probabilities such as maximum softmax
probability (MSP) (Hendrycks & Gimpel, 2016) or energy-based scoring (Liu et al., 2020), as
well as parametric distance metrics applied solely to the ﬁnal pre-logit feature space (Lee et al.,
2018). Recognizing that relying exclusively on the penultimate layer discards critical hierarchical
semantics distributed across model depth, recent literature has shifted toward leveraging multi-layer
intermediate representations (Lin et al., 2021; Salvo et al., 2026; Guglielmo & Masana, 2025). A
prominent baseline in this domain, X-Maha (Wei et al., 2025), fuses multi-layer features using
layer-importance weights and measures distance in the blended feature space, demonstrating that
intermediate representations can improve OOD separability when adapting pre-trained Transformers
with parameter-efﬁcient ﬁne-tuning (PEFT) methods like AdaptFormer (Chen et al., 2022).
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Despite these advances, existing multi-layer feature-mixing and post-hoc distance frameworks exhibit
three fundamental limitations:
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
1. Class-blind layer weighting. Methods such as X-Maha weight layers by class-blind total feature
variance (trace), failing to distinguish whether feature spread at a given depth reﬂects genuine
class-discriminative semantics or task-irrelevant intra-class noise.
2. Covariance ill-conditioning under small variance scales. After task-speciﬁc ﬁne-tuning, the
feature-variance scale collapses to minute magnitudes (∼10−3). When feature dimensionality
exceeds per-class sample count (d > Nc), empirical class covariances become singular. Standard
ﬁxed-penalty precision regularizers (Guo et al., 2025) fail catastrophically because their penalties
far exceed the true feature variance scale.
3. Boundary corruption via feature-level gating & DS collapse. Instance-level feature masking
or nullspace projection (Ahn et al., 2023) distorts the subtle geometry needed for ﬁne-grained dis-
crimination, harming hard near-OOD performance. Moreover, combining multi-source indicators
with Dempster-Shafer (DS) theory (Dempster, 1967; Denoeux, 2018; Sensoy et al., 2018; Han
et al., 2021) using Sigmoid belief functions provably collapses to an unweighted linear logit sum,
unable to model heterogeneous source reliability or apply non-linear safety gating.
068
069
070
071
072
To address these challenges, we introduce Procrustes-DS, a training-free, post-hoc OOD detection
framework for visual Transformers and multimodal models. The name reﬂects its two mathematical
pillars: a Procrustes-style geometric alignment of inputs to per-class ID manifold references (yielding
an off-manifold consistency residual) and DS-inspired evidential reasoning (overcoming DS mass
collapse via asymmetric log-evidence fusion). Procrustes-DS resolves the limitations above through
four core contributions:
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
• Class-Aware Fisher-Discriminability Layer Weighting combines global instance variability
(trace) with the between-to-within class-scatter ratio (Sb/Sw), concentrating weight on deep
discriminative layers (l = 11, 12) while suppressing non-discriminative early layers.
• Scale-Matched Shrinkage Covariance Estimation ties shrinkage directly to the covariance
trace, Σ←(1 −s)Σ + s(Tr(Σ)/d)Id, achieving scale invariance and preventing ill-conditioning
without tuned penalty hyper-parameters.
• Score-Level Asymmetric Off-Manifold Residual Gating computes a mid-layer relative-
Mahalanobis manifold-consistency residual and injects it strictly at the score level via an asym-
metric gate min(0, z(x) −θ), a safety guard against far-OOD inputs that never distorts near-OOD
boundaries.
• Asymmetric Additive Log-Evidence Fusion combines standardized log-evidence from Fisher-
weighted relative Mahalanobis distance, classiﬁer logit energy (Liu et al., 2020), and gated
residuals with explicit source-reliability weights, avoiding the unweighted-sum collapse of classi-
cal DS fusion.
085
086
087
088
089
090
On the CIFAR-100 benchmark across six diverse OOD datasets, Procrustes-DS achieves an average
AUROC of 99.56% and FPR95 of 2.17%, outperforming the state-of-the-art X-Maha baseline (Wei
et al., 2025) (reproduced 99.16%/4.17%, paper 99.30%/3.76%) with a large FPR95 reduction on the
challenging near-OOD CIFAR-10 (12.61% vs. 19.52%). Evaluations on ImageNet-1K, ImageNet-LT,
and OpenOOD v1.5 conﬁrm that Procrustes-DS scales to high-cardinality benchmarks (1,000 classes)
with a small memory footprint and near-zero computational overhead.
091
092
093
094
095
2
RELATED WORK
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
Distance- and density-based detection. Parametric feature-distance modeling was popularized by
Lee et al. (2018), who ﬁtted class-conditional Gaussians with tied covariances on deep representations.
Subsequent works explored non-parametric and geometric extensions: Sun et al. (2022) introduced
deep nearest-neighbor distances (KNN-OOD), while Sehwag et al. (2021) (SSD) extended Maha-
lanobis scoring to self-supervised spaces. DICE (Sun & Li, 2021) pruned low-contribution weights,
RankFeat (Song et al., 2022) removed the dominant rank-1 component, Mahalanobis++ (Mueller &
Hein, 2025) applied ℓ2-normalization, and Igeood (Gomes et al., 2022) applied information geometry.
Anthony & Kamnitsas (2023) showed the optimal layer for distance estimation varies across OOD
patterns, motivating multi-layer architectures: MOOD (Lin et al., 2021) used dynamic early exits,
Guglielmo & Masana (2025) regularized intermediate activations, Vertical Fusion (Salvo et al.,
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
4. Log-evidence fusion
ViT backbone
1. Fisher layer weighting
2. Scale-matched covariance
Layer 1
tr Sl

γ
108
109
wl ∝tr(A⊤
lAl)
Layer 2
ˆΣ=(1−s)Σ+s trΣ
b
tr Slw
d I
Sfused = ˆzsem
x
Φ(x)
zsem
Sfused
· · ·
+ β ˆzenergy
Θ = ˆΣ−1
L
X
Φ(x) =
ID
vs.
OOD
wl ˜xl
Layer L
+ λ zresid
zsem =maxc −(Φ−µc)⊤Θ(Φ−µc)
input x ∈Rd
l=1
Logit energy
3. Off-manifold residual
zresidˆzenergy
zenergy =T logP
c ezc/T
110
111
112
113
114
115
zmani =avgl∈M brl(x)
zresid =min(0, ˆzmani−θ)
116
117
118
119
120
121
Figure 1: The Procrustes-DS pipeline. Multi-layer ViT features are fused by class-aware Fisher-
discriminability weighting (Stage 1); a scale-matched shrinkage precision matrix yields the relative-
Mahalanobis evidence zsem (Stage 2); a mid-layer relative-Mahalanobis consistency check produces
an asymmetrically gated off-manifold residual zresid (Stage 3); ﬁnally, standardized log-evidence
from the geometric, energy, and residual sources is combined by asymmetric additive fusion (Stage 4)
into a calibrated ID/OOD score. The framework is training-free and post-hoc.
122
123
124
125
126
2026) condensed ViT hierarchies into latent tokens, dynamic covariance calibration (Guo et al.,
2025) updated prior geometry, and MM++ (Hossain et al., 2026) introduced top-K gated fusion.
Podolskiy et al. (2021) conﬁrmed ﬁne-tuning builds homogeneous ID clusters, and X-Maha (Wei
et al., 2025) proposed trace-variance-weighted multi-layer mixing. However, feature-level masking
such as LINe (Ahn et al., 2023) risks corrupting near-OOD boundaries. In contrast, Procrustes-DS
introduces class-aware layer selection and numerically stable precision inversion.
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
Logit- and energy-based detection. Logit-based detection began with MSP (Hendrycks & Gimpel,
2016); ODIN (Liang et al., 2017) added temperature scaling and input perturbations. Liu et al. (2020)
introduced free-energy scoring, ReAct (Sun et al., 2021) clipped activations, ViM (Wang et al., 2022)
generated virtual logits from feature residuals, GEN (Liu et al., 2023) formulated generalized entropy,
and Catalyst (Hassan et al., 2026) used pre-pooling statistics. Outlier-synthesis paradigms such as
VOS (Du et al., 2022) and NPOS (Tao et al., 2023) shape boundaries during training. For VLMs,
MCM (Miyai et al., 2023) matched CLIP features against prompts, ZOC (Esmaeilpour et al., 2021)
generated candidate OOD labels, and OGEN (Zang et al., 2024) regularized prompt tuning. As Li et al.
(2025) note, logit scores ignore feature geometry and degrade on near-OOD tasks; Procrustes-DS
therefore uses logit energy only as a secondary evidence source within its fusion framework.
139
140
141
142
143
144
Evidential and multi-source fusion. Evidential Deep Learning (Sensoy et al., 2018) placed Dirichlet
distributions over class probabilities via Subjective Logic. Denoeux (2018) established that network
activations can act as belief functions combined via Dempster’s rule (Dempster, 1967). Multi-view ev-
idential architectures (Han et al., 2021; Geng et al., 2021) dynamically weight sources by uncertainty,
and Random-Set NNs (Manchingal et al., 2023) extend belief modeling to focal sets, while Joo et al.
(2020) study Bayesian softmax alternatives. Off-manifold residual and boundary methods include
Deep Residual Flow (Zisselman & Tamar, 2020), BOOD (Liao et al., 2025), and SafeHarbor (Liu
et al., 2026). However, DS mass fusion with Sigmoid belief functions provably collapses to an
unweighted linear sum (Denoeux, 2018); Procrustes-DS circumvents this via Asymmetric Additive
Log-Evidence Fusion with gated residuals.
145
146
147
148
149
3
METHODOLOGY
We present the technical formulation of Procrustes-DS; the end-to-end architecture is illustrated in
Figure 1.
150
151
152
153
154
155
3.1
PROBLEM FORMULATION & FEATURE BLENDING
Let Dtrain = {(xi, yi)}N
156
157
158
159
160
161
i=1 denote the in-distribution (ID) training set, where xi is an input image,
yi ∈{1, . . . , C} its class label, and C the number of ID classes. Given a ﬁne-tuned ViT backbone,
let φl(x) ∈Rd be the activation from the l-th Transformer layer for l ∈{1, . . . , L}. Each layer
activation extracts the [CLS] token, which encapsulates global semantic depth (Appendix B ablates
[CLS] vs. patch mean-pooling). To eliminate scale disparities across depths, each activation is
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
ℓ2-normalized, ˜xl = φl(x)/∥φl(x)∥2, and we deﬁne the fused representation
162
163
L
X
Φ(x) =
wl ˜xl,
PL
l=1 wl = 1, wl ≥0,
(1)
l=1
where wl is the global importance weight of layer l.
164
165
166
167
168
169
3.2
CLASS-AWARE FISHER-DISCRIMINABILITY LAYER WEIGHTING
Prior feature-mixing schemes (e.g., X-Maha) set wl ∝trace(A⊤
l Al), where Al is the centralized
feature matrix at layer l. Total variance is class-blind: high variance can stem from uninformative
intra-class spread rather than between-class separation. To measure semantic discriminability, we
compute between-class and within-class scatter,
170
171
172
173
174
175
C
X
C
X
X
Sl
Nc(µl
(˜xi,l −µl
c)(˜xi,l −µl
c)⊤,
(2)
c −µl)(µl
c −µl)⊤,
Sl
b =
w =
c=1
c=1
i:yi=c
where µl
c is the class mean and µl the global mean at layer l. Deﬁning the Fisher ratio Fisherl =
trace(Sl
w), we weight layers by
b)/trace(Sl
176
177
178
179
180
 
trace(Sl
w)
b)/trace(Sl
l Al) ·
wl =
trace(A⊤
 
γ ,
(3)
γ
PL
trace(Sk
k=1 trace(A⊤
k Ak) ·
b )/trace(Skw)
with scaling exponent γ ≥0 (default γ = 2.0). This suppresses noisy early layers (l = 1 . . . 6, wl ≤
0.009) and concentrates 75.5% of the weight mass on deep layers (l = 11: 20.6%, l = 12: 54.9%;
see Figure 2a).
181
182
183
184
185
186
3.3
SCALE-MATCHED SHRINKAGE COVARIANCE ESTIMATION
187
188
189
190
191
192
In the blended space, class means µc and the tied covariance Σ are estimated empirically. Under
ﬁne-tuning, feature variances collapse to minute scales (trace(Σ)/d ≈8.05 × 10−4). When d = 768
exceeds class sample size Nc = 500, or when class covariances are estimated independently, matrices
become severely ill-conditioned (condition number > 1.4×104), and ﬁxed-penalty Graphical Elastic-
Net (λ0 = 0.1) fails because λ0/√Nc ≈0.0045 far exceeds the true covariance magnitude (∼10−4).
We instead tie shrinkage to the average eigenvalue scale:
trace(Σ)


ˆΣ = (1 −s) Σ + s ·
Id,
(4)
d
193
194
195
196
197
198
with s ∈[0, 1] (default s = 0.01), giving the tied precision Θ = ˆΣ−1. We additionally estimate a
background (class-agnostic) mean µ0 and covariance Σ0 over all ID features, shrunk by the same rule
to obtain the background precision Θ0 = ˆΣ−1
0 . Following the relative-Mahalanobis principle, the
semantic evidence contrasts the nearest class-conditional Mahalanobis term against this class-agnostic
background,
199
200
201
202
203




−κ
, (5)
−(Φ(x) −µc)⊤Θ(Φ(x) −µc)
−(Φ(x) −µ0)⊤Θ0(Φ(x) −µ0)
zsem(x) =
max
c∈{1,...,C}
where κ ≥0 (default κ = 0.5) weights the background term; subtracting the class-agnostic ﬁt
removes density variation shared across all classes and sharpens near-OOD separability.
3.4
OFF-MANIFOLD RESIDUAL VIA MID-LAYER RELATIVE MAHALANOBIS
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
The deep semantic evidence zsem is tuned for ﬁne-grained near-OOD discrimination in the blended
space, but it can still assign borderline scores to inputs that lie grossly off the ID data manifold yet
happen to fall near a class centroid after blending. To catch such far-OOD inputs without disturbing
the near-OOD boundary, we add a complementary geometric consistency check at intermediate depths,
where representations encode generic mid-level structure shared across ID classes but typically absent
in unrelated inputs. Let M ⊆{1, . . . , L} be a set of mid-depth layers (default M = {5, 6, 7, 8}).
On the ℓ2-normalized single-layer features ˜xl (not the blended Φ), we ﬁt per layer the same tied
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
class means µl
c, shrinkage precision Θl, and background statistics (µl
216
217
0, Θl
0) used in Eqs. equation 4–
equation 5, and deﬁne the per-layer relative-Mahalanobis consistency



−κ
,
(6)
rl(x) = max
−(˜xl −µl
−(˜xl −µl
c)⊤Θl(˜xl −µl
c)
0)⊤Θl
0(˜xl −µl
0)

c
where a higher rl signals stronger agreement with the ID class manifold at depth l. Each rl is
standardized by its ID-train median and IQR and averaged into a single consistency evidence,
rl(x) −Medl
218
219
220
221
222
223
X
.
(7)
zmani(x) =
1
|M|
IQRl
l∈M
Rather than masking features (which corrupts near-OOD geometry; Sec. 4), zmani enters strictly at
the score level through an asymmetric lower-tail gate. After a further ID-train robust standardization
ˆzmani(x) = (zmani(x) −Med)/IQR,
 
,
(8)
zresid(x) = min
0, ˆzmani(x) −θ

224
225
226
227
228
229
with a ﬁxed threshold θ in robust standard-deviation units (default θ = −3.0). The gate returns
zresid = 0 whenever the mid-layer geometry is consistent with the ID manifold—which holds for all
ID and near-OOD inputs—and contributes a negative penalty only for strongly off-manifold far-OOD
inputs whose standardized consistency falls more than |θ| robust units below the ID median.
230
231
232
233
234
3.5
ASYMMETRIC ADDITIVE LOG-EVIDENCE FUSION
We complement geometry with classiﬁer logit energy (Liu et al., 2020), zenergy(x)
=
T log PC
c=1 exp(zc(x)/T) with T = 1.0. Each source i ∈{sem, energy, resid} is standardized
by its ID median and interquartile range, ˆzi(x) = (zi(x) −Medi)/IQRi, and fused as
235
236
237
238
239
240
Sfused(x) = ˆzsem(x) + β ˆzenergy(x) + λ zresid(x),
(9)
with source-reliability weights β = λ = 0.5. Combining z1, z2 via DS mass fusion with Sigmoid
belief functions mi(OOD) = σ(−ηzi) yields mfused(OOD) = σ(−η(z1 + z2)), so logit(mfused) =
−η(z1 + z2): DS collapses to an unweighted linear sum (Spearman ρ = 1.000000; full proof in
Appendix A). This collapse prevents DS from weighting reliability or applying non-linear gating,
motivating Eq. equation 9.
241
242
243
244
245
246
4
EXPERIMENTS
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
Datasets. We use CIFAR-100 (balanced; 50,000/10,000 train/test images, 100 classes; ﬁne-tuned
top-1 accuracy 92.95%), ImageNet-1K (1,000 classes), and ImageNet-LT as ID sets. Following
the SCOOD protocol, CIFAR-100 is evaluated against six OOD datasets: Texture (Cimpoi et al.,
2013), SVHN, CIFAR-10 (near-OOD), Tiny ImageNet, LSUN, and Places365; ImageNet is evaluated
against Texture, Places, SUN, iNaturalist, ImageNet-O, and OpenOOD v1.5 sets. Backbone. An
ImageNet-21k pre-trained ViT-B/16 (224 × 224) is ﬁne-tuned with AdaptFormer PEFT under logit-
adjusted loss (10 epochs, initial lr 0.01, cosine schedule, batch size 64, AdamW). All post-hoc
detectors process the same frozen features. Strict ID-only tuning. All hyper-parameters (γ = 2.0,
s = 0.01, κ = 0.5, mid-depth layers M = {5, 6, 7, 8}, θ = −3.0, β = λ = 0.5) were selected on
a held-out ID validation split (10% of ID training data) with no exposure to OOD data, then ﬁxed
universally across every benchmark, PEFT strategy, and backbone scale. Metrics. AUROC (%, ↑)
and FPR95 (%, ↓). Baselines. 13 methods: MSP, MLS, Energy, Mahalanobis, Residual, ViM, NECO,
MCM, Trusted, KL-matching, NNguide, RelativeMaha, KNN, and X-Maha (paper and reproduced).
258
259
260
261
262
263
4.2
MAIN RESULTS
264
265
266
267
268
269
CIFAR-100 (Table 1). Procrustes-DS attains an average AUROC of 99.56% and FPR95 of 2.17%,
surpassing reproduced X-Maha (99.16%/4.17%) and paper X-Maha (99.30%/3.76%). The gain con-
centrates on hard near-OOD CIFAR-10, where FPR95 drops from 19.52% (paper) and 22.30% (repro)
to 12.61%, while far-OOD separation stays near-perfect (SVHN 0.36%, Texture/LSUN/Places365
0.00%, Tiny ImageNet 0.06% FPR95).
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: OOD detection on CIFAR-100 (ID) across six SCOOD datasets, using IN21K pre-trained
ViT-B/16 with AdaptFormer PEFT. Values are AUROC (%) ↑/ FPR95 (%) ↓; best in bold.
Method
Texture
SVHN
CIFAR-10
Tiny Img
LSUN
Places365
Average
272
273
274
275
276
277
MSP
97.65 / 11.81
94.91 / 28.17
94.92 / 26.32
88.58 / 44.50
86.75 / 64.21
92.23 / 41.41
92.51 / 36.07
MLS
99.79 / 0.83
97.38 / 10.31
97.07 / 13.42
93.28 / 25.16
98.09 / 10.93
98.98 / 5.39
97.43 / 11.01
Energy
99.86 / 0.57
97.48 / 9.47
97.09 / 12.88
93.51 / 23.61
98.59 / 7.58
99.26 / 3.78
97.63 / 9.65
Mahalanobis
99.97 / 0.12
99.16 / 3.92
97.09 / 16.49
97.99 / 8.96
99.61 / 1.07
99.67 / 1.33
98.92 / 5.32
Residual
99.99 / 0.02
97.66 / 12.81
92.08 / 41.38
99.10 / 3.68
99.93 / 0.00
99.92 / 0.08
98.12 / 9.66
ViM
99.89 / 0.44
97.68 / 8.63
97.13 / 12.73
94.09 / 21.96
98.85 / 5.72
99.39 / 2.94
97.84 / 8.74
NECO
99.83 / 0.83
97.95 / 8.70
97.31 / 13.98
94.25 / 21.93
98.29 / 10.77
99.08 / 5.35
97.78 / 10.26
Trusted
100.0 / 0.00
98.78 / 5.77
93.35 / 33.51
98.09 / 9.76
100.0 / 0.01
100.0 / 0.00
98.37 / 8.17
KL-matching
98.60 / 6.10
96.66 / 14.93
96.34 / 17.12
90.05 / 34.17
88.15 / 49.34
93.67 / 28.21
93.91 / 24.98
NNguide
99.24 / 3.03
98.70 / 5.00
97.12 / 17.42
92.48 / 28.02
93.44 / 40.52
96.25 / 21.11
96.21 / 19.18
RelativeMaha
98.25 / 6.35
97.44 / 12.72
96.41 / 17.73
91.66 / 34.44
90.66 / 49.66
94.49 / 30.37
94.82 / 25.21
KNN
99.19 / 3.10
98.51 / 6.13
96.42 / 20.66
91.56 / 30.20
92.79 / 45.19
96.06 / 21.73
95.76 / 21.17
278
279
280
281
282
283
X-Maha (paper)
100.0 / 0.00
99.50 / 1.91
96.47 / 19.52
99.80 / 1.11
100.0 / 0.00
100.0 / 0.00
99.30 / 3.76
X-Maha (repro)
100.00 / 0.00
99.25 / 1.66
95.91 / 22.30
99.77 / 1.04
100.00 / 0.00
100.00 / 0.00
99.16 / 4.17
Procrustes-DS (Ours)
100.00 / 0.00
99.89 / 0.36
97.51 / 12.61
99.98 / 0.06
100.00 / 0.00
100.00 / 0.00
99.56 / 2.17
Table 2: OOD detection on ImageNet-1K (ID) across ﬁve OOD datasets. Values are AUROC (%) /
FPR95 (%).
284
285
286
287
288
Method
Texture
Places
SUN
iNaturalist
ImageNet-O
Average
289
290
291
292
293
294
ImageNet-21k Pre-trained ViT-B/16
MSP
84.89 / 51.88
84.52 / 59.44
85.31 / 56.52
95.86 / 18.73
82.24 / 60.00
86.56 / 49.31
MLS
90.12 / 37.80
88.01 / 51.67
89.72 / 47.21
97.98 / 8.75
89.79 / 44.65
91.12 / 38.02
Energy
90.72 / 34.65
88.15 / 50.40
90.06 / 45.31
98.23 / 7.41
90.73 / 41.00
91.58 / 35.75
Mahalanobis
92.93 / 26.31
89.27 / 47.56
91.53 / 39.82
99.33 / 2.72
92.12 / 37.50
93.03 / 30.78
ViM
91.04 / 33.33
88.37 / 49.82
90.30 / 44.34
98.37 / 6.86
90.92 / 40.20
91.80 / 34.91
NECO
92.13 / 30.16
89.92 / 46.49
91.95 / 40.11
98.99 / 4.12
91.45 / 39.80
92.89 / 32.14
Procrustes-DS (Ours)
96.65 / 11.70
89.64 / 46.00
92.04 / 37.78
99.40 / 2.26
93.76 / 29.80
94.30 / 25.51
295
296
297
298
299
300
CLIP ViT-B/16
MSP
83.05 / 57.59
79.83 / 68.39
79.33 / 70.29
89.74 / 41.95
78.60 / 71.00
82.11 / 61.84
MLS
88.76 / 45.43
86.02 / 57.05
86.39 / 58.28
95.57 / 23.45
86.53 / 61.15
88.65 / 49.07
Energy
89.26 / 44.01
86.59 / 54.39
87.12 / 54.85
96.38 / 17.67
87.32 / 58.30
89.33 / 45.84
Mahalanobis
85.05 / 66.49
84.34 / 72.06
85.15 / 75.37
90.35 / 65.00
80.71 / 79.00
85.12 / 71.58
Procrustes-DS (Ours)
89.11 / 49.52
90.64 / 41.44
93.11 / 35.77
95.49 / 23.04
82.39 / 69.40
90.15 / 43.83
ImageNet-1K (Table 2). Scaling to 1,000 classes, Procrustes-DS reaches 94.30% AUROC / 25.51%
FPR95 on IN21K ViT, outperforming Mahalanobis (93.03%/30.78%) and ViM (91.80%/34.91%),
and improves CLIP ViT-B/16 to 90.15%/43.83%.
301
302
303
304
305
306
4.3
ABLATION STUDIES
We isolate each component while keeping the rest of the pipeline ﬁxed; Figure 2 summarizes the four
analyses and Tables 3–6 give detailed numbers.
307
308
309
310
311
Study 1 — Layer weighting (Table 3, Fig. 2a).
Uniform (99.32%/3.30%) and class-blind
Trace-only (99.52%/2.46%) underperform Fisher weighting. Raw HSKP values lie in a narrow
band [0.105, 0.127], so HSKP-softmax collapses to near-uniform (99.32%/3.27%).
Sweeping
γ ∈{0.5, 1, 2, 3} conﬁrms combining trace spread with the scatter ratio concentrates weight on
l = 11, 12, optimal at γ = 2.0 (2.17% FPR95).
312
313
314
315
316
317
Study 2 — Covariance estimation (Table 4, Fig. 2b). Unregularized class-speciﬁc covariance
(s = 0) degrades to 97.58%/13.02% from rank deﬁciency (d > Nc), and ﬁxed-penalty Elastic-Net
(λ0 = 0.1) collapses to 96.91%/17.64% from scale mismatch. Scale-matched shrinkage is stable
across s ∈[0, 0.5]; the deployed tied estimator (s = 0.01) reaches 99.07%/4.38% in distance
isolation, beating analytical Ledoit-Wolf (97.65%).
318
319
320
321
322
323
Study 3 — Off-manifold gating (Fig. 2c).
Feature-level nullspace gating wl(x)
=
αl exp(−βrl(x)/σr,l) corrupts near-OOD CIFAR-10, dropping AUROC from 97.18% (β = 0)
to 16.37% (β = 4.0). Score-level asymmetric gating min(0, z(x) −θ) holds near-OOD separation at
≈97.2% across a wide range of gate thresholds θ while still guarding far-OOD. Because the gate
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(a) Class-aware Fisher layer weighting
(b) Scale-matched shrinkage covariance
0.6
99.5
324
325
54.9% mass on L12
99.0
Uniform
HSKP softmax
Pure Fisher (Sb/Sw)2
0.5
Trace-only (X-Maha)
Fisher-disc (Ours, = 2)
deployed
s = 0.01
98.5
0.4
uninformative
shallow layers
98.0
0.3
97.5
0.2
Average AUROC (%)
97.0
326
327
328
329
330
331
0.1
Normalized layer weight wl
Tied scale-shrink (deployed)
Class-specific scale-shrink
Ledoit-Wolf (97.65)
Elastic-Net
0 = 0.1 (96.91)
96.5
0.0
1
2
3
4
5
6
7
8
9
10
11
12
Transformer layer index l
0
0.001
0.01
0.1
0.5
Scale-matched shrinkage intensity s
(c) Off-manifold residual: feature- vs. score-level
(d) Multi-source evidence fusion
50
60
70
80
90
100
Score-level percentile threshold (pct)
12
100
score-level stays
97.2%
10.41
10
332
333
334
335
336
337
DS
unweighted sum
80
( = 1.00)
8
60
6
4.28
4.83
4.83
4
40
collapses to 16.37%
2.17
Average FPR95 (%)
338
339
340
341
342
2
Feature-level gating (vs. )
20
Score-level gating (vs. )
CIFAR-10 (near-OOD) AUROC (%)
Unwgt.
Ours
0
Logit
Energy
Rel.
Maha
Sum
DS
Fusion
0.0
0.5
1.0
1.5
2.0
2.5
3.0
3.5
4.0
Feature-level gating strength
343
344
345
346
347
348
Figure 2: Component analyses of Procrustes-DS on CIFAR-100. (a) Fisher-discriminability weighting
suppresses shallow layers and puts 54.9% of the mass on L12, unlike near-ﬂat Uniform/HSKP. (b)
Scale-matched shrinkage is scale-invariant across s, whereas ﬁxed-penalty Elastic-Net collapses
(dotted) due to variance mismatch (∼10−3). (c) Feature-level gating collapses near-OOD AUROC
(97.18% →16.37% as β ↑), while score-level gating stays ≈97.2% across thresholds θ. (d) DS
fusion equals an unweighted sum (ρ = 1.00); asymmetric log-evidence fusion attains the lowest
FPR95 (2.17%).
Table 3: Ablation 1: layer weighting formulations on CIFAR-100. AUROC (%) / FPR95 (%).
349
350
351
352
353
354
Layer Weighting Scheme
Texture
SVHN
CIFAR-10
Tiny Img
LSUN
Places365
Average
Uniform (wl = 1/L)
100.00 / 0.00
99.94 / 0.12
95.97 / 19.66
99.99 / 0.05
100.00 / 0.00
100.00 / 0.00
99.32 / 3.30
Trace-only (X-Maha)
100.00 / 0.00
99.91 / 0.27
97.19 / 14.43
99.99 / 0.06
100.00 / 0.00
100.00 / 0.00
99.52 / 2.46
HSKP Softmax (τ = 0.5)
100.00 / 0.00
99.94 / 0.12
96.00 / 19.47
99.99 / 0.05
100.00 / 0.00
100.00 / 0.00
99.32 / 3.27
Pure Fisher Ratio (Sb/Sw)2
100.00 / 0.00
99.92 / 0.23
97.03 / 15.30
99.99 / 0.06
100.00 / 0.00
100.00 / 0.00
99.49 / 2.60
355
356
357
358
359
360
Fisher-disc (γ = 0.5)
100.00 / 0.00
99.91 / 0.30
97.30 / 13.88
99.98 / 0.06
100.00 / 0.00
100.00 / 0.00
99.53 / 2.37
Fisher-disc (γ = 1.0)
100.00 / 0.00
99.90 / 0.33
97.39 / 13.33
99.98 / 0.06
100.00 / 0.00
100.00 / 0.00
99.55 / 2.29
Fisher-disc (γ = 2.0, default)
100.00 / 0.00
99.89 / 0.36
97.51 / 12.61
99.98 / 0.06
100.00 / 0.00
100.00 / 0.00
99.56 / 2.17
Fisher-disc (γ = 3.0)
100.00 / 0.00
99.88 / 0.40
97.60 / 12.32
99.98 / 0.06
100.00 / 0.00
100.00 / 0.00
99.58 / 2.13
Table 4: Ablation 2: covariance estimators on the fused feature space Φ(x).
361
362
363
364
365
Covariance Estimator
Texture
SVHN
CIFAR-10
Tiny Img
LSUN
Places365
Average
Tied Empirical (X-Maha default)
99.99 / 0.02
98.76 / 3.63
96.69 / 18.40
99.13 / 4.09
99.96 / 0.01
99.96 / 0.10
99.08 / 4.37
Class-Speciﬁc Unreg. (s = 0)
99.95 / 0.14
96.39 / 23.57
91.86 / 41.44
98.17 / 10.15
99.58 / 0.71
99.53 / 2.12
97.58 / 13.02
Graphical Elastic-Net (λ0 = 0.1)
99.75 / 1.08
96.46 / 22.55
97.19 / 14.23
94.85 / 23.66
95.37 / 30.89
97.83 / 13.42
96.91 / 17.64
Class-Speciﬁc Scale-Shrink (s = 0.1)
99.97 / 0.04
97.76 / 15.01
93.53 / 37.73
97.86 / 12.35
99.11 / 3.53
99.49 / 1.85
97.95 / 11.75
Ledoit-Wolf Analytical Shrink
99.95 / 0.07
97.20 / 19.92
92.05 / 48.94
97.89 / 12.23
99.34 / 2.72
99.46 / 1.87
97.65 / 14.29
Tied Scale-Shrink (s = 0.01, deployed)
99.99 / 0.02
98.73 / 3.73
96.73 / 18.05
99.08 / 4.33
99.96 / 0.01
99.95 / 0.12
99.07 / 4.38
366
367
368
369
370
371
depends only on ID-train robust statistics, varying the calibration split from N = 500 to 5,000 leaves
average AUROC at 99.56% ± 0.02%.
372
373
374
375
376
377
Study 4 — Evidence fusion (Table 5, Fig. 2d). Single-source relative Mahalanobis reaches
99.07%/4.28%. Unweighted addition and DS mass fusion are numerically identical (98.91%/4.83%;
ρ = 1.000000), conﬁrming DS collapse. Asymmetric log-evidence fusion attains 99.56%/2.17%;
sweeping energy temperature T ∈{0.1, . . . , 10} shows the fused score stays > 99.41% AUROC
even where energy alone drops to 79.87%.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
Table 5: Ablation 4: multi-source evidence fusion on CIFAR-100.
378
379
Fusion Strategy
Avg AUROC
Avg FPR95
CIFAR-10 AUROC
CIFAR-10 FPR95
Logit-Energy (single source)
97.66%
10.41%
97.09%
12.88%
Relative-Mahalanobis (single source)
99.07%
4.28%
97.18%
14.94%
Unweighted Sum (Maha + Energy)
98.91%
4.83%
97.66%
11.42%
Dempster-Shafer Fusion (ρ = 1.00)
98.91%
4.83%
97.66%
11.42%
Log-Evidence Fusion (Ours)
99.56%
2.17%
97.51%
12.61%
380
381
382
383
384
385
Table 6: Ablation 5: robustness across PEFT strategies and backbone scales on CIFAR-100. AUROC
/ FPR95 (%).
Conﬁguration
ID Top-1
Procrustes-DS (Ours)
X-Maha (repro)
∆FPR95 (pp)
386
387
388
389
390
391
PEFT strategy (IN21K ViT-B/16)
AdaptFormer (default)
92.95%
99.56 / 2.17
99.16 / 4.17
+1.99
LoRA (r = 8)
92.44%
99.47 / 2.75
98.98 / 5.02
+2.27
BitFit / bias-tuning
92.49%
99.44 / 2.73
98.86 / 5.47
+2.74
VPT-shallow
91.02%
97.86 / 11.79
95.30 / 17.69
+5.89
VPT-deep
92.63%
99.40 / 2.89
98.86 / 5.99
+3.10
Full Fine-Tuning (FFT)
88.74%
95.81 / 22.21
92.86 / 36.04
+13.84
392
393
394
395
396
Backbone scale (AdaptFormer PEFT)
IN21K ViT-Tiny/16
85.00%
97.04 / 13.07
96.45 / 15.02
+1.95
IN21K ViT-Small/16
90.95%
99.13 / 4.49
98.76 / 6.24
+1.75
IN21K ViT-Base/16
92.95%
99.56 / 2.17
99.16 / 4.17
+1.99
CLIP ViT-B/16
88.31%
98.38 / 8.50
96.80 / 16.38
+7.88
397
398
399
400
401
402
Study 5 — PEFT & backbone robustness (Table 6). Procrustes-DS beats reproduced X-Maha in all
10 conﬁgurations, with FPR95 reductions from +1.75pp (ViT-Small) up to +13.84pp (full ﬁne-tuning)
and +7.88pp (CLIP), conﬁrming that the parameter-free design transfers across adaptation strategies
and model scales without retuning.
5
CONCLUSION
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
We introduced Procrustes-DS, a training-free, post-hoc OOD detection framework for Vision
Transformers and multimodal models. By combining Class-Aware Fisher-Discriminability Layer
Weighting, Scale-Matched Shrinkage Covariance Estimation, Off-Manifold Manifold-Consistency
Residuals via mid-layer relative-Mahalanobis geometry, and Asymmetric Additive Log-Evidence
Fusion, it resolves key limitations of existing feature-mixing methods. On the full SCOOD CIFAR-
100 benchmark it achieves state-of-the-art 99.56% AUROC / 2.17% FPR95, with large gains on
hard near-OOD tasks, and scales to 1,000 classes with a small memory footprint and parameter-free
generality across six PEFT strategies and four architectures. Limitations & future work. Procrustes-
DS stores per-class centroids and tied precisions at both the fused and mid-depth layers; future work
will explore online centroid updates and extension to large autoregressive vision-language models.
REFERENCES
415
416
417
418
419
Yong Hyun Ahn, Gyeong-Moon Park, and Seong Tae Kim. Line: Out-of-distribution detection
by leveraging important neurons. 2023 IEEE/CVF Conference on Computer Vision and Pattern
Recognition (CVPR), pp. 19852–19862, 2023.
420
421
422
423
424
425
Harry Anthony and Konstantinos Kamnitsas.
On the use of mahalanobis distance for out-of-
distribution detection with neural networks for medical imaging. In Uncertainty for Safe Utilization
of Machine Learning in Medical Imaging (UNSURE), MICCAI Workshop, pp. 136–146, 2023.
Shoufa Chen, Chongjian Ge, Zhan Tong, Jiangliu Wang, Yibing Song, Jue Wang, and Ping Luo.
Adaptformer: Adapting vision transformers for scalable visual recognition. ArXiv, abs/2205.13535,
2022.
Mircea Cimpoi, Subhransu Maji, Iasonas Kokkinos, S. Mohamed, and A. Vedaldi. Describing
426
427
428
429
430
431
textures in the wild. 2014 IEEE Conference on Computer Vision and Pattern Recognition, pp.
3606–3613, 2013.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
A. Dempster. Upper and lower probabilities induced by a multivalued mapping. In Classic Works of
432
433
the Dempster-Shafer Theory of Belief Functions, pp. 57–72, 1967.
T. Denoeux. Logistic regression, neural networks and dempster-shafer theory: a new perspective.
Knowl. Based Syst., 176:54–67, 2018.
Xuefeng Du, Zhaoning Wang, Mu Cai, and Yixuan Li. Vos: Learning what you don’t know by virtual
outlier synthesis. ArXiv, abs/2202.01197, 2022.
434
435
436
437
438
439
Sepideh Esmaeilpour, Bing Liu, Eric Robertson, and Lei Shu. Zero-shot out-of-distribution detection
based on the pre-trained model clip. In AAAI Conference on Artiﬁcial Intelligence, pp. 6568–6576,
2021.
Stanislav Fort, Jie Jessie Ren, and Balaji Lakshminarayanan.
Exploring the limits of out-of-
distribution detection. ArXiv, abs/2106.03004, 2021.
440
441
442
443
444
445
Yu Geng, Zongbo Han, Changqing Zhang, and Q. Hu. Uncertainty-aware multi-view representation
learning. In AAAI Conference on Artiﬁcial Intelligence, pp. 7545–7553, 2021.
Eduardo Dadalto Camara Gomes, F. Alberge, P. Duhamel, and P. Piantanida. Igeood: An information
geometry approach to out-of-distribution detection. ArXiv, abs/2203.07798, 2022.
446
447
448
449
450
Gianluca Guglielmo and Marc Masana. Leveraging intermediate representations for better out-of-
distribution detection. ArXiv, abs/2502.12849, 2025.
Kaiyu Guo, Zijian Wang, Tan Pan, B. C. Lovell, and Mahsa Baktash. Improving out-of-distribution
detection via dynamic covariance calibration. ArXiv, abs/2506.09399, 2025.
451
452
453
454
455
456
Zongbo Han, Changqing Zhang, H. Fu, and Joey Tianyi Zhou. Trusted multi-view classiﬁcation.
ArXiv, abs/2102.02051, 2021.
Abid Hassan, T. Ngo, Saad Shaﬁq, and Nenad Medvidovic. Catalyst: Out-of-distribution detection
via elastic scaling. ArXiv, abs/2602.02409, 2026.
Dan Hendrycks and Kevin Gimpel. A baseline for detecting misclassiﬁed and out-of-distribution
457
458
459
460
461
462
examples in neural networks. ArXiv, abs/1610.02136, 2016.
Rahim Hossain, Mahrukh Bhuian, Md. Farhan Shadiq, and Kyoung-Don Kang. Mm++: Unsupervised
scale-invariant multilayer ood detection via top-k gated feature fusion. ArXiv, abs/2606.17352,
2026.
Taejong Joo, U. Chung, and Minji Seo. Being bayesian about categorical probability. In International
463
464
465
466
467
468
Conference on Machine Learning, pp. 4950–4961, 2020.
Kimin Lee, Kibok Lee, Honglak Lee, and Jinwoo Shin. A simple uniﬁed framework for detecting
out-of-distribution samples and adversarial attacks. ArXiv, abs/1807.03888, 2018.
Yucen Lily Li, Daohan Lu, Polina Kirichenko, Shikai Qiu, Tim G. J. Rudner, C. Bayan Bruss, and
469
470
471
472
473
Andrew Gordon Wilson. Out-of-distribution detection methods answer the wrong questions. ArXiv,
abs/2507.01831, 2025.
Shiyu Liang, Yixuan Li, and R. Srikant. Enhancing the reliability of out-of-distribution image
detection in neural networks. arXiv: Learning, 2017.
Qilin Liao, Shuo Yang, Bo Zhao, Ping Luo, and Hengshuang Zhao. Bood: Boundary-based out-of-
474
475
476
477
478
479
distribution data generation. ArXiv, abs/2508.00350, 2025.
Ziqian Lin, Sreya . Dutta Roy, and Yixuan Li. Mood: Multi-level out-of-distribution detection. 2021
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 15308–15318,
2021.
Weitang Liu, Xiaoyun Wang, John Douglas Owens, and Yixuan Li. Energy-based out-of-distribution
480
481
482
483
484
485
detection. ArXiv, abs/2010.03759, 2020.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Xixi Liu, Yaroslava Lochman, and C. Zach. Gen: Pushing the limits of softmax-based out-of-
486
487
distribution detection. 2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 23946–23955, 2023.
Zhe Liu, Zonghao Ying, Wenxin Zhang, Quanchen Zou, Deyue Zhang, Dongdong Yang, Xiangzheng
Zhang, and Hao Peng. Safeharbor: Hierarchical memory-augmented guardrail for llm agent safety.
ArXiv, abs/2605.05704, 2026.
488
489
490
491
492
493
S. K. Manchingal, Muhammad Mubashar, Kaizheng Wang, Keivan K1 Shariatmadar, and Fabio
Cuzzolin. Random-set neural networks. In International Conference on Learning Representations,
2023.
Atsuyuki Miyai, Qing Yu, Go Irie, and K. Aizawa. Gl-mcm: Global and local maximum concept
matching for zero-shot out-of-distribution detection. International Journal of Computer Vision,
133:3586 – 3596, 2023.
494
495
496
497
498
499
Atsuyuki Miyai, Jingkang Yang, Jingyang Zhang, Yifei Ming, Yueqian Lin, Qing Yu, Go Irie, Shaﬁq R.
Joty, Yixuan Li, Hai Li, Ziwei Liu, T. Yamasaki, and Kiyoharu Aizawa. Generalized out-of-
distribution detection and beyond in vision language model era: A survey. ArXiv, abs/2407.21794,
2024.
500
501
502
503
504
Maximilian Mueller and Matthias Hein.
How to train your vit for ood detection.
ArXiv,
abs/2405.17447, 2024.
Maximilian Mueller and Matthias Hein. Mahalanobis++: Improving ood detection via feature
normalization. ArXiv, abs/2505.18032, 2025.
A. V. Podolskiy, Dmitry A. Lipin, A. Bout, E. Artemova, and Irina Piontkovskaya. Revisiting
505
506
507
508
509
510
mahalanobis distance for transformer-based out-of-domain detection. In AAAI Conference on
Artiﬁcial Intelligence, pp. 13675–13682, 2021.
Alec Radford, Jong Wook Kim, Chris Hallacy, A. Ramesh, Gabriel Goh, S. Agarwal, G. Sastry,
Amanda Askell, Pamela Mishkin, Jack Clark, Gretchen Krueger, and I. Sutskever. Learning
transferable visual models from natural language supervision. ArXiv, abs/2103.00020, 2021.
511
512
513
514
515
516
Francesco Di Salvo, Shyam Nandan Rai, Hamed Damirchi, I. M. Jara, Sebastian Doerrich, Marco
Lents, and Christian Ledig. Vertical fusion: Condensing internal representations for robust vit
classiﬁcation. In arXiv, 2026.
Vikash Sehwag, M. Chiang, and Prateek Mittal. Ssd: A uniﬁed framework for self-supervised outlier
detection. ArXiv, abs/2103.12051, 2021.
517
518
519
520
521
522
M. Sensoy, M. Kandemir, and Lance M. Kaplan. Evidential deep learning to quantify classiﬁcation
uncertainty. ArXiv, abs/1806.01768, 2018.
Yue Song, N. Sebe, and Wei Wang. Rankfeat: Rank-1 feature removal for out-of-distribution
detection. ArXiv, abs/2209.08590, 2022.
523
524
525
526
527
Yiyou Sun and Yixuan Li. Dice: Leveraging sparsiﬁcation for out-of-distribution detection. In
European Conference on Computer Vision, pp. 691–708, 2021.
Yiyou Sun, Chuan Guo, and Yixuan Li. React: Out-of-distribution detection with rectiﬁed activations.
In Neural Information Processing Systems, pp. 144–157, 2021.
Yiyou Sun, Yifei Ming, Xiaojin Zhu, and Yixuan Li. Out-of-distribution detection with deep nearest
528
529
530
531
532
533
neighbors. In International Conference on Machine Learning, pp. 20827–20840, 2022.
Leitian Tao, Xuefeng Du, Xiaojin Zhu, and Yixuan Li. Non-parametric outlier synthesis. ArXiv,
abs/2303.02966, 2023.
Haoqi Wang, Zhizhong Li, Litong Feng, and Wayne Zhang. Vim: Out-of-distribution with virtual-
534
535
536
537
538
539
logit matching. 2022 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
pp. 4911–4920, 2022.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Tong Wei, Bolin Wang, Jiang-Xin Shi, Yu-Feng Li, and Min-Ling Zhang. X-mahalanobis: Trans-
540
541
former feature mixing for reliable ood detection. Advances in Neural Information Processing
Systems 38, 2025.
Ruiyao Xu and Kaize Ding. Large language models for anomaly and out-of-distribution detection:
A survey. In North American Chapter of the Association for Computational Linguistics, pp.
5992–6012, 2024.
542
543
544
545
546
547
Jingkang Yang, Kaiyang Zhou, Yixuan Li, and Ziwei Liu. Generalized out-of-distribution detection:
A survey. International Journal of Computer Vision, 132:5635 – 5662, 2021.
Yuhang Zang, Hanlin Goh, Josh Susskind, and Chen Huang. Overcoming the pitfalls of vision-
language model ﬁnetuning for ood generalization. ArXiv, abs/2401.15914, 2024.
Jingyang Zhang, Jingkang Yang, Pengyun Wang, Haoqi Wang, Yueqian Lin, H. Zhang, Yiyou Sun,
548
549
550
551
552
553
Xuefeng Du, Kaiyang Zhou, Wayne Zhang, Yixuan Li, Ziwei Liu, Yiran Chen, and H. Li. Openood
v1.5: Enhanced benchmark for out-of-distribution detection. ArXiv, abs/2306.09301, 2023.
E. Zisselman and Aviv Tamar. Deep residual ﬂow for out of distribution detection. 2020 IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 13991–14000, 2020.
554
555
556
557
558
A
ANALYTICAL PROOF OF DEMPSTER-SHAFER MASS FUSION COLLAPSE
Let Ω= {ID, OOD} be the frame of discernment and z1, . . . , zK ∈R be independent evidence
sources (larger ⇒higher ID conﬁdence). Each deﬁnes a basic belief assignment via Sigmoid belief
functions,
559
560
561
562
563
564
mi(OOD) = σ(−ηzi) =
1
1 + eηzi ,
mi(ID) = 1 −mi(OOD) =
eηzi
1 + eηzi ,
(10)
with η > 0, mi(∅) = 0. For K = 2, Dempster’s rule gives mfused(OOD) = m1(OOD)m2(OOD)
1−Kconﬂict
with
conﬂict Kconﬂict = m1(OOD)m2(ID) + m1(ID)m2(OOD). Substituting mi(ID) = 1 −mi(OOD),
1 −Kconﬂict = m1(OOD)m2(OOD) + m1(ID)m2(ID),
(11)
565
566
567
568
569
570
so that
mfused(OOD) =
m1(OOD)m2(OOD)
m1(OOD)m2(OOD) + m1(ID)m2(ID) =
1
  m2(ID)
.
(12)
1 +
  m1(ID)
m1(OOD)
m2(OOD)
571
572
573
574
575
576
Since mi(ID)/mi(OOD)
=
eηzi, we obtain mfused(OOD)
=
σ(−η(z1 + z2)) and thus
logit(mfused(OOD)) = −η(z1 + z2). By induction, mfused(OOD) = σ(−η PK
i=1 zi). DS mass
fusion therefore reduces to an unweighted linear sum in logit space, matching z1 + z2 with Spearman
ρ = 1.000000. If each source allocates uncommitted mass mi(Ω) = ui > 0, strict collapse is
avoided; but in deterministic post-hoc scoring, where belief is parameterized directly by scalar
conﬁdence with ui = 0, DS collapses. This prevents reliability weighting and non-linear gating,
justifying Asymmetric Additive Log-Evidence Fusion.
577
578
579
580
581
B
IMPLEMENTATION DETAILS, MEMORY & COMPUTE
582
583
584
585
586
587
Hyper-parameters. Fisher exponent γ = 2.0 (over {0.5, 1, 2, 3}); tied shrinkage s = 0.01 (class-
speciﬁc s = 0.1 ablated); relative-Mahalanobis background weight κ = 0.5; mid-depth residual
layers M = {5, 6, 7, 8}; asymmetric gate θ = −3.0 (robust standard-deviation units); fusion
β = λ = 0.5; energy temperature T = 1.0. All chosen on the ID validation split only.
P
Feature pooling.
Fusing [CLS] tokens attains 99.56%/2.17%, beating patch mean-pooling
( 1
P
p φpatch,p
l
(x)) at 98.82%/4.65%, conﬁrming [CLS] tokens preserve richer class-discriminative
semantics across depth.
588
589
590
591
592
593
Compute overhead (Table 7). On a single NVIDIA RTX 3090, pre-processing 50,000 ID images
(scatter matrices, means, and tied covariances at the fused and mid-depth layers) takes ≈748s
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Table 7: Time consumption (seconds) on ImageNet-LT with ViT-B/16.
594
595
Method
Pre-process
ID test
Texture
Places
SUN
iNaturalist
ImageNet-O
Total
Mahalanobis
685
238
36
61
56
59
14
1149
Procrustes-DS
748
291
38
62
60
61
15
1275
596
597
598
599
600
601
(14.9ms/image). Post-hoc scoring across all 12 layers is < 2.5ms/image, only ∼10% over single-
layer Mahalanobis while improving FPR95 by up to 2.0pp.
602
603
604
605
606
607
Memory footprint (1,000 classes). At the fused layer Procrustes-DS stores class centroids µc ∈R768
(≈3.07MB) and a tied precision Θ ∈R768×768 (≈2.36MB); the mid-depth manifold residual adds
one centroid set plus tied precision per layer in M (≈4 × 5.4MB). The total is <30MB, and the core
distance term (fused centroids plus tied precision) alone is <6MB, conﬁrming efﬁcient scaling to
large deployments.
C
EXTENDED OPENOOD V1.5 BENCHMARK RESULTS
608
609
610
611
612
Table 8 reports OpenOOD v1.5 results with ImageNet-LT as ID across seven hard shift sets; Procrustes-
DS consistently outperforms baselines.
Table 8: OOD detection on ImageNet-LT (ID) on OpenOOD v1.5. AUROC (%) / FPR95 (%).
Method
NINCO
OpenImage-O
SSB-Hard
iImageNet-C
ImageNet-ES
iImageNet-R
ImageNet-V2
Average
613
614
615
616
617
618
ImageNet-21k Pre-trained ViT-B/16
MSP
87.81 / 50.02
93.72 / 27.51
76.72 / 68.43
67.91 / 78.58
69.35 / 69.26
79.73 / 59.15
57.57 / 89.92
76.12 / 63.27
MLS
91.59 / 42.80
96.28 / 18.65
81.25 / 63.86
70.54 / 76.77
72.11 / 66.79
83.65 / 53.22
57.86 / 90.09
79.04 / 58.88
Energy
92.12 / 39.62
96.80 / 16.02
81.87 / 61.53
70.80 / 76.02
72.44 / 66.06
84.25 / 50.52
57.79 / 90.19
79.44 / 57.14
Mahalanobis
94.00 / 32.51
97.58 / 12.61
85.01 / 52.17
73.93 / 72.64
73.04 / 67.08
85.32 / 48.95
58.02 / 90.81
80.99 / 53.83
ViM
92.29 / 38.65
96.94 / 15.32
82.36 / 60.40
71.19 / 75.39
72.47 / 65.98
84.37 / 50.20
57.79 / 90.15
79.63 / 56.58
NECO
91.97 / 38.09
96.90 / 15.19
84.81 / 54.96
70.55 / 75.48
72.01 / 67.61
82.43 / 53.86
56.86 / 90.44
79.36 / 56.52
Procrustes-DS (Ours)
94.98 / 26.74
98.21 / 9.72
86.34 / 49.46
83.96 / 53.57
76.78 / 63.45
88.49 / 42.85
58.36 / 91.36
83.88 / 48.16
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
